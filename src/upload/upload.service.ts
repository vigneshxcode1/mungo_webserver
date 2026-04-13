import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class UploadService {
  private s3 = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY!,
      secretAccessKey: process.env.R2_SECRET_KEY!,
    },
  });

  async getUploadUrl(body: any) {
  const userId = body.userId;
  const fileType = body.fileType;

  if (!userId) {
    throw new Error("userId missing");
  }

  if (!fileType) {
    throw new Error("fileType missing");
  }

  const key = `kyc/${userId}/${Date.now()}.${fileType}`;

  const command = new PutObjectCommand({
  Bucket: process.env.R2_BUCKET!,
  Key: key,
  ContentType: "application/octet-stream", // ✅ IMPORTANT
});

  const uploadUrl = await getSignedUrl(this.s3, command, {
    expiresIn: 60,
  });

  return {
    uploadUrl,
    fileUrl: `${process.env.CDN_URL}/${key}`, // ⚠️ IMPORTANT
  };
}
}