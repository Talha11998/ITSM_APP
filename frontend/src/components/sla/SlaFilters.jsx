
const SlaFilters = ({
  search,
  setSearch,
  priority,
  setPriority,
  status,
  setStatus,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3">
      <input
        type="text"
        placeholder="Search tickets..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
      >
        <option value="">All priorities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
      >
        <option value="">All SLA statuses</option>
        <option value="pending">Pending</option>
        <option value="at-risk">At Risk</option>
        <option value="breached">Breached</option>
        <option value="met">Met</option>
      </select>
    </div>
  );
};

export default SlaFilters;
