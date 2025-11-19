// src/app-store/dtos/create-app-item.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsNumber, IsOptional } from 'class-validator';

export class CreateAppItemDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  shortDescription: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsEnum(['nixApp', 'standaloneApp'])
  type: 'nixApp' | 'standaloneApp';

  @ApiProperty()
  @IsString()
  downloadUrl: string;

  @ApiProperty()
  @IsString()
  version: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  globalPriority?: number;

  @IsString()
  ownerUserId: string;
}
