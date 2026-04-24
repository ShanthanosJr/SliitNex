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

SliitNex is a full-stack MERN social utility platform exclusively for SLIIT students. It bundles four purpose-built modules - **Soul Sync**, **Uni-Mart**, **Campus Marketplace**, and **Project Synergy** - behind a shared authentication layer and a real-time infrastructure, giving the student body one coherent place to connect, collaborate, and transact.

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

```text
SliitNex/
|-- backend/
|   |-- controllers/          # Route handler logic
|   |-- middleware/           # Auth (JWT protect), error handling
|   |-- models/               # Mongoose schemas
|   |-- routes/               # Express routers per module
|   |-- services/             # Business logic services
|   |-- scripts/              # Seed and index creation scripts
|   |-- uploads/              # Multer file storage
|   `-- server.js             # Express and Socket.io bootstrap
`-- frontend/
    |-- src/
    |   |-- components/       # Shared and module-specific components
    |   |   |-- soulsync/     # Soul Sync chat, profile, and match components
    |   |   `-- unimart/      # UniMart item cards, receipts, complaints, reviews
    |   |-- hooks/            # Custom React hooks
    |   |-- pages/
    |   |   |-- modules/      # Module entry pages and UniMart sub-pages
    |   |   `-- soulsync/     # Soul Sync page views
    |   |-- redux/
    |   |   `-- slices/       # authSlice, soulSyncSlice, uniMartSlice, themeSlice
    |   |-- services/         # API service layer
    |   `-- utils/            # PDF generator and helper utilities
    `-- tests/                # Jest test suites
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB instance (local or Atlas)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGODB_URI, JWT_SECRET, PORT
npm run seed
npm start
# or
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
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

```text
IT followed by 8 digits - e.g. IT21012345
```

### Token Usage

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## Modules

---

### Soul Sync

> *Curated connections for the SLIIT ecosystem.*

Soul Sync is a privacy-first social matching module. Students can discover peers by compatibility, send connection requests, chat in real-time, and manage their identity through an optional incognito mode.

#### Features

- **Intelligent matchmaking** scored by shared interests, hobbies, relationship goals, and year/semester alignment
- **Swipe discovery feed** with like, pass, and bookmark actions
- **Real-time chat** powered by Socket.io with emoji reactions, voice notes, and media uploads
- **Incognito mode** with alias and avatar support
- **Trust Score** updates based on community interactions
- **Profile gallery** support for multiple profile photos
- **Animated UI** using Framer Motion across the module

#### Key Pages

| Route | Page |
|---|---|
| `/soulsync` | Module landing page |
| `/soulsync/discover` | Swipe feed |
| `/soulsync/connections` | Mutual connections, pending requests, and bookmarks |
| `/soulsync/chat` | Real-time messaging page |
| `/soulsync/profile` | Own profile edit page |
| `/soulsync/profile/view/:id` | View another student's profile |

#### API Endpoints

**Profile**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/soulsync/profile/me` | Yes | Get own profile |
| `GET` | `/api/soulsync/profile/:id` | Yes | View another user's profile |
| `PATCH` | `/api/soulsync/profile` | Yes | Update profile |
| `PATCH` | `/api/soulsync/incognito` | Yes | Toggle incognito mode |

**Discovery and Matching**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/soulsync/matches` | Yes | Get ranked suggested matches |
| `POST` | `/api/soulsync/swipe` | Yes | Like, pass, or superlike a profile |
| `POST` | `/api/soulsync/connect` | Yes | Send connection request |
| `POST` | `/api/soulsync/save` | Yes | Bookmark a profile |
| `GET` | `/api/soulsync/connections` | Yes | Get accepted, pending, and saved lists |
| `GET` | `/api/soulsync/connection-status/:id` | Yes | Check connection state with a user |

**Chat**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/soulsync/conversations` | Yes | All conversations |
| `GET` | `/api/soulsync/conversations/with/:userId` | Yes | Find conversation by participant |
| `GET` | `/api/soulsync/conversations/:id` | Yes | Conversation detail and messages |
| `POST` | `/api/soulsync/conversations/message` | Yes | Send first message |
| `POST` | `/api/soulsync/conversations/:id/message` | Yes | Send message in existing conversation |
| `POST` | `/api/soulsync/messages/:id/reactions` | Yes | Add emoji reaction |
| `DELETE` | `/api/soulsync/messages/:id/reactions/:emoji` | Yes | Remove reaction |
| `POST` | `/api/soulsync/upload/media` | Yes | Upload chat media |

#### Running Tests

```bash
npm test
npm test -- tests/soulsync.spec.js
npm test -- tests/soulsync_backend.spec.js
npm test -- tests/soulSyncSlice.spec.js
npm test -- tests/soulsyncComponents.spec.js
```

---

### Uni-Mart

> *Campus commerce - food, stationery, print, and staff operations in one module.*

Uni-Mart is the campus commerce module inside SliitNex. The current implementation includes student-facing food, stationery, and print flows, plus separate staff dashboards for canteen and stationery operations.

#### Features

- **Food and stationery storefronts** with stock-aware item browsing and item images
- **Single-item and cart bookings** with 10-minute reservation windows
- **Booking updates and cancellations** before reservation expiry
- **Item reviews and rating summaries** after bookings
- **Complaint submission and complaint tracking** for students
- **Print requests** with upload, pricing, confirmation, update, and cancellation
- **Department-scoped staff dashboards** for canteen and stationery teams
- **Staff tools** for inventory management, complaint handling, and review replies

#### Key Pages

| Route | Page |
|---|---|
| `/unimart` | UniMart landing page |
| `/unimart/food` | Student food ordering and booking page |
| `/unimart/stationery` | Student stationery ordering and booking page |
| `/unimart/print` | Student print request page |
| `/unimart/staff/dashboard` | Privileged redirect entry for the UniMart staff area |
| `/unimart/staff/canteen-dashboard` | Canteen staff dashboard |
| `/unimart/staff/stationery-dashboard` | Stationery staff dashboard |

#### Staff Dashboard

The current UniMart staff dashboard is implemented through these frontend files:

- `frontend/src/pages/modules/unimart/UniMartStaffDashboard.jsx`
- `frontend/src/pages/modules/unimart/UniMartCanteenStaffDashboard.jsx`
- `frontend/src/pages/modules/unimart/UniMartStationeryStaffDashboard.jsx`
- `frontend/src/utils/staffDashboard.js`

Current staff dashboard capabilities:

- **Department-aware access control** for `staff`, `admin`, and `management`
- **Inventory metrics** for total items, visible items, unavailable items, and low-stock items
- **Inventory management** including create, edit, stock updates, availability toggles, and delete
- **Complaint management** with filtering, priority updates, internal notes, public replies, and resolution tracking
- **Review management** with rating filters and staff replies to student reviews
- **Separated canteen and stationery dashboards** so regular staff only manage their assigned department

#### API Endpoints

**Public and Student Inventory**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/unimart/food` | No | List public food items |
| `GET` | `/api/unimart/stationery` | No | List public stationery items |
| `GET` | `/api/unimart/inventory` | No | List all public inventory items |

**Bookings**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/unimart/book` | Yes | Create a single-item booking |
| `POST` | `/api/unimart/book-cart` | Yes | Create a booking from the cart |
| `GET` | `/api/unimart/bookings` | Yes | Get active user bookings |
| `PUT` | `/api/unimart/bookings/:bookingId` | Yes | Update booking quantity or cart item quantity |
| `DELETE` | `/api/unimart/bookings/:bookingId` | Yes | Cancel a booking |

**Print**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/unimart/print/calculate` | No | Get print price estimate |
| `POST` | `/api/unimart/print/upload` | Yes | Upload document file |
| `POST` | `/api/unimart/print/confirm` | Yes | Submit print request |
| `GET` | `/api/unimart/print` | Yes | Get user's print requests |
| `PUT` | `/api/unimart/print/:printId` | Yes | Update a print request |
| `DELETE` | `/api/unimart/print/:printId` | Yes | Cancel a print request |

**Reviews**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/unimart/reviews` | Yes | Submit item review |
| `GET` | `/api/unimart/items/:itemId/reviews` | No | Get reviews for an item |
| `GET` | `/api/unimart/items/:itemId/summary` | No | Get item rating summary |
| `GET` | `/api/unimart/reviews/staff/all` | Yes - Staff/Admin/Management | Get the review queue for the staff dashboard |
| `PUT` | `/api/unimart/reviews/staff/:reviewId/reply` | Yes - Staff/Admin/Management | Add or update a staff reply |

**Complaints**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/unimart/complaints` | Yes | Submit complaint |
| `GET` | `/api/unimart/complaints` | Yes | Get the current user's complaints |
| `GET` | `/api/unimart/complaints/staff/all` | Yes - Staff/Admin/Management | Get complaint queue for the staff dashboard |
| `GET` | `/api/unimart/complaints/staff/:complaintId` | Yes - Staff/Admin/Management | Get complaint detail |
| `PUT` | `/api/unimart/complaints/staff/:complaintId/status` | Yes - Staff/Admin/Management | Update complaint status and priority |
| `POST` | `/api/unimart/complaints/staff/:complaintId/note` | Yes - Staff/Admin/Management | Add internal note |
| `PUT` | `/api/unimart/complaints/staff/:complaintId/reply` | Yes - Staff/Admin/Management | Add or update public staff reply |
| `PUT` | `/api/unimart/complaints/staff/:complaintId/resolve` | Yes - Staff/Admin/Management | Resolve complaint |
| `DELETE` | `/api/unimart/complaints/staff/:complaintId` | Yes - Admin/Management | Delete complaint |

**Staff Inventory**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/unimart/staff/inventory` | Yes - Staff/Admin/Management | Get scoped inventory and summary metrics |
| `POST` | `/api/unimart/staff/inventory` | Yes - Staff/Admin/Management | Create inventory item from the dashboard |
| `PUT` | `/api/unimart/staff/inventory/:itemId` | Yes - Staff/Admin/Management | Update inventory item details |
| `PATCH` | `/api/unimart/staff/inventory/:itemId/availability` | Yes - Staff/Admin/Management | Toggle item visibility |
| `PATCH` | `/api/unimart/staff/inventory/:itemId/stock` | Yes - Staff/Admin/Management | Update stock count |
| `DELETE` | `/api/unimart/staff/inventory/:itemId` | Yes - Staff/Admin/Management | Delete inventory item |

#### Pricing

| Type | Rate |
|---|---|
| Black and White | Rs. 5 / page |
| Colour | Rs. 20 / page |

#### Key UniMart Files

- `frontend/src/pages/modules/UniMart.jsx`
- `frontend/src/pages/modules/unimart/UniMartHome.jsx`
- `frontend/src/pages/modules/unimart/FoodPage.jsx`
- `frontend/src/pages/modules/unimart/StationeryPage.jsx`
- `frontend/src/pages/modules/unimart/PrintPage.jsx`
- `frontend/src/pages/modules/unimart/UniMartStaffDashboard.jsx`
- `frontend/src/services/unimartService.js`
- `backend/routes/unimart.js`
- `backend/models/UniMartBooking.js`
- `backend/models/UniMartComplaint.js`

#### Running UniMart Tests

```bash
npm test
npm test -- tests/unimart.spec.js
npm test -- tests/uniMartSlice.spec.js
npm test -- tests/unimartComponents.spec.js
npm test -- tests/unimartService.spec.js

cd backend
npm run test:unimart
```

---

### Project Synergy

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

- `backend/models/Skill.js`
- `backend/models/Bounty.js`
- `backend/routes/synergy.js`
- `frontend/src/pages/modules/Synergy.jsx`

---

### Campus Marketplace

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

- `backend/models/Listing.js`
- `backend/routes/marketplace.js`
- `frontend/src/pages/modules/Marketplace.jsx`

---

## Shared Infrastructure

### Real-Time (Socket.io)

Soul Sync chat uses a Socket.io room-per-conversation model:

| Event | Direction | Description |
|---|---|---|
| `join_room` | Client to Server | Join a conversation room |
| `receive_message` | Server to Client | New message broadcast |
| `message_reaction` | Server to Client | Reaction added or removed |
| `new_conversation_refresh` | Server to Client | Trigger sidebar refresh |

### Notification System

`backend/routes/notifications.js` plus `frontend/src/components/NotificationHub.jsx`

- In-app notifications with read and unread state
- Real-time delivery via Socket.io

### Theme Engine

`frontend/src/redux/slices/themeSlice.js` plus `frontend/src/components/ThemeProvider.jsx`

Each module exposes its own CSS theme class applied at the page root for scoped, module-specific design tokens.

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
| Member 01 | Uni-Mart | Complete |
| Member 02 | Campus Marketplace | In Progress |
| Member 03 | Project Synergy | In Progress |
| Member 04 | Soul Sync | Complete |

---

## License

[MIT](LICENSE) - built for the SLIIT community.
