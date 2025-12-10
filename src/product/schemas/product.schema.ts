// src/product/schemas/product.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ProductType, ProductStatus } from '@/common/enums/product-type.enum';

export type ProductDocument = Product & Document;

/**
 * 📦 Main Product Schema
 * Represents all products: NixApp, NixTheme, NixAsset
 */
@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, enum: Object.values(ProductType) })
  productType: ProductType; // nixapp, nixtheme, nixasset

  @Prop({ required: true, default: '1.0.0' })
  manifestVersion: string;

  @Prop({ required: true })
  name: string; // Internal name (slug)

  @Prop({ type: Object, required: true })
  displayName: Record<string, string>; // { en: "...", fa: "..." }

  @Prop({ required: true })
  version: string; // Semantic versioning

  @Prop({ type: Object, required: true })
  description: Record<string, string>;

  @Prop({ type: Object })
  shortDescription?: Record<string, string>;

  @Prop({ type: [String], default: [] })
  tags: string[]; // For search/discovery

  // @Prop({ required: true })
  // category: string; // DEPRECATED: Use ProductCategoryMapping

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  designerId: Types.ObjectId; // Creator

  @Prop({ 
    type: String, 
    enum: Object.values(ProductStatus), 
    default: ProductStatus.Draft 
  })
  status: ProductStatus;

  @Prop({ type: String })
  filePath?: string; // Path to uploaded .nixapp/.nixtheme/.nixasset file

  @Prop({ type: Number, default: 0 })
  fileSize?: number; // In bytes

  // DEPRECATED: Moved to ProductMedia
  // @Prop({ type: [String], default: [] })
  // screenshots: string[]; 

  // DEPRECATED: Moved to ProductMedia
  // @Prop({ type: String })
  // iconUrl?: string;

  // DEPRECATED: Moved to ProductMedia
  // @Prop({ type: String })
  // bannerUrl?: string;

  // DEPRECATED: Moved to ProductMedia
  // @Prop({ type: String })
  // previewVideoUrl?: string;

  @Prop({ type: Object })
  author: {
    name: string;
    email?: string;
    website?: string;
  };

  @Prop({ type: Array, default: [] })
  plans: Array<{
    id: string;
    name: Record<string, string>;
    description: Record<string, string>;
    type: 'free' | 'paid' | 'trial';
    price: number;
    currency: string;
    duration: number;
    durationUnit: string;
    isDefault: boolean;
    features: Array<Record<string, string>>;
  }>;

  @Prop({ type: [String], default: [] })
  supportedLocales: string[];

  @Prop({ type: Object })
  permissions?: {
    required: string[];
    optional: string[];
  };

  @Prop({ type: Date })
  submittedAt?: Date;

  @Prop({ type: Date })
  publishedAt?: Date;

  @Prop({ type: Number, default: 0 })
  downloadCount: number;

  @Prop({ type: Number, default: 0 })
  rating: number;

  @Prop({ type: Number, default: 0 })
  ratingCount: number;

  @Prop({ type: Object })
  metadata?: Record<string, any>; // Additional product-specific data

  @Prop({ type: Object })
  rawManifest?: Record<string, any>; // Original JSON manifest
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Indexes
ProductSchema.index({ designerId: 1 });
ProductSchema.index({ status: 1 });
ProductSchema.index({ productType: 1 });
ProductSchema.index({ tags: 1 });
// ProductSchema.index({ category: 1 }); // DEPRECATED
ProductSchema.index({ name: 1, version: 1 }, { unique: true });



