import { Injectable, NotFoundException } from '@nestjs/common';
import { Comment } from './entities/comment.entity';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  private comments: Comment[] = [];
  private idCounter = 1;

  create(
    articleId: string,
    createCommentDto: CreateCommentDto,
    authorId: string,
  ): Comment {
    const comment = new Comment({
      id: String(this.idCounter++),
      content: createCommentDto.content,
      articleId,
      authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.comments.push(comment);
    return comment;
  }

  findAll(): Comment[] {
    return this.comments;
  }

  findByArticle(articleId: string): Comment[] {
    return this.comments.filter((c) => c.articleId === articleId);
  }

  findOne(id: string): Comment {
    const comment = this.comments.find((c) => c.id === id);
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
    return comment;
  }

  update(id: string, updateCommentDto: UpdateCommentDto): Comment {
    const comment = this.findOne(id);

    if (updateCommentDto.content !== undefined) {
      comment.content = updateCommentDto.content;
    }

    comment.updatedAt = new Date();
    return comment;
  }

  remove(id: string): void {
    const index = this.comments.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
    this.comments.splice(index, 1);
  }
}
