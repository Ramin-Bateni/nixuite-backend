// src/app-store/schemas/app-media.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AppItem } from './app-item.schema';
import { AppMediaSource, AppMediaType } from '@common/enums/media-type.enum';

export type AppMediaDocument = AppMedia & Document;

@Schema({ collection: AppMedia.name, timestamps: true })
export class AppMedia {
  @Prop({ type: Types.ObjectId, ref: AppItem.name, required: true })
  appId: Types.ObjectId;

  @Prop({ required: true, enum: AppMediaType })
  type: AppMediaType;

  @Prop()
  url?: string;

  @Prop({ type: Types.ObjectId, ref: File.name })
  fileId?: Types.ObjectId;

  @Prop({ required: true, enum: AppMediaSource, default: AppMediaSource.AUTO })
  source: AppMediaSource;

  @Prop({ required: true, default: false })
  isCover: boolean;

  @Prop({ required: false })
  alt?: string;

  @Prop({ required: false })
  caption?: string;

  @Prop({ required: false })
  title?: string;
}

export const AppMediaSchema = SchemaFactory.createForClass(AppMedia);
