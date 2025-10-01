import {
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiParam,
} from '@nestjs/swagger';

import { StorageService } from '../services/storage.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Multer } from 'multer';
import { Public } from '../../infraestructure/authorize/decorators/public.decorator';
import { FileUploadResponseDto } from '../dto/upload-file.dto';

@ApiTags('Storage')
@Controller({
  path: 'storage',
})
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Public()
  @Get('/public/:path/:filename')
  @ApiOperation({ summary: 'Obtener archivo público' })
  @ApiParam({ name: 'path', description: 'Ruta del archivo' })
  @ApiParam({ name: 'filename', description: 'Nombre del archivo' })
  @ApiResponse({ status: 302, description: 'Redirección al archivo' })
  @ApiResponse({ status: 500, description: 'Error interno del servidor' })
  async getFileUrlPublic(
    @Req() req: any,
    @Param('path') path: string,
    @Param('filename') filename: string,
    @Res() res: any,
  ) {
    try {
      const response = await this.storageService.getFileUrl(path, filename);
      res.redirect(response);
    } catch (error) {
      console.error('Error:', error);
      throw new HttpException(
        'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('/:path/:filename')
  @ApiOperation({ summary: 'Obtener archivo privado' })
  @ApiParam({ name: 'path', description: 'Ruta del archivo' })
  @ApiParam({ name: 'filename', description: 'Nombre del archivo' })
  @ApiResponse({ status: 302, description: 'Redirección al archivo' })
  @ApiResponse({ status: 500, description: 'Error interno del servidor' })
  async getFileUrlPrivate(
    @Req() req: any,
    @Param('path') path: string,
    @Param('filename') filename: string,
    @Res() res: any,
  ) {
    try {
      const url = await this.storageService.getFileUrl(path, filename);
      res.redirect(url);
    } catch (error) {
      console.error('Error:', error);
      throw new HttpException(
        'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('/:space/:path')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('file'))
  @ApiOperation({ summary: 'Subir archivos' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'space', description: 'Espacio o bucket donde almacenar' })
  @ApiParam({ name: 'path', description: 'Ruta dentro del bucket' })
  @ApiResponse({
    status: 201,
    description: 'Archivos subidos exitosamente',
    type: [FileUploadResponseDto],
  })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  @ApiResponse({ status: 500, description: 'Error interno del servidor' })
  async uploadFiles(
    @Req() req: any,
    @UploadedFiles() files: Multer.File[],
    @Param('space') space: string,
    @Param('path') path: string,
  ): Promise<FileUploadResponseDto[]> {
    try {
      // Validar que se hayan enviado archivos
      if (!files || files.length === 0) {
        throw new BadRequestException('No se han enviado archivos');
      }

      const domain = req.headers?.host;
      const uploadResults = await Promise.all(
        files.map((file: Multer.File) =>
          this.storageService.uploadFile(domain || '', file, space, path),
        ),
      );
      return uploadResults;
    } catch (error) {
      console.error('Error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException(
        'Error interno del servidor',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
