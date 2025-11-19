import { Test, TestingModule } from '@nestjs/testing';
import { FileController } from '../../src/file/file.controller';
import { FileService } from '../../src/file/services/file-catalog.service';

describe('FileController', () => {
  let controller: FileController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileController],
      providers: [FileService],
    }).compile();

    controller = module.get<FileController>(FileController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
