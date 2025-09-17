import { NotFoundException } from '@nestjs/common';
import { TopicVersionService } from '../../../../../src/application/use-cases/topic/topic-version.service';
import { TopicCrudService } from '../../../../../src/application/use-cases/topic/topic-crud.service';
import type { ITopicRepository } from '../../../../../src/domain/repositories/topic.repository.interface';
import type { Topic } from '../../../../../src/domain/entities/topic.entity';
import type { TopicResponseDto } from '../../../../../src/application/dto/topic.dto';

describe('TopicVersionService', () => {
  let service: TopicVersionService;
  let topicRepository: jest.Mocked<ITopicRepository>;
  let topicCrudService: jest.Mocked<TopicCrudService>;

  const mockTopic: Topic = {
    id: 'topic-123',
    name: 'Test Topic',
    content: 'Test content',
    version: 1,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const expectedResponseDto: TopicResponseDto = {
    id: mockTopic.id,
    name: mockTopic.name,
    content: mockTopic.content,
    version: mockTopic.version,
    createdAt: mockTopic.createdAt,
    updatedAt: mockTopic.updatedAt,
    parentTopicId: mockTopic.parentTopicId,
  };

  beforeEach(() => {
    topicRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
      findByVersion: jest.fn(),
      getAllVersions: jest.fn(),
      findChildrenByParentId: jest.fn(),
    };

    topicCrudService = {
      findById: jest.fn(),
    } as any;

    service = new TopicVersionService(topicRepository, topicCrudService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByVersion', () => {
    it('should return topic with specific version', async () => {
      const topicVersion2 = {
        ...mockTopic,
        version: 2,
        content: 'Updated content',
      };
      const expectedDto = {
        ...expectedResponseDto,
        version: 2,
        content: 'Updated content',
      };

      topicRepository.findByVersion.mockResolvedValue(topicVersion2);

      const result = await service.findByVersion('topic-123', 2);

      expect(topicRepository.findByVersion).toHaveBeenCalledWith(
        'topic-123',
        2,
      );
      expect(result).toEqual(expectedDto);
    });

    it('should throw NotFoundException when topic version not found', async () => {
      topicRepository.findByVersion.mockResolvedValue(null);

      await expect(service.findByVersion('topic-123', 999)).rejects.toThrow(
        new NotFoundException(
          'Topic with id topic-123 and version 999 not found',
        ),
      );
    });

    it('should handle version 1 correctly', async () => {
      topicRepository.findByVersion.mockResolvedValue(mockTopic);

      const result = await service.findByVersion('topic-123', 1);

      expect(topicRepository.findByVersion).toHaveBeenCalledWith(
        'topic-123',
        1,
      );
      expect(result).toEqual(expectedResponseDto);
    });
  });

  describe('getAllVersions', () => {
    it('should return all versions of a topic', async () => {
      const mockVersions: Topic[] = [
        mockTopic,
        { ...mockTopic, version: 2, content: 'Updated content v2' },
        { ...mockTopic, version: 3, content: 'Updated content v3' },
      ];

      const expectedVersionDtos: TopicResponseDto[] = mockVersions.map(
        (topic) => ({
          id: topic.id,
          name: topic.name,
          content: topic.content,
          version: topic.version,
          createdAt: topic.createdAt,
          updatedAt: topic.updatedAt,
          parentTopicId: topic.parentTopicId,
        }),
      );

      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.getAllVersions.mockResolvedValue(mockVersions);

      const result = await service.getAllVersions('topic-123');

      expect(topicCrudService.findById).toHaveBeenCalledWith('topic-123');
      expect(topicRepository.getAllVersions).toHaveBeenCalledWith('topic-123');
      expect(result).toEqual(expectedVersionDtos);
    });

    it('should validate topic exists before getting versions', async () => {
      topicCrudService.findById.mockRejectedValue(
        new NotFoundException('Topic with id non-existent not found'),
      );

      await expect(service.getAllVersions('non-existent')).rejects.toThrow(
        new NotFoundException('Topic with id non-existent not found'),
      );

      expect(topicCrudService.findById).toHaveBeenCalledWith('non-existent');
      expect(topicRepository.getAllVersions).not.toHaveBeenCalled();
    });

    it('should return empty array when topic has no versions', async () => {
      topicCrudService.findById.mockResolvedValue(mockTopic);
      topicRepository.getAllVersions.mockResolvedValue([]);

      const result = await service.getAllVersions('topic-123');

      expect(result).toEqual([]);
    });

    it('should map all topic properties correctly in response DTOs', async () => {
      const topicWithParent: Topic = {
        ...mockTopic,
        parentTopicId: 'parent-456',
      };
      const mockVersions = [topicWithParent];

      topicCrudService.findById.mockResolvedValue(topicWithParent);
      topicRepository.getAllVersions.mockResolvedValue(mockVersions);

      const result = await service.getAllVersions('topic-123');

      expect(result[0]).toEqual({
        id: topicWithParent.id,
        name: topicWithParent.name,
        content: topicWithParent.content,
        version: topicWithParent.version,
        createdAt: topicWithParent.createdAt,
        updatedAt: topicWithParent.updatedAt,
        parentTopicId: 'parent-456',
      });
    });
  });
});
