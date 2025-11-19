// src/common/enums/predefined-size.enum.ts

/** ابعاد یک سایز ازپیش‌تعریف‌شده */
export interface SizeDimensions {
  width: number;
  height: number;
}

/** کلیدهای سایزهای ازپیش‌تعریف‌شده */
export enum MediaSizeName {
  // thumbnail sizes
  ThumbnailXS = 'thumbnail-xs', // 100×75
  ThumbnailSM = 'thumbnail-sm', // 200×150
  ThumbnailMD = 'thumbnail-md', // 300×225
  ThumbnailLG = 'thumbnail-lg', // 400×300

  // cover sizes
  CoverSM = 'cover-sm', // 640×360
  CoverMD = 'cover-md', // 1280×720
  CoverLG = 'cover-lg', // 1920×1080

  // icon sizes for avatars and UI elements
  IconXXS = 'icon-xxs', // 16×16
  IconXS = 'icon-xs', // 32×32
  IconSM = 'icon-sm', // 64×64
  IconMD = 'icon-md', // 128×128
  IconLG = 'icon-lg', // 256×256

  // square crop sizes
  SquareXS = 'square-xs', // 100×100
  SquareSM = 'square-sm', // 200×200
  SquareMD = 'square-md', // 300×300
  SquareLG = 'square-lg', // 400×400
  SquareXL = 'square-xl', // 600×600
}
