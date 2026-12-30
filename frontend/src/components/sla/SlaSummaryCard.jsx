
const SlaSummaryCard = ({ title, data, icon: Icon, color }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    teal: "bg-teal-50 text-teal-600",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-2">
            {data?.complianceRate ?? 0}%
          </h3>
          <p className="text-xs text-slate-500 mt-1">Compliance rate</p>
        </div>

        <div className={`p-3 rounded-xl ${colors[color] || colors.blue}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-5 text-sm">
        <p>Met: <strong>{data?.met ?? 0}</strong></p>
        <p>Pending: <strong>{data?.pending ?? 0}</strong></p>
        <p>At risk: <strong>{data?.atRisk ?? 0}</strong></p>
        <p>Breached: <strong>{data?.breached ?? 0}</strong></p>
      </div>
    </div>
  );
};

export default SlaSummaryCard;
