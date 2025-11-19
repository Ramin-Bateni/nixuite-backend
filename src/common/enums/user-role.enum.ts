// src/common/enums/user-role.enum.ts
/**
 * 👤 User roles for access control
 */
export enum UserRole {
  Admin = 'admin', // 🔑 Full access
  Moderator = 'moderator',
  User = 'user', // 👓 Standard user
  Guest = 'guest', // 👥 Read-only or limited access
}
