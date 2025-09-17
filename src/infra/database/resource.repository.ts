import { Injectable } from '@nestjs/common';
import { IResourceRepository } from '../../domain/repositories/resource.repository.interface';
import { Resource } from '../../domain/entities/resource.entity';
import { JsonDatabaseService } from './json-database.service';

@Injectable()
export class ResourceRepository implements IResourceRepository {
  private readonly collection = 'resources';

  constructor(private readonly database: JsonDatabaseService) {}

  async save(resource: Resource): Promise<Resource> {
    const resources = await this.database.read<Resource>(this.collection);
    const existingIndex = resources.findIndex((r) => r.id === resource.id);

    if (existingIndex >= 0) {
      resources[existingIndex] = resource;
    } else {
      resources.push(resource);
    }

    await this.database.write(this.collection, resources);
    return resource;
  }

  async findById(id: string): Promise<Resource | null> {
    const resources = await this.database.read<Resource>(this.collection);
    return resources.find((r) => r.id === id) || null;
  }

  async findAll(): Promise<Resource[]> {
    return this.database.read<Resource>(this.collection);
  }

  async findByTopicId(topicId: string): Promise<Resource[]> {
    const resources = await this.database.read<Resource>(this.collection);
    return resources.filter((r) => r.topicId === topicId);
  }

  async update(id: string, resourceData: Partial<Resource>): Promise<Resource> {
    const resources = await this.database.read<Resource>(this.collection);
    const index = resources.findIndex((r) => r.id === id);

    if (index === -1) {
      throw new Error(`Resource with id ${id} not found`);
    }

    const updatedResource = {
      ...resources[index],
      ...resourceData,
      updatedAt: new Date(),
    };

    resources[index] = updatedResource;
    await this.database.write(this.collection, resources);

    return updatedResource;
  }

  async delete(id: string): Promise<void> {
    const resources = await this.database.read<Resource>(this.collection);
    const filteredResources = resources.filter((r) => r.id !== id);
    await this.database.write(this.collection, filteredResources);
  }
}
