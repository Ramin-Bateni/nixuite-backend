// src/app-store/dtos/create-app-media.dto.ts
import { AppMediaSource, AppMediaType } from '@/common/enums';
import {
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  IsUrl,
  ValidateIf,
} from 'class-validator';

export class CreateAppMediaDto {
  @IsMongoId()
  appId: string;

  @IsEnum(AppMediaType)
  type: AppMediaType;

  @ValidateIf(
    (o) => o.source === AppMediaSource.URL || o.source === AppMediaSource.AUTO,
  )
  @IsUrl()
  @IsOptional()
  url?: string;

  @ValidateIf(
    (o) => o.source === AppMediaSource.FILE || o.source === AppMediaSource.AUTO,
  )
  @IsMongoId()
  @IsOptional()
  fileId?: string;

  @IsEnum(AppMediaSource)
  source: AppMediaSource;

  @IsBoolean()
  isCover: boolean;

  @IsString()
  @IsOptional()
  alt?: string;

  @IsString()
  @IsOptional()
  caption?: string;

  @IsString()
  @IsOptional()
  title?: string;
}
