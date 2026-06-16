# Railway AMC Complaint Management System
### North Central Railway — DRM Office, Agra Division

---

## Phase 1: Authentication System

This is **Phase 1** of the AMC Complaint Management System. It implements:

- MySQL schema with users table
- JWT authentication (httpOnly cookies, 8h expiry)
- Role-based middleware (Admin / User / Technician)
- Login page (enterprise Railway UI)
- Registration page with password strength meter
- API routes: `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`

---

## Folder Structure

```
railway-amc/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx          # Login page
│   │   ├── register/
│   │   │   └── page.tsx          # Registration page
│   │   └── layout.tsx
│   ├── api/
│   │   └── auth/
│   │       ├── login/route.ts    # POST /api/auth/login
│   │       ├── register/route.ts # POST /api/auth/register
│   │       └── logout/route.ts   # POST /api/auth/logout
│   ├── admin/dashboard/page.tsx  # Placeholder (Phase 2)
│   ├── user/dashboard/page.tsx   # Placeholder (Phase 2)
│   ├── technician/dashboard/page.tsx  # Placeholder (Phase 2)
│   ├── globals.css               # Railway enterprise theme
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Root redirect
├── database/
│   └── schema.sql                # MySQL schema + seed admin
├── lib/
│   ├── auth.ts                   # Constants: DEPARTMENTS, ROLE_REDIRECT, ROLE_LABELS
│   ├── db.ts                     # MySQL connection pool
│   ├── jwt.ts                    # JWT sign/verify + cookie constants
│   ├── session.ts                # getSession() — server components only
│   └── validations.ts            # Zod schemas for register & login
├── middleware.ts                  # Route protection + RBAC
├── types/
│   └── auth.ts                   # TypeScript interfaces
├── .env.example                  # Environment variable template
└── .env.local                    # Your local config (git-ignored)
```

---

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm

### 2. Clone and install

```bash
cd railway-amc
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local with your MySQL credentials and JWT secret
```

Generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Set up MySQL database

```bash
mysql -u root -p < database/schema.sql
```

This creates the `railway_amc` database and a default admin account:
- **Email:** `admin@ncr.railnet.gov.in`
- **Password:** `Admin@1234`

> ⚠️ **Change the default admin password immediately after first login.**

### 5. Run development server

```bash
npm run dev
```

Open: http://localhost:3000

### 6. Production build

```bash
npm run build
npm start
```

---

## Default Admin Credentials

| Field    | Value                          |
|----------|-------------------------------|
| Email    | admin@ncr.railnet.gov.in      |
| Password | Admin@1234                    |
| Role     | Administrator                 |

---

## Authentication Flow

```
POST /api/auth/register  →  Validates → Hashes password → INSERT users → JWT cookie → Redirect
POST /api/auth/login     →  Validates → SELECT user → bcrypt.compare → JWT cookie → Redirect  
POST /api/auth/logout    →  Clears JWT cookie → 200 OK
middleware.ts            →  Reads cookie → verifyToken → RBAC check → allow/redirect
```

---

## Role Routing

| Role        | After Login          |
|-------------|---------------------|
| admin       | /admin/dashboard    |
| user        | /user/dashboard     |
| technician  | /technician/dashboard |

---

## Security Notes

- Passwords hashed with bcrypt (cost factor 12)
- JWT stored in httpOnly + SameSite=Lax cookie (XSS-safe)
- JWT expires after 8 hours
- All API routes validate via Zod before DB access
- Duplicate email/employee_id checked before insert
- Inactive account (`is_active = 0`) blocked at login
- Middleware runs on every non-static route

---

## Coming in Phase 2

- Admin Dashboard with stats
- User Dashboard
- Technician Dashboard
- Sidebar navigation
- Header with notifications
- Breadcrumb system
