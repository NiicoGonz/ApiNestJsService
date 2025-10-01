import { Injectable } from '@nestjs/common';
import { GenericCrudService } from '../../manager.service';
import { CrudEntity } from '../../decorators/crud-entity.decorator';
import { EntityDTOs } from '../../decorators/entity-dtos.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { MongoService } from '../../../infraestructure/mongo/mongo.service';
import { BcryptService } from 'src/infraestructure/bcrypt/bcrypt.service';
import { User, UserDocument } from '../../../infraestructure/mongo/schemas';

@Injectable()
@CrudEntity('user')
@EntityDTOs(CreateUserDto, UpdateUserDto)
export class UserService extends GenericCrudService<
  UserDocument,
  CreateUserDto,
  UpdateUserDto
> {
  constructor(
    mongoService: MongoService,
    private readonly bcryptService: BcryptService,
  ) {
    super(mongoService, 'user');
  }

  async create(data: CreateUserDto): Promise<UserDocument> {
    const hashedPassword = await this.bcryptService.hash(data.password);
    const normalizedData = {
      ...data,
      password: hashedPassword,
    };
    return super.create(normalizedData);
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.mongoService.user.findOne({ username }).exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.mongoService.user.findOne({ email }).exec();
  }

  async findByUsernameOrEmail(
    username: string,
    email: string,
  ): Promise<UserDocument | null> {
    return this.mongoService.user
      .findOne({
        $or: [{ username }, { email }],
      })
      .exec();
  }
}
