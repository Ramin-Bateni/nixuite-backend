// src/category/category.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { CategoryService } from './category-service';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';
import { CategoryDocument } from './schemas/category.schema';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';

@AuthNeed()
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  /**
   * 🆕 Create a new category.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDto: CreateCategoryDto): Promise<CategoryDocument> {
    return this.categoryService.create(createDto);
  }

  /**
   * 🔍 Search a category by optional name and/or type.
   *      If either is omitted, that filter is ignored.
   */
  @Get('search')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, type: String })
  async findByNameType(
    @Query('name') name?: string,
    @Query('type') type?: string,
  ): Promise<CategoryDocument[]> {
    const cats = await this.categoryService.findByNameType(name, type);
    if (!cats) {
      // throw new NotFoundException('Category not found');
      return [];
    } else {
      return cats;
    }
  }

  /**
   * 📄 List all categories.
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(): Promise<CategoryDocument[]> {
    return this.categoryService.findAll();
  }

  /**
   * 🔍 Get a single category by ID.
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id') id: string): Promise<CategoryDocument> {
    return this.categoryService.findOne(id);
  }

  /**
   * ✏️ Update a category by ID.
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateCategoryDto,
  ): Promise<CategoryDocument> {
    return this.categoryService.update(id, updateDto);
  }

  /**
   * 🗑️ Delete a category by ID.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }
}
