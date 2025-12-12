# Database Setup Guide

## 🗄️ Database Setup Steps

### Option 1: Using Docker Compose (Recommended)

```bash
cd backend
docker-compose up -d
```

This will:
- Start PostgreSQL on port 5432
- Create database automatically
- Run migrations automatically

### Option 2: Manual PostgreSQL Setup

1. **Install PostgreSQL** (if not installed)
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # macOS
   brew install postgresql
   ```

2. **Create Database and User**
   ```bash
   sudo -u postgres psql
   ```
   
   Then in PostgreSQL:
   ```sql
   CREATE USER taskmanager WITH PASSWORD 'taskmanager123';
   CREATE DATABASE taskmanager OWNER taskmanager;
   GRANT ALL PRIVILEGES ON DATABASE taskmanager TO taskmanager;
   \q
   ```

3. **Update .env file**
   ```env
   DATABASE_URL="postgresql://taskmanager:taskmanager123@localhost:5432/taskmanager?schema=public"
   ```

4. **Run Migrations**
   ```bash
   cd backend
   npm run migrate
   ```

5. **Seed Database (Optional)**
   ```bash
   npm run seed
   ```

## ✅ Verify Database Connection

```bash
cd backend
npx prisma studio
```

Should open Prisma Studio in browser at http://localhost:5555

## 🔧 Troubleshooting

### Error: "Environment variable not found: DATABASE_URL"
**Solution**: Make sure `.env` file exists in `backend/` directory with `DATABASE_URL` set.

### Error: "Connection refused"
**Solution**: 
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify connection string in `.env`
- Check PostgreSQL is listening on port 5432

### Error: "Database does not exist"
**Solution**: Create the database first (see Option 2 above)

## 📝 Quick Setup Script

```bash
cd backend

# 1. Create .env (already done)
# 2. Start PostgreSQL (Docker or local)
docker-compose up -d

# 3. Generate Prisma Client
npm run prisma:generate

# 4. Run migrations
npm run migrate

# 5. Seed database
npm run seed

# 6. Start backend
npm run dev
```

