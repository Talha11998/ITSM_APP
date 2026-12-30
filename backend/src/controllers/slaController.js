
const asyncHandler = require("express-async-handler");
const Ticket = require("../models/Ticket");
const calculateSLA = require("../utils/calculateSLA");
const SLA_POLICY = require("../utils/slaPolicy");


const getSLAOverview = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    priority,
    status,
    search,
  } = req.query;

  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

  const filter = {};

  // Priority filter
  if (
    priority &&
    ["low", "medium", "high", "critical"].includes(priority)
  ) {
    filter.priority = priority;
  }

  // Search by ticket title or description
  if (search?.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  // Fetch all matching tickets for SLA calculations
  const allTickets = await Ticket.find(filter).sort({ createdAt: -1 });

  const now = new Date();

  const slaTickets = allTickets.map((ticket) => {
    const ticketData = ticket.toObject();
    const policy = SLA_POLICY[ticketData.priority];

    if (policy && ticketData.createdAt) {
      const createdAt = new Date(ticketData.createdAt);

      if (!ticketData.responseDeadline) {
        ticketData.responseDeadline = new Date(
          createdAt.getTime() + policy.responseMinutes * 60000
        );
      }

      if (!ticketData.resolutionDeadline) {
        ticketData.resolutionDeadline = new Date(
          createdAt.getTime() + policy.resolutionMinutes * 60000
        );
      }
    }

    return {
      ...ticketData,
      sla: calculateSLA(ticketData, now),
    };
  });

  // Filter by response or resolution SLA status
  const filteredTickets = status
    ? slaTickets.filter(
        (ticket) =>
          ticket.sla.response.status === status ||
          ticket.sla.resolution.status === status
      )
    : slaTickets;

  const total = filteredTickets.length;
  const startIndex = (currentPage - 1) * pageSize;

  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + pageSize
  );

const createSummary = (metric) => {
  const counts = {
    met: 0,
    pending: 0,
    atRisk: 0,
    breached: 0,
  };

  slaTickets.forEach((ticket) => {
    const slaStatus = ticket.sla[metric].status;

    if (slaStatus === "met") counts.met++;
    if (slaStatus === "pending") counts.pending++;
    if (slaStatus === "at-risk") counts.atRisk++;
    if (slaStatus === "breached") counts.breached++;
  });

  // Only completed SLA targets count toward compliance
  const completed = counts.met + counts.breached;

  const complianceRate =
    completed > 0
      ? Number(((counts.met / completed) * 100).toFixed(2))
      : null;

  return {
    ...counts,
    complianceRate,
    completed,
  };
};
  res.status(200).json({
    success: true,

    summary: {
      response: createSummary("response"),
      resolution: createSummary("resolution"),
    },

    pagination: {
      total,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
    },

    tickets: paginatedTickets,
  });
});



const getAgentSLAOverview = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    priority,
    status,
    search,
  } = req.query;

  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

  // IMPORTANT: Only tickets assigned to the logged-in agent
  const filter = {
    assignedTo: req.user._id,
  };

  if (
    priority &&
    ["low", "medium", "high", "critical"].includes(priority)
  ) {
    filter.priority = priority;
  }

  if (search?.trim()) {
    const escapedSearch = search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const allTickets = await Ticket.find(filter)
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  const now = new Date();

  const slaTickets = allTickets.map((ticket) => {
    const ticketData = ticket.toObject();
    const policy = SLA_POLICY[ticketData.priority];

    if (policy && ticketData.createdAt) {
      const createdAt = new Date(ticketData.createdAt);

      if (!ticketData.responseDeadline) {
        ticketData.responseDeadline = new Date(
          createdAt.getTime() + policy.responseMinutes * 60000
        );
      }

      if (!ticketData.resolutionDeadline) {
        ticketData.resolutionDeadline = new Date(
          createdAt.getTime() + policy.resolutionMinutes * 60000
        );
      }
    }

    return {
      ...ticketData,
      sla: calculateSLA(ticketData, now),
    };
  });

  // Filter by SLA status
  const filteredTickets = status
    ? slaTickets.filter(
        (ticket) =>
          ticket.sla.response.status === status ||
          ticket.sla.resolution.status === status
      )
    : slaTickets;

  const total = filteredTickets.length;
  const startIndex = (currentPage - 1) * pageSize;

  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + pageSize
  );

  const createSummary = (metric) => {
    const counts = {
      met: 0,
      pending: 0,
      atRisk: 0,
      breached: 0,
    };

    slaTickets.forEach((ticket) => {
      const slaStatus = ticket.sla[metric].status;

      if (slaStatus === "met") counts.met++;
      if (slaStatus === "pending") counts.pending++;
      if (slaStatus === "at-risk") counts.atRisk++;
      if (slaStatus === "breached") counts.breached++;
    });

    const completed = counts.met + counts.breached;

    const complianceRate =
      completed > 0
        ? Number(((counts.met / completed) * 100).toFixed(2))
        : null;

    return {
      ...counts,
      completed,
      complianceRate,
    };
  };

  res.status(200).json({
    success: true,

    summary: {
      response: createSummary("response"),
      resolution: createSummary("resolution"),
    },

    pagination: {
      total,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
    },

    tickets: paginatedTickets,
  });
});



const getAgentPerformance = asyncHandler(async (req, res) => {
  const allowedRanges = [7, 30, 90];

  const requestedRange = Number(req.query.range) || 30;
  const days = allowedRanges.includes(requestedRange)
    ? requestedRange
    : 30;

  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - (days - 1));
  startDate.setHours(0, 0, 0, 0);

  // Only tickets currently assigned to this agent,
  // created within the selected reporting period.
  const tickets = await Ticket.find({
    assignedTo: req.user._id,
    createdAt: { $gte: startDate, $lte: now },
  }).sort({ createdAt: -1 });

  const slaTickets = tickets.map((ticket) => {
    const ticketData = ticket.toObject();
    const policy = SLA_POLICY[ticketData.priority];

    if (policy && ticketData.createdAt) {
      const createdAt = new Date(ticketData.createdAt);

      if (!ticketData.responseDeadline) {
        ticketData.responseDeadline = new Date(
          createdAt.getTime() + policy.responseMinutes * 60000
        );
      }

      if (!ticketData.resolutionDeadline) {
        ticketData.resolutionDeadline = new Date(
          createdAt.getTime() + policy.resolutionMinutes * 60000
        );
      }
    }

    return {
      ...ticketData,
      sla: calculateSLA(ticketData, now),
    };
  });

  const totalAssigned = slaTickets.length;

  const resolvedTickets = slaTickets.filter(
    (ticket) => ticket.resolvedAt
  );

  const openTickets = slaTickets.filter(
    (ticket) => ticket.status === "open"
  );

  const inProgressTickets = slaTickets.filter(
    (ticket) => ticket.status === "in-progress"
  );

  const average = (values) => {
    if (!values.length) return null;

    return Number(
      (
        values.reduce((sum, value) => sum + value, 0) /
        values.length
      ).toFixed(2)
    );
  };

  // Average first response time in minutes
  const responseTimes = slaTickets
    .filter((ticket) => ticket.firstResponseAt)
    .map(
      (ticket) =>
        (new Date(ticket.firstResponseAt) -
          new Date(ticket.createdAt)) / 60000
    )
    .filter((value) => value >= 0);

  // Average resolution time in hours
  const resolutionTimes = resolvedTickets
    .map(
      (ticket) =>
        (new Date(ticket.resolvedAt) -
          new Date(ticket.createdAt)) / 3600000
    )
    .filter((value) => value >= 0);

  const countSLA = (metric) => {
    const counts = {
      met: 0,
      breached: 0,
      pending: 0,
      atRisk: 0,
    };

    slaTickets.forEach((ticket) => {
      const result = ticket.sla[metric].status;

      if (result === "met") counts.met++;
      if (result === "breached") counts.breached++;
      if (result === "pending") counts.pending++;
      if (result === "at-risk") counts.atRisk++;
    });

    const completed = counts.met + counts.breached;

    return {
      ...counts,
      completed,
      complianceRate:
        completed > 0
          ? Number(
              ((counts.met / completed) * 100).toFixed(2)
            )
          : null,
    };
  };

  // Priority distribution
  const priorityDistribution = [
    "low",
    "medium",
    "high",
    "critical",
  ].map((priority) => ({
    name: priority,
    value: slaTickets.filter(
      (ticket) => ticket.priority === priority
    ).length,
  }));

  // Status distribution
  const statusDistribution = [
    "open",
    "in-progress",
    "resolved",
    "closed",
  ].map((status) => ({
    name: status,
    value: slaTickets.filter(
      (ticket) => ticket.status === status
    ).length,
  }));

  // Daily resolved-ticket trend
  const trendMap = new Map();

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    const key = date.toISOString().slice(0, 10);
    trendMap.set(key, 0);
  }

  resolvedTickets.forEach((ticket) => {
    const key = new Date(ticket.resolvedAt)
      .toISOString()
      .slice(0, 10);

    if (trendMap.has(key)) {
      trendMap.set(key, trendMap.get(key) + 1);
    }
  });

  const resolutionTrend = Array.from(
    trendMap,
    ([date, resolved]) => ({
      date,
      resolved,
    })
  );

  res.status(200).json({
    success: true,
    range: days,

    overview: {
      totalAssigned,
      resolved: resolvedTickets.length,
      open: openTickets.length,
      inProgress: inProgressTickets.length,
      averageResponseMinutes: average(responseTimes),
      averageResolutionHours: average(resolutionTimes),
    },

    sla: {
      response: countSLA("response"),
      resolution: countSLA("resolution"),
    },

    priorityDistribution,
    statusDistribution,
    resolutionTrend,
  });
});


module.exports = {
  getSLAOverview,
  getAgentSLAOverview,
  getAgentPerformance,
};