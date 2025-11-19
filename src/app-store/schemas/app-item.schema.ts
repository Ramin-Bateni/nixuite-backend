// src/app-store/schemas/app-item.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

// @Schema({ collection: AppItemCategory.name })
// export class AppItemCategory {
//   @Prop({ required: true })
//   name: string;

//   @Prop({ default: 0 })
//   priority: number;
// }

// export const AppItemCategorySchema =
//   SchemaFactory.createForClass(AppItemCategory);

@Schema({ collection: AppItem.name, timestamps: true })
export class AppItem {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  shortDescription: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: ['nixApp', 'standaloneApp'] })
  type: string;

  // downloadUrl only required for standaloneApp
  @Prop({
    required(this: AppItem) {
      return this.type === 'standaloneApp';
    },
  })
  downloadUrl?: string;

  @Prop({ required: true })
  version: string;

  @Prop({ default: 0 })
  globalPriority: number;

  @Prop({ type: [Types.ObjectId], ref: 'AppCategoryMapping', default: [] })
  categories: Types.ObjectId[];
}

export const AppItemSchema = SchemaFactory.createForClass(AppItem);
export type AppItemDocument = AppItem & Document;

// Add an index for text search. It increases the search performance.
AppItemSchema.index({ title: 'text' }, { default_language: 'english' });
