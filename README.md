# 💸 ExpenseFlow

A full-stack expense tracking application built with the Capstone Project stack.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router) + TypeScript |
| **UI Components** | shadcn/ui + Tailwind CSS |
| **Forms** | React Hook Form + Zod |
| **State** | Zustand |
| **HTTP Client** | Axios |
| **Backend** | Next.js API Routes |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT + bcryptjs |
| **Logging** | Winston |
| **Charts** | Recharts |

## 📁 Project Structure

```
expenseflow/
├── app/
│   ├── (auth)/
│   │   ├── login/          # Login page
│   │   └── signup/         # Signup page
│   ├── (dashboard)/
│   │   ├── dashboard/      # Dashboard with stats & charts
│   │   ├── expenses/       # Expense management (CRUD)
│   │   ├── reports/        # Visual reports
│   │   └── settings/       # User settings
│   └── api/
│       ├── auth/
│       │   ├── login/      # POST /api/auth/login
│       │   ├── signup/     # POST /api/auth/signup
│       │   ├── logout/     # POST /api/auth/logout
│       │   ├── profile/    # PUT /api/auth/profile
│       │   └── password/   # PUT /api/auth/password
│       ├── expenses/       # GET, POST /api/expenses
│       │   └── [id]/       # PUT, DELETE /api/expenses/:id
│       └── dashboard/      # GET /api/dashboard
├── components/
│   └── ui/                 # shadcn/ui components
├── lib/
│   ├── auth.ts             # JWT helpers
│   ├── axios.ts            # Axios instance
│   ├── db.ts               # MongoDB connection
│   ├── logger.ts           # Winston logger
│   ├── utils.ts            # Utilities + constants
│   └── validations.ts      # Zod schemas
├── models/
│   ├── User.ts             # User Mongoose model
│   └── Expense.ts          # Expense Mongoose model
├── store/
│   ├── authStore.ts        # Zustand auth store
│   └── expenseStore.ts     # Zustand expense store
└── types/
    └── index.ts            # TypeScript types
```

## ⚙️ Setup Instructions

### 1. Install dependencies

```bash
npm install
# or with pnpm (recommended)
pnpm install
```

### 2. Set up environment variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Your MongoDB connection string (from MongoDB Atlas or local)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expenseflow

# Generate a random secret (e.g. openssl rand -base64 32)
JWT_SECRET=your-super-secret-key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Get a MongoDB URI (Free Options)

**Option A - MongoDB Atlas (Recommended):**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string and replace `<password>`

**Option B - Local MongoDB:**
```
MONGODB_URI=mongodb://localhost:27017/expenseflow
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

## 🔐 Features

- ✅ **Authentication** — Signup, login, logout with JWT cookies + localStorage
- ✅ **Password security** — bcrypt hashing, strength indicator on signup
- ✅ **Expense CRUD** — Add, edit, delete, paginate, filter by category
- ✅ **Dashboard** — Live stats: total spent, transaction count, daily avg, top category
- ✅ **Charts** — 6-month area chart, category pie chart (Recharts)
- ✅ **Reports** — Full visual breakdown with bar charts and detailed tables
- ✅ **Settings** — Profile update, password change
- ✅ **Form validation** — Zod schemas + React Hook Form on every form
- ✅ **Responsive** — Mobile sidebar + desktop layout
- ✅ **Logging** — Winston (console + file: `logs/`)

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| POST | `/api/auth/logout` | No | Logout (clears cookie) |
| PUT | `/api/auth/profile` | Yes | Update profile |
| PUT | `/api/auth/password` | Yes | Change password |
| GET | `/api/expenses` | Yes | List expenses (paginated) |
| POST | `/api/expenses` | Yes | Create expense |
| PUT | `/api/expenses/:id` | Yes | Update expense |
| DELETE | `/api/expenses/:id` | Yes | Delete expense |
| GET | `/api/dashboard` | Yes | Dashboard stats |

## 🚀 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# MONGODB_URI, JWT_SECRET, NEXT_PUBLIC_APP_URL
```

## 📦 Package Manager Note

This project uses `npm`. To switch to `pnpm` (recommended by capstone guide):

```bash
npm install -g pnpm
pnpm install
pnpm dev
```
