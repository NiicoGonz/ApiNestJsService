import { IsBoolean, IsNumber, IsString } from 'class-validator';

export class CreateWebpageDto {
  @IsString()
  name: string;

  @IsString()
  friendly_url: string;

  @IsBoolean()
  favorite: boolean;

  @IsNumber()
  order: number;

  parent: string;
}
