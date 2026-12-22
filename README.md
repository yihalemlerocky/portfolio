# Developer Portfolio & Content Management System (CMS)

A database-driven full-stack personal developer portfolio and private Content Management System (CMS) built with React, Vite, Tailwind CSS, Express, MongoDB, and Cloudinary.

## Current Project Status

- **Phase 1 (Project Analysis & Foundation Setup):** Complete (architecture specs, Express + Mongoose foundation, Vite + Tailwind + React Query foundation, health endpoint, environment configuration, Git setup, initial tests).
- **Upcoming Phases (2–12):** Design System & Layout, Full Database & API Foundation, Public Portfolio Pages, Admin Auth, Admin Dashboard, Content/Project CRUD, Media Library, Contact Inbox, Security/E2E Testing, Production Deployment.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, TanStack Query, Framer Motion, Lucide React, React Hook Form, Zod
- **Backend:** Node.js, Express, MongoDB, Mongoose, Zod, JWT (HTTP-only cookies), bcrypt, Helmet, CORS, Express Rate Limit, Multer, Cloudinary
- **Testing:** Vitest, Supertest, React Testing Library, Playwright (Phase 11)

## Project Structure

```text
developer-portfolio/
├── frontend/               # React + Vite + Tailwind public portfolio & admin SPA
├── backend/                # Express + Mongoose REST API & upload engine
├── images/                 # UI/UX visual design references
├── docs/                   # Architecture, Database, API, Testing, Deployment, Admin guides
├── .gitignore
└── README.md
```

## Quick Start (Development)

### 1. Prerequisites

- Node.js `v20+` (verified on `v22.18.0`)
- npm `v10+`
- MongoDB Community Server (local `mongod` on port `27017`) or MongoDB Atlas URI

### 2. Configure Environment Variables

Copy the example files if `.env` does not exist yet:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` with your MongoDB URI (`mongodb://127.0.0.1:27017/developer_portfolio`) and strong random JWT secrets (minimum 32 characters). Never commit `.env` files.

### 3. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Start MongoDB (Local Windows Development)

If MongoDB is not running as a background Windows service, start a local `mongod` instance pointing to a local data folder outside tracked source:

```powershell
mkdir -Force .mongodb-data
mongod --dbpath .\.mongodb-data --port 27017
```

### 5. Run Backend & Frontend

```bash
# Terminal 1 - Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 - Frontend App (http://localhost:5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` to verify that the frontend communicates with `GET /api/health` and MongoDB reports `connected`.

### 6. Run Tests

```bash
cd backend && npm test
cd ../frontend && npm test
```

## Documentation Index

- [Requirements Specification](./docs/REQUIREMENTS.md)
- [System Architecture](./docs/ARCHITECTURE.md)
- [Database Design](./docs/DATABASE.md)
- [API Specification](./docs/API.md)
- [Testing Guide](./docs/TESTING.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Admin Guide](./docs/ADMIN_GUIDE.md)
