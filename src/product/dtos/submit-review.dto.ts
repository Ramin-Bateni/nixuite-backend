// src/product/dtos/submit-review.dto.ts
import { IsEnum, IsString, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ProductStatus } from '@/common/enums/product-type.enum';

export class ReviewTagDto {
  @IsString()
  tagType: string;

  @IsEnum(['pass', 'warning', 'fail', 'violation', 'none'])
  severity: 'pass' | 'warning' | 'fail' | 'violation' | 'none';

  @IsOptional()
  @IsString()
  description?: string;
}

export class SubmitReviewDto {
  @IsEnum(Object.values(ProductStatus).filter(s => 
    s === ProductStatus.Approved || 
    s.startsWith('rejected_')
  ))
  status: ProductStatus;

  @IsOptional()
  @IsString()
  comments?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReviewTagDto)
  tags?: ReviewTagDto[];
}



