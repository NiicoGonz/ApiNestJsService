import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoService } from './mongo.service';
import {
  User,
  UserSchema,
  Partner,
  PartnerSchema,
  Profile,
  ProfileSchema,
  WebPage,
  WebPageSchema,
  Category,
  CategorySchema,
  Service,
  ServiceSchema,
  Briefcase,
  BriefcaseSchema,
  Submission,
  SubmissionSchema,
} from './schemas';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.DATABASE_URL ||
        'mongodb+srv://ased:YRkgm6Xf2T78V8Ap@asedcluster.zsoy4.mongodb.net/ased?retryWrites=true&w=majority',
    ),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Partner.name, schema: PartnerSchema },
      { name: Profile.name, schema: ProfileSchema },
      { name: WebPage.name, schema: WebPageSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Service.name, schema: ServiceSchema },
      { name: Briefcase.name, schema: BriefcaseSchema },
      { name: Submission.name, schema: SubmissionSchema },
    ]),
  ],
  providers: [MongoService],
  exports: [MongoService],
})
export class MongoModule {}
