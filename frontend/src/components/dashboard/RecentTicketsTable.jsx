
const RecentTicketsTable = ({ tickets = [] }) => {
  const statusColors = {
    open: "bg-blue-50 text-blue-700",
    "in-progress": "bg-amber-50 text-amber-700",
    resolved: "bg-emerald-50 text-emerald-700",
    closed: "bg-slate-100 text-slate-600",
  };

  const priorityColors = {
    critical: "bg-red-100 text-red-700",
    high: "bg-orange-100 text-orange-700",
    medium: "bg-yellow-100 text-yellow-700",
    low: "bg-green-100 text-green-700",
  };

  return (
    <div className="bg-white border border-slate-200
      rounded-xl shadow-sm overflow-hidden">

      <div className="p-5 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800">
          Recent Tickets
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Latest incidents and service requests.
        </p>
      </div>

      {tickets.length === 0 ? (
        <p className="text-center text-slate-500 py-12">
          No recent tickets found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Ticket</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {tickets.map((ticket) => (
                <tr key={ticket._id} className="hover:bg-slate-50">

                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {ticket.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      #{ticket._id?.slice(-6)}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {ticket.createdBy?.name || "Unknown"}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {ticket.category?.name || ticket.category || "N/A"}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold
                      ${priorityColors[ticket.priority?.toLowerCase()] ||
                      "bg-slate-100 text-slate-600"}`}>
                      {ticket.priority || "N/A"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold
                      ${statusColors[ticket.status?.toLowerCase()] ||
                      "bg-slate-100 text-slate-600"}`}>
                      {ticket.status || "Unknown"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {ticket.createdAt
                      ? new Date(ticket.createdAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentTicketsTable;
