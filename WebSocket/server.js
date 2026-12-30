
require("dotenv").config();

const express = require("express");
const http = require("http");
const crypto = require("crypto");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const socketAuth = require("./middleware/socketAuthMiddleware");

const app = express();
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.use(socketAuth);

// Internal endpoint: Vercel -> Render
app.post("/internal/notifications", (req, res) => {
  const suppliedSecret = req.headers["x-internal-secret"];
  const expectedSecret = process.env.INTERNAL_SECRET;

  if (
    !suppliedSecret ||
    !expectedSecret ||
    suppliedSecret.length !== expectedSecret.length ||
    !crypto.timingSafeEqual(
      Buffer.from(suppliedSecret),
      Buffer.from(expectedSecret)
    )
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  const { userId, notification } = req.body;

  if (!userId || !notification?._id) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification payload",
    });
  }

  io.to(`user:${userId}`).emit(
    "notification:new",
    notification
  );

  return res.status(200).json({
    success: true,
    message: "Notification delivered",
  });
});

// Health check
app.get("/", (req, res) => {
  res.status(200).send("ITSM WebSocket server is running");
});

io.on("connection", (socket) => {
  const userId = socket.user._id.toString();

  socket.join(`user:${userId}`);

  console.log(`User connected: ${userId}`);

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${userId}`);
  });
});

const PORT = process.env.PORT || 3001;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`WebSocket server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("WebSocket startup failed:", error);
    process.exit(1);
  });
