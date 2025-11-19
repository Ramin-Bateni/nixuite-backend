import { Test, TestingModule } from '@nestjs/testing';
import { AppInstallController } from './app-install.controller';
import { AppInstallService } from './app-install.service';

describe('AppInstallController', () => {
  let controller: AppInstallController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppInstallController],
      providers: [AppInstallService],
    }).compile();

    controller = module.get<AppInstallController>(AppInstallController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
