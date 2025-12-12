# Step-by-Step Setup Guide

## 🚀 Complete Setup (Run These Commands in Order)

### Step 1: Check Current Directory
```bash
cd "/home/oracle/Desktop/work/Assignment/Task Manager/backend"
pwd
# Should show: .../Task Manager/backend
```

### Step 2: Verify .env File Exists
```bash
cat .env
# Should show DATABASE_URL and other variables
```

If `.env` is missing, it's already created. If you need to recreate:
```bash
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
```

### Step 3: Start PostgreSQL Database

**Option A: Using Docker (Easiest)**
```bash
docker-compose up -d
```

Wait for it to start, then check:
```bash
docker-compose ps
# Should show postgres container running
```

**Option B: Using Local PostgreSQL**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# If not running, start it
sudo systemctl start postgresql

# Create database and user
sudo -u postgres psql << EOF
CREATE USER taskmanager WITH PASSWORD 'taskmanager123';
CREATE DATABASE taskmanager OWNER taskmanager;
GRANT ALL PRIVILEGES ON DATABASE taskmanager TO taskmanager;
\q
EOF
```

### Step 4: Generate Prisma Client
```bash
npm run prisma:generate
```

Expected output:
```
✔ Generated Prisma Client
```

### Step 5: Run Database Migrations
```bash
npm run migrate
```

Expected output:
```
✔ Migration applied successfully
```

### Step 6: (Optional) Seed Database with Sample Data
```bash
npm run seed
```

Expected output:
```
Seeding database...
Created user: demo@example.com
Created 5 sample tasks
Seeding completed!
```

### Step 7: Test Prisma Studio
```bash
npx prisma studio
```

This should:
- Open browser at http://localhost:5555
- Show User and Task tables
- Allow you to view/edit data

**Press Ctrl+C to stop Prisma Studio**

### Step 8: Start Backend Server
```bash
npm run dev
```

Expected output:
```
[INFO] Server is running on port 3000
```

**Keep this terminal open!**

### Step 9: Start Frontend (New Terminal)
Open a NEW terminal window:
```bash
cd "/home/oracle/Desktop/work/Assignment/Task Manager/frontend"
npm run dev
```

Expected output:
```
- ready started server on 0.0.0.0:3001
- Local: http://localhost:3001
```

## ✅ Verification Checklist

After running all steps, verify:

- [ ] PostgreSQL is running (check with `docker-compose ps` or `sudo systemctl status postgresql`)
- [ ] Prisma Client generated (`ls node_modules/.prisma/client`)
- [ ] Migrations applied (`ls prisma/migrations`)
- [ ] Backend running on port 3000 (check terminal output)
- [ ] Frontend running on port 3001 (check terminal output)
- [ ] Can access http://localhost:3001 in browser
- [ ] Can register a new user

## 🐛 Troubleshooting

### Error: "Prisma Client not generated"
```bash
npm run prisma:generate
```

### Error: "Migration failed"
```bash
# Reset and re-run migrations
npm run migrate:reset
npm run migrate
```

### Error: "Cannot connect to database"
1. Check PostgreSQL is running:
   ```bash
   docker-compose ps
   # OR
   sudo systemctl status postgresql
   ```

2. Test connection:
   ```bash
   psql -h localhost -U taskmanager -d taskmanager
   # Password: taskmanager123
   ```

3. Check DATABASE_URL in .env matches your setup

### Error: "Port 3000 already in use"
```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9
# OR change PORT in .env
```

## 📝 Quick Command Reference

```bash
# All-in-one setup (if Docker is available)
cd backend
docker-compose up -d          # Start database
npm run prisma:generate      # Generate client
npm run migrate              # Run migrations
npm run seed                 # Add sample data
npm run dev                  # Start backend

# In another terminal:
cd frontend
npm run dev                  # Start frontend
```

