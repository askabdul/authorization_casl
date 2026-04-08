import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { User } from '../../users/entities/user.entity';
import { Comment } from '../../comments/entities/comment.entity';

interface ArticleCreationAttributes {
  title: string;
  content: string;
  authorId: string;
  published?: boolean;
}

@Table({
  tableName: 'articles',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
})
export class Article extends Model<Article, ArticleCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare content: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare authorId: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  declare published: boolean;

  @BelongsTo(() => User, 'authorId')
  declare author: User;

  @HasMany(() => Comment, 'articleId')
  declare comments: Comment[];
}
