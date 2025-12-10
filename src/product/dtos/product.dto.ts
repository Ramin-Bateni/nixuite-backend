import { ProductType, ProductStatus } from '@/common/enums/product-type.enum';
import { AppMediaType } from '@/common/enums/media-type.enum';

export class ProductTagDto {
  displayName: Record<string, string>;
  name: string;
  priority: number;
}

export class ProductMediaDto {
  caption?: string;
  alt?: string;
  title?: string;
  url: string;
  type: AppMediaType;
  mimeType?: string;
  priority?: number;
  isCover?: boolean;
}

export class ProductFlatDto {
  id: string;
  name: string;
  displayName: Record<string, string>;
  productType: ProductType;
  version: string;
  shortDescription?: Record<string, string>;
  description: Record<string, string>;
  tags: string[];
  designerId: string;
  status: ProductStatus;
  downloadCount: number;
  rating: number;
  ratingCount: number;
  price?: number;
  currency?: string;
}

export class ProductWithTagsDto extends ProductFlatDto {
  tagsList: ProductTagDto[]; // Renamed from categories to tagsList to avoid conflict with tags: string[]
  coverMedia?: ProductMediaDto;
}

export class ProductWithFullDetailsDto extends ProductWithTagsDto {
  medias: ProductMediaDto[];
  plans: any[];
  author: any;
  metadata?: any;
}
