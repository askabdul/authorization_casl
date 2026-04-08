#!/bin/bash

# Installation script for PostgreSQL + Sequelize integration
# Run this after fixing node_modules permissions

echo "🔧 PostgreSQL + Sequelize Setup"
echo "================================"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

echo "📦 Step 1: Checking node_modules ownership..."
if [ -d "node_modules" ]; then
    owner=$(ls -ld node_modules | awk '{print $3}')
    current_user=$(whoami)
    
    if [ "$owner" != "$current_user" ]; then
        echo "⚠️  Warning: node_modules is owned by '$owner', not '$current_user'"
        echo "   You may need to run: sudo chown -R $current_user:staff node_modules"
        read -p "   Do you want to fix ownership now? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            sudo chown -R $current_user:staff node_modules
            echo "✅ Ownership fixed!"
        fi
    else
        echo "✅ node_modules ownership is correct"
    fi
fi

echo ""
echo "📦 Step 2: Installing Sequelize packages..."
npm install --save @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore

if [ $? -eq 0 ]; then
    echo "✅ Packages installed successfully!"
else
    echo "❌ Failed to install packages. Please check the error above."
    exit 1
fi

echo ""
echo "🗄️  Step 3: PostgreSQL Database Setup"
echo "   Please ensure PostgreSQL is installed and running."
echo ""
echo "   To install PostgreSQL (macOS):"
echo "   ▶ brew install postgresql@14"
echo "   ▶ brew services start postgresql@14"
echo ""
echo "   To create the database:"
echo "   ▶ psql -U postgres"
echo "   ▶ CREATE DATABASE authorization_casl;"
echo "   ▶ \\q"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "📝 Step 4: Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created from .env.example"
    echo "   ⚠️  Please update .env with your PostgreSQL credentials!"
else
    echo "📝 Step 4: .env file already exists"
    # Check if DB_ variables exist
    if ! grep -q "DB_HOST=" .env; then
        echo "   ⚠️  Adding PostgreSQL configuration to .env..."
        echo "" >> .env
        echo "# PostgreSQL Configuration" >> .env
        echo "DB_HOST=localhost" >> .env
        echo "DB_PORT=5432" >> .env
        echo "DB_USERNAME=postgres" >> .env
        echo "DB_PASSWORD=postgres" >> .env
        echo "DB_NAME=authorization_casl" >> .env
        echo "✅ Database configuration added to .env"
    else
        echo "   ✅ Database configuration already present in .env"
    fi
fi

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📋 Next Steps:"
echo "   1. Ensure PostgreSQL is running"
echo "   2. Create the database: authorization_casl"
echo "   3. Update .env with your PostgreSQL credentials"
echo "   4. Run: npm run start:dev"
echo ""
echo "📚 For detailed instructions, see:"
echo "   - POSTGRESQL_SETUP.md"
echo "   - IMPLEMENTATION_SUMMARY.md"
echo ""
