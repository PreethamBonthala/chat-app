# 💬 Real-Time Chat Application (React + Node.js + Socket.io + Prisma)

A full-stack real-time chat application inspired by WhatsApp — built using  
**React (frontend), Node.js/Express (backend), Socket.io (live messaging), PostgreSQL + Prisma (database ORM)**.

Supports:

- 🔐 User Authentication (login/register)
- 🟢 Online/Offline User Tracking
- 💬 Real-Time Messaging
- ✍️ Typing Indicator (WhatsApp-style)
- ✔️✔️ Message Delivery Status  
  - ✓ Sent  
  - ✓✓ Delivered  
  - ✓✓ (blue) Seen
- 🔄 Auto-scrolling chat window
- 🗂 Shared chat room between two users
- 🎨 Tailwind CSS UI

---

## 🚀 Features

### 🔥 Real-time Messaging
Messages are exchanged instantly using **Socket.io**, saved to DB using Prisma.

### ✍️ Typing Indicator
When a user starts typing, the other user sees **“X is typing…”**.

### ✔ Message Status
Each message shows a status icon like WhatsApp:

| Status | Meaning |
|--------|---------|
| ✓ Sent | Stored in DB |
| ✓✓ Delivered | Receiver opened chat |
| ✓✓ (blue) Seen | Receiver read message |

### 🟢 Online Users
Server tracks online users and updates the list instantly.

### 🎨 Clean UI
Frontend uses **React + TailwindCSS** with a responsive layout.

---

## 🛠️ Tech Stack

### **Frontend**
- React (CRA)
- React Router
- TailwindCSS
- Axios
- Socket.io Client

### **Backend**
- Node.js + Express
- Socket.io (websocket communication)
- Prisma ORM
- PostgreSQL
- CORS

---

## 📦 Folder Structure



chat-app/
│
├── backend/
│ ├── prisma/
│ ├── server.js
│ ├── package.json
│ ├── .env
│
├── frontend/
│ ├── src/
│ ├── public/
│ ├── package.json
│
└── README.md


---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repo

```sh
git clone https://github.com/<your-username>/chat-app.git
cd chat-app

🗄️ Backend Setup
2️⃣ Install backend dependencies
cd backend
npm install

3️⃣ Create a .env file in backend/
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/chatapp?schema=public"
PORT=5001

4️⃣ Apply Prisma Migrations
npx prisma migrate dev

5️⃣ Start backend server
npm start


Backend runs at:

👉 http://localhost:5001

🎨 Frontend Setup
6️⃣ Install frontend dependencies
cd frontend
npm install

7️⃣ Start frontend server
npm start


Frontend runs at:

👉 http://localhost:3000
