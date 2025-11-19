// src/app-store/controllers/app-category-mapping.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiOkResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AppCategoryMappingService } from '../services/app-category-mapping.service';
import { CreateAppCategoryMappingDto } from '../dtos/create-app-category-mapping.dto';
import { UpdateAppCategoryMappingDto } from '../dtos/update-app-category-mapping.dto';
import { QueryAppCategoryMappingDto } from '../dtos/query-app-category-mapping.dto';
import { AppCategoryMappingResponseDto } from '../dtos/app-category-mapping-response.dto';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';

@AuthNeed()
@ApiTags('app-category-mappings')
@Controller('app-category-mappings')
export class AppCategoryMappingController {
  constructor(private readonly mappingService: AppCategoryMappingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new app-category mapping' })
  @ApiOkResponse({ type: AppCategoryMappingResponseDto })
  async create(
    @Body() createDto: CreateAppCategoryMappingDto,
  ): Promise<AppCategoryMappingResponseDto> {
    // 🎉 Create a new app-category mapping
    return this.mappingService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all app-category mappings' })
  @ApiOkResponse({ type: [AppCategoryMappingResponseDto] })
  async findAll(): Promise<AppCategoryMappingResponseDto[]> {
    // 📦 Return all app-category mappings
    return this.mappingService.findAll();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search app-category mappings by filters' })
  @ApiQuery({
    name: 'appId',
    required: false,
    type: String,
    description: 'Filter by App ID (UUID)',
  })
  @ApiQuery({
    name: 'appTitle',
    required: false,
    type: String,
    description: 'Filter by App Title (partial, case-insensitive)',
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    type: String,
    description: 'Filter by Category ID (UUID)',
  })
  @ApiQuery({
    name: 'categoryName',
    required: false,
    type: String,
    description: 'Filter by Category Name (partial, case-insensitive)',
  })
  @ApiOkResponse({ type: [AppCategoryMappingResponseDto] })
  async search(
    @Query() query: QueryAppCategoryMappingDto,
  ): Promise<AppCategoryMappingResponseDto[]> {
    // 🔍 Search mappings based on provided filters
    return this.mappingService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single mapping by ID' })
  @ApiOkResponse({ type: AppCategoryMappingResponseDto })
  async findOne(
    @Param('id') id: string,
  ): Promise<AppCategoryMappingResponseDto> {
    // 🔍 Get a single mapping by its ID
    return this.mappingService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing app-category mapping' })
  @ApiOkResponse({ type: AppCategoryMappingResponseDto })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateAppCategoryMappingDto,
  ): Promise<AppCategoryMappingResponseDto> {
    // ✏️ Update an existing mapping
    return this.mappingService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an app-category mapping by ID' })
  async remove(@Param('id') id: string): Promise<void> {
    // 🗑️ Remove a mapping by its ID
    return this.mappingService.remove(id);
  }
}
