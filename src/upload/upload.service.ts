// upload.service.ts

import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class UploadService {
  private s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });

  async getUploadUrl(body: {
    fileName: string;
    contentType: string;
  }) {
    const key = `boarding-gallery/${Date.now()}-${body.fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      ContentType: body.contentType,
    });

    const uploadUrl = await getSignedUrl(
      this.s3,
      command,
      { expiresIn: 300 },
    );

    const publicUrl =
      `${process.env.R2_PUBLIC_URL}/${key}`;

    return {
      uploadUrl,
      publicUrl,
      key,
    };
  }
}