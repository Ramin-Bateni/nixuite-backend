// src/app-store/app-store.service.ts

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Mongoose, Types } from 'mongoose';
import { AppItem, AppItemDocument } from '../schemas/app-item.schema';
import {
  AppCategoryMapping,
  AppCategoryMappingDocument,
} from '../schemas/app-category-mapping.schema';
import { Category, CategoryDocument } from '@/category/schemas/category.schema';
import { AppMedia, AppMediaDocument } from '../schemas/app-media.schema';
import { CreateAppItemDto } from '../dtos/create-app-item.dto';
import { UpdateAppItemDto } from '../dtos/update-app-item.dto';
import {
  AppItemWithCatsDto,
  AppItemCategoryDto,
  AppItemWithFullDetailsDto,
  AppItemMediaDto,
  AppItemFlatDto,
} from '../dtos/app-item.dto';
import { PaginatedResult } from '@/common/dtos/paginatedResult.dto';

@Injectable()
export class AppStoreService {
  constructor(
    @InjectModel(AppItem.name)
    private readonly appItemModel: Model<AppItemDocument>,
    @InjectModel(AppCategoryMapping.name)
    private readonly appCategoryModel: Model<AppCategoryMappingDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(AppMedia.name)
    private readonly appMediaModel: Model<AppMediaDocument>,
  ) {}

  /**
   * 🗂️ Retrieve a list of apps filtered by category ID, returning flat DTOs.
   * Sorts by mapping priority and limits the number of results.
   */
  async findAppIdsByCategory(
    categoryId: string,
    limit = 20,
  ): Promise<AppItemFlatDto[]> {
    // Convert string ID to ObjectId and fetch mappings
    const mappings = await this.appCategoryModel
      .find({ categoryId: new Types.ObjectId(categoryId) })
      .sort({ priority: -1 })
      .limit(limit)
      .exec();

    // Extract app IDs from mappings
    const appIds = mappings.map((m) => m.appId);
    const apps = await this.appItemModel.find({ _id: { $in: appIds } }).exec();

    // Map to Flat DTO format
    return apps.map((app) => this.toDto(app));
  }

  /**
   * 🔍 Fetch flat app list with categories and cover media.
   *    Supports optional category name filtering, pagination, and sorting by relevance.
   */
  async findAppsWithCategories(
    page = 1,
    limit = 20,
    title?: string,
    categoryNames?: string[],
    ids?: string[],
  ): Promise<PaginatedResult<AppItemWithCatsDto>> {
    // 🔵 ۱. پاک‌سازی و آماده‌سازی ورودی‌ها
    categoryNames = (categoryNames ?? []).filter((item) => {
      if ((item ?? '').trim().length === 0) return false;
      return !/\s/.test(item);
    });
    const hasCategoryNames = categoryNames.length > 0;

    title = (title ?? '').trim();
    const hasSearchByTitle = title !== '';

    ids = ids ?? [];
    const hasSearchByIds = ids.length > 0;

    const skip = (page - 1) * limit;
    const mappingColl = this.appCategoryModel.collection.name;
    const categoryColl = this.categoryModel.collection.name;
    const mediaColl = this.appMediaModel.collection.name;

    // 🔵 ۲. مرحله‌های مربوط به جستجوی متنی و textScore
    const scoreStage: any[] = [];

    if (hasSearchByIds) {
      scoreStage.push({
        $match: {
          _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
        },
      });
    }

    if (hasSearchByTitle) {
      scoreStage.push({ $match: { $text: { $search: title } } });
      scoreStage.push({
        $addFields: { titleMatchCount: { $meta: 'textScore' } },
      });
    } else {
      scoreStage.push({ $addFields: { titleMatchCount: 0 } });
    }

    // 🔵 ۳. بدنه اصلی pipeline
    const mainPipeline: any[] = [
      // Join به appCategoryMapping
      {
        $lookup: {
          from: mappingColl,
          localField: '_id',
          foreignField: 'appId',
          as: 'mappings',
        },
      },
      { $unwind: '$mappings' },

      // Join به category
      {
        $lookup: {
          from: categoryColl,
          localField: 'mappings.categoryId',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },

      // تعیین اینکه این دسته، مطابق فیلتر کاربر هست یا نه
      {
        $addFields: {
          isMatch: hasCategoryNames
            ? { $in: ['$category.name', categoryNames] }
            : true,
        },
      },

      // گروه‌بندی بر اساس اپ
      {
        $group: {
          _id: '$_id',
          title: { $first: '$title' },
          shortDescription: { $first: '$shortDescription' },
          type: { $first: '$type' },
          downloadUrl: { $first: '$downloadUrl' },
          version: { $first: '$version' },
          globalPriority: { $first: '$globalPriority' },
          categories: {
            $push: {
              displayName: '$category.displayName',
              priority: '$mappings.priority',
            },
          },
          matchCount: { $sum: { $cond: ['$isMatch', 1, 0] } },
          titleMatchCount: { $first: '$titleMatchCount' },
        },
      },

      // حذف اپ‌هایی که با هیچ‌کدوم از دسته‌ها تطابق ندارن
      ...(hasCategoryNames ? [{ $match: { matchCount: { $gt: 0 } } }] : []),

      // Join فایل‌های media مربوط به اپ
      {
        $lookup: {
          from: mediaColl,
          localField: '_id',
          foreignField: 'appId',
          as: 'mediaRaw',
        },
      },

      // پردازش media و استخراج cover
      {
        $addFields: {
          mediaList: {
            $map: {
              input: '$mediaRaw',
              as: 'm',
              in: {
                caption: '$$m.caption',
                alt: '$$m.alt',
                title: '$$m.title',
                url: {
                  $switch: {
                    branches: [
                      {
                        case: { $eq: ['$$m.source', 'file'] },
                        then: {
                          $concat: [
                            '/app-media/file/',
                            { $toString: '$$m.fileId' },
                          ],
                        },
                      },
                      { case: { $eq: ['$$m.source', 'url'] }, then: '$$m.url' },
                      {
                        case: { $eq: ['$$m.source', 'auto'] },
                        then: {
                          $cond: [
                            { $ifNull: ['$$m.fileId', false] },
                            {
                              $concat: [
                                '/app-media/file/',
                                { $toString: '$$m.fileId' },
                              ],
                            },
                            '$$m.url',
                          ],
                        },
                      },
                    ],
                    default: null,
                  },
                },
                type: '$$m.type',
                mimeType: '$$m.mimeType',
                priority: '$$m.priority',
                isCover: '$$m.isCover',
              },
            },
          },
          coverCandidates: {
            $filter: {
              input: '$mediaList',
              as: 'm',
              cond: { $eq: ['$$m.isCover', true] },
            },
          },
        },
      },

      // انتخاب تصویر کاور
      {
        $addFields: {
          coverMedia: {
            $let: {
              vars: { candidates: '$coverCandidates', all: '$mediaList' },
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

    // 🔵 ۴. مرحله سورت نهایی
    const sortStage = hasSearchByTitle
      ? { $sort: { titleMatchCount: -1, globalPriority: -1 } }
      : { $sort: { globalPriority: -1 } };

    // 🔵 ۵. ترکیب کامل با Facet برای pagination و total count
    const facetPipeline = [
      ...scoreStage,
      {
        $facet: {
          data: [
            ...mainPipeline,
            sortStage,
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                id: '$_id',
                title: 1,
                shortDescription: 1,
                type: 1,
                downloadUrl: 1,
                version: 1,
                globalPriority: 1,
                categories: 1,
                coverMedia: 1,
              },
            },
          ],
          totalCount: [...mainPipeline, { $count: 'count' }],
        },
      },
    ];

    // 🔵 ۶. اجرای aggregation
    const [result] = await this.appItemModel.aggregate(facetPipeline).exec();
    const total = result.totalCount[0]?.count ?? 0;

    // 🔵 ۷. تبدیل نتیجه به DTO
    const items = result.data.map(
      (r) =>
        ({
          id: r.id.toString(),
          title: r.title,
          shortDescription: r.shortDescription,
          type: r.type,
          downloadUrl: r.downloadUrl,
          version: r.version,
          globalPriority: r.globalPriority,
          categories: (r.categories as any[]).map((c) => ({
            displayName: c.displayName,
            priority: c.priority,
          })) as AppItemCategoryDto[],
          coverMedia: r.coverMedia
            ? ({
                caption: r.coverMedia.caption,
                alt: r.coverMedia.alt,
                title: r.coverMedia.title,
                url: r.coverMedia.url,
                type: r.coverMedia.type,
                mimeType: r.coverMedia.mimeType,
                priority: r.coverMedia.priority,
              } as AppItemMediaDto)
            : undefined,
        }) as AppItemWithCatsDto,
    );

    // 🔵 ۸. بازگردانی خروجی صفحه‌بندی‌شده
    return PaginatedResult.create<AppItemWithCatsDto>(
      items,
      total,
      page,
      limit,
    );
  }

  /**
   * 🔍 Find apps with full details (categories + all media).
   *    Same filtering/paging logic as above, plus media lookup.
   */
  async findAppsWithFullDetails(
    page = 1,
    limit = 20,
    title?: string,
    categoryNames?: string[],
    ids?: string[],
  ): Promise<PaginatedResult<AppItemWithFullDetailsDto>> {
    // 🔵 ۱. آماده‌سازی و پاک‌سازی ورودی‌ها
    categoryNames = (categoryNames ?? []).filter((item) => {
      if ((item ?? '').trim().length === 0) return false;
      return !/\s/.test(item);
    });
    const hasSearchByCategoryNames = categoryNames.length > 0;

    title = (title ?? '').trim();
    const hasSearchByTitle = title !== '';

    ids = ids ?? [];
    const hasSearchByIds = ids.length > 0;

    const skip = (page - 1) * limit;

    // 🔵 ۲. مرحله scoreStage برای جستجوی متنی و آیدی‌ها
    const scoreStage: any[] = [];

    if (hasSearchByTitle) {
      scoreStage.push({ $match: { $text: { $search: title } } });
      scoreStage.push({
        $addFields: { titleMatchCount: { $meta: 'textScore' } },
      });
    } else {
      scoreStage.push({ $addFields: { titleMatchCount: 0 } });
    }

    if (hasSearchByIds) {
      scoreStage.push({
        $match: {
          _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
        },
      });
    }

    // 🔵 ۳. ساخت بدنه اصلی pipeline
    const mainPipeline: any[] = [
      // 1️⃣ Join category mappings and categories
      {
        $lookup: {
          from: AppCategoryMapping.name,
          localField: '_id',
          foreignField: 'appId',
          as: 'mappings',
        },
      },
      { $unwind: '$mappings' },
      {
        $lookup: {
          from: Category.name,
          localField: 'mappings.categoryId',
          foreignField: '_id',
          as: 'cat',
        },
      },
      { $unwind: '$cat' },

      // 2️⃣ Mark matches
      {
        $addFields: {
          isMatch: hasSearchByCategoryNames
            ? { $in: ['$cat.name', categoryNames] }
            : true,
        },
      },

      // 3️⃣ Join media
      {
        $lookup: {
          from: AppMedia.name,
          localField: '_id',
          foreignField: 'appId',
          as: 'mediaRaw',
        },
      },

      // 4️⃣ Group data per app
      {
        $group: {
          _id: '$_id',
          title: { $first: '$title' },
          shortDescription: { $first: '$shortDescription' },
          description: { $first: '$description' },
          type: { $first: '$type' },
          downloadUrl: { $first: '$downloadUrl' },
          version: { $first: '$version' },
          globalPriority: { $first: '$globalPriority' },
          categories: {
            $push: {
              displayName: '$cat.displayName',
              priority: '$mappings.priority',
            },
          },
          mediaRaw: { $first: '$mediaRaw' },
          matchCount: { $sum: { $cond: ['$isMatch', 1, 0] } },
          titleMatchCount: { $first: '$titleMatchCount' },
        },
      },

      // 5️⃣ Filter by categories if needed
      ...(hasSearchByCategoryNames
        ? [{ $match: { matchCount: { $gt: 0 } } }]
        : []),

      // 6️⃣ Process media
      {
        $addFields: {
          medias: {
            $map: {
              input: '$mediaRaw',
              as: 'm',
              in: {
                caption: '$$m.caption',
                alt: '$$m.alt',
                url: {
                  $switch: {
                    branches: [
                      {
                        case: { $eq: ['$$m.source', 'file'] },
                        then: {
                          $concat: [
                            '/app-media/file/',
                            { $toString: '$$m.fileId' },
                          ],
                        },
                      },
                      { case: { $eq: ['$$m.source', 'url'] }, then: '$$m.url' },
                      {
                        case: { $eq: ['$$m.source', 'auto'] },
                        then: {
                          $cond: [
                            { $ifNull: ['$$m.fileId', false] },
                            {
                              $concat: [
                                '/app-media/file/',
                                { $toString: '$$m.fileId' },
                              ],
                            },
                            '$$m.url',
                          ],
                        },
                      },
                    ],
                    default: null,
                  },
                },
                type: '$$m.type',
                mimeType: '$$m.mimeType',
                priority: '$$m.priority',
                isCover: '$$m.isCover',
              },
            },
          },
          coverCandidates: {
            $filter: {
              input: '$medias',
              as: 'm',
              cond: { $eq: ['$$m.isCover', true] },
            },
          },
        },
      },

      // 7️⃣ Cover media انتخابی
      {
        $addFields: {
          coverMedia: {
            $let: {
              vars: { candidates: '$coverCandidates', all: '$medias' },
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

    // 🔵 ۴. مرحله sort بر اساس titleMatchCount و اولویت
    const sortStage = hasSearchByTitle
      ? { $sort: { titleMatchCount: -1, globalPriority: -1 } }
      : { $sort: { globalPriority: -1 } };

    // 🔵 ۵. مرحله‌ی Facet برای data و totalCount
    const facetPipeline = [
      ...scoreStage,
      {
        $facet: {
          data: [
            ...mainPipeline,
            sortStage,
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                id: '$_id',
                title: 1,
                shortDescription: 1,
                description: 1,
                type: 1,
                downloadUrl: 1,
                version: 1,
                globalPriority: 1,
                categories: 1,
                medias: 1,
                coverMedia: 1,
              },
            },
          ],
          totalCount: [...mainPipeline, { $count: 'count' }],
        },
      },
    ];

    // 🔵 ۶. اجرای aggregation
    const [result] = await this.appItemModel.aggregate(facetPipeline).exec();
    const total = result.totalCount[0]?.count ?? 0;

    // 🔵 ۷. تبدیل به DTO
    const items = result.data.map((r) => ({
      id: r.id.toString(),
      title: r.title,
      shortDescription: r.shortDescription,
      description: r.description,
      type: r.type,
      downloadUrl: r.downloadUrl,
      version: r.version,
      globalPriority: r.globalPriority,
      categories: (r.categories as any[]).map((c) => ({
        displayName: c.displayName,
        priority: c.priority,
      })) as AppItemCategoryDto[],
      coverMedia: r.coverMedia
        ? {
            caption: r.coverMedia.caption,
            alt: r.coverMedia.alt,
            url: r.coverMedia.url,
            type: r.coverMedia.type,
            mimeType: r.coverMedia.mimeType,
          }
        : undefined,
      medias: ((r.medias ?? []) as any[]).map((m) => ({
        caption: m.caption,
        alt: m.alt,
        url: m.url,
        type: m.type,
        mimeType: m.mimeType,
        priority: m.priority,
      })) as AppItemMediaDto[],
    }));

    // 🔵 ۸. بازگرداندن نتیجه صفحه‌بندی‌شده
    return PaginatedResult.create<AppItemWithFullDetailsDto>(
      items,
      total,
      page,
      limit,
    );
  }

  /**
   * 🔍 Find one App by ID (basic)
   */
  async findOne(id: string): Promise<AppItemFlatDto> {
    const app = await this.appItemModel.findById(id).exec();
    if (!app) throw new NotFoundException(`App ${id} not found`);
    return this.toDto(app);
  }

  /**
   * 🔄 Find one App with full details (categories & media)
   */
  async findOneWithDetails(id: string): Promise<AppItemWithFullDetailsDto> {
    const paginatedResult = await this.findAppsWithFullDetails(
      1,
      1,
      undefined,
      undefined,
      [id],
    );
    const app = paginatedResult.items[0];

    return app;
  }

  /**
   * ✏️ Create a new App
   */
  async create(createDto: CreateAppItemDto): Promise<AppItemFlatDto> {
    const app = await new this.appItemModel(createDto).save();
    return this.toDto(app);
  }

  /**
   * ✏️ create a new draft App
   * @returns <string> app Id
   */
  async createDraft(): Promise<string> {
    const toCreateDraftApp = {
      title: '',
      shortDescription: '',
      description: '',
      downloadUrl: '',
      type: 'nixApp',
      version: '',
      globalPriority: 0,
    } as CreateAppItemDto &
      // Important line: setting status to draft
      { status: 'draft' };

    const app = await new this.appItemModel(toCreateDraftApp).save();
    const appId = (app._id as Types.ObjectId).toString();

    return appId;
  }

  /**
   * ✏️ Update an existing App
   */
  async update(
    id: string,
    updateDto: UpdateAppItemDto,
  ): Promise<AppItemFlatDto> {
    const app = await this.appItemModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!app) throw new NotFoundException(`App ${id} not found`);
    return this.toDto(app);
  }

  /**
   * 🗑️ Remove an App
   */
  async remove(id: string): Promise<void> {
    const res = await this.appItemModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`App ${id} not found`);
  }

  /**
   * 🔗 Convert AppItemDocument to AppItemFlatDto
   */
  private toDto(app: AppItemDocument): AppItemFlatDto {
    return {
      id: (app._id as Types.ObjectId).toString(),
      title: app.title,
      shortDescription: app.shortDescription,
      description: app.description,
      type: app.type,
      downloadUrl: this.getDownloadLink(app),
      version: app.version,
      globalPriority: app.globalPriority,
    };
  }

  /**
   * 📥 Determine appropriate download link for the app
   */
  private getDownloadLink(app: AppItemDocument): string {
    if (app.type === 'nixApp') {
      // Return custom Nixuite download URL
      return `https://nixuite-server.com/download/${app._id as any}`;
    }
    if (app.downloadUrl) {
      // Return provided external URL
      return app.downloadUrl;
    }
    Logger.warn(`Download link missing for app ${app._id as any}}`);
    return '#';
  }
}
