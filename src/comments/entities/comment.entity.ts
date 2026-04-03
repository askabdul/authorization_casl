export class Comment {
  id: string;
  content: string;
  articleId: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Comment>) {
    Object.assign(this, partial);
  }
}
