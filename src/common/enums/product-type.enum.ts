// src/common/enums/product-type.enum.ts
/**
 * 📦 Product types in Nixuite ecosystem
 */
export enum ProductType {
  NixApp = 'nixapp', // 🚀 Executable application
  NixTheme = 'nixtheme', // 🎨 Live desktop experience
  NixAsset = 'nixasset', // 📦 Design asset pack
}

/**
 * 📊 Product categories
 */
export enum ProductCategory {
  RuntimePlugin = 'runtime-plugin', // Executable (NixApp, NixTheme)
  DesignAsset = 'design-asset', // Passive (NixAsset)
}

/**
 * 🔄 Product status in review workflow
 */
export enum ProductStatus {
  Draft = 'draft', // 📝 Being created
  Submitted = 'submitted', // 📤 Submitted for review
  Validating = 'validating', // ⏳ Backend validation
  AiScanning = 'ai_scanning', // 🤖 AI security scan
  PendingReview = 'pending_review', // 👥 Waiting for human review
  Approved = 'approved', // ✅ Approved, ready to publish
  Published = 'published', // 🚀 Live in store
  Deprecated = 'deprecated', // ⚠️ Old version, replaced
  Archived = 'archived', // 📦 Removed from store
  RejectedValidation = 'rejected_validation', // ❌ File corrupted
  RejectedSecurity = 'rejected_security', // ❌ AI found security issues
  RejectedReview = 'rejected_review', // ❌ Human review failed
}



