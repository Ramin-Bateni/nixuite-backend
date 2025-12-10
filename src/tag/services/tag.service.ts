// src/tag/tag.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { CreateTagDto } from '../dtos/create-tag.dto';
import { UpdateTagDto } from '../dtos/update-tag.dto';
import { Tag, TagDocument } from '../schemas/tag.schema';

@Injectable()
export class TagService {
  constructor(
    @InjectModel(Tag.name)
    private tagModel: Model<Tag>,
  ) {}

  create(dto: CreateTagDto): Promise<TagDocument> {
    return this.tagModel.create(dto);
  }

  async findAll() {
    return this.tagModel.find().exec();
  }

  async findOne(id: string) {
    const tag = await this.tagModel.findById(id).exec();
    if (!tag) throw new NotFoundException('Tag not found');
    return tag;
  }

  /**
   * 🔎 Find one tag by name and/or type.
   *        If name or type is null/undefined, that filter is skipped.
   *
   * @param name - Tag `name` to match (optional)
   * @param type - Tag `type` to match (optional)
   * @returns    - The matching Tag documents.
   * @throws     - NotFoundException if no tag matches the combined criteria.
   */
  async findByNameType(
    name?: string,
    type?: string,
  ): Promise<TagDocument[] | null> {
    // Build dynamic filter
    const filter: Partial<Record<'name' | 'type', string>> = {};
    if (name) filter.name = name;
    if (type) filter.type = type;

    const tags = await this.tagModel.find(filter).exec();
    if (!tags) {
      return [];
    }
    return tags;
  }

  async update(id: string, dto: UpdateTagDto) {
    // بریز dto در یک آبجکت عادی
    const updateData: UpdateQuery<TagDocument> = {
      ...dto,
    } as UpdateQuery<TagDocument>;

    const tag = await this.tagModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
    if (!tag) throw new NotFoundException('Tag not found');
    return tag;
  }

  async remove(id: string) {
    const result = await this.tagModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Tag not found');
    return { message: 'Tag deleted' };
  }
}
