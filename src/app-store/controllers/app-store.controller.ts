// src/app-store/app-store.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  DefaultValuePipe,
  ParseArrayPipe,
  ParseIntPipe,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiOkResponse,
} from '@nestjs/swagger';
import { AppStoreService } from '../services/app-store.service';
import { CreateAppItemDto } from '../dtos/create-app-item.dto';
import { UpdateAppItemDto } from '../dtos/update-app-item.dto';
import {
  AppItemFlatDto,
  AppItemWithCatsDto,
  AppItemWithFullDetailsDto,
} from '../dtos/app-item.dto';
import { Public } from '@/common/decorators/public.decorator';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';
import { PaginatedResult } from '@/common/dtos/paginatedResult.dto';

/**
 * @deprecated Use ProductController instead
 */
@AuthNeed() // فقط JWT نیاز دارد
@ApiTags('AppStore')
@Controller('apps')
export class AppStoreController {
  private readonly logger = new Logger(AppStoreController.name);

  constructor(private readonly appStoreService: AppStoreService) {
    this.logger.warn('AppStoreController is deprecated. Use ProductController instead.');
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get list of apps' })
  @ApiOkResponse({ type: PaginatedResult<AppItemWithCatsDto> })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (1-based)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Max items per page',
  })
  @ApiQuery({
    name: 'title',
    required: false,
    type: String,
    description: 'Filter by app title',
  })
  @ApiQuery({
    name: 'categories',
    required: false,
    type: [String],
    description: 'Filter by category names',
  })
  async getAppsWithCategories(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('title') title?: string,
    @Query(
      'categories',
      new DefaultValuePipe([]),
      new ParseArrayPipe({ items: String, optional: true, separator: ',' }),
    )
    categories?: string[],
  ): Promise<PaginatedResult<AppItemWithCatsDto>> {
    const MAX_LIMIT = 50;
    limit = !limit || limit > MAX_LIMIT ? MAX_LIMIT : limit;
    return this.appStoreService.findAppsWithCategories(
      page,
      limit,
      title,
      categories,
    );
  }

  @Public()
  @Get('details')
  @ApiOperation({
    summary: 'Get list of apps with full details (categories and media,...)',
  })
  @ApiOkResponse({ type: PaginatedResult<AppItemWithFullDetailsDto> })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (1-based)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Max items per page',
  })
  @ApiQuery({
    name: 'title',
    required: false,
    type: String,
    description: 'Filter by app title',
  })
  @ApiQuery({
    name: 'categories',
    required: false,
    type: [String],
    description: 'Filter by category names',
  })
  async getAppsWithDetails(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('title') title?: string,
    @Query(
      'categories',
      new DefaultValuePipe([]),
      new ParseArrayPipe({ items: String, optional: true, separator: ',' }),
    )
    categories?: string[],
  ): Promise<PaginatedResult<AppItemWithFullDetailsDto>> {
    const MAX_LIMIT = 50;
    limit = !limit || limit > MAX_LIMIT ? MAX_LIMIT : limit;
    return this.appStoreService.findAppsWithFullDetails(
      page,
      limit,
      title,
      categories,
    );
  }

  @Get(':id/basic')
  @ApiOperation({
    summary: 'Get basic info (a single app without DB joins) by ID)',
  })
  @ApiOkResponse({ type: AppItemFlatDto })
  async getOneAsBasic(@Param('id') id: string): Promise<AppItemFlatDto> {
    // 🆔 Returns basic flat app DTO
    return this.appStoreService.findOne(id);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a single app with full details' })
  @ApiOkResponse({ type: AppItemWithFullDetailsDto })
  async getOneWithDetails(
    @Param('id') id: string,
  ): Promise<AppItemWithFullDetailsDto> {
    // 📖 Returns full details DTO
    return this.appStoreService.findOneWithDetails(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new app' })
  async create(@Body() createDto: CreateAppItemDto): Promise<AppItemFlatDto> {
    // ✨ Create and return flat DTO
    return this.appStoreService.create(createDto);
  }

  @Post('/draft')
  @ApiOperation({ summary: 'Create a draft app and get its appId' })
  async createDraft(): Promise<string> {
    // ✨ Create and return appId
    const draftAppId = this.appStoreService.createDraft();

    return draftAppId;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing app' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateAppItemDto,
  ): Promise<AppItemFlatDto> {
    // ✏️ Update and return flat DTO
    return this.appStoreService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an app by ID' })
  async remove(@Param('id') id: string): Promise<void> {
    // 🗑️ Remove app
    return this.appStoreService.remove(id);
  }
}
