import { IJwtPayload } from '@/common/types/jwt-payload.interface';

class JwtPayload implements IJwtPayload {
  id: string;
  email: string;
  roles: string[];

  static create(id: string, email: string, roles: string[]): JwtPayload {
    const payload = new JwtPayload();
    payload.id = id;
    payload.email = email;
    payload.roles = roles;

    return payload;
  }
}
