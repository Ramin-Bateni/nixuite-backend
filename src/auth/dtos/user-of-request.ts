export class UserOfRequest {
  constructor(email: string, firstName: string, lastName: string, roles: string[], avatar?: string) {
    this.email = email;
    this.firstName = firstName;
    this.lastName = lastName;
    this.roles = roles;
    this.avatar = avatar;
  }

  username: string;
  firstName: string;
  lastName: string;
  email: string;
  roles: string[];
  avatar?: string;

  static create(
    email: string,
    firstName: string,
    lastName: string,
    roles: string[],
    avatar?: string,
  ): UserOfRequest {
    return new UserOfRequest(email, firstName, lastName, roles, avatar);
  }

  get fullName(): string {
    let fullName = `${this.firstName ?? ''} ${this.lastName ?? ''}`.trim();

    if (fullName === '') {
      fullName = (this.email ?? '').trim();
    }

    return fullName;
  }
}
