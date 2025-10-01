import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PartnerDocument = Partner &
  Document & {
    _id: Types.ObjectId;
    id: string;
  };

@Schema({ collection: 'partners' })
export class Partner {
  @Prop({ required: true })
  first_name: string;

  @Prop({ required: true })
  last_name: string;

  @Prop()
  phone?: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, unique: true })
  company_name: string;

  @Prop({ required: true })
  category_id: string;

  @Prop({ required: true })
  user_id: string;

  @Prop({ default: Date.now })
  registration_date?: Date;

  @Prop({ default: 'ACTIVE' })
  status?: string;
}

export const PartnerSchema = SchemaFactory.createForClass(Partner);

PartnerSchema.set('toJSON', {
  transform: function (doc, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
