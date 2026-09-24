import { IsOptional, IsString } from 'class-validator';

export class UploadDocumentsDto {
  @IsString()
  panNumber!: string;

  @IsOptional()
  @IsString()
  addressProofType?: string;
}
