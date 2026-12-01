# Student Performance Analytics Dashboard (SPAD)

An intelligent performance dashboard that helps colleges identify their best-performing students based on academics, sports achievements, and CGPA. Built with Apple-level design philosophy — minimal, elegant, premium.

## Tech Stack

**Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, TanStack Table, React Hook Form, Lucide Icons

**Backend:** Node.js, Express 5, Prisma ORM, PostgreSQL, JWT Authentication, Multer (file uploads)

## Features

### Three Portals
- **Student Portal** — Submit achievements, track points, view leaderboard, earn badges, profile with timeline
- **Teacher Portal** — Verify achievements, import CGPA via Excel, analytics dashboard, student directory
- **Admin Portal** — User management, department CRUD, points configuration, system settings

### Achievement System
- Academic categories: Hackathons, Internships, Paper Presentations, Project Competitions
- Sports categories: Intra College, Inter College, Zonal, State, National, International
- Multi-file upload support (PDF, DOC, PPT, ZIP, RAR, PNG, JPG, MP4)

### Smart Points Engine
- Configurable point system stored in database
- Auto-calculated on achievement approval
- Department & year-wise ranking
- Badge automation based on criteria

### Analytics Suite
- 12+ analytics views
- Department & year-wise comparisons
- Achievement trends over time
- Top performers across all categories
- Status distribution charts

### Premium UI
- Apple-inspired design language
- Dark/Light mode with system detection
- Smooth Framer Motion animations
- Responsive (Desktop, Tablet, Mobile)
- Skeleton loading states
- Animated counters and micro-interactions

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone & Install

```bash
git clone <repo-url>
cd student-performance-dashboard

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Database Setup

Create a PostgreSQL database:

```bash
createdb student_performance_db
```

### 3. Environment Variables

**Backend** (`backend/.env`):
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/student_performance_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL="http://localhost:3000"
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE=52428800
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Run Migrations & Seed

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Start Development

```bash
# Start backend (from root or backend/)
cd backend && npm run dev

# Start frontend (from frontend/)
cd frontend && npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Student | cs2021001@college.edu | password123 |
| Teacher | rkumar@college.edu | password123 |
| Admin | admin@college.edu | password123 |

## Project Structure

```
student-performance-dashboard/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema (15 models)
│   │   └── seed.ts             # Seed data script
│   ├── src/
│   │   ├── config/             # Environment & database config
│   │   ├── controllers/        # Request handlers (11 controllers)
│   │   ├── middleware/         # Auth, validation, upload, error handling
│   │   ├── routes/            # API route definitions (11 routers)
│   │   ├── utils/             # Helpers, custom errors, response helpers
│   │   └── index.ts           # Express server entry point
│   └── uploads/               # File storage directory
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/         # Login & Register pages
│   │   │   ├── (student)/      # Student portal (6 pages)
│   │   │   ├── (teacher)/      # Teacher portal (6 pages)
│   │   │   └── (admin)/        # Admin portal (5 pages)
│   │   ├── components/
│   │   │   ├── ui/             # 15 design system components
│   │   │   ├── layout/         # Sidebar, TopBar, PageShell, Providers
│   │   │   └── charts/         # AreaChart, BarChart, PieChart wrappers
│   │   ├── lib/                # API client, utilities
│   │   ├── store/              # Zustand stores (auth, theme)
│   │   ├── hooks/              # Custom hooks
│   │   └── types/              # TypeScript type definitions
│   └── public/                 # Static assets
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Get current user

### Students
- `GET /api/students` — List students (paginated, filterable)
- `GET /api/students/:id` — Get student details
- `GET /api/students/:id/achievements` — Student achievements
- `GET /api/students/:id/badges` — Student badges

### Achievements
- `POST /api/achievements` — Create achievement (multipart)
- `GET /api/achievements` — List achievements
- `GET /api/achievements/:id` — Get achievement detail
- `PUT /api/achievements/:id` — Update achievement
- `DELETE /api/achievements/:id` — Delete achievement

### Teacher
- `GET /api/teacher/pending` — Pending verifications
- `POST /api/teacher/verify/:id` — Approve/reject achievement
- `POST /api/teacher/cgpa/upload` — Upload CGPA Excel
- `GET /api/teacher/cgpa/history` — Upload history

### Analytics & Leaderboard
- `GET /api/analytics/*` — Various analytics endpoints
- `GET /api/leaderboard` — Full leaderboard
- `GET /api/leaderboard/top3` — Top 3 podium

### Admin
- `GET /api/admin/users` — List users
- `GET /api/admin/departments` — List departments
- `GET /api/admin/points` — Point configurations
- `PUT /api/admin/points/:id` — Update point config

## Deployment

### Build

```bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build
```

### Production Considerations

1. Set strong `JWT_SECRET` in environment
2. Use HTTPS in production
3. Configure PostgreSQL connection pooling for scale
4. Set up file storage (S3 recommended for production)
5. Add rate limiting to API endpoints
6. Enable CORS for production frontend URL
7. Use process manager (PM2) for Node.js backend

## License

MIT
