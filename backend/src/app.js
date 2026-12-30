require("dotenv").config();

const express = require("express");



const cors = require("cors");

const connectDB = require("./config/db");

const app = express();

// 1. CORS configuration
const corsOptions = {
  origin: "https://itsm-app-two.vercel.app",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// 2. Parse JSON
app.use(express.json());

// 3. Database connection
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Keep your existing route imports and route definitions below.

// Routes
const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const userRoute = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const slaRoutes = require("./routes/slaRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const agentRoutes = require("./routes/agentRoutes");

// Middleware
const notFound = require("./middleware/notFoundMiddleware");
// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ITSM REST API is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", userRoute);
app.use("/api", adminRoutes);
app.use("/api/sla", slaRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", agentRoutes);

// Not found middleware
app.use(notFound);

// Export for Vercel
module.exports = app;
