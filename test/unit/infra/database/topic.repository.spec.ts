import { TopicRepository } from '../../../../src/infra/database/topic.repository';
import { JsonDatabaseService } from '../../../../src/infra/database/json-database.service';
import type { Topic } from '../../../../src/domain/entities/topic.entity';

describe('TopicRepository', () => {
  let repository: TopicRepository;
  let mockDatabase: jest.Mocked<JsonDatabaseService>;

  const mockTopic: Topic = {
    id: 'topic-123',
    name: 'Test Topic',
    content: 'Test content',
    version: 1,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockTopicV2: Topic = {
    ...mockTopic,
    version: 2,
    content: 'Updated content',
    updatedAt: new Date('2024-01-02'),
  };

  beforeEach(() => {
    mockDatabase = {
      read: jest.fn(),
      write: jest.fn(),
    } as any;

    repository = new TopicRepository(mockDatabase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save new topic', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.save(mockTopic);

      expect(mockDatabase.read).toHaveBeenCalledWith('topics');
      expect(mockDatabase.write).toHaveBeenCalledWith('topics', [mockTopic]);
      expect(result).toBe(mockTopic);
    });

    it('should update existing topic with same id and version', async () => {
      const existingTopic = { ...mockTopic, content: 'Old content' };
      mockDatabase.read.mockResolvedValue([existingTopic]);

      const result = await repository.save(mockTopic);

      expect(mockDatabase.write).toHaveBeenCalledWith('topics', [mockTopic]);
      expect(result).toBe(mockTopic);
    });

    it('should add new version when same id but different version', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      const result = await repository.save(mockTopicV2);

      expect(mockDatabase.write).toHaveBeenCalledWith('topics', [
        mockTopic,
        mockTopicV2,
      ]);
      expect(result).toBe(mockTopicV2);
    });

    it('should handle multiple topics in collection', async () => {
      const otherTopic: Topic = {
        id: 'topic-456',
        name: 'Other Topic',
        content: 'Other content',
        version: 1,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      mockDatabase.read.mockResolvedValue([otherTopic]);

      await repository.save(mockTopic);

      expect(mockDatabase.write).toHaveBeenCalledWith('topics', [
        otherTopic,
        mockTopic,
      ]);
    });
  });

  describe('findById', () => {
    it('should return latest version of topic', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic, mockTopicV2]);

      const result = await repository.findById('topic-123');

      expect(mockDatabase.read).toHaveBeenCalledWith('topics');
      expect(result).toEqual(mockTopicV2);
    });

    it('should return null when topic not found', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });

    it('should return single version when only one exists', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      const result = await repository.findById('topic-123');

      expect(result).toEqual(mockTopic);
    });

    it('should handle topics with same id but return latest version', async () => {
      const topicV3: Topic = { ...mockTopic, version: 3, content: 'Version 3' };
      mockDatabase.read.mockResolvedValue([mockTopicV2, mockTopic, topicV3]);

      const result = await repository.findById('topic-123');

      expect(result).toEqual(topicV3);
    });
  });

  describe('findAll', () => {
    it('should return latest versions of all topics', async () => {
      const topic2: Topic = {
        id: 'topic-456',
        name: 'Topic 2',
        content: 'Content 2',
        version: 1,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      mockDatabase.read.mockResolvedValue([mockTopic, mockTopicV2, topic2]);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result).toContainEqual(mockTopicV2);
      expect(result).toContainEqual(topic2);
    });

    it('should return empty array when no topics exist', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.findAll();

      expect(result).toEqual([]);
    });

    it('should handle single topic with multiple versions', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic, mockTopicV2]);

      const result = await repository.findAll();

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockTopicV2);
    });

    it('should handle multiple topics each with multiple versions', async () => {
      const topic2V1: Topic = {
        id: 'topic-456',
        name: 'Topic 2',
        content: 'Content 2 V1',
        version: 1,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      const topic2V2: Topic = {
        ...topic2V1,
        version: 2,
        content: 'Content 2 V2',
      };

      mockDatabase.read.mockResolvedValue([
        mockTopic,
        topic2V1,
        mockTopicV2,
        topic2V2,
      ]);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result).toContainEqual(mockTopicV2);
      expect(result).toContainEqual(topic2V2);
    });
  });

  describe('findByParentId', () => {
    it('should return topics with specified parent id', async () => {
      const childTopic1: Topic = {
        id: 'child-1',
        name: 'Child 1',
        content: 'Child content 1',
        version: 1,
        parentTopicId: 'parent-123',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      const childTopic2: Topic = {
        id: 'child-2',
        name: 'Child 2',
        content: 'Child content 2',
        version: 1,
        parentTopicId: 'parent-123',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      const otherTopic: Topic = {
        id: 'other-1',
        name: 'Other',
        content: 'Other content',
        version: 1,
        parentTopicId: 'other-parent',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      mockDatabase.read.mockResolvedValue([
        childTopic1,
        childTopic2,
        otherTopic,
        mockTopic,
      ]);

      const result = await repository.findByParentId('parent-123');

      expect(result).toHaveLength(2);
      expect(result).toContainEqual(childTopic1);
      expect(result).toContainEqual(childTopic2);
    });

    it('should return empty array when no children exist', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      const result = await repository.findByParentId('non-existent-parent');

      expect(result).toEqual([]);
    });

    it('should return only latest versions of child topics', async () => {
      const childV1: Topic = {
        id: 'child-1',
        name: 'Child 1',
        content: 'Child content V1',
        version: 1,
        parentTopicId: 'parent-123',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      const childV2: Topic = {
        ...childV1,
        version: 2,
        content: 'Child content V2',
      };

      mockDatabase.read.mockResolvedValue([childV1, childV2]);

      const result = await repository.findByParentId('parent-123');

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(childV2);
    });
  });

  describe('findByVersion', () => {
    it('should return specific version of topic', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic, mockTopicV2]);

      const result = await repository.findByVersion('topic-123', 1);

      expect(result).toEqual(mockTopic);
    });

    it('should return null when version not found', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      const result = await repository.findByVersion('topic-123', 99);

      expect(result).toBeNull();
    });

    it('should return null when topic id not found', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      const result = await repository.findByVersion('non-existent', 1);

      expect(result).toBeNull();
    });
  });

  describe('getAllVersions', () => {
    it('should return all versions sorted by version number', async () => {
      const topicV3: Topic = { ...mockTopic, version: 3, content: 'Version 3' };
      mockDatabase.read.mockResolvedValue([mockTopicV2, topicV3, mockTopic]);

      const result = await repository.getAllVersions('topic-123');

      expect(result).toEqual([mockTopic, mockTopicV2, topicV3]);
    });

    it('should return empty array when topic not found', async () => {
      mockDatabase.read.mockResolvedValue([]);

      const result = await repository.getAllVersions('non-existent');

      expect(result).toEqual([]);
    });

    it('should return single version when only one exists', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      const result = await repository.getAllVersions('topic-123');

      expect(result).toEqual([mockTopic]);
    });

    it('should not include other topics with different ids', async () => {
      const otherTopic: Topic = {
        id: 'topic-456',
        name: 'Other Topic',
        content: 'Other content',
        version: 1,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      mockDatabase.read.mockResolvedValue([mockTopic, otherTopic, mockTopicV2]);

      const result = await repository.getAllVersions('topic-123');

      expect(result).toEqual([mockTopic, mockTopicV2]);
    });
  });

  describe('delete', () => {
    it('should delete all versions of topic', async () => {
      const otherTopic: Topic = {
        id: 'topic-456',
        name: 'Other Topic',
        content: 'Other content',
        version: 1,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      mockDatabase.read.mockResolvedValue([mockTopic, mockTopicV2, otherTopic]);

      await repository.delete('topic-123');

      expect(mockDatabase.write).toHaveBeenCalledWith('topics', [otherTopic]);
    });

    it('should handle deletion when topic does not exist', async () => {
      const otherTopic: Topic = {
        id: 'topic-456',
        name: 'Other Topic',
        content: 'Other content',
        version: 1,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      };

      mockDatabase.read.mockResolvedValue([otherTopic]);

      await repository.delete('non-existent');

      expect(mockDatabase.write).toHaveBeenCalledWith('topics', [otherTopic]);
    });

    it('should result in empty collection when deleting last topic', async () => {
      mockDatabase.read.mockResolvedValue([mockTopic]);

      await repository.delete('topic-123');

      expect(mockDatabase.write).toHaveBeenCalledWith('topics', []);
    });
  });
});
