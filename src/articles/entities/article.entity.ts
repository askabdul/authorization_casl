export class Article {
  id: string;
  title: string;
  content: string;
  authorId: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Article>) {
    Object.assign(this, partial);
  }
}
