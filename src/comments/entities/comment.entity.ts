import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from '../../users/entities/user.entity';
import { Article } from '../../articles/entities/article.entity';

interface CommentCreationAttributes {
  content: string;
  articleId: string;
  authorId: string;
}

@Table({
  tableName: 'comments',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
})
export class Comment extends Model<Comment, CommentCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare content: string;

  @ForeignKey(() => Article)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare articleId: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare authorId: string;

  @BelongsTo(() => Article, 'articleId')
  declare article: Article;

  @BelongsTo(() => User, 'authorId')
  declare author: User;
}
