
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const AgentPerformance = ({ agents = [] }) => {
  return (
    <section className="space-y-5">

      <div>
        <h2 className="text-lg font-bold text-slate-800">
          Agent Performance
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Assigned, resolved and pending tickets per agent.
        </p>
      </div>

      <div className="bg-white border border-slate-200
        rounded-xl p-5 shadow-sm">

        {agents.length === 0 ? (
          <p className="text-center text-slate-500 py-10">
            No agent data available.
          </p>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agents}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />

                <Bar dataKey="assigned" name="Assigned" fill="#0d9488" />
                <Bar dataKey="resolved" name="Resolved" fill="#6366f1" />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200
        rounded-xl overflow-hidden shadow-sm">

        <div className="p-5 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">
            Agent Performance Details
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Agent</th>
                <th className="p-4">Assigned</th>
                <th className="p-4">Resolved</th>
                <th className="p-4">Pending</th>
                <th className="p-4">Resolution Rate</th>
                <th className="p-4">Avg. Hours</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {agents.map((agent) => (
                <tr key={agent._id}>
                  <td className="p-4">
                    <p className="font-semibold text-sm text-slate-800">
                      {agent.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {agent.email}
                    </p>
                  </td>

                  <td className="p-4 text-sm">{agent.assigned}</td>
                  <td className="p-4 text-sm text-emerald-600">
                    {agent.resolved}
                  </td>
                  <td className="p-4 text-sm text-amber-600">
                    {agent.pending}
                  </td>

                  <td className="p-4 min-w-40">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-500"
                          style={{
                            width: `${Math.min(agent.resolutionRate || 0, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs">
                        {agent.resolutionRate || 0}%
                      </span>
                    </div>
                  </td>

                  <td className="p-4 text-sm">
                    {agent.avgResolutionHours || 0} hrs
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default AgentPerformance;
