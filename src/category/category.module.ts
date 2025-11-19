// src/category/category.module.ts

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from './schemas/category.schema';
import { CategoryService } from './category-service';
import { CategoryController } from './category.controller';

// 🌐 Define the Mongoose feature module for Category schema
const CategoryModelFeature = MongooseModule.forFeature([
  { name: Category.name, schema: CategorySchema },
]);

@Module({
  imports: [
    CategoryModelFeature, // 🔄 Register CategoryModel in this module
  ],
  providers: [CategoryService],
  controllers: [CategoryController],
  exports: [
    CategoryModelFeature, // 🚀 Re-export CategoryModel so other modules can inject it
    CategoryService, // 📦 Optional: re-export service if needed elsewhere
  ],
})
export class CategoryModule {}
