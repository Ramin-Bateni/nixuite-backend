import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Product } from './product.schema';
import { AppMediaSource, AppMediaType } from '@/common/enums/media-type.enum';

export type ProductMediaDocument = ProductMedia & Document;

@Schema({ collection: 'product_media', timestamps: true })
export class ProductMedia {
  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  productId: Types.ObjectId;

  @Prop({ required: true, enum: AppMediaType })
  type: AppMediaType;

  @Prop()
  url?: string;

  @Prop({ type: Types.ObjectId, ref: 'File' })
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
  
  @Prop({ default: 0 })
  priority: number;
}

export const ProductMediaSchema = SchemaFactory.createForClass(ProductMedia);
