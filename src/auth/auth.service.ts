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
import { getRolesFromClientKey } from '@/common/config/client-api-keys';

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

    return UserOfRequest.create(user.email, user.firstName, user.lastName, user.roles, user.avatar);
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserLoginRespDto> {
    const user = await this.userModel.findOne({ email }).exec();
    // Incorrect email
    if (!user) throw new UnauthorizedException('Invalid credentials');

    // If user has no password (e.g. OAuth only), they cannot login with password
    if (!user.passwordHash) {
      throw new UnauthorizedException('Please login with your social account');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    // Incorrect Password
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    // We have validated the user, return user information
    return {
      id: (user._id as any).toString(),
      email: user.email,
      roles: user.roles,
    } as UserLoginRespDto;
  }

  async validateOAuthUser(details: {
    provider: 'google' | 'github';
    providerId: string;
    email: string;
    firstName: string;
    lastName: string;
    picture?: string;
  }, clientApiKey?: string): Promise<UserLoginRespDto> {
    const { email, provider, providerId, firstName, lastName, picture } = details;

    // Check if user exists by email
    let user = await this.userModel.findOne({ email }).exec();

    if (user) {
      // User exists, update provider ID if missing
      let changed = false;
      if (provider === 'google' && !user.googleId) {
        user.googleId = providerId;
        changed = true;
      }
      if (provider === 'github' && !user.githubId) {
        user.githubId = providerId;
        changed = true;
      }
      // Update avatar if not present
      if (picture && !user.avatar) {
        user.avatar = picture;
        changed = true;
      }
      
      // Add new roles from client API key (don't replace existing roles)
      const newRoles = getRolesFromClientKey(clientApiKey);
      for (const newRole of newRoles) {
        if (!user.roles.includes(newRole)) {
          user.roles.push(newRole);
          changed = true;
        }
      }
      
      if (changed) await user.save();
    } else {
      // Determine roles based on client API key for new users
      const roles = getRolesFromClientKey(clientApiKey);

      // Create new user
      user = new this.userModel({
        email,
        firstName,
        lastName,
        roles,
        googleId: provider === 'google' ? providerId : undefined,
        githubId: provider === 'github' ? providerId : undefined,
        avatar: picture,
      });
      await user.save();
    }

    return {
      id: (user._id as any).toString(),
      email: user.email,
      roles: user.roles,
    };
  }

  login(user: UserLoginRespDto) {
    const payload = JwtPayload.create(user.id, user.email, user.roles);

    return this.jwtService.sign(payload);
  }

  async register(registerDto: any, clientApiKey?: string): Promise<UserLoginRespDto> {
    const { email, password, firstName, lastName } = registerDto;

    // Check if user exists
    const existing = await this.userModel.findOne({ email }).exec();
    if (existing) {
      throw new UnauthorizedException('User with this email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    // Determine roles based on client API key
    const roles = getRolesFromClientKey(clientApiKey);

    // Create user
    const newUser = new this.userModel({
      email,
      passwordHash,
      firstName,
      lastName,
      roles,
    });

    await newUser.save();

    return {
      id: (newUser._id as any).toString(),
      email: newUser.email,
      roles: newUser.roles,
    };
  }
}
