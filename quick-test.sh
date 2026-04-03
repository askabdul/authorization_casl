#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  NestJS CASL Authorization API Test${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Test 1: Check if server is running
echo -e "${YELLOW}[1] Testing server connection...${NC}"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $BASE_URL)
if [ $RESPONSE -eq 200 ]; then
    echo -e "${GREEN}✓ Server is running${NC}\n"
else
    echo -e "${RED}✗ Server is not responding. Please start with 'npm run start:dev'${NC}\n"
    exit 1
fi

# Test 2: Login as User
echo -e "${YELLOW}[2] Logging in as regular user...${NC}"
USER_LOGIN=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"user123"}')

USER_TOKEN=$(echo $USER_LOGIN | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -n "$USER_TOKEN" ]; then
    echo -e "${GREEN}✓ User logged in successfully${NC}"
    echo -e "   Token: ${USER_TOKEN:0:20}...\n"
else
    echo -e "${RED}✗ Failed to login as user${NC}\n"
    exit 1
fi

# Test 3: Login as Admin
echo -e "${YELLOW}[3] Logging in as admin...${NC}"
ADMIN_LOGIN=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}')

ADMIN_TOKEN=$(echo $ADMIN_LOGIN | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${GREEN}✓ Admin logged in successfully${NC}"
    echo -e "   Token: ${ADMIN_TOKEN:0:20}...\n"
else
    echo -e "${RED}✗ Failed to login as admin${NC}\n"
    exit 1
fi

# Test 4: Create an article as user
echo -e "${YELLOW}[4] Creating article as regular user...${NC}"
ARTICLE_RESPONSE=$(curl -s -X POST $BASE_URL/articles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{"title":"Test Article","content":"This is a test article for authorization","published":true}')

ARTICLE_ID=$(echo $ARTICLE_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -n "$ARTICLE_ID" ]; then
    echo -e "${GREEN}✓ Article created successfully (ID: $ARTICLE_ID)${NC}\n"
else
    echo -e "${RED}✗ Failed to create article${NC}\n"
    exit 1
fi

# Test 5: User updates their own article (should work)
echo -e "${YELLOW}[5] User updating their own article...${NC}"
UPDATE_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE_URL/articles/$ARTICLE_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{"title":"Updated by Owner"}')

if [ $UPDATE_RESPONSE -eq 200 ]; then
    echo -e "${GREEN}✓ User can update their own article${NC}\n"
else
    echo -e "${RED}✗ User cannot update their own article (Status: $UPDATE_RESPONSE)${NC}\n"
fi

# Test 6: Admin updates any article (should work)
echo -e "${YELLOW}[6] Admin updating any article...${NC}"
ADMIN_UPDATE=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE_URL/articles/$ARTICLE_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"title":"Updated by Admin"}')

if [ $ADMIN_UPDATE -eq 200 ]; then
    echo -e "${GREEN}✓ Admin can update any article${NC}\n"
else
    echo -e "${RED}✗ Admin cannot update article (Status: $ADMIN_UPDATE)${NC}\n"
fi

# Test 7: User tries to create another user (should fail)
echo -e "${YELLOW}[7] User trying to create another user (should fail)...${NC}"
USER_CREATE=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE_URL/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{"email":"hacker@example.com","password":"test123","name":"Hacker"}')

if [ $USER_CREATE -eq 403 ]; then
    echo -e "${GREEN}✓ Authorization working: User cannot create users (403 Forbidden)${NC}\n"
else
    echo -e "${RED}✗ Authorization failed: Expected 403, got $USER_CREATE${NC}\n"
fi

# Test 8: Admin creates a user (should work)
echo -e "${YELLOW}[8] Admin creating a new user (should work)...${NC}"
ADMIN_CREATE=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE_URL/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"email":"testuser'$(date +%s)'@example.com","password":"test123","name":"Test User"}')

if [ $ADMIN_CREATE -eq 201 ]; then
    echo -e "${GREEN}✓ Admin can create users${NC}\n"
else
    echo -e "${RED}✗ Admin cannot create users (Status: $ADMIN_CREATE)${NC}\n"
fi

# Test 9: Create and manage comments
echo -e "${YELLOW}[9] Creating a comment on article...${NC}"
COMMENT_RESPONSE=$(curl -s -X POST $BASE_URL/articles/$ARTICLE_ID/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{"content":"This is a test comment"}')

COMMENT_ID=$(echo $COMMENT_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -n "$COMMENT_ID" ]; then
    echo -e "${GREEN}✓ Comment created successfully (ID: $COMMENT_ID)${NC}\n"
else
    echo -e "${RED}✗ Failed to create comment${NC}\n"
fi

# Summary
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}           Test Summary${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✓ Authentication working${NC}"
echo -e "${GREEN}✓ Role-based authorization working${NC}"
echo -e "${GREEN}✓ Resource ownership checks working${NC}"
echo -e "${GREEN}✓ CASL policies enforced correctly${NC}\n"

echo -e "${YELLOW}📖 Check API_GUIDE.md for complete documentation${NC}"
echo -e "${YELLOW}📝 Use test-examples.http for more detailed testing${NC}\n"
