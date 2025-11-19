// src/common/decorators/swagger-auth.decorator.ts

import { applyDecorators, UseGuards, SetMetadata } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { UserRole } from '../enums/user-role.enum'; // نقش‌ها رو از enum خودت بگیر
import { Roles } from './roles.decorator'; // دکوراتور تعریف‌شده‌ی Roles()

/**
 * Custom decorator for:
 * - Adding JwtAuthGuard + RolesGuard
 * - Applying @ApiBearerAuth for Swagger
 * - Attaching roles metadata via @Roles()
 *
 * @param roles optional list of roles (e.g., 'Admin', 'User')
 */
export function AuthNeed(...roles: UserRole[]) {
  return applyDecorators(
    ApiBearerAuth('jwt'), // ✅ Swagger
    UseGuards(JwtAuthGuard, RolesGuard), // ✅ Nest guards
    Roles(...roles), // ✅ Metadata for roles (if any)
  );
}
