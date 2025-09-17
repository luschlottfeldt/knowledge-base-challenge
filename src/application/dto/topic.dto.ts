export type CreateTopicDto = {
  name: string;
  content: string;
  parentTopicId?: string;
};

export type UpdateTopicDto = {
  name?: string;
  content?: string;
};

export type TopicResponseDto = {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  parentTopicId?: string;
};

export type TopicTreeDto = {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  parentTopicId?: string;
  children: TopicTreeDto[];
};

export type TopicVersionDto = {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  parentTopicId?: string;
};
