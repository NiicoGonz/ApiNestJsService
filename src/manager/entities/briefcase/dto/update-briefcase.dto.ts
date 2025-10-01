import { PartialType } from '@nestjs/mapped-types';
import { CreateBriefcaseDto } from './create-briefcase.dto';

export class UpdateBriefcaseDto extends PartialType(CreateBriefcaseDto) {}
