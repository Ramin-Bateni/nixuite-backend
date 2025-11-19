import { Test, TestingModule } from '@nestjs/testing';
import { AppInstallService } from './app-install.service';

describe('AppInstallService', () => {
  let service: AppInstallService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppInstallService],
    }).compile();

    service = module.get<AppInstallService>(AppInstallService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
