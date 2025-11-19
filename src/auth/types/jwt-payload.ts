export class JwtPayload {
  constructor(
    public sub: string,
    public email: string,
    public role: string,
  ) {}

  static create(sub: string, email: string, role: string): object {
    const jwtPayloadClass = new JwtPayload(sub, email, role);

    // convert class object to plain object and return it
    return { ...jwtPayloadClass };
  }
}
