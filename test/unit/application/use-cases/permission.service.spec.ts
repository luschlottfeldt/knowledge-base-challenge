import { PermissionService } from '../../../../src/application/use-cases/permission.service';
import { UserRole } from '../../../../src/domain/entities/user.entity';
import { PermissionStrategyFactory } from '../../../../src/application/permissions/factories/permission-strategy.factory';
import type { IPermissionStrategy } from '../../../../src/application/permissions/interfaces/permission-strategy.interface';

jest.mock(
  '../../../../src/application/permissions/factories/permission-strategy.factory',
);

describe('PermissionService', () => {
  let service: PermissionService;
  let mockStrategy: jest.Mocked<IPermissionStrategy>;

  beforeEach(() => {
    mockStrategy = {
      canRead: jest.fn(),
      canWrite: jest.fn(),
      canDelete: jest.fn(),
      canManageUsers: jest.fn(),
    };

    (PermissionStrategyFactory.createStrategy as jest.Mock).mockReturnValue(
      mockStrategy,
    );

    service = new PermissionService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('canRead', () => {
    it('should return true when strategy allows read for ADMIN', () => {
      mockStrategy.canRead.mockReturnValue(true);

      const result = service.canRead(UserRole.ADMIN);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.ADMIN,
      );
      expect(mockStrategy.canRead).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return true when strategy allows read for EDITOR', () => {
      mockStrategy.canRead.mockReturnValue(true);

      const result = service.canRead(UserRole.EDITOR);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.EDITOR,
      );
      expect(mockStrategy.canRead).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return true when strategy allows read for VIEWER', () => {
      mockStrategy.canRead.mockReturnValue(true);

      const result = service.canRead(UserRole.VIEWER);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.VIEWER,
      );
      expect(mockStrategy.canRead).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when strategy denies read', () => {
      mockStrategy.canRead.mockReturnValue(false);

      const result = service.canRead(UserRole.VIEWER);

      expect(result).toBe(false);
    });
  });

  describe('canWrite', () => {
    it('should return true when strategy allows write for ADMIN', () => {
      mockStrategy.canWrite.mockReturnValue(true);

      const result = service.canWrite(UserRole.ADMIN);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.ADMIN,
      );
      expect(mockStrategy.canWrite).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return true when strategy allows write for EDITOR', () => {
      mockStrategy.canWrite.mockReturnValue(true);

      const result = service.canWrite(UserRole.EDITOR);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.EDITOR,
      );
      expect(mockStrategy.canWrite).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when strategy denies write for VIEWER', () => {
      mockStrategy.canWrite.mockReturnValue(false);

      const result = service.canWrite(UserRole.VIEWER);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.VIEWER,
      );
      expect(mockStrategy.canWrite).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe('canDelete', () => {
    it('should return true when strategy allows delete for ADMIN', () => {
      mockStrategy.canDelete.mockReturnValue(true);

      const result = service.canDelete(UserRole.ADMIN);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.ADMIN,
      );
      expect(mockStrategy.canDelete).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when strategy denies delete for EDITOR', () => {
      mockStrategy.canDelete.mockReturnValue(false);

      const result = service.canDelete(UserRole.EDITOR);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.EDITOR,
      );
      expect(mockStrategy.canDelete).toHaveBeenCalled();
      expect(result).toBe(false);
    });

    it('should return false when strategy denies delete for VIEWER', () => {
      mockStrategy.canDelete.mockReturnValue(false);

      const result = service.canDelete(UserRole.VIEWER);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.VIEWER,
      );
      expect(mockStrategy.canDelete).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('should return true when strategy allows user management for ADMIN', () => {
      mockStrategy.canManageUsers.mockReturnValue(true);

      const result = service.canManageUsers(UserRole.ADMIN);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.ADMIN,
      );
      expect(mockStrategy.canManageUsers).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when strategy denies user management for EDITOR', () => {
      mockStrategy.canManageUsers.mockReturnValue(false);

      const result = service.canManageUsers(UserRole.EDITOR);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.EDITOR,
      );
      expect(mockStrategy.canManageUsers).toHaveBeenCalled();
      expect(result).toBe(false);
    });

    it('should return false when strategy denies user management for VIEWER', () => {
      mockStrategy.canManageUsers.mockReturnValue(false);

      const result = service.canManageUsers(UserRole.VIEWER);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.VIEWER,
      );
      expect(mockStrategy.canManageUsers).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe('strategy creation', () => {
    it('should create strategy for each permission check', () => {
      service.canRead(UserRole.ADMIN);
      service.canWrite(UserRole.ADMIN);
      service.canDelete(UserRole.ADMIN);
      service.canManageUsers(UserRole.ADMIN);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledTimes(4);
      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        UserRole.ADMIN,
      );
    });

    it('should handle different roles in sequence', () => {
      service.canRead(UserRole.ADMIN);
      service.canRead(UserRole.EDITOR);
      service.canRead(UserRole.VIEWER);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledTimes(3);
      expect(PermissionStrategyFactory.createStrategy).toHaveBeenNthCalledWith(
        1,
        UserRole.ADMIN,
      );
      expect(PermissionStrategyFactory.createStrategy).toHaveBeenNthCalledWith(
        2,
        UserRole.EDITOR,
      );
      expect(PermissionStrategyFactory.createStrategy).toHaveBeenNthCalledWith(
        3,
        UserRole.VIEWER,
      );
    });

    it('should use factory for unknown roles', () => {
      const unknownRole = 'UNKNOWN' as UserRole;

      service.canRead(unknownRole);

      expect(PermissionStrategyFactory.createStrategy).toHaveBeenCalledWith(
        unknownRole,
      );
    });
  });

  describe('integration with strategy pattern', () => {
    it('should properly delegate all permission checks', () => {
      mockStrategy.canRead.mockReturnValue(true);
      mockStrategy.canWrite.mockReturnValue(false);
      mockStrategy.canDelete.mockReturnValue(true);
      mockStrategy.canManageUsers.mockReturnValue(false);

      const readResult = service.canRead(UserRole.EDITOR);
      const writeResult = service.canWrite(UserRole.EDITOR);
      const deleteResult = service.canDelete(UserRole.EDITOR);
      const manageResult = service.canManageUsers(UserRole.EDITOR);

      expect(readResult).toBe(true);
      expect(writeResult).toBe(false);
      expect(deleteResult).toBe(true);
      expect(manageResult).toBe(false);

      expect(mockStrategy.canRead).toHaveBeenCalledTimes(1);
      expect(mockStrategy.canWrite).toHaveBeenCalledTimes(1);
      expect(mockStrategy.canDelete).toHaveBeenCalledTimes(1);
      expect(mockStrategy.canManageUsers).toHaveBeenCalledTimes(1);
    });
  });
});
