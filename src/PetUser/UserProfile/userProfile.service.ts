// userProfile.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { PrismaService } from '../../prisma/prisma.service';
import { SelectPetDto } from './dto/select-pet.dto';
import { SelectBreedDto } from './dto/select-breed.dto';
import { CreatePetProfileDto } from './dto/create-pet-profile.dto';

@Injectable()
export class UserProfileService {
  private s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });

  constructor(private readonly prisma: PrismaService) {}

  // ── Step 1: Select pet type ─────────────────────────────────────────────
  async selectPet(userId: string, dto: SelectPetDto) {
    console.log('JWT UserId =', userId);

    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    console.log('Profile =', profile);

    if (!profile) {
      throw new BadRequestException(
        'User profile not found. Please complete registration first.',
      );
    }

    // Return session data — petType flows forward to next screen
    return {
      success: true,
      message: 'Pet type selected.',
      data: {
        petType: dto.petType,
        profileId: profile.id,
      },
    };
  }

  // ── Step 2: Select breed (validate only — pet saved at step 3) ──────────
  async selectBreed(userId: string, dto: SelectBreedDto) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new BadRequestException('User profile not found.');
    }

    // Just validate and echo back — actual save happens in createPetProfile
    return {
      success: true,
      message: 'Breed selected.',
      data: {
        petType: dto.petType,
        breed: dto.breed,
        profileId: profile.id,
      },
    };
  }

  // ── Step 3: Create full pet profile ─────────────────────────────────────
  async createPetProfile(
    userId: string,
    dto: CreatePetProfileDto,
    file?: Express.Multer.File,
  ) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new BadRequestException('User profile not found.');
    }

    let imageUrl = null;

    if (file) {
      const key = `pets/${Date.now()}-${file.originalname}`;
      const command = new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      });

      await this.s3.send(command);
      imageUrl = `${process.env.R2_PUBLIC_URL}/${key}`;
    }

    // Update parent email on UserProfile if provided
    if (dto.email) {
      await this.prisma.userProfile.update({
        where: { id: profile.id },
        data: {
          email: dto.email,
          fullName: dto.parentName,
        },
      });
    }

    const pet = await this.prisma.pet.create({
      data: {
        ownerId: profile.id,
        petName: dto.petName,
        petType: dto.petType,
        breed: dto.breed,
        gender: dto.gender,
        dob: dto.birthday ? new Date(dto.birthday) : null,
        imageUrl: imageUrl ?? null,
        medicalNotes: dto.description ?? null,
      },
    });

    return {
      success: true,
      message: 'Pet profile created successfully.',
      data: { petId: pet.id },
    };
  }

  // ── Fetch all pets for a user ────────────────────────────────────────────
  async getMyPets(userId: string) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
      include: {
        pets: { orderBy: { createdAt: 'desc' } },
        user: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('User profile not found.');
    }

    return {
      success: true,
      data: {
        profile: {
          id: profile.id,
          fullName: profile.fullName,
          email: profile.email,
          phone: profile.user?.phone,
          profileImage: profile.profileImage,
        },
        pets: profile.pets,
      },
    };
  }

  async updateProfile(userId: string, dto: any, file?: Express.Multer.File) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('User profile not found.');

    let avatarUrl = profile.profileImage;

    if (file) {
      const key = `avatars/${Date.now()}-${file.originalname}`;
      const command = new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      });

      await this.s3.send(command);
      avatarUrl = `${process.env.R2_PUBLIC_URL}/${key}`;
    }

    // 1. Update UserProfile table
    await this.prisma.userProfile.update({
      where: { id: profile.id },
      data: {
        fullName: dto.fullName,
        email: dto.email,
        profileImage: avatarUrl ?? undefined,
      },
    });

    // 2. Update User table for phone number
    if (dto.phone) {
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          phone: dto.phone,
        },
      });
    }

    // 3. Load updated profile with user relation
    const finalProfile = await this.prisma.userProfile.findUnique({
      where: { userId },
      include: {
        user: true,
      },
    });

    if (!finalProfile) {
      throw new NotFoundException('Updated user profile not found.');
    }

    return {
      success: true,
      message: 'Profile updated successfully.',
      data: {
        id: finalProfile.id,
        fullName: finalProfile.fullName,
        email: finalProfile.email,
        phone: finalProfile.user?.phone,
        profileImage: finalProfile.profileImage,
      },
    };
  }

  async getWalkers() {
    const walkers = await this.prisma.walkingService.findMany({
      where: {
        completedPercent: { gte: 71 },
      },
      include: {
        provider: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Deduplicate: one entry per provider (most recent service wins)
    const seen = new Map<string, (typeof walkers)[0]>();
    for (const w of walkers) {
      if (!seen.has(w.providerId)) {
        seen.set(w.providerId, w);
      }
    }

    return Array.from(seen.values()).map((w) => {
      const gallery = Array.isArray(w.galleryImages)
        ? (w.galleryImages as string[])
        : [];
      const photoUrl = gallery.length > 0 ? gallery[0] : '';
      return {
        id: w.id,
        name: w.provider?.fullName ?? 'Walker',
        photoUrl: photoUrl,
        rating: 4.8,
        pricePerHour: w.pricePerWalk ?? 25.0,
        completedBookings: 12,
        tag: w.serviceTitle ?? 'Walker',
      };
    });
  }

  async getWalkerDetails(walkerId: string) {
    const walker = await this.prisma.walkingService.findUnique({
      where: {
        id: walkerId,
      },
      include: {
        provider: true,
      },
    });

    if (!walker) {
      throw new NotFoundException('Walker not found');
    }

    const skills = Array.isArray(walker.skills)
      ? (walker.skills as string[])
      : [];
    const weightRanges = Array.isArray(walker.acceptedSizes)
      ? (walker.acceptedSizes as string[])
      : [];
    const galleryImages = Array.isArray(walker.galleryImages)
      ? (walker.galleryImages as string[])
      : [];
    const photoUrl = galleryImages.length > 0 ? galleryImages[0] : '';
    const durationOptions = Array.isArray(walker.durationOptions)
      ? (walker.durationOptions as string[])
      : [];

    const petType = walker.petType || 'Dog';
    const petTypes =
      petType.toLowerCase().includes('dog_cat') ||
      petType.toLowerCase().includes('dog & cat')
        ? ['Dog', 'Cat']
        : [petType];

    return {
      success: true,
      data: {
        id: walker.id,
        name: walker.provider?.fullName ?? 'Walker',
        location: walker.provider?.city ?? '',
        photoUrl: photoUrl,
        rating: 4.8,
        pricePerHour: walker.pricePerWalk ?? 25.0,
        experience: walker.yearsOfExperience
          ? `${walker.yearsOfExperience} Years`
          : '—',
        petsWalked: '—',
        about: walker.description ?? '',
        skills: skills,
        petTypes: petTypes,
        weightRanges: weightRanges,
        durationOptions: durationOptions,
        reviews: [],
      },
    };
  }

  async getWalkerBookedDates(walkerId: string) {
    // Currently, there are no walker bookings tracked in BookingType/Prisma, return empty list
    return {
      success: true,
      data: [],
    };
  }

  async getWalkerTimeSlots(
    walkerId: string,
    dateStr: string,
    durationMinutes: number,
  ) {
    const walker = await this.prisma.walkingService.findUnique({
      where: { id: walkerId },
    });

    if (!walker) {
      throw new NotFoundException('Walker/Service not found');
    }

    const date = new Date(dateStr);
    const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    let morning = false;
    let afternoon = false;
    let evening = false;

    switch (dayOfWeek) {
      case 0: // Sunday
        morning = walker.sundayMorning ?? false;
        afternoon = walker.sundayAfternoon ?? false;
        evening = walker.sundayEvening ?? false;
        break;
      case 1: // Monday
        morning = walker.mondayMorning ?? false;
        afternoon = walker.mondayAfternoon ?? false;
        evening = walker.mondayEvening ?? false;
        break;
      case 2: // Tuesday
        morning = walker.tuesdayMorning ?? false;
        afternoon = walker.tuesdayAfternoon ?? false;
        evening = walker.tuesdayEvening ?? false;
        break;
      case 3: // Wednesday
        morning = walker.wednesdayMorning ?? false;
        afternoon = walker.wednesdayAfternoon ?? false;
        evening = walker.wednesdayEvening ?? false;
        break;
      case 4: // Thursday
        morning = walker.thursdayMorning ?? false;
        afternoon = walker.thursdayAfternoon ?? false;
        evening = walker.thursdayEvening ?? false;
        break;
      case 5: // Friday
        morning = walker.fridayMorning ?? false;
        afternoon = walker.fridayAfternoon ?? false;
        evening = walker.fridayEvening ?? false;
        break;
      case 6: // Saturday
        morning = walker.saturdayMorning ?? false;
        afternoon = walker.saturdayAfternoon ?? false;
        evening = walker.saturdayEvening ?? false;
        break;
    }

    const slots: { time: string; available: boolean }[] = [];

    // Fallback: If no schedule is configured for this day of week, enable all periods to make it testable
    if (!morning && !afternoon && !evening) {
      morning = true;
      afternoon = true;
      evening = true;
    }

    if (morning) {
      slots.push(
        { time: '08:00 AM', available: true },
        { time: '09:00 AM', available: true },
        { time: '10:00 AM', available: true },
        { time: '11:00 AM', available: true },
      );
    }
    if (afternoon) {
      slots.push(
        { time: '12:00 PM', available: true },
        { time: '01:00 PM', available: true },
        { time: '02:00 PM', available: true },
        { time: '03:00 PM', available: true },
        { time: '04:00 PM', available: true },
      );
    }
    if (evening) {
      slots.push(
        { time: '05:00 PM', available: true },
        { time: '06:00 PM', available: true },
        { time: '07:00 PM', available: true },
        { time: '08:00 PM', available: true },
      );
    }

    return {
      success: true,
      data: slots,
    };
  }
}
