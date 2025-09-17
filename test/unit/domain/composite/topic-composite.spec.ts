import { TopicComposite } from '../../../../src/domain/composite/topic-composite';
import { TopicLeaf } from '../../../../src/domain/composite/topic-leaf';
import type { Topic } from '../../../../src/domain/entities/topic.entity';

describe('TopicComposite', () => {
  let topic: Topic;
  let topicComposite: TopicComposite;

  beforeEach(() => {
    topic = {
      id: 'topic-123',
      name: 'Parent Topic',
      content: 'Parent content',
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    topicComposite = new TopicComposite(topic, 3);
  });

  it('should return topic properties correctly', () => {
    expect(topicComposite.getId()).toBe('topic-123');
    expect(topicComposite.getName()).toBe('Parent Topic');
    expect(topicComposite.getContent()).toBe('Parent content');
    expect(topicComposite.getParentTopicId()).toBeNull();
  });

  it('should return resource count without children', () => {
    expect(topicComposite.getTotalResourceCount()).toBe(3);
  });

  it('should start with empty children', () => {
    expect(topicComposite.getChildren()).toEqual([]);
    expect(topicComposite.getChildCount()).toBe(0);
  });

  describe('managing children', () => {
    let childTopic: Topic;
    let childLeaf: TopicLeaf;

    beforeEach(() => {
      childTopic = {
        id: 'child-123',
        name: 'Child Topic',
        content: 'Child content',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        parentTopicId: 'topic-123',
      };
      childLeaf = new TopicLeaf(childTopic, 2);
    });

    it('should add children correctly', () => {
      topicComposite.add(childLeaf);

      expect(topicComposite.getChildCount()).toBe(1);
      expect(topicComposite.getChildren()).toContain(childLeaf);
    });

    it('should remove children correctly', () => {
      topicComposite.add(childLeaf);
      topicComposite.remove('child-123');

      expect(topicComposite.getChildCount()).toBe(0);
      expect(topicComposite.getChildren()).not.toContain(childLeaf);
    });

    it('should calculate total resource count with children', () => {
      topicComposite.add(childLeaf);

      expect(topicComposite.getTotalResourceCount()).toBe(5); // 3 + 2
    });

    it('should find itself by id', () => {
      const found = topicComposite.findChild('topic-123');
      expect(found).toBe(topicComposite);
    });

    it('should find child in children array', () => {
      topicComposite.add(childLeaf);

      const children = topicComposite.getChildren();
      const found = children.find((child) => child.getId() === 'child-123');
      expect(found).toBeDefined();
      expect(found?.getId()).toBe('child-123');
    });

    it('should return null when child not found', () => {
      const found = topicComposite.findChild('not-found');
      expect(found).toBeNull();
    });
  });

  describe('display', () => {
    it('should display without children', () => {
      const display = topicComposite.display();
      expect(display).toBe('+ Parent Topic (3 resources, 0 children)');
    });

    it('should display with children and indentation', () => {
      const childTopic: Topic = {
        id: 'child-123',
        name: 'Child Topic',
        content: 'Child content',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const childLeaf = new TopicLeaf(childTopic, 1);
      topicComposite.add(childLeaf);

      const display = topicComposite.display(1);
      expect(display).toContain('+ Parent Topic (3 resources, 1 children)');
      expect(display).toContain('- Child Topic (1 resources)');
    });
  });
});
