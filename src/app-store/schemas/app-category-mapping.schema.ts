// src/app-store/schemas/app-category-mapping.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: AppCategoryMapping.name })
export class AppCategoryMapping {
  @Prop({ type: Types.ObjectId, ref: 'AppItem', required: true })
  appId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ default: 0 })
  priority: number;
}

export type AppCategoryMappingDocument = AppCategoryMapping & Document;
export const AppCategoryMappingSchema =
  SchemaFactory.createForClass(AppCategoryMapping);
