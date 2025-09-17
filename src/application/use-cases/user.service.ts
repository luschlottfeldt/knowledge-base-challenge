import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { User } from '../../domain/entities/user.entity';
import type {
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
} from '../dto/user.dto';
import * as uuid from 'uuid';

@Injectable()
export class UserService {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    await this.validateEmailUnique(createUserDto.email);

    const user: User = {
      id: uuid.v4(),
      name: createUserDto.name,
      email: createUserDto.email,
      role: createUserDto.role,
      createdAt: new Date(),
    };

    const savedUser = await this.userRepository.save(user);
    return this.mapToResponseDto(savedUser);
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const existingUser = await this.findById(id);

    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      await this.validateEmailUnique(updateUserDto.email);
    }

    const updatedUser = await this.userRepository.update(id, updateUserDto);
    return this.mapToResponseDto(updatedUser);
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    return user;
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => this.mapToResponseDto(user));
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.userRepository.delete(id);
  }

  private async validateEmailUnique(email: string): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException(`User with email ${email} already exists`);
    }
  }

  private mapToResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
