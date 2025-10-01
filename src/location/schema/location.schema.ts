import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'location' })
export class LocationModel extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  reference_id: number;

  @Prop({ required: true })
  level: number;

  @Prop({ required: false })
  parent: number;
}

export const LocationSchema = SchemaFactory.createForClass(LocationModel);
