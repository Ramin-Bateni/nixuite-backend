// src/app-store/controllers/app-media-resolver.controller.ts
import {
  Controller,
  Post,
  Param,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { AppMediaResolverService } from '../services/app-media-resolver.service';
import { AppMediaService } from '../services/app-media.service';
import { ApiOperation } from '@nestjs/swagger';
import { FetchMediaDto } from '../dtos/fetch-media.dto';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';

@AuthNeed()
@Controller('apps/:appId/media')
export class AppMediaResolverController {
  constructor(
    private readonly resolver: AppMediaResolverService,
    private readonly mediaService: AppMediaService,
  ) {}

  /**
   * 📥 Fetch external images for an app, save them, and link as AppMedia
   * @param appId - ID of the target app
   * @param body.keywords - list of keywords to search on Unsplash
   * @param body.limit - optional max number of images
   */
  @Post('fetch')
  @ApiOperation({ summary: 'Fetch and link media for an app' })
  async fetchAndLink(
    @Param('appId') appId: string,
    @Body() body: FetchMediaDto,
  ) {
    const { keywords, limit } = body;
    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      throw new BadRequestException('`keywords` array is required');
    }
    // Delegate to resolver
    const medias = await this.resolver.fetchAndStoreMediaForApp(
      appId,
      keywords,
      limit,
    );
    return medias;
  }

  /**
   * 🔍 List all media entries for a given app
   * @param appId - ID of the target app
   */
  @Post('list')
  async list(@Param('appId') appId: string) {
    // simply delegate to mediaService
    return this.mediaService.findByApp(appId);
  }
}
