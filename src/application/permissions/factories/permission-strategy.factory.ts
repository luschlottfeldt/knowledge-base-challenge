import { UserRole } from '../../../domain/entities/user.entity';
import type { IPermissionStrategy } from '../interfaces/permission-strategy.interface';
import { AdminPermissionStrategy } from '../strategies/admin-permission.strategy';
import { EditorPermissionStrategy } from '../strategies/editor-permission.strategy';
import { ViewerPermissionStrategy } from '../strategies/viewer-permission.strategy';

export class PermissionStrategyFactory {
  static createStrategy(role: UserRole): IPermissionStrategy {
    switch (role) {
      case UserRole.ADMIN:
        return new AdminPermissionStrategy();
      case UserRole.EDITOR:
        return new EditorPermissionStrategy();
      case UserRole.VIEWER:
        return new ViewerPermissionStrategy();
      default:
        return new ViewerPermissionStrategy();
    }
  }
}
