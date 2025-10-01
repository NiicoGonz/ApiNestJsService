import { IsString, IsOptional, IsUrl } from 'class-validator';

export class CreateProfileDto {
  @IsString()
  partner_id: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  insurance?: string;

  @IsOptional()
  @IsString()
  licenses?: string;

  @IsOptional()
  @IsString()
  qualities?: string;

  @IsOptional()
  @IsString()
  slogan?: string;

  @IsOptional()
  @IsString()
  workers_comp?: string;

  @IsOptional()
  @IsUrl()
  profile_image?: string;

  @IsOptional()
  @IsUrl()
  banner_image?: string;
}
