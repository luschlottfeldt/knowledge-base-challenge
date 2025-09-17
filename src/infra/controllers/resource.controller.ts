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
import { ResourceService } from '../../application/use-cases/resource.service';
import type {
  CreateResourceDto,
  UpdateResourceDto,
  ResourceResponseDto,
} from '../../application/dto/resource.dto';

@Controller('resources')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Post()
  async create(
    @Body() createResourceDto: CreateResourceDto,
  ): Promise<ResourceResponseDto> {
    return this.resourceService.create(createResourceDto);
  }

  @Get()
  async findAll(): Promise<ResourceResponseDto[]> {
    return this.resourceService.findAll();
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<ResourceResponseDto> {
    return this.resourceService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateResourceDto: UpdateResourceDto,
  ): Promise<ResourceResponseDto> {
    return this.resourceService.update(id, updateResourceDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string): Promise<void> {
    return this.resourceService.delete(id);
  }

  @Get('topic/:topicId')
  async findByTopicId(
    @Param('topicId') topicId: string,
  ): Promise<ResourceResponseDto[]> {
    return this.resourceService.findByTopicId(topicId);
  }
}
