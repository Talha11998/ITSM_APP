
const express = require("express");

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticate.auth, getNotifications);

router.get("/unread-count", authenticate.auth, getUnreadCount);

router.patch("/read-all", authenticate.auth, markAllAsRead);

router.patch("/:id/read", authenticate.auth, markAsRead);

// Delete an individual notification
router.delete("/:id", authenticate.auth, deleteNotification);

module.exports = router;
