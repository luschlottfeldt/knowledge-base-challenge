import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { ITopicRepository } from '../../../domain/repositories/topic.repository.interface';
import type { TopicResponseDto } from '../../dto/topic.dto';
import type { Topic } from '../../../domain/entities/topic.entity';
import { TopicCrudService } from './topic-crud.service';

@Injectable()
export class TopicVersionService {
  constructor(
    @Inject('ITopicRepository')
    private readonly topicRepository: ITopicRepository,
    private readonly topicCrudService: TopicCrudService,
  ) {}

  async findByVersion(id: string, version: number): Promise<TopicResponseDto> {
    const topic = await this.topicRepository.findByVersion(id, version);
    if (!topic) {
      throw new NotFoundException(
        `Topic with id ${id} and version ${version} not found`,
      );
    }
    return this.mapToResponseDto(topic);
  }

  async getAllVersions(id: string): Promise<TopicResponseDto[]> {
    await this.topicCrudService.findById(id);
    const versions = await this.topicRepository.getAllVersions(id);
    return versions.map((topic) => this.mapToResponseDto(topic));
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
