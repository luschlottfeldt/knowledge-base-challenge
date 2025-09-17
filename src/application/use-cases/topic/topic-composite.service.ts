import { Injectable, Inject } from '@nestjs/common';
import type { ITopicRepository } from '../../../domain/repositories/topic.repository.interface';
import { TopicCompositeFactory } from '../../factories/topic-composite.factory';
import type { TopicComponent } from '../../../domain/composite';
import { TopicCrudService } from './topic-crud.service';
import { TopicResourceCountService } from './topic-resource-count.service';

@Injectable()
export class TopicCompositeService {
  constructor(
    @Inject('ITopicRepository')
    private readonly topicRepository: ITopicRepository,
    private readonly topicCrudService: TopicCrudService,
    private readonly topicResourceCountService: TopicResourceCountService,
  ) {}

  async getTopicComposite(id: string): Promise<TopicComponent> {
    const topic = await this.topicCrudService.findById(id);
    const children = await this.topicRepository.findByParentId(id);
    const resourceCount =
      await this.topicResourceCountService.getResourceCountForTopic(id);

    const hasChildren = children.length > 0;
    const component = TopicCompositeFactory.createComponent(
      topic,
      hasChildren,
      resourceCount,
    );

    if (hasChildren) {
      for (const child of children) {
        const childComponent = await this.getTopicComposite(child.id);
        component.add(childComponent);
      }
    }

    return component;
  }

  async displayTopicHierarchy(id: string): Promise<string> {
    const composite = await this.getTopicComposite(id);
    return composite.display();
  }

  async getTotalResourcesInHierarchy(id: string): Promise<number> {
    const composite = await this.getTopicComposite(id);
    return composite.getTotalResourceCount();
  }

  async findTopicInHierarchy(
    rootId: string,
    searchId: string,
  ): Promise<TopicComponent | null> {
    const composite = await this.getTopicComposite(rootId);
    return composite.findChild(searchId);
  }
}
