import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { join } from 'path';
import * as sharp from 'sharp';
import { File, FileDocument } from '../schemas/file.schema';
import { FilePathService } from './file-path.service';
import { createReadStream, promises as fs } from 'fs';
import { Readable } from 'stream';
import { FileCatalogService } from './file-catalog.service';
import { MediaSize } from '@/common/enums/MediaSizes';
import { CreateFileDto } from '../dtos/create-file.dto';
import * as path from 'path';
import { EntityFileType } from '@/common/enums/entity-file-type.enum';

@Injectable()
export class FileStorageService {
  private readonly logger = new Logger(FileStorageService.name);

  constructor(
    @InjectModel(File.name) private readonly fileModel: Model<FileDocument>,
    private readonly filePathService: FilePathService,
    private readonly fileCatalogService: FileCatalogService,
  ) {}

  /**
   * Get a file stream by its ID
   * @param fileId The ID of the file
   * @param opts Options for resizing the image
   * @returns A readable stream of the file
   */
  async getRawStream(
    fileId: string,
    opts?: { width?: number; height?: number },
  ) {
    opts = !opts ? {} : opts;

    // e.g. d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
    const { fullFilePath, mimeType } =
      await this.filePathService.getPathsByFileIdAsync(fileId);

    let stream: NodeJS.ReadableStream = createReadStream(fullFilePath);

    if (opts.width || opts.height) {
      stream = stream.pipe(
        sharp()
          .resize(opts.width, opts.height)
          .on('error', (err) => {
            this.logger.error('Sharp resize error', err);
          }),
      );
    }

    return { stream, mimeType };
  }

  /**
   * 🔲 Get a resized file stream by its ID.
   * If width/height provided, applies a sharp resize pipe;
   * otherwise returns the raw file stream.
   *
   * @param fileId       Unique identifier of the file metadata
   * @param opts     Optional dimensions for resizing
   * @returns        Promise resolving to an object containing
   *                 - stream: Readable stream of file data
   *                 - mimeType: Corresponding MIME type
   *
   * @throws NotFoundException if the file metadata is not found
   */
  async getResizedStream(
    fileId: string,
    opts: {
      width?: number | null;
      height?: number | null;
      sizeName?: MediaSize.MediaSizeName;
    },
  ): Promise<{ stream: Readable; mimeType: string }> {
    opts = !opts ? { width: null, height: null } : opts;

    // 1️⃣ Fetch file metadata (filename, path, mimeType)
    // 2️⃣ Resolve full disk path of the file
    // e.g. d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
    const { fullFilePath, mimeType } =
      await this.filePathService.getPathsByFileIdAsync(fileId);

    // 3️⃣ Create a read stream from disk
    const sourceStream = createReadStream(fullFilePath);

    // 4️⃣
    if (opts.sizeName) {
      const { width, height } = MediaSize.getDimensions(opts.sizeName);

      opts.width = width;
      opts.height = height;
      // سپس resize(width, height)
    }

    const { width, height } = opts;

    // If no resizing needed, return raw stream directly
    if (!width && !height) {
      return { stream: sourceStream, mimeType };
    }

    // 5️⃣ Pipe through Sharp for resizing
    const resizePipeline = sourceStream.pipe(
      sharp()
        .resize(width, height)
        .on('error', (err) => {
          this.logger.error(`Sharp resize error for file ${fileId}`, err.stack);
        }),
    );

    return { stream: resizePipeline, mimeType };
  }

  /**
   * Write a file to disk
   * @param filePath - The full path to the file
   * @param data - The data to write
   * @returns The size of the written file in bytes
   */
  async writeFile(filePath: string, data: Buffer): Promise<number> {
    // Write file to disk
    await fs.writeFile(filePath, data);
    // Get stats of the saved file
    const stats = await fs.stat(filePath);
    const sizeInBytes = stats.size;

    return sizeInBytes;
  }

  /**
   * Get the relative path of the media directory for a specific app
   * @param appId The ID of the app
   * @param data The media file data
   * @param ext The file extension
   * @param mediaType The media type
   * @returns The relative path of the media file
   */
  async writeFileForAppMedia(
    appId: string,
    ownerUserId: string,
    data: Buffer,
    ext: string,
    mimeType: string,
    originalName: string = '',
  ): Promise<CreateFileDto> {
    if (!ownerUserId) {
      throw new BadRequestException('ownerUserId is needed!');
    }

    const originalFileName = originalName || '';
    const fileName = this.filePathService.getRandomFileNameByMimeType(
      ext,
      mimeType,
    );
    const relativeDirPath =
      this.filePathService.getRelativeDirPathByAppId(appId);

    // Make sure the media directory of the app is exists
    // and get the full path of the media directory.
    // Example: d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media
    const fullPathOfMediaDir =
      await this.filePathService.ensureRelativeDirExist(relativeDirPath);
    // Example: d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
    const fullPathOfFile = join(fullPathOfMediaDir, fileName);

    // Write the file
    const fileSizeInBytes = await this.writeFile(fullPathOfFile, data);

    const relativeFilePath = relativeDirPath + '/' + fileName;

    const respDto: CreateFileDto = {
      filename: fileName,
      originalName: originalFileName,
      path: relativeFilePath,
      mimeType: mimeType,
      size: fileSizeInBytes,
      uploaderUser: ownerUserId,
    };

    return respDto;
  }

  /**
   * Persist uploaded file (buffer) to disk with a unique filename
   * and return basic info for metadata creation.
   * @param file - The uploaded file
   * @param ownerUserId - The userId of the owner of the file
   * @param entityId - The ID of the entity the file is associated with
   * @param entityType - The type of the entity the file is associated with
   */
  async saveUploaded(
    file: Express.Multer.File,
    ownerUserId: string,
    entityFileType: EntityFileType,
    entityId: string,
  ): Promise<CreateFileDto> {
    if (!ownerUserId) {
      throw new BadRequestException('ownerUserId is needed!');
    }

    try {
      const originalFileName = file.originalname || '';
      const ext = path.extname(file.originalname || '');
      const mimeType = file.mimetype;
      const fileSizeInBytes = file.size;
      const fileName = this.filePathService.getRandomFileNameByMimeType(
        ext,
        mimeType,
      );
      const relativeDirPath =
        this.filePathService.getRelativeDirPathByEntityInfo(
          entityFileType,
          entityId,
        );

      // Make sure the media directory of the app is exists
      // and get the full path of the media directory.
      // Example: d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media
      const absDirPath =
        await this.filePathService.ensureRelativeDirExist(relativeDirPath);
      // Example: d:/www/nixuite/storages/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg
      const absFilePath = join(absDirPath, fileName);

      // Write buffer to disk
      await fs.writeFile(absFilePath, file.buffer);

      const dto: CreateFileDto = {
        filename: fileName,
        originalName: originalFileName,
        path: relativeDirPath,
        mimeType: mimeType,
        size: fileSizeInBytes,
        uploaderUser: ownerUserId,
      };

      return dto;
    } catch (err) {
      throw new InternalServerErrorException('Failed to save uploaded file');
    }
  }

  /**
   * 🗑️ Delete the file from disk by its metadata ID.
   * It resolves the metadata to find the file path then unlinks the file.
   *
   * @param id       Unique identifier of the file metadata
   * @throws NotFoundException if metadata not found
   */
  async deleteFileById(id: string): Promise<void> {
    // 1️⃣ Fetch file metadata
    const meta = await this.fileCatalogService.findOne(id);
    if (!meta) {
      throw new NotFoundException(`File with ID ${id} not found`);
    }

    return this.deleteFileByMeta(meta);
  }

  /**
   * 🗑️ Delete the file from disk by its metadata ID.
   * It resolves the metadata to find the file path then unlinks the file.
   *
   * @param id       Unique identifier of the file metadata
   * @throws NotFoundException if metadata not found
   */
  async deleteFileByMeta(fileMeta: File): Promise<void> {
    // 1️⃣ Fetch file metadata
    if (!fileMeta) {
      throw new NotFoundException(`File meta is Null`);
    }

    // 2️⃣ Resolve full disk path of the file
    const { fullFilePath } =
      this.filePathService.getPathsByFileMetaAsync(fileMeta);

    // 3️⃣ Delete file from disk
    try {
      await fs.unlink(fullFilePath);
      this.logger.log(`Deleted file on disk: ${fullFilePath}`);
    } catch (err) {
      this.logger.error(`Error deleting file ${fullFilePath}`, err.stack);
      throw err;
    }
  }
}
