import { Injectable } from '@nestjs/common';
import type {
  CreateTopicDto,
  UpdateTopicDto,
  TopicResponseDto,
  TopicTreeDto,
} from '../../dto/topic.dto';
import type { Topic } from '../../../domain/entities/topic.entity';
import type { TopicComponent } from '../../../domain/composite';
import { TopicCrudService } from './topic-crud.service';
import { TopicVersionService } from './topic-version.service';
import { TopicHierarchyService } from './topic-hierarchy.service';
import { TopicCompositeService } from './topic-composite.service';

@Injectable()
export class TopicFacadeService {
  constructor(
    private readonly topicCrudService: TopicCrudService,
    private readonly topicVersionService: TopicVersionService,
    private readonly topicHierarchyService: TopicHierarchyService,
    private readonly topicCompositeService: TopicCompositeService,
  ) {}

  async create(createTopicDto: CreateTopicDto): Promise<TopicResponseDto> {
    return this.topicCrudService.create(createTopicDto);
  }

  async update(
    id: string,
    updateTopicDto: UpdateTopicDto,
  ): Promise<TopicResponseDto> {
    return this.topicCrudService.update(id, updateTopicDto);
  }

  async findById(id: string): Promise<Topic> {
    return this.topicCrudService.findById(id);
  }

  async findAll(): Promise<TopicResponseDto[]> {
    return this.topicCrudService.findAll();
  }

  async delete(id: string): Promise<void> {
    return this.topicCrudService.delete(id);
  }

  async findByVersion(id: string, version: number): Promise<TopicResponseDto> {
    return this.topicVersionService.findByVersion(id, version);
  }

  async getAllVersions(id: string): Promise<TopicResponseDto[]> {
    return this.topicVersionService.getAllVersions(id);
  }

  async getTopicTree(id: string): Promise<TopicTreeDto> {
    return this.topicHierarchyService.getTopicTree(id);
  }

  async findShortestPath(fromId: string, toId: string): Promise<string[]> {
    return this.topicHierarchyService.findShortestPath(fromId, toId);
  }

  async getTopicComposite(id: string): Promise<TopicComponent> {
    return this.topicCompositeService.getTopicComposite(id);
  }

  async displayTopicHierarchy(id: string): Promise<string> {
    return this.topicCompositeService.displayTopicHierarchy(id);
  }

  async getTotalResourcesInHierarchy(id: string): Promise<number> {
    return this.topicCompositeService.getTotalResourcesInHierarchy(id);
  }

  async findTopicInHierarchy(
    rootId: string,
    searchId: string,
  ): Promise<TopicComponent | null> {
    return this.topicCompositeService.findTopicInHierarchy(rootId, searchId);
  }
}
