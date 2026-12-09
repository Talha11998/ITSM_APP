
const AT_RISK_WINDOW_MS = 60 * 60 * 1000;

const calculateMetric = (deadline, completedAt, now) => {
  if (!deadline) {
    return {
      status: "not_applicable",
      remainingMs: null,
    };
  }

  const deadlineTime = new Date(deadline).getTime();

  if (Number.isNaN(deadlineTime)) {
    return {
      status: "not_applicable",
      remainingMs: null,
    };
  }

  // Was the target completed?
  if (completedAt) {
    const completedTime = new Date(completedAt).getTime();

    return {
      status:
        !Number.isNaN(completedTime) && completedTime <= deadlineTime
          ? "met"
          : "breached",
      remainingMs: null,
    };
  }

  const remainingMs = deadlineTime - now.getTime();

  if (remainingMs < 0) {
    return { status: "breached", remainingMs: 0 };
  }

  if (remainingMs <= AT_RISK_WINDOW_MS) {
    return { status: "at-risk", remainingMs };
  }

  return { status: "pending", remainingMs };
};

const calculateSLA = (ticket, now = new Date()) => {
  return {
    response: calculateMetric(
      ticket.responseDeadline,
      ticket.firstResponseAt,
      now
    ),
    resolution: calculateMetric(
      ticket.resolutionDeadline,
      ticket.resolvedAt,
      now
    ),
  };
};

module.exports = calculateSLA;
