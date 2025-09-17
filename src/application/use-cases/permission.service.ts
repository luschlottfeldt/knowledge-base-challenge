import { Injectable } from '@nestjs/common';
import { UserRole } from '../../domain/entities/user.entity';
import {
  PermissionStrategyFactory,
  type IPermissionStrategy,
} from '../permissions';

@Injectable()
export class PermissionService {
  private getStrategy(role: UserRole): IPermissionStrategy {
    return PermissionStrategyFactory.createStrategy(role);
  }

  canRead(role: UserRole): boolean {
    return this.getStrategy(role).canRead();
  }

  canWrite(role: UserRole): boolean {
    return this.getStrategy(role).canWrite();
  }

  canDelete(role: UserRole): boolean {
    return this.getStrategy(role).canDelete();
  }

  canManageUsers(role: UserRole): boolean {
    return this.getStrategy(role).canManageUsers();
  }
}
