import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { SavePayoutDto } from './dto/save-payout.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { ProviderDetailsService } from './providerdetails.service';
import { CreateProviderDto } from './dto/create-providerdetails.dto';
import { UpdateServicesDto } from './dto/update-services.dto';

@Controller('provider')
export class ProviderDetailsController {
  constructor(
    private readonly providerService: ProviderDetailsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('profile')
  async createProfile(
    @Req() req: Request & { user: any },
    @Body() dto: CreateProviderDto,
  ) {
  return this.providerService.createProfile(
  req.user.userId,
  dto,
);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(
    @Req() req: Request & { user: any },
  ) {
    return this.providerService.getProfile(
      req.user.userId,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('onboarding-status')
  async getOnboardingStatus(
    @Req() req: Request & { user: any },
  ) {
    return this.providerService.getOnboardingStatus(
      req.user.userId,
    );
  }


  @UseGuards(JwtAuthGuard)
  @Post('services')
  async saveServices(
    @Req() req: Request & { user: any },
    @Body() dto: UpdateServicesDto,
  ) {
    return this.providerService.saveServices(
      req.user.userId,
      dto.services,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('documents')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'aadhaarFront', maxCount: 1 },
      { name: 'aadhaarBack', maxCount: 1 },
      { name: 'panCard', maxCount: 1 },
      { name: 'license', maxCount: 1 },
    ]),
  )
  async uploadDocuments(
    @Req() req: Request & { user: any },

    @UploadedFiles()
    files: {
      aadhaarFront?: Express.Multer.File[];
      aadhaarBack?: Express.Multer.File[];
      panCard?: Express.Multer.File[];
      license?: Express.Multer.File[];
    },
  ) {
    return this.providerService.uploadDocuments(
      req.user.userId,
      files,
    );
  }

  @UseGuards(JwtAuthGuard)
@Post('payout')
async savePayoutDetails(
  @Req() req: Request & { user: any },
  @Body() dto: SavePayoutDto,
) {
  return this.providerService.savePayoutDetails(
    req.user.userId,
    dto,
  );
}

  @UseGuards(JwtAuthGuard)
  @Get('dashboard')
  async getDashboard(
    @Req() req: Request & { user: any },
  ) {
    return this.providerService.getDashboard(
      req.user.userId,
    );
  }

  @Get()
  async getAllProviders() {
    return this.providerService.getAllProviders();
  }

  @Get(':id')
  async getProviderById(@Param('id') id: string) {
    return this.providerService.getProviderById(id);
  }
}