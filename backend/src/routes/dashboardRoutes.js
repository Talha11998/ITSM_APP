const express = require("express");
const {
  getDashboardSummary,
  getCategoryBreakdown,
  getStatusBreakdown,
} = require("../controllers/dashboardController");
const {getDashboardMetrics}=require("../controllers/dashboardMetricsController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/summary", authenticate.auth, getDashboardSummary);
router.get("/category-breakdown", authenticate.auth, getCategoryBreakdown);
router.get("/status-breakdown", authenticate.auth, getStatusBreakdown);
router.get("/metrics",authenticate.auth,getDashboardMetrics);

module.exports = router;