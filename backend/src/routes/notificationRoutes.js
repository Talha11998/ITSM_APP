
const express = require("express");

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const { auth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", auth, getNotifications);

router.get("/unread-count", auth, getUnreadCount);

router.patch("/read-all", auth, markAllAsRead);

router.patch("/:id/read", auth, markAsRead);

// Delete an individual notification
router.delete("/:id", auth, deleteNotification);

module.exports = router;
