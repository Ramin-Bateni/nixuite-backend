// src/file/controllers/file.controller.ts

import {
  Controller,
  Post,
  Patch,
  Delete,
  Get,
  Param,
  Body,
  Query,
  Res,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseInterceptors,
  UploadedFile,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { Response } from 'express';
import { File } from './schemas/file.schema';
import { CreateFileDto } from './dtos/create-file.dto';
import { UpdateFileDto } from './dtos/update-file.dto';
import { FilePathService } from './services/file-path.service';
import { FileStorageService } from './services/file-storage.service';
import { FileCatalogService } from './services/file-catalog.service';
import { OptionalParseIntPipe } from '@/common/pipes/optional-parse-int.pipe';
import { MediaSizeName } from '@/common/enums/MediaSizes/predefined-size.enum';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { EntityFileType } from '@/common/enums/entity-file-type.enum';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { IJwtPayload } from '@/common/types/jwt-payload.interface';
import { EntityType } from '@/common/enums/entity-type.enum';

@AuthNeed()
@ApiTags('Files')
@Controller('files')
export class FileController {
  constructor(
    private readonly fileCatalogService: FileCatalogService,
    private readonly fileStorageService: FileStorageService,
    private readonly namePathService: FilePathService,
  ) {}

  /**
   * 🆕 Create only metadata record
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create file metadata record' })
  create(@Body() dto: CreateFileDto): Promise<File> {
    return this.fileCatalogService.create(dto);
  }

  /**
   * 🔄 Update only metadata record
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update file metadata record' })
  update(@Param('id') id: string, @Body() dto: UpdateFileDto): Promise<File> {
    return this.fileCatalogService.update(id, dto);
  }

  /**
   * 📋 Get list of files with optional filters: fileId, appId
   */
  @Get()
  @ApiOperation({ summary: 'Get list of files with optional filters' })
  @ApiQuery({
    name: 'fileId',
    required: false,
    type: String,
    description: 'File Id',
  })
  @ApiQuery({
    name: 'appId',
    required: false,
    type: String,
    description: 'App Id',
  })
  find(
    @Query('fileId') fileId?: string,
    @Query('appId') appId?: string,
  ): Promise<File[]> {
    const filters: any = {};
    if (fileId) filters._id = fileId;
    if (appId) filters.appId = appId;
    return this.fileCatalogService.findWithFilters(filters);
  }

  /**
   * 🔍 Get single file metadata by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get file metadata by ID' })
  findOne(@Param('id') id: string): Promise<File> {
    return this.fileCatalogService.findOne(id);
  }

  /**
   * 📥 Download raw file content
   */
  @Get(':id/raw')
  @ApiOperation({ summary: 'Download raw file content by ID' })
  async serveRaw(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const { stream, mimeType } = await this.fileStorageService.getRawStream(id);

    res.setHeader('Content-Type', mimeType);

    stream.pipe(res);
  }

  /**
   * 🔲 Download resized file on-the-fly
   * @query width & height optional dimensions
   */
  @Get(':id/resize')
  @ApiOperation({ summary: 'Download resized file with optional width/height' })
  @ApiQuery({
    name: 'sizeName',
    required: false,
    enum: MediaSizeName,
    description: 'Optional predefined size key (e.g. thumbnail-md, cover-lg)',
  })
  @ApiQuery({
    name: 'height',
    required: false,
    type: Number,
    description: 'height',
  })
  @ApiQuery({
    name: 'width',
    required: false,
    type: Number,
  })
  async resizeFile(
    @Res() res: Response,
    @Param('id') id: string,
    @Query('sizeName') sizeName?: MediaSizeName,
    @Query('width', OptionalParseIntPipe)
    width?: number | null, // number | null
    @Query('height', OptionalParseIntPipe)
    height?: number | null, // number | null
  ): Promise<void> {
    let result;

    try {
      if (sizeName) {
        // 1) use a named size
        result = await this.fileStorageService.getResizedStream(id, {
          sizeName,
        });
      } else if (width || height) {
        // 2) use custom dimensions
        result = await this.fileStorageService.getResizedStream(id, {
          width,
          height,
        });
      } else {
        // 3) default size
        result = await this.fileStorageService.getResizedStream(id, {
          sizeName: MediaSizeName.ThumbnailMD,
        });
      }
    } catch (error) {
      // this.logger.error(`Error resizing file ${id}`, error.stack);
      throw new InternalServerErrorException('Error resizing file');
    }

    if (!result) {
      throw new NotFoundException(`Could not resize file ${id}`);
    }

    res.setHeader('Content-Type', result.mimeType);
    result.stream.pipe(res);
  }

  /**
   * 📤 Upload a file (multipart/form-data) -> save to disk -> create metadata
   */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload a file and create metadata record' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'entityId', type: String })
  @ApiQuery({ name: 'entityType', type: typeof EntityFileType })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      // Use memory storage so we can write the file to our own path logic
      storage: memoryStorage(),
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB (adjust as needed)
      },
    }),
  )
  async upload(
    @CurrentUser() user: IJwtPayload,
    entityType: EntityFileType,
    entityId: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<File> {
    const userId = user.id;
    // 1) Persist file bytes to disk via storage service
    const saved = await this.fileStorageService.saveUploaded(
      file,
      userId,
      entityType,
      entityId,
    );
    // 2) Create metadata record in DB via catalog service
    const meta = await this.fileCatalogService.create({
      filename: saved.filename,
      originalName: saved.originalName,
      path: saved.path,
      mimeType: saved.mimeType,
      size: saved.size,
      uploaderUser: userId,
      // relatedMedia: undefined // optional: fill later when linking to AppMedia
    });
    return meta;
  }

  /**
   * 🗑️ Delete a file metadata and remove the file
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete file metadata and remove file' })
  async remove(@Param('id') id: string): Promise<void> {
    // Get meta data of the file
    const fileMeta = await this.fileCatalogService.findOne(id);
    // Remove meta data (db record)
    await this.fileCatalogService.remove(id);
    // remove the file from disk
    await this.fileStorageService.deleteFileByMeta(fileMeta);
  }
}
