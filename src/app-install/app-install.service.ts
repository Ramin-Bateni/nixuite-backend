import { Injectable } from '@nestjs/common';
import { CreateAppInstallDto } from './dto/create-app-install.dto';
import { UpdateAppInstallDto } from './dto/update-app-install.dto';

@Injectable()
export class AppInstallService {
  create(createAppInstallDto: CreateAppInstallDto) {
    return 'This action adds a new appInstall';
  }

  findAll() {
    return `This action returns all appInstall`;
  }

  findOne(id: number) {
    return `This action returns a #${id} appInstall`;
  }

  update(id: number, updateAppInstallDto: UpdateAppInstallDto) {
    return `This action updates a #${id} appInstall`;
  }

  remove(id: number) {
    return `This action removes a #${id} appInstall`;
  }
}
