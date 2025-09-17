import { Controller, Get, Param } from '@nestjs/common';
import { TopicFacadeService } from '../../../application/use-cases/topic/topic-facade.service';

@Controller('topics')
export class TopicPathController {
  constructor(private readonly topicService: TopicFacadeService) {}

  @Get(':fromId/path/:toId')
  async findShortestPath(
    @Param('fromId') fromId: string,
    @Param('toId') toId: string,
  ): Promise<string[]> {
    return this.topicService.findShortestPath(fromId, toId);
  }
}
