import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Product } from './product.schema';
import { Tag } from '@/tag/schemas/tag.schema';

@Schema({ timestamps: true, collection: 'product_tag_mappings' })
export class ProductTagMapping {
  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  productId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Tag.name, required: true })
  tagId: Types.ObjectId;

  @Prop({ default: 0 })
  priority: number;
}

export type ProductTagMappingDocument = ProductTagMapping & Document;
export const ProductTagMappingSchema =
  SchemaFactory.createForClass(ProductTagMapping);
