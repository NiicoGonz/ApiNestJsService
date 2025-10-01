import { Injectable } from '@nestjs/common';
import { Multer } from 'multer';
import { ConfigService } from '@nestjs/config';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import { Readable } from 'stream';

@Injectable()
export class StorageService {
  private s3Client: S3Client;

  constructor(private readonly configService: ConfigService) {
    this.initS3Client();
  }

  private initS3Client(): void {
    const accessKeyId = this.configService.get<string>('AWS_SES_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'AWS_SES_SECRET_ACCESS_KEY',
    );
    const region = this.configService.get<string>('AWS_REGION');

    if (!accessKeyId || !secretAccessKey || !region) {
      throw new Error('AWS credentials not configured');
    }

    this.s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async upload(
    file: Multer.File,
    space: string,
    path: string,
    fileName: string = '',
  ): Promise<any> {
    const fileExtension = file.originalname?.split('.').pop();
    const fileNameSave = fileName
      ? `${fileName}.${fileExtension}`
      : file.originalname;

    const params = {
      Bucket: space,
      Key: `${path}/${fileNameSave}`,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    const command = new PutObjectCommand(params);
    const response = await this.s3Client.send(command);

    return response;
  }

  async uploadFile(
    domain: string,
    file: Multer.File,
    space: string,
    path: string,
  ): Promise<{ url_asset: string }> {
    try {
      const fileName = file.originalname;
      const params = {
        Bucket: space,
        Key: `${path}/${file.originalname}`,
        Body: file.buffer,
        ContentType: file.mimetype,
      };

      const command = new PutObjectCommand(params);
      await this.s3Client.send(command);

      const urlFile = `https://${domain}/storage/public/${path}/${fileName}`;
      return { url_asset: urlFile };
    } catch (error: any) {
      console.error('Error uploading file to S3:', error);
      throw new Error(
        `Error al subir el archivo: ${error?.message || 'Error desconocido'}`,
      );
    }
  }

  async getFileUrl(path: string, filename: string): Promise<string> {
    const cdnUrl = this.configService.get<string>('AWS_CDN_URL');
    if (!cdnUrl) {
      throw new Error('AWS CDN URL not configured');
    }
    const urlFile = `${cdnUrl}/${path}/${filename}`;
    return urlFile;
  }

  async getFile(space: string, filename: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: space,
      Key: filename,
    });

    const response = await this.s3Client.send(command);

    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const stream = response.Body as Readable;
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }

  async deleteFile(
    bucket: string,
    path: string,
    filename: string,
  ): Promise<void> {
    const params = {
      Bucket: bucket,
      Key: `${path}/${filename}`,
    };

    const command = new DeleteObjectCommand(params);
    await this.s3Client.send(command);
  }
}
