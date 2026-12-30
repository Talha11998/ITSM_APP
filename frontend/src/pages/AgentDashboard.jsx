import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Activity,
  TrendingUp,
  ArrowUpRight,
  CircleDot,
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "../components/notifications/NotificationBell";
const formatTimeRemaining = (deadline, now) => {
  if (!deadline) return "Not available";

  const difference = new Date(deadline).getTime() - now;

  if (difference <= 0) return "Overdue";

  const totalMinutes = Math.floor(difference / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;

  return `${minutes}m`;
};

const AgentDashboard = () => {
  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchTickets = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/tickets");

      setTickets(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load assigned tickets."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === "open").length,
    inProgress: tickets.filter(
      t => t.status === "in-progress"
    ).length,
    resolved: tickets.filter(
      t => t.status === "resolved"
    ).length,
    critical: tickets.filter(
      t => t.priority === "critical"
    ).length,
    high: tickets.filter(
      t => t.priority === "high"
    ).length,
  }), [tickets]);

  // SLA calculations
  const responseEligible = tickets.filter(
    ticket => ticket.responseDeadline && ticket.firstResponseAt
  );

  const responseCompliant = responseEligible.filter(
    ticket =>
      new Date(ticket.firstResponseAt) <=
      new Date(ticket.responseDeadline)
  );

  const resolutionEligible = tickets.filter(
    ticket =>
      ticket.resolutionDeadline &&
      ["resolved", "closed"].includes(ticket.status) &&
      ticket.resolvedAt
  );

  const resolutionCompliant = resolutionEligible.filter(
    ticket =>
      new Date(ticket.resolvedAt) <=
      new Date(ticket.resolutionDeadline)
  );

  const responseCompliance = responseEligible.length
    ? Math.round(
        responseCompliant.length / responseEligible.length * 100
      )
    : 0;

  const resolutionCompliance = resolutionEligible.length
    ? Math.round(
        resolutionCompliant.length / resolutionEligible.length * 100
      )
    : 0;

  const breachedSlas = tickets.filter(ticket => {
    const responseBreached =
      !ticket.firstResponseAt &&
      ticket.responseDeadline &&
      new Date(ticket.responseDeadline) < now;

    const resolutionBreached =
      !["resolved", "closed"].includes(ticket.status) &&
      ticket.resolutionDeadline &&
      new Date(ticket.resolutionDeadline) < now;

    return responseBreached || resolutionBreached;
  }).length;

  const getResponseSla = ticket => {
    if (ticket.firstResponseAt) {
      return {
        label: "Responded",
        color: "text-green-700 bg-green-50",
      };
    }

    const remaining = ticket.responseDeadline
      ? new Date(ticket.responseDeadline).getTime() - now
      : null;

    if (remaining === null) {
      return {
        label: "Not set",
        color: "text-gray-500 bg-gray-100",
      };
    }

    if (remaining <= 0) {
      return {
        label: "Breached",
        color: "text-red-700 bg-red-50",
      };
    }

    return {
      label: formatTimeRemaining(ticket.responseDeadline, now),
      color:
        remaining < 30 * 60 * 1000
          ? "text-orange-700 bg-orange-50"
          : "text-green-700 bg-green-50",
    };
  };

  const getResolutionSla = ticket => {
    if (["resolved", "closed"].includes(ticket.status)) {
      return {
        label: "Completed",
        color: "text-green-700 bg-green-50",
      };
    }

    const remaining = ticket.resolutionDeadline
      ? new Date(ticket.resolutionDeadline).getTime() - now
      : null;

    if (remaining === null) {
      return {
        label: "Not set",
        color: "text-gray-500 bg-gray-100",
      };
    }

    if (remaining <= 0) {
      return {
        label: "Breached",
        color: "text-red-700 bg-red-50",
      };
    }

    return {
      label: formatTimeRemaining(ticket.resolutionDeadline, now),
      color:
        remaining < 60 * 60 * 1000
          ? "text-orange-700 bg-orange-50"
          : "text-green-700 bg-green-50",
    };
  };

  const getPriorityStyle = priority => {
    const styles = {
      critical: "bg-red-100 text-red-700",
      high: "bg-orange-100 text-orange-700",
      medium: "bg-yellow-100 text-yellow-700",
      low: "bg-green-100 text-green-700",
    };

    return styles[priority?.toLowerCase()] ||
      "bg-gray-100 text-gray-600";
  };

  const getStatusStyle = status => {
    const styles = {
      open: "bg-blue-100 text-blue-700",
      "in-progress": "bg-purple-100 text-purple-700",
      resolved: "bg-green-100 text-green-700",
      closed: "bg-gray-100 text-gray-700",
    };

    return styles[status?.toLowerCase()] ||
      "bg-gray-100 text-gray-600";
  };

  // Search and status filtering
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const matchesStatus =
        statusFilter === "all" ||
        ticket.status === statusFilter;

      const searchValue = search.toLowerCase();

      const matchesSearch =
        ticket.title?.toLowerCase().includes(searchValue) ||
        ticket._id?.toLowerCase().includes(searchValue) ||
        ticket.createdBy?.name?.toLowerCase().includes(searchValue);

      return matchesStatus && matchesSearch;
    });
  }, [tickets, search, statusFilter]);

  // Priority distribution
  const priorityData = [
    { label: "Critical", value: stats.critical, color: "bg-red-500" },
    { label: "High", value: stats.high, color: "bg-orange-500" },
    {
      label: "Medium",
      value: tickets.filter(t => t.priority === "medium").length,
      color: "bg-yellow-500",
    },
    {
      label: "Low",
      value: tickets.filter(t => t.priority === "low").length,
      color: "bg-green-500",
    },
  ];

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading agent dashboard...
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-7">

      {/* Header */}
      
{/* Header */}
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div>
    <h1 className="text-2xl font-bold text-gray-800">
      Agent Dashboard
    </h1>

    <p className="text-gray-500 text-sm mt-1">
      Welcome back, {user?.name || "Agent"}
    </p>

    <p className="text-xs text-gray-400 mt-1">
      Manage your assigned tickets and SLA performance.
    </p>
  </div>

  {/* Right Side Actions */}
  <div className="flex items-center justify-end gap-3 sm:ml-auto">
    <NotificationBell />

    <button
      onClick={() => fetchTickets(true)}
      disabled={refreshing}
      className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition whitespace-nowrap"
    >
      <RefreshCw
        size={15}
        className={refreshing ? "animate-spin" : ""}
      />

      {refreshing ? "Refreshing..." : "Refresh Tickets"}
    </button>
  </div>
</div>


      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <span className="text-sm">{error}</span>
          <button
            onClick={() => fetchTickets()}
            className="text-sm font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {[
          {
            label: "Assigned Tickets",
            value: stats.total,
            icon: Ticket,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Open Tickets",
            value: stats.open,
            icon: CircleDot,
            color: "text-orange-600",
            bg: "bg-orange-50",
          },
          {
            label: "In Progress",
            value: stats.inProgress,
            icon: Activity,
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
          {
            label: "Resolved Tickets",
            value: stats.resolved,
            icon: CheckCircle2,
            color: "text-green-600",
            bg: "bg-green-50",
          },
        ].map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">
                    {item.label}
                  </p>
                  <h2 className="text-3xl font-bold text-gray-800 mt-2">
                    {item.value}
                  </h2>
                </div>

                <div className={`${item.bg} ${item.color} p-3 rounded-xl`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}

      </div>

      {/* SLA Performance */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Clock size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-800">
            SLA Performance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Response Compliance
            </p>
            <h3 className="text-3xl font-bold text-blue-600 mt-2">
              {responseCompliance}%
            </h3>
            <p className="text-xs text-gray-500 mt-2">
              {responseCompliant.length} of {responseEligible.length} responded tickets
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Resolution Compliance
            </p>
            <h3 className="text-3xl font-bold text-green-600 mt-2">
              {resolutionCompliance}%
            </h3>
            <p className="text-xs text-gray-500 mt-2">
              {resolutionCompliant.length} of {resolutionEligible.length} resolved tickets
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Breached SLAs
            </p>
            <h3 className="text-3xl font-bold text-red-600 mt-2">
              {breachedSlas}
            </h3>
            <p className="text-xs text-gray-500 mt-2">
              Tickets with overdue SLA targets
            </p>
          </div>

        </div>
      </section>

      {/* Priority Distribution */}
      <section className="bg-white border rounded-xl shadow-sm p-5">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-800">
            Priority Distribution
          </h2>
        </div>

        <div className="space-y-5">
          {priorityData.map(item => {
            const percentage = stats.total
              ? (item.value / stats.total) * 100
              : 0;

            return (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">
                    {item.label}
                  </span>
                  <span className="font-semibold text-gray-800">
                    {item.value}
                  </span>
                </div>

                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`${item.color} h-full rounded-full transition-all`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Assigned Tickets */}
      <section className="bg-white border rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                My Assigned Tickets
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                View and manage tickets assigned to you.
              </p>
            </div>

            <span className="text-sm text-gray-500">
              {filteredTickets.length} tickets found
            </span>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mt-5">

            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search ticket, ID or requester..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="p-12 text-center">
            <Ticket size={35} className="mx-auto text-gray-300 mb-3" />

            <h3 className="font-semibold text-gray-700">
              No tickets found
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">

              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-medium">Ticket</th>
                  <th className="px-5 py-4 font-medium">Priority</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Response SLA</th>
                  <th className="px-5 py-4 font-medium">Resolution SLA</th>
                  <th className="px-5 py-4 font-medium">Created By</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredTickets.map(ticket => {
                  const responseSla = getResponseSla(ticket);
                  const resolutionSla = getResolutionSla(ticket);

                  return (
                    <tr
                      key={ticket._id}
                      className="hover:bg-gray-50 transition"
                    >

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {ticket.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          #{ticket._id?.slice(-6).toUpperCase()}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getPriorityStyle(ticket.priority)}`}>
                          {ticket.priority || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(ticket.status)}`}>
                          {ticket.status?.replace("-", " ") || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${responseSla.color}`}>
                          {responseSla.label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${resolutionSla.color}`}>
                          {resolutionSla.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {ticket.createdBy?.name || "Unknown"}
                      </td>

                      <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                        {ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="px-5 py-4">
                        <Link
                          to={`/agent/tickets/${ticket._id}`}
                          className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:text-blue-800 whitespace-nowrap"
                        >
                          View
                          <ArrowUpRight size={15} />
                        </Link>
                      </td>

                    </tr>
                  );
                })}

              </tbody>
            </table>
          </div>
        )}

      </section>

    </div>
  );
};

export default AgentDashboard;
