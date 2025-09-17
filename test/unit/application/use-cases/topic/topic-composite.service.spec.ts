import { TopicCompositeService } from '../../../../../src/application/use-cases/topic/topic-composite.service';
import { TopicCrudService } from '../../../../../src/application/use-cases/topic/topic-crud.service';
import { TopicResourceCountService } from '../../../../../src/application/use-cases/topic/topic-resource-count.service';
import { TopicCompositeFactory } from '../../../../../src/application/factories/topic-composite.factory';
import type { ITopicRepository } from '../../../../../src/domain/repositories/topic.repository.interface';
import type { Topic } from '../../../../../src/domain/entities/topic.entity';
import type { TopicComponent } from '../../../../../src/domain/composite';

jest.mock('../../../../../src/application/factories/topic-composite.factory');

describe('TopicCompositeService', () => {
  let service: TopicCompositeService;
  let topicRepository: jest.Mocked<ITopicRepository>;
  let topicCrudService: jest.Mocked<TopicCrudService>;
  let topicResourceCountService: jest.Mocked<TopicResourceCountService>;
  let mockComponent: jest.Mocked<TopicComponent>;

  const mockTopic: Topic = {
    id: 'topic-123',
    name: 'Test Topic',
    content: 'Test content',
    version: 1,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockChildTopic: Topic = {
    id: 'child-456',
    name: 'Child Topic',
    content: 'Child content',
    version: 1,
    parentTopicId: 'topic-123',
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

    topicResourceCountService = {
      getResourceCountForTopic: jest.fn(),
    } as any;

    mockComponent = {
      getId: jest.fn(),
      getName: jest.fn(),
      getContent: jest.fn(),
      getParentTopicId: jest.fn(),
      add: jest.fn(),
      remove: jest.fn(),
      getChildren: jest.fn(),
      getChildCount: jest.fn(),
      display: jest.fn(),
      findChild: jest.fn(),
      getTotalResourceCount: jest.fn(),
    };

    service = new TopicCompositeService(
      topicRepository,
      topicCrudService,
      topicResourceCountService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getTopicComposite', () => {
    it('should create composite for topic without children', async () => {
      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.findByParentId.mockResolvedValue([]);
      topicResourceCountService.getResourceCountForTopic.mockResolvedValue(3);
      (TopicCompositeFactory.createComponent as jest.Mock).mockReturnValue(
        mockComponent,
      );

      const result = await service.getTopicComposite('topic-123');

      expect(topicCrudService.findById).toHaveBeenCalledWith('topic-123');
      expect(topicRepository.findByParentId).toHaveBeenCalledWith('topic-123');
      expect(
        topicResourceCountService.getResourceCountForTopic,
      ).toHaveBeenCalledWith('topic-123');
      expect(TopicCompositeFactory.createComponent).toHaveBeenCalledWith(
        mockTopic,
        false,
        3,
      );
      expect(mockComponent.add).not.toHaveBeenCalled();
      expect(result).toBe(mockComponent);
    });

    it('should create composite for topic with children', async () => {
      const mockChildComponent = { ...mockComponent };

      topicCrudService.findById
        .mockResolvedValueOnce(mockTopic)
        .mockResolvedValueOnce(mockChildTopic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([mockChildTopic])
        .mockResolvedValueOnce([]);

      topicResourceCountService.getResourceCountForTopic
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1);

      (TopicCompositeFactory.createComponent as jest.Mock)
        .mockReturnValueOnce(mockComponent)
        .mockReturnValueOnce(mockChildComponent);

      const result = await service.getTopicComposite('topic-123');

      expect(TopicCompositeFactory.createComponent).toHaveBeenNthCalledWith(
        1,
        mockTopic,
        true,
        2,
      );
      expect(TopicCompositeFactory.createComponent).toHaveBeenNthCalledWith(
        2,
        mockChildTopic,
        false,
        1,
      );
      expect(mockComponent.add).toHaveBeenCalledWith(mockChildComponent);
      expect(result).toBe(mockComponent);
    });

    it('should handle multiple levels of nesting', async () => {
      const grandChildTopic: Topic = {
        id: 'grandchild-789',
        name: 'Grandchild Topic',
        content: 'Grandchild content',
        version: 1,
        parentTopicId: 'child-456',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      const mockChildComponent = { ...mockComponent };
      const mockGrandChildComponent = { ...mockComponent };

      topicCrudService.findById
        .mockResolvedValueOnce(mockTopic)
        .mockResolvedValueOnce(mockChildTopic)
        .mockResolvedValueOnce(grandChildTopic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([mockChildTopic])
        .mockResolvedValueOnce([grandChildTopic])
        .mockResolvedValueOnce([]);

      topicResourceCountService.getResourceCountForTopic
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(3);

      (TopicCompositeFactory.createComponent as jest.Mock)
        .mockReturnValueOnce(mockComponent)
        .mockReturnValueOnce(mockChildComponent)
        .mockReturnValueOnce(mockGrandChildComponent);

      const result = await service.getTopicComposite('topic-123');

      expect(mockChildComponent.add).toHaveBeenCalledWith(
        mockGrandChildComponent,
      );
      expect(mockComponent.add).toHaveBeenCalledWith(mockChildComponent);
      expect(result).toBe(mockComponent);
    });

    it('should handle multiple children at same level', async () => {
      const child2Topic: Topic = {
        id: 'child2-789',
        name: 'Child 2 Topic',
        content: 'Child 2 content',
        version: 1,
        parentTopicId: 'topic-123',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      };

      const mockChild1Component = { ...mockComponent };
      const mockChild2Component = { ...mockComponent };

      topicCrudService.findById
        .mockResolvedValueOnce(mockTopic)
        .mockResolvedValueOnce(mockChildTopic)
        .mockResolvedValueOnce(child2Topic);

      topicRepository.findByParentId
        .mockResolvedValueOnce([mockChildTopic, child2Topic])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);

      topicResourceCountService.getResourceCountForTopic
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(3);

      (TopicCompositeFactory.createComponent as jest.Mock)
        .mockReturnValueOnce(mockComponent)
        .mockReturnValueOnce(mockChild1Component)
        .mockReturnValueOnce(mockChild2Component);

      await service.getTopicComposite('topic-123');

      expect(mockComponent.add).toHaveBeenCalledWith(mockChild1Component);
      expect(mockComponent.add).toHaveBeenCalledWith(mockChild2Component);
      expect(mockComponent.add).toHaveBeenCalledTimes(2);
    });
  });

  describe('displayTopicHierarchy', () => {
    it('should return display string from composite', async () => {
      const expectedDisplay =
        '+ Test Topic (3 resources, 1 children)\n  - Child Topic (1 resources)';

      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.findByParentId.mockResolvedValue([]);
      topicResourceCountService.getResourceCountForTopic.mockResolvedValue(3);
      (TopicCompositeFactory.createComponent as jest.Mock).mockReturnValue(
        mockComponent,
      );
      mockComponent.display.mockReturnValue(expectedDisplay);

      const result = await service.displayTopicHierarchy('topic-123');

      expect(mockComponent.display).toHaveBeenCalled();
      expect(result).toBe(expectedDisplay);
    });
  });

  describe('getTotalResourcesInHierarchy', () => {
    it('should return total resource count from composite', async () => {
      const expectedCount = 15;

      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.findByParentId.mockResolvedValue([]);
      topicResourceCountService.getResourceCountForTopic.mockResolvedValue(3);
      (TopicCompositeFactory.createComponent as jest.Mock).mockReturnValue(
        mockComponent,
      );
      mockComponent.getTotalResourceCount.mockReturnValue(expectedCount);

      const result = await service.getTotalResourcesInHierarchy('topic-123');

      expect(mockComponent.getTotalResourceCount).toHaveBeenCalled();
      expect(result).toBe(expectedCount);
    });
  });

  describe('findTopicInHierarchy', () => {
    it('should find topic in hierarchy when it exists', async () => {
      const foundComponent = { ...mockComponent };

      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.findByParentId.mockResolvedValue([]);
      topicResourceCountService.getResourceCountForTopic.mockResolvedValue(3);
      (TopicCompositeFactory.createComponent as jest.Mock).mockReturnValue(
        mockComponent,
      );
      mockComponent.findChild.mockReturnValue(foundComponent);

      const result = await service.findTopicInHierarchy(
        'topic-123',
        'search-456',
      );

      expect(mockComponent.findChild).toHaveBeenCalledWith('search-456');
      expect(result).toBe(foundComponent);
    });

    it('should return null when topic not found in hierarchy', async () => {
      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.findByParentId.mockResolvedValue([]);
      topicResourceCountService.getResourceCountForTopic.mockResolvedValue(3);
      (TopicCompositeFactory.createComponent as jest.Mock).mockReturnValue(
        mockComponent,
      );
      mockComponent.findChild.mockReturnValue(null);

      const result = await service.findTopicInHierarchy(
        'topic-123',
        'not-found',
      );

      expect(mockComponent.findChild).toHaveBeenCalledWith('not-found');
      expect(result).toBeNull();
    });
  });
});
