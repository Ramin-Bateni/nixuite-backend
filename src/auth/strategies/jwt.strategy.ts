// src/auth/jwt.strategy.ts
import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
import { JwtPayload } from '../types/jwt-payload';
import { ENV_KEYS } from 'src/common/utils/constance';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    const jwtSecret = configService.get<string>(ENV_KEYS.JWT_SECRET)!;
    console.log('🧪 JWT Secret:', jwtSecret); // 👈 اگر undefined باشه، کلید ناهماهنگه یا .env لود نشده

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // 🔑 extract bearer token
      ignoreExpiration: false, // ⏳ respect expiry
      secretOrKey: configService.get<string>(ENV_KEYS.JWT_SECRET)!, // 🔒 JWT secret
    });
  }

  /**
   * 1) Statelessly trust the JWT payload for basic data
   * 2) Then check cache (Redis) for user record
   * 3) If missing, fall back to database lookup and populate cache
   */
  async validate(payload: JwtPayload): Promise<any> {
    console.log('JWT payload:', payload); // 👈 اینو اضافه کن

    const userId = payload.sub;
    const cacheKey = `user_${userId}`;

    // 1️⃣ Try cached user
    let user = await this.cacheManager.get<any>(cacheKey);
    if (user) {
      return user; // ✅ return cached user
    }

    // 2️⃣ Fallback to DB lookup
    user = await this.authService.validateUserByJwt(payload);

    if (!user) {
      throw new UnauthorizedException('Invalid token: user not found');
    }

    // 3️⃣ Cache the result for 60s (or whatever TTL you choose)
    await this.cacheManager.set(cacheKey, user, 60);

    return user;
  }
}
