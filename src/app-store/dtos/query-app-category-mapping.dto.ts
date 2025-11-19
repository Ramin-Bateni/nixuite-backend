// src/app-category-mapping/dto/query-app-category-mapping.dto.ts

import { IsOptional, IsString, IsUUID } from 'class-validator';

export class QueryAppCategoryMappingDto {
  @IsOptional()
  @IsUUID()
  appId?: string;

  @IsOptional()
  @IsString()
  appTitle?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  categoryName?: string;
}
