# Store Rating Platform

A web app where users can rate stores. Built with React, Express, and PostgreSQL.

## Tech Stack

- Frontend: React + Vite
- Backend: Express.js
- Database: PostgreSQL

## Setup

Requires Node.js 20+ and PostgreSQL (or Docker).

```bash
cd store-rating-platform
cp server/.env.example server/.env   # update DATABASE_URL if needed
docker compose up -d
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Frontend runs at http://localhost:5173, API at http://localhost:4000.

## Test Accounts

Password for all: `Password@1`

| Role | Email |
|------|-------|
| Admin | admin@ratehub.dev |
| Normal user | user@ratehub.dev |
| Store owner | owner@ratehub.dev |

## Scripts

```bash
npm run dev        # run frontend + backend in dev mode
npm test           # run backend tests
npm run db:migrate # reset database schema
npm run db:seed    # add demo data
```
