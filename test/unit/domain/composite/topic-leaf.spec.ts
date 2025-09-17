import { TopicLeaf } from '../../../../src/domain/composite/topic-leaf';
import type { Topic } from '../../../../src/domain/entities/topic.entity';

describe('TopicLeaf', () => {
  let topic: Topic;
  let topicLeaf: TopicLeaf;

  beforeEach(() => {
    topic = {
      id: 'topic-123',
      name: 'Test Topic',
      content: 'Test content',
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      parentTopicId: 'parent-123',
    };
    topicLeaf = new TopicLeaf(topic, 5);
  });

  it('should return topic properties correctly', () => {
    expect(topicLeaf.getId()).toBe('topic-123');
    expect(topicLeaf.getName()).toBe('Test Topic');
    expect(topicLeaf.getContent()).toBe('Test content');
    expect(topicLeaf.getParentTopicId()).toBe('parent-123');
  });

  it('should return resource count', () => {
    expect(topicLeaf.getTotalResourceCount()).toBe(5);
  });

  it('should default resource count to 0', () => {
    const leaf = new TopicLeaf(topic);
    expect(leaf.getTotalResourceCount()).toBe(0);
  });

  it('should return empty children array', () => {
    expect(topicLeaf.getChildren()).toEqual([]);
  });

  it('should return 0 child count', () => {
    expect(topicLeaf.getChildCount()).toBe(0);
  });

  it('should throw error when trying to add child', () => {
    const childLeaf = new TopicLeaf(topic);
    expect(() => topicLeaf.add(childLeaf)).toThrow(
      'Cannot add child to a leaf topic',
    );
  });

  it('should throw error when trying to remove child', () => {
    expect(() => topicLeaf.remove('any-id')).toThrow(
      'Cannot remove child from a leaf topic',
    );
  });

  it('should return null when finding child', () => {
    expect(topicLeaf.findChild('any-id')).toBeNull();
  });

  it('should display correctly with indentation', () => {
    const display = topicLeaf.display(2);
    expect(display).toBe('    - Test Topic (5 resources)');
  });

  it('should display with default depth 0', () => {
    const display = topicLeaf.display();
    expect(display).toBe('- Test Topic (5 resources)');
  });
});
