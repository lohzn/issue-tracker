# Issue Tracker (Intern Assignment)

Full-stack issue tracker with authentication and CRUD operations.

- Frontend: React + Vite + TypeScript + Zustand + Tailwind CSS
- Backend: Express + TypeScript + Prisma
- Database: MySQL

## Project Structure

```text
issue-tracker/
  issue-tracker-api/
  issue-tracker-client/
```

## Implemented Features

### Authentication

- User registration (`POST /api/auth/register`)
- User login (`POST /api/auth/login`)
- Protected user profile (`GET /api/auth/me`)
- JWT-based authorization
- Password hashing with `bcryptjs`

### Issue Management

- Create issue with title, description, status, priority, severity
- List issues
- Search issues (title/description)
- Filter by status and priority
- Pagination
- View issue stats by status (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`)
- Edit issue fields
- Mark issues as `RESOLVED`/`CLOSED` with confirmation prompts
- Delete issue with confirmation
- Visual badges for status, priority, severity

## Backend Setup (`issue-tracker-api`)

1. Install dependencies:

```bash
cd issue-tracker-api
npm install
```

2. Create `.env` file:

```env
PORT=5000
DATABASE_URL=mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/issue_tracker
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

3. Run Prisma migration:

```bash
npx prisma migrate dev --name init
```

4. Start backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

## Frontend Setup (`issue-tracker-client`)

1. Install dependencies:

```bash
cd issue-tracker-client
npm install
```

2. Start frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Quality Checks

### Backend

```bash
cd issue-tracker-api
npm run build
```

### Frontend

```bash
cd issue-tracker-client
npm run lint
npm run build
```

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (protected)

### Issues

- `GET /api/issues` (protected, supports `page`, `limit`, `search`, `status`, `priority`, `severity`)
- `POST /api/issues` (protected)
- `GET /api/issues/stats` (protected)
- `GET /api/issues/:id` (protected)
- `PUT /api/issues/:id` (protected)
- `DELETE /api/issues/:id` (protected)

## Notes

- `.env` is ignored via `.gitignore` in both API and client projects.
- Prisma generated client folder is ignored in API via `.gitignore`.
- MySQL server must be running before starting the backend.
