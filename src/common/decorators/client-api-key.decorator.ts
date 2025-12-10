import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator to extract X-Client-API-Key header from request
 * Returns the API key if present, otherwise returns null
 */
export const ClientApiKey = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string | null => {
    const request = ctx.switchToHttp().getRequest();
    return request.headers['x-client-api-key'] || null;
  },
);
