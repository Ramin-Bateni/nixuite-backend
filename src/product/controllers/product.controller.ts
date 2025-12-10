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
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  ParseArrayPipe,
  Patch,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { RolesGuard } from '@/common/guards/roles.guard';
import { ProductService } from '../services/product.service';
import { SubmitProductDto } from '../dtos/submit-product.dto';
import { SubmitReviewDto } from '../dtos/submit-review.dto';
import { UserRole } from '@/common/enums';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Public } from '@/common/decorators/public.decorator';
import { ApiOperation, ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { PaginatedResult } from '@/common/dtos/paginatedResult.dto';
import { ProductWithTagsDto, ProductWithFullDetailsDto } from '../dtos/product.dto';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * 🌐 Get supported languages
   * GET /products/supported-languages
   */
  @Public()
  @Get('supported-languages')
  @ApiOperation({ summary: 'Get list of supported languages' })
  async getSupportedLanguages() {
    return this.productService.getSupportedLanguages();
  }

  /**
   * 📋 Get list of products
   * GET /products
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Get list of products' })
  @ApiOkResponse({ type: PaginatedResult<ProductWithTagsDto> })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'tags', required: false, type: [String] })
  async getProducts(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('tags', new DefaultValuePipe([]), new ParseArrayPipe({ items: String, optional: true, separator: ',' })) tags?: string[],
  ): Promise<PaginatedResult<ProductWithTagsDto>> {
    return this.productService.findProductsWithTags(page, limit, search, tags);
  }

  /**
   * 📄 Get list of products with full details
   * GET /products/details
   */
  @Public()
  @Get('details')
  @ApiOperation({ summary: 'Get list of products with full details' })
  @ApiOkResponse({ type: PaginatedResult<ProductWithFullDetailsDto> })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'tags', required: false, type: [String] })
  async getProductsWithDetails(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('tags', new DefaultValuePipe([]), new ParseArrayPipe({ items: String, optional: true, separator: ',' })) tags?: string[],
  ): Promise<PaginatedResult<ProductWithFullDetailsDto>> {
    return this.productService.findProductsWithFullDetails(page, limit, search, tags);
  }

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
   * ✏️ Create a new product (metadata only)
   * POST /products
   */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Designer, UserRole.Admin)
  @ApiOperation({ summary: 'Create a new product (metadata only)' })
  async create(@Body() createDto: any) {
    return this.productService.create(createDto);
  }

  /**
   * ✏️ Update an existing product
   * PATCH /products/:id
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Designer, UserRole.Admin)
  @ApiOperation({ summary: 'Update an existing product' })
  async update(@Param('id') id: string, @Body() updateDto: any) {
    return this.productService.update(id, updateDto);
  }

  /**
   * 🗑️ Remove a product
   * DELETE /products/:id
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Designer, UserRole.Admin)
  @ApiOperation({ summary: 'Delete a product' })
  async remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  /**
   * 📦 Bulk update tags
   * POST /products/bulk-update-tags
   */
  @Post('bulk-update-tags')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: 'Bulk update tags' })
  async bulkUpdateTags(
    @Body() body: { productIds: string[]; tagNames: string[]; assign: boolean },
  ) {
    return this.productService.bulkUpdateTags(
      body.productIds,
      body.tagNames,
      body.assign,
    );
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



