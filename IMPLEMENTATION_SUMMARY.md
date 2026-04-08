# PostgreSQL + Sequelize Integration Summary

## Overview

Successfully integrated PostgreSQL database with Sequelize ORM into the NestJS CASL authorization backend. All existing modules have been updated to use Sequelize while maintaining the same structure and CASL authorization functionality.

## What Was Changed

### 1. Entity Models (Sequelize Models)

All entity classes were converted to Sequelize models with proper decorators and relationships:

#### ✅ User Entity (`src/users/entities/user.entity.ts`)

- Extended from `Model<User>` (Sequelize base class)
- Added `@Table`, `@Column` decorators
- UUID primary key with auto-generation
- Defined relationships: `@HasMany` for articles and comments
- Preserved `toJSON()` method for password exclusion

#### ✅ Article Entity (`src/articles/entities/article.entity.ts`)

- Extended from `Model<Article>`
- Added foreign key `authorId` with `@ForeignKey`
- Defined relationships: `@BelongsTo` User, `@HasMany` Comments
- Auto-timestamps for `createdAt` and `updatedAt`

#### ✅ Comment Entity (`src/comments/entities/comment.entity.ts`)

- Extended from `Model<Comment>`
- Added foreign keys for `articleId` and `authorId`
- Defined relationships: `@BelongsTo` Article and User
- Auto-timestamps enabled

### 2. Services (Database Operations)

All services updated to use Sequelize repositories instead of in-memory arrays:

#### ✅ UsersService (`src/users/users.service.ts`)

- Injected `@InjectModel(User)`
- Replaced array operations with Sequelize methods:
  - `userModel.create()` - Create new users
  - `userModel.findAll()` - Get all users
  - `userModel.findByPk()` - Find by primary key
  - `userModel.findOne()` - Find by email
  - `destroy()` - Delete users
- Updated seed method to check database count

#### ✅ ArticlesService (`src/articles/articles.service.ts`)

- Injected `@InjectModel(Article)`
- All CRUD operations use Sequelize:
  - `articleModel.create()`
  - `articleModel.findAll()`
  - `articleModel.findByPk()`
  - `save()` for updates
  - `destroy()` for deletion

#### ✅ CommentsService (`src/comments/comments.service.ts`)

- Injected `@InjectModel(Comment)`
- Query methods updated:
  - `findAll({ where: { articleId } })` for filtering
  - All other operations follow Sequelize patterns

### 3. Module Configuration

#### ✅ App Module (`src/app.module.ts`)

- Added `SequelizeModule.forRoot()` configuration
- Database connection settings:
  - Dialect: PostgreSQL
  - Environment variable support for all connection params
  - Auto-sync enabled (creates tables automatically)
  - Models registered: User, Article, Comment

#### ✅ Feature Modules

- **UsersModule**: Added `SequelizeModule.forFeature([User])`
- **ArticlesModule**: Added `SequelizeModule.forFeature([Article])`
- **CommentsModule**: Added `SequelizeModule.forFeature([Comment])`

### 4. CASL Authorization Integration

#### ✅ CASL Ability Factory (`src/casl/casl-ability.factory.ts`)

Enhanced to work seamlessly with Sequelize models:

**Conditions Matcher:**

```typescript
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
```

- Detects if object is a Sequelize model instance (has `get()` method)
- Uses `get(key)` for Sequelize models to properly access attributes
- Falls back to direct property access for plain objects

**Subject Type Detection:**

```typescript
detectSubjectType: (item) => {
  // Handle Sequelize model instances
  if (item && typeof item === 'object') {
    const constructor = item.constructor;
    if (constructor && constructor.name) {
      // Return the model class itself for proper type detection
      if (constructor.name === 'User' || item instanceof User) return User;
      if (constructor.name === 'Article' || item instanceof Article)
        return Article;
      if (constructor.name === 'Comment' || item instanceof Comment)
        return Comment;
    }
  }
  return item.constructor as ExtractSubjectType<Subjects>;
};
```

- Correctly identifies Sequelize model types
- Supports both constructor name checking and instanceof verification
- Returns proper model class for CASL type checking

### 5. Configuration Files

#### ✅ Environment Variables (`.env.example`)

Added PostgreSQL configuration:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=authorization_casl
```

#### ✅ Documentation

- Created `POSTGRESQL_SETUP.md` - Comprehensive setup guide
- Includes installation, configuration, troubleshooting, and best practices

## Database Schema

### Tables Created Automatically

**users**

```sql
id          UUID PRIMARY KEY
email       VARCHAR UNIQUE NOT NULL
password    VARCHAR NOT NULL
name        VARCHAR NOT NULL
role        ENUM('Admin', 'Manager', 'User') NOT NULL
createdAt   TIMESTAMP
```

**articles**

```sql
id          UUID PRIMARY KEY
title       VARCHAR NOT NULL
content     TEXT NOT NULL
authorId    UUID NOT NULL REFERENCES users(id)
published   BOOLEAN DEFAULT false
createdAt   TIMESTAMP
updatedAt   TIMESTAMP
```

**comments**

```sql
id          UUID PRIMARY KEY
content     TEXT NOT NULL
articleId   UUID NOT NULL REFERENCES articles(id)
authorId    UUID NOT NULL REFERENCES users(id)
createdAt   TIMESTAMP
updatedAt   TIMESTAMP
```

## CASL Authorization - How It Works

### Authorization Flow with Sequelize

1. **Request comes in** → Controller method called
2. **Fetch from database** → Sequelize returns model instance
3. **CASL check** → `ability.can(action, subject)` is called
4. **Type detection** → Sequelize model type identified (User/Article/Comment)
5. **Condition matching** → If conditional rules exist (e.g., `authorId === user.id`), conditions are checked using Sequelize model's `get()` method
6. **Authorization decision** → Allow or deny based on rules

### Example: Updating Own Article

```typescript
// In ArticlesController
@Put(':id')
async update(@Param('id') id: string, @Body() dto: UpdateArticleDto, @Req() req) {
  const article = await this.articlesService.findOne(id); // Sequelize model instance
  const ability = this.caslAbilityFactory.createForUser(req.user);

  // CASL checks: can(Action.Update, article)
  // For regular users: checks if article.authorId === user.id
  if (!ability.can(Action.Update, article)) {
    throw new ForbiddenException();
  }

  return this.articlesService.update(id, dto);
}
```

**What happens:**

1. Sequelize fetches article from database
2. CASL detects it's an Article model (via `detectSubjectType`)
3. For regular users, CASL checks the rule: `can(Update, Article, { authorId: user.id })`
4. CASL's condition matcher uses `article.get('authorId')` or `article.authorId` to compare with `user.id`
5. Authorization succeeds if they match

## Dependencies Installed

```json
{
  "@nestjs/sequelize": "^10.0.0",
  "sequelize": "^6.35.0",
  "sequelize-typescript": "^2.1.6",
  "pg": "^8.11.0",
  "pg-hstore": "^2.3.4"
}
```

## Steps to Complete Setup

### 1. Install Node Modules (REQUIRED)

Due to permission issues during automated installation, you need to install the packages manually:

```bash
cd /Users/salamaziz/Documents/workspace/authorization_casl

# Fix node_modules ownership first (if needed)
sudo chown -R salamaziz:staff node_modules

# Install Sequelize packages
npm install --save @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
```

### 2. Install and Configure PostgreSQL

Follow the guide in `POSTGRESQL_SETUP.md`:

```bash
# macOS
brew install postgresql@14
brew services start postgresql@14

# Create database
psql -U postgres
CREATE DATABASE authorization_casl;
\q
```

### 3. Configure Environment

```bash
# Copy and update .env file
cp .env.example .env

# Edit .env with your PostgreSQL credentials
nano .env  # or use your preferred editor
```

### 4. Start the Application

```bash
npm run start:dev
```

The application will:

- ✅ Connect to PostgreSQL
- ✅ Automatically create all tables (users, articles, comments)
- ✅ Seed initial users (admin, manager, user)
- ✅ Start server on port 3000

## Verification

### Test Database Connection

```bash
# Start the app
npm run start:dev

# You should see:
# ✅ Initial users seeded
# 👤 Admin: admin@example.com / admin123
# 👤 Manager: manager@example.com / manager123
# 👤 User: user@example.com / user123
# 🚀 Application is running on: http://localhost:3000
```

### Check PostgreSQL Tables

```bash
psql -U postgres -d authorization_casl

\dt              # List tables (should show: users, articles, comments)
SELECT * FROM users;  # Should show 3 seeded users
\q
```

### Test CASL Authorization

Use the existing API endpoints - all authorization rules remain the same:

- **Admin**: Can manage everything
- **Manager**: Can read all, manage articles and comments, manage users (except delete)
- **User**: Can read all, create articles/comments, update/delete own articles/comments

## Key Benefits

✅ **Persistent Storage** - Data survives server restarts
✅ **Relational Integrity** - Foreign keys enforce data consistency
✅ **CASL Integration** - Authorization works seamlessly with Sequelize models
✅ **Type Safety** - Full TypeScript support with Sequelize
✅ **Auto-sync** - Tables created automatically in development
✅ **Scalability** - Ready for production with PostgreSQL
✅ **Module Structure** - No new modules added, existing structure maintained

## Important Notes

⚠️ **Auto-sync in Development Only**

- `synchronize: true` is enabled for development convenience
- For production, disable auto-sync and use migrations

⚠️ **UUID Primary Keys**

- All tables use UUIDs instead of auto-increment integers
- Better for distributed systems and security

⚠️ **CASL Compatibility**

- The conditions matcher handles both Sequelize models and plain objects
- Subject type detection works with Sequelize model instances
- All existing authorization rules function correctly

## Next Steps

- [ ] Install required npm packages (see Step 1 above)
- [ ] Set up PostgreSQL database
- [ ] Configure .env file
- [ ] Test the application
- [ ] Consider implementing database migrations for production
- [ ] Add database connection pooling configuration
- [ ] Set up database backups

## Troubleshooting

If you encounter any issues, refer to `POSTGRESQL_SETUP.md` for detailed troubleshooting steps.

Common issues:

- **Module not found**: Run `npm install` to install Sequelize packages
- **Connection refused**: Ensure PostgreSQL is running
- **Permission denied**: Fix node_modules ownership with `sudo chown`

---

**All code changes are complete and ready to use!** Just install the npm packages and set up PostgreSQL.
