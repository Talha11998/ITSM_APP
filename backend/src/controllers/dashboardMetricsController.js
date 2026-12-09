const Ticket = require("../models/Ticket");

const getDashboardMetrics = async (req, res) => {
  try {
    const [
  totalTickets,
  openTickets,
  inProgressTickets,
  resolvedTickets,
  closedTickets,
  highPriorityTickets,
  recentTickets,
] = await Promise.all([
  Ticket.countDocuments(),
  Ticket.countDocuments({ status: "open" }),
  Ticket.countDocuments({ status: "in-progress" }),
  Ticket.countDocuments({ status: "resolved" }),
  Ticket.countDocuments({ status: "closed" }),
  Ticket.countDocuments({
    priority: { $in: ["high", "critical"] },
  }),
  Ticket.find()
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .sort({ createdAt: -1 })
    .limit(5),
]);

    res.json({
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      highPriorityTickets,
      recentTickets,
    });
  } catch (error) {
    console.error("Dashboard metrics error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard metrics" });
  }
};

module.exports = { getDashboardMetrics };

