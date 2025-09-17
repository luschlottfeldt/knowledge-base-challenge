import type { Topic } from '../entities/topic.entity';
import type { TopicComponent } from './interfaces/topic-component.interface';

export class TopicLeaf implements TopicComponent {
  private topic: Topic;
  private resourceCount: number;

  constructor(topic: Topic, resourceCount: number = 0) {
    this.topic = topic;
    this.resourceCount = resourceCount;
  }

  getId(): string {
    return this.topic.id;
  }

  getName(): string {
    return this.topic.name;
  }

  getContent(): string {
    return this.topic.content;
  }

  getParentTopicId(): string | null {
    return this.topic.parentTopicId || null;
  }

  add(): void {
    throw new Error('Cannot add child to a leaf topic');
  }

  remove(): void {
    throw new Error('Cannot remove child from a leaf topic');
  }

  getChildren(): TopicComponent[] {
    return [];
  }

  getChildCount(): number {
    return 0;
  }

  display(depth: number = 0): string {
    const indent = '  '.repeat(depth);
    return `${indent}- ${this.getName()} (${this.resourceCount} resources)`;
  }

  findChild(): TopicComponent | null {
    return null;
  }

  getTotalResourceCount(): number {
    return this.resourceCount;
  }
}
