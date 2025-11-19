import { Test, TestingModule } from '@nestjs/testing';
import { AppStoreController } from '../../src/app-store/controllers/app-store.controller';
import { AppStoreService } from '../../src/app-store/services/app-store.service';

describe('AppStoreController', () => {
  let controller: AppStoreController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppStoreController],
      providers: [AppStoreService],
    }).compile();

    controller = module.get<AppStoreController>(AppStoreController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
