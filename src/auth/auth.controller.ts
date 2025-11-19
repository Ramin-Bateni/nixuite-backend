// src/auth/auth.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { Public } from '@/common/decorators/public.decorator';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';

@AuthNeed()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    // Try to validate the user
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    // We had no errors,
    // so we can
    //  - sign in the user and
    //  - return the JWT token and user profile
    const token = this.authService.login(user);

    return { access_token: token, user };
  }
}
