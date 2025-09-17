import type { Topic } from '../entities/topic.entity';
import type { TopicComponent } from './interfaces/topic-component.interface';

export class TopicComposite implements TopicComponent {
  private topic: Topic;
  private children: TopicComponent[] = [];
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

  add(child: TopicComponent): void {
    this.children.push(child);
  }

  remove(childId: string): void {
    this.children = this.children.filter((child) => child.getId() !== childId);
  }

  getChildren(): TopicComponent[] {
    return this.children;
  }

  getChildCount(): number {
    return this.children.length;
  }

  display(depth: number = 0): string {
    const indent = '  '.repeat(depth);
    let result = `${indent}+ ${this.getName()} (${this.resourceCount} resources, ${this.getChildCount()} children)\n`;

    for (const child of this.children) {
      result += child.display(depth + 1) + '\n';
    }

    return result.trim();
  }

  findChild(id: string): TopicComponent | null {
    if (this.getId() === id) {
      return this;
    }

    for (const child of this.children) {
      const found = child.findChild(id);
      if (found) {
        return found;
      }
    }

    return null;
  }

  getTotalResourceCount(): number {
    let total = this.resourceCount;
    for (const child of this.children) {
      total += child.getTotalResourceCount();
    }
    return total;
  }
}
