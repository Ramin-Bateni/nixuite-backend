// src/common/pipes/optional-parse-int.pipe.ts
import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class OptionalParseIntPipe
  implements PipeTransform<string, number | null>
{
  transform(value: string | undefined): number | null {
    // 1) if no query param, return null
    if (value === undefined || value == '') {
      return null;
    }
    // 2) try parsing
    const val = parseInt(value, 10);
    if (isNaN(val)) {
      throw new BadRequestException(
        `Validation failed (numeric string is expected)`,
      );
    }
    return val;
  }
}
