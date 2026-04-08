import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PoliciesGuard } from '../casl/policies.guard';
import { CheckPolicies, CurrentUser } from '../common/decorators';
import { CaslAbilityFactory } from '../casl/casl-ability.factory';
import { Action } from '../common/enums';
import { Comment } from './entities/comment.entity';
import { User } from '../users/entities/user.entity';
import { ArticlesService } from '../articles/articles.service';
import { MongoAbility } from '@casl/ability';

@Controller('articles/:articleId/comments')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class CommentsController {
  constructor(
    private readonly commentsService: CommentsService,
    private readonly articlesService: ArticlesService,
    private readonly caslAbilityFactory: CaslAbilityFactory,
  ) {}

  @Post()
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Create, Comment))
  create(
    @Param('articleId') articleId: string,
    @Body() createCommentDto: CreateCommentDto,
    @CurrentUser() user: User,
  ) {
    // Verify article exists
    this.articlesService.findOne(articleId);
    return this.commentsService.create(articleId, createCommentDto, user.id);
  }

  @Get()
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Read, Comment))
  findAll(@Param('articleId') articleId: string) {
    // Verify article exists
    this.articlesService.findOne(articleId);
    return this.commentsService.findByArticle(articleId);
  }

  @Get(':id')
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Read, Comment))
  findOne(@Param('id') id: string) {
    return this.commentsService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @CurrentUser() user: User,
  ) {
    const comment = await this.commentsService.findOne(id);
    const ability = this.caslAbilityFactory.createForUser(user);

    if (!ability.can(Action.Update, comment)) {
      throw new ForbiddenException('You cannot update this comment');
    }

    return this.commentsService.update(id, updateCommentDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const comment = await this.commentsService.findOne(id);
    const ability = this.caslAbilityFactory.createForUser(user);

    if (!ability.can(Action.Delete, comment)) {
      throw new ForbiddenException('You cannot delete this comment');
    }

    await this.commentsService.remove(id);
    return { message: 'Comment deleted successfully' };
  }
}
