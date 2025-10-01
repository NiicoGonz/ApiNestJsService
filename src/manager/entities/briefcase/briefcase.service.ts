import { Injectable } from '@nestjs/common';
import { Briefcase } from '../../../infraestructure/mongo/schemas';
import { GenericCrudService } from '../../manager.service';
import { CrudEntity } from '../../decorators/crud-entity.decorator';
import { EntityDTOs } from '../../decorators/entity-dtos.decorator';
import { CreateBriefcaseDto } from './dto/create-briefcase.dto';
import { UpdateBriefcaseDto } from './dto/update-briefcase.dto';
import { MongoService } from '../../../infraestructure/mongo/mongo.service';

@Injectable()
@CrudEntity('briefcase')
@EntityDTOs(CreateBriefcaseDto, UpdateBriefcaseDto)
export class BriefcaseService extends GenericCrudService<
  Briefcase,
  CreateBriefcaseDto,
  UpdateBriefcaseDto
> {
  constructor(mongoService: MongoService) {
    super(mongoService, 'briefcase');
  }
}
