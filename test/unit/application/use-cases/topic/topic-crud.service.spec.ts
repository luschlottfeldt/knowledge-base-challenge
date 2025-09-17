import { NotFoundException } from '@nestjs/common';
import { TopicCrudService } from '../../../../../src/application/use-cases/topic/topic-crud.service';
import type { ITopicRepository } from '../../../../../src/domain/repositories/topic.repository.interface';
import type { Topic } from '../../../../../src/domain/entities/topic.entity';
import type {
  CreateTopicDto,
  UpdateTopicDto,
  TopicResponseDto,
} from '../../../../../src/application/dto/topic.dto';
import { TopicVersionFactory } from '../../../../../src/application/factories/topic-version.factory';

jest.mock('../../../../../src/application/factories/topic-version.factory');

describe('TopicCrudService', () => {
  let service: TopicCrudService;
  let topicRepository: jest.Mocked<ITopicRepository>;

  const mockTopic: Topic = {
    id: 'topic-123',
    name: 'Test Topic',
    content: 'Test content',
    version: 1,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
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

    service = new TopicCrudService(topicRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createTopicDto: CreateTopicDto = {
      name: 'New Topic',
      content: 'New content',
    };

    it('should create topic successfully', async () => {
      const mockCreatedTopic = {
        ...mockTopic,
        name: 'New Topic',
        content: 'New content',
      };

      (TopicVersionFactory.createNewTopic as jest.Mock).mockReturnValue(
        mockCreatedTopic,
      );
      topicRepository.save.mockResolvedValue(mockCreatedTopic);

      const result = await service.create(createTopicDto);

      expect(TopicVersionFactory.createNewTopic).toHaveBeenCalledWith(
        createTopicDto,
      );
      expect(topicRepository.save).toHaveBeenCalledWith(mockCreatedTopic);
      expect(result).toEqual({
        id: mockCreatedTopic.id,
        name: mockCreatedTopic.name,
        content: mockCreatedTopic.content,
        version: mockCreatedTopic.version,
        createdAt: mockCreatedTopic.createdAt,
        updatedAt: mockCreatedTopic.updatedAt,
        parentTopicId: mockCreatedTopic.parentTopicId,
      });
    });

    it('should validate parent exists when parentTopicId is provided', async () => {
      const createWithParentDto: CreateTopicDto = {
        ...createTopicDto,
        parentTopicId: 'parent-123',
      };
      const mockParent: Topic = { ...mockTopic, id: 'parent-123' };
      const mockCreatedTopic = { ...mockTopic, parentTopicId: 'parent-123' };

      topicRepository.findById.mockResolvedValue(mockParent);
      (TopicVersionFactory.createNewTopic as jest.Mock).mockReturnValue(
        mockCreatedTopic,
      );
      topicRepository.save.mockResolvedValue(mockCreatedTopic);

      await service.create(createWithParentDto);

      expect(topicRepository.findById).toHaveBeenCalledWith('parent-123');
    });

    it('should throw NotFoundException when parent does not exist', async () => {
      const createWithParentDto: CreateTopicDto = {
        ...createTopicDto,
        parentTopicId: 'non-existent-parent',
      };

      topicRepository.findById.mockResolvedValue(null);

      await expect(service.create(createWithParentDto)).rejects.toThrow(
        new NotFoundException('Topic with id non-existent-parent not found'),
      );
    });
  });

  describe('update', () => {
    const updateTopicDto: UpdateTopicDto = {
      name: 'Updated Topic',
      content: 'Updated content',
    };

    it('should update topic successfully', async () => {
      const mockUpdatedTopic = {
        ...mockTopic,
        name: 'Updated Topic',
        version: 2,
      };

      topicRepository.findById.mockResolvedValue(mockTopic);
      (TopicVersionFactory.createNewVersion as jest.Mock).mockReturnValue(
        mockUpdatedTopic,
      );
      topicRepository.save.mockResolvedValue(mockUpdatedTopic);

      const result = await service.update('topic-123', updateTopicDto);

      expect(topicRepository.findById).toHaveBeenCalledWith('topic-123');
      expect(TopicVersionFactory.createNewVersion).toHaveBeenCalledWith(
        mockTopic,
        updateTopicDto,
      );
      expect(topicRepository.save).toHaveBeenCalledWith(mockUpdatedTopic);
      expect(result).toEqual({
        id: mockUpdatedTopic.id,
        name: mockUpdatedTopic.name,
        content: mockUpdatedTopic.content,
        version: mockUpdatedTopic.version,
        createdAt: mockUpdatedTopic.createdAt,
        updatedAt: mockUpdatedTopic.updatedAt,
        parentTopicId: mockUpdatedTopic.parentTopicId,
      });
    });

    it('should throw NotFoundException when topic does not exist', async () => {
      topicRepository.findById.mockResolvedValue(null);

      await expect(
        service.update('non-existent', updateTopicDto),
      ).rejects.toThrow(
        new NotFoundException('Topic with id non-existent not found'),
      );
    });
  });

  describe('findById', () => {
    it('should return topic when found', async () => {
      topicRepository.findById.mockResolvedValue(mockTopic);

      const result = await service.findById('topic-123');

      expect(topicRepository.findById).toHaveBeenCalledWith('topic-123');
      expect(result).toBe(mockTopic);
    });

    it('should throw NotFoundException when topic not found', async () => {
      topicRepository.findById.mockResolvedValue(null);

      await expect(service.findById('non-existent')).rejects.toThrow(
        new NotFoundException('Topic with id non-existent not found'),
      );
    });
  });

  describe('findAll', () => {
    it('should return all topics mapped to response DTOs', async () => {
      const mockTopics = [
        mockTopic,
        { ...mockTopic, id: 'topic-456', name: 'Topic 2' },
      ];
      const expectedResponse: TopicResponseDto[] = mockTopics.map((topic) => ({
        id: topic.id,
        name: topic.name,
        content: topic.content,
        version: topic.version,
        createdAt: topic.createdAt,
        updatedAt: topic.updatedAt,
        parentTopicId: topic.parentTopicId,
      }));

      topicRepository.findAll.mockResolvedValue(mockTopics);

      const result = await service.findAll();

      expect(topicRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedResponse);
    });

    it('should return empty array when no topics exist', async () => {
      topicRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('delete', () => {
    it('should delete topic successfully', async () => {
      topicRepository.findById.mockResolvedValue(mockTopic);
      topicRepository.delete.mockResolvedValue();

      await service.delete('topic-123');

      expect(topicRepository.findById).toHaveBeenCalledWith('topic-123');
      expect(topicRepository.delete).toHaveBeenCalledWith('topic-123');
    });

    it('should throw NotFoundException when topic does not exist', async () => {
      topicRepository.findById.mockResolvedValue(null);

      await expect(service.delete('non-existent')).rejects.toThrow(
        new NotFoundException('Topic with id non-existent not found'),
      );

      expect(topicRepository.delete).not.toHaveBeenCalled();
    });
  });
});
