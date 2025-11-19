import { PartialType } from '@nestjs/mapped-types';
import { CreateAppCategoryMappingDto } from './create-app-category-mapping.dto';

export class UpdateAppCategoryMappingDto extends PartialType(
  CreateAppCategoryMappingDto,
) {}
