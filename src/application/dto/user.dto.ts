import { UserRole } from '../../domain/entities/user.entity';

export type CreateUserDto = {
  name: string;
  email: string;
  role: UserRole;
};

export type UpdateUserDto = {
  name?: string;
  email?: string;
  role?: UserRole;
};

export type UserResponseDto = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};
