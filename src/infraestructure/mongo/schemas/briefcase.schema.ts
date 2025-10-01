import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BriefcaseDocument = Briefcase &
  Document & {
    _id: Types.ObjectId;
    id: string;
  };

@Schema({ collection: 'briefcases' })
export class Briefcase {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  category_id: string;

  @Prop({ type: Object, required: true })
  partner: any;

  @Prop({ type: [String], default: [] })
  files: string[];

  @Prop({ default: Date.now })
  created_at?: Date;

  @Prop({ default: Date.now })
  updated_at?: Date;

  @Prop({ default: 'ACTIVE' })
  status?: string;
}

export const BriefcaseSchema = SchemaFactory.createForClass(Briefcase);

BriefcaseSchema.set('toJSON', {
  transform: function (doc, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
