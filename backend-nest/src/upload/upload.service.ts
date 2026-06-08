import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { Client } from 'minio';

@Injectable()
export class UploadService implements OnModuleInit {
  private client: Client;
  private bucket = 'uploads';

  constructor() {
    this.client = new Client({
      endPoint: process.env.MINIO_ENDPOINT || 'minio',
      port: parseInt(process.env.MINIO_PORT || '9000'),
      useSSL: false,
      accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
    });
  }

  async onModuleInit() {
    const exists = await this.client.bucketExists(this.bucket);
    if (!exists) {
      await this.client.makeBucket(this.bucket);
      await this.client.setBucketPolicy(
        this.bucket,
        JSON.stringify({
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: { AWS: ['*'] },
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${this.bucket}/*`],
            },
          ],
        }),
      );
    }
  }

  async upload(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('Brak pliku.');
    }
    if (!/^(image|video)\//.test(file.mimetype)) {
      throw new BadRequestException('Niedozwolony typ pliku. Dozwolone są obrazy i filmy.');
    }
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('Plik jest za duży. Maksymalny rozmiar to 50 MB.');
    }
    return this._put(this.bucket, file);
  }

  /** Upload dowolnego pliku (załączniki od uczestników kursu) */
  async uploadAny(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('Brak pliku.');
    }
    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('Plik jest za duży. Maksymalny rozmiar to 100 MB.');
    }
    return this._put('submissions', file);
  }

  /** Upload certyfikatu PDF */
  async uploadCert(buffer: Buffer, filename: string): Promise<string> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException('Brak danych pliku.');
    }
    const maxSize = 100 * 1024 * 1024;
    if (buffer.length > maxSize) {
      throw new BadRequestException('Plik jest za duży. Maksymalny rozmiar to 100 MB.');
    }
    const bucket = 'certificates';
    const exists = await this.client.bucketExists(bucket);
    if (!exists) {
      await this.client.makeBucket(bucket);
    }
    const safeName = filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const key = `${Date.now()}-${safeName}`;
    await this.client.putObject(bucket, key, buffer, buffer.length, {
      'Content-Type': 'application/pdf',
    });
    const publicUrl = process.env.MINIO_PUBLIC_URL || 'http://localhost:9000';
    return `${publicUrl}/${bucket}/${key}`;
  }

  private async _put(bucket: string, file: Express.Multer.File): Promise<string> {
    const exists = await this.client.bucketExists(bucket);
    if (!exists) {
      await this.client.makeBucket(bucket);
    }
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const filename = `${Date.now()}-${safeName}`;
    await this.client.putObject(bucket, filename, file.buffer, file.size, {
      'Content-Type': file.mimetype,
    });
    const publicUrl = process.env.MINIO_PUBLIC_URL || 'http://localhost:9000';
    return `${publicUrl}/${bucket}/${filename}`;
  }
}
