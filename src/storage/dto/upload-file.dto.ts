import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class UploadFileDto {
  @ApiProperty({
    description: 'Espacio o bucket donde se almacenará el archivo',
    example: 'my-bucket',
  })
  @IsString()
  @IsNotEmpty()
  space: string;

  @ApiProperty({
    description: 'Ruta dentro del bucket donde se almacenará el archivo',
    example: 'images/profile',
  })
  @IsString()
  @IsNotEmpty()
  path: string;
}

export class FileUploadResponseDto {
  @ApiProperty({
    description: 'URL del archivo subido',
    example: 'https://example.com/storage/public/images/profile/photo.jpg',
  })
  url_asset: string;
}
