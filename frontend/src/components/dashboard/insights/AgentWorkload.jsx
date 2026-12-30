
import React, { useMemo } from "react";

const getId = (value) => {
  if (!value) return null;

  if (typeof value === "object") {
    return value._id?.toString() || value.id?.toString() || null;
  }

  return value.toString();
};

const AgentWorkload = ({ tickets = [], users = [] }) => {
  const agents = useMemo(() => {
    const agentUsers = users.filter(
      (user) => user.role?.toLowerCase() === "agent"
    );
    console.log("Agentwoerkload");
    return agentUsers
      .map((agent) => {
        const agentId = getId(agent._id);

        const assignedTickets = tickets.filter(
          (ticket) => getId(ticket.assignedTo) === agentId
        );

        const activeTickets = assignedTickets.filter(
          (ticket) =>
            ["open", "in-progress"].includes(
              ticket.status?.toLowerCase()
            )
        );

        const resolvedTickets = assignedTickets.filter(
          (ticket) =>
            ["resolved", "closed"].includes(
              ticket.status?.toLowerCase()
            )
        );

        const criticalTickets = activeTickets.filter(
          (ticket) => ticket.priority === "critical"
        );

        return {
          ...agent,
          assignedCount: assignedTickets.length,
          activeCount: activeTickets.length,
          resolvedCount: resolvedTickets.length,
          criticalCount: criticalTickets.length,
        };
      })
      .sort((a, b) => b.activeCount - a.activeCount);
  }, [tickets, users]);

  const totalActive = agents.reduce(
    (total, agent) => total + agent.activeCount,
    0
  );

  const getWorkloadColor = (count) => {
    if (count >= 10) return "bg-red-500";
    if (count >= 6) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const getWorkloadLabel = (count) => {
    if (count >= 10) return "Heavy";
    if (count >= 6) return "Moderate";
    return "Light";
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Agent Workload Distribution
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Monitor agent assignments and active ticket workload.
          </p>
        </div>

        <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm font-semibold">
          {agents.length} Agents
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-500">
            Total Agents
          </p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">
            {agents.length}
          </h3>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-600">
            Active Tickets
          </p>
          <h3 className="text-2xl font-bold text-blue-700 mt-1">
            {totalActive}
          </h3>
        </div>

        <div className="bg-emerald-50 rounded-lg p-4">
          <p className="text-sm text-emerald-600">
            Resolved Tickets
          </p>
          <h3 className="text-2xl font-bold text-emerald-700 mt-1">
            {agents.reduce(
              (total, agent) => total + agent.resolvedCount,
              0
            )}
          </h3>
        </div>

      </div>

      {agents.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-slate-500 font-medium">
            No agents found.
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Registered agents will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">

          {agents.map((agent) => {
            const workloadShare =
              totalActive > 0
                ? (agent.activeCount / totalActive) * 100
                : 0;

            return (
              <div
                key={agent._id}
                className="border border-slate-100 rounded-lg p-4 hover:border-blue-200 transition"
              >

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      {agent.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {agent.name || agent.email || "Agent"}
                      </h3>

                      <p className="text-xs text-slate-500">
                        {agent.email || "Support Agent"}
                      </p>
                    </div>

                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full w-fit ${
                      agent.activeCount >= 10
                        ? "bg-red-100 text-red-700"
                        : agent.activeCount >= 6
                        ? "bg-amber-100 text-amber-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {getWorkloadLabel(agent.activeCount)} workload
                  </span>

                </div>

                <div className="grid grid-cols-3 gap-3 mt-5">

                  <div>
                    <p className="text-xs text-slate-500">
                      Assigned
                    </p>
                    <p className="text-lg font-bold text-slate-800">
                      {agent.assignedCount}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Active
                    </p>
                    <p className="text-lg font-bold text-blue-600">
                      {agent.activeCount}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Resolved
                    </p>
                    <p className="text-lg font-bold text-emerald-600">
                      {agent.resolvedCount}
                    </p>
                  </div>

                </div>

                <div className="mt-4">

                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-500">
                      Share of active workload
                    </span>

                    <span className="font-semibold text-slate-700">
                      {workloadShare.toFixed(1)}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getWorkloadColor(
                        agent.activeCount
                      )}`}
                      style={{
                        width: `${workloadShare}%`,
                      }}
                    />
                  </div>

                </div>

                {agent.criticalCount > 0 && (
                  <p className="text-xs text-red-600 font-medium mt-3">
                    ⚠ {agent.criticalCount} critical active ticket(s) require attention
                  </p>
                )}

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
};

export default AgentWorkload;
