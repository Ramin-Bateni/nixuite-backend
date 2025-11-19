import { v4 as uuid } from 'uuid';

export const randomString = (length: number): string => {
  // fullUuid: '550e8400-e29b-41d4-a716-446655440000'
  // stripped: '550e8400e29b41d4a716446655440000'
  const stripped = uuid().replace(/-/g, '');
  const keepLength = length;
  const shortId = stripped.substring(0, keepLength);

  return shortId;
};
