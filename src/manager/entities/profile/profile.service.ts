import { Injectable } from '@nestjs/common';
import { GenericCrudService } from '../../manager.service';
import { CrudEntity } from '../../decorators/crud-entity.decorator';
import { EntityDTOs } from '../../decorators/entity-dtos.decorator';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { MongoService } from '../../../infraestructure/mongo/mongo.service';
import {
  Profile,
  ProfileDocument,
} from '../../../infraestructure/mongo/schemas';

@Injectable()
@CrudEntity('profile')
@EntityDTOs(CreateProfileDto, UpdateProfileDto)
export class ProfileService extends GenericCrudService<
  ProfileDocument,
  CreateProfileDto,
  UpdateProfileDto
> {
  constructor(mongoService: MongoService) {
    super(mongoService, 'profile');
  }

  async findByPartnerId(partnerId: string): Promise<ProfileDocument | null> {
    return this.mongoService.profile.findOne({ partner_id: partnerId }).exec();
  }

  async createOrUpdateByPartnerId(
    partnerId: string,
    data: CreateProfileDto,
  ): Promise<ProfileDocument> {
    const existingProfile = await this.findByPartnerId(partnerId);

    if (existingProfile) {
      return this.update(existingProfile.id, data);
    } else {
      return this.create({ ...data, partner_id: partnerId });
    }
  }
}
