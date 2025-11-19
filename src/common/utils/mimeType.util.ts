import { AppMediaType } from '../enums';

export function mapMimeTypeToAppMediaType(mimeType: string): AppMediaType {
  if (!mimeType) {
    throw new Error('mimeType is required to determine AppMediaType');
  }

  if (mimeType.startsWith('image/')) {
    return AppMediaType.PHOTO;
  }

  if (mimeType.startsWith('video/')) {
    return AppMediaType.VIDEO;
  }

  if (mimeType.startsWith('audio/')) {
    return AppMediaType.AUDIO;
  }

  throw new Error(`Unsupported mimeType: ${mimeType}`);
}
