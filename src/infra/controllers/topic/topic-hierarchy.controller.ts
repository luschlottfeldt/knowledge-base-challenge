import { Controller, Get, Param } from '@nestjs/common';
import { TopicFacadeService } from '../../../application/use-cases/topic/topic-facade.service';

@Controller('topics')
export class TopicHierarchyController {
  constructor(private readonly topicService: TopicFacadeService) {}

  @Get(':id/hierarchy/display')
  async displayHierarchy(
    @Param('id') id: string,
  ): Promise<{ display: string }> {
    const display = await this.topicService.displayTopicHierarchy(id);
    return { display };
  }

  @Get(':id/hierarchy/resources/count')
  async getTotalResourcesInHierarchy(
    @Param('id') id: string,
  ): Promise<{ totalResources: number }> {
    const totalResources =
      await this.topicService.getTotalResourcesInHierarchy(id);
    return { totalResources };
  }

  @Get(':rootId/hierarchy/find/:searchId')
  async findInHierarchy(
    @Param('rootId') rootId: string,
    @Param('searchId') searchId: string,
  ): Promise<{ found: boolean; topicName?: string }> {
    const foundTopic = await this.topicService.findTopicInHierarchy(
      rootId,
      searchId,
    );
    if (foundTopic) {
      return { found: true, topicName: foundTopic.getName() };
    }
    return { found: false };
  }
}
