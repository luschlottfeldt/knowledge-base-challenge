import type { Topic } from '../../domain/entities/topic.entity';
import {
  TopicLeaf,
  TopicComposite,
  type TopicComponent,
} from '../../domain/composite';

export class TopicCompositeFactory {
  static createComponent(
    topic: Topic,
    hasChildren: boolean,
    resourceCount: number = 0,
  ): TopicComponent {
    if (hasChildren) {
      return new TopicComposite(topic, resourceCount);
    } else {
      return new TopicLeaf(topic, resourceCount);
    }
  }

  static createComposite(
    topic: Topic,
    resourceCount: number = 0,
  ): TopicComposite {
    return new TopicComposite(topic, resourceCount);
  }

  static createLeaf(topic: Topic, resourceCount: number = 0): TopicLeaf {
    return new TopicLeaf(topic, resourceCount);
  }
}
