// src/user/user.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  private readonly SALT_ROUNDS = 10;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Create a new user. Hashes the password before saving.
   */
  async create(dto: CreateUserDto): Promise<User & { _id: string }> {
    // Check for existing email
    const exists = await this.userModel.exists({ email: dto.email });
    if (exists) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);
    const created = new this.userModel({
      email: dto.email,
      passwordHash,
      roles: dto.roles,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });
    const user = await created.save();

    // Exclude passwordHash from the returned object
    const result = user.toObject() as User & { _id: string };

    result.passwordHash = '';

    return result;
  }

  /**
   * Get list of all users (without passwordHash).
   */
  async findAll() {
    return this.userModel.find().select('-passwordHash').exec();
  }

  /**
   * Get a single user by ID (without passwordHash).
   */
  async findOne(id: string) {
    const user = await this.userModel
      .findById(id)
      .select('-passwordHash')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /**
   * Update a user's data. If password is provided, re-hash it.
   */
  async update(id: string, dto: UpdateUserDto) {
    // جدا کردن password از بقیه‌ی فیلدها
    const { password, ...rest } = dto;

    // شروع به ساخت داده‌ی به‌روزرسانی
    const updateData: Record<string, any> = { ...rest };

    // اگر password ارسال شده بود، هش کن و داخل passwordHash قرار بده
    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, this.SALT_ROUNDS);
    }

    // حالا رکورد رو آپدیت کن و passwordHash رو حذف شده برگردون
    const user = await this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .select('-passwordHash')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /**
   * Remove a user by ID.
   */
  async remove(id: string) {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('User not found');
    }
    return { message: 'User deleted successfully' };
  }
}
