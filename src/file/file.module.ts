// src/file/file.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileCatalogService } from './services/file-catalog.service';
import { FileController } from './file.controller';
import { File, FileSchema } from './schemas/file.schema';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { FileStorageService } from './services/file-storage.service';
import { FilePathService } from './services/file-path.service';
import { ImageProcessorService } from './services/image.processor.service';

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    MongooseModule.forFeature([{ name: File.name, schema: FileSchema }]),
  ],
  providers: [
    FileCatalogService,
    FileStorageService,
    FilePathService,
    ImageProcessorService,
  ],
  controllers: [FileController],
  exports: [FileCatalogService, FileStorageService],
})
export class FileModule {}
