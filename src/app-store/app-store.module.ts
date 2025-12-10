// Module broken and deprecated. Commented out to allow build.
// import { Module } from '@nestjs/common';
// import { MongooseModule } from '@nestjs/mongoose';
// import { AppStoreService } from './services/app-store.service';
// import { AppStoreController } from './controllers/app-store.controller';
// import { AppItem, AppItemSchema } from './schemas/app-item.schema';
// import {
//   AppCategoryMapping,
//   AppCategoryMappingSchema,
// } from './schemas/app-category-mapping.schema';
// import { CategoryModule } from '@/category/category.module';
// import { AppMedia, AppMediaSchema } from './schemas/app-media.schema';
// import { AppCategoryMappingService } from './services/app-category-mapping.service';

// @Module({
//   imports: [
//     MongooseModule.forFeature([
//       { name: AppItem.name, schema: AppItemSchema },
//       { name: AppCategoryMapping.name, schema: AppCategoryMappingSchema },
//       { name: AppMedia.name, schema: AppMediaSchema },
//     ]),
//     CategoryModule,
//   ],
//   controllers: [AppStoreController],
//   providers: [AppStoreService, AppCategoryMappingService],
//   exports: [AppStoreService],
// })
// export class AppStoreModule {}
