
const asyncHandler = require("express-async-handler");
const Ticket = require("../models/Ticket");
const User = require("../models/User");

// SLA targets in calendar minutes
const SLA_POLICIES = {
  critical: {
    response: 15,
    resolution: 240,
  },
  high: {
    response: 30,
    resolution: 480,
  },
  medium: {
    response: 120,
    resolution: 1440,
  },
  low: {
    response: 240,
    resolution: 2880,
  },
};

const getAdminInsights = asyncHandler(async (req, res) => {
  const now = new Date();

  // 1. Fetch all agents
  const agents = await User.find({
    role: "agent",
    isActive: true,
  }).select("name email department");

  // 2. Aggregate ticket performance
  const performanceStats = await Ticket.aggregate([
    {
      $match: {
        assignedTo: { $ne: null },
      },
    },
    {
      $group: {
        _id: "$assignedTo",

        assigned: { $sum: 1 },

        resolved: {
          $sum: {
            $cond: [
              { $in: ["$status", ["resolved", "closed"]] },
              1,
              0,
            ],
          },
        },

        pending: {
          $sum: {
            $cond: [
              { $in: ["$status", ["open", "in-progress"]] },
              1,
              0,
            ],
          },
        },

        avgResolutionMs: {
          $avg: {
            $cond: [
              { $ne: ["$resolvedAt", null] },
              { $subtract: ["$resolvedAt", "$createdAt"] },
              null,
            ],
          },
        },
      },
    },
  ]);

  const statsMap = new Map(
    performanceStats.map((item) => [
      item._id.toString(),
      item,
    ])
  );

  const agentPerformance = agents.map((agent) => {
    const stats = statsMap.get(agent._id.toString());

    const assigned = stats?.assigned || 0;
    const resolved = stats?.resolved || 0;
    const pending = stats?.pending || 0;

    return {
      _id: agent._id,
      name: agent.name,
      email: agent.email,
      department: agent.department,
      assigned,
      resolved,
      pending,

      resolutionRate: assigned
        ? Number(((resolved / assigned) * 100).toFixed(1))
        : 0,

      avgResolutionHours: stats?.avgResolutionMs
        ? Number(
            (stats.avgResolutionMs / 3600000).toFixed(1)
          )
        : 0,
    };
  });

  // 3. Fetch active tickets for SLA monitoring
  const activeTickets = await Ticket.find({
    status: { $in: ["open", "in-progress"] },
  })
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .populate("comments.user", "name role")
    .sort({ createdAt: 1 });

  const slaTickets = activeTickets.map((ticket) => {
    const priority =
      SLA_POLICIES[ticket.priority] || SLA_POLICIES.medium;

    const createdAt = new Date(ticket.createdAt);

    const responseDeadline = new Date(
      createdAt.getTime() +
      priority.response * 60 * 1000
    );

    const resolutionDeadline = new Date(
      createdAt.getTime() +
      priority.resolution * 60 * 1000
    );

    // First agent/admin response
    const firstAgentComment = ticket.comments
      .filter((comment) =>
        ["agent", "admin"].includes(comment.user?.role)
      )
      .sort(
        (a, b) =>
          new Date(a.createdAt) - new Date(b.createdAt)
      )[0];

    const firstResponseAt =
      ticket.firstResponseAt ||
      firstAgentComment?.createdAt ||
      null;

const responseBreached = firstResponseAt
  ? new Date(firstResponseAt) > responseDeadline
  : now > responseDeadline;

    const resolutionBreached =
      now > resolutionDeadline;

    const responseAtRisk =
      !firstResponseAt &&
      !responseBreached &&
      responseDeadline - now <= 60 * 60 * 1000;

    const resolutionAtRisk =
      !resolutionBreached &&
      resolutionDeadline - now <= 60 * 60 * 1000;

    return {
      _id: ticket._id,
      title: ticket.title,
      priority: ticket.priority,
      status: ticket.status,

      customer: ticket.createdBy?.name || "Unknown",
      assignedAgent: ticket.assignedTo?.name || "Unassigned",

      createdAt: ticket.createdAt,

      responseDeadline,
      resolutionDeadline,

      firstResponseAt,

      responseStatus: responseBreached
        ? "Breached"
        : responseAtRisk
        ? "At Risk"
        : firstResponseAt
        ? "Responded"
        : "Within SLA",

      resolutionStatus: resolutionBreached
        ? "Breached"
        : resolutionAtRisk
        ? "At Risk"
        : "Within SLA",

      breached:
        responseBreached || resolutionBreached,

      atRisk:
        !responseBreached &&
        !resolutionBreached &&
        (responseAtRisk || resolutionAtRisk),
    };
  });

  // 4. SLA summary
  const breachedTickets = slaTickets.filter(
    (ticket) => ticket.breached
  ).length;

  const atRiskTickets = slaTickets.filter(
    (ticket) => ticket.atRisk
  ).length;

  const withinSLATickets =
    slaTickets.length - breachedTickets - atRiskTickets;

  res.json({
    agentPerformance,

    slaSummary: {
      totalActiveTickets: slaTickets.length,
      breachedTickets,
      atRiskTickets,
      withinSLATickets,
    },

    slaTickets,
  });
});

module.exports = { getAdminInsights };
