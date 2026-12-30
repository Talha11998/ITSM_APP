import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  ArrowUpRight,
  Clock,
  Ticket,
  ChevronRight,
} from "lucide-react";

const FILTERS = ["all", "open", "in progress", "resolved", "closed"];

const normalize = (value = "") =>
  value.toLowerCase().replace(/_/g, " ").trim();

const statusStyles = {
  open: "bg-blue-50 text-blue-700",
  "in progress": "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
  closed: "bg-slate-100 text-slate-600",
};

const priorityStyles = {
  critical: "bg-red-50 text-red-700",
  high: "bg-orange-50 text-orange-700",
  medium: "bg-yellow-50 text-yellow-700",
  low: "bg-emerald-50 text-emerald-700",
};

const RecentTickets = ({
  tickets = [],
  statusFilter = "all",
  onFilterChange = () => {},
  loading = false,
}) => {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const ticketsPerPage = 3;

  // Search and status filtering
  const visibleTickets = useMemo(() => {
    const search = query.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const status = normalize(ticket.status);

      const matchesStatus =
        statusFilter === "all" || status === statusFilter;

      const matchesSearch =
        !search ||
        ticket.title?.toLowerCase().includes(search) ||
        ticket.description?.toLowerCase().includes(search) ||
        ticket.category?.name?.toLowerCase().includes(search) ||
        ticket.createdBy?.name?.toLowerCase().includes(search) ||
        ticket._id?.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [tickets, query, statusFilter]);

  // Reset pagination when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [query, statusFilter]);

  // Pagination calculations
  const totalPages = Math.ceil(
    visibleTickets.length / ticketsPerPage
  );

  const startIndex = (currentPage - 1) * ticketsPerPage;

  const currentTickets = visibleTickets.slice(
    startIndex,
    startIndex + ticketsPerPage
  );

  // Keep current page valid if tickets are removed or refreshed
  useEffect(() => {
    if (totalPages === 0) {
      setCurrentPage(1);
    } else if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Recent Tickets
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Monitor and manage your latest service requests
          </p>
        </div>

        <button
          onClick={() => navigate("/tickets")}
          className="flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          View all tickets
          <ArrowUpRight size={16} />
        </button>
      </div>

      {/* Search and Filters */}
      <div className="px-5 py-3 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400" />

          <select
            value={statusFilter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-teal-500 bg-white"
          >
            {FILTERS.map((filter) => (
              <option key={filter} value={filter}>
                {filter === "all"
                  ? "All Statuses"
                  : filter.replace(/\b\w/g, (char) =>
                      char.toUpperCase()
                    )}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ticket Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Ticket</th>
              <th className="px-5 py-3 font-semibold">Category</th>
              <th className="px-5 py-3 font-semibold">Priority</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Created</th>
              <th className="px-5 py-3 font-semibold text-right">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-5 py-10 text-center text-sm text-slate-500"
                >
                  Loading tickets...
                </td>
              </tr>
            ) : currentTickets.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-5 py-12 text-center">
                  <Ticket
                    size={30}
                    className="mx-auto text-slate-300 mb-2"
                  />
                  <p className="text-sm font-medium text-slate-600">
                    No tickets found
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try changing your search or filter
                  </p>
                </td>
              </tr>
            ) : (
              currentTickets.map((ticket) => {
                const status = normalize(ticket.status);
                const priority = normalize(ticket.priority);

                return (
                  <tr
                    key={ticket._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        #{ticket._id?.slice(-6).toUpperCase()}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {ticket.category?.name || "General"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          priorityStyles[priority] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {priority || "N/A"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          statusStyles[status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {status || "N/A"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock size={13} />
                        {formatDate(ticket.createdAt)}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() =>
                          navigate(`/tickets/${ticket._id}`)
                        }
                        title="View ticket"
                        className="inline-flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition"
                      >
                        <ChevronRight size={17} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="px-5 py-3 flex items-center justify-between border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing {startIndex + 1}–
            {Math.min(
              startIndex + ticketsPerPage,
              visibleTickets.length
            )}{" "}
            of {visibleTickets.length}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <span className="text-xs font-semibold text-teal-700">
              {currentPage} / {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
        <p className="text-xs text-slate-500">
          Showing {currentTickets.length} of {visibleTickets.length} filtered tickets
        </p>
      </div>
    </div>
  );
};

export default RecentTickets;
