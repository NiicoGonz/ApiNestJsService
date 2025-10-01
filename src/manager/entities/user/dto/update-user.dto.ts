import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsDateString } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsOptional()
  @IsString()
  password_reset_token?: string | null;

  @IsOptional()
  @IsDateString()
  password_reset_expires?: Date | null;
}
