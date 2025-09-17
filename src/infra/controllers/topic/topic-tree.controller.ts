import { Controller, Get, Param } from '@nestjs/common';
import { TopicFacadeService } from '../../../application/use-cases/topic/topic-facade.service';
import type { TopicTreeDto } from '../../../application/dto/topic.dto';

@Controller('topics')
export class TopicTreeController {
  constructor(private readonly topicService: TopicFacadeService) {}

  @Get(':id/tree')
  async getTopicTree(@Param('id') id: string): Promise<TopicTreeDto> {
    return this.topicService.getTopicTree(id);
  }
}
