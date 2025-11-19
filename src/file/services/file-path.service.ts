import { AppMediaType } from '@/common/enums';
import { randomString } from '@/common/utils/random.util';
import { Injectable, NotFoundException } from '@nestjs/common';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';
import { ENV_KEYS } from '@/common/utils/constance';
import { FileCatalogService } from './file-catalog.service';
import { File } from '../schemas/file.schema';
import { mapMimeTypeToAppMediaType } from '@/common/utils/mimeType.util';
import { EntityFileType } from '@/common/enums/entity-file-type.enum';
import { promises as fs } from 'fs';

@Injectable()
export class FilePathService {
  private readonly FILE_NAME_RANDOM_LENGTH: number;
  private readonly BASE_STORAGE_DIR_NAME: string;
  private readonly APP_FILES_DIR_NAME: string;
  private readonly APP_FILES_MEDIA_DIR_NAME: string;
  private readonly APP_FILES_PACKAGES_DIR_NAME: string;
  private readonly SOCIAL_FILES_DIR_NAME: string;
  private readonly CRYPTO_FILES_DIR_NAME: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly fileService: FileCatalogService,
  ) {
    this.FILE_NAME_RANDOM_LENGTH =
      configService.get<number>(ENV_KEYS.FILE_NAME_RANDOM_LENGTH) || 18;

    this.BASE_STORAGE_DIR_NAME = configService.get<string>(
      ENV_KEYS.BASE_STORAGE_DIR_NAME,
    )!;

    this.APP_FILES_DIR_NAME = configService.get<string>(
      ENV_KEYS.APP_FILES_DIR_NAME,
    )!;

    this.APP_FILES_MEDIA_DIR_NAME = configService.get<string>(
      ENV_KEYS.APP_FILES_MEDIA_DIR_NAME,
    )!;

    this.APP_FILES_PACKAGES_DIR_NAME = configService.get<string>(
      ENV_KEYS.APP_FILES_PACKAGES_DIR_NAME,
    )!;

    this.SOCIAL_FILES_DIR_NAME = configService.get<string>(
      ENV_KEYS.SOCIAL_FILES_DIR_NAME,
    )!;

    this.CRYPTO_FILES_DIR_NAME = configService.get<string>(
      ENV_KEYS.CRYPTO_FILES_DIR_NAME,
    )!;
  }

  async ensureRelativeDirExist(relativePath: string): Promise<string> {
    // e.g. d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media
    const absPath = join(process.cwd(), relativePath);
    // Create directory if not exists
    await fs.mkdir(absPath, { recursive: true });

    return absPath;
  }
  /**
   * If not exists: It create a directory to store app media files
   * @param appId The ID of the app
   * @returns The full path to the app media library
   *          Sample: d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media
   */
  ensureAppMediaDirExist(appId: string): Promise<string> {
    // e.g. d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media
    const appMediaDirFullPath = this.getRelativeDirPathByAppId(appId);

    // Create directory if not exists
    const createdDir = fs
      .mkdir(appMediaDirFullPath, { recursive: true })
      .then(() => appMediaDirFullPath);

    return createdDir;
  }

  async getPathsByFileIdAsync(fileId: string): Promise<{
    fullFilePath: string;
    relativeDirPath: string;
    relativeFilePath: string;
    filename: string;
    mimeType: string;
  }> {
    const meta = await this.fileService.findOne(fileId);

    return this.getPathsByFileMetaAsync(meta);
  }

  getPathsByFileMetaAsync(fileMeta: File): {
    fullFilePath: string;
    relativeDirPath: string;
    relativeFilePath: string;
    filename: string;
    mimeType: string;
  } {
    // relative dir path on server the media
    // e.g. 6880897fd1eec6c8e2421b44/media
    const relativeDirPath = fileMeta.path;
    // e.g. photo_82d45m78f.jpg
    const filename = fileMeta.filename;
    // e.g. 6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
    const relativeFilePath = join(relativeDirPath, filename);

    // e.g. d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
    const absFilePath = this.toAbsPath(relativeFilePath);

    return {
      fullFilePath: absFilePath,
      relativeDirPath: relativeDirPath,
      relativeFilePath: relativeFilePath,
      filename,
      mimeType: fileMeta.mimeType,
    };
  }

  /**
   * Get base project directory and add relativePath to it
   * @param relativePath The relative path of the file.
   *                         e.g. storage/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
   * @returns The full path of the apps storage directory
   *          Sample: d:/www/nixuite/storages/apps
   *                  OR
   *                  d:/www/nixuite/storages/apps/storage/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
   */
  toAbsPath(relativePath: string): string {
    const appsStorageDir = join(process.cwd(), relativePath);

    return appsStorageDir;
  }

  /**
   * Get the full path of a file by its ID
   * @param fileId The ID of the file
   * @returns The full path of the file
   *          Sample: d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
   */
  getFileFullPathByIdAsync(fileId: string): Promise<string> {
    return this.fileService.findOne(fileId).then((file) => {
      if (!file) throw new NotFoundException('File not found');

      const filePath = this.toAbsPath(file.path);

      return filePath;
    });
  }

  /**
   * Get the relative directory path for a specific entity file type
   * @param entityFileType The type of the file of the entity
   * @param entityId This ID will be the folder name of the entity
   * @returns The relative directory path
   */
  getRelativeDirPathByEntityInfo(
    entityFileType: EntityFileType,
    entityId: string,
  ): string {
    switch (entityFileType) {
      case EntityFileType.APP_MEDIA:
        return join(
          this.BASE_STORAGE_DIR_NAME,
          this.APP_FILES_DIR_NAME,
          entityId,
          this.APP_FILES_MEDIA_DIR_NAME,
        );
      case EntityFileType.APP_PACKAGE:
        return join(
          this.BASE_STORAGE_DIR_NAME,
          this.APP_FILES_PACKAGES_DIR_NAME,
          entityId,
          this.APP_FILES_PACKAGES_DIR_NAME,
        );
      case EntityFileType.SOCIAL_MEDIA:
        return join(
          this.BASE_STORAGE_DIR_NAME,
          this.SOCIAL_FILES_DIR_NAME,
          entityId,
        );
      case EntityFileType.CRYPTO_MEDIA:
        return join(
          this.BASE_STORAGE_DIR_NAME,
          this.CRYPTO_FILES_DIR_NAME,
          entityId,
        );
      default:
        throw new Error('Invalid entity type');
    }
  }

  /**
   * Get relative path of the media directory for a specific app
   * @param appId The ID of the app
   * @returns The full path to the app's media directory
   *          Sample: 6880897fd1eec6c8e2421b44/media
   */
  getRelativeDirPathByAppId(appId: string): string {
    return join(appId, this.APP_FILES_DIR_NAME);
  }

  /**
   * Get a random file name
   * @param ext
   * @param mimeType
   * @returns
   */
  getRandomFileNameByMimeType(ext: string, mimeType: string): string {
    const mediaType = mapMimeTypeToAppMediaType(mimeType);
    const filenamePrefix = this.getFilePrefixFromAppMediaType(mediaType);

    return this.getRandomFileName(ext, filenamePrefix, '');
  }

  /**
   * Get a random file name
   * @param ext The file extension
   * @param prefix The prefix for the file name
   * @param suffix The suffix for the file name
   * @returns A random file name
   *          Sample: photo_82d45m78f.jpg
   */
  getRandomFileName(
    ext: string,
    prefix: string = '',
    suffix: string = '',
  ): string {
    return `${prefix ?? ''}_${randomString(this.FILE_NAME_RANDOM_LENGTH)}${suffix ?? ''}.${ext}`;
  }

  getRandomPhotoFileName(ext: string): string {
    return this.getRandomFileName(ext, 'photo');
  }

  getRandomVideoFileName(ext: string): string {
    return this.getRandomFileName(ext, 'video');
  }

  getRandomAudioFileName(ext: string): string {
    return this.getRandomFileName(ext, 'audio');
  }

  /**
   * Get the file prefix from the app media type
   * @param mediaType The media type of the app
   * @returns The file prefix
   *          Sample: 'photo'
   */
  getFilePrefixFromAppMediaType(mediaType: AppMediaType): string {
    switch (mediaType) {
      case AppMediaType.PHOTO:
        return 'photo';
      case AppMediaType.VIDEO:
        return 'video';
      case AppMediaType.AUDIO:
        return 'audio';
      default:
        throw new Error('Invalid media type');
    }
  }
}
