// src/product/schemas/product-review.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ProductStatus } from '@/common/enums/product-type.enum';

export type ProductReviewDocument = ProductReview & Document;

/**
 * 👨‍💼 Product Review Schema
 * Records all reviews (AI and Human) for products
 */
@Schema({ timestamps: true })
export class ProductReview {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true })
  productVersion: string; // Which version was reviewed

  @Prop({ type: String, enum: ['ai', 'human'], required: true })
  reviewerType: 'ai' | 'human';

  @Prop({ type: Types.ObjectId, ref: 'User' })
  reviewerId?: Types.ObjectId; // null for AI, user ID for human

  @Prop({ type: String })
  reviewerName?: string; // null for AI, name for human

  @Prop({ type: String })
  reviewerEmail?: string; // null for AI, email for human

  @Prop({ type: String })
  reviewerDepartment?: string; // null for AI, department for human

  @Prop({ 
    type: String, 
    enum: Object.values(ProductStatus), 
    required: true 
  })
  status: ProductStatus; // approved, rejected_*

  @Prop({ type: String })
  comments?: string; // Review notes

  @Prop({ type: Array, default: [] })
  tags?: Array<{
    tagType: string; // functionality, copyright, performance, etc.
    severity: 'pass' | 'warning' | 'fail' | 'violation' | 'none';
    description?: string;
  }>;

  @Prop({ type: Object })
  aiScanResults?: {
    securityScore: number;
    findings: Array<{
      severity: 'low' | 'medium' | 'high' | 'critical';
      category: string;
      description: string;
      location?: string;
    }>;
  };

  @Prop({ type: Date, default: Date.now })
  reviewedAt: Date;
}

export const ProductReviewSchema = SchemaFactory.createForClass(ProductReview);

// Indexes
ProductReviewSchema.index({ productId: 1, productVersion: 1 });
ProductReviewSchema.index({ reviewerId: 1 });
ProductReviewSchema.index({ status: 1 });
ProductReviewSchema.index({ reviewerType: 1 });



