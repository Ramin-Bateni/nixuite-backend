// dtos/create-app-category-mapping.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, IsOptional } from 'class-validator';

export class CreateAppCategoryMappingDto {
  @ApiProperty()
  @IsMongoId()
  appId: string;

  @ApiProperty()
  @IsMongoId()
  categoryId: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  priority?: number;
}
