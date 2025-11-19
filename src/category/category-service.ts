// src/category/category.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';
import { Category, CategoryDocument } from './schemas/category.schema';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name)
    private categoryModel: Model<Category>,
  ) {}

  create(dto: CreateCategoryDto): Promise<CategoryDocument> {
    return this.categoryModel.create(dto);
  }

  async findAll() {
    return this.categoryModel.find().exec();
  }

  async findOne(id: string) {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  /**
   * 🔎 Find one category by name and/or type.
   *        If name or type is null/undefined, that filter is skipped.
   *
   * @param name - Category `name` to match (optional)
   * @param type - Category `type` to match (optional)
   * @returns    - The matching Category documents.
   * @throws     - NotFoundException if no category matches the combined criteria.
   */
  async findByNameType(
    name?: string,
    type?: string,
  ): Promise<CategoryDocument[] | null> {
    // Build dynamic filter
    const filter: Partial<Record<'name' | 'type', string>> = {};
    if (name) filter.name = name;
    if (type) filter.type = type;

    const cats = await this.categoryModel.find(filter).exec();
    if (!cats) {
      // throw new NotFoundException(
      //   `Category${name ? ` name="${name}"` : ''}${
      //     type ? ` type="${type}"` : ''
      //   } not found`,
      // );
      return [];
    }
    return cats;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    // بریز dto در یک آبجکت عادی
    const updateData: UpdateQuery<CategoryDocument> = {
      ...dto,
    } as UpdateQuery<CategoryDocument>;

    const category = await this.categoryModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async remove(id: string) {
    const result = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Category not found');
    return { message: 'Category deleted' };
  }
}
