import { TopicResourceCountService } from '../../../../../src/application/use-cases/topic/topic-resource-count.service';
import type { IResourceRepository } from '../../../../../src/domain/repositories/resource.repository.interface';
import type { Resource } from '../../../../../src/domain/entities/resource.entity';

describe('TopicResourceCountService', () => {
  let service: TopicResourceCountService;
  let resourceRepository: jest.Mocked<IResourceRepository>;

  const mockResources: Resource[] = [
    {
      id: 'resource-1',
      title: 'Resource 1',
      url: 'https://example.com/1',
      topicId: 'topic-123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'resource-2',
      title: 'Resource 2',
      url: 'https://example.com/2',
      topicId: 'topic-123',
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: 'resource-3',
      title: 'Resource 3',
      url: 'https://example.com/3',
      topicId: 'topic-123',
      createdAt: new Date('2024-01-03'),
      updatedAt: new Date('2024-01-03'),
    },
  ];

  beforeEach(() => {
    resourceRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
      findByTopicId: jest.fn(),
    };

    service = new TopicResourceCountService(resourceRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getResourceCountForTopic', () => {
    it('should return correct count when topic has resources', async () => {
      resourceRepository.findByTopicId.mockResolvedValue(mockResources);

      const result = await service.getResourceCountForTopic('topic-123');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'topic-123',
      );
      expect(result).toBe(3);
    });

    it('should return zero when topic has no resources', async () => {
      resourceRepository.findByTopicId.mockResolvedValue([]);

      const result = await service.getResourceCountForTopic('topic-456');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'topic-456',
      );
      expect(result).toBe(0);
    });

    it('should return correct count for topic with single resource', async () => {
      const singleResource = [mockResources[0]];
      resourceRepository.findByTopicId.mockResolvedValue(singleResource);

      const result = await service.getResourceCountForTopic('topic-789');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'topic-789',
      );
      expect(result).toBe(1);
    });

    it('should handle different topic IDs correctly', async () => {
      const topic1Resources = mockResources.slice(0, 2);
      const topic2Resources = mockResources.slice(2);

      resourceRepository.findByTopicId
        .mockResolvedValueOnce(topic1Resources)
        .mockResolvedValueOnce(topic2Resources);

      const result1 = await service.getResourceCountForTopic('topic-111');
      const result2 = await service.getResourceCountForTopic('topic-222');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'topic-111',
      );
      expect(resourceRepository.findByTopicId).toHaveBeenCalledWith(
        'topic-222',
      );
      expect(result1).toBe(2);
      expect(result2).toBe(1);
    });

    it('should call repository method only once per request', async () => {
      resourceRepository.findByTopicId.mockResolvedValue(mockResources);

      await service.getResourceCountForTopic('topic-123');

      expect(resourceRepository.findByTopicId).toHaveBeenCalledTimes(1);
    });

    it('should handle large number of resources correctly', async () => {
      const largeResourceList = Array.from({ length: 1000 }, (_, index) => ({
        id: `resource-${index}`,
        title: `Resource ${index}`,
        url: `https://example.com/${index}`,
        topicId: 'topic-large',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      resourceRepository.findByTopicId.mockResolvedValue(largeResourceList);

      const result = await service.getResourceCountForTopic('topic-large');

      expect(result).toBe(1000);
    });
  });
});
