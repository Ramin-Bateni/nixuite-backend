// src/app-store/dtos/update-app-media.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateAppMediaDto } from './create-app-media.dto';

export class UpdateAppMediaDto extends PartialType(CreateAppMediaDto) {}
