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

  @Prop({ required: false })
  passwordHash?: string;

  @Prop()
  googleId?: string;

  @Prop()
  githubId?: string;

  @Prop()
  avatar?: string;

  @Prop({ 
    type: [String], 
    default: [UserRole.User], 
    enum: Object.values(UserRole) 
  })
  roles: UserRole[]; // Support multiple roles per user

  @Prop({ type: String })
  department?: string; // For reviewers: QA, Design, Security, etc.

  @Prop({ type: Boolean, default: false })
  isReviewer: boolean; // Quick check if user is a reviewer
}

export const UserSchema = SchemaFactory.createForClass(User);
