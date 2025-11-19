import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CategoryDocument = Category & Document;

// category.schema.ts
@Schema({ collection: Category.name })
export class Category {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  type: 'app' | 'media' | 'article';

  @Prop({ required: true })
  displayName: string;

  @Prop()
  description?: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

// Name+Type must NOT be duplicated
// For example we should not be able to have 2 categories with 'Game' as name and 'App' as type
CategorySchema.index({ name: 1, type: 1 }, { unique: true });
