// src/app-store/dtos/app-item.dto.ts

export class AppItemCategoryDto {
  displayName: string;
  priority: number;
}

export class AppItemMediaDto {
  caption: string;
  alt: string;
  title: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  mimeType: string;
  priority: number;
}

export class AppItemWithCatsDto {
  id: string;
  title: string;
  shortDescription: string;
  type: 'nixApp' | 'standaloneApp';
  downloadUrl?: string;
  version: string;
  globalPriority: number;
  coverMedia?: AppItemMediaDto;
  categories: AppItemCategoryDto[];
}

export class AppItemWithFullDetailsDto {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  type: 'nixApp' | 'standaloneApp';
  downloadUrl?: string;
  version: string;
  globalPriority: number;
  categories: AppItemCategoryDto[];
  medias: AppItemMediaDto[];
}

export class AppItemFlatDto {
  id: string;
  title: string;
  shortDescription?: string;
  description?: string;
  type: string;
  downloadUrl: string;
  version: string;
  globalPriority: number;
}
