import { Injectable } from '@nestjs/common';
import {
  AbilityBuilder,
  AbilityClass,
  ExtractSubjectType,
  InferSubjects,
  PureAbility,
  ConditionsMatcher,
  MatchConditions,
} from '@casl/ability';
import { User } from '../users/entities/user.entity';
import { Article } from '../articles/entities/article.entity';
import { Comment } from '../comments/entities/comment.entity';
import { Action, Role } from '../common/enums';

type Subjects =
  | InferSubjects<typeof Article | typeof Comment | typeof User>
  | 'all';

export type AppAbility = PureAbility<[Action, Subjects]>;

// Define a conditions matcher for comparing object properties
const conditionsMatcher: ConditionsMatcher<MatchConditions> = (conditions) => {
  return (object: any) => {
    return Object.keys(conditions).every((key) => {
      // Handle Sequelize model instances - use get() method or direct property access
      const value =
        typeof object.get === 'function' ? object.get(key) : object[key];
      return value === conditions[key];
    });
  };
};

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: User) {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(
      PureAbility as AbilityClass<AppAbility>,
    );

    // Admin can do everything
    if (user.role === Role.Admin) {
      can(Action.Manage, 'all');
    }

    // Manager permissions
    if (user.role === Role.Manager) {
      can(Action.Read, 'all');
      can(Action.Create, Article);
      can(Action.Update, Article);
      can(Action.Delete, Article);
      can(Action.Manage, Comment);
      can(Action.Manage, User);
      cannot(Action.Delete, User);
    }

    // User (regular user) permissions
    if (user.role === Role.User) {
      can(Action.Read, 'all');
      can(Action.Create, Article);
      can(Action.Create, Comment);

      // Can update/delete own articles
      can(Action.Update, Article, { authorId: user.id });
      can(Action.Delete, Article, { authorId: user.id });

      // Can update/delete own comments
      can(Action.Update, Comment, { authorId: user.id });
      can(Action.Delete, Comment, { authorId: user.id });
    }

    return build({
      conditionsMatcher,
      detectSubjectType: (item) => {
        // Handle Sequelize model instances
        if (item && typeof item === 'object') {
          // For Sequelize models, check the constructor name
          const constructor = item.constructor;
          if (constructor && constructor.name) {
            // Return the model class itself for proper type detection
            if (constructor.name === 'User' || item instanceof User)
              return User;
            if (constructor.name === 'Article' || item instanceof Article)
              return Article;
            if (constructor.name === 'Comment' || item instanceof Comment)
              return Comment;
          }
        }
        return item.constructor as ExtractSubjectType<Subjects>;
      },
    });
  }
}
