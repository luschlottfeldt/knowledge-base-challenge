import { Injectable } from '@nestjs/common';
import { ITopicRepository } from '../../domain/repositories/topic.repository.interface';
import { Topic } from '../../domain/entities/topic.entity';
import { JsonDatabaseService } from './json-database.service';

@Injectable()
export class TopicRepository implements ITopicRepository {
  private readonly collection = 'topics';

  constructor(private readonly database: JsonDatabaseService) {}

  async save(topic: Topic): Promise<Topic> {
    const topics = await this.database.read<Topic>(this.collection);
    const existingIndex = topics.findIndex(
      (t) => t.id === topic.id && t.version === topic.version,
    );

    if (existingIndex >= 0) {
      topics[existingIndex] = topic;
    } else {
      topics.push(topic);
    }

    await this.database.write(this.collection, topics);
    return topic;
  }

  async findById(id: string): Promise<Topic | null> {
    const topics = await this.database.read<Topic>(this.collection);
    const topicVersions = topics.filter((t) => t.id === id);

    if (topicVersions.length === 0) return null;

    return topicVersions.reduce((latest, current) =>
      current.version > latest.version ? current : latest,
    );
  }

  async findAll(): Promise<Topic[]> {
    const topics = await this.database.read<Topic>(this.collection);

    const latestVersions = new Map<string, Topic>();

    topics.forEach((topic) => {
      const existing = latestVersions.get(topic.id);
      if (!existing || topic.version > existing.version) {
        latestVersions.set(topic.id, topic);
      }
    });

    return Array.from(latestVersions.values());
  }

  async findByParentId(parentId: string): Promise<Topic[]> {
    const allTopics = await this.findAll();
    return allTopics.filter((topic) => topic.parentTopicId === parentId);
  }

  async findByVersion(id: string, version: number): Promise<Topic | null> {
    const topics = await this.database.read<Topic>(this.collection);
    return topics.find((t) => t.id === id && t.version === version) || null;
  }

  async getAllVersions(id: string): Promise<Topic[]> {
    const topics = await this.database.read<Topic>(this.collection);
    return topics
      .filter((t) => t.id === id)
      .sort((a, b) => a.version - b.version);
  }

  async delete(id: string): Promise<void> {
    const topics = await this.database.read<Topic>(this.collection);
    const filteredTopics = topics.filter((t) => t.id !== id);
    await this.database.write(this.collection, filteredTopics);
  }
}
