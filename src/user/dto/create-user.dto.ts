// src/user/dto/create-user.dto.ts
import { IsEmail, IsString, MinLength, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@/common/enums';

export class CreateUserDto {
  @ApiProperty({ example: 'admin@nixuite.local' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 6, example: 'SecurePass123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  lastName: string;

  @ApiProperty({ enum: UserRole, example: [UserRole.User], isArray: true })
  @IsArray()
  @IsEnum(UserRole, { each: true })
  roles: UserRole[];
}
