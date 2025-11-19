import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { AppMedia } from '../schemas/app-media.schema';
import { CreateAppMediaDto } from '../dtos/create-app-media.dto';
import { FileCatalogService } from '../../file/services/file-catalog.service';
import { FileStorageService } from '../../file/services/file-storage.service';
import { ENV_KEYS } from '@/common/utils/constance';
import { AppMediaSource, AppMediaType } from '@common/enums/media-type.enum';
import { AppMediaService } from './app-media.service';
import { HttpsProxyAgent } from 'https-proxy-agent';

@Injectable()
export class AppMediaResolverService {
  private readonly logger = new Logger(AppMediaResolverService.name);
  private readonly unsplashBase = 'https://api.unsplash.com';
  private readonly accessKey: string;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
    private readonly fileCatalogService: FileCatalogService,
    private readonly fileStorageService: FileStorageService,
    private readonly appMediaService: AppMediaService,
  ) {
    this.accessKey = this.config.get<string>(ENV_KEYS.UNSPLASH_ACCESS_KEY)!;
  }

  /**
   * Create an HTTPS agent for making requests through a proxy.
   * @returns {HttpsProxyAgent} - The configured HTTPS proxy agent.
   */
  createHttpsAgent() {
    // Configure proxy URL (no authentication)
    const proxyHost = process.env.PROXY_HOST || '127.0.0.1';
    const proxyPort = parseInt(process.env.PROXY_PORT!, 10) || 10808;
    const proxyUrl = `http://${proxyHost}:${proxyPort}`;

    // Create HTTPS proxy agent for secure requests
    return new HttpsProxyAgent(proxyUrl);
  }

  /**
   * 🔍 Resolve up to `perPage` image URLs from Unsplash for a search keyword.
   */
  async resolveImageUrls(keyword: string, perPage = 3): Promise<string[]> {
    const url = `${this.unsplashBase}/search/photos`;

    const httpsAgent = this.createHttpsAgent();

    try {
      const response$ = this.http.get(url, {
        params: { query: keyword, per_page: perPage },
        headers: { Authorization: `Client-ID ${this.accessKey}` },
        httpsAgent, // Use proxy agent for HTTPS
        proxy: false, // Disable axios built-in proxy handling
      });

      const { data } = await lastValueFrom(response$);
      return data.results.map((r: any) => r.urls.regular).filter(Boolean);
    } catch (err) {
      this.logger.error(`Unsplash fetch failed for "${keyword}"`, err.stack);
      return [];
    }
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
    const superAdminID = 'SUPER_USER_ID'; //this.userModel.find({role:'SuperAdmin'})
    const savedMedia: AppMedia[] = [];
    const httpsAgent = this.createHttpsAgent();

    // for each keyword, fetch URL and store
    for (const [idx, kw] of keywords.slice(0, limit).entries()) {
      const urls = await this.resolveImageUrls(kw, 1);
      const url = urls[0];
      if (!url) continue;

      let resp;
      try {
        // download image data
        resp = await lastValueFrom(
          this.http.get(url, {
            responseType: 'arraybuffer',
            httpsAgent,
            proxy: false,
          }),
        );
      } catch (err) {
        this.logger.error(
          `Unsplash download failed for "${kw}" and "${url}"`,
          err.stack,
        );
        return [];
      }

      // extract the Content-Type header
      const mimeType = (resp.headers['content-type'] as string) || 'image/jpeg';
      const { originalName, ext } = this.generateFilenameFromUnsplashUrl(url);

      // Write file to disk and get its size
      const createFileDto = await this.fileStorageService.writeFileForAppMedia(
        appId,
        superAdminID,
        resp.data,
        ext,
        mimeType,
        originalName,
      );

      const file = await this.fileCatalogService.create(createFileDto);

      // create AppMedia record linking to File
      const mediaDto: CreateAppMediaDto = {
        appId,
        type: AppMediaType.PHOTO,
        source: AppMediaSource.FILE,
        fileId: file.id,
        isCover: false,
        alt: undefined,
        caption: undefined,
        title: undefined,
        url: url,
      };

      const media = await this.appMediaService.create(mediaDto);

      savedMedia.push(media);

      this.logger.log(
        `✅ Stored & linked media for app ${appId}: ${createFileDto.filename}`,
      );
    }
    return savedMedia;
  }

  /**
   * Generate a unique filename based on an Unsplash URL,
   * and derive an originalName for schema validation.
   * It extracts the 'fm' format query param (e.g., jpg, png) or falls back to
   * the pathname extension, defaulting to 'jpg' if none found.
   */
  generateFilenameFromUnsplashUrl(url: string): {
    originalName: string;
    ext: string;
  } {
    const parsedUrl = new URL(url);

    // Extract file extension from 'fm' query parameter or pathname
    let ext = parsedUrl.searchParams.get('fm') ?? undefined;
    if (!ext) {
      const pathname = parsedUrl.pathname;
      const parts = pathname.split('.');
      const lastPart = parts.pop() || '';
      ext = lastPart.includes('/') ? 'jpg' : lastPart || 'jpg';
    }

    // Derive an original name from the URL's pathname basename
    const pathnameSegments = parsedUrl.pathname.split('/');
    const baseName = pathnameSegments.pop() || 'image';
    const originalName = `${baseName}.${ext}`;

    return { originalName, ext };
  }
}
