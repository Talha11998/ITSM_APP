import React from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  CalendarDays,
  User,
  Tag,
  Briefcase,
  AlertCircle,
  RefreshCw,
  FileText,
  UserCheck,
  UserCog,
  Activity
} from "lucide-react";

const TicketList = ({
  tickets = [],
  users = [],
  currentUser,
  onRefresh
}) => {
  const navigate = useNavigate();

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await api.patch(`/tickets/${ticketId}/status`, {
        status: newStatus
      });

      onRefresh?.();
    } catch (error) {
      console.error("Failed to update status", error);
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleAssignChange = async (ticketId, assignedTo) => {
    try {
      await api.patch(`/tickets/${ticketId}/assign`, {
        assignedTo: assignedTo || null
      });

      onRefresh?.();
    } catch (error) {
      console.error("Failed to assign ticket", error);
      alert(error.response?.data?.message || "Failed to assign ticket");
    }
  };

  const priorityStyles = {
    low: "bg-slate-100 text-slate-600 border-slate-200",
    medium: "bg-blue-50 text-blue-700 border-blue-200",
    high: "bg-orange-50 text-orange-700 border-orange-200",
    critical: "bg-red-50 text-red-700 border-red-200"
  };

  const statusStyles = {
    open: "bg-blue-50 text-blue-700 border-blue-200",
    "in-progress": "bg-amber-50 text-amber-700 border-amber-200",
    resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed: "bg-slate-100 text-slate-600 border-slate-200"
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatStatus = (status) => {
    if (!status) return "Open";

    return status
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const isAdmin = currentUser?.role === "admin";
  const canUpdateStatus =
    isAdmin || currentUser?.role === "agent";

  if (!Array.isArray(tickets) || tickets.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
        <div className="w-14 h-14 mx-auto rounded-xl bg-slate-100 flex items-center justify-center">
          <AlertCircle className="text-slate-400" size={26} />
        </div>

        <h3 className="text-lg font-semibold text-slate-800 mt-4">
          No tickets found
        </h3>

        <p className="text-sm text-slate-500 mt-1">
          There are currently no support tickets to display.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      {/* LIST HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {isAdmin ? "All Support Tickets" : "My Support Tickets"}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Manage and monitor ticket progress.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-2 rounded-lg bg-teal-50 text-teal-700 text-sm font-semibold">
            {tickets.length} Tickets
          </span>

          <button
            onClick={onRefresh}
            className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            title="Refresh tickets"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {/* INDIVIDUAL RECTANGULAR TICKET CARDS */}
      
{tickets.map((ticket) => (
  <article
    key={ticket._id}
    className="bg-white border border-slate-200 rounded-xl hover:border-teal-300 hover:shadow-md transition-all duration-200 overflow-hidden"
  >
    <div className="p-4 lg:p-5">

      {/* TOP ROW: ID, STATUS, PRIORITY, ACTION */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex flex-wrap items-center gap-2">

          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-bold">
            #{ticket._id.slice(-6).toUpperCase()}
          </span>

          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
            statusStyles[ticket.status] || statusStyles.open
          }`}>
            {formatStatus(ticket.status)}
          </span>

          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
            priorityStyles[ticket.priority] || priorityStyles.medium
          }`}>
            {ticket.priority?.toUpperCase() || "MEDIUM"}
          </span>

        </div>

        <button
          onClick={() => navigate(`/tickets/${ticket._id}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 transition"
        >
          <Eye size={15} />
          View Details
        </button>

      </div>

      {/* TITLE AND DESCRIPTION */}
      <div className="mt-3">

        <h3 className="text-base font-bold text-slate-900">
          {ticket.title}
        </h3>

        <p className="text-sm text-slate-500 mt-1 line-clamp-1">
          {ticket.description}
        </p>

      </div>

      {/* COMPACT INFORMATION ROW */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-4 pt-3 border-t border-slate-100">

        {/* CATEGORY */}
        <div className="flex items-center gap-2">
          <Tag size={15} className="text-teal-600 shrink-0" />
          <span className="text-xs text-slate-400">Category:</span>
          <span className="text-xs font-semibold text-slate-700">
            {ticket.category || "N/A"}
          </span>
        </div>

        {/* AFFECTED SERVICE */}
        <div className="flex items-center gap-2">
          <Briefcase size={15} className="text-teal-600 shrink-0" />
          <span className="text-xs text-slate-400">Service:</span>
          <span className="text-xs font-semibold text-slate-700">
            {ticket.affectedService || "N/A"}
          </span>
        </div>

        {/* CREATED BY */}
        <div className="flex items-center gap-2">
          <User size={15} className="text-teal-600 shrink-0" />
          <span className="text-xs text-slate-400">Created:</span>
          <span className="text-xs font-semibold text-slate-700">
            {ticket.createdBy?.name || "Unknown"}
          </span>
        </div>

        {/* CREATED DATE */}
        <div className="flex items-center gap-2">
          <CalendarDays size={15} className="text-teal-600 shrink-0" />
          <span className="text-xs text-slate-400">Date:</span>
          <span className="text-xs font-semibold text-slate-700">
            {formatDate(ticket.createdAt)}
          </span>
        </div>

        {/* REQUEST TYPE */}
        <div className="flex items-center gap-2">
          <FileText size={15} className="text-teal-600 shrink-0" />
          <span className="text-xs text-slate-400">Type:</span>
          <span className="text-xs font-semibold text-slate-700">
            {ticket.type === "service_request"
              ? "Service Request"
              : ticket.type === "incident"
              ? "Incident"
              : ticket.type || "N/A"}
          </span>
        </div>

        {/* ASSIGNED USER */}
        <div className="flex items-center gap-2">
          <UserCheck size={15} className="text-teal-600 shrink-0" />
          <span className="text-xs text-slate-400">Assigned To:</span>
          <span className="text-xs font-semibold text-slate-700">
            {ticket.assignedTo?.name || "Unassigned"}
          </span>
        </div>

      </div>

      {/* BOTTOM ACTION ROW */}
      {(isAdmin || canUpdateStatus) && (
        <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-slate-100">

          {/* ADMIN ASSIGNMENT */}
          {isAdmin && (
            <div className="flex items-center gap-2">
              <UserCog size={16} className="text-slate-400" />

              <label className="text-xs font-semibold text-slate-500">
                Assign Agent:
              </label>

              <select
                value={ticket.assignedTo?._id || ""}
                onChange={(e) =>
                  handleAssignChange(ticket._id, e.target.value)
                }
                className="border border-slate-200 bg-white rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Unassigned</option>

                {users
                  .filter(u => u.role === "agent")
                  .map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          {/* STATUS UPDATE */}
          {canUpdateStatus && (
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-slate-400" />

              <label className="text-xs font-semibold text-slate-500">
                Status:
              </label>

              <select
                value={ticket.status || "open"}
                onChange={(e) =>
                  handleStatusChange(ticket._id, e.target.value)
                }
                className="border border-slate-200 bg-white rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          )}

                </div>
      )}

    </div>
  </article>
))}

    </div>
  );
};

export default TicketList;
