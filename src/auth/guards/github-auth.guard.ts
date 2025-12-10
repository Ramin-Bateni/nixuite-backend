import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GithubAuthGuard extends AuthGuard('github') {
  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const clientKey = request.query.client_key;
    
    console.log('📥 GitHub Auth Guard - Client Key from query:', clientKey);
    
    // Pass client_key via state parameter
    if (clientKey) {
      return {
        state: JSON.stringify({ client_key: clientKey }),
      };
    }
    
    return {};
  }
}
