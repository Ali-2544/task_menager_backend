# Task Manager Backend API

A production-ready Task Management backend API built with Node.js, TypeScript, Express.js, Prisma, and PostgreSQL.

## 🚀 Tech Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript (strict mode)
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Validation**: Zod
- **Authentication**: JWT (access + refresh tokens)
- **Password Hashing**: bcrypt
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/      # Request handlers
│   ├── services/         # Business logic
│   ├── routes/          # Route definitions
│   ├── middlewares/     # Express middlewares
│   ├── validators/      # Zod validation schemas
│   ├── utils/           # Utility functions
│   ├── types/           # TypeScript type definitions
│   ├── tests/           # Test files
│   └── index.ts         # Application entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Database seed script
├── package.json
├── tsconfig.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🗄️ Database Schema

### User Model
```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String   (hashed)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  tasks     Task[]
}
```

### Task Model
```prisma
model Task {
  id          String     @id @default(uuid())
  title       String
  description String?
  status      TaskStatus @default(PENDING)
  dueDate     DateTime?
  userId      String
  position    Int        @default(0)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  user        User       @relation(fields: [userId], references: [id])
}

enum TaskStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
}
```

## 🛠️ Setup & Installation

### Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose (for containerized setup)
- PostgreSQL 16+ (if running locally without Docker)

### Option 1: Docker Setup (Recommended)

1. **Clone the repository and navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration if needed.

3. **Start services with Docker Compose**
   ```bash
   docker-compose up -d
   ```
   This will:
   - Start PostgreSQL database
   - Build and start the application
   - Run database migrations automatically
   - Seed the database with demo data

4. **View logs**
   ```bash
   docker-compose logs -f app
   ```

5. **Stop services**
   ```bash
   docker-compose down
   ```

### Option 2: Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your PostgreSQL connection string:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager?schema=public"
   ```

3. **Generate Prisma Client**
   ```bash
   npm run prisma:generate
   ```

4. **Run database migrations**
   ```bash
   npm run migrate
   ```

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`

## 📝 API Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt-access-token"
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt-access-token"
  }
}
```

#### Refresh Token
```http
POST /auth/refresh
```

**Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "token": "new-jwt-access-token"
  }
}
```

### Tasks (All require authentication)

#### Get All Tasks
```http
GET /tasks?status=pending&search=project&page=1&limit=10&sortBy=dueDate&sortOrder=asc
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): `pending`, `in-progress`, `completed`
- `search` (optional): Search in title and description
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50, max: 100)
- `sortBy` (optional): `dueDate`, `createdAt`, `position` (default: `position`)
- `sortOrder` (optional): `asc`, `desc` (default: `asc`)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "Complete project",
        "description": "Finish the task management project",
        "status": "PENDING",
        "dueDate": "2024-12-31T00:00:00.000Z",
        "position": 0,
        "userId": "uuid",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

#### Get Task by ID
```http
GET /tasks/:id
Authorization: Bearer <token>
```

#### Create Task
```http
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Task",
  "description": "Task description",
  "status": "pending",
  "dueDate": "2024-12-31T00:00:00.000Z",
  "position": 0
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "uuid",
    "title": "New Task",
    "description": "Task description",
    "status": "PENDING",
    "dueDate": "2024-12-31T00:00:00.000Z",
    "position": 0,
    "userId": "uuid",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Update Task (PUT - Full Update)
```http
PUT /tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Task",
  "description": "Updated description",
  "status": "in-progress",
  "dueDate": "2024-12-31T00:00:00.000Z",
  "position": 5
}
```

#### Update Task (PATCH - Partial Update)
```http
PATCH /tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "completed",
  "position": 10
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": "uuid",
    "title": "Updated Task",
    "status": "COMPLETED",
    "position": 10,
    ...
  }
}
```

#### Delete Task
```http
DELETE /tasks/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## 🧪 Testing

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage
```bash
npm run test:coverage
```

### Run unit tests only
```bash
npm test -- --testPathPattern=unit
```

### Run integration tests only
```bash
npm test -- --testPathPattern=integration
```

## 📦 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run migrate` - Run database migrations
- `npm run migrate:deploy` - Deploy migrations (for production)
- `npm run migrate:reset` - Reset database and run migrations
- `npm run seed` - Seed database with demo data
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting errors
- `npm run format` - Format code with Prettier
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## 🔒 Security Features

- JWT-based authentication with access and refresh tokens
- Refresh tokens stored in HttpOnly cookies
- Password hashing with bcrypt (10 salt rounds)
- Rate limiting on authentication endpoints (5 requests per 15 minutes)
- Input validation with Zod schemas
- CORS configuration
- Secure cookie settings in production

## 🐳 Docker Commands

### Build and start services
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f app
docker-compose logs -f postgres
```

### Stop services
```bash
docker-compose down
```

### Stop and remove volumes (clean database)
```bash
docker-compose down -v
```

### Rebuild containers
```bash
docker-compose up -d --build
```

## 📋 Example API Calls (cURL)

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Tasks
```bash
curl -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Task
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project",
    "description": "Finish the task management project",
    "status": "pending",
    "dueDate": "2024-12-31T00:00:00.000Z"
  }'
```

### Update Task (PATCH)
```bash
curl -X PATCH http://localhost:3000/tasks/TASK_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in-progress",
    "position": 5
  }'
```

### Delete Task
```bash
curl -X DELETE http://localhost:3000/tasks/TASK_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🔑 Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager?schema=public"

# JWT Secrets
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="your-super-secret-refresh-token-key-change-in-production"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN="http://localhost:3000"
```

## 🎯 Acceptance Criteria Checklist

- ✅ Running `docker-compose up` starts app + postgres and migrations run successfully
- ✅ POST /auth/register -> returns 201 user + token
- ✅ POST /auth/login -> returns token usable for GET /tasks
- ✅ GET /tasks returns tasks for logged-in user only
- ✅ POST /tasks creates task with position and returns created resource
- ✅ PATCH /tasks/:id can update `position` and `status` for drag/drop usage
- ✅ Tests pass: `npm test` returns success

## ✨ Extra Features Implemented

- ✅ Refresh token with HttpOnly cookie + POST /auth/refresh
- ✅ Dockerized migrations and seed
- ✅ Jest integration tests for endpoints using test DB
- ✅ Rate limiting on auth endpoints

## 📄 License

ISC

## 👤 Author

Task Management Backend API

