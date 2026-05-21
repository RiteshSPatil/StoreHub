# StoreHub - Store Rating Platform

A full-stack web application that allows users to submit ratings for stores registered on the platform.

## Tech Stack

- **Backend:** Express.js + Node.js
- **Database:** PostgreSQL + Sequelize ORM
- **Frontend:** React.js (Vite)
- **Authentication:** JWT + bcrypt

## Prerequisites

- Node.js (v18+ recommended)
- PostgreSQL (v14+)
- npm or yarn

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE storehub_db;
```

### 2. Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm install
npm run dev
```

The server starts on `http://localhost:5000`.

A default admin account is automatically created:
- **Email:** admin@storehub.com
- **Password:** Admin@123456

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

The client starts on `http://localhost:5173`.

## User Roles

| Role | Access |
|------|--------|
| **Admin** | Dashboard, manage users/stores, add new entries |
| **Normal User** | Browse stores, submit/edit ratings, update password |
| **Store Owner** | View store dashboard, see ratings, update password |

## API Endpoints

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/api/identity/register` | Public | User signup |
| POST | `/api/identity/authenticate` | Public | Login |
| PUT | `/api/identity/credential` | Auth | Update password |
| GET | `/api/identity/me` | Auth | Get profile |
| GET | `/api/platform/snapshot` | Admin | Dashboard stats |
| GET | `/api/platform/people` | Admin | List users |
| POST | `/api/platform/people` | Admin | Create user |
| GET | `/api/outlets` | Auth | List stores |
| POST | `/api/outlets` | Admin | Create store |
| POST | `/api/feedback` | User | Submit/update rating |
| GET | `/api/feedback/my-store` | Owner | Owner dashboard |

## Form Validations

- **Name:** 20-60 characters
- **Address:** Max 400 characters
- **Password:** 8-16 characters, at least 1 uppercase, 1 special character
- **Email:** Standard email format
- **Rating:** Integer between 1 and 5

## Project Structure

```
StoreHub/
├── server/
│   ├── src/
│   │   ├── app.js                 # Express entry point
│   │   ├── config/dbBridge.js     # Database connection
│   │   ├── models/                # Sequelize models
│   │   ├── middleware/            # Auth, role, validation
│   │   ├── controllers/          # Business logic
│   │   ├── routes/               # API endpoints
│   │   └── helpers/              # JWT, validators
│   └── package.json
├── client/
│   ├── src/
│   │   ├── App.jsx               # Route definitions
│   │   ├── context/              # Auth state management
│   │   ├── hooks/                # Custom React hooks
│   │   ├── services/             # API client
│   │   ├── utils/                # Validation rules
│   │   ├── components/           # Reusable UI components
│   │   └── pages/                # Route pages
│   └── package.json
└── README.md
```
