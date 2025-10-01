import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';

import { MongoModule } from '../infraestructure/mongo/mongo.module';
import { BcryptModule } from 'src/infraestructure/bcrypt/bcrypt.module';
import { CrudDiscoveryService } from './services/crud-discovery.service';
import { DynamicValidationInterceptor } from './interceptors/dynamic-validation.interceptor';
import { ManagerController } from './manager.controller';

import { UserService } from './entities/user/user.service';
import { PartnerService } from './entities/partner/partner.service';
import { ProfileService } from './entities/profile/profile.service';
import { WebPageService } from './entities/webpage/webpage.service';
import { CategoryService } from './entities/category/category.service';
import { ServiceService } from './entities/service/service.service';
import { BriefcaseService } from './entities/briefcase/briefcase.service';
import { SubmissionService } from './entities/submission/submission.service';

const ENTITY_SERVICES = [
  UserService,
  PartnerService,
  ProfileService,
  WebPageService,
  CategoryService,
  ServiceService,
  BriefcaseService,
  SubmissionService,
];

@Module({
  imports: [MongoModule, DiscoveryModule, BcryptModule],
  controllers: [ManagerController],
  providers: [
    CrudDiscoveryService,
    DynamicValidationInterceptor,
    ...ENTITY_SERVICES,
  ],
  exports: [CrudDiscoveryService, ...ENTITY_SERVICES],
})
export class ManagerModule {}
