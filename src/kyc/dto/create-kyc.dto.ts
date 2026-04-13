export class CreateKycDto {
  userId: string | undefined;
  pan: string | undefined;
  gst?: string;
  aadhaarUrl: string | undefined;
  licenseUrl?: string;
}