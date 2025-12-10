import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID || 'mock_client_id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock_client_secret',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/auth/google/callback',
      scope: ['email', 'profile'],
      passReqToCallback: true, // Pass request to validate method
    });
  }

  async validate(
    req: any,
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, name, emails, photos } = profile;
    
    // Get clientKey from OAuth state parameter (passed back by Google)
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
    
    console.log('🔍 Google OAuth - Client Key from state:', clientKey);
    
    const user = await this.authService.validateOAuthUser({
      provider: 'google',
      providerId: id,
      email: emails[0].value,
      firstName: name.givenName,
      lastName: name.familyName,
      picture: photos[0].value,
    }, clientKey);
    done(null, user);
  }
}
