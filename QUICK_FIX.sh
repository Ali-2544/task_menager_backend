#!/bin/bash

# Quick Fix Script for Prisma Setup
# Run this script: bash QUICK_FIX.sh

echo "🚀 Starting Prisma Setup..."

# Step 1: Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Creating it..."
    cat > .env << 'EOF'
DATABASE_URL="postgresql://taskmanager:taskmanager123@localhost:5432/taskmanager?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="your-super-secret-refresh-token-key-change-in-production"
REFRESH_TOKEN_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
CORS_ORIGIN="http://localhost:3001"
EOF
    echo "✅ .env file created"
else
    echo "✅ .env file exists"
fi

# Step 2: Start PostgreSQL with Docker
echo ""
echo "📦 Starting PostgreSQL database..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Step 3: Generate Prisma Client
echo ""
echo "🔧 Generating Prisma Client..."
npm run prisma:generate

# Step 4: Run migrations
echo ""
echo "📊 Running database migrations..."
npm run migrate

# Step 5: Seed database (optional)
echo ""
read -p "Do you want to seed the database with sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 Seeding database..."
    npm run seed
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start backend: npm run dev"
echo "2. In another terminal, start frontend: cd ../frontend && npm run dev"
echo "3. Open http://localhost:3001 in browser"

