import { TopicCompositeFactory } from '../../../../src/application/factories/topic-composite.factory';
import { TopicLeaf } from '../../../../src/domain/composite/topic-leaf';
import { TopicComposite } from '../../../../src/domain/composite/topic-composite';
import type { Topic } from '../../../../src/domain/entities/topic.entity';

describe('TopicCompositeFactory', () => {
  const mockTopic: Topic = {
    id: 'topic-123',
    name: 'Test Topic',
    content: 'Test content',
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('createComponent', () => {
    it('should create TopicLeaf when hasChildren is false', () => {
      const component = TopicCompositeFactory.createComponent(
        mockTopic,
        false,
        5,
      );

      expect(component).toBeInstanceOf(TopicLeaf);
      expect(component.getId()).toBe('topic-123');
      expect(component.getName()).toBe('Test Topic');
      expect(component.getTotalResourceCount()).toBe(5);
    });

    it('should create TopicComposite when hasChildren is true', () => {
      const component = TopicCompositeFactory.createComponent(
        mockTopic,
        true,
        3,
      );

      expect(component).toBeInstanceOf(TopicComposite);
      expect(component.getId()).toBe('topic-123');
      expect(component.getName()).toBe('Test Topic');
      expect(component.getTotalResourceCount()).toBe(3);
    });

    it('should use default resourceCount of 0', () => {
      const component = TopicCompositeFactory.createComponent(mockTopic, false);

      expect(component.getTotalResourceCount()).toBe(0);
    });
  });

  describe('createLeaf', () => {
    it('should create TopicLeaf instance', () => {
      const leaf = TopicCompositeFactory.createLeaf(mockTopic, 2);

      expect(leaf).toBeInstanceOf(TopicLeaf);
      expect(leaf.getTotalResourceCount()).toBe(2);
    });
  });

  describe('createComposite', () => {
    it('should create TopicComposite instance', () => {
      const composite = TopicCompositeFactory.createComposite(mockTopic, 4);

      expect(composite).toBeInstanceOf(TopicComposite);
      expect(composite.getTotalResourceCount()).toBe(4);
    });
  });
});
