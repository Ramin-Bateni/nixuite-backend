import { Module } from '@nestjs/common';
import { AppInstallService } from './app-install.service';
import { AppInstallController } from './app-install.controller';

@Module({
  controllers: [AppInstallController],
  providers: [AppInstallService],
})
export class AppInstallModule {}
