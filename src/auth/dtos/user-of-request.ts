export class UserOfRequest {
  constructor(email: string, firstName: string, lastName: string) {
    this.email = email;
    this.firstName = firstName;
    this.lastName = lastName;
  }

  username: string;
  firstName: string;
  lastName: string;
  email: string;

  static create(
    email: string,
    firstName: string,
    lastName: string,
  ): UserOfRequest {
    return new UserOfRequest(email, firstName, lastName);
  }

  get fullName(): string {
    let fullName = `${this.firstName ?? ''} ${this.lastName ?? ''}`.trim();

    if (fullName === '') {
      fullName = (this.email ?? '').trim();
    }

    return fullName;
  }
}
