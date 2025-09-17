import { Controller, Get, Param } from '@nestjs/common';
import { TopicFacadeService } from '../../../application/use-cases/topic/topic-facade.service';
import type { TopicResponseDto } from '../../../application/dto/topic.dto';

@Controller('topics')
export class TopicVersionController {
  constructor(private readonly topicService: TopicFacadeService) {}

  @Get(':id/versions')
  async getAllVersions(@Param('id') id: string): Promise<TopicResponseDto[]> {
    return this.topicService.getAllVersions(id);
  }

  @Get(':id/versions/:version')
  async getByVersion(
    @Param('id') id: string,
    @Param('version') version: string,
  ): Promise<TopicResponseDto> {
    return this.topicService.findByVersion(id, parseInt(version));
  }
}
