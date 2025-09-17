import { Topic } from '../entities/topic.entity';

export interface ITopicRepository {
  save(topic: Topic): Promise<Topic>;
  findById(id: string): Promise<Topic | null>;
  findAll(): Promise<Topic[]>;
  findByParentId(parentId: string): Promise<Topic[]>;
  findByVersion(id: string, version: number): Promise<Topic | null>;
  getAllVersions(id: string): Promise<Topic[]>;
  delete(id: string): Promise<void>;
}
