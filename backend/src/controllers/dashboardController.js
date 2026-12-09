const asyncHandler = require("express-async-handler");
const Ticket = require("../models/Ticket");
const User = require("../models/User");

// helper to build role-based ticket filter
const getRoleBasedQuery = (user) => {
  if (user.role === "user") {
    return { createdBy: user._id };
  }

  if (user.role === "agent") {
    return { assignedTo: user._id };
  }

  return {};
};

// @desc    Get dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private
const getDashboardSummary = asyncHandler(async (req, res) => {
  const query = getRoleBasedQuery(req.user);

  const totalTickets = await Ticket.countDocuments(query);
  const openTickets = await Ticket.countDocuments({ ...query, status: "open" });
  const inProgressTickets = await Ticket.countDocuments({
    ...query,
    status: "in-progress",
  });
  const resolvedTickets = await Ticket.countDocuments({
    ...query,
    status: "resolved",
  });
  const closedTickets = await Ticket.countDocuments({
    ...query,
    status: "closed",
  });

  async function run() {
    try {
        const [A, B] = await Promise.all([a(), b()]);
        console.log(A, B);
    } catch (err) {
        console.log(err);
    }
}

run();
  const priorityStats = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };

  priorityStatsRaw.forEach((item) => {
    priorityStats[item._id] = item.count;
  });

  const recentTickets = await Ticket.find(query)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .sort({ createdAt: -1 })
    .limit(5);

  const response = {
    summary: {
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
    },
    priorityStats,
    recentTickets,
  };

  if (req.user.role === "admin") {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalAgents = await User.countDocuments({ role: "agent" });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    response.userStats = {
      totalUsers,
      totalAgents,
      totalAdmins,
    };
  }

  res.json(response);
});

// @desc    Get ticket counts grouped by category
// @route   GET /api/dashboard/category-breakdown
// @access  Private
const getCategoryBreakdown = asyncHandler(async (req, res) => {
  const query = getRoleBasedQuery(req.user);

  const categoryStats = await Ticket.aggregate([
    { $match: query },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.json(categoryStats);
});

// @desc    Get ticket counts grouped by status
// @route   GET /api/dashboard/status-breakdown
// @access  Private
const getStatusBreakdown = asyncHandler(async (req, res) => {
  const query = getRoleBasedQuery(req.user);

  const statusStats = await Ticket.aggregate([
    { $match: query },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  res.json(statusStats);
});

module.exports = {
  getDashboardSummary,
  getCategoryBreakdown,
  getStatusBreakdown,
};