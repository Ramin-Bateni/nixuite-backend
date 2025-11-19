// src/file/file.service.ts
import {
  InternalServerErrorException,
  NotFoundException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { File, FileDocument } from '../schemas/file.schema';
import { CreateFileDto } from '../dtos/create-file.dto';
import { UpdateFileDto } from '../dtos/update-file.dto';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs/promises';
import { randomUUID } from 'crypto';

@Injectable()
export class FileCatalogService {
  /**
   * 📝 Logger instance for FileCatalogService
   */
  private readonly logger = new Logger(FileCatalogService.name);

  constructor(
    @InjectModel(File.name) private readonly fileModel: Model<FileDocument>,
    private readonly configService: ConfigService,
  ) {}

  // Root folder for uploads (fallback if no FilePathService)
  private readonly uploadRoot =
    process.env.UPLOAD_ROOT ?? path.resolve(process.cwd(), 'uploads');

  /**
   * Persist uploaded file (buffer) to disk with a unique filename
   * and return basic info for metadata creation.
   */
  async saveUploaded(file: Express.Multer.File): Promise<{
    filename: string;
    originalName: string;
    path: string;
    mimeType: string;
    size: number;
  }> {
    try {
      // Ensure upload root exists
      await fs.mkdir(this.uploadRoot, { recursive: true });

      // Build unique filename preserving extension
      const ext = path.extname(file.originalname || '');
      const base = path.basename(file.originalname || 'upload', ext);
      const unique = `${base}-${randomUUID()}${ext || ''}`;
      const absPath = path.join(this.uploadRoot, unique);

      // Write buffer to disk
      await fs.writeFile(absPath, file.buffer);

      return {
        filename: unique,
        originalName: file.originalname,
        path: absPath,
        mimeType: file.mimetype,
        size: file.size,
      };
    } catch (err) {
      throw new InternalServerErrorException('Failed to save uploaded file');
    }
  }

  /**
   * 🗂️ Create and save file metadata
   */
  async create(dto: CreateFileDto): Promise<FileDocument> {
    const file = await this.fileModel.create(dto);
    return file;
  }

  /**
   * 📋 Retrieve all file records
   */
  async findAll(): Promise<File[]> {
    // 1️⃣ Query for full Mongoose documents
    const docs = await this.fileModel
      .find() // → produces a Query<FileDocument[], ...>
      .exec(); // → Promise<File[]>

    // 2️⃣ Convert each Document to a plain JS object
    //     toObject() applies the `toJSON`/`toObject` schema options:
    //     - adds virtual `id`
    //     - removes `_id`
    //     - removes `__v`
    return docs.map((doc) => doc.toJSON());
  }

  /**
   * 📋 Retrieve file records by filter
   */
  async findWithFilters(filters: {
    fileId?: string;
    appId?: string;
  }): Promise<File[]> {
    const docs = await this.fileModel.find(filters).exec();

    return docs.map((doc) => doc.toJSON());
  }

  /**
   * 🔍 Find one file by its ID
   */
  async findOne(id: string): Promise<File> {
    const file = await this.fileModel.findById(id).exec();
    if (!file) throw new NotFoundException('File not found');

    return file.toJSON();
  }

  /**
   * ✏️ Update file metadata
   */
  async update(id: string, dto: UpdateFileDto): Promise<File> {
    const updated = await this.fileModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();

    if (!updated) throw new NotFoundException('File not found');

    return updated.toJSON();
  }

  /**
   * 🗑️ Delete file metadata
   */
  async remove(id: string): Promise<{ message: string }> {
    const file = await this.fileModel.findByIdAndDelete(id).exec();

    if (!file) throw new NotFoundException('File not found');

    return { message: 'File metadata deleted' };
  }
}
