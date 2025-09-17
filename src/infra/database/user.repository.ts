import { Injectable } from '@nestjs/common';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { User } from '../../domain/entities/user.entity';
import { JsonDatabaseService } from './json-database.service';

@Injectable()
export class UserRepository implements IUserRepository {
  private readonly collection = 'users';

  constructor(private readonly database: JsonDatabaseService) {}

  async save(user: User): Promise<User> {
    const users = await this.database.read<User>(this.collection);
    const existingIndex = users.findIndex((u) => u.id === user.id);

    if (existingIndex >= 0) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }

    await this.database.write(this.collection, users);
    return user;
  }

  async findById(id: string): Promise<User | null> {
    const users = await this.database.read<User>(this.collection);
    return users.find((u) => u.id === id) || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const users = await this.database.read<User>(this.collection);
    return users.find((u) => u.email === email) || null;
  }

  async findAll(): Promise<User[]> {
    return this.database.read<User>(this.collection);
  }

  async update(id: string, userData: Partial<User>): Promise<User> {
    const users = await this.database.read<User>(this.collection);
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }

    const updatedUser = {
      ...users[index],
      ...userData,
    };

    users[index] = updatedUser;
    await this.database.write(this.collection, users);

    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    const users = await this.database.read<User>(this.collection);
    const filteredUsers = users.filter((u) => u.id !== id);
    await this.database.write(this.collection, filteredUsers);
  }
}
