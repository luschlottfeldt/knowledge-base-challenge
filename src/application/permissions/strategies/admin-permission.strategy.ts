import type { IPermissionStrategy } from '../interfaces/permission-strategy.interface';

export class AdminPermissionStrategy implements IPermissionStrategy {
  canRead(): boolean {
    return true;
  }

  canWrite(): boolean {
    return true;
  }

  canDelete(): boolean {
    return true;
  }

  canManageUsers(): boolean {
    return true;
  }
}
