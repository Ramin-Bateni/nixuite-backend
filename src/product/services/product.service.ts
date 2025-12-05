// src/product/services/product.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { ProductReview, ProductReviewDocument } from '../schemas/product-review.schema';
import { SubmitProductDto } from '../dtos/submit-product.dto';
import { SubmitReviewDto } from '../dtos/submit-review.dto';
import { ProductStatus } from '@/common/enums/product-type.enum';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(ProductReview.name) private reviewModel: Model<ProductReviewDocument>,
  ) {}

  /**
   * 📤 Submit new product from Studio
   */
  async submitProduct(
    designerId: string,
    dto: SubmitProductDto,
    filePath: string,
    fileSize: number,
  ): Promise<ProductDocument> {
    const product = new this.productModel({
      ...dto,
      designerId: new Types.ObjectId(designerId),
      status: ProductStatus.Submitted,
      filePath,
      fileSize,
      submittedAt: new Date(),
    });

    await product.save();

    // TODO: Trigger validation and AI scan
    // await this.triggerValidation(product._id);

    return product;
  }

  /**
   * 👨‍💼 Submit human review
   */
  async submitReview(
    productId: string,
    reviewerId: string,
    dto: SubmitReviewDto,
  ): Promise<ProductReviewDocument> {
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Get reviewer info from User model
    // For now, we'll use placeholder
    const review = new this.reviewModel({
      productId: new Types.ObjectId(productId),
      productVersion: product.version,
      reviewerType: 'human',
      reviewerId: new Types.ObjectId(reviewerId),
      // reviewerName, reviewerEmail, reviewerDepartment will be populated from User
      status: dto.status,
      comments: dto.comments,
      tags: dto.tags,
      reviewedAt: new Date(),
    });

    await review.save();

    // Update product status
    product.status = dto.status;
    await product.save();

    return review;
  }

  /**
   * 📋 Get products by designer
   */
  async getDesignerProducts(designerId: string): Promise<ProductDocument[]> {
    return this.productModel
      .find({ designerId: new Types.ObjectId(designerId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  /**
   * 📋 Get pending products for review
   */
  async getPendingProducts(): Promise<ProductDocument[]> {
    return this.productModel
      .find({ status: ProductStatus.PendingReview })
      .populate('designerId', 'firstName lastName email')
      .sort({ submittedAt: 1 })
      .exec();
  }

  /**
   * 📄 Get product by ID with reviews
   */
  async getProductWithReviews(productId: string): Promise<any> {
    const product = await this.productModel
      .findById(productId)
      .populate('designerId', 'firstName lastName email')
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const reviews = await this.reviewModel
      .find({ productId: new Types.ObjectId(productId) })
      .populate('reviewerId', 'firstName lastName email department')
      .sort({ reviewedAt: -1 })
      .exec();

    return {
      product,
      reviews,
    };
  }

  /**
   * 📊 Get product statistics
   */
  async getProductStats(productId: string): Promise<any> {
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const reviewCount = await this.reviewModel.countDocuments({ 
      productId: new Types.ObjectId(productId) 
    });

    return {
      downloadCount: product.downloadCount,
      rating: product.rating,
      ratingCount: product.ratingCount,
      reviewCount,
      status: product.status,
    };
  }
}


