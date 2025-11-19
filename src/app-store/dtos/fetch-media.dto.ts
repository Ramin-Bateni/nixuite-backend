import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import { IsArray, ArrayNotEmpty, IsOptional, IsNumber } from 'class-validator';

/**
 * DTO for fetching media keywords and optional limit
 */
export class FetchMediaDto {
  @ApiProperty({
    description: 'Search keywords for Unsplash images',
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @Transform(({ value }) => (Array.isArray(value) ? value : value.split(',')))
  keywords: string[];

  @ApiProperty({
    description: 'Optional max number of images to fetch',
    required: false,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;
}
