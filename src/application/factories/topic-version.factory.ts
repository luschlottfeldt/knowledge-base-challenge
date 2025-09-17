import type { Topic } from '../../domain/entities/topic.entity';
import type { CreateTopicDto, UpdateTopicDto } from '../dto/topic.dto';
import * as uuid from 'uuid';

export class TopicVersionFactory {
  static createNewTopic(createTopicDto: CreateTopicDto): Topic {
    return {
      id: uuid.v4(),
      name: createTopicDto.name,
      content: createTopicDto.content,
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      parentTopicId: createTopicDto.parentTopicId,
    };
  }

  static createNewVersion(
    existingTopic: Topic,
    updateTopicDto: UpdateTopicDto,
  ): Topic {
    return {
      ...existingTopic,
      name: updateTopicDto.name ?? existingTopic.name,
      content: updateTopicDto.content ?? existingTopic.content,
      updatedAt: new Date(),
      version: existingTopic.version + 1,
    };
  }

  static createVersionFromTemplate(
    templateTopic: Topic,
    version: number,
  ): Topic {
    return {
      ...templateTopic,
      version,
      updatedAt: new Date(),
    };
  }
}
