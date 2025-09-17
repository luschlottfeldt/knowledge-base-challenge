import { UserRepository } from '../../../../src/infra/database/user.repository';
import { JsonDatabaseService } from '../../../../src/infra/database/json-database.service';
import type {
  User,
  UserRole,
} from '../../../../src/domain/entities/user.entity';

describe('UserRepository', () => {
  let repository: UserRepository;
  let mockDatabase: jest.Mocked<JsonDatabaseService>;

  const mockUser: User = {
    id: 'user-123',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'EDITOR' as UserRole,
    createdAt: new Date('2024-01-01'),
  };

  const mockUser2: User = {
    id: 'user-456',
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'ADMIN' as UserRole,
    createdAt: new Date('2024-01-02'),
  };

  beforeEach(() => {
    mockDatabase = {
      read: jest.fn(),
      write: jest.fn(),
    } as any;

    repository = new UserRepository(mockDatabase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save new user', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.save(mockUser);

      expect(mockDatabase.read).toHaveBeenCalledWith('users');
      expect(mockDatabase.write).toHaveBeenCalledWith('users', [mockUser]);
      expect(result).toBe(mockUser);
    });

    it('should update existing user', async () => {
      const existingUser = { ...mockUser, name: 'Old Name' };
      mockDatabase.read.mockResolvedValue([existingUser]);

      const result = await repository.save(mockUser);

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [mockUser]);
      expect(result).toBe(mockUser);
    });

    it('should add new user to existing collection', async () => {
      mockDatabase.read.mockResolvedValue([mockUser2]);

      const result = await repository.save(mockUser);

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [
        mockUser2,
        mockUser,
      ]);
      expect(result).toBe(mockUser);
    });

    it('should handle multiple users in collection when updating', async () => {
      const existingUser = { ...mockUser, name: 'Old Name' };
      mockDatabase.read.mockResolvedValue([mockUser2, existingUser]);

      await repository.save(mockUser);

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [
        mockUser2,
        mockUser,
      ]);
    });
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      mockDatabase.read.mockResolvedValue([mockUser, mockUser2]);

      const result = await repository.findById('user-123');

      expect(mockDatabase.read).toHaveBeenCalledWith('users');
      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      mockDatabase.read.mockResolvedValue([mockUser2]);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });

    it('should return null when collection is empty', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findById('user-123');

      expect(result).toBeNull();
    });

    it('should find user among multiple users', async () => {
      const users = [mockUser, mockUser2];
      mockDatabase.read.mockResolvedValue(users);

      const result = await repository.findById('user-456');

      expect(result).toEqual(mockUser2);
    });
  });

  describe('findByEmail', () => {
    it('should return user when found by email', async () => {
      mockDatabase.read.mockResolvedValue([mockUser, mockUser2]);

      const result = await repository.findByEmail('john@example.com');

      expect(mockDatabase.read).toHaveBeenCalledWith('users');
      expect(result).toEqual(mockUser);
    });

    it('should return null when email not found', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      const result = await repository.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });

    it('should return null when collection is empty', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findByEmail('john@example.com');

      expect(result).toBeNull();
    });

    it('should handle case-sensitive email search', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      const result = await repository.findByEmail('JOHN@EXAMPLE.COM');

      expect(result).toBeNull();
    });

    it('should find user among multiple users by email', async () => {
      const users = [mockUser, mockUser2];
      mockDatabase.read.mockResolvedValue(users);

      const result = await repository.findByEmail('jane@example.com');

      expect(result).toEqual(mockUser2);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser, mockUser2];
      mockDatabase.read.mockResolvedValue(users);

      const result = await repository.findAll();

      expect(mockDatabase.read).toHaveBeenCalledWith('users');
      expect(result).toEqual(users);
    });

    it('should return empty array when no users exist', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findAll();

      expect(result).toEqual([]);
    });

    it('should return single user when only one exists', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      const result = await repository.findAll();

      expect(result).toEqual([mockUser]);
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      mockDatabase.read.mockResolvedValue([mockUser, mockUser2]);

      const updateData = {
        name: 'John Updated',
        email: 'john.updated@example.com',
      };
      const expectedUser = { ...mockUser, ...updateData };

      const result = await repository.update('user-123', updateData);

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [
        expectedUser,
        mockUser2,
      ]);
      expect(result).toEqual(expectedUser);
    });

    it('should throw error when user not found', async () => {
      mockDatabase.read.mockResolvedValue([mockUser2]);

      const updateData = { name: 'Updated Name' };

      await expect(
        repository.update('non-existent', updateData),
      ).rejects.toThrow('User with id non-existent not found');

      expect(mockDatabase.write).not.toHaveBeenCalled();
    });

    it('should handle partial updates', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      const updateData = { name: 'Only Name Updated' };
      const expectedUser = { ...mockUser, name: 'Only Name Updated' };

      const result = await repository.update('user-123', updateData);

      expect(result).toEqual(expectedUser);
      expect(result.email).toBe(mockUser.email);
      expect(result.role).toBe(mockUser.role);
    });

    it('should preserve original properties when updating', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      const updateData = { role: 'ADMIN' as UserRole };
      const expectedUser = { ...mockUser, role: 'ADMIN' as UserRole };

      const result = await repository.update('user-123', updateData);

      expect(result.id).toBe(mockUser.id);
      expect(result.name).toBe(mockUser.name);
      expect(result.email).toBe(mockUser.email);
      expect(result.createdAt).toBe(mockUser.createdAt);
      expect(result.role).toBe('ADMIN');
    });

    it('should update correct user in collection with multiple users', async () => {
      mockDatabase.read.mockResolvedValue([mockUser, mockUser2]);

      const updateData = { name: 'Jane Updated' };
      const expectedUser2 = { ...mockUser2, name: 'Jane Updated' };

      await repository.update('user-456', updateData);

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [
        mockUser,
        expectedUser2,
      ]);
    });

    it('should handle empty update data', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      const result = await repository.update('user-123', {});

      expect(result).toEqual(mockUser);
    });
  });

  describe('delete', () => {
    it('should delete user from collection', async () => {
      mockDatabase.read.mockResolvedValue([mockUser, mockUser2]);

      await repository.delete('user-123');

      expect(mockDatabase.read).toHaveBeenCalledWith('users');
      expect(mockDatabase.write).toHaveBeenCalledWith('users', [mockUser2]);
    });

    it('should handle deletion when user does not exist', async () => {
      mockDatabase.read.mockResolvedValue([mockUser2]);

      await repository.delete('non-existent');

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [mockUser2]);
    });

    it('should result in empty collection when deleting last user', async () => {
      mockDatabase.read.mockResolvedValue([mockUser]);

      await repository.delete('user-123');

      expect(mockDatabase.write).toHaveBeenCalledWith('users', []);
    });

    it('should delete only specified user from multiple users', async () => {
      const mockUser3: User = {
        id: 'user-789',
        name: 'Bob Wilson',
        email: 'bob@example.com',
        role: 'VIEWER' as UserRole,
        createdAt: new Date('2024-01-03'),
      };

      mockDatabase.read.mockResolvedValue([mockUser, mockUser2, mockUser3]);

      await repository.delete('user-456');

      expect(mockDatabase.write).toHaveBeenCalledWith('users', [
        mockUser,
        mockUser3,
      ]);
    });

    it('should handle empty collection', async () => {
      mockDatabase.read.mockResolvedValue([]);

      await repository.delete('user-123');

      expect(mockDatabase.write).toHaveBeenCalledWith('users', []);
    });
  });
});
