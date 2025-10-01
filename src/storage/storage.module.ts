import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StorageService } from './services/storage.service';
import { StorageController } from './controller/storage.controller';
import { RestClientModule } from '../infraestructure/restclient/restclient.module';

@Module({
  imports: [ConfigModule, RestClientModule],
  providers: [StorageService],
  controllers: [StorageController],
  exports: [StorageService],
})
export class StorageModule {}
