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


app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).json({
      message: "Database connection failed"
    });
  }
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

const corsOptions = {
  origin: "https://itsm-app-two.vercel.app",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());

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

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
