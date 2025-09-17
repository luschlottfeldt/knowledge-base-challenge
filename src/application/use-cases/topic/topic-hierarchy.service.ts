import { Injectable, Inject } from '@nestjs/common';
import type { ITopicRepository } from '../../../domain/repositories/topic.repository.interface';
import type { TopicTreeDto } from '../../dto/topic.dto';
import { TopicCrudService } from './topic-crud.service';

@Injectable()
export class TopicHierarchyService {
  constructor(
    @Inject('ITopicRepository')
    private readonly topicRepository: ITopicRepository,
    private readonly topicCrudService: TopicCrudService,
  ) {}

  async getTopicTree(id: string): Promise<TopicTreeDto> {
    const topic = await this.topicCrudService.findById(id);
    const children = await this.topicRepository.findByParentId(id);

    const childrenTree = await Promise.all(
      children.map((child) => this.getTopicTree(child.id)),
    );

    return {
      id: topic.id,
      name: topic.name,
      content: topic.content,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
      version: topic.version,
      parentTopicId: topic.parentTopicId,
      children: childrenTree,
    };
  }

  async findShortestPath(fromId: string, toId: string): Promise<string[]> {
    await this.topicCrudService.findById(fromId);
    await this.topicCrudService.findById(toId);

    if (fromId === toId) {
      return [fromId];
    }

    const visited = new Set<string>();
    const queue: { id: string; path: string[] }[] = [
      { id: fromId, path: [fromId] },
    ];

    while (queue.length > 0) {
      const { id: currentId, path } = queue.shift()!;

      if (visited.has(currentId)) {
        continue;
      }

      visited.add(currentId);

      const currentTopic = await this.topicRepository.findById(currentId);
      if (!currentTopic) continue;

      const neighbors: string[] = [];

      if (currentTopic.parentTopicId) {
        neighbors.push(currentTopic.parentTopicId);
      }

      const children = await this.topicRepository.findByParentId(currentId);
      neighbors.push(...children.map((child) => child.id));

      for (const neighborId of neighbors) {
        if (neighborId === toId) {
          return [...path, neighborId];
        }

        if (!visited.has(neighborId)) {
          queue.push({ id: neighborId, path: [...path, neighborId] });
        }
      }
    }

    return [];
  }
}
