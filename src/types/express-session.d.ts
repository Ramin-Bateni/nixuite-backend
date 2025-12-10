/**
 * Express Session Type Extensions
 * 
 * Extends express-session types to include our custom session properties
 */

import 'express-session';

declare module 'express-session' {
  interface SessionData {
    clientKey?: string;
  }
}
