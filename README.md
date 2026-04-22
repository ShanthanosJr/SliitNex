<div align="center">

# SliitNex

**An exclusive social utility ecosystem built for the SLIIT community.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)](https://vitejs.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)](https://www.mongodb.com)
[![Socket.io](https://img.shields.io/badge/Socket.io-Real--time-010101?logo=socket.io)](https://socket.io)
[![MIT License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

</div>

---

## What is SliitNex?

SliitNex is a full-stack MERN social utility platform exclusively for SLIIT students. It bundles four purpose-built modules — **Soul Sync**, **Uni-Mart**, **Campus Marketplace**, and **Project Synergy** — behind a shared authentication layer and a real-time infrastructure, giving the student body one coherent place to connect, collaborate, and transact.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 7, Tailwind CSS v4, Redux Toolkit, Framer Motion, Socket.io-client |
| **Backend** | Node.js, Express.js, Mongoose (MongoDB), Socket.io, JWT, bcrypt, Multer |
| **Testing** | Jest (unit + integration + component), Playwright (E2E) |
| **Tooling** | ESLint, Nodemon, html2pdf.js, pdf-lib |

---

## Project Structure

```
SliitNex/
├── backend/
│   ├── controllers/          # Route handler logic
│   ├── middleware/            # Auth (JWT protect), error handling
│   ├── models/               # Mongoose schemas
│   ├── routes/               # Express routers per module
│   ├── services/             # Business logic services
│   ├── scripts/              # Seed & index creation scripts
│   ├── uploads/              # Multer file storage
│   └── server.js             # Express + Socket.io bootstrap
└── frontend/
    ├── src/
    │   ├── components/       # Shared & module-specific components
    │   │   ├── soulsync/     # Soul Sync chat, profile, match components
    │   │   └── unimart/      # UniMart item cards, receipt modals
    │   ├── hooks/            # Custom React hooks (useSoulSync, useChatSocket, …)
    │   ├── pages/
    │   │   ├── modules/      # Module entry pages + UniMart sub-pages
    │   │   └── soulsync/     # All Soul Sync page views
    │   ├── redux/
    │   │   └── slices/       # authSlice, soulSyncSlice, uniMartSlice, themeSlice
    │   ├── services/         # API service layer (unimartService, …)
    │   └── utils/            # pdfGenerator, crypto helpers
    └── tests/                # Jest test suites
```

---

## Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB instance (local or Atlas)

### Backend

```bash
cd backend
npm install
cp .env.example .env          # Fill in MONGODB_URI, JWT_SECRET, PORT
npm run seed                  # Optional: populate sample data
npm start                     # Production
# or
npm run dev                   # Nodemon (dev)
```

### Frontend

```bash
cd frontend
npm install
npm run dev                   # Starts Vite dev server on http://localhost:5173
```

### Environment Variables (`.env`)

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `PORT` | Backend port (default `5000`) |

---

## Authentication

All modules share a single JWT-based authentication layer.

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register with SLIIT ID |
| `POST` | `/api/auth/login` | Login and receive JWT |
| `GET` | `/api/auth/profile` | Get current user profile |
| `POST` | `/api/auth/send-verification` | Send 6-digit verification code via Nodemailer |
| `POST` | `/api/auth/verify-email` | Verify email address with 6-digit code |

### Email Verification
The platform uses **Nodemailer** to send a 6-digit verification code to the student's SLIIT email address. Verifying the email address boosts the user's Trust Score and enables verified-only features.

### SLIIT ID Format
```
IT followed by 8 digits — e.g. IT21012345
```

### Token Usage
```http
Authorization: Bearer <JWT_TOKEN>
```

---

## Modules

---

### 💜 Soul Sync

> *Curated connections for the SLIIT ecosystem.*

Soul Sync is a privacy-first social matching module. Students can discover peers by compatibility, send connection requests, chat in real-time, and manage their identity through an optional incognito mode.

#### Features
- **Intelligent matchmaking** — scored by shared interests, hobbies, relationship goals, and year/semester alignment
- **Swipe discovery feed** — drag-to-swipe card deck with like / pass / bookmark actions
- **Real-time chat** — Socket.io powered messaging with emoji reactions, voice notes, and media uploads
- **Incognito mode** — students can browse and match anonymously with a custom alias and avatar
- **Trust Score** — reputation metric updated on community interactions
- **Profile gallery** — support for multiple profile photos with a crossfade viewer
- **Animated UI** — Framer Motion throughout: staggered feeds, spring-animated buttons, animated trust bar and photo transitions

#### Key Pages

| Route | Page |
|---|---|
| `/soulsync` | Hub — module landing with feature cards |
| `/soulsync/discover` | Swipe feed — find matches |
| `/soulsync/connections` | Mutual connections, pending requests, bookmarks |
| `/soulsync/chat` | Real-time messaging with conversation sidebar |
| `/soulsync/profile` | Own profile edit |
| `/soulsync/profile/view/:id` | View another student's profile |

#### API Endpoints

**Profile**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/soulsync/profile/me` | ✅ | Get own profile |
| `GET` | `/api/soulsync/profile/:id` | ✅ | View another user's profile |
| `PATCH` | `/api/soulsync/profile` | ✅ | Update profile (supports photo upload) |
| `PATCH` | `/api/soulsync/incognito` | ✅ | Toggle incognito mode |

**Discovery & Matching**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/soulsync/matches` | ✅ | Get scored & ranked suggested matches |
| `POST` | `/api/soulsync/swipe` | ✅ | Like / pass / superlike a profile |
| `POST` | `/api/soulsync/connect` | ✅ | Send connection request |
| `POST` | `/api/soulsync/save` | ✅ | Bookmark a profile |
| `GET` | `/api/soulsync/connections` | ✅ | Get accepted, pending, and saved lists |
| `GET` | `/api/soulsync/connection-status/:id` | ✅ | Check connection state with a user |

**Chat**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/soulsync/conversations` | ✅ | All conversations |
| `GET` | `/api/soulsync/conversations/with/:userId` | ✅ | Find conversation by participant |
| `GET` | `/api/soulsync/conversations/:id` | ✅ | Conversation detail + messages |
| `POST` | `/api/soulsync/conversations/message` | ✅ | Send first message (creates conversation) |
| `POST` | `/api/soulsync/conversations/:id/message` | ✅ | Send message in existing conversation |
| `POST` | `/api/soulsync/messages/:id/reactions` | ✅ | Add emoji reaction |
| `DELETE` | `/api/soulsync/messages/:id/reactions/:emoji` | ✅ | Remove reaction |
| `POST` | `/api/soulsync/upload/media` | ✅ | Upload chat media (up to 4 files) |

#### Running Tests
```bash
# From project root
npm test

# Specific suite
npm test -- tests/soulsync.spec.js
npm test -- tests/soulsync_backend.spec.js
npm test -- tests/soulSyncSlice.spec.js
npm test -- tests/soulsyncComponents.spec.js
```

---

### 🛒 Uni-Mart

> *Campus commerce — food, stationery, and print, all in one place.*

Uni-Mart is the campus e-commerce module. Students can browse food and stationery inventory, place 10-minute temporary bookings, and submit document print requests.

#### Features
- **Food & Stationery inventory** with stock management and image support
- **10-minute temporary booking** with automatic TTL expiration and stock restoration
- **Print service** — B&W (Rs. 5/page) and Colour (Rs. 20/page) with PDF upload
- **PDF receipts** — downloadable order confirmations
- **181 tests** — unit, API, integration, Redux, and component coverage

#### Key Pages

| Route | Page |
|---|---|
| `/unimart` | Hub — module navigation |
| `/unimart/food` | Browse and book food items |
| `/unimart/stationery` | Browse and book stationery |
| `/unimart/print` | Submit a print job |

#### API Endpoints

**Inventory**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/unimart/food` | — | List all food items |
| `POST` | `/api/unimart/food` | — | Add a food item |
| `GET` | `/api/unimart/stationery` | — | List all stationery items |
| `POST` | `/api/unimart/stationery` | — | Add a stationery item |

**Bookings**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/unimart/book` | ✅ | Reserve an item (10-min hold) |
| `GET` | `/api/unimart/bookings` | ✅ | Get active user bookings |
| `DELETE` | `/api/unimart/bookings/:id` | ✅ | Cancel a booking |

**Print**
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/unimart/print/calculate` | — | Get price estimate |
| `POST` | `/api/unimart/print/upload` | ✅ | Upload document file |
| `POST` | `/api/unimart/print/confirm` | ✅ | Submit print request |
| `GET` | `/api/unimart/print` | ✅ | Get user's print history |
| `DELETE` | `/api/unimart/print/:id` | ✅ | Cancel pending print |

#### Pricing
| Type | Rate |
|---|---|
| Black & White | Rs. 5 / page |
| Colour | Rs. 20 / page |

#### Running Tests
```bash
# From project root
npm test

# Specific suite
npm test -- tests/unimart.spec.js
npm test -- tests/uniMartSlice.spec.js
npm test -- tests/unimartComponents.spec.js
npm test -- tests/unimartService.spec.js
```

---

### 🤝 Project Synergy

> *Skill-based collaboration for student project teams.*

Project Synergy lets students browse active projects, post bounties, and find collaborators with matching skill sets. It acts as an internal talent marketplace and project board.

#### Features
- Skill-based profile matching
- Bounty posting and application system
- Project collaboration browsing
- Student reputation and contribution tracking

#### Key Pages

| Route | Page |
|---|---|
| `/synergy` | Module landing and project feed |

#### Backend Files
- `backend/models/Skill.js` — skill schema
- `backend/models/Bounty.js` — bounty / project listing schema
- `backend/routes/synergy.js` — module routes
- `frontend/src/pages/modules/Synergy.jsx` — module entry

---

### 🏪 Campus Marketplace

> *Buy, sell, and trade within the student community.*

Campus Marketplace enables peer-to-peer listings for textbooks, electronics, accessories, and other student goods.

#### Features
- Create, browse, and manage item listings
- Category-based filtering
- In-app inquiry and offer system
- Seller reputation and listing history

#### Key Pages

| Route | Page |
|---|---|
| `/marketplace` | Browse all listings |

#### Backend Files
- `backend/models/Listing.js` — listing schema
- `backend/routes/marketplace.js` — module routes
- `frontend/src/pages/modules/Marketplace.jsx` — module entry

---

## Shared Infrastructure

### Real-Time (Socket.io)

Soul Sync chat uses a Socket.io room-per-conversation model:

| Event | Direction | Description |
|---|---|---|
| `join_room` | Client → Server | Join a conversation room |
| `receive_message` | Server → Client | New message broadcast |
| `message_reaction` | Server → Client | Reaction added/removed |
| `new_conversation_refresh` | Server → Client | Trigger sidebar refresh |

### Notification System

`backend/routes/notifications.js` + `frontend/src/components/NotificationHub.jsx`

- In-app notifications with read/unread state
- Real-time delivery via Socket.io

### Theme Engine

`frontend/src/redux/slices/themeSlice.js` + `frontend/src/components/ThemeProvider.jsx`

Each module exposes its own CSS theme class (`.theme-soulsync`, etc.) applied at the page root for scoped, module-specific design tokens.

---

## API Reference Summary

Base URL: `http://localhost:5000/api`

| Prefix | Module |
|---|---|
| `/api/auth` | Shared authentication |
| `/api/soulsync` | Soul Sync |
| `/api/unimart` | Uni-Mart |
| `/api/marketplace` | Campus Marketplace |
| `/api/synergy` | Project Synergy |
| `/api/notifications` | Notification hub |

---

## Team

| Member | Module | Status |
|---|---|---|
| Member 01 | 🛒 Uni-Mart | ✅ Complete |
| Member 02 | 🏪 Campus Marketplace | 🔧 In Progress |
| Member 03 | 🤝 Project Synergy | 🔧 In Progress |
| Member 04 | 💜 Soul Sync | ✅ Complete |

---

## License

[MIT](LICENSE) — built with ❤️ for the SLIIT community.
