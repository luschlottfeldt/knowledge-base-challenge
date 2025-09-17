import { AdminPermissionStrategy } from '../../../../../src/application/permissions/strategies/admin-permission.strategy';

describe('AdminPermissionStrategy', () => {
  let strategy: AdminPermissionStrategy;

  beforeEach(() => {
    strategy = new AdminPermissionStrategy();
  });

  it('should allow read', () => {
    expect(strategy.canRead()).toBe(true);
  });

  it('should allow write', () => {
    expect(strategy.canWrite()).toBe(true);
  });

  it('should allow delete', () => {
    expect(strategy.canDelete()).toBe(true);
  });

  it('should allow manage users', () => {
    expect(strategy.canManageUsers()).toBe(true);
  });
});
