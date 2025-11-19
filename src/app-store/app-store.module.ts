import { Module } from '@nestjs/common';
import { AppStoreService } from './services/app-store.service';
import { AppItem, AppItemSchema } from './schemas/app-item.schema';
import { MongooseModule } from '@nestjs/mongoose';
import {
  AppCategoryMapping,
  AppCategoryMappingSchema,
} from './schemas/app-category-mapping.schema';
import { AppStoreController } from './controllers/app-store.controller';
import { AppCategoryMappingController } from './controllers/app-category-mapping.controller';
import { AppCategoryMappingService } from './services/app-category-mapping.service';
import { CategoryModule } from '@/category/category.module';
import { AppMedia, AppMediaSchema } from './schemas/app-media.schema';
import { AppMediaService } from './services/app-media.service';
import { AppMediaController } from './controllers/app-media.controller';
import { FileModule } from '@/file/file.module';
import { HttpModule } from '@nestjs/axios';
import { AppMediaResolverService } from './services/app-media-resolver.service';
import { AppMediaResolverController } from './controllers/app-media-resolver.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule,
    CategoryModule,
    HttpModule, // ← register HttpService here
    FileModule, // ← so FileService is available
    MongooseModule.forFeature([
      { name: AppItem.name, schema: AppItemSchema },
      { name: AppCategoryMapping.name, schema: AppCategoryMappingSchema },
      { name: AppMedia.name, schema: AppMediaSchema },
    ]),
  ],
  providers: [
    AppStoreService,
    AppCategoryMappingService,
    AppMediaService,
    AppMediaResolverService,
  ],
  controllers: [
    AppStoreController,
    AppCategoryMappingController,
    AppMediaController,
    AppMediaResolverController,
  ],
  exports: [AppCategoryMappingService, AppStoreService, AppMediaService],
})
export class AppStoreModule {}
