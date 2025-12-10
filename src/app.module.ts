import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppInstallModule } from './app-install/app-install.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
// import { AppStoreModule } from './app-store/app-store.module';
import { ProductModule } from './product/product.module';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as redisStore from 'cache-manager-redis-store';
import { CacheModule } from '@nestjs/cache-manager';
import { RedisOptions } from 'ioredis';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PassportModule } from '@nestjs/passport';

import { TagModule } from './tag/tag.module';

@Module({
  imports: [
    CacheModule.register<RedisOptions>({
      host: 'localhost', // آدرس Redis
      port: 6379, // پورت Redis
      ttl: 60, // زمان پیش‌فرض انقضا (ثانیه)
      // password: '...',      // در صورت نیاز
      // db: 0,                // index دیتابیس
      isGlobal: true,
    }),
    ConfigModule.forRoot({
      isGlobal: true, // Global یعنی همه‌جا بدون import در دسترس
    }),
    MongooseModule.forRoot(process.env.MONGO_URI!),
    AuthModule,
    UserModule,
    // AppStoreModule,
    AppInstallModule,
    ProductModule,
    TagModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    AppService,
  ],
})
export class AppModule {}
