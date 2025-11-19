// src/common/enums/media-size.enum.ts
/**
 * 📐 Standard media sizes used throughout the application
 */
export enum IconSize {
  /** 🟢 16×16 for favicons */
  Favicon = '16x16',
  /** 🔹 32×32 for extra-small icons */
  XS = '32x32',
  /** 🔹 64×64 for small icons */
  SM = '64x64',
  /** 🔹 128×128 for medium icons */
  MD = '128x128',
  /** 🔹 256×256 for large icons */
  LG = '256x256',
}

export enum ThumbnailSize {
  /** 📷 100×75 for very small thumbnails */
  XS = '100x75',
  /** 📷 200×150 for small list items */
  SM = '200x150',
  /** 📷 300×225 for default list view */
  MD = '300x225',
  /** 📷 400×300 for gallery view */
  LG = '400x300',
}

export enum CoverSize {
  /** 🖼️ 640×360 for small cards */
  SM = '640x360',
  /** 🖼️ 1280×720 for main list pages */
  MD = '1280x720',
  /** 🖼️ 1920×1080 for details page or hero banners */
  LG = '1920x1080',
  /** 🖼️ 2560×1440 for full-screen hero */
  XL = '2560x1440',
}

export enum BackgroundSize {
  /** 🌇 1920×1080 for desktop wallpapers */
  Desktop = '1920x1080',
  /** 🌌 3840×2160 for 4K backgrounds */
  UHD = '3840x2160',
  /** 📱 1080×1920 for mobile portrait backgrounds */
  Mobile = '1080x1920',
}

export enum VideoPreviewSize {
  /** 🎥 640×360 for small video previews */
  SM = '640x360',
  /** 🎥 1280×720 for standard preview */
  MD = '1280x720',
  /** 🎥 1920×1080 for full HD preview */
  LG = '1920x1080',
}

/**
 * 🔲 Standard square crop sizes for various media thumbnails
 */
export enum SquareSize {
  /** ❎ 100×100 extra-small square */
  XS = '100x100',
  /** ❎ 200×200 small square */
  SM = '200x200',
  /** ❎ 300×300 medium square */
  MD = '300x300',
  /** ❎ 400×400 large square */
  LG = '400x400',
  /** ❎ 600×600 extra-large square */
  XL = '600x600',
}
