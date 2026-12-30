
const Notification = require("../models/Notification");

const createNotification = async (io, {
  userId,
  ticketId = null,
  type,
  title,
  message,
}) => {
  try {
    // 1. Validate notification data
    if (!userId || !type || !title || !message) {
      throw new Error("Required notification fields are missing");
    }

    // 2. Save notification in MongoDB
    const notification = await Notification.create({
      user: userId,
      ticket: ticketId,
      type,
      title,
      message,
    });

    // 3. Send real-time notification to Render WebSocket server
    try {
      const socketServerUrl = process.env.SOCKET_SERVER_URL;
      const internalSecret = process.env.INTERNAL_SECRET;

      if (!socketServerUrl || !internalSecret) {
        throw new Error("Socket server environment variables are missing");
      }

      const response = await fetch(
        `${socketServerUrl.replace(/\/$/, "")}/internal/notifications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-internal-secret": internalSecret,
          },
          body: JSON.stringify({
            userId: userId.toString(),
            notification: notification.toObject(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Socket server returned status ${response.status}`
        );
      }

      console.log("Real-time notification sent successfully");

    } catch (socketError) {
      // Notification is already saved in MongoDB.
      // User can still retrieve it from the database.
      console.error(
        "Real-time notification delivery failed:",
        socketError.message
      );
    }

    return notification;

  } catch (error) {
    console.error("Notification creation failed:", error.message);
    throw error;
  }
};

module.exports = { createNotification };
