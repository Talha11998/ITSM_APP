
const SlaStatusBadge = ({ status }) => {
  const styles = {
    met: "bg-green-50 text-green-700",
    pending: "bg-blue-50 text-blue-700",
    "at-risk": "bg-amber-50 text-amber-700",
    breached: "bg-red-50 text-red-700",
    not_applicable: "bg-slate-100 text-slate-600",
  };

  const labels = {
    met: "Met",
    pending: "Pending",
    "at-risk": "At Risk",
    breached: "Breached",
    not_applicable: "N/A",
  };

  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
        styles[status] || styles.not_applicable
      }`}
    >
      {labels[status] || "N/A"}
    </span>
  );
};

export default SlaStatusBadge;
