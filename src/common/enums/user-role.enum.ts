// src/common/enums/user-role.enum.ts
/**
 * 👤 User roles for access control and product review system
 */
export enum UserRole {
  Admin = 'admin', // 🔑 Full system access
  Reviewer = 'reviewer', // 👨‍💼 Can review products (AI + Human reviewers)
  Designer = 'designer', // 🎨 Can create and publish products
  Moderator = 'moderator', // 🛡️ Content moderation
  User = 'user', // 👓 Standard user (end users)
  Guest = 'guest', // 👥 Read-only access
}
