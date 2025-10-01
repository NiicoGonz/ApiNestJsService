import {
  IsString,
  IsEnum,
  IsArray,
  ValidateNested,
  IsNumberString,
  IsOptional,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AmountDto {
  @IsString()
  currency: string;

  @IsString()
  value: string;
}

export class ChargeModelDto {
  @IsEnum(['SHIPPING', 'TAX'])
  type: 'SHIPPING' | 'TAX';

  @ValidateNested()
  @Type(() => AmountDto)
  amount: AmountDto;
}

export class PaymentDefinitionDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsEnum(['REGULAR', 'TRIAL'])
  type: 'REGULAR' | 'TRIAL';

  @IsEnum(['DAY', 'WEEK', 'MONTH', 'YEAR'])
  frequency: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';

  @IsString()
  frequencyInterval: string;

  @ValidateNested()
  @Type(() => AmountDto)
  amount: AmountDto;

  @IsString()
  cycles: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChargeModelDto)
  chargeModels?: ChargeModelDto[];
}

export class MerchantPreferencesDto {
  @ValidateNested()
  @Type(() => AmountDto)
  setupFee: AmountDto;

  @IsUrl()
  cancelUrl: string;

  @IsUrl()
  returnUrl: string;

  @IsString()
  acceptedPaymentType: string;

  @IsString()
  autoBillAmount: string;

  @IsString()
  initialFailAmountAction: string;

  @IsString()
  maxFailAttempts: string;
}

export class CreatePlanDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsEnum(['FIXED', 'INFINITE'])
  type: 'FIXED' | 'INFINITE';

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentDefinitionDto)
  paymentDefinitions: PaymentDefinitionDto[];

  @ValidateNested()
  @Type(() => MerchantPreferencesDto)
  merchantPreferences: MerchantPreferencesDto;
}
