import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { join } from 'path';
import { promises as fs } from 'fs';
import { v4 as uuid } from 'uuid';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AppMedia, AppMediaDocument } from '../schemas/app-media.schema';
import { CreateAppMediaDto } from '../dtos/create-app-media.dto';
import { FileCatalogService } from '../../file/services/file-catalog.service';
import { CreateFileDto } from '../../file/dtos/create-file.dto';
import { ENV_KEYS } from '@/common/utils/constance';
import { AppMediaSource, AppMediaType } from '@common/enums/media-type.enum';

@Injectable()
export class AppMediaService {
  private readonly logger = new Logger(AppMediaService.name);
  private readonly unsplashBase = 'https://api.unsplash.com';
  private readonly accessKey: string;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
    private readonly fileService: FileCatalogService,
    @InjectModel(AppMedia.name)
    private readonly mediaModel: Model<AppMediaDocument>,
  ) {
    this.accessKey = this.config.get<string>(ENV_KEYS.UNSPLASH_ACCESS_KEY)!;
  }

  /**
   * 🔍 Resolve up to `perPage` image URLs from Unsplash for a search keyword.
   */
  async resolveImageUrls(keyword: string, perPage = 3): Promise<string[]> {
    const url = `${this.unsplashBase}/search/photos`;
    try {
      const response$ = this.http.get(url, {
        params: { query: keyword, per_page: perPage },
        headers: { Authorization: `Client-ID ${this.accessKey}` },
      });
      const { data } = await lastValueFrom(response$);
      return data.results.map((r: any) => r.urls.regular).filter(Boolean);
    } catch (err) {
      this.logger.error(`Unsplash fetch failed for "${keyword}"`, err.stack);
      return [];
    }
  }

  /**
   * 🛠️ Create a new AppMedia record (CRUD Create).
   */
  async create(dto: CreateAppMediaDto): Promise<AppMedia> {
    return this.mediaModel.create({
      ...dto,
      appId: new Types.ObjectId(dto.appId),
      fileId: new Types.ObjectId(dto.fileId),
    });
  }

  /**
   * 📄 Fetch all media records (CRUD Read All).
   */
  async findAll(): Promise<AppMedia[]> {
    return this.mediaModel.find().exec();
  }

  /**
   * 📦 Fetch media for a specific app (CRUD Read by App).
   */
  async findByApp(appId: string): Promise<AppMedia[]> {
    return this.mediaModel.find({ appId: new Types.ObjectId(appId) }).exec();
  }

  /**
   * ✏️ Update media metadata (CRUD Update).
   */
  async update(id: string, dto: Partial<CreateAppMediaDto>): Promise<AppMedia> {
    const media = await this.mediaModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();
    if (!media) throw new NotFoundException('Media not found');
    return media;
  }

  /**
   * 🗑️ Remove a media record (CRUD Delete).
   */
  async remove(id: string): Promise<{ message: string }> {
    const media = await this.mediaModel.findByIdAndDelete(id).exec();
    if (!media) throw new NotFoundException('Media not found');
    // Optionally delete actual file if source is file
    if (media.source === AppMediaSource.FILE && media.fileId) {
      await this.fileService.remove(media.fileId.toString());
    }
    return { message: 'Media deleted' };
  }

  /**
   * 📥 Given an appId and a list of search keywords, fetch images, store them on disk,
   *      create File records, and link with AppMedia (using FileId).
   * @param appId       - ID of the app to seed media for
   * @param keywords    - Array of search keywords (promo + screenshots)
   * @param limit       - Max number of images to fetch/store (default: keywords.length)
   */
  async fetchAndStoreMediaForApp(
    appId: string,
    keywords: string[],
    limit = keywords.length,
  ): Promise<AppMedia[]> {
    const savedMedia: AppMedia[] = [];
    // ensure upload directory exists
    const uploadDir = join(process.cwd(), 'uploads', 'apps', appId);
    await fs.mkdir(uploadDir, { recursive: true });

    // for each keyword, fetch URL and store
    for (const [idx, kw] of keywords.slice(0, limit).entries()) {
      const urls = await this.resolveImageUrls(kw, 1);
      const url = urls[0];
      if (!url) continue;

      // download image data
      const resp = await lastValueFrom(
        this.http.get(url, { responseType: 'arraybuffer' }),
      );

      // extract the Content-Type header
      const mimeType = (resp.headers['content-type'] as string) || 'image/jpeg';

      const ext = url.split('.').pop()!.split('?')[0];
      const filename = `${uuid()}.${ext}`;
      const filepath = join(uploadDir, filename);
      // Write file to disk
      await fs.writeFile(filepath, resp.data);
      // Get stats of the saved file
      const stats = await fs.stat(filepath);
      const sizeInBytes = stats.size;

      // create File record
      const createFileDto: CreateFileDto = {
        filename,
        path: filepath,
        originalName: '',
        mimeType: mimeType,
        size: sizeInBytes,
        uploaderUser: 'ADMIN_USER_ID',
      };
      const file = await this.fileService.create(createFileDto);

      // create AppMedia record linking to File
      const mediaDto: CreateAppMediaDto = {
        appId,
        isCover: false,
        type: AppMediaType.PHOTO,
        source: AppMediaSource.FILE,
        fileId: file.id,
        url: undefined,
        alt: undefined,
        title: undefined,
        caption: undefined,
      };
      const media = await this.create(mediaDto);
      savedMedia.push(media);
      this.logger.log(`✅ Stored & linked media for app ${appId}: ${filename}`);
    }
    return savedMedia;
  }
}
