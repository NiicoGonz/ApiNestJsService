import {
  IsString,
  IsOptional,
  IsObject,
  ValidateNested,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ApplicationContextDto {
  @IsOptional()
  @IsUrl()
  returnUrl?: string;

  @IsOptional()
  @IsUrl()
  cancelUrl?: string;

  @IsOptional()
  @IsString()
  brandName?: string;

  @IsOptional()
  @IsString()
  locale?: string;

  @IsOptional()
  @IsString()
  landingPage?: string;

  @IsOptional()
  @IsString()
  userAction?: string;

  @IsOptional()
  @IsObject()
  paymentMethod?: {
    payerSelected?: string;
    payeePreferred?: string;
  };
}

export class CreateSubscriptionDto {
  @IsString()
  planId: string;

  @IsString()
  customerId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ApplicationContextDto)
  applicationContext?: ApplicationContextDto;
}
