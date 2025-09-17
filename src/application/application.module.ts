import { Module } from '@nestjs/common';
import { ResourceService, UserService } from './use-cases';
import { PermissionService } from './use-cases/permission.service';
import {
  TopicCrudService,
  TopicVersionService,
  TopicHierarchyService,
  TopicResourceCountService,
  TopicCompositeService,
  TopicFacadeService,
} from './use-cases/topic';
import {
  JsonDatabaseService,
  TopicRepository,
  ResourceRepository,
  UserRepository,
} from '../infra/database';

@Module({
  providers: [
    JsonDatabaseService,
    {
      provide: 'ITopicRepository',
      useClass: TopicRepository,
    },
    {
      provide: 'IResourceRepository',
      useClass: ResourceRepository,
    },
    {
      provide: 'IUserRepository',
      useClass: UserRepository,
    },
    TopicCrudService,
    TopicVersionService,
    TopicHierarchyService,
    TopicResourceCountService,
    TopicCompositeService,
    TopicFacadeService,
    ResourceService,
    UserService,
    PermissionService,
  ],
  exports: [
    TopicFacadeService,
    TopicCrudService,
    TopicVersionService,
    TopicHierarchyService,
    TopicResourceCountService,
    TopicCompositeService,
    ResourceService,
    UserService,
    PermissionService,
  ],
})
export class ApplicationModule {}
