
import { useEffect, useState } from "react";
import {
  Users,
  Clock,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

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

import api from "../../api/axios";

const AdminInsights = () => {
  const [data, setData] = useState({
    agentPerformance: [],
    slaSummary: {
      totalActiveTickets: 0,
      breachedTickets: 0,
      atRiskTickets: 0,
      withinSLATickets: 0,
    },
    slaTickets: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInsights = async () => {
    try {
      setError("");

      const response = await api.get(
        "/admin-insights"
      );

      setData(response.data);
    } catch (err) {
      console.error("Admin insights error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load agent performance and SLA data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRemainingTime = (deadline) => {
    const difference = new Date(deadline) - new Date();

    if (difference <= 0) {
      const overdueMinutes = Math.ceil(
        Math.abs(difference) / 60000
      );

      if (overdueMinutes < 60) {
        return `${overdueMinutes}m overdue`;
      }

      const hours = Math.floor(overdueMinutes / 60);
      const minutes = overdueMinutes % 60;

      return `${hours}h ${minutes}m overdue`;
    }

    const totalMinutes = Math.floor(difference / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours >= 24) {
      return `${Math.floor(hours / 24)}d remaining`;
    }

    return `${hours}h ${minutes}m remaining`;
  };

  const getSlaStyle = (status) => {
    const styles = {
      Breached: "bg-red-50 text-red-700",
      "At Risk": "bg-amber-50 text-amber-700",
      "Within SLA": "bg-emerald-50 text-emerald-700",
      Responded: "bg-blue-50 text-blue-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  const getPriorityStyle = (priority) => {
    const styles = {
      critical: "bg-red-100 text-red-700",
      high: "bg-orange-100 text-orange-700",
      medium: "bg-yellow-100 text-yellow-700",
      low: "bg-green-100 text-green-700",
    };

    return styles[priority?.toLowerCase()] ||
      "bg-slate-100 text-slate-600";
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
        <RefreshCw
          size={28}
          className="animate-spin mx-auto text-teal-600"
        />
        <p className="text-slate-500 mt-3">
          Loading admin insights...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-5">
        <p className="text-red-700 text-sm">{error}</p>

        <button
          onClick={fetchInsights}
          className="mt-3 text-sm font-semibold text-red-700 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const {
    agentPerformance,
    slaSummary,
    slaTickets,
  } = data;

  const slaCards = [
    {
      title: "Active Tickets",
      value: slaSummary.totalActiveTickets,
      icon: Clock,
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "SLA Breached",
      value: slaSummary.breachedTickets,
      icon: AlertTriangle,
      style: "bg-red-50 text-red-600",
    },
    {
      title: "Approaching Deadline",
      value: slaSummary.atRiskTickets,
      icon: TrendingUp,
      style: "bg-amber-50 text-amber-600",
    },
    {
      title: "Within SLA",
      value: slaSummary.withinSLATickets,
      icon: CheckCircle2,
      style: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">

      {/* SECTION 1: AGENT PERFORMANCE */}

      <section>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Agent Performance
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Monitor support team productivity and resolution rates.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={17} />
            {agentPerformance.length} Active Agents
          </div>

        </div>

        {/* Agent chart */}

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

          <h3 className="font-semibold text-slate-700 mb-5">
            Assigned vs Resolved Tickets
          </h3>

          {agentPerformance.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No agent performance data available.
            </p>
          ) : (
            <div className="h-80 w-full">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart
                  data={agentPerformance}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="assigned"
                    name="Assigned"
                    fill="#0d9488"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    fill="#6366f1"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="pending"
                    name="Pending"
                    fill="#f59e0b"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>
          )}

        </div>

        {/* Agent details table */}

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm mt-5 overflow-hidden">

          <div className="p-5 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">
              Agent Performance Details
            </h3>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Agent</th>
                  <th className="px-5 py-4">Assigned</th>
                  <th className="px-5 py-4">Resolved</th>
                  <th className="px-5 py-4">Pending</th>
                  <th className="px-5 py-4">Resolution Rate</th>
                  <th className="px-5 py-4">Avg. Resolution</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {agentPerformance.map((agent) => (

                  <tr key={agent._id} className="hover:bg-slate-50">

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {agent.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {agent.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      {agent.assigned}
                    </td>

                    <td className="px-5 py-4 text-sm text-emerald-600 font-semibold">
                      {agent.resolved}
                    </td>

                    <td className="px-5 py-4 text-sm text-amber-600 font-semibold">
                      {agent.pending}
                    </td>

                    <td className="px-5 py-4 min-w-40">

                      <div className="flex items-center gap-2">

                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">

                          <div
                            className="h-full bg-teal-500 rounded-full"
                            style={{
                              width: `${agent.resolutionRate}%`,
                            }}
                          />

                        </div>

                        <span className="text-xs font-semibold text-slate-600">
                          {agent.resolutionRate}%
                        </span>

                      </div>

                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {agent.avgResolutionHours} hrs
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </section>

      {/* SECTION 2: SLA MONITORING */}

      <section>

        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            SLA Monitoring
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Track response deadlines and ticket resolution deadlines.
          </p>
        </div>

        {/* SLA cards */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

          {slaCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
              >

                <div className="flex justify-between items-center">

                  <div>
                    <p className="text-sm text-slate-500">
                      {card.title}
                    </p>

                    <h3 className="text-2xl font-bold text-slate-800 mt-2">
                      {card.value}
                    </h3>
                  </div>

                  <div className={`p-3 rounded-xl ${card.style}`}>
                    <Icon size={23} />
                  </div>

                </div>

              </div>
            );
          })}

        </div>

        {/* SLA ticket table */}

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

          <div className="p-5 border-b border-slate-100 flex justify-between items-center">

            <div>
              <h3 className="font-semibold text-slate-800">
                SLA Ticket Tracking
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Active tickets requiring monitoring
              </p>
            </div>

            <button
              onClick={fetchInsights}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
              title="Refresh SLA data"
            >
              <RefreshCw size={17} />
            </button>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Ticket</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Agent</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">First Response</th>
                  <th className="px-5 py-4">Resolution SLA</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {slaTickets.length === 0 ? (

                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No active tickets to monitor.
                    </td>
                  </tr>

                ) : (

                  slaTickets.map((ticket) => (

                    <tr key={ticket._id} className="hover:bg-slate-50">

                      <td className="px-5 py-4 min-w-48">
                        <p className="text-sm font-semibold text-slate-800">
                          {ticket.title}
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          #{ticket._id.slice(-6)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {ticket.customer}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {ticket.assignedAgent}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getPriorityStyle(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </td>

                      <td className="px-5 py-4 min-w-44">

                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getSlaStyle(ticket.responseStatus)}`}>
                          {ticket.responseStatus}
                        </span>

                        {!ticket.firstResponseAt && (
                          <p className="text-xs text-slate-400 mt-2">
                            {getRemainingTime(ticket.responseDeadline)}
                          </p>
                        )}

                      </td>

                      <td className="px-5 py-4 min-w-44">

                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getSlaStyle(ticket.resolutionStatus)}`}>
                          {ticket.resolutionStatus}
                        </span>

                        <p className="text-xs text-slate-400 mt-2">
                          {getRemainingTime(ticket.resolutionDeadline)}
                        </p>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </div>

      </section>

    </div>
  );
};

export default AdminInsights;
