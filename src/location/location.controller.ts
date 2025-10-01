import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { LocationService } from './services/location.service';
import { Public } from '../infraestructure/authorize/decorators/public.decorator';
import { Location } from './domain/location.domain';

@ApiTags('location')
@Controller({
  path: 'location',
})
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Obtener ubicaciones por nivel',
    description:
      'Obtiene ubicaciones geográficas (países, departamentos, ciudades) según el nivel especificado',
  })
  @ApiQuery({
    name: 'level',
    required: true,
    type: Number,
    description:
      'Nivel de ubicación: 0=países, 1=departamentos/estados, 2=ciudades',
  })
  @ApiQuery({
    name: 'code',
    required: false,
    type: Number,
    description: 'Código de la ubicación padre (requerido para level > 0)',
  })
  @ApiQuery({
    name: 'country',
    required: false,
    type: String,
    description: 'Código del país (requerido para level = 0)',
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    type: String,
    description: 'Idioma de respuesta (por defecto: es)',
    example: 'es',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de ubicaciones obtenida exitosamente',
    type: [Location],
  })
  async getAll(
    @Query('code') code: number,
    @Query('level') level: number,
    @Query('country') country: string,
    @Query('lang') lang: string,
  ): Promise<Location[]> {
    return this.locationService.getLocationByLevel(level, code, country, lang);
  }
}
