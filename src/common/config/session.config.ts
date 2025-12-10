/**
 * Session Configuration for OAuth Client Key Storage
 * 
 * This middleware is required for OAuth flows to temporarily store client_key
 * during the redirect process.
 */

import * as session from 'express-session';
import { RequestHandler } from 'express';

export const sessionConfig: RequestHandler = session({
  secret: process.env.SESSION_SECRET || 'nixuite-session-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true,
    maxAge: 10 * 60 * 1000, // 10 minutes - enough for OAuth flow
  },
});
