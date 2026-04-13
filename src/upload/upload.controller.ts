import { Controller, Post, Body } from '@nestjs/common';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('url')
async getUploadUrl(@Body() body: any) {
  try {
    return await this.uploadService.getUploadUrl(body);
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    throw error;
  }
}

}