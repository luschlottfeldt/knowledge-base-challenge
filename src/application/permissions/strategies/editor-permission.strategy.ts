import type { IPermissionStrategy } from '../interfaces/permission-strategy.interface';

export class EditorPermissionStrategy implements IPermissionStrategy {
  canRead(): boolean {
    return true;
  }

  canWrite(): boolean {
    return true;
  }

  canDelete(): boolean {
    return false;
  }

  canManageUsers(): boolean {
    return false;
  }
}
