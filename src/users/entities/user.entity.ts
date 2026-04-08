import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { Role } from '../../common/enums';
import { Article } from '../../articles/entities/article.entity';
import { Comment } from '../../comments/entities/comment.entity';

interface UserCreationAttributes {
  email: string;
  password: string;
  name: string;
  role?: Role;
}

@Table({
  tableName: 'users',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false,
})
export class User extends Model<User, UserCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.STRING,
    unique: true,
    allowNull: false,
  })
  declare email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare password: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.ENUM(...Object.values(Role)),
    allowNull: false,
    defaultValue: Role.User,
  })
  declare role: Role;

  @HasMany(() => Article, 'authorId')
  declare articles: Article[];

  @HasMany(() => Comment, 'authorId')
  declare comments: Comment[];

  toJSON() {
    const values: any = Object.assign({}, this.get());
    delete values.password;
    return values;
  }
}
