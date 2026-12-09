
import SlaStatusBadge from "./SlaStatusBadge";
import SlaTimeRemaining from "./SlaTimeRemaining";

const SlaTicketTable = ({ tickets = [] }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Ticket</th>
              <th className="p-4">Priority</th>
              <th className="p-4">Assigned Agent</th>
              <th className="p-4">Response SLA</th>
              <th className="p-4">Resolution SLA</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {tickets.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-10 text-center text-slate-500">
                  No tickets found.
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => (
                <tr key={ticket._id}>
                  <td className="p-4">
                    <p className="font-semibold text-sm text-slate-800">
                      {ticket.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      #{ticket._id?.slice(-6)}
                    </p>
                  </td>

                  <td className="p-4 capitalize text-sm">
                    {ticket.priority}
                  </td>

                  <td className="p-4 text-sm text-slate-600">
                    {ticket.assignedTo?.name || "Unassigned"}
                  </td>

                  <td className="p-4">
                    <SlaStatusBadge status={ticket.sla?.response?.status} />
                    <div className="mt-2">
                      <SlaTimeRemaining
                        remainingMs={ticket.sla?.response?.remainingMs}
                        status={ticket.sla?.response?.status}
                      />
                    </div>
                  </td>

                  <td className="p-4">
                    <SlaStatusBadge status={ticket.sla?.resolution?.status} />
                    <div className="mt-2">
                      <SlaTimeRemaining
                        remainingMs={ticket.sla?.resolution?.remainingMs}
                        status={ticket.sla?.resolution?.status}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SlaTicketTable;
