// Service broken and deprecated. Commented out to allow build.
// import { Injectable } from '@nestjs/common';
// import { InjectModel } from '@nestjs/mongoose';
// import { Model, Types } from 'mongoose';
// import {
//   AppCategoryMapping,
//   AppCategoryMappingDocument,
// } from '../schemas/app-category-mapping.schema';
// import { Category } from '@/category/schemas/category.schema';

// @Injectable()
// export class AppCategoryMappingService {
//   constructor(
//     @InjectModel(AppCategoryMapping.name)
//     private appCategoryMappingModel: Model<AppCategoryMappingDocument>,
//   ) {}

//   async getAppsByCategory(categoryId: string) {
//     return this.appCategoryMappingModel
//       .find({ categoryId: new Types.ObjectId(categoryId) })
//       .populate('appId')
//       .exec();
//   }
// }
