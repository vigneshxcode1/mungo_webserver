// userProfile.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, memoryStorage } from 'multer';
import { extname } from 'path';
import { UserProfileService } from './userProfile.service';
import { SelectPetDto } from './dto/select-pet.dto';
import { SelectBreedDto } from './dto/select-breed.dto';
import { CreatePetProfileDto } from './dto/create-pet-profile.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('Petuser')
export class UserProfileController {
  constructor(private readonly userProfileService: UserProfileService) {}

  // POST /Petuser/select-pet
  @Post('select-pet')
  selectPet(@Req() req: any, @Body() dto: SelectPetDto) {
    return this.userProfileService.selectPet(req.user.id, dto);
  }

  // POST /Petuser/select-breed
  @Post('select-breed')
  selectBreed(@Req() req: any, @Body() dto: SelectBreedDto) {
    return this.userProfileService.selectBreed(req.user.id, dto);
  }

  // POST /Petuser/create-pet-profile  (multipart — optional image)
  @Post('create-pet-profile')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
      fileFilter: (_req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        if (allowedExts.includes(ext) || file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('Only JPEG/PNG/WEBP images are allowed.'), false);
        }
      },
    }),
  )
  createPetProfile(
    @Req() req: any,
    @Body() dto: CreatePetProfileDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.userProfileService.createPetProfile(req.user.id, dto, file);
  }

  // GET /Petuser/my-pets
  @Get('my-pets')
  getMyPets(@Req() req: any) {
    return this.userProfileService.getMyPets(req.user.id);
  }

  @Get('walkers')
  getWalkers() {
    return this.userProfileService.getWalkers();
  }

  @Get('walkers/:walkerId')
  getWalkerDetails(@Req() req: any, @Param('walkerId') walkerId: string) {
    return this.userProfileService.getWalkerDetails(walkerId);
  }

  // GET /Petuser/walkers/:walkerId/booked-dates
  @Get('walkers/:walkerId/booked-dates')
  getWalkerBookedDates(@Param('walkerId') walkerId: string) {
    return this.userProfileService.getWalkerBookedDates(walkerId);
  }

  // GET /Petuser/walkers/:walkerId/time-slots
  @Get('walkers/:walkerId/time-slots')
  getWalkerTimeSlots(
    @Param('walkerId') walkerId: string,
    @Query('date') date: string,
    @Query('duration') duration: string,
  ) {
    return this.userProfileService.getWalkerTimeSlots(
      walkerId,
      date,
      parseInt(duration) || 40,
    );
  }

  // PATCH /Petuser/update-profile (multipart — optional avatar image)
  @Patch('update-profile')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
      fileFilter: (_req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        if (allowedExts.includes(ext) || file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('Only JPEG/PNG/WEBP images are allowed.'), false);
        }
      },
    }),
  )
  updateProfile(
    @Req() req: any,
    @Body() dto: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.userProfileService.updateProfile(req.user.id, dto, file);
  }
}
