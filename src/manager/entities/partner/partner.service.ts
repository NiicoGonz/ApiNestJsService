import { BadRequestException, Injectable } from '@nestjs/common';
import { CrudEntity } from 'src/manager/decorators/crud-entity.decorator';
import { EntityDTOs } from 'src/manager/decorators/entity-dtos.decorator';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';
import { GenericCrudService } from 'src/manager/manager.service';
import { MongoService } from 'src/infraestructure/mongo/mongo.service';
import { BcryptService } from 'src/infraestructure/bcrypt/bcrypt.service';
import { Partner } from 'src/infraestructure/mongo/schemas';
import { UserService } from '../user/user.service';

@Injectable()
@CrudEntity('Partner')
@EntityDTOs(CreatePartnerDto, UpdatePartnerDto)
export class PartnerService extends GenericCrudService<
  Partner,
  CreatePartnerDto,
  UpdatePartnerDto
> {
  constructor(
    mongoService: MongoService,
    private readonly bcryptService: BcryptService,
    private readonly userService: UserService,
  ) {
    super(mongoService, 'partner');
  }

  async create(data: CreatePartnerDto): Promise<Partner> {
    await this.validatePartner(data);

    const hashedPassword = await this.bcryptService.hash(data.password);

    const user = await this.userService.create({
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      email: data.email,
      username: data.username,
      password: hashedPassword,
    });

    const partnerData: any = {
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      email: data.email,
      company_name: data.company_name,
      category_id: data.category_id,
      user_id: user.id,
    };

    return await super.create(partnerData);
  }

  async validatePartner(data: CreatePartnerDto) {
    const validateUser = await this.userService.findAll({
      $or: [{ email: data.email }, { username: data.username }],
    });

    if (validateUser.length > 0) {
      throw new BadRequestException('User already exists');
    }

    const validatePartner = await super.findAll({
      company_name: data.company_name,
    });

    if (validatePartner.length > 0) {
      throw new BadRequestException('Partner already exists');
    }
  }
}
