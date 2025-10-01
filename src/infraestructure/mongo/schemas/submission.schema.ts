import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SubmissionDocument = Submission &
  Document & {
    _id: Types.ObjectId;
    id: string;
  };

@Schema({ collection: 'requesthubs' })
export class Submission {
  @Prop({ required: true })
  first_name: string;

  @Prop({ required: true })
  last_name: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  budget: string;

  @Prop({ required: true })
  category_id: string;

  @Prop({ required: true })
  phone: string;

  @Prop()
  phone2?: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], default: [] })
  files: string[];

  @Prop({ type: Object, required: true })
  location: any;

  @Prop({ default: Date.now })
  created_at?: Date;

  @Prop({ default: Date.now })
  updated_at?: Date;

  @Prop({ default: 'ACTIVE' })
  status?: string;
}

export const SubmissionSchema = SchemaFactory.createForClass(Submission);

SubmissionSchema.set('toJSON', {
  transform: function (doc, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
