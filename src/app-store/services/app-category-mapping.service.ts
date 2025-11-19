// src/app-store/services/app-category-mapping.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  AppCategoryMapping,
  AppCategoryMappingDocument,
} from '../schemas/app-category-mapping.schema';
import { CreateAppCategoryMappingDto } from '../dtos/create-app-category-mapping.dto';
import { UpdateAppCategoryMappingDto } from '../dtos/update-app-category-mapping.dto';
import { QueryAppCategoryMappingDto } from '../dtos/query-app-category-mapping.dto';
import { AppCategoryMappingResponseDto } from '../dtos/app-category-mapping-response.dto';
import { AppItem } from '../schemas/app-item.schema';
import { Category } from '@/category/schemas/category.schema';

@Injectable()
export class AppCategoryMappingService {
  constructor(
    @InjectModel(AppCategoryMapping.name)
    private readonly mappingModel: Model<AppCategoryMappingDocument>,
  ) {}

  private toResponseDto(
    raw: AppCategoryMappingDocument,
  ): AppCategoryMappingResponseDto {
    // 🔄 Map raw document (with populated or looked-up fields) to response DTO
    return {
      appId: raw.appId._id.toString(),
      appTitle: (raw.appId as unknown as AppItem).title,
      categoryId: raw.categoryId._id.toString(),
      categoryName: (raw.categoryId as unknown as Category).name,
    };
  }

  async create(
    dto: CreateAppCategoryMappingDto,
  ): Promise<AppCategoryMappingResponseDto> {
    // 🎉 Create a new mapping entry
    const created = new this.mappingModel({
      appId: new Types.ObjectId(dto.appId),
      categoryId: new Types.ObjectId(dto.categoryId),
    });
    await created.save();

    // 📦 Retrieve and populate for response
    const populated = await this.mappingModel
      .findById(created._id)
      .populate('appId', 'title')
      .populate('categoryId', 'name')
      .exec();

    if (!populated) {
      throw new NotFoundException(
        `Mapping with id ${created._id as string} not found after creation`,
      );
    }

    return this.toResponseDto(populated);
  }

  async findAll(): Promise<AppCategoryMappingResponseDto[]> {
    // 📦 Fetch all mappings with populated names
    const raws = await this.mappingModel
      .find()
      .populate('appId', 'title')
      .populate('categoryId', 'name')
      .exec();
    return raws.map((r) => this.toResponseDto(r));
  }

  async findOne(id: string): Promise<AppCategoryMappingResponseDto> {
    // 🔍 Find a single mapping by ID
    const raw = await this.mappingModel
      .findById(id)
      .populate('appId', 'title')
      .populate('categoryId', 'name')
      .exec();
    if (!raw) {
      throw new NotFoundException(`Mapping with id ${id} not found`);
    }
    return this.toResponseDto(raw);
  }

  async update(
    id: string,
    dto: UpdateAppCategoryMappingDto,
  ): Promise<AppCategoryMappingResponseDto> {
    // ✏️ Update mapping fields and return updated entity
    const updated = await this.mappingModel
      .findByIdAndUpdate(
        id,
        {
          ...(dto.appId && { appId: new Types.ObjectId(dto.appId) }),
          ...(dto.categoryId && {
            categoryId: new Types.ObjectId(dto.categoryId),
          }),
        },
        { new: true },
      )
      .populate('appId', 'title')
      .populate('categoryId', 'name')
      .exec();
    if (!updated) {
      throw new NotFoundException(`Mapping with id ${id} not found`);
    }
    return this.toResponseDto(updated);
  }

  async remove(id: string): Promise<void> {
    // 🗑️ Delete a mapping by ID
    const res = await this.mappingModel.findByIdAndDelete(id).exec();
    if (!res) {
      throw new NotFoundException(`Mapping with id ${id} not found`);
    }
  }

  async search(
    query: QueryAppCategoryMappingDto,
  ): Promise<AppCategoryMappingResponseDto[]> {
    const { appId, appTitle, categoryId, categoryName } = query;

    // اگر هیچ فیلتری نیست، همه را با populate برگردان
    if (!appId && !appTitle && !categoryId && !categoryName) {
      const raws = await this.mappingModel
        .find()
        .populate('appId', 'title')
        .populate('categoryId', 'name')
        .exec();
      return raws.map((r) => this.toResponseDto(r));
    }

    // aggregation برای فیلتر‌های پیچیده
    const pipeline: any[] = [];

    // ۱. فیلتر اولیه روی appId و categoryId
    if (appId) {
      pipeline.push({ $match: { appId: new Types.ObjectId(appId) } });
    }
    if (categoryId) {
      pipeline.push({ $match: { categoryId: new Types.ObjectId(categoryId) } });
    }

    // ۲. lookup اپ
    const appColl = this.mappingModel.db.model('AppItem').collection.name;
    pipeline.push({
      $lookup: {
        from: appColl,
        localField: 'appId',
        foreignField: '_id',
        as: 'app',
      },
    });
    pipeline.push({
      $unwind: { path: '$app', preserveNullAndEmptyArrays: false },
    });

    // ۳. lookup کتگوری
    const catColl = this.mappingModel.db.model('Category').collection.name;
    pipeline.push({
      $lookup: {
        from: catColl,
        localField: 'categoryId',
        foreignField: '_id',
        as: 'category',
      },
    });
    pipeline.push({
      $unwind: { path: '$category', preserveNullAndEmptyArrays: false },
    });

    // ۴. فیلتر بر اساس نام‌ها
    if (appTitle) {
      pipeline.push({
        $match: { 'app.title': { $regex: appTitle, $options: 'i' } },
      });
    }
    if (categoryName) {
      pipeline.push({
        $match: { 'category.name': { $regex: categoryName, $options: 'i' } },
      });
    }

    // ۵. project نهایی
    pipeline.push({
      $project: {
        appId: '$app._id',
        appTitle: '$app.title',
        categoryId: '$category._id',
        categoryName: '$category.name',
      },
    });

    const raws = await this.mappingModel.aggregate(pipeline).exec();
    return raws.map((r) => ({
      appId: r.appId.toString(),
      appTitle: r.appTitle,
      categoryId: r.categoryId.toString(),
      categoryName: r.categoryName,
    }));
  }
}
