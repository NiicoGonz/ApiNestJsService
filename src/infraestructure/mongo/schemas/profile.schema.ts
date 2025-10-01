import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProfileDocument = Profile &
  Document & {
    _id: Types.ObjectId;
    id: string;
  };

@Schema({ collection: 'profiles' })
export class Profile {
  @Prop({ required: true })
  partner_id: string;

  @Prop()
  description?: string;

  @Prop()
  slogan?: string;

  @Prop()
  qualities?: string;

  @Prop()
  category_id?: string;

  @Prop()
  insurance?: string;

  @Prop()
  licenses?: string;

  @Prop()
  workers_comp?: string;

  @Prop()
  banner_image?: string;

  @Prop()
  profile_image?: string;

  @Prop({ default: Date.now })
  created_at?: Date;

  @Prop({ default: Date.now })
  updated_at?: Date;

  @Prop({ default: 'ACTIVE' })
  status?: string;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);

ProfileSchema.set('toJSON', {
  transform: function (doc, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
