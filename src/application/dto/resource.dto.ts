import { ResourceType } from '../../domain/entities/resource.entity';

export type CreateResourceDto = {
  topicId: string;
  url: string;
  description: string;
  type: ResourceType;
};

export type UpdateResourceDto = {
  url?: string;
  description?: string;
  type?: ResourceType;
};

export type ResourceResponseDto = {
  id: string;
  topicId: string;
  url: string;
  description: string;
  type: ResourceType;
  createdAt: Date;
  updatedAt: Date;
};
