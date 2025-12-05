// src/product/controllers/product.controller.ts
import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '@/auth/jwt.auth.gaurd';
import { Roles } from '@/common/decorators/roles.decorator';
import { RolesGuard } from '@/common/guards/roles.guard';
import { ProductService } from '../services/product.service';
import { SubmitProductDto } from '../dtos/submit-product.dto';
import { SubmitReviewDto } from '../dtos/submit-review.dto';
import { UserRole } from '@/common/enums';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * 📤 Submit new product (Designer only)
   * POST /products/submit
   */
  @Post('submit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Designer, UserRole.Admin)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './storage/products',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowedExts = ['.nixapp', '.nixtheme', '.nixasset'];
        const ext = extname(file.originalname).toLowerCase();
        if (!allowedExts.includes(ext)) {
          return cb(
            new BadRequestException(`Only ${allowedExts.join(', ')} files are allowed`),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 500 * 1024 * 1024, // 500MB max
      },
    }),
  )
  async submitProduct(
    @Request() req,
    @Body() dto: SubmitProductDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Product file is required');
    }

    const product = await this.productService.submitProduct(
      req.user.userId,
      dto,
      file.path,
      file.size,
    );

    return {
      success: true,
      message: 'Product submitted successfully',
      productId: product._id,
      status: product.status,
    };
  }

  /**
   * 👨‍💼 Submit review (Reviewer only)
   * POST /products/:id/review
   */
  @Post(':id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Reviewer, UserRole.Admin)
  async submitReview(
    @Param('id') productId: string,
    @Request() req,
    @Body() dto: SubmitReviewDto,
  ) {
    const review = await this.productService.submitReview(
      productId,
      req.user.userId,
      dto,
    );

    return {
      success: true,
      message: 'Review submitted successfully',
      reviewId: review._id,
      status: review.status,
    };
  }

  /**
   * 📋 Get my products (Designer)
   * GET /products/my
   */
  @Get('my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Designer, UserRole.Admin)
  async getMyProducts(@Request() req) {
    const products = await this.productService.getDesignerProducts(req.user.userId);
    return {
      success: true,
      count: products.length,
      products,
    };
  }

  /**
   * 📋 Get pending products (Reviewer)
   * GET /products/pending
   */
  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Reviewer, UserRole.Admin)
  async getPendingProducts() {
    const products = await this.productService.getPendingProducts();
    return {
      success: true,
      count: products.length,
      products,
    };
  }

  /**
   * 📄 Get product details with reviews
   * GET /products/:id
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getProduct(@Param('id') id: string) {
    const data = await this.productService.getProductWithReviews(id);
    return {
      success: true,
      ...data,
    };
  }

  /**
   * 📊 Get product statistics
   * GET /products/:id/stats
   */
  @Get(':id/stats')
  @UseGuards(JwtAuthGuard)
  async getProductStats(@Param('id') id: string) {
    const stats = await this.productService.getProductStats(id);
    return {
      success: true,
      ...stats,
    };
  }
}


