// src/auth/auth.controller.ts
import { Controller, Post, Body, Get, UseGuards, Req, Res, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { Public } from '@/common/decorators/public.decorator';
import { AuthNeed } from '@/common/decorators/swagger-auth.decorator';
import { ClientApiKey } from '@/common/decorators/client-api-key.decorator';

import { RegisterDto } from './dtos/register.dto';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GithubAuthGuard } from './guards/github-auth.guard';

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

  @Public()
  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @ClientApiKey() clientApiKey?: string,
  ) {
    const user = await this.authService.register(registerDto, clientApiKey);
    const token = this.authService.login(user); // Auto-login after register
    return { access_token: token, user };
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {
    // Handled by GoogleAuthGuard
  }

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res) {
    const user = req.user;
    const token = this.authService.login(user); // Generate JWT
    
    // Clean up session
    if (req.session && req.session.clientKey) {
      delete req.session.clientKey;
    }
    
    // Redirect to frontend with token
    return res.redirect(`nixuite://auth/callback?token=${token}`); 
  }

  @Public()
  @Get('github')
  @UseGuards(GithubAuthGuard)
  async githubAuth() {
    // Handled by GithubAuthGuard
  }

  @Public()
  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubAuthRedirect(@Req() req, @Res() res) {
    const user = req.user;
    const token = this.authService.login(user); // Generate JWT
    return res.redirect(`nixuite://auth/callback?token=${token}`); 
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  getProfile(@Req() req) {
    return req.user;
  }
}
