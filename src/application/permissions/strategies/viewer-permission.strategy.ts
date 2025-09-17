import type { IPermissionStrategy } from '../interfaces/permission-strategy.interface';

export class ViewerPermissionStrategy implements IPermissionStrategy {
  canRead(): boolean {
    return true;
  }

  canWrite(): boolean {
    return false;
  }

  canDelete(): boolean {
    return false;
  }

  canManageUsers(): boolean {
    return false;
  }
}
