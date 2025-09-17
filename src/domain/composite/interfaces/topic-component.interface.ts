export interface TopicComponent {
  getId(): string;
  getName(): string;
  getContent(): string;
  getParentTopicId(): string | null;
  add(child: TopicComponent): void;
  remove(childId: string): void;
  getChildren(): TopicComponent[];
  getChildCount(): number;
  display(depth?: number): string;
  findChild(id: string): TopicComponent | null;
  getTotalResourceCount(): number;
}
