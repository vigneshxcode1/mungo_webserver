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
  forcePathStyle: true, // 🔥 VERY IMPORTANT
});

  async getUploadUrl(body: any) {
  const userId = body.userId;
  const fileType = body.fileType;

  // 🔥 ADD HERE 👇
  console.log("BODY:", body);
  console.log("USER ID:", userId);
  console.log("FILE TYPE:", fileType);
  console.log("R2_BUCKET:", process.env.R2_BUCKET);
  console.log("R2_ENDPOINT:", process.env.R2_ENDPOINT);

  if (!userId) {
    throw new Error("userId missing");
  }

  if (!fileType) {
    throw new Error("fileType missing");
  }

  const key = `kyc/${userId}/${Date.now()}.${fileType}`;

  // 🔥 ADD HERE ALSO 👇
  console.log("KEY:", key);

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
  });

  const uploadUrl = await getSignedUrl(this.s3, command, {
    expiresIn: 60,
  });

  return {
    uploadUrl,
    fileUrl: `${process.env.CDN_URL}/${key}`,
  };
}
}