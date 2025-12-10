/**
 * Client API Key Configuration
 * Reads client API keys from environment variables and maps them to roles
 */

import { UserRole } from '@/common/enums';

/**
 * Get client API keys from environment
 */
export function getClientKeys() {
  return {
    NIXUITE: process.env.CLIENT_KEY_NIXUITE || 'nx_desktop_2025_v1',
    STUDIO: process.env.CLIENT_KEY_STUDIO || 'nx_studio_2025_v1',
    WEB: process.env.CLIENT_KEY_WEB || 'nx_web_2025_v1',
  };
}

/**
 * Client to Role mapping
 */
const CLIENT_ROLE_MAP: Record<string, UserRole> = {
  NIXUITE: UserRole.User,
  STUDIO: UserRole.Designer,
  WEB: UserRole.Reviewer,
};

/**
 * Get user roles based on client API key
 * @param clientApiKey - The client API key from request header
 * @returns Array of roles to assign to the user, defaults to [UserRole.User] if no match
 */
export function getRolesFromClientKey(clientApiKey?: string): UserRole[] {
  if (!clientApiKey) return [UserRole.User];
  
  const keys = getClientKeys();
  
  // Find which client this key belongs to
  for (const [client, key] of Object.entries(keys)) {
    if (key === clientApiKey) {
      return [CLIENT_ROLE_MAP[client] || UserRole.User];
    }
  }
  
  return [UserRole.User];
}
