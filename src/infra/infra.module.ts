import { Module } from '@nestjs/common';
import { ResourceController, UserController } from './controllers';
import {
  TopicCrudController,
  TopicVersionController,
  TopicTreeController,
  TopicPathController,
  TopicHierarchyController,
} from './controllers/topic';
import { ApplicationModule } from '../application/application.module';

@Module({
  imports: [ApplicationModule],
  controllers: [
    TopicCrudController,
    TopicVersionController,
    TopicTreeController,
    TopicPathController,
    TopicHierarchyController,
    ResourceController,
    UserController,
  ],
})
export class InfraModule {}
