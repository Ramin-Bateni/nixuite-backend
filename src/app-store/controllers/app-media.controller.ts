// src/app-store/controllers/app-media.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AppMediaService } from '../services/app-media.service';
import { AppMediaResolverService } from '../services/app-media-resolver.service';
import { CreateAppMediaDto } from '../dtos/create-app-media.dto';
import { UpdateAppMediaDto } from '../dtos/update-app-media.dto';
import { FetchMediaDto } from '../dtos/fetch-media.dto';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';

@AuthNeed()
@Controller('app-media')
export class AppMediaController {
  constructor(
    private readonly mediaService: AppMediaService,
    private readonly resolver: AppMediaResolverService,
  ) {}

  /**
   * 🆕 Create a new AppMedia record
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateAppMediaDto) {
    return this.mediaService.create(dto);
  }

  /**
   * 📄 List all media entries
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll() {
    return this.mediaService.findAll();
  }

  /**
   * 🔍 Get all media for a specific app
   */
  @Get('app/:appId')
  @HttpCode(HttpStatus.OK)
  findByApp(@Param('appId') appId: string) {
    return this.mediaService.findByApp(appId);
  }

  /**
   * ✏️ Update an existing media entry
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(@Param('id') id: string, @Body() dto: UpdateAppMediaDto) {
    return this.mediaService.update(id, dto);
  }

  /**
   * 🗑️ Delete a media entry (and file if stored)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }
}
