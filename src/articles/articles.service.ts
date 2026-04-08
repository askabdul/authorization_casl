import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Article } from './entities/article.entity';
import { CreateArticleDto, UpdateArticleDto } from './dto/article.dto';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectModel(Article)
    private articleModel: typeof Article,
  ) {}

  async create(
    createArticleDto: CreateArticleDto,
    authorId: string,
  ): Promise<Article> {
    const article = await this.articleModel.create({
      title: createArticleDto.title,
      content: createArticleDto.content,
      published: createArticleDto.published ?? false,
      authorId,
    });

    return article;
  }

  async findAll(): Promise<Article[]> {
    return this.articleModel.findAll();
  }

  async findOne(id: string): Promise<Article> {
    const article = await this.articleModel.findByPk(id);
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return article;
  }

  async update(
    id: string,
    updateArticleDto: UpdateArticleDto,
  ): Promise<Article> {
    const article = await this.findOne(id);

    if (updateArticleDto.title !== undefined) {
      article.title = updateArticleDto.title;
    }
    if (updateArticleDto.content !== undefined) {
      article.content = updateArticleDto.content;
    }
    if (updateArticleDto.published !== undefined) {
      article.published = updateArticleDto.published;
    }

    await article.save();
    return article;
  }

  async remove(id: string): Promise<void> {
    const article = await this.findOne(id);
    await article.destroy();
  }
}
