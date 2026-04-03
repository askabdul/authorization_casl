import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from './common/decorators';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  getWelcome() {
    return {
      message: 'Welcome to NestJS CASL Authorization API',
      version: '1.0.0',
      endpoints: {
        auth: {
          register: 'POST /auth/register',
          login: 'POST /auth/login',
          profile: 'GET /auth/profile',
        },
        users: {
          list: 'GET /users',
          get: 'GET /users/:id',
          create: 'POST /users',
          delete: 'DELETE /users/:id',
        },
        articles: {
          list: 'GET /articles',
          get: 'GET /articles/:id',
          create: 'POST /articles',
          update: 'PATCH /articles/:id',
          delete: 'DELETE /articles/:id',
        },
        comments: {
          list: 'GET /articles/:articleId/comments',
          get: 'GET /articles/:articleId/comments/:id',
          create: 'POST /articles/:articleId/comments',
          update: 'PATCH /articles/:articleId/comments/:id',
          delete: 'DELETE /articles/:articleId/comments/:id',
        },
      },
    };
  }
}
