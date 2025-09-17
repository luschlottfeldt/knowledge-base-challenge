import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IResourceRepository } from '../../domain/repositories/resource.repository.interface';
import type { Resource } from '../../domain/entities/resource.entity';
import type {
  CreateResourceDto,
  UpdateResourceDto,
  ResourceResponseDto,
} from '../dto/resource.dto';
import * as uuid from 'uuid';

@Injectable()
export class ResourceService {
  constructor(
    @Inject('IResourceRepository')
    private readonly resourceRepository: IResourceRepository,
  ) {}

  async create(
    createResourceDto: CreateResourceDto,
  ): Promise<ResourceResponseDto> {
    const resource: Resource = {
      id: uuid.v4(),
      topicId: createResourceDto.topicId,
      url: createResourceDto.url,
      description: createResourceDto.description,
      type: createResourceDto.type,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const savedResource = await this.resourceRepository.save(resource);
    return this.mapToResponseDto(savedResource);
  }

  async update(
    id: string,
    updateResourceDto: UpdateResourceDto,
  ): Promise<ResourceResponseDto> {
    const updatedData = {
      ...updateResourceDto,
      updatedAt: new Date(),
    };

    const updatedResource = await this.resourceRepository.update(
      id,
      updatedData,
    );
    return this.mapToResponseDto(updatedResource);
  }

  async findById(id: string): Promise<Resource> {
    const resource = await this.resourceRepository.findById(id);
    if (!resource) {
      throw new NotFoundException(`Resource with id ${id} not found`);
    }
    return resource;
  }

  async findAll(): Promise<ResourceResponseDto[]> {
    const resources = await this.resourceRepository.findAll();
    return resources.map((resource) => this.mapToResponseDto(resource));
  }

  async findByTopicId(topicId: string): Promise<ResourceResponseDto[]> {
    const resources = await this.resourceRepository.findByTopicId(topicId);
    return resources.map((resource) => this.mapToResponseDto(resource));
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.resourceRepository.delete(id);
  }

  private mapToResponseDto(resource: Resource): ResourceResponseDto {
    return {
      id: resource.id,
      topicId: resource.topicId,
      url: resource.url,
      description: resource.description,
      type: resource.type,
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt,
    };
  }
}
