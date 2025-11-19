import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { AppInstallService } from './app-install.service';
import { CreateAppInstallDto } from './dto/create-app-install.dto';
import { UpdateAppInstallDto } from './dto/update-app-install.dto';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';

@AuthNeed()
@Controller('app-install')
export class AppInstallController {
  constructor(private readonly appInstallService: AppInstallService) {}

  @Post()
  create(@Body() createAppInstallDto: CreateAppInstallDto) {
    return this.appInstallService.create(createAppInstallDto);
  }

  @Get()
  findAll() {
    return this.appInstallService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.appInstallService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateAppInstallDto: UpdateAppInstallDto,
  ) {
    return this.appInstallService.update(+id, updateAppInstallDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.appInstallService.remove(+id);
  }
}
