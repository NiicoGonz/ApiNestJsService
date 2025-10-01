import { Injectable } from '@nestjs/common';
import { Service } from '../../../infraestructure/mongo/schemas';
import { GenericCrudService } from '../../manager.service';
import { CrudEntity } from '../../decorators/crud-entity.decorator';
import { EntityDTOs } from '../../decorators/entity-dtos.decorator';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { MongoService } from '../../../infraestructure/mongo/mongo.service';

@Injectable()
@CrudEntity('service')
@EntityDTOs(CreateServiceDto, UpdateServiceDto)
export class ServiceService extends GenericCrudService<
  Service,
  CreateServiceDto,
  UpdateServiceDto
> {
  constructor(mongoService: MongoService) {
    super(mongoService, 'service');
  }
}
