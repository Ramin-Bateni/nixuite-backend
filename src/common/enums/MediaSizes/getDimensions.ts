import { MediaSizeName, SizeDimensions } from './predefined-size.enum';

export function getDimensions(size: MediaSizeName): SizeDimensions {
  switch (size) {
    // thumbnail sizes
    case MediaSizeName.ThumbnailXS:
      return { width: 100, height: 75 };
    case MediaSizeName.ThumbnailSM:
      return { width: 200, height: 150 };
    case MediaSizeName.ThumbnailMD:
      return { width: 300, height: 225 };
    case MediaSizeName.ThumbnailLG:
      return { width: 400, height: 300 };

    // cover sizes
    case MediaSizeName.CoverSM:
      return { width: 640, height: 360 };
    case MediaSizeName.CoverMD:
      return { width: 1280, height: 720 };
    case MediaSizeName.CoverLG:
      return { width: 1920, height: 1080 };

    // icon sizes
    case MediaSizeName.IconXXS:
      return { width: 16, height: 16 };
    case MediaSizeName.IconXS:
      return { width: 32, height: 32 };
    case MediaSizeName.IconSM:
      return { width: 64, height: 64 };
    case MediaSizeName.IconMD:
      return { width: 128, height: 128 };
    case MediaSizeName.IconLG:
      return { width: 256, height: 256 };

    // square crop sizes
    case MediaSizeName.SquareXS:
      return { width: 100, height: 100 };
    case MediaSizeName.SquareSM:
      return { width: 200, height: 200 };
    case MediaSizeName.SquareMD:
      return { width: 300, height: 300 };
    case MediaSizeName.SquareLG:
      return { width: 400, height: 400 };
    case MediaSizeName.SquareXL:
      return { width: 600, height: 600 };

    default:
      // fallback to a medium thumbnail
      return { width: 300, height: 225 };
  }
}
