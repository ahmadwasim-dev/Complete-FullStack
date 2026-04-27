# 🏘️ Panchaat — Society Management App

A full-stack **web + mobile** application for society management.  
Built with **React + Node.js + MongoDB + React Native (Expo)**.

---

## 📁 Project Structure

```
panchaat/
├── backend/          ← Node.js + Express + MongoDB API
├── frontend/         ← React Web App
└── mobile/           ← React Native App (Expo)
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- Expo CLI: `npm install -g expo-cli`

---

### 2. Backend Setup

```bash
cd panchaat/backend
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/panchaat
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=30d
```

Start the server:
```bash
npm run dev        # development (nodemon)
npm start          # production
```

Server runs at: `http://localhost:5000`

---

### 3. Frontend (Web) Setup

```bash
cd panchaat/frontend
npm install
npm start
```

Web app runs at: `http://localhost:3000`

---

### 4. Mobile App Setup

```bash
cd panchaat/mobile
npm install
```

**Important:** In `src/services/api.js`, change `BASE_URL` to your machine's local IP:
```js
const BASE_URL = 'http://192.168.1.XXX:5000/api'; // your local IP
```

Start the app:
```bash
npx expo start
```

Scan the QR code with **Expo Go** app (iOS/Android).

---

## 👥 User Roles

| Role    | What they can do |
|---------|-----------------|
| **Admin** | Post announcements, meetings, events; manage members; toggle servant availability |
| **Member** | View all content, chat, use services directory |
| **Servant** | View content, chat, toggle own busy/free status |

> ⚠️ Only ONE admin can be registered per society.
> Duplicate email or phone = account creation blocked with clear error message.

---

## ✨ Features

### 📢 Announcements
- Admin posts with Low / Medium / High priority
- Real-time delivery via Socket.IO
- All members see instantly

### 📅 Meetings
- Admin schedules meetings with date, time, venue
- All upcoming meetings shown to members

### 🎉 Events & Parties
- Events happening within next 30 days highlighted
- Categories: Festival, Party, Sports, Cultural, Other

### 💬 Community Chat
- Real-time chat using Socket.IO
- Members can mark messages as **Complaints** (highlighted in red)
- Last 100 messages loaded on join

### 🔧 Services Directory
- All servants grouped by type (Plumber, Electrician, Iron Man, etc.)
- **Free / Busy status** badge on every servant card
- **Search by name** with debounce
- **Filter by type**
- Servants toggle their own status; Admin can override any servant's status

### 👤 Profile
- View and edit name, phone, flat number, block
- Role-specific info shown

### 👑 Admin Panel
- Full member management table
- Suspend / Reactivate / Delete users
- Search and filter by role

---

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register    Register new user
POST   /api/auth/login       Login
GET    /api/auth/me          Get current user
```

### Announcements
```
GET    /api/announcements        Get all
POST   /api/announcements        Create (admin)
PUT    /api/announcements/:id    Update (admin)
DELETE /api/announcements/:id    Delete (admin)
```

### Meetings
```
GET    /api/meetings        Get all
POST   /api/meetings        Create (admin)
PUT    /api/meetings/:id    Update (admin)
DELETE /api/meetings/:id    Delete (admin)
```

### Events
```
GET    /api/events          Get next 30 days
GET    /api/events/all      Get all (admin)
POST   /api/events          Create (admin)
PUT    /api/events/:id      Update (admin)
DELETE /api/events/:id      Delete (admin)
```

### Chat
```
GET    /api/chat            Get last 100 messages
POST   /api/chat            Send message
```

### Services (Servants)
```
GET    /api/servants              Get all (with search & filter)
PATCH  /api/servants/availability Toggle own status (servant)
PATCH  /api/servants/:id/availability  Set status (admin)
DELETE /api/servants/:id          Remove servant (admin)
```

### Users
```
GET    /api/users           Get all (admin)
GET    /api/users/profile   Own profile
PUT    /api/users/profile   Update own profile
PATCH  /api/users/:id/status   Suspend/reactivate (admin)
DELETE /api/users/:id          Delete user (admin)
```

---

## 🛡️ Security
- JWT-based authentication (30-day expiry)
- Passwords hashed with bcrypt (salt rounds: 10)
- Role-based route guards (admin / member / servant)
- Duplicate email & phone detection on register
- Secure token storage (SecureStore on mobile, localStorage on web)

---

## 🔧 Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Backend   | Node.js, Express, MongoDB, Mongoose |
| Auth      | JWT, bcryptjs |
| Real-time | Socket.IO |
| Web       | React 18, React Router v6 |
| Mobile    | React Native, Expo, React Navigation |
| Styling   | Custom CSS (web) · StyleSheet (mobile) |

---

## 📱 Mobile Screens

- **Auth** — Login / Register with role selection
- **Home** — Dashboard with stats, announcements, events preview
- **Announcements** — Full list with admin create modal
- **Chat** — Real-time community chat with complaint toggle
- **Services** — Servant directory with search and status badges
- **Profile** — View & edit profile, logout

---

## 🌐 Web Pages

- **Auth** — Login / Register
- **Dashboard** — Stats overview, recent announcements, events
- **Announcements** — Full CRUD for admin
- **Meetings** — Full CRUD for admin
- **Events & Parties** — Full CRUD for admin
- **Community Chat** — Real-time with Socket.IO
- **Services Directory** — Searchable, filterable servant list
- **Manage Members** — Admin user management table
- **Profile** — Edit your details

---

*Built for Panchaat — Your Society, Connected 🏘️*
