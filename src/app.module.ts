import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongoModule } from './infraestructure/mongo/mongo.module';
import { ManagerModule } from './manager/manager.module';
import { AuthModule } from './auth/auth.module';
import { PaypalModule } from './paypal/paypal.module';
import { LocationModule } from './location/location.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongoModule,
    ManagerModule,
    AuthModule,
    PaypalModule,
    LocationModule,
    StorageModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
