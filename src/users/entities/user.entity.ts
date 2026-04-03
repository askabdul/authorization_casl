import { Role } from '../../common/enums';

export class User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: Role;
  createdAt: Date;

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }

  toJSON() {
    const { password, ...result } = this;
    return result;
  }
}
