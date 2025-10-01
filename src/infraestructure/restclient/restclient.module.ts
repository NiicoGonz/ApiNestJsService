import { Module } from '@nestjs/common';
import { RestClient } from './restclient';

@Module({
  providers: [RestClient],
  exports: [RestClient],
})
export class RestClientModule {}
