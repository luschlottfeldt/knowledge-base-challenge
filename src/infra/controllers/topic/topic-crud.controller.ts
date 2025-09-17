import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TopicFacadeService } from '../../../application/use-cases/topic/topic-facade.service';
import type {
  CreateTopicDto,
  UpdateTopicDto,
  TopicResponseDto,
} from '../../../application/dto/topic.dto';

@Controller('topics')
export class TopicCrudController {
  constructor(private readonly topicService: TopicFacadeService) {}

  @Post()
  async create(
    @Body() createTopicDto: CreateTopicDto,
  ): Promise<TopicResponseDto> {
    return this.topicService.create(createTopicDto);
  }

  @Get()
  async findAll(): Promise<TopicResponseDto[]> {
    return this.topicService.findAll();
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<TopicResponseDto> {
    return this.topicService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateTopicDto: UpdateTopicDto,
  ): Promise<TopicResponseDto> {
    return this.topicService.update(id, updateTopicDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string): Promise<void> {
    return this.topicService.delete(id);
  }
}
