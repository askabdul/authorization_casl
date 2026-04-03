# NestJS CASL Authorization API - Complete Guide

A minimal yet comprehensive authorization system built with NestJS and CASL to demonstrate role-based and attribute-based access control.

## 🎯 Overview

This application demonstrates:
- **JWT Authentication**
- **Role-Based Access Control (RBAC)** using CASL
- **Attribute-Based Access Control (ABAC)** - users can only modify their own resources
- Three roles: **Admin**, **Manager**, and **User**

## 🏗️ Architecture

### Entities
1. **User** - Users with roles (Admin, Manager, User)
2. **Article** - Blog articles with authors
3. **Comment** - Comments on articles

### Roles & Permissions

#### Admin
- ✅ Can do **everything** (manage all resources)

#### Manager
- ✅ Read all resources
- ✅ Create, update, delete all articles
- ✅ Manage all comments
- ❌ Cannot manage users

#### User
- ✅ Read all resources
- ✅ Create articles and comments
- ✅ Update/delete **only their own** articles and comments
- ❌ Cannot manage other users' content

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Run the Application

```bash
npm run start:dev
```

The server will start on `http://localhost:3000`

### Seeded Users

The application comes with three pre-configured users:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | Admin |
| manager@example.com | manager123 | Manager |
| user@example.com | user123 | User |

## 📚 API Endpoints

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "New User",
  "role": "user"  // optional, defaults to "user"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "admin@example.com",
    "name": "Admin User",
    "role": "admin"
  }
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <access_token>
```

### Users

#### List All Users (Requires: Read permission)
```http
GET /users
Authorization: Bearer <access_token>
```

#### Get User (Requires: Read permission)
```http
GET /users/:id
Authorization: Bearer <access_token>
```

#### Create User (Requires: Admin only)
```http
POST /users
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "another@example.com",
  "password": "password123",
  "name": "Another User",
  "role": "manager"
}
```

#### Delete User (Requires: Admin only)
```http
DELETE /users/:id
Authorization: Bearer <access_token>
```

### Articles

#### List All Articles
```http
GET /articles
Authorization: Bearer <access_token>
```

#### Get Article
```http
GET /articles/:id
Authorization: Bearer <access_token>
```

#### Create Article (Any authenticated user)
```http
POST /articles
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "My First Article",
  "content": "This is the content of my article",
  "published": true
}
```

#### Update Article (Owner or Manager/Admin)
```http
PATCH /articles/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

#### Delete Article (Owner or Manager/Admin)
```http
DELETE /articles/:id
Authorization: Bearer <access_token>
```

### Comments

#### List Comments for Article
```http
GET /articles/:articleId/comments
Authorization: Bearer <access_token>
```

#### Get Comment
```http
GET /articles/:articleId/comments/:id
Authorization: Bearer <access_token>
```

#### Create Comment
```http
POST /articles/:articleId/comments
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Great article!"
}
```

#### Update Comment (Owner or Manager/Admin)
```http
PATCH /articles/:articleId/comments/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Updated comment"
}
```

#### Delete Comment (Owner or Manager/Admin)
```http
DELETE /articles/:articleId/comments/:id
Authorization: Bearer <access_token>
```

## 🧪 Testing the Authorization Flow

### Test 1: User can only edit their own articles

1. Login as User:
```bash
POST /auth/login
{ "email": "user@example.com", "password": "user123" }
```

2. Create an article:
```bash
POST /articles
{ "title": "My Article", "content": "My content...", "published": true }
```

3. Try to update it (should work):
```bash
PATCH /articles/1
{ "title": "Updated Title" }
```

4. Login as another user and try to update the same article (should fail with 403 Forbidden)

### Test 2: Manager can edit any article

1. Login as Manager:
```bash
POST /auth/login
{ "email": "manager@example.com", "password": "manager123" }
```

2. Update any article (should work):
```bash
PATCH /articles/1
{ "title": "Manager Updated This" }
```

### Test 3: Admin can do everything

1. Login as Admin:
```bash
POST /auth/login
{ "email": "admin@example.com", "password": "admin123" }
```

2. Create/update/delete any resource (all should work)

## 🔑 Key Concepts

### CASL Ability Factory

Located in `src/casl/casl-ability.factory.ts`, this defines all permissions:

```typescript
// Admin can do everything
if (user.role === Role.Admin) {
  can(Action.Manage, 'all');
}

// User can update their own articles
can(Action.Update, Article, { authorId: user.id });
```

### CheckPolicies Decorator

Used for declarative authorization:

```typescript
@CheckPolicies((ability) => ability.can(Action.Create, Article))
create(@Body() dto: CreateArticleDto) {
  // ...
}
```

### Manual Ability Checks

For resource-specific checks:

```typescript
const article = this.articlesService.findOne(id);
const ability = this.caslAbilityFactory.createForUser(user);

if (!ability.can(Action.Update, article)) {
  throw new ForbiddenException();
}
```

## 📁 Project Structure

```
src/
├── auth/              # Authentication module (JWT)
├── casl/              # CASL authorization logic
├── users/             # Users module
├── articles/          # Articles module
├── comments/          # Comments module
├── common/            # Shared decorators, enums
├── app.module.ts      # Root module
└── main.ts            # Application entry point
```

## 🎓 Learning Points

1. **Authentication vs Authorization**
   - Authentication (JWT): Who you are
   - Authorization (CASL): What you can do

2. **Role-Based Access Control (RBAC)**
   - Define permissions per role
   - Simple to understand and implement

3. **Attribute-Based Access Control (ABAC)**
   - Check resource attributes (e.g., `authorId`)
   - More flexible than pure RBAC

4. **CASL Advantages**
   - Declarative permission definition
   - Type-safe
   - Easy to test
   - Separates authorization logic from business logic

## 🔧 Environment Variables

Create a `.env` file:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this
FRONTEND_URL=http://localhost:5173
```

## 🚦 Next Steps

1. **Add Database**: Replace in-memory storage with TypeORM/Prisma
2. **Add More Entities**: Organizations, Teams, Projects
3. **Field-Level Permissions**: Control which fields users can read/write
4. **UI Integration**: Build the React frontend in the `auth_casl` project
5. **Audit Logging**: Track who did what and when

## 📖 Additional Resources

- [CASL Documentation](https://casl.js.org/v6/en/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)