// src/product/services/product.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { ProductReview, ProductReviewDocument } from '../schemas/product-review.schema';
import { ProductMedia, ProductMediaDocument } from '../schemas/product-media.schema';
import { ProductTagMapping, ProductTagMappingDocument } from '../schemas/product-tag-mapping.schema';
import { Tag, TagDocument } from '../../tag/schemas/tag.schema';
import { TagService } from '../../tag/services/tag.service';
import { SubmitProductDto } from '../dtos/submit-product.dto';
import { SubmitReviewDto } from '../dtos/submit-review.dto';
import { ProductStatus } from '../../common/enums/product-type.enum';
import { PaginatedResult } from '../../common/dtos/paginatedResult.dto';
import {
  ProductWithTagsDto,
  ProductTagDto,
  ProductWithFullDetailsDto,
  ProductMediaDto,
  ProductFlatDto,
} from '../dtos/product.dto';
import { SUPPORTED_LANGUAGES } from '../../common/constants/supported-languages.constant';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(ProductReview.name) private reviewModel: Model<ProductReviewDocument>,
    @InjectModel(ProductMedia.name) private mediaModel: Model<ProductMediaDocument>,
    @InjectModel(ProductTagMapping.name) private tagMappingModel: Model<ProductTagMappingDocument>,
    @InjectModel(Tag.name) private tagModel: Model<TagDocument>,
    private readonly tagService: TagService,
  ) {}

  /**
   * 🌐 Get supported languages
   */
  getSupportedLanguages() {
    return SUPPORTED_LANGUAGES;
  }

  /**
   * 🔍 Fetch flat product list with tags and cover media.
   *    Supports optional tag name filtering, pagination, and sorting by relevance.
   */
  async findProductsWithTags(
    page = 1,
    limit = 20,
    search?: string,
    tagNames?: string[],
    ids?: string[],
  ): Promise<PaginatedResult<ProductWithTagsDto>> {
    // 🔵 1. Prepare inputs
    tagNames = (tagNames ?? []).filter((item) => {
      if ((item ?? '').trim().length === 0) return false;
      return !/\s/.test(item);
    });
    const hasTagNames = tagNames.length > 0;

    search = (search ?? '').trim();
    const hasSearchByTitle = search !== '';

    ids = ids ?? [];
    const hasSearchByIds = ids.length > 0;

    const skip = (page - 1) * limit;
    const mappingColl = this.tagMappingModel.collection.name;
    const tagColl = this.tagModel.collection.name;
    const mediaColl = this.mediaModel.collection.name;

    // 🔵 2. Score stage for text search
    const scoreStage: any[] = [];

    if (hasSearchByIds) {
      scoreStage.push({
        $match: {
          _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
        },
      });
    }

    if (hasSearchByTitle) {
      scoreStage.push({ $match: { $text: { $search: search } } });
      scoreStage.push({
        $addFields: { titleMatchCount: { $meta: 'textScore' } },
      });
    } else {
      scoreStage.push({ $addFields: { titleMatchCount: 0 } });
    }

    // 🔵 3. Main Pipeline
    const mainPipeline: any[] = [
      // Join to tag mapping
      {
        $lookup: {
          from: mappingColl,
          localField: '_id',
          foreignField: 'productId',
          as: 'mappings',
        },
      },
      { $unwind: { path: '$mappings', preserveNullAndEmptyArrays: true } },

      // Join to tag
      {
        $lookup: {
          from: tagColl,
          localField: 'mappings.tagId',
          foreignField: '_id',
          as: 'tag',
        },
      },
      { $unwind: { path: '$tag', preserveNullAndEmptyArrays: true } },

      // Filter by tag if needed
      {
        $addFields: {
          isMatch: hasTagNames
            ? { $in: ['$tag.name', tagNames] }
            : true,
        },
      },

      // Group by product
      {
        $group: {
          _id: '$_id',
          root: { $first: '$$ROOT' },
          tags: {
            $push: {
              displayName: '$tag.displayName',
              name: '$tag.name',
              priority: '$mappings.priority',
            },
          },
          matchCount: { $sum: { $cond: ['$isMatch', 1, 0] } },
        },
      },

      // Filter out non-matching products
      ...(hasTagNames ? [{ $match: { matchCount: { $gt: 0 } } }] : []),

      // Restore root fields
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: ['$root', { tagsList: '$tags' }], // Use tagsList to avoid conflict with Product.tags
          },
        },
      },

      // Join media
      {
        $lookup: {
          from: mediaColl,
          localField: '_id',
          foreignField: 'productId',
          as: 'mediaRaw',
        },
      },

      // Process media to find cover
      {
        $addFields: {
          coverCandidates: {
            $filter: {
              input: '$mediaRaw',
              as: 'm',
              cond: { $eq: ['$$m.isCover', true] },
            },
          },
        },
      },

      // Select cover media
      {
        $addFields: {
          coverMedia: {
            $let: {
              vars: { candidates: '$coverCandidates', all: '$mediaRaw' },
              in: {
                $cond: [
                  { $gt: [{ $size: { $ifNull: ['$$candidates', []] } }, 0] },
                  { $arrayElemAt: ['$$candidates', 0] },
                  {
                    $arrayElemAt: [
                      {
                        $slice: [
                          {
                            $sortArray: {
                              input: '$$all',
                              sortBy: { priority: -1 },
                            },
                          },
                          1,
                        ],
                      },
                      0,
                    ],
                  },
                ],
              },
            },
          },
        },
      },
    ];

    // 🔵 4. Sort stage
    const sortStage = hasSearchByTitle
      ? { $sort: { titleMatchCount: -1, createdAt: -1 } }
      : { $sort: { createdAt: -1 } };

    // 🔵 5. Facet for pagination
    const facetPipeline = [
      ...scoreStage,
      {
        $facet: {
          data: [
            ...mainPipeline,
            sortStage,
            { $skip: skip },
            { $limit: limit },
          ],
          totalCount: [...mainPipeline, { $count: 'count' }],
        },
      },
    ];

    // 🔵 6. Execute
    const [result] = await this.productModel.aggregate(facetPipeline).exec();
    const total = result.totalCount[0]?.count ?? 0;

    // 🔵 7. Map to DTO
    const items = result.data.map((r) => this.toProductWithTagsDto(r));

    return PaginatedResult.create<ProductWithTagsDto>(
      items,
      total,
      page,
      limit,
    );
  }

  /**
   * 🔍 Find products with full details (tags + all media).
   */
  async findProductsWithFullDetails(
    page = 1,
    limit = 20,
    search?: string,
    tagNames?: string[],
    ids?: string[],
  ): Promise<PaginatedResult<ProductWithFullDetailsDto>> {
    const result = await this.findProductsWithTags(page, limit, search, tagNames, ids);
    
    const productIds = result.items.map(i => i.id);
    if (productIds.length === 0) {
        return PaginatedResult.create([], 0, page, limit);
    }

    const products = await this.productModel.find({ _id: { $in: productIds } }).exec();
    const medias = await this.mediaModel.find({ productId: { $in: productIds } }).exec();
    const mappings = await this.tagMappingModel.find({ productId: { $in: productIds } }).populate('tagId').exec();

    const fullItems = products.map(p => {
        const pMedias = medias.filter(m => m.productId.toString() === (p as any)._id.toString());
        const pMappings = mappings.filter(m => m.productId.toString() === (p as any)._id.toString());
        
        return this.toProductWithFullDetailsDto(p, pMedias, pMappings);
    });

    // Sort to match original order
    const sortedItems = productIds.map(id => fullItems.find(i => i.id === id)).filter((i): i is ProductWithFullDetailsDto => !!i);

    return PaginatedResult.create<ProductWithFullDetailsDto>(
        sortedItems,
        result.total,
        page,
        limit
    );
  }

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
    
    // Sync tags
    if (dto.tags && dto.tags.length > 0) {
      await this.syncProductTags((product as any)._id.toString(), dto.tags);
    }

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

    const review = new this.reviewModel({
      productId: new Types.ObjectId(productId),
      productVersion: product.version,
      reviewerType: 'human',
      reviewerId: new Types.ObjectId(reviewerId),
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

  /**
   * ✏️ Create a new Product (metadata only)
   */
  async create(createDto: any): Promise<ProductFlatDto> {
    const product = await new this.productModel({
      ...createDto,
      status: ProductStatus.Draft,
      designerId: new Types.ObjectId(), // Placeholder
    }).save();

    // Sync tags
    if (createDto.tags && createDto.tags.length > 0) {
      await this.syncProductTags((product as any)._id.toString(), createDto.tags);
    }

    return this.toProductFlatDto(product);
  }

  /**
   * ✏️ Update an existing Product
   */
  async update(id: string, updateDto: any): Promise<ProductFlatDto> {
    const product = await this.productModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!product) throw new NotFoundException(`Product ${id} not found`);

    // Sync tags if provided
    if (updateDto.tags) {
      await this.syncProductTags(id, updateDto.tags);
    }

    return this.toProductFlatDto(product);
  }

  /**
   * 🗑️ Remove a Product
   */
  async remove(id: string): Promise<void> {
    const res = await this.productModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`Product ${id} not found`);
    await this.mediaModel.deleteMany({ productId: new Types.ObjectId(id) });
    await this.tagMappingModel.deleteMany({ productId: new Types.ObjectId(id) });
  }

  /**
   * 📦 Bulk assign or remove tags
   */
  async bulkUpdateTags(
    productIds: string[],
    tagNames: string[],
    assign: boolean,
  ): Promise<void> {
    // Find or create tags
    const tags: TagDocument[] = [];
    if (assign) {
      for (const name of tagNames) {
        // Assume default type 'app' for now, or infer?
        // Better to use findByNameType from TagService
        const found = await this.tagService.findByNameType(name);
        let tag = found && found.length > 0 ? found[0] : null;
        if (!tag) {
           tag = await this.tagService.create({ name, type: 'app', displayName: name });
        }
        tags.push(tag!);
      }
    } else {
       // For removal, just find them
       const found = await this.tagModel.find({ name: { $in: tagNames } });
       tags.push(...found);
    }
    
    const tagIds = tags.map((t) => t._id);

    if (assign) {
      const operations: any[] = [];
      for (const productId of productIds) {
        for (const tagId of tagIds) {
          operations.push({
            updateOne: {
              filter: { productId: new Types.ObjectId(productId), tagId },
              update: { $setOnInsert: { productId: new Types.ObjectId(productId), tagId, priority: 0 } },
              upsert: true,
            },
          });
        }
      }
      if (operations.length > 0) {
        await this.tagMappingModel.bulkWrite(operations as any);
      }
    } else {
      await this.tagMappingModel.deleteMany({
        productId: { $in: productIds.map((id) => new Types.ObjectId(id)) },
        tagId: { $in: tagIds },
      });
    }
  }

  /**
   * 🔄 Sync product tags with Tag entities
   */
  private async syncProductTags(productId: string, tags: string[]): Promise<void> {
    // 1. Clear existing mappings? Or merge?
    // Strategy: Overwrite. Remove all mappings for this product and re-create.
    await this.tagMappingModel.deleteMany({ productId: new Types.ObjectId(productId) });

    // 2. Find or create tags
    const tagEntities: TagDocument[] = [];
    for (const tagName of tags) {
        const found = await this.tagService.findByNameType(tagName);
        let tag = found && found.length > 0 ? found[0] : null;
        if (!tag) {
            tag = await this.tagService.create({ 
                name: tagName, 
                type: 'app', // Default type
                displayName: tagName 
            });
        }
        tagEntities.push(tag!);
    }

    // 3. Create mappings
    const operations = tagEntities.map(tag => ({
        insertOne: {
            document: {
                productId: new Types.ObjectId(productId),
                tagId: tag._id,
                priority: 0
            }
        }
    }));

    if (operations.length > 0) {
        await this.tagMappingModel.bulkWrite(operations as any);
    }
  }

  private toProductFlatDto(product: ProductDocument): ProductFlatDto {
    return {
      id: (product._id as Types.ObjectId).toString(),
      name: product.name,
      displayName: product.displayName,
      shortDescription: product.shortDescription,
      description: product.description,
      productType: product.productType,
      version: product.version,
      status: product.status,
      price: product.plans?.[0]?.price,
      rating: product.rating,
      downloadCount: product.downloadCount,
      ratingCount: product.ratingCount,
      tags: product.tags,
      designerId: product.designerId?.toString(),
    };
  }

  private toProductWithTagsDto(raw: any): ProductWithTagsDto {
    return {
        id: raw._id.toString(),
        name: raw.name,
        displayName: raw.displayName,
        productType: raw.productType,
        version: raw.version,
        shortDescription: raw.shortDescription,
        description: raw.description,
        tags: raw.tagsList ? raw.tagsList.map((t: any) => t.name) : raw.tags, // Use tagsList from aggregation
        designerId: raw.designerId.toString(),
        status: raw.status,
        downloadCount: raw.downloadCount,
        rating: raw.rating,
        ratingCount: raw.ratingCount,
        tagsList: (raw.tagsList || []).map((t: any) => ({ // Map tags to tagsList DTO
            displayName: t.displayName,
            name: t.name,
            priority: t.priority
        })),
        coverMedia: raw.coverMedia ? {
            url: raw.coverMedia.url,
            type: raw.coverMedia.type,
            caption: raw.coverMedia.caption,
            alt: raw.coverMedia.alt,
            title: raw.coverMedia.title,
            mimeType: raw.coverMedia.mimeType,
            priority: raw.coverMedia.priority,
            isCover: true
        } : undefined
    };
  }

  private toProductWithFullDetailsDto(product: ProductDocument, medias: ProductMediaDocument[], mappings: any[]): ProductWithFullDetailsDto {
      const base = this.toProductWithTagsDto({
          ...product.toObject(),
          tagsList: mappings.map(m => ({
              name: m.tagId.name,
              displayName: m.tagId.displayName,
              priority: m.priority
          })),
          coverMedia: medias.find(m => m.isCover)
      });

      return {
          ...base,
          medias: medias
            .filter((m) => m.url)
            .map((m) => ({
              url: m.url!,
              type: m.type,
              caption: m.caption,
              alt: m.alt,
              title: m.title,
              mimeType: undefined, // Add if available in schema
              priority: m.priority,
              isCover: m.isCover,
            })),
          plans: product.plans,
          author: product.author,
          metadata: product.metadata
      };
  }
}



