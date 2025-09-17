import { TopicHierarchyService } from '../../../../../src/application/use-cases/topic/topic-hierarchy.service';
import { TopicCrudService } from '../../../../../src/application/use-cases/topic/topic-crud.service';
import type { ITopicRepository } from '../../../../../src/domain/repositories/topic.repository.interface';
import type { Topic } from '../../../../../src/domain/entities/topic.entity';
import type { TopicTreeDto } from '../../../../../src/application/dto/topic.dto';

describe('TopicHierarchyService', () => {
  let service: TopicHierarchyService;
  let topicRepository: jest.Mocked<ITopicRepository>;
  let topicCrudService: jest.Mocked<TopicCrudService>;

  const mockRootTopic: Topic = {
    id: 'root-123',
    name: 'Root Topic',
    content: 'Root content',
    version: 1,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockChildTopic: Topic = {
    id: 'child-456',
    name: 'Child Topic',
    content: 'Child content',
    version: 1,
    parentTopicId: 'root-123',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  };

  beforeEach(() => {
    topicRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
      findByVersion: jest.fn(),
      getAllVersions: jest.fn(),
      findByParentId: jest.fn(),
    };

    topicCrudService = {
      findById: jest.fn(),
    } as any;

    service = new TopicHierarchyService(topicRepository, topicCrudService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getTopicTree', () => {
    it('should return topic tree without children', async () => {
      topicCrudService.findById.mockResolvedValue(mockRootTopic);
      topicRepository.findByParentId.mockResolvedValue([]);

      const result = await service.getTopicTree('root-123');

      expect(topicCrudService.findById).toHaveBeenCalledWith('root-123');
      expect(topicRepository.findByParentId).toHaveBeenCalledWith('root-123');
      expect(result).toEqual({
        id: 'root-123',
        name: 'Root Topic',
        content: 'Root content',
        version: 1,
        createdAt: mockRootTopic.createdAt,
        updatedAt: mockRootTopic.updatedAt,
        parentTopicId: undefined,
        children: [],
      });
    });

    it('should return topic tree with children recursively', async () => {
      const grandChildTopic: Topic = {
        id: 'grandchild-789',
        name: 'Grandchild Topic',
        content: 'Grandchild content',
        version: 1,
        parentTopicId: 'child-456',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(mockChildTopic)
        .mockResolvedValueOnce(grandChildTopic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([mockChildTopic])
        .mockResolvedValueOnce([grandChildTopic])
        .mockResolvedValueOnce([]);

      const result = await service.getTopicTree('root-123');

      expect(result).toEqual({
        id: 'root-123',
        name: 'Root Topic',
        content: 'Root content',
        version: 1,
        createdAt: mockRootTopic.createdAt,
        updatedAt: mockRootTopic.updatedAt,
        parentTopicId: undefined,
        children: [
          {
            id: 'child-456',
            name: 'Child Topic',
            content: 'Child content',
            version: 1,
            createdAt: mockChildTopic.createdAt,
            updatedAt: mockChildTopic.updatedAt,
            parentTopicId: 'root-123',
            children: [
              {
                id: 'grandchild-789',
                name: 'Grandchild Topic',
                content: 'Grandchild content',
                version: 1,
                createdAt: grandChildTopic.createdAt,
                updatedAt: grandChildTopic.updatedAt,
                parentTopicId: 'child-456',
                children: [],
              },
            ],
          },
        ],
      });
    });

    it('should handle multiple children at same level', async () => {
      const child2Topic: Topic = {
        id: 'child2-789',
        name: 'Child 2 Topic',
        content: 'Child 2 content',
        version: 1,
        parentTopicId: 'root-123',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(mockChildTopic)
        .mockResolvedValueOnce(child2Topic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([mockChildTopic, child2Topic])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);

      const result = await service.getTopicTree('root-123');

      expect(result.children).toHaveLength(2);
      expect(result.children[0].id).toBe('child-456');
      expect(result.children[1].id).toBe('child2-789');
    });
  });

  describe('findShortestPath', () => {
    it('should return single node path when fromId equals toId', async () => {
      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(mockRootTopic);

      const result = await service.findShortestPath('root-123', 'root-123');

      expect(result).toEqual(['root-123']);
    });

    it('should find direct parent-child path', async () => {
      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(mockChildTopic);

      topicRepository.findById.mockResolvedValue(mockRootTopic);
      topicRepository.findByParentId.mockResolvedValue([mockChildTopic]);

      const result = await service.findShortestPath('root-123', 'child-456');

      expect(result).toEqual(['root-123', 'child-456']);
    });

    it('should find direct child-parent path', async () => {
      topicCrudService.findById
        .mockResolvedValueOnce(mockChildTopic)
        .mockResolvedValueOnce(mockRootTopic);

      topicRepository.findById.mockResolvedValue(mockChildTopic);
      topicRepository.findByParentId.mockResolvedValue([]);

      const result = await service.findShortestPath('child-456', 'root-123');

      expect(result).toEqual(['child-456', 'root-123']);
    });

    it('should find path through multiple levels', async () => {
      const grandChildTopic: Topic = {
        id: 'grandchild-789',
        name: 'Grandchild Topic',
        content: 'Grandchild content',
        version: 1,
        parentTopicId: 'child-456',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(grandChildTopic);

      topicRepository.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(mockChildTopic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([mockChildTopic])
        .mockResolvedValueOnce([grandChildTopic]);

      const result = await service.findShortestPath(
        'root-123',
        'grandchild-789',
      );

      expect(result).toEqual(['root-123', 'child-456', 'grandchild-789']);
    });

    it('should return empty array when no path exists', async () => {
      const isolatedTopic: Topic = {
        id: 'isolated-999',
        name: 'Isolated Topic',
        content: 'Isolated content',
        version: 1,
        createdAt: new Date('2024-01-04'),
        updatedAt: new Date('2024-01-04'),
      };

      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(isolatedTopic);

      topicRepository.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(isolatedTopic);

      topicRepository.findByParentId.mockResolvedValue([]);

      const result = await service.findShortestPath('root-123', 'isolated-999');

      expect(result).toEqual([]);
    });

    it('should handle sibling topics path', async () => {
      const sibling1: Topic = {
        id: 'sibling1-111',
        name: 'Sibling 1',
        content: 'Sibling 1 content',
        version: 1,
        parentTopicId: 'root-123',
        createdAt: new Date('2024-01-05'),
        updatedAt: new Date('2024-01-05'),
      };

      const sibling2: Topic = {
        id: 'sibling2-222',
        name: 'Sibling 2',
        content: 'Sibling 2 content',
        version: 1,
        parentTopicId: 'root-123',
        createdAt: new Date('2024-01-06'),
        updatedAt: new Date('2024-01-06'),
      };

      topicCrudService.findById
        .mockResolvedValueOnce(sibling1)
        .mockResolvedValueOnce(sibling2);

      topicRepository.findById
        .mockResolvedValueOnce(sibling1)
        .mockResolvedValueOnce(mockRootTopic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([sibling1, sibling2]);

      const result = await service.findShortestPath(
        'sibling1-111',
        'sibling2-222',
      );

      expect(result).toEqual(['sibling1-111', 'root-123', 'sibling2-222']);
    });

    it('should avoid cycles by tracking visited nodes', async () => {
      topicCrudService.findById
        .mockResolvedValueOnce(mockRootTopic)
        .mockResolvedValueOnce(mockChildTopic);

      topicRepository.findById.mockResolvedValue(mockRootTopic);
      topicRepository.findByParentId.mockResolvedValue([mockChildTopic]);

      const result = await service.findShortestPath('root-123', 'child-456');

      expect(result).toEqual(['root-123', 'child-456']);
      expect(topicRepository.findById).toHaveBeenCalledTimes(1);
    });
  });
});
