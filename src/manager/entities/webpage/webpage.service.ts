import { Injectable } from '@nestjs/common';
import { MongoService } from 'src/infraestructure/mongo/mongo.service';
import { CrudEntity } from 'src/manager/decorators/crud-entity.decorator';
import { EntityDTOs } from 'src/manager/decorators/entity-dtos.decorator';
import { GenericCrudService } from 'src/manager/manager.service';
import { WebPage } from 'src/infraestructure/mongo/schemas';
import { CreateWebpageDto } from './dto/create-webpage.dto';
import { UpdateWebPageDto } from './dto/update-webpage.dto';

@Injectable()
@CrudEntity('WebPage')
@EntityDTOs(CreateWebpageDto, UpdateWebPageDto)
export class WebPageService extends GenericCrudService<
  WebPage,
  CreateWebpageDto,
  UpdateWebPageDto
> {
  constructor(mongoService: MongoService) {
    super(mongoService, 'webpage');
  }
}
