import { ViewerPermissionStrategy } from '../../../../../src/application/permissions/strategies/viewer-permission.strategy';

describe('ViewerPermissionStrategy', () => {
  let strategy: ViewerPermissionStrategy;

  beforeEach(() => {
    strategy = new ViewerPermissionStrategy();
  });

  it('should allow read', () => {
    expect(strategy.canRead()).toBe(true);
  });

  it('should not allow write', () => {
    expect(strategy.canWrite()).toBe(false);
  });

  it('should not allow delete', () => {
    expect(strategy.canDelete()).toBe(false);
  });

  it('should not allow manage users', () => {
    expect(strategy.canManageUsers()).toBe(false);
  });
});
