
# SLIITNEX

An exclusive social utility ecosystem for the SLIIT community. This repository contains the foundational full-stack codebase designed for a 4-member agile team.

## Features Included in Foundation
- **Shared Authentication**: SLIIT ID regex validation (`SLIIT/202X/XXX`), JWT auth, bcrypt password hashing.
- **Generative UI Engine**: Dynamic Tailwind themes based on user interests (e.g., Gaming -> Cyberpunk, Nature -> Minimalist Green).
- **Core Models & Redux Slices**: User, Notification, and Reputation.
- **Module Stubs**: Complete backend schemas, routes, and frontend page skeletons for all 4 modules (Uni-Mart, Campus Marketplace, Project Synergy, Soul-Sync).
- **Real-Time Ready**: Socket.io configured in the backend and `socket.io-client` in the frontend package.json.

## Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS v4 + Redux Toolkit
- **Backend**: Node.js + Express + MongoDB (Mongoose) + Socket.io
- **Testing**: Playwright (E2E)

## Setup Instructions

### 1. Backend Setup
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and update `MONGODB_URI` and `JWT_SECRET`.
4. Run `npm run seed` to populate dummy data (Optional)
5. Run `npm run dev` to start the server (default port 5000).

### 2. Frontend Setup
1. `cd frontend`
2. `npm install`
3. Check `vite.config.js` and `src/index.css` for Tailwind config.
4. Run `npm run dev` to start the Vite dev server (default port 5173).

## Team Handoff Guide
- **Member 01 (Uni-Mart)**: Check `backend/models/Inventory.js`, `backend/routes/unimart.js`, and `frontend/src/pages/modules/UniMart.jsx`.
- **Member 02 (Campus Marketplace)**: Check `backend/models/Listing.js`, `backend/routes/marketplace.js`, and `frontend/src/pages/modules/Marketplace.jsx`.
- **Member 03 (Project Synergy)**: Check `backend/models/Skill.js`, `backend/models/Bounty.js`, `backend/routes/synergy.js`, and `frontend/src/pages/modules/Synergy.jsx`.
- **Member 04 (Soul-Sync)**: Check `backend/models/Match.js`, `backend/routes/soulsync.js`, and `frontend/src/pages/modules/SoulSync.jsx`.

## API Documentation
Located in `backend/routes/`. Base URL is `http://localhost:5000/api`.
- `POST /api/auth/register` - payload: `{ sliitId, name, email, password, interests }`
- `POST /api/auth/login` - payload: `{ sliitId, password }`
- `GET /api/auth/profile` - requires Auth Header Bearer Token.

See module route files for module-specific endpoints.
