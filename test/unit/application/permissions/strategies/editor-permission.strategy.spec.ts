import { EditorPermissionStrategy } from '../../../../../src/application/permissions/strategies/editor-permission.strategy';

describe('EditorPermissionStrategy', () => {
  let strategy: EditorPermissionStrategy;

  beforeEach(() => {
    strategy = new EditorPermissionStrategy();
  });

  it('should allow read', () => {
    expect(strategy.canRead()).toBe(true);
  });

  it('should allow write', () => {
    expect(strategy.canWrite()).toBe(true);
  });

  it('should not allow delete', () => {
    expect(strategy.canDelete()).toBe(false);
  });

  it('should not allow manage users', () => {
    expect(strategy.canManageUsers()).toBe(false);
  });
});
