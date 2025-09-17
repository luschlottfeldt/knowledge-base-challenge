import { NotFoundException, ConflictException } from '@nestjs/common';
import { UserService } from '../../../../src/application/use-cases/user.service';
import type { IUserRepository } from '../../../../src/domain/repositories/user.repository.interface';
import type {
  User,
  UserRole,
} from '../../../../src/domain/entities/user.entity';
import type {
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
} from '../../../../src/application/dto/user.dto';
import * as uuid from 'uuid';

jest.mock('uuid');

describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<IUserRepository>;

  const mockUser: User = {
    id: 'user-123',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'EDITOR' as UserRole,
    createdAt: new Date('2024-01-01'),
  };

  const expectedResponseDto: UserResponseDto = {
    id: mockUser.id,
    name: mockUser.name,
    email: mockUser.email,
    role: mockUser.role,
    createdAt: mockUser.createdAt,
  };

  beforeEach(() => {
    userRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    service = new UserService(userRepository);

    (uuid.v4 as jest.Mock).mockReturnValue('user-123');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      name: 'John Doe',
      email: 'john@example.com',
      role: 'EDITOR' as UserRole,
    };

    it('should create user successfully', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue(mockUser);

      const result = await service.create(createUserDto);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        'john@example.com',
      );
      expect(userRepository.save).toHaveBeenCalledWith({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'EDITOR',
        createdAt: expect.any(Date),
      });
      expect(result).toEqual(expectedResponseDto);
    });

    it('should throw ConflictException when email already exists', async () => {
      userRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(service.create(createUserDto)).rejects.toThrow(
        new ConflictException(
          'User with email john@example.com already exists',
        ),
      );

      expect(userRepository.save).not.toHaveBeenCalled();
    });

    it('should generate UUID for new user', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue(mockUser);

      await service.create(createUserDto);

      expect(uuid.v4).toHaveBeenCalled();
    });

    it('should set createdAt to current date', async () => {
      const now = new Date('2024-01-01T10:00:00Z');
      jest.useFakeTimers();
      jest.setSystemTime(now);

      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue(mockUser);

      await service.create(createUserDto);

      expect(userRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          createdAt: now,
        }),
      );

      jest.useRealTimers();
    });
  });

  describe('update', () => {
    const updateUserDto: UpdateUserDto = {
      name: 'Jane Doe',
      email: 'jane@example.com',
    };

    it('should update user successfully', async () => {
      const updatedUser = {
        ...mockUser,
        name: 'Jane Doe',
        email: 'jane@example.com',
      };

      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.update.mockResolvedValue(updatedUser);

      const result = await service.update('user-123', updateUserDto);

      expect(userRepository.findById).toHaveBeenCalledWith('user-123');
      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        'jane@example.com',
      );
      expect(userRepository.update).toHaveBeenCalledWith(
        'user-123',
        updateUserDto,
      );
      expect(result).toEqual({
        ...expectedResponseDto,
        name: 'Jane Doe',
        email: 'jane@example.com',
      });
    });

    it('should throw NotFoundException when user does not exist', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(
        service.update('non-existent', updateUserDto),
      ).rejects.toThrow(
        new NotFoundException('User with id non-existent not found'),
      );

      expect(userRepository.update).not.toHaveBeenCalled();
    });

    it('should validate email uniqueness when email is changed', async () => {
      const existingUserWithEmail = {
        ...mockUser,
        id: 'other-user',
        email: 'jane@example.com',
      };

      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.findByEmail.mockResolvedValue(existingUserWithEmail);

      await expect(service.update('user-123', updateUserDto)).rejects.toThrow(
        new ConflictException(
          'User with email jane@example.com already exists',
        ),
      );

      expect(userRepository.update).not.toHaveBeenCalled();
    });

    it('should not validate email when email is not changed', async () => {
      const updateWithoutEmail: UpdateUserDto = { name: 'Jane Doe' };
      const updatedUser = { ...mockUser, name: 'Jane Doe' };

      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.update.mockResolvedValue(updatedUser);

      await service.update('user-123', updateWithoutEmail);

      expect(userRepository.findByEmail).not.toHaveBeenCalled();
    });

    it('should not validate email when same email is provided', async () => {
      const updateWithSameEmail: UpdateUserDto = {
        name: 'Jane Doe',
        email: 'john@example.com',
      };
      const updatedUser = { ...mockUser, name: 'Jane Doe' };

      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.update.mockResolvedValue(updatedUser);

      await service.update('user-123', updateWithSameEmail);

      expect(userRepository.findByEmail).not.toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      userRepository.findById.mockResolvedValue(mockUser);

      const result = await service.findById('user-123');

      expect(userRepository.findById).toHaveBeenCalledWith('user-123');
      expect(result).toBe(mockUser);
    });

    it('should throw NotFoundException when user not found', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.findById('non-existent')).rejects.toThrow(
        new NotFoundException('User with id non-existent not found'),
      );
    });
  });

  describe('findByEmail', () => {
    it('should return user when found', async () => {
      userRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await service.findByEmail('john@example.com');

      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        'john@example.com',
      );
      expect(result).toBe(mockUser);
    });

    it('should throw NotFoundException when user not found', async () => {
      userRepository.findByEmail.mockResolvedValue(null);

      await expect(service.findByEmail('notfound@example.com')).rejects.toThrow(
        new NotFoundException('User with email notfound@example.com not found'),
      );
    });
  });

  describe('findAll', () => {
    it('should return all users mapped to response DTOs', async () => {
      const mockUsers = [
        mockUser,
        {
          ...mockUser,
          id: 'user-456',
          name: 'Jane Smith',
          email: 'jane@example.com',
        },
      ];
      const expectedResponse: UserResponseDto[] = mockUsers.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      }));

      userRepository.findAll.mockResolvedValue(mockUsers);

      const result = await service.findAll();

      expect(userRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedResponse);
    });

    it('should return empty array when no users exist', async () => {
      userRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('delete', () => {
    it('should delete user successfully', async () => {
      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.delete.mockResolvedValue();

      await service.delete('user-123');

      expect(userRepository.findById).toHaveBeenCalledWith('user-123');
      expect(userRepository.delete).toHaveBeenCalledWith('user-123');
    });

    it('should throw NotFoundException when user does not exist', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.delete('non-existent')).rejects.toThrow(
        new NotFoundException('User with id non-existent not found'),
      );

      expect(userRepository.delete).not.toHaveBeenCalled();
    });
  });
});
