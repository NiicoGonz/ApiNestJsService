import { ApiProperty } from '@nestjs/swagger';

export class Location {
  @ApiProperty({
    description: 'ID único de la ubicación',
    example: '507f1f77bcf86cd799439011',
  })
  id: string;

  @ApiProperty({
    description: 'Código de la ubicación',
    example: 'CO',
  })
  code: string;

  @ApiProperty({
    description: 'Nombre de la ubicación',
    example: 'Colombia',
  })
  name: string;

  @ApiProperty({
    description: 'Nivel de la ubicación (0=país, 1=departamento, 2=ciudad)',
    example: 0,
  })
  level: number;

  @ApiProperty({
    description: 'ID de referencia en GeoNames',
    example: 3686110,
  })
  reference_id: number;

  @ApiProperty({
    description: 'ID de la ubicación padre',
    example: 368148,
    required: false,
  })
  parent: number;

  constructor(
    id: string,
    code: string,
    name: string,
    level: number,
    reference_id: number,
    parent: number,
  ) {
    this.id = id;
    this.code = code;
    this.name = name;
    this.level = level;
    this.reference_id = reference_id;
    this.parent = parent;
  }
}
