import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  ArrowUpRight,
  Filter,
  CalendarDays,
  User,
} from "lucide-react";
import api from "../api/axios";

const STATUS_OPTIONS = [
  "all",
  "open",
  "in-progress",
  "resolved",
  "closed",
];

const PRIORITY_OPTIONS = ["all", "critical", "high", "medium", "low"];

const normalize = (value = "") =>
  String(value).toLowerCase().replace(/\s+/g, "-");

const formatStatus = (value = "") =>
  value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  switch (normalize(status)) {
    case "open":
      return "bg-blue-50 text-blue-700";
    case "in-progress":
      return "bg-amber-50 text-amber-700";
    case "resolved":
      return "bg-emerald-50 text-emerald-700";
    case "closed":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const getPriorityStyle = (priority) => {
  switch (normalize(priority)) {
    case "critical":
      return "bg-red-50 text-red-700";
    case "high":
      return "bg-orange-50 text-orange-700";
    case "medium":
      return "bg-yellow-50 text-yellow-700";
    case "low":
      return "bg-green-50 text-green-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const getSlaInfo = (ticket) => {
  const now = Date.now();

  const responseDeadline = ticket.responseDeadline
    ? new Date(ticket.responseDeadline).getTime()
    : null;

  const resolutionDeadline = ticket.resolutionDeadline
    ? new Date(ticket.resolutionDeadline).getTime()
    : null;

  const responseBreached =
    responseDeadline &&
    !ticket.firstResponseAt &&
    now > responseDeadline;

  const resolutionBreached =
    resolutionDeadline &&
    !ticket.resolvedAt &&
    !["resolved", "closed"].includes(normalize(ticket.status)) &&
    now > resolutionDeadline;

  if (responseBreached || resolutionBreached) {
    return {
      label: "Breached",
      style: "bg-red-50 text-red-700",
    };
  }

  if (
    ["resolved", "closed"].includes(normalize(ticket.status))
  ) {
    return {
      label: "Completed",
      style: "bg-emerald-50 text-emerald-700",
    };
  }

  if (!responseDeadline && !resolutionDeadline) {
    return {
      label: "Not configured",
      style: "bg-gray-100 text-gray-600",
    };
  }

  return {
    label: "Within SLA",
    style: "bg-blue-50 text-blue-700",
  };
};

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-2">
          {value}
        </h3>
      </div>

      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} />
      </div>
    </div>

    <p className="text-xs text-gray-400 mt-3">{description}</p>
  </div>
);

const AgentTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const fetchTickets = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/tickets");

      const ticketData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || response.data?.tickets || [];

      setTickets(Array.isArray(ticketData) ? ticketData : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load assigned tickets."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      open: tickets.filter(
        (ticket) => normalize(ticket.status) === "open"
      ).length,
      inProgress: tickets.filter(
        (ticket) => normalize(ticket.status) === "in-progress"
      ).length,
      resolved: tickets.filter((ticket) =>
        ["resolved", "closed"].includes(normalize(ticket.status))
      ).length,
      critical: tickets.filter(
        (ticket) => normalize(ticket.priority) === "critical"
      ).length,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        !searchValue ||
        ticket.title?.toLowerCase().includes(searchValue) ||
        ticket._id?.toLowerCase().includes(searchValue) ||
        ticket.category?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        normalize(ticket.status) === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        normalize(ticket.priority) === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-blue-600 font-semibold mb-1">
              AGENT WORKSPACE
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              My Assigned Tickets
            </h1>

            <p className="text-gray-500 mt-2 text-sm">
              View, search, and manage tickets assigned to you.
            </p>
          </div>

          <button
            onClick={() => fetchTickets(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5
            bg-white border border-gray-200 rounded-xl text-sm font-medium
            text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Assigned"
            value={stats.total}
            icon={Ticket}
            color="bg-blue-50 text-blue-600"
            description="Tickets returned by your assigned-ticket API"
          />

          <StatCard
            title="Open Tickets"
            value={stats.open}
            icon={AlertCircle}
            color="bg-sky-50 text-sky-600"
            description="Tickets waiting for action"
          />

          <StatCard
            title="In Progress"
            value={stats.inProgress}
            icon={Clock}
            color="bg-amber-50 text-amber-600"
            description="Tickets currently being handled"
          />

          <StatCard
            title="Resolved / Closed"
            value={stats.resolved}
            icon={CheckCircle2}
            color="bg-emerald-50 text-emerald-600"
            description="Completed tickets"
          />
        </div>

        {/* Critical tickets notice */}
        {stats.critical > 0 && (
          <div className="flex items-center gap-3 p-4 mb-6 rounded-xl
          border border-red-100 bg-red-50 text-red-700">
            <AlertCircle size={21} />
            <p className="text-sm font-medium">
              You have {stats.critical} critical priority ticket(s) requiring
              attention.
            </p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100
        shadow-sm p-4 sm:p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={18} className="text-gray-500" />
            <h2 className="font-semibold text-gray-800">Filter Tickets</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, ticket ID, category..."
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4
                py-3 text-sm outline-none focus:ring-2 focus:ring-blue-100
                focus:border-blue-400"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3
              text-sm bg-white outline-none focus:ring-2 focus:ring-blue-100"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === "all" ? "All Statuses" : formatStatus(status)}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3
              text-sm bg-white outline-none focus:ring-2 focus:ring-blue-100"
            >
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  {priority === "all"
                    ? "All Priorities"
                    : formatStatus(priority)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-between items-center mt-4">
            <p className="text-xs text-gray-500">
              Showing {filteredTickets.length} of {tickets.length} tickets
            </p>

            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Clear filters
            </button>
          </div>
        </div>

        {/* Ticket list */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">
              Assigned Tickets
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Select a ticket to view its details and take action.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <RefreshCw size={25} className="animate-spin mx-auto mb-3" />
              Loading assigned tickets...
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <AlertCircle size={30} className="mx-auto text-red-500 mb-3" />
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={() => fetchTickets()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
              >
                Try again
              </button>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-12 text-center">
              <Ticket size={35} className="mx-auto text-gray-300 mb-3" />
              <h3 className="font-semibold text-gray-700">
                No tickets found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Ticket</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Priority</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">SLA</th>
                      <th className="px-6 py-4 font-semibold">Created</th>
                      <th className="px-6 py-4 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredTickets.map((ticket) => {
                      const sla = getSlaInfo(ticket);

                      return (
                        <tr
                          key={ticket._id}
                          className="hover:bg-gray-50 transition"
                        >
                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-800">
                              {ticket.title || "Untitled ticket"}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              #{ticket._id?.slice(-8)}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-600">
                            {ticket.category || "—"}
                          </td>

                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs
                            font-semibold ${getPriorityStyle(ticket.priority)}`}>
                              {formatStatus(ticket.priority || "unknown")}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs
                            font-semibold ${getStatusStyle(ticket.status)}`}>
                              {formatStatus(ticket.status || "unknown")}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs
                            font-semibold ${sla.style}`}>
                              {sla.label}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {formatDate(ticket.createdAt)}
                          </td>

                          <td className="px-6 py-4">
                            <Link
                              to={`/agent/tickets/${ticket._id}`}
                              className="inline-flex items-center gap-1 text-sm
                              text-blue-600 hover:text-blue-800 font-semibold"
                            >
                              View <ArrowUpRight size={15} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile and tablet cards */}
              <div className="lg:hidden divide-y divide-gray-100">
                {filteredTickets.map((ticket) => {
                  const sla = getSlaInfo(ticket);

                  return (
                    <div key={ticket._id} className="p-4 sm:p-5">
                      <div className="flex justify-between items-start gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 break-words">
                            {ticket.title || "Untitled ticket"}
                          </h3>
                          <p className="text-xs text-gray-400 mt-1">
                            #{ticket._id?.slice(-8)}
                          </p>
                        </div>

                        <span className={`shrink-0 px-2.5 py-1 rounded-full
                        text-xs font-semibold ${getPriorityStyle(ticket.priority)}`}>
                          {formatStatus(ticket.priority || "unknown")}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs
                        font-semibold ${getStatusStyle(ticket.status)}`}>
                          {formatStatus(ticket.status || "unknown")}
                        </span>

                        <span className={`px-2.5 py-1 rounded-full text-xs
                        font-semibold ${sla.style}`}>
                          SLA: {sla.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-4">
                        <span className="flex items-center gap-1">
                          <Ticket size={14} />
                          {ticket.category || "No category"}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(ticket.createdAt)}
                        </span>
                      </div>

                      <Link
                        to={`/agent/tickets/${ticket._id}`}
                        className="mt-4 flex items-center justify-center gap-2
                        w-full bg-blue-600 hover:bg-blue-700 text-white
                        rounded-lg py-2.5 text-sm font-semibold"
                      >
                        View Ticket <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-5 text-center">
          Agent ticket workspace
        </p>
      </div>
    </div>
  );
};

export default AgentTickets;
