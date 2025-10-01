import { Injectable } from '@nestjs/common';
import { Category } from '../../../infraestructure/mongo/schemas';
import { GenericCrudService } from '../../manager.service';
import { CrudEntity } from '../../decorators/crud-entity.decorator';
import { EntityDTOs } from '../../decorators/entity-dtos.decorator';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { MongoService } from '../../../infraestructure/mongo/mongo.service';

@Injectable()
@CrudEntity('category')
@EntityDTOs(CreateCategoryDto, UpdateCategoryDto)
export class CategoryService extends GenericCrudService<
  Category,
  CreateCategoryDto,
  UpdateCategoryDto
> {
  constructor(mongoService: MongoService) {
    super(mongoService, 'category');
  }
}
