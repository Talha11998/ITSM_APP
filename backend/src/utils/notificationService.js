const Notification = require("../models/Notification");

const createNotification = async (io, {
  userId,
  ticketId = null,
  type,
  title,
  message,
}) => {
  try {
    if (!userId || !type || !title || !message) {
      throw new Error("Required notification fields are missing");
    }

    // Save notification in MongoDB
    const notification = await Notification.create({
      user: userId,
      ticket: ticketId,
      type,
      title,
      message,
    });

    // Send notification to the recipient's private room
    if (io) {
      io.to(`user:${userId.toString()}`).emit(
        "notification:new",
        notification
      );
    }

    return notification;
  } catch (error) {
    console.error("Notification creation failed:", error);
    throw error;
  }
};

module.exports = {
  createNotification,
};
