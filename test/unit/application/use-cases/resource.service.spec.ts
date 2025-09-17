import { NotFoundException } from '@nestjs/common';
import { ResourceService } from '../../../../src/application/use-cases/resource.service';
import type { IResourceRepository } from '../../../../src/domain/repositories/resource.repository.interface';
import type { Resource } from '../../../../src/domain/entities/resource.entity';
import type {
  CreateResourceDto,
  UpdateResourceDto,
  ResourceResponseDto,
} from '../../../../src/application/dto/resource.dto';
import * as uuid from 'uuid';

jest.mock('uuid');

describe('ResourceService', () => {
  let service: ResourceService;
  let resourceRepository: jest.Mocked<IResourceRepository>;

  const mockResource: Resource = {
    id: 'resource-123',
    topicId: 'topic-456',
    url: 'https://example.com/resource',
    description: 'Test resource description',
    type: 'VIDEO',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const expectedResponseDto: ResourceResponseDto = {
    id: mockResource.id,
    topicId: mockResource.topicId,
    url: mockResource.url,
    description: mockResource.description,
    type: mockResource.type,
    createdAt: mockResource.createdAt,
    updatedAt: mockResource.updatedAt,
  };

  beforeEach(() => {
    resourceRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      findByTopicId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    service = new ResourceService(resourceRepository);

    (uuid.v4 as jest.Mock).mockReturnValue('resource-123');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createResourceDto: CreateResourceDto = {
      topicId: 'topic-456',
      url: 'https://example.com/resource',
      description: 'Test resource description',
      type: 'VIDEO',
    };

    it('should create resource successfully', async () => {
      resourceRepository.save.mockResolvedValue(mockResource);

      const result = await service.create(createResourceDto);

      expect(resourceRepository.save).toHaveBeenCalledWith({
        id: 'resource-123',
        topicId: 'topic-456',
        url: 'https://example.com/resource',
        description: 'Test resource description',
        type: 'VIDEO',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(result).toEqual(expectedResponseDto);
    });

    it('should generate UUID for new resource', async () => {
      resourceRepository.save.mockResolvedValue(mockResource);

      await service.create(createResourceDto);

      expect(uuid.v4).toHaveBeenCalled();
    });

    it('should set createdAt and updatedAt to current date', async () => {
      const now = new Date('2024-01-01T10:00:00Z');
      jest.useFakeTimers();
      jest.setSystemTime(now);

      resourceRepository.save.mockResolvedValue(mockResource);

      await service.create(createResourceDto);

      expect(resourceRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          createdAt: now,
          updatedAt: now,
        }),
      );

      jest.useRealTimers();
    });

    it('should handle different resource types', async () => {
      const articleDto: CreateResourceDto = {
        ...createResourceDto,
        type: 'ARTICLE',
      };
      const articleResource = { ...mockResource, type: 'ARTICLE' };

      resourceRepository.save.mockResolvedValue(articleResource);

      const result = await service.create(articleDto);

      expect(result.type).toBe('ARTICLE');
    });
  });

  describe('update', () => {
    const updateResourceDto: UpdateResourceDto = {
      url: 'https://example.com/updated',
      description: 'Updated description',
    };

    it('should update resource successfully', async () => {
      const updatedResource = {
        ...mockResource,
        url: 'https://example.com/updated',
        description: 'Updated description',
        updatedAt: new Date('2024-01-02'),
      };

      resourceRepository.update.mockResolvedValue(updatedResource);

      const result = await service.update('resource-123', updateResourceDto);

      expect(resourceRepository.update).toHaveBeenCalledWith('resource-123', {
        ...updateResourceDto,
        updatedAt: expect.any(Date),
      });
      expect(result).toEqual({
        ...expectedResponseDto,
        url: 'https://example.com/updated',
        description: 'Updated description',
        updatedAt: new Date('2024-01-02'),
      });
    });

    it('should update updatedAt field', async () => {
      const now = new Date('2024-01-02T10:00:00Z');
      jest.useFakeTimers();
      jest.setSystemTime(now);

      const updatedResource = { ...mockResource, updatedAt: now };
      resourceRepository.update.mockResolvedValue(updatedResource);

      await service.update('resource-123', updateResourceDto);

      expect(resourceRepository.update).toHaveBeenCalledWith('resource-123', {
        ...updateResourceDto,
        updatedAt: now,
      });

      jest.useRealTimers();
    });

    it('should handle partial updates', async () => {
      const partialUpdate: UpdateResourceDto = {
        description: 'Only description update',
      };
      const updatedResource = {
        ...mockResource,
        description: 'Only description update',
      };

      resourceRepository.update.mockResolvedValue(updatedResource);

      await service.update('resource-123', partialUpdate);

      expect(resourceRepository.update).toHaveBeenCalledWith('resource-123', {
        description: 'Only description update',
        updatedAt: expect.any(Date),
      });
    });
  });

  describe('findById', () => {
    it('should return resource when found', async () => {
      resourceRepository.findById.mockResolvedValue(mockResource);

      const result = await service.findById('resource-123');

      expect(resourceRepository.findById).toHaveBeenCalledWith('resource-123');
      expect(result).toBe(mockResource);
    });

    it('should throw NotFoundException when resource not found', async () => {
      resourceRepository.findById.mockResolvedValue(null);

      await expect(service.findById('non-existent')).rejects.toThrow(
        new NotFoundException('Resource with id non-existent not found'),
      );
    });
  });

  describe('findAll', () => {
    it('should return all resources mapped to response DTOs', async () => {
      const mockResources = [
        mockResource,
        {
          ...mockResource,
          id: 'resource-456',
          url: 'https://example.com/other',
        },
      ];
      const expectedResponse: ResourceResponseDto[] = mockResources.map(
        (resource) => ({
          id: resource.id,
          topicId: resource.topicId,
          url: resource.url,
          description: resource.description,
          type: resource.type,
          createdAt: resource.createdAt,
          updatedAt: resource.updatedAt,
        }),
      );

      resourceRepository.findAll.mockResolvedValue(mockResources);

      const result = await service.findAll();

      expect(resourceRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedResponse);
    });

    it('should return empty array when no resources exist', async () => {
      resourceRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findByTopicId', () => {
    it('should return resources for specific topic', async () => {
      const topicResources = [
        mockResource,
        {
          ...mockResource,
          id: 'resource-789',
          url: 'https://example.com/topic-resource',
        },
      ];

      resourceRepository.findByTopicId.mockResolvedValue(topicResources);

      const result = await service.findByTopicId('topic-456');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'topic-456',
      );
      expect(result).toHaveLength(2);
      expect(result[0].topicId).toBe('topic-456');
      expect(result[1].topicId).toBe('topic-456');
    });

    it('should return empty array when topic has no resources', async () => {
      resourceRepository.findByTopicId.mockResolvedValue([]);

      const result = await service.findByTopicId('empty-topic');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'empty-topic',
      );
      expect(result).toEqual([]);
    });

    it('should map all resources correctly', async () => {
      const multipleResources = [
        mockResource,
        { ...mockResource, id: 'resource-2', type: 'ARTICLE' },
        { ...mockResource, id: 'resource-3', type: 'BOOK' },
      ];

      resourceRepository.findByTopicId.mockResolvedValue(multipleResources);

      const result = await service.findByTopicId('topic-456');

      expect(result).toEqual(
        multipleResources.map((resource) => ({
          id: resource.id,
          topicId: resource.topicId,
          url: resource.url,
          description: resource.description,
          type: resource.type,
          createdAt: resource.createdAt,
          updatedAt: resource.updatedAt,
        })),
      );
    });
  });

  describe('delete', () => {
    it('should delete resource successfully', async () => {
      resourceRepository.findById.mockResolvedValue(mockResource);
      resourceRepository.delete.mockResolvedValue();

      await service.delete('resource-123');

      expect(resourceRepository.findById).toHaveBeenCalledWith('resource-123');
      expect(resourceRepository.delete).toHaveBeenCalledWith('resource-123');
    });

    it('should throw NotFoundException when resource does not exist', async () => {
      resourceRepository.findById.mockResolvedValue(null);

      await expect(service.delete('non-existent')).rejects.toThrow(
        new NotFoundException('Resource with id non-existent not found'),
      );

      expect(resourceRepository.delete).not.toHaveBeenCalled();
    });
  });
});
