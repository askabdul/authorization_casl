# NestJS CASL Authorization API

A minimal yet comprehensive authorization system built with **NestJS** and **CASL** to demonstrate role-based and attribute-based access control patterns.

## 🎯 Project Overview

This project is designed as a learning resource for implementing **secure authorization** in modern web applications. It showcases how to effectively use CASL (an isomorphic authorization library) with NestJS to create flexible, maintainable permission systems.

## ✨ Features

- 🔐 **JWT Authentication** - Secure token-based authentication
- 👥 **Role-Based Access Control (RBAC)** - Admin, Manager, and User roles
- 🎯 **Attribute-Based Access Control (ABAC)** - Ownership-based permissions
- 📝 **CASL Integration** - Declarative permission definitions
- 🛡️ **Guard-Based Authorization** - Automatic permission enforcement
- 🏗️ **Clean Architecture** - Modular, scalable structure
- �️ **PostgreSQL + Sequelize** - Production-ready database with ORM

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL (v12 or higher)

### Installation

```bash
# 1. Install Node.js dependencies and set up database
./setup-db.sh

# OR manually:

# Install npm packages
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your PostgreSQL credentials
```

### Database Setup

```bash
# Install PostgreSQL (macOS)
brew install postgresql@14
brew services start postgresql@14

# Create database
psql -U postgres
CREATE DATABASE authorization_casl;
\q

# For detailed instructions, see POSTGRESQL_SETUP.md
```

### Run the Application

```bash
# Development mode with auto-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The server will start on `http://localhost:3000`

### Pre-Seeded Users

The application comes with three test users:

| Role    | Email               | Password   |
| ------- | ------------------- | ---------- |
| Admin   | admin@example.com   | admin123   |
| Manager | manager@example.com | manager123 |
| User    | user@example.com    | user123    |

### Quick Test

Run the automated test script to verify everything works:

```bash
chmod +x quick-test.sh
./quick-test.sh
```

Or test manually with the API:

```bash
# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Use the token from the response
curl http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📚 Documentation

- **[API_GUIDE.md](./API_GUIDE.md)** - Complete API documentation with examples
- **[POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md)** - Database setup and configuration guide
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - PostgreSQL + Sequelize integration details
- **[test-examples.http](./test-examples.http)** - HTTP requests for VS Code REST Client
- **[quick-test.sh](./quick-test.sh)** - Automated test script

## 🏗️ Project Structure

```
src/
├── auth/              # JWT authentication module
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   ├── jwt.strategy.ts
│   └── jwt-auth.guard.ts
├── casl/              # CASL authorization logic
│   ├── casl-ability.factory.ts  # Permission definitions
│   ├── policies.guard.ts        # Authorization guard
│   └── policy-handler.interface.ts
├── users/             # User management
├── articles/          # Article resources
├── comments/          # Comment resources
├── common/            # Shared utilities
│   ├── decorators.ts  # Custom decorators
│   └── enums.ts       # Roles and actions
├── app.module.ts      # Root module
└── main.ts            # Application entry point
```

## 🔑 Key Concepts

### Roles & Permissions

**Admin** (Full Access)

- ✅ Can manage everything (all resources)

**Manager** (Content Moderator)

- ✅ Read all resources
- ✅ Create, update, delete all articles
- ✅ Manage all comments
- ❌ Cannot manage users

**User** (Regular User)

- ✅ Read all resources
- ✅ Create articles and comments
- ✅ Update/delete **only their own** content
- ❌ Cannot modify others' content

### CASL Authorization Flow

1. **Define Abilities** - In `casl-ability.factory.ts`

```typescript
// Admin can do everything
can(Action.Manage, 'all');

// User can update their own articles
can(Action.Update, Article, { authorId: user.id });
```

2. **Apply Guards** - Protect routes with decorators

```typescript
@CheckPolicies((ability) => ability.can(Action.Create, Article))
create(@Body() dto: CreateArticleDto) { ... }
```

3. **Manual Checks** - For resource-specific authorization

```typescript
const article = await this.articlesService.findOne(id);
if (!ability.can(Action.Update, article)) {
  throw new ForbiddenException();
}
```

## 🛠️ Tech Stack

- **[NestJS](https://nestjs.com/)** - Progressive Node.js framework
- **[CASL](https://casl.js.org/)** - Isomorphic authorization library
- **[Passport JWT](http://www.passportjs.org/)** - JWT authentication
- **[bcrypt](https://github.com/kelektiv/node.bcrypt.js)** - Password hashing
- **[class-validator](https://github.com/typestack/class-validator)** - DTO validation
- **TypeScript** - Type-safe development

## 📖 API Endpoints

### Authentication

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/profile` - Get current user profile

### Users

- `GET /users` - List all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create user (Admin only)
- `DELETE /users/:id` - Delete user (Admin only)

### Articles

- `GET /articles` - List all articles
- `GET /articles/:id` - Get article by ID
- `POST /articles` - Create article
- `PATCH /articles/:id` - Update article (Owner/Manager/Admin)
- `DELETE /articles/:id` - Delete article (Owner/Manager/Admin)

### Comments

- `GET /articles/:articleId/comments` - List comments
- `POST /articles/:articleId/comments` - Create comment
- `PATCH /articles/:articleId/comments/:id` - Update comment
- `DELETE /articles/:articleId/comments/:id` - Delete comment

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Quick integration test
./quick-test.sh
```

## 🔄 Next Steps

This is a foundation for learning. Here are some ways to extend it:

1. **Add a Database** - Integrate TypeORM, Prisma, or Mongoose
2. **More Entities** - Add Organizations, Teams, Projects
3. **Field-Level Permissions** - Control which fields users can access
4. **Refresh Tokens** - Implement token refresh mechanism
5. **Rate Limiting** - Add request rate limiting
6. **Audit Logging** - Track who did what and when
7. **React Frontend** - Build UI in the `auth_casl` project
8. **API Documentation** - Add Swagger/OpenAPI

## 🎓 Learning Resources

- [CASL Documentation](https://casl.js.org/v6/en/)
- [NestJS Security](https://docs.nestjs.com/security/authentication)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Authorization Patterns](https://www.osohq.com/academy/authorization-patterns)

## 📝 Environment Variables

Create a `.env` file:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

## 🤝 Contributing

This is a learning project. Feel free to:

- Experiment with different permission models
- Add new features and entities
- Improve the architecture
- Share your learnings

## 📄 License

This project is open source and available for educational purposes.

## 💡 Why This Matters

**Authorization is hard to get right.** This project demonstrates:

- ✅ Separation of authentication and authorization
- ✅ Declarative permission definitions
- ✅ Type-safe authorization logic
- ✅ Testable permission rules
- ✅ Scalable authorization patterns

Use this as a foundation for building secure, maintainable applications from small projects to enterprise systems.

---

**Built with ❤️ for learning secure authorization patterns**

For questions or improvements, check the documentation or explore the code!
