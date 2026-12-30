const SlaTimeRemaining = ({ remainingMs, status }) => {
  if (status === "met") {
    return (
      <span className="text-xs text-green-600 font-medium">
        Completed within SLA
      </span>
    );
  }

  if (status === "breached") {
    return (
      <span className="text-xs text-red-600 font-medium">
        SLA breached
      </span>
    );
  }

  if (status === "not_applicable" || remainingMs == null) {
    return (
      <span className="text-xs text-slate-400">
        Not available
      </span>
    );
  }

  const minutes = Math.max(0, Math.floor(remainingMs / 60000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainingMinutes = minutes % 60;

  return (
    <span className="text-xs text-slate-500">
      {days > 0
        ? `${days}d ${hours}h remaining`
        : `${hours}h ${remainingMinutes}m remaining`}
    </span>
  );
};

export default SlaTimeRemaining;
