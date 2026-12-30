const express = require("express");

const {
  getSLAOverview,
  getAgentSLAOverview,
} = require("../controllers/slaController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }

  next();
};

const agentOnly = (req, res, next) => {
  if (req.user?.role !== "agent") {
    return res.status(403).json({
      success: false,
      message: "Agent privileges required.",
    });
  }

  next();
};

router.get("/overview", authenticate.auth, adminOnly, getSLAOverview);

router.get("/agent-overview", authenticate.auth, agentOnly, getAgentSLAOverview);

module.exports = router;