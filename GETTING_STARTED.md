# Getting Started - 5 Minutes to Authorization Mastery

This guide will get you up and running with the NestJS CASL Authorization API in under 5 minutes.

## Step 1: Install Dependencies (1 minute)

```bash
cd authorization_casl
npm install
```

## Step 2: Set Up Environment (30 seconds)

```bash
# Copy the example environment file
cp .env.example .env

# The defaults work fine for development
# No need to edit unless you want to change the port or JWT secret
```

## Step 3: Start the Server (30 seconds)

```bash
npm run start:dev
```

Wait for the output:
```
✅ Initial users seeded
👤 Admin: admin@example.com / admin123
👤 Manager: manager@example.com / manager123
👤 User: user@example.com / user123
🚀 Application is running on: http://localhost:3000
```

## Step 4: Test the API (1 minute)

Open a new terminal and run:

```bash
chmod +x quick-test.sh
./quick-test.sh
```

You should see green checkmarks indicating everything works! ✅

## Step 5: Make Your First API Call (1 minute)

### Login as Admin
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

Copy the `access_token` from the response.

### Get Your Profile
```bash
curl http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

Replace `YOUR_ACCESS_TOKEN_HERE` with the token you copied.

### Create an Article
```bash
curl -X POST http://localhost:3000/articles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -d '{"title":"My First Article","content":"This is my first article with CASL authorization!","published":true}'
```

### Get All Articles
```bash
curl http://localhost:3000/articles \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

## 🎉 Success!

You now have a working authorization API! Here's what you just did:

1. ✅ Authenticated with JWT
2. ✅ Retrieved your user profile
3. ✅ Created a resource (article)
4. ✅ Retrieved resources with authorization

## What's Next?

### 1. Explore the API (10 minutes)
Open `test-examples.http` in VS Code with the [REST Client extension](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) to test all endpoints interactively.

### 2. Understand the Authorization (15 minutes)
Read `API_GUIDE.md` to understand:
- How roles work (Admin, Manager, User)
- How permissions are defined
- How CASL enforces authorization

### 3. Experiment with Permissions (20 minutes)

Try these scenarios to see authorization in action:

**Scenario 1: User can only edit their own articles**
```bash
# Login as user
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"user123"}' | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

# Create an article
ARTICLE=$(curl -s -X POST http://localhost:3000/articles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"User Article","content":"Test","published":true}')

ARTICLE_ID=$(echo $ARTICLE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Update it (should work)
curl -X PATCH http://localhost:3000/articles/$ARTICLE_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Updated by Owner"}'
```

**Scenario 2: User cannot manage other users**
```bash
# This should return 403 Forbidden
curl -X DELETE http://localhost:3000/users/1 \
  -H "Authorization: Bearer $TOKEN"
```

**Scenario 3: Admin can do everything**
```bash
# Login as admin
ADMIN_TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

# Admin can delete users (should work)
curl -X DELETE http://localhost:3000/users/4 \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Admin can update any article (should work)
curl -X PATCH http://localhost:3000/articles/$ARTICLE_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"title":"Updated by Admin"}'
```

### 4. Explore the Code (30 minutes)

Key files to understand:

1. **`src/casl/casl-ability.factory.ts`** - Where permissions are defined
2. **`src/casl/policies.guard.ts`** - How permissions are enforced
3. **`src/articles/articles.controller.ts`** - How to use `@CheckPolicies` decorator
4. **`src/auth/jwt.strategy.ts`** - How JWT authentication works

### 5. Build the Frontend (2-3 hours)

Now that you understand the backend, build a React frontend in the `auth_casl` project!

Check `PROJECT_SUMMARY.md` for frontend requirements and suggestions.

## Common Issues

### Port Already in Use
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run start:dev
```

### Permission Denied (node_modules)
```bash
# Fix permissions
sudo chown -R $USER:$USER node_modules
```

### Cannot Execute quick-test.sh
```bash
# Make it executable
chmod +x quick-test.sh
```

## Quick Reference

### Pre-Seeded Users

| Email | Password | Role | Can Do |
|-------|----------|------|---------|
| admin@example.com | admin123 | Admin | Everything |
| manager@example.com | manager123 | Manager | Manage content |
| user@example.com | user123 | User | Own content only |

### Key Endpoints

```
GET    /                              # Welcome & API overview
POST   /auth/register                 # Register new user
POST   /auth/login                    # Login
GET    /auth/profile                  # Get current user
GET    /users                         # List users
GET    /articles                      # List articles
POST   /articles                      # Create article
PATCH  /articles/:id                  # Update article
DELETE /articles/:id                  # Delete article
GET    /articles/:articleId/comments  # List comments
POST   /articles/:articleId/comments  # Create comment
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not logged in)
- `403` - Forbidden (no permission)
- `404` - Not Found

## Documentation Files

- **`README.md`** - Project overview
- **`API_GUIDE.md`** - Complete API documentation
- **`PROJECT_SUMMARY.md`** - Architecture & next steps
- **`GETTING_STARTED.md`** - This file
- **`test-examples.http`** - Interactive API tests

## Need Help?

1. Check the error message carefully
2. Review `API_GUIDE.md` for endpoint details
3. Look at `test-examples.http` for working examples
4. Examine the code in `src/` to understand the flow

## Ready to Learn More?

Read `PROJECT_SUMMARY.md` to understand:
- How CASL works under the hood
- Permission matrix for all roles
- How to extend the system
- Frontend development guide

---

**You're all set!** 🎉 

Start experimenting, break things, and learn by doing. Authorization is a critical skill for any backend developer, and you now have a solid foundation to build upon.

Happy coding! 🚀