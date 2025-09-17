import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { ITopicRepository } from '../../../domain/repositories/topic.repository.interface';
import type { Topic } from '../../../domain/entities/topic.entity';
import type {
  CreateTopicDto,
  UpdateTopicDto,
  TopicResponseDto,
} from '../../dto/topic.dto';
import { TopicVersionFactory } from '../../factories/topic-version.factory';

@Injectable()
export class TopicCrudService {
  constructor(
    @Inject('ITopicRepository')
    private readonly topicRepository: ITopicRepository,
  ) {}

  async create(createTopicDto: CreateTopicDto): Promise<TopicResponseDto> {
    if (createTopicDto.parentTopicId) {
      await this.validateParentExists(createTopicDto.parentTopicId);
    }

    const topic = TopicVersionFactory.createNewTopic(createTopicDto);
    const savedTopic = await this.topicRepository.save(topic);
    return this.mapToResponseDto(savedTopic);
  }

  async update(
    id: string,
    updateTopicDto: UpdateTopicDto,
  ): Promise<TopicResponseDto> {
    const existingTopic = await this.findById(id);
    const updatedTopic = TopicVersionFactory.createNewVersion(
      existingTopic,
      updateTopicDto,
    );
    const savedTopic = await this.topicRepository.save(updatedTopic);
    return this.mapToResponseDto(savedTopic);
  }

  async findById(id: string): Promise<Topic> {
    const topic = await this.topicRepository.findById(id);
    if (!topic) {
      throw new NotFoundException(`Topic with id ${id} not found`);
    }
    return topic;
  }

  async findAll(): Promise<TopicResponseDto[]> {
    const topics = await this.topicRepository.findAll();
    return topics.map((topic) => this.mapToResponseDto(topic));
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.topicRepository.delete(id);
  }

  private async validateParentExists(parentId: string): Promise<void> {
    await this.findById(parentId);
  }

  private mapToResponseDto(topic: Topic): TopicResponseDto {
    return {
      id: topic.id,
      name: topic.name,
      content: topic.content,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
      version: topic.version,
      parentTopicId: topic.parentTopicId,
    };
  }
}
