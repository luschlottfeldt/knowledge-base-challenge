import { Injectable, Inject } from '@nestjs/common';
import type { IResourceRepository } from '../../../domain/repositories/resource.repository.interface';

@Injectable()
export class TopicResourceCountService {
  constructor(
    @Inject('IResourceRepository')
    private readonly resourceRepository: IResourceRepository,
  ) {}

  async getResourceCountForTopic(topicId: string): Promise<number> {
    const resources = await this.resourceRepository.findByTopicId(topicId);
    return resources.length;
  }
}
