export class JwtPayload {
  constructor(
    public sub: string,
    public email: string,
    public roles: string[],
  ) {}

  static create(sub: string, email: string, roles: string[]): object {
    const jwtPayloadClass = new JwtPayload(sub, email, roles);

    // convert class object to plain object and return it
    return { ...jwtPayloadClass };
  }
}
