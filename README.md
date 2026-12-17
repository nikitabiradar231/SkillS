# SkillSwap

A full-stack peer-to-peer skill exchange and learning platform where users discover mentors, send skill-swap requests, schedule sessions, chat in real time, hold WebRTC video calls, leave reviews, and connect payments or Web3 wallets.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnikitabiradar231%2FSkillS)

---

## Links

- **GitHub Repository:** [https://github.com/nikitabiradar231/SkillS](https://github.com/nikitabiradar231/SkillS)
- **Vercel Deployment:** [https://vercel.com/nikitabiradar300-1089s-projects/client/3bqEvi3BdhywGQh991JZk21nVyWA](https://vercel.com/nikitabiradar300-1089s-projects/client/3bqEvi3BdhywGQh991JZk21nVyWA)
- **Vercel Project Dashboard:** [https://vercel.com/nikitabiradar300-1089s-projects/client](https://vercel.com/nikitabiradar300-1089s-projects/client)
- **Deploy Frontend on Vercel:** [https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnikitabiradar231%2FSkillS](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnikitabiradar231%2FSkillS)
- **Backend Host (API + Socket.IO):** _Deploy `server/` to a persistent Node host such as [Render](https://render.com/) or [Railway](https://railway.app/)_

---

## Features

- **Authentication & Profiles:** Register/login with JWT authentication, edit bio, skills offered (with pricing), skills to learn, hourly rate, UPI ID, and upload profile pictures (`multer`).
- **Skill Discovery & Requests:** Browse users on the dashboard, view user profiles and reviews, send/accept/reject/delete skill-swap requests, and track notifications.
- **Session Scheduling:** Create, view, update, and cancel learning sessions.
- **Real-Time Chat:** Instant messaging powered by Socket.IO with conversation history and message/conversation deletion.
- **WebRTC Video Calls:** Peer-to-peer audio/video sessions signaled over Socket.IO.
- **Payments & Web3 Wallet:** Stripe PaymentIntent endpoint (`/api/payment/create-payment-intent`) and MetaMask wallet connection via `ethers`.
- **Reviews & Ratings:** Leave and view ratings/reviews on user profiles.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`client/`)** | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Socket.IO Client, Ethers.js v6, Stripe JS, Lucide React |
| **Backend (`server/`)** | Node.js, Express 5, MongoDB, Mongoose 9, Socket.IO 4, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Stripe |

---

## Project Structure

```text
SkillS/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Navbar, WalletConnect
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Home, Login, Register, Dashboard, Profile,
│   │   │                    # UserDetail, Notifications, Sessions, Chat, VideoCall
│   │   └── utils/           # api.js (Axios + SOCKET_URL config)
│   └── vercel.json          # SPA rewrite rules when Root Directory = client
├── server/                  # Express + Socket.IO backend
│   ├── middleware/          # JWT auth middleware
│   ├── models/              # User, SkillRequest, Session, Message, Review, Transaction
│   ├── routes/              # auth, profile, skills, sessions, messages, reviews, payment
│   └── server.js            # Express app, MongoDB connection, Socket.IO signaling
└── vercel.json              # Root Vercel config building client/dist with SPA rewrites
```

---

## Local Development Setup

### Prerequisites

- Node.js 18+ (tested with Node 24)
- A MongoDB database (local MongoDB or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the repository

```bash
git clone https://github.com/nikitabiradar231/SkillS.git
cd SkillS
```

### 2. Configure and run the Backend (`server/`)

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/skills
JWT_SECRET=replace_with_a_strong_secret
STRIPE_SECRET_KEY=sk_test_placeholder
```

Start the backend server:

```bash
# Development (with nodemon)
npm run dev

# Or production
npm start
```

The backend listens on `http://localhost:5000`.

### 3. Configure and run the Frontend (`client/`)

In a new terminal:

```bash
cd client
npm install
npm run dev
```

Optionally create `client/.env` if your backend runs on a custom URL:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

The frontend runs on `http://localhost:5173`.

---

## Deploying to Vercel

### Frontend (`client/`) on Vercel

This repository includes both root [`vercel.json`](./vercel.json) and [`client/vercel.json`](./client/vercel.json) configured for Vite + React Router SPA routing.

#### Option A: Vercel Dashboard (Recommended)
1. Open [Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnikitabiradar231%2FSkillS) or import `nikitabiradar231/SkillS` from [vercel.com/new](https://vercel.com/new).
2. Keep the repository root (uses root `vercel.json`) **or** set **Root Directory** to `client` (Framework Preset: **Vite**).
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_API_URL` = `https://<your-backend-domain>`
   - `VITE_SOCKET_URL` = `https://<your-backend-domain>`
4. Click **Deploy** to get your `https://<project>.vercel.app` link.

#### Option B: Vercel CLI
```bash
npx vercel login
npx vercel --prod
```

### Backend (`server/`) Hosting Note

`server/server.js` runs persistent **Socket.IO** connections (for real-time chat and WebRTC video call signaling) and stores uploaded avatars on disk under `server/uploads/`. Because Vercel Serverless Functions do not support persistent WebSocket servers or persistent local disk storage, host `server/` on a persistent Node.js platform such as [Render](https://render.com/) or [Railway](https://railway.app/):

- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `PORT`

---

## API Endpoints

| Prefix | Endpoints |
| --- | --- |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me` |
| `/api/profile` | `GET /:id`, `PUT /`, `PUT /wallet`, `POST /upload` |
| `/api/skills` | `GET /users`, `POST /request`, `GET /requests/received`, `GET /requests/sent`, `PUT /request/:id/status`, `DELETE /request/:id` |
| `/api/sessions` | `POST /`, `GET /`, `PUT /:id`, `DELETE /:id` |
| `/api/messages` | `POST /`, `GET /conversations`, `GET /:otherUserId`, `DELETE /:id`, `DELETE /conversation/:otherUserId` |
| `/api/reviews` | `POST /`, `GET /:userId` |
| `/api/payment` | `POST /create-payment-intent` |
