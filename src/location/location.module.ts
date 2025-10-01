import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LocationController } from './location.controller';
import { LocationService } from './services/location.service';
import { LocationModel, LocationSchema } from './schema/location.schema';
import { RestClientModule } from '../infraestructure/restclient/restclient.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LocationModel.name, schema: LocationSchema },
    ]),
    RestClientModule,
  ],
  controllers: [LocationController],
  providers: [LocationService],
  exports: [LocationService],
})
export class LocationModule {}
