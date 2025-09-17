import { ResourceRepository } from '../../../../src/infra/database/resource.repository';
import { JsonDatabaseService } from '../../../../src/infra/database/json-database.service';
import type { Resource } from '../../../../src/domain/entities/resource.entity';

describe('ResourceRepository', () => {
  let repository: ResourceRepository;
  let mockDatabase: jest.Mocked<JsonDatabaseService>;

  const mockResource: Resource = {
    id: 'resource-123',
    topicId: 'topic-456',
    url: 'https://example.com/resource1',
    description: 'Test resource 1',
    type: 'VIDEO',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockResource2: Resource = {
    id: 'resource-789',
    topicId: 'topic-456',
    url: 'https://example.com/resource2',
    description: 'Test resource 2',
    type: 'ARTICLE',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  };

  beforeEach(() => {
    mockDatabase = {
      read: jest.fn(),
      write: jest.fn(),
    } as any;

    repository = new ResourceRepository(mockDatabase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save new resource', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.save(mockResource);

      expect(mockDatabase.read).toHaveBeenCalledWith('resources');
      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource,
      ]);
      expect(result).toBe(mockResource);
    });

    it('should update existing resource', async () => {
      const existingResource = {
        ...mockResource,
        description: 'Old description',
      };
      mockDatabase.read.mockResolvedValue([existingResource]);

      const result = await repository.save(mockResource);

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource,
      ]);
      expect(result).toBe(mockResource);
    });

    it('should add new resource to existing collection', async () => {
      mockDatabase.read.mockResolvedValue([mockResource2]);

      const result = await repository.save(mockResource);

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource2,
        mockResource,
      ]);
      expect(result).toBe(mockResource);
    });

    it('should handle multiple resources in collection when updating', async () => {
      const existingResource = {
        ...mockResource,
        description: 'Old description',
      };
      mockDatabase.read.mockResolvedValue([mockResource2, existingResource]);

      await repository.save(mockResource);

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource2,
        mockResource,
      ]);
    });
  });

  describe('findById', () => {
    it('should return resource when found', async () => {
      mockDatabase.read.mockResolvedValue([mockResource, mockResource2]);

      const result = await repository.findById('resource-123');

      expect(mockDatabase.read).toHaveBeenCalledWith('resources');
      expect(result).toEqual(mockResource);
    });

    it('should return null when resource not found', async () => {
      mockDatabase.read.mockResolvedValue([mockResource2]);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });

    it('should return null when collection is empty', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findById('resource-123');

      expect(result).toBeNull();
    });

    it('should find resource among multiple resources', async () => {
      const resources = [mockResource, mockResource2];
      mockDatabase.read.mockResolvedValue(resources);

      const result = await repository.findById('resource-789');

      expect(result).toEqual(mockResource2);
    });
  });

  describe('findAll', () => {
    it('should return all resources', async () => {
      const resources = [mockResource, mockResource2];
      mockDatabase.read.mockResolvedValue(resources);

      const result = await repository.findAll();

      expect(mockDatabase.read).toHaveBeenCalledWith('resources');
      expect(result).toEqual(resources);
    });

    it('should return empty array when no resources exist', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findAll();

      expect(result).toEqual([]);
    });

    it('should return single resource when only one exists', async () => {
      mockDatabase.read.mockResolvedValue([mockResource]);

      const result = await repository.findAll();

      expect(result).toEqual([mockResource]);
    });
  });

  describe('findByTopicId', () => {
    it('should return resources for specific topic', async () => {
      const resource3: Resource = {
        id: 'resource-999',
        topicId: 'topic-999',
        url: 'https://example.com/other',
        description: 'Other topic resource',
        type: 'BOOK',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      mockDatabase.read.mockResolvedValue([
        mockResource,
        mockResource2,
        resource3,
      ]);

      const result = await repository.findByTopicId('topic-456');

      expect(mockDatabase.read).toHaveBeenCalledWith('resources');
      expect(result).toHaveLength(2);
      expect(result).toContainEqual(mockResource);
      expect(result).toContainEqual(mockResource2);
      expect(result).not.toContainEqual(resource3);
    });

    it('should return empty array when no resources for topic', async () => {
      mockDatabase.read.mockResolvedValue([mockResource]);

      const result = await repository.findByTopicId('non-existent-topic');

      expect(result).toEqual([]);
    });

    it('should return empty array when collection is empty', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findByTopicId('topic-456');

      expect(result).toEqual([]);
    });

    it('should handle single resource for topic', async () => {
      mockDatabase.read.mockResolvedValue([mockResource]);

      const result = await repository.findByTopicId('topic-456');

      expect(result).toEqual([mockResource]);
    });

    it('should filter correctly when multiple topics exist', async () => {
      const topicAResource1: Resource = {
        id: 'res-a1',
        topicId: 'topic-a',
        url: 'https://example.com/a1',
        description: 'Topic A resource 1',
        type: 'VIDEO',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      const topicAResource2: Resource = {
        id: 'res-a2',
        topicId: 'topic-a',
        url: 'https://example.com/a2',
        description: 'Topic A resource 2',
        type: 'ARTICLE',
        createdAt: new Date('2024-01-02'),
        updatedAt: new Date('2024-01-02'),
      };

      const topicBResource: Resource = {
        id: 'res-b1',
        topicId: 'topic-b',
        url: 'https://example.com/b1',
        description: 'Topic B resource 1',
        type: 'BOOK',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      mockDatabase.read.mockResolvedValue([
        topicAResource1,
        topicBResource,
        topicAResource2,
      ]);

      const result = await repository.findByTopicId('topic-a');

      expect(result).toHaveLength(2);
      expect(result).toContainEqual(topicAResource1);
      expect(result).toContainEqual(topicAResource2);
      expect(result).not.toContainEqual(topicBResource);
    });
  });

  describe('update', () => {
    it('should update resource successfully', async () => {
      mockDatabase.read.mockResolvedValue([mockResource, mockResource2]);

      const updateData = {
        description: 'Updated description',
        url: 'https://example.com/updated',
      };

      const result = await repository.update('resource-123', updateData);

      expect(result.description).toBe('Updated description');
      expect(result.url).toBe('https://example.com/updated');
      expect(result.id).toBe(mockResource.id);
      expect(result.topicId).toBe(mockResource.topicId);
      expect(result.type).toBe(mockResource.type);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt).not.toEqual(mockResource.updatedAt);
    });

    it('should throw error when resource not found', async () => {
      mockDatabase.read.mockResolvedValue([mockResource2]);

      const updateData = { description: 'Updated description' };

      await expect(
        repository.update('non-existent', updateData),
      ).rejects.toThrow('Resource with id non-existent not found');

      expect(mockDatabase.write).not.toHaveBeenCalled();
    });

    it('should handle partial updates', async () => {
      mockDatabase.read.mockResolvedValue([mockResource]);

      const updateData = { description: 'Only description updated' };

      const result = await repository.update('resource-123', updateData);

      expect(result.description).toBe('Only description updated');
      expect(result.url).toBe(mockResource.url);
      expect(result.type).toBe(mockResource.type);
      expect(result.topicId).toBe(mockResource.topicId);
    });

    it('should always update updatedAt field', async () => {
      const now = new Date('2024-02-01T10:00:00Z');
      jest.useFakeTimers();
      jest.setSystemTime(now);

      mockDatabase.read.mockResolvedValue([mockResource]);

      const result = await repository.update('resource-123', {});

      expect(result.updatedAt).toEqual(now);
      expect(result.updatedAt).not.toEqual(mockResource.updatedAt);

      jest.useRealTimers();
    });

    it('should update correct resource in collection with multiple resources', async () => {
      mockDatabase.read.mockResolvedValue([mockResource, mockResource2]);

      const updateData = { description: 'Resource 2 updated' };

      await repository.update('resource-789', updateData);

      const writeCall = mockDatabase.write.mock.calls[0];
      const updatedCollection = writeCall[1] as Resource[];

      expect(updatedCollection[0]).toEqual(mockResource);
      expect(updatedCollection[1].description).toBe('Resource 2 updated');
      expect(updatedCollection[1].id).toBe('resource-789');
    });

    it('should preserve original properties when updating', async () => {
      mockDatabase.read.mockResolvedValue([mockResource]);

      const updateData = { type: 'ARTICLE' as const };

      const result = await repository.update('resource-123', updateData);

      expect(result.id).toBe(mockResource.id);
      expect(result.topicId).toBe(mockResource.topicId);
      expect(result.url).toBe(mockResource.url);
      expect(result.description).toBe(mockResource.description);
      expect(result.createdAt).toBe(mockResource.createdAt);
      expect(result.type).toBe('ARTICLE');
    });
  });

  describe('delete', () => {
    it('should delete resource from collection', async () => {
      mockDatabase.read.mockResolvedValue([mockResource, mockResource2]);

      await repository.delete('resource-123');

      expect(mockDatabase.read).toHaveBeenCalledWith('resources');
      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource2,
      ]);
    });

    it('should handle deletion when resource does not exist', async () => {
      mockDatabase.read.mockResolvedValue([mockResource2]);

      await repository.delete('non-existent');

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource2,
      ]);
    });

    it('should result in empty collection when deleting last resource', async () => {
      mockDatabase.read.mockResolvedValue([mockResource]);

      await repository.delete('resource-123');

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', []);
    });

    it('should delete only specified resource from multiple resources', async () => {
      const mockResource3: Resource = {
        id: 'resource-999',
        topicId: 'topic-999',
        url: 'https://example.com/resource3',
        description: 'Test resource 3',
        type: 'BOOK',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      mockDatabase.read.mockResolvedValue([
        mockResource,
        mockResource2,
        mockResource3,
      ]);

      await repository.delete('resource-789');

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', [
        mockResource,
        mockResource3,
      ]);
    });

    it('should handle empty collection', async () => {
      mockDatabase.read.mockResolvedValue([]);

      await repository.delete('resource-123');

      expect(mockDatabase.write).toHaveBeenCalledWith('resources', []);
    });
  });
});
