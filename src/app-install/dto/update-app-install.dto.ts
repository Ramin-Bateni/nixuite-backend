import { PartialType } from '@nestjs/mapped-types';
import { CreateAppInstallDto } from './create-app-install.dto';

export class UpdateAppInstallDto extends PartialType(CreateAppInstallDto) {}
