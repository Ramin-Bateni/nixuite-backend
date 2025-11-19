// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from '@/user/schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './types/jwt-payload';
import { UserLoginRespDto } from './dtos/user-login-resp.dto';
import { UserOfRequest } from './dtos/user-of-request';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  /**
   * Validate user by JWT payload
   * @param payload
   * @returns
   */
  async validateUserByJwt(payload: JwtPayload): Promise<UserOfRequest> {
    const userId = payload.sub;
    const user = await this.userModel.findById(userId).lean<User>().exec();

    if (!user) {
      throw new UnauthorizedException('Invalid token: user not found');
    }

    return UserOfRequest.create(user.email, user.firstName, user.lastName);
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserLoginRespDto> {
    const user = await this.userModel.findOne({ email }).exec();
    // Incorrect email
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    // Incorrect Password
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    // We have validated the user, return user information
    return {
      id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    } as UserLoginRespDto;
  }

  login(user: UserLoginRespDto) {
    const payload = JwtPayload.create(user.id, user.email, user.role);

    return this.jwtService.sign(payload);
  }
}
