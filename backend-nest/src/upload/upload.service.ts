import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { Client } from 'minio';

@Injectable()
export class UploadService implements OnModuleInit {
	private client: Client;
	private bucket = 'uploads';
	private certsBucket = 'certificates';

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
		if(!await this.client.bucketExists(this.certsBucket)) {
			await this.client.makeBucket(this.certsBucket);
			await this.client.setBucketPolicy(
				this.certsBucket,
				JSON.stringify({
					Version: '2012-10-17',
					Statement: [
						{
							Effect: 'Allow',
							Principal: { AWS: ['*'] },
							Action: ['s3:GetObject'],
							Resource: [`arn:aws:s3:::${this.certsBucket}/*`],
						},
					],
				})
			)
		}
	}

	async upload(file: Express.Multer.File): Promise<string> {
		if (!file) {
			throw new BadRequestException('Brak pliku.');
		}
		if (!/^(image|video)\//.test(file.mimetype)) {
			throw new BadRequestException('Niedozwolony typ pliku. Dozwolone s─ů obrazy i filmy.');
		}
		const maxSize = 50 * 1024 * 1024;
		if (file.size > maxSize) {
			throw new BadRequestException('Plik jest za du┼╝y. Maksymalny rozmiar to 50 MB.');
		}
		return this._put(this.bucket, file);
	}

	/** Upload dowolnego pliku (za┼é─ůczniki od uczestnik├│w kursu) */
	async uploadAny(file: Express.Multer.File): Promise<string> {
		if (!file) {
			throw new BadRequestException('Brak pliku.');
		}
		const maxSize = 100 * 1024 * 1024;
		if (file.size > maxSize) {
			throw new BadRequestException('Plik jest za du┼╝y. Maksymalny rozmiar to 100 MB.');
		}
		return this._put('submissions', file);
	}

	/** Upload certyfikatu PDF */
	async uploadCert(file: Express.Multer.File): Promise<string> {
		if (!file) {
			throw new BadRequestException('Brak pliku.');
		}
		const maxSize = 100 * 1024 * 1024;
		if (file.size > maxSize) {
			throw new BadRequestException('Plik jest za du┼╝y. Maksymalny rozmiar to 100 MB.');
		}
		return this._put(this.certsBucket, file);
	}


	async download(url: string): Promise<{ buffer: Buffer; contentType: string }> {
		const base = process.env.MINIO_PUBLIC_URL || 'http://localhost:9000';
		const path = url.replace(base + '/', '');
		const slashIdx = path.indexOf('/');
		const bucket = path.substring(0, slashIdx);
		const key = path.substring(slashIdx + 1);

		const stat = await this.client.statObject(bucket, key);
		const stream = await this.client.getObject(bucket, key);
		const buffer = await new Promise<Buffer>((resolve, reject) => {
			const chunks: Buffer[] = [];
			stream.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
			stream.on('end', () => resolve(Buffer.concat(chunks)));
			stream.on('error', reject);
		});

		const contentType = stat.metaData?.['content-type'] ?? 'application/octet-stream';
		return { buffer, contentType };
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
