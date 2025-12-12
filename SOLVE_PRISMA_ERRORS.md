# How to Solve Prisma Errors - Step by Step

## 🔍 Current Status
- ✅ Prisma Client generated
- ✅ .env file exists with DATABASE_URL
- ❌ Database not running (PostgreSQL not accessible)

## 🚀 Solution: Choose One Option

### Option 1: Install and Use Docker (Recommended)

**Step 1: Install Docker**
```bash
sudo snap install docker
# OR
sudo apt-get update
sudo apt-get install docker.io docker-compose
```

**Step 2: Start Database**
```bash
cd "/home/oracle/Desktop/work/Assignment/Task Manager/backend"
docker-compose up -d
```

**Step 3: Run Migrations**
```bash
npm run migrate
```

**Step 4: Start Backend**
```bash
npm run dev
```

---

### Option 2: Use Local PostgreSQL (If Already Installed)

**Step 1: Check if PostgreSQL is Installed**
```bash
which psql
sudo systemctl status postgresql
```

**Step 2: If NOT Installed, Install PostgreSQL**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
```

**Step 3: Start PostgreSQL Service**
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Step 4: Create Database and User**
```bash
sudo -u postgres psql << 'EOF'
CREATE USER taskmanager WITH PASSWORD 'taskmanager123';
CREATE DATABASE taskmanager OWNER taskmanager;
GRANT ALL PRIVILEGES ON DATABASE taskmanager TO taskmanager;
\q
EOF
```

**Step 5: Test Connection**
```bash
psql -h localhost -U taskmanager -d taskmanager
# Password: taskmanager123
# Type \q to exit
```

**Step 6: Run Migrations**
```bash
cd "/home/oracle/Desktop/work/Assignment/Task Manager/backend"
npm run migrate
```

**Step 7: Start Backend**
```bash
npm run dev
```

---

### Option 3: Use SQLite (Simplest - No Installation Needed)

**Step 1: Update .env**
```bash
cd "/home/oracle/Desktop/work/Assignment/Task Manager/backend"
```

Edit `.env` file, change:
```
DATABASE_URL="postgresql://taskmanager:taskmanager123@localhost:5432/taskmanager?schema=public"
```

To:
```
DATABASE_URL="file:./dev.db"
```

**Step 2: Update Prisma Schema**
Edit `prisma/schema.prisma`, change:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

To:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

**Step 3: Run Migrations**
```bash
npm run migrate
```

**Step 4: Start Backend**
```bash
npm run dev
```

---

## 📋 Commands to Run (Choose Your Option Above First)

### After Database is Running:

```bash
# 1. Navigate to backend
cd "/home/oracle/Desktop/work/Assignment/Task Manager/backend"

# 2. Generate Prisma Client (already done, but safe to run again)
npm run prisma:generate

# 3. Create and run migrations
npm run migrate

# 4. (Optional) Seed database with sample data
npm run seed

# 5. Test Prisma Studio
npx prisma studio
# Opens at http://localhost:5555

# 6. Start backend server
npm run dev
# Runs on http://localhost:3000
```

---

## ✅ Verification

After running migrations, verify:

1. **Check migrations were created:**
   ```bash
   ls prisma/migrations
   # Should show migration folders
   ```

2. **Test Prisma Studio:**
   ```bash
   npx prisma studio
   ```
   Should open browser showing User and Task tables

3. **Check backend starts:**
   ```bash
   npm run dev
   ```
   Should show: "Server is running on port 3000"

---

## 🐛 Common Errors and Fixes

### Error: "Can't reach database server"
**Fix**: Database is not running. Choose one of the options above to start it.

### Error: "Database does not exist"
**Fix**: Create the database (see Option 2, Step 4)

### Error: "Authentication failed"
**Fix**: Check username/password in `.env` matches database user

### Error: "Migration failed"
**Fix**: 
```bash
npm run migrate:reset  # Reset database
npm run migrate        # Run migrations again
```

---

## 🎯 Quick Decision Guide

- **Have Docker?** → Use Option 1 (Docker)
- **Have PostgreSQL installed?** → Use Option 2 (Local PostgreSQL)
- **Want simplest setup?** → Use Option 3 (SQLite - but requires schema change)

---

## 📞 Next Steps After Database is Running

1. ✅ Database running
2. ✅ Migrations applied
3. ✅ Backend starts successfully
4. Start frontend in another terminal:
   ```bash
   cd "/home/oracle/Desktop/work/Assignment/Task Manager/frontend"
   npm run dev
   ```
5. Open browser: http://localhost:3001
6. Test registration!

