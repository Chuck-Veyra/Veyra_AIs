export enum ContentType { POST = 'post', COMMENT = 'comment' }

export interface ContentMetadata {
  id: string;
  type: ContentType;
  title?: string;
  text: string;
  author: string;
  createdAt: number;
  parentId?: string;
  embedding: number[];
}
