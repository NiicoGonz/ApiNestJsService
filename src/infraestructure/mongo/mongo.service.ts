import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  User,
  UserDocument,
  Partner,
  PartnerDocument,
  Profile,
  ProfileDocument,
  WebPage,
  WebPageDocument,
  Category,
  CategoryDocument,
  Service,
  ServiceDocument,
  Briefcase,
  BriefcaseDocument,
  Submission,
  SubmissionDocument,
} from './schemas';

@Injectable()
export class MongoService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) public user: Model<UserDocument>,
    @InjectModel(Partner.name) public partner: Model<PartnerDocument>,
    @InjectModel(Profile.name) public profile: Model<ProfileDocument>,
    @InjectModel(WebPage.name) public webpage: Model<WebPageDocument>,
    @InjectModel(Category.name) public category: Model<CategoryDocument>,
    @InjectModel(Service.name) public service: Model<ServiceDocument>,
    @InjectModel(Briefcase.name) public briefcase: Model<BriefcaseDocument>,
    @InjectModel(Submission.name) public submission: Model<SubmissionDocument>,
  ) {}

  async onModuleInit() {
    // MongoDB connection is handled by MongooseModule
  }
}
