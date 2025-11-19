import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { AuthNeed } from './common/decorators/swagger-auth.decorator';

@AuthNeed()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // @Get()
  // getHello(): string {
  //   return this.appService.getHello();
  // }
}
