// src/file/dto/create-file.dto.ts
import { IsNotEmpty, IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFileDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000.png' })
  @IsString()
  @IsNotEmpty()
  filename: string;

  @ApiProperty({ example: 'screenshot.png' })
  @IsString()
  @IsNotEmpty()
  originalName: string;

  @ApiProperty({
    example:
      '/storage/apps/apps/6880897fd1eec6c8e2421b44/media/photo_82d45m78f.jpg',
  })
  @IsString()
  @IsNotEmpty()
  /**Relative path from storage base directory */
  path: string;

  @ApiProperty({ example: 'image/png' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: 204800 })
  @IsNumber()
  /**Size in bytes */
  size: number;

  @IsString()
  uploaderUser: string;
}
