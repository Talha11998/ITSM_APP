
const SLA_POLICY = {
  critical: {
    responseMinutes: 15,
    resolutionMinutes: 240,
  },
  high: {
    responseMinutes: 30,
    resolutionMinutes: 480,
  },
  medium: {
    responseMinutes: 120,
    resolutionMinutes: 1440,
  },
  low: {
    responseMinutes: 240,
    resolutionMinutes: 2880,
  },
};

module.exports = SLA_POLICY;
