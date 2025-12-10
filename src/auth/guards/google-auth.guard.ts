import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const clientKey = request.query.client_key;
    
    console.log('📥 Google Auth Guard - Client Key from query:', clientKey);
    
    // Pass client_key via state parameter
    if (clientKey) {
      return {
        state: JSON.stringify({ client_key: clientKey }),
      };
    }
    
    return {};
  }
}
