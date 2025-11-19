// src/app-store/dtos/update-app-item.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateAppItemDto } from './create-app-item.dto';

export class UpdateAppItemDto extends PartialType(CreateAppItemDto) {}
