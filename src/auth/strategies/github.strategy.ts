import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GITHUB_CLIENT_ID || 'mock_client_id',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || 'mock_client_secret',
      callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/auth/github/callback',
      scope: ['user:email'],
      passReqToCallback: true, // Pass request to validate method
    });
  }

  async validate(
    req: any,
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: Function,
  ): Promise<any> {
    const { id, displayName, emails, photos } = profile;
    // GitHub displayName might be "First Last" or just one string
    const nameParts = (displayName || 'GitHub User').split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || '';

    // Get clientKey from OAuth state parameter (passed back by GitHub)
    let clientKey: string | undefined;
    try {
      const stateParam = req.query?.state as string;
      if (stateParam) {
        const state = JSON.parse(stateParam);
        clientKey = state.client_key;
      }
    } catch {
      // State not JSON or missing
    }
    
    console.log('🔍 GitHub OAuth - Client Key from state:', clientKey);

    const user = await this.authService.validateOAuthUser({
      provider: 'github',
      providerId: id,
      email: emails && emails[0] ? emails[0].value : `github_${id}@no-email.com`, // Fallback if email is private
      firstName,
      lastName,
      picture: photos && photos[0] ? photos[0].value : undefined,
    }, clientKey);
    done(null, user);
  }
}
