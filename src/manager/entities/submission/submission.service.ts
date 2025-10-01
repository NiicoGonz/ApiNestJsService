import { Injectable } from '@nestjs/common';
import { Submission } from '../../../infraestructure/mongo/schemas';
import { GenericCrudService } from '../../manager.service';
import { CrudEntity } from '../../decorators/crud-entity.decorator';
import { EntityDTOs } from '../../decorators/entity-dtos.decorator';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { MongoService } from '../../../infraestructure/mongo/mongo.service';

@Injectable()
@CrudEntity('submission')
@EntityDTOs(CreateSubmissionDto, UpdateSubmissionDto)
export class SubmissionService extends GenericCrudService<
  Submission,
  CreateSubmissionDto,
  UpdateSubmissionDto
> {
  constructor(mongoService: MongoService) {
    super(mongoService, 'submission');
  }
}
