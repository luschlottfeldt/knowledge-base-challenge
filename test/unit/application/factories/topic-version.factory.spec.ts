import { TopicVersionFactory } from '../../../../src/application/factories/topic-version.factory';
import type {
  CreateTopicDto,
  UpdateTopicDto,
} from '../../../../src/application/dto/topic.dto';
import type { Topic } from '../../../../src/domain/entities/topic.entity';

jest.mock('uuid', () => ({
  v4: () => 'mocked-uuid-123',
}));

describe('TopicVersionFactory', () => {
  describe('createNewTopic', () => {
    it('should create a new topic with version 1', () => {
      const createDto: CreateTopicDto = {
        name: 'Test Topic',
        content: 'Test content',
        parentTopicId: 'parent-123',
      };

      const topic = TopicVersionFactory.createNewTopic(createDto);

      expect(topic).toMatchObject({
        name: 'Test Topic',
        content: 'Test content',
        version: 1,
        parentTopicId: 'parent-123',
      });
      expect(topic.id).toBe('mocked-uuid-123');
      expect(topic.createdAt).toBeInstanceOf(Date);
      expect(topic.updatedAt).toBeInstanceOf(Date);
    });

    it('should create topic without parentTopicId', () => {
      const createDto: CreateTopicDto = {
        name: 'Root Topic',
        content: 'Root content',
      };

      const topic = TopicVersionFactory.createNewTopic(createDto);

      expect(topic.parentTopicId).toBeUndefined();
    });
  });

  describe('createNewVersion', () => {
    it('should increment version and update fields', () => {
      const existingTopic: Topic = {
        id: 'topic-123',
        name: 'Old Name',
        content: 'Old content',
        version: 1,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
      };

      const updateDto: UpdateTopicDto = {
        name: 'New Name',
        content: 'New content',
      };

      const newVersion = TopicVersionFactory.createNewVersion(
        existingTopic,
        updateDto,
      );

      expect(newVersion).toMatchObject({
        id: 'topic-123',
        name: 'New Name',
        content: 'New content',
        version: 2,
        createdAt: existingTopic.createdAt,
      });
      expect(newVersion.updatedAt).toBeInstanceOf(Date);
      expect(newVersion.updatedAt).not.toEqual(existingTopic.updatedAt);
    });

    it('should keep existing values when update fields are undefined', () => {
      const existingTopic: Topic = {
        id: 'topic-123',
        name: 'Original Name',
        content: 'Original content',
        version: 2,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
      };

      const updateDto: UpdateTopicDto = {};

      const newVersion = TopicVersionFactory.createNewVersion(
        existingTopic,
        updateDto,
      );

      expect(newVersion).toMatchObject({
        name: 'Original Name',
        content: 'Original content',
        version: 3,
      });
    });
  });
});
