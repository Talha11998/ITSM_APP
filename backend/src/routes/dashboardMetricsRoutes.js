const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/auth");
const { getDashboardMetrics } = require("../controllers/dashboardController");

router.get("/metrics", authenticate.auth, getDashboardMetrics);

module.exports = router;