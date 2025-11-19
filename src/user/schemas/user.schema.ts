// src/user/schemas/user.schema.ts
import { UserRole } from '@/common/enums';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: User.name })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ default: 'user', type: UserRole.Admin })
  role: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
