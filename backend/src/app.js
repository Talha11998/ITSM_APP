const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const socketAuth = require("./middleware/socketAuthMiddleware");
const app = express();
const server = http.createServer(app);

// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: "*", // Development only; restrict in production
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  },
});

// Make Socket.IO accessible inside Express controllers
app.set("io", io);
// Authenticate every socket connection
io.use(socketAuth);

// Handle authenticated connections
io.on("connection", (socket) => {
  const userId = socket.user._id.toString();

  // Join the user's private notification room
  socket.join(`user:${userId}`);

  console.log(`User ${userId} connected to notifications`);

  socket.on("disconnect", () => {
    console.log(`User ${userId} disconnected`);
  });
});


const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notFound = require("./middleware/notFoundMiddleware");
const userRoute = require("./routes/userRoutes");
const connectDB = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const slaRoutes = require("./routes/slaRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const agentRoutes=require("./routes/agentRoutes");

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", userRoute);
app.use("/api", adminRoutes);
app.use("/api/sla", slaRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api",agentRoutes);


// Start server
const PORT = process.env.PORT || 3000;

connectDB();

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Socket.IO initialized successfully");
});

module.exports = app;
