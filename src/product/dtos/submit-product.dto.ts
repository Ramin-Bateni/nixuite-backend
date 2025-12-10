// src/product/dtos/submit-product.dto.ts
import { IsEnum, IsString, IsObject, IsArray, IsOptional, IsNumber, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ProductType } from '@/common/enums/product-type.enum';

export class LocalizedText {
  [locale: string]: string;
}

export class PlanDto {
  @IsString()
  id: string;

  @IsObject()
  name: LocalizedText;

  @IsObject()
  description: LocalizedText;

  @IsEnum(['free', 'paid', 'trial'])
  type: 'free' | 'paid' | 'trial';

  @IsNumber()
  price: number;

  @IsString()
  currency: string;

  @IsNumber()
  duration: number;

  @IsString()
  durationUnit: string;

  @IsOptional()
  isDefault?: boolean;

  @IsArray()
  features: LocalizedText[];
}

export class SubmitProductDto {
  @IsString()
  manifestVersion: string;

  @IsEnum(ProductType)
  productType: ProductType;

  @IsString()
  name: string;

  @IsObject()
  displayName: LocalizedText;

  @IsString()
  version: string;

  @IsObject()
  description: LocalizedText;

  @IsOptional()
  @IsObject()
  shortDescription?: LocalizedText;

  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @IsString()
  category: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  screenshots?: string[];

  @IsOptional()
  @IsString()
  iconUrl?: string;

  @IsOptional()
  @IsString()
  bannerUrl?: string;

  @IsOptional()
  @IsString()
  previewVideoUrl?: string;

  @IsOptional()
  @IsObject()
  author?: {
    name: string;
    email?: string;
    website?: string;
  };

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlanDto)
  plans: PlanDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportedLocales?: string[];

  @IsOptional()
  @IsObject()
  permissions?: {
    required: string[];
    optional: string[];
  };

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsObject()
  rawManifest: Record<string, any>;
}



