import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Comment } from './entities/comment.entity';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment)
    private commentModel: typeof Comment,
  ) {}

  async create(
    articleId: string,
    createCommentDto: CreateCommentDto,
    authorId: string,
  ): Promise<Comment> {
    const comment = await this.commentModel.create({
      content: createCommentDto.content,
      articleId,
      authorId,
    });

    return comment;
  }

  async findAll(): Promise<Comment[]> {
    return this.commentModel.findAll();
  }

  async findByArticle(articleId: string): Promise<Comment[]> {
    return this.commentModel.findAll({ where: { articleId } });
  }

  async findOne(id: string): Promise<Comment> {
    const comment = await this.commentModel.findByPk(id);
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
    return comment;
  }

  async update(
    id: string,
    updateCommentDto: UpdateCommentDto,
  ): Promise<Comment> {
    const comment = await this.findOne(id);

    if (updateCommentDto.content !== undefined) {
      comment.content = updateCommentDto.content;
    }

    await comment.save();
    return comment;
  }

  async remove(id: string): Promise<void> {
    const comment = await this.findOne(id);
    await comment.destroy();
  }
}
