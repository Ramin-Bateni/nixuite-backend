import { IJwtPayload } from '@/common/types/jwt-payload.interface';

class JwtPayload implements IJwtPayload {
  id: string;
  email: string;
  role: string;

  static create(id: string, email: string, role: string): JwtPayload {
    const payload = new JwtPayload();
    payload.id = id;
    payload.email = email;
    payload.role = role;

    return payload;
  }
}
