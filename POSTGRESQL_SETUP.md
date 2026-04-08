# PostgreSQL Setup Guide

This application now uses PostgreSQL with Sequelize ORM for data persistence instead of in-memory storage.

## Prerequisites

1. **PostgreSQL** - Install PostgreSQL on your system:
   - **macOS**: `brew install postgresql@14` or use [Postgres.app](https://postgresapp.com/)
   - **Ubuntu/Debian**: `sudo apt-get install postgresql postgresql-contrib`
   - **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)

2. **Node.js Dependencies** - Install the required packages:
   ```bash
   npm install @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
   ```

## Database Setup

### 1. Start PostgreSQL Service

**macOS**:

```bash
brew services start postgresql@14
# OR if using Postgres.app, just launch the application
```

**Ubuntu/Linux**:

```bash
sudo service postgresql start
```

**Windows**:
PostgreSQL should start automatically after installation, or use the Services panel.

### 2. Create Database

Connect to PostgreSQL and create the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE authorization_casl;

# Exit psql
\q
```

## Configuration

### 1. Environment Variables

Copy the example environment file and update it:

```bash
cp .env.example .env
```

Update the `.env` file with your PostgreSQL credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=authorization_casl
```

### 2. Connection Details

The application connects to PostgreSQL using these settings (from `src/app.module.ts`):

- **Host**: localhost (default)
- **Port**: 5432 (default PostgreSQL port)
- **Database**: authorization_casl
- **Auto-sync**: Enabled (automatically creates tables based on models)

## Database Schema

The application automatically creates the following tables:

### Users Table

- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password` (String, Hashed)
- `name` (String)
- `role` (Enum: Admin, Manager, User)
- `createdAt` (Timestamp)

### Articles Table

- `id` (UUID, Primary Key)
- `title` (String)
- `content` (Text)
- `authorId` (UUID, Foreign Key -> Users)
- `published` (Boolean)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Comments Table

- `id` (UUID, Primary Key)
- `content` (Text)
- `articleId` (UUID, Foreign Key -> Articles)
- `authorId` (UUID, Foreign Key -> Users)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

## Running the Application

1. **Install dependencies** (if you haven't already):

   ```bash
   npm install
   ```

2. **Start the application**:
   ```bash
   npm run start:dev
   ```

The application will:

- Connect to PostgreSQL
- Automatically create/sync database tables
- Seed initial users (admin, manager, regular user)
- Start the server on port 3000

## Default Seeded Users

The application seeds these users on first run:

| Email               | Password   | Role    |
| ------------------- | ---------- | ------- |
| admin@example.com   | admin123   | Admin   |
| manager@example.com | manager123 | Manager |
| user@example.com    | user123    | User    |

## CASL Authorization Integration

The CASL authorization system is fully integrated with Sequelize models:

- **Sequelize Models**: All entities (User, Article, Comment) are now Sequelize models
- **Conditions Matcher**: Updated to handle Sequelize model instances properly
- **Subject Type Detection**: Enhanced to work with Sequelize model constructors
- **Relationships**: Properly defined with decorators (`@BelongsTo`, `@HasMany`, `@ForeignKey`)

### How it Works

1. **Model Instances**: When you fetch data from the database, you get Sequelize model instances
2. **CASL Checks**: The authorization guards check permissions using these model instances
3. **Condition Matching**: CASL can check field conditions (e.g., `authorId`) on Sequelize models
4. **Type Detection**: CASL correctly identifies whether an object is a User, Article, or Comment

Example authorization check:

```typescript
// In a controller
const article = await this.articlesService.findOne(id);

// CASL checks if user can update this specific article
// For regular users, this checks if article.authorId === user.id
this.caslAbilityFactory.createForUser(user).can(Action.Update, article);
```

## Troubleshooting

### Connection Error: ECONNREFUSED

**Issue**: Cannot connect to PostgreSQL
**Solution**:

1. Ensure PostgreSQL is running: `brew services list` (macOS) or `sudo service postgresql status` (Linux)
2. Check connection settings in `.env` file
3. Verify PostgreSQL is listening on port 5432

### Permission Denied

**Issue**: Cannot create database or tables
**Solution**:

1. Check user permissions in PostgreSQL
2. Grant necessary privileges:
   ```sql
   GRANT ALL PRIVILEGES ON DATABASE authorization_casl TO postgres;
   ```

### Module Not Found: @nestjs/sequelize

**Issue**: Missing dependencies
**Solution**:

```bash
npm install @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
```

### Database Already Exists

**Issue**: Database exists but tables are missing
**Solution**: The application uses `synchronize: true` which automatically creates/updates tables. Just restart the application.

## Production Considerations

⚠️ **Important**: Before deploying to production:

1. **Disable Auto-Sync**: Set `synchronize: false` in `app.module.ts`
2. **Use Migrations**: Implement proper database migrations instead of auto-sync
3. **Environment Variables**: Use secure values for all credentials
4. **Connection Pooling**: Configure appropriate pool settings for your load
5. **SSL/TLS**: Enable SSL for database connections
6. **Backup Strategy**: Implement regular database backups

## Next Steps

- Create database migrations using Sequelize CLI
- Add database indexes for better query performance
- Implement connection pooling configuration
- Set up database backup and recovery procedures
- Configure read replicas for scaling (if needed)

## Additional Resources

- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [NestJS Sequelize Documentation](https://docs.nestjs.com/techniques/database#sequelize-integration)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [CASL Documentation](https://casl.js.org/v6/en/)
