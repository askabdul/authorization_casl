import { Injectable, NotFoundException } from '@nestjs/common';
import { Article } from './entities/article.entity';
import { CreateArticleDto, UpdateArticleDto } from './dto/article.dto';

@Injectable()
export class ArticlesService {
  private articles: Article[] = [];
  private idCounter = 1;

  create(createArticleDto: CreateArticleDto, authorId: string): Article {
    const article = new Article({
      id: String(this.idCounter++),
      title: createArticleDto.title,
      content: createArticleDto.content,
      published: createArticleDto.published ?? false,
      authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.articles.push(article);
    return article;
  }

  findAll(): Article[] {
    return this.articles;
  }

  findOne(id: string): Article {
    const article = this.articles.find((a) => a.id === id);
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return article;
  }

  update(id: string, updateArticleDto: UpdateArticleDto): Article {
    const article = this.findOne(id);

    if (updateArticleDto.title !== undefined) {
      article.title = updateArticleDto.title;
    }
    if (updateArticleDto.content !== undefined) {
      article.content = updateArticleDto.content;
    }
    if (updateArticleDto.published !== undefined) {
      article.published = updateArticleDto.published;
    }

    article.updatedAt = new Date();
    return article;
  }

  remove(id: string): void {
    const index = this.articles.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    this.articles.splice(index, 1);
  }
}
