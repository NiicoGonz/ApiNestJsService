import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ServiceDocument = Service &
  Document & {
    _id: Types.ObjectId;
    id: string;
  };

@Schema({ collection: 'services' })
export class Service {
  @Prop({ required: true })
  name: string;

  @Prop()
  friendly_url?: string;

  @Prop({ default: Date.now })
  created_at?: Date;

  @Prop({ default: Date.now })
  updated_at?: Date;

  @Prop({ default: 'ACTIVE' })
  status?: string;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);

ServiceSchema.set('toJSON', {
  transform: function (doc, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
