import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsObject,
} from 'class-validator';

export class CreateBriefcaseDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  category_id: string;

  @IsObject()
  @IsNotEmpty()
  partner: any;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  files?: string[];
}
