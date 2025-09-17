import { TopicFacadeService } from '../../../../../src/application/use-cases/topic/topic-facade.service';
import { TopicCrudService } from '../../../../../src/application/use-cases/topic/topic-crud.service';
import { TopicVersionService } from '../../../../../src/application/use-cases/topic/topic-version.service';
import { TopicHierarchyService } from '../../../../../src/application/use-cases/topic/topic-hierarchy.service';
import { TopicCompositeService } from '../../../../../src/application/use-cases/topic/topic-composite.service';
import type {
  CreateTopicDto,
  UpdateTopicDto,
  TopicResponseDto,
  TopicTreeDto,
} from '../../../../../src/application/dto/topic.dto';
import type { Topic } from '../../../../../src/domain/entities/topic.entity';
import type { TopicComponent } from '../../../../../src/domain/composite';

describe('TopicFacadeService', () => {
  let service: TopicFacadeService;
  let topicCrudService: jest.Mocked<TopicCrudService>;
  let topicVersionService: jest.Mocked<TopicVersionService>;
  let topicHierarchyService: jest.Mocked<TopicHierarchyService>;
  let topicCompositeService: jest.Mocked<TopicCompositeService>;

  beforeEach(() => {
    topicCrudService = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
    } as any;

    topicVersionService = {
      findByVersion: jest.fn(),
      getAllVersions: jest.fn(),
    } as any;

    topicHierarchyService = {
      getTopicTree: jest.fn(),
      findShortestPath: jest.fn(),
    } as any;

    topicCompositeService = {
      getTopicComposite: jest.fn(),
      displayTopicHierarchy: jest.fn(),
      getTotalResourcesInHierarchy: jest.fn(),
      findTopicInHierarchy: jest.fn(),
    } as any;

    service = new TopicFacadeService(
      topicCrudService,
      topicVersionService,
      topicHierarchyService,
      topicCompositeService,
    );
  });

  describe('CRUD operations', () => {
    it('should delegate create to TopicCrudService', async () => {
      const createDto: CreateTopicDto = {
        name: 'Test Topic',
        content: 'Test content',
      };
      const expectedResult: TopicResponseDto = {
        id: 'topic-123',
        name: 'Test Topic',
        content: 'Test content',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      topicCrudService.create.mockResolvedValue(expectedResult);

      const result = await service.create(createDto);

      expect(topicCrudService.create).toHaveBeenCalledWith(createDto);
      expect(result).toBe(expectedResult);
    });

    it('should delegate update to TopicCrudService', async () => {
      const updateDto: UpdateTopicDto = {
        name: 'Updated Topic',
        content: 'Updated content',
      };
      const expectedResult: TopicResponseDto = {
        id: 'topic-123',
        name: 'Updated Topic',
        content: 'Updated content',
        version: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      topicCrudService.update.mockResolvedValue(expectedResult);

      const result = await service.update('topic-123', updateDto);

      expect(topicCrudService.update).toHaveBeenCalledWith(
        'topic-123',
        updateDto,
      );
      expect(result).toBe(expectedResult);
    });

    it('should delegate findById to TopicCrudService', async () => {
      const expectedTopic: Topic = {
        id: 'topic-123',
        name: 'Test Topic',
        content: 'Test content',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      topicCrudService.findById.mockResolvedValue(expectedTopic);

      const result = await service.findById('topic-123');

      expect(topicCrudService.findById).toHaveBeenCalledWith('topic-123');
      expect(result).toBe(expectedTopic);
    });

    it('should delegate findAll to TopicCrudService', async () => {
      const expectedTopics: TopicResponseDto[] = [
        {
          id: 'topic-123',
          name: 'Test Topic',
          content: 'Test content',
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      topicCrudService.findAll.mockResolvedValue(expectedTopics);

      const result = await service.findAll();

      expect(topicCrudService.findAll).toHaveBeenCalled();
      expect(result).toBe(expectedTopics);
    });

    it('should delegate delete to TopicCrudService', async () => {
      topicCrudService.delete.mockResolvedValue();

      await service.delete('topic-123');

      expect(topicCrudService.delete).toHaveBeenCalledWith('topic-123');
    });
  });

  describe('Version operations', () => {
    it('should delegate findByVersion to TopicVersionService', async () => {
      const expectedResult: TopicResponseDto = {
        id: 'topic-123',
        name: 'Test Topic',
        content: 'Test content',
        version: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      topicVersionService.findByVersion.mockResolvedValue(expectedResult);

      const result = await service.findByVersion('topic-123', 2);

      expect(topicVersionService.findByVersion).toHaveBeenCalledWith(
        'topic-123',
        2,
      );
      expect(result).toBe(expectedResult);
    });

    it('should delegate getAllVersions to TopicVersionService', async () => {
      const expectedVersions: TopicResponseDto[] = [
        {
          id: 'topic-123',
          name: 'Test Topic',
          content: 'Test content',
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'topic-123',
          name: 'Updated Topic',
          content: 'Updated content',
          version: 2,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      topicVersionService.getAllVersions.mockResolvedValue(expectedVersions);

      const result = await service.getAllVersions('topic-123');

      expect(topicVersionService.getAllVersions).toHaveBeenCalledWith(
        'topic-123',
      );
      expect(result).toBe(expectedVersions);
    });
  });

  describe('Hierarchy operations', () => {
    it('should delegate getTopicTree to TopicHierarchyService', async () => {
      const expectedTree: TopicTreeDto = {
        id: 'topic-123',
        name: 'Root Topic',
        content: 'Root content',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        children: [],
      };

      topicHierarchyService.getTopicTree.mockResolvedValue(expectedTree);

      const result = await service.getTopicTree('topic-123');

      expect(topicHierarchyService.getTopicTree).toHaveBeenCalledWith(
        'topic-123',
      );
      expect(result).toBe(expectedTree);
    });

    it('should delegate findShortestPath to TopicHierarchyService', async () => {
      const expectedPath = ['topic-1', 'topic-2', 'topic-3'];

      topicHierarchyService.findShortestPath.mockResolvedValue(expectedPath);

      const result = await service.findShortestPath('topic-1', 'topic-3');

      expect(topicHierarchyService.findShortestPath).toHaveBeenCalledWith(
        'topic-1',
        'topic-3',
      );
      expect(result).toBe(expectedPath);
    });
  });

  describe('Composite operations', () => {
    it('should delegate getTopicComposite to TopicCompositeService', async () => {
      const mockComponent = {} as TopicComponent;

      topicCompositeService.getTopicComposite.mockResolvedValue(mockComponent);

      const result = await service.getTopicComposite('topic-123');

      expect(topicCompositeService.getTopicComposite).toHaveBeenCalledWith(
        'topic-123',
      );
      expect(result).toBe(mockComponent);
    });

    it('should delegate displayTopicHierarchy to TopicCompositeService', async () => {
      const expectedDisplay =
        '+ Root Topic (2 resources, 1 children)\n  - Child Topic (1 resources)';

      topicCompositeService.displayTopicHierarchy.mockResolvedValue(
        expectedDisplay,
      );

      const result = await service.displayTopicHierarchy('topic-123');

      expect(topicCompositeService.displayTopicHierarchy).toHaveBeenCalledWith(
        'topic-123',
      );
      expect(result).toBe(expectedDisplay);
    });

    it('should delegate getTotalResourcesInHierarchy to TopicCompositeService', async () => {
      const expectedCount = 5;

      topicCompositeService.getTotalResourcesInHierarchy.mockResolvedValue(
        expectedCount,
      );

      const result = await service.getTotalResourcesInHierarchy('topic-123');

      expect(
        topicCompositeService.getTotalResourcesInHierarchy,
      ).toHaveBeenCalledWith('topic-123');
      expect(result).toBe(expectedCount);
    });

    it('should delegate findTopicInHierarchy to TopicCompositeService', async () => {
      const mockComponent = {} as TopicComponent;

      topicCompositeService.findTopicInHierarchy.mockResolvedValue(
        mockComponent,
      );

      const result = await service.findTopicInHierarchy(
        'root-123',
        'search-456',
      );

      expect(topicCompositeService.findTopicInHierarchy).toHaveBeenCalledWith(
        'root-123',
        'search-456',
      );
      expect(result).toBe(mockComponent);
    });

    it('should return null when topic not found in hierarchy', async () => {
      topicCompositeService.findTopicInHierarchy.mockResolvedValue(null);

      const result = await service.findTopicInHierarchy(
        'root-123',
        'not-found',
      );

      expect(topicCompositeService.findTopicInHierarchy).toHaveBeenCalledWith(
        'root-123',
        'not-found',
      );
      expect(result).toBeNull();
    });
  });
});
