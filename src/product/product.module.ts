
// src/product/product.module.ts
import { Module } from '@nestjs/common';
import { ProductService } from './services/product.service';
import { ProductController } from './controllers/product.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './schemas/product.schema';
import { ProductMedia, ProductMediaSchema } from './schemas/product-media.schema';
import { ProductReview, ProductReviewSchema } from './schemas/product-review.schema';
import {
  ProductTagMapping,
  ProductTagMappingSchema,
} from './schemas/product-tag-mapping.schema';
import { TagModule } from '../tag/tag.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: ProductMedia.name, schema: ProductMediaSchema },
      { name: ProductReview.name, schema: ProductReviewSchema },
      {
        name: ProductTagMapping.name,
        schema: ProductTagMappingSchema,
      },
    ]),
    TagModule,
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}



