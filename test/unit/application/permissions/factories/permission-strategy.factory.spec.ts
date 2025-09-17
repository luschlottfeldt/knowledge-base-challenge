import { PermissionStrategyFactory } from '../../../../../src/application/permissions/factories/permission-strategy.factory';
import { UserRole } from '../../../../../src/domain/entities/user.entity';
import { AdminPermissionStrategy } from '../../../../../src/application/permissions/strategies/admin-permission.strategy';
import { EditorPermissionStrategy } from '../../../../../src/application/permissions/strategies/editor-permission.strategy';
import { ViewerPermissionStrategy } from '../../../../../src/application/permissions/strategies/viewer-permission.strategy';

describe('PermissionStrategyFactory', () => {
  it('should create AdminPermissionStrategy for ADMIN role', () => {
    const strategy = PermissionStrategyFactory.createStrategy(UserRole.ADMIN);
    expect(strategy).toBeInstanceOf(AdminPermissionStrategy);
  });

  it('should create EditorPermissionStrategy for EDITOR role', () => {
    const strategy = PermissionStrategyFactory.createStrategy(UserRole.EDITOR);
    expect(strategy).toBeInstanceOf(EditorPermissionStrategy);
  });

  it('should create ViewerPermissionStrategy for VIEWER role', () => {
    const strategy = PermissionStrategyFactory.createStrategy(UserRole.VIEWER);
    expect(strategy).toBeInstanceOf(ViewerPermissionStrategy);
  });

  it('should create ViewerPermissionStrategy for unknown role', () => {
    const strategy = PermissionStrategyFactory.createStrategy(
      'UNKNOWN' as UserRole,
    );
    expect(strategy).toBeInstanceOf(ViewerPermissionStrategy);
  });
});
