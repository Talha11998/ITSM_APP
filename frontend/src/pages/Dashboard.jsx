import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Ticket,
  Plus,
  Search,
  Bell,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  LogOut,
  Headphones,
  ArrowUpRight,
  RefreshCw,
  ChevronRight,
  CalendarDays,
  FileText,
  CircleHelp,
  X,
  Timer,
  Activity,
} from "lucide-react";
import axios from "axios";
import NotificationBell from "../components/notifications/NotificationBell";
import { useNavigate } from "react-router-dom";
const API_URL =
  import.meta.env.VITE_API_URL || "https://itsmappbackend.vercel.app";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const normalizeStatus = (status = "") =>
  status.toLowerCase().replace(/[_-]/g, " ").trim();

const getTicketId = (ticket) =>
  ticket.ticketNumber ||
  ticket.ticketId ||
  ticket._id?.slice(-6).toUpperCase() ||
  "N/A";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const value = normalizeStatus(status);

  if (value === "open") {
    return "bg-orange-50 text-orange-700 border-orange-200";
  }

  if (value === "in progress") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  if (value === "resolved") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (value === "closed") {
    return "bg-slate-100 text-slate-600 border-slate-200";
  }

  return "bg-slate-100 text-slate-600 border-slate-200";
};

const getPriorityStyle = (priority = "") => {
  const value = priority.toLowerCase();

  if (value === "critical") return "text-red-600";
  if (value === "high") return "text-orange-600";
  if (value === "medium") return "text-amber-600";

  return "text-emerald-600";
};

const getTimeRemaining = (deadline) => {
  if (!deadline) return null;

  const difference = new Date(deadline).getTime() - Date.now();

  if (Number.isNaN(difference)) return null;

  if (difference <= 0) return "Overdue";

  const hours = Math.floor(difference / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / 60000);

  if (days > 0) return `${days}d ${hours % 24}h remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;

  return `${minutes}m remaining`;
};

const StatCard = ({ title, value, description, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h2 className="text-3xl font-bold text-slate-900 mt-3">{value}</h2>
        <p className="text-xs text-slate-500 mt-2">{description}</p>
      </div>

      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [username, setUsername] = useState("");
  const token = localStorage.getItem("token");
  const user = getStoredUser();

  const fetchTickets = useCallback(
    async (isRefresh = false) => {
      try {
        setError("");

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await axios.get(`${API_URL}/api/tickets`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = response.data;
        const username = result.name;
        setUsername(username);
        console.log("result", result.name);
        setTickets(Array.isArray(result) ? result : result?.tickets || []);
      } catch (err) {
        console.error("User dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load your service requests.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Personal ticket statistics
  const stats = useMemo(() => {
    const total = tickets.length;

    const open = tickets.filter(
      (ticket) => normalizeStatus(ticket.status) === "open",
    ).length;

    const inProgress = tickets.filter(
      (ticket) => normalizeStatus(ticket.status) === "in progress",
    ).length;

    const resolved = tickets.filter((ticket) =>
      ["resolved", "closed"].includes(normalizeStatus(ticket.status)),
    ).length;

    return { total, open, inProgress, resolved };
  }, [tickets]);

  // Search and filter
  const filteredTickets = useMemo(() => {
    return tickets
      .filter((ticket) => {
        const status = normalizeStatus(ticket.status);

        const matchesFilter = filter === "all" || status === filter;

        const query = search.toLowerCase();

        const matchesSearch =
          !query ||
          ticket.title?.toLowerCase().includes(query) ||
          ticket.description?.toLowerCase().includes(query) ||
          ticket.category?.toLowerCase().includes(query) ||
          getTicketId(ticket).toLowerCase().includes(query);

        return matchesFilter && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0),
      );
  }, [tickets, filter, search]);

  // Active tickets with resolution deadlines
  const activeSlaTickets = useMemo(() => {
    return tickets
      .filter((ticket) =>
        ["open", "in progress"].includes(normalizeStatus(ticket.status)),
      )
      .filter((ticket) => ticket.resolutionDeadline)
      .sort(
        (a, b) =>
          new Date(a.resolutionDeadline) - new Date(b.resolutionDeadline),
      )
      .slice(0, 3);
  }, [tickets]);

  // Actual recent ticket updates
  const recentUpdates = useMemo(() => {
    return [...tickets]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0),
      )
      .slice(0, 4);
  }, [tickets]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const openTicket = (ticket) => {
    if (ticket._id) {
      navigate(`/ticket/${ticket._id}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Main Content */}
      <main className="min-h-screen w-full min-w-0">
        {" "}
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-5 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="font-bold text-slate-900">My Dashboard</h2>
              <p className="text-xs text-slate-500 mt-1">
                Your personal service desk
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchTickets(true)}
              disabled={refreshing}
              className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
              title="Refresh requests"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>

            <NotificationBell />

            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                {(username || user.fullName || "U").charAt(0).toUpperCase()}
              </div>

              <div className="max-w-32">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {username || "User"}
                </p>
                <p className="text-xs text-slate-500">My Account</p>
              </div>
            </div>
          </div>
        </header>
        {/* Keep your existing dashboard content here */}
        <div className="max-w-[1500px] mx-auto p-5 lg:p-8">
          {/* Welcome section */}
          <section className="flex flex-wrap justify-between items-center gap-5 mb-8">
            <div>
              <p className="text-sm text-teal-700 font-semibold mb-2">
                YOUR SERVICE DESK
              </p>

              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Welcome back, {username}!
              </h1>

              <p className="text-sm text-slate-500 mt-2">
                Track your requests and stay updated on your support issues.
              </p>
            </div>

            <button
              onClick={() => navigate("/tickets/create")}
              className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-sm transition"
            >
              <Plus size={19} />
              Create New Request
            </button>
          </section>

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mr-2 inline" size={18} />
              {error}
              <button
                onClick={() => fetchTickets()}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Personal Statistics */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Request Overview
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Requests"
                value={loading ? "..." : stats.total}
                description="All submitted requests"
                icon={Ticket}
                color="bg-blue-50 text-blue-600"
              />

              <StatCard
                title="Open Requests"
                value={loading ? "..." : stats.open}
                description="Waiting for support"
                icon={AlertCircle}
                color="bg-orange-50 text-orange-600"
              />

              <StatCard
                title="In Progress"
                value={loading ? "..." : stats.inProgress}
                description="Currently being handled"
                icon={Activity}
                color="bg-indigo-50 text-indigo-600"
              />

              <StatCard
                title="Resolved"
                value={loading ? "..." : stats.resolved}
                description="Successfully completed"
                icon={CheckCircle2}
                color="bg-emerald-50 text-emerald-600"
              />
            </div>
          </section>

          {/* Quick Actions */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Quick Actions
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  title: "Create Request",
                  description: "Submit a support ticket",
                  path: "/tickets/create",
                  icon: Plus,
                },
                {
                  title: "My Requests",
                  description: "Track your requests",
                  path: "/tickets",
                  icon: Ticket,
                },
                {
                  title: "Incidents",
                  description: "View reported incidents",
                  path: "/incidents",
                  icon: AlertCircle,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    onClick={() => navigate(item.path)}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="text-teal-600" size={23} />
                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} />
                  </button>
                );
              })}
            </div>
          </section>

          {/* SLA Monitoring */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              SLA Monitoring
            </h2>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              {loading ? (
                <p className="text-sm text-slate-500">
                  Loading SLA information...
                </p>
              ) : activeSlaTickets.length === 0 ? (
                <p className="py-5 text-center text-sm text-slate-500">
                  No active requests with resolution deadlines.
                </p>
              ) : (
                <div className="space-y-4">
                  {activeSlaTickets.map((ticket) => (
                    <div
                      key={ticket._id}
                      onClick={() => openTicket(ticket)}
                      className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-xs text-slate-400">
                          #{getTicketId(ticket)}
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {ticket.title}
                        </p>
                      </div>

                      <span
                        className={`text-sm font-semibold ${
                          getTimeRemaining(ticket.resolutionDeadline) ===
                          "Overdue"
                            ? "text-red-600"
                            : "text-teal-600"
                        }`}
                      >
                        <Clock size={16} className="mr-1 inline" />
                        {getTimeRemaining(ticket.resolutionDeadline)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* My Requests */}
          <section className="mb-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">My Requests</h2>

              <button
                onClick={() => navigate("/tickets")}
                className="text-sm font-semibold text-teal-700"
              >
                View All <ChevronRight size={16} className="inline" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search requests..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 sm:w-64"
                />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">All Requests</option>
                  <option value="open">Open</option>
                  <option value="in progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              {loading ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  Loading requests...
                </p>
              ) : filteredTickets.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  No requests found.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredTickets.slice(0, 5).map((ticket) => (
                    <div
                      key={ticket._id}
                      onClick={() => openTicket(ticket)}
                      className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-5 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">
                          #{getTicketId(ticket)}
                        </p>
                        <p className="mt-1 truncate font-semibold text-slate-800">
                          {ticket.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ticket.category || "General"} ·{" "}
                          {formatDate(ticket.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs ${getStatusStyle(ticket.status)}`}
                        >
                          {ticket.status}
                        </span>
                        <span
                          className={`text-xs font-semibold capitalize ${getPriorityStyle(ticket.priority)}`}
                        >
                          {ticket.priority || "Normal"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Recent Updates */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Recent Updates
            </h2>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              {loading ? (
                <p className="text-sm text-slate-500">Loading updates...</p>
              ) : recentUpdates.length === 0 ? (
                <p className="text-center text-sm text-slate-500">
                  No recent updates.
                </p>
              ) : (
                <div className="space-y-5">
                  {recentUpdates.map((ticket) => (
                    <div
                      key={ticket._id}
                      onClick={() => openTicket(ticket)}
                      className="flex cursor-pointer items-start gap-3"
                    >
                      <Activity size={19} className="mt-1 text-teal-600" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {ticket.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          #{getTicketId(ticket)} · Updated{" "}
                          {formatDate(ticket.updatedAt || ticket.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} ServiceDesk. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
