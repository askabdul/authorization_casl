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
import { ArticlesService } from './articles.service';
import { CreateArticleDto, UpdateArticleDto } from './dto/article.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PoliciesGuard } from '../casl/policies.guard';
import { CheckPolicies, CurrentUser } from '../common/decorators';
import { CaslAbilityFactory } from '../casl/casl-ability.factory';
import { Action } from '../common/enums';
import { Article } from './entities/article.entity';
import { User } from '../users/entities/user.entity';
import { MongoAbility } from '@casl/ability';

@Controller('articles')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private readonly caslAbilityFactory: CaslAbilityFactory,
  ) {}

  @Post()
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Create, Article))
  create(
    @Body() createArticleDto: CreateArticleDto,
    @CurrentUser() user: User,
  ) {
    return this.articlesService.create(createArticleDto, user.id);
  }

  @Get()
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Read, Article))
  findAll() {
    return this.articlesService.findAll();
  }

  @Get(':id')
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Read, Article))
  findOne(@Param('id') id: string) {
    return this.articlesService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateArticleDto: UpdateArticleDto,
    @CurrentUser() user: User,
  ) {
    const article = await this.articlesService.findOne(id);
    const ability = this.caslAbilityFactory.createForUser(user);

    if (!ability.can(Action.Update, article)) {
      throw new ForbiddenException('You cannot update this article');
    }

    return this.articlesService.update(id, updateArticleDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const article = await this.articlesService.findOne(id);
    const ability = this.caslAbilityFactory.createForUser(user);

    if (!ability.can(Action.Delete, article)) {
      throw new ForbiddenException('You cannot delete this article');
    }

    await this.articlesService.remove(id);
    return { message: 'Article deleted successfully' };
  }
}
