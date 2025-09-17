import { Resource } from '../entities/resource.entity';

export interface IResourceRepository {
  save(resource: Resource): Promise<Resource>;
  findById(id: string): Promise<Resource | null>;
  findAll(): Promise<Resource[]>;
  findByTopicId(topicId: string): Promise<Resource[]>;
  update(id: string, resource: Partial<Resource>): Promise<Resource>;
  delete(id: string): Promise<void>;
}
