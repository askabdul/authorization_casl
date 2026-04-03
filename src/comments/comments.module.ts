import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { CaslModule } from '../casl/casl.module';
import { ArticlesModule } from '../articles/articles.module';

@Module({
  imports: [CaslModule, ArticlesModule],
  controllers: [CommentsController],
  providers: [CommentsService],
  exports: [CommentsService],
})
export class CommentsModule {}
