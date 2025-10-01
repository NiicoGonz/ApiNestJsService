import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WebPageDocument = WebPage &
  Document & {
    _id: Types.ObjectId;
    id: string;
  };

@Schema({ collection: 'webpages' })
export class WebPage {
  @Prop({ type: Object })
  banners?: any;

  @Prop({ type: Object })
  work_area?: any;

  @Prop({ type: Object })
  services?: any;

  @Prop({ type: Object })
  about?: any;

  @Prop()
  render?: string;

  @Prop()
  plane?: string;

  @Prop({ default: Date.now })
  creation_date?: Date;

  @Prop({ default: Date.now })
  last_publication_date?: Date;

  @Prop({ default: Date.now })
  created_at?: Date;

  @Prop({ default: Date.now })
  updated_at?: Date;

  @Prop({ default: 'ACTIVE' })
  status?: string;
}

export const WebPageSchema = SchemaFactory.createForClass(WebPage);

WebPageSchema.set('toJSON', {
  transform: function (doc, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
