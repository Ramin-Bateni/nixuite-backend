// src/tag/controllers/tag.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TagService } from '../services/tag.service';
import { CreateTagDto } from '../dtos/create-tag.dto';
import { UpdateTagDto } from '../dtos/update-tag.dto';
import { TagDocument } from '../schemas/tag.schema';
import { Public } from '@/common/decorators/public.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post()
  @Roles(UserRole.Admin)
  create(@Body() createTagDto: CreateTagDto) {
    return this.tagService.create(createTagDto);
  }

  /**
   * 📄 List all tags.
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(): Promise<TagDocument[]> {
    return this.tagService.findAll();
  }

  /**
   * 🔍 Get a single tag by ID.
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id') id: string): Promise<TagDocument> {
    return this.tagService.findOne(id);
  }

  /**
   * ✏️ Update a tag by ID.
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateTagDto,
  ): Promise<TagDocument> {
    return this.tagService.update(id, updateDto);
  }

  /**
   * 🗑️ Delete a tag by ID.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.tagService.remove(id);
  }
}
