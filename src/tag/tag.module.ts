// src/tag/tag.module.ts

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Tag, TagSchema } from './schemas/tag.schema';
import { TagService } from './services/tag.service';
import { TagController } from './controllers/tag.controller';

// 🌐 Define the Mongoose feature module for Tag schema
const TagModelFeature = MongooseModule.forFeature([
  { name: Tag.name, schema: TagSchema },
]);

@Module({
  imports: [
    TagModelFeature, // 🔄 Register TagModel in this module
  ],
  providers: [TagService],
  controllers: [TagController],
  exports: [
    TagModelFeature, // 🚀 Re-export TagModel so other modules can inject it
    TagService, // 📦 Optional: re-export service if needed elsewhere
  ],
})
export class TagModule {}
