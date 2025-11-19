// src/common/enums/media-type.enum.ts

/**
 * 🖼️ Supported media types for AppMedia
 */
export enum AppMediaType {
  PHOTO = 'photo', // 🖼️ Static images
  VIDEO = 'video', // 🎥 Video previews
  AUDIO = 'audio', // 📦 Other media formats
}

/**
 * 🖼️ Useable media sources for AppMedia
 */
export enum AppMediaSource {
  AUTO = 'auto', // Automatic source selection
  FILE = 'file', // Local file upload
  URL = 'url', // External URL
}
