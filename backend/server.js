import { createServer } from "http";
import { Server } from "socket.io";
import prisma from "./lib/prisma.js";
import cors from "cors";
import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

const PORT = process.env.PORT || 5001;
const server = createServer(app);

/* ============================
   AUTH ROUTES
============================ */

app.post("/auth/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const exists = await prisma.user.findFirst({ where: { email } });
    if (exists) return res.status(400).json({ error: "Email already exists" });

    const user = await prisma.user.create({
      data: { username, email, password },
    });

    res.json({ user });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findFirst({
      where: { email },
      select: { id: true, username: true, email: true, password: true },
    });

    if (!user || user.password !== password)
      return res.status(401).json({ error: "Invalid credentials" });

    res.json({ user });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/auth/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true },
    });
    res.json(users);
  } catch (err) {
    console.error("FETCH USERS ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ============================
   SOCKET.IO SETUP
============================ */

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});

// Generate a unique shared room for 2 users
function getRoomId(u1, u2) {
  return `chat_${Math.min(u1, u2)}_${Math.max(u1, u2)}`;
}

io.on("connection", (socket) => {
  console.log("🔥 New connection:", socket.id);

  /* -----------------------------------
     JOIN INDIVIDUAL USER ROOM
  ----------------------------------- */
  socket.on("join", (userId) => {
    socket.join(userId.toString());
    socket.userId = userId;
    console.log("User joined personal room:", userId);
  });

  /* -----------------------------------
     JOIN CHAT ROOM (both users)
  ----------------------------------- */
  socket.on("joinRoom", async ({ userId, otherUserId }) => {
  const roomId = getRoomId(userId, otherUserId);

  // mark delivered
  await prisma.message.updateMany({
    where: {
      receiverId: userId,
      status: "sent"
    },
    data: { status: "delivered" }
  });

  io.to(userId.toString()).emit("messagesDelivered", {
    senderId: otherUserId,
    receiverId: userId
  });

  socket.join(roomId);
});

  /* -----------------------------------
     TYPING EVENTS
  ----------------------------------- */
  socket.on("typing", ({ senderId, receiverId }) => {
    const room = getRoomId(senderId, receiverId);
    socket.to(room).emit("typing", { senderId });
  });

  socket.on("stopTyping", ({ senderId, receiverId }) => {
    const room = getRoomId(senderId, receiverId);
    socket.to(room).emit("stopTyping", { senderId });
  });

  /* -----------------------------------
     SEND MESSAGE
  ----------------------------------- */
  socket.on("sendMessage", async (msg) => {
  try {
    const { senderId, receiverId, content } = msg;

    const savedMessage = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        content,
        status: "sent"
      },
    });

    // Emit to receiver if in personal room
    io.to(receiverId.toString()).emit("receiveMessage", savedMessage);

    // Emit to sender — ACK
    socket.emit("messageSent", savedMessage);

  } catch (err) {
    console.error("MESSAGE ERROR:", err);
  }
});

  /* -----------------------------------
     MARK DELIVERED
  ----------------------------------- */
  socket.on("markDelivered", async ({ senderId, receiverId }) => {
    await prisma.message.updateMany({
      where: {
        senderId,
        receiverId,
        status: "sent",
      },
      data: { status: "delivered" },
    });

    io.to(senderId.toString()).emit("messagesDelivered", {
      senderId,
      receiverId,
    });
  });

  /* -----------------------------------
     MARK SEEN (✓✓ blue)
  ----------------------------------- */
  socket.on("markSeen", async ({ userId, otherUserId }) => {
  await prisma.message.updateMany({
    where: {
      senderId: otherUserId,
      receiverId: userId,
      status: "delivered",
    },
    data: { status: "seen" },
  });

  io.to(otherUserId.toString()).emit("messagesSeen", {
    senderId: otherUserId,
    receiverId: userId
  });
});

  /* -----------------------------------
     DISCONNECT CLEAN
  ----------------------------------- */
  socket.on("disconnect", () => {
    console.log("❌ Disconnected:", socket.userId);
  });
});

/* ============================
   START SERVER
============================ */

server.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
