const express = require("express");
const {
  getDashboardSummary,
  getCategoryBreakdown,
  getStatusBreakdown,
} = require("../controllers/dashboardController");
const {getDashboardMetrics}=require("../controllers/dashboardMetricsController");

const { auth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/summary", auth, getDashboardSummary);
router.get("/category-breakdown", auth, getCategoryBreakdown);
router.get("/status-breakdown", auth, getStatusBreakdown);
router.get("/metrics",auth,getDashboardMetrics);

module.exports = router;