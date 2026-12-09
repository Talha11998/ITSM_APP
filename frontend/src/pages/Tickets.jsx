import { useEffect, useState } from "react";
import api from "../api/axios";
import TicketForm from "../components/tickets/TicketForm";
import TicketList from "../components/tickets/TicketList";
import { useAuth } from "../context/AuthContext";
import UserSidebar from "../components/Layout/UserSidebar";

const Tickets = () => {
  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const ticketsPerPage = 5;

  const totalPages = Math.ceil(tickets.length / ticketsPerPage);

  const indexOfLastTicket = currentPage * ticketsPerPage;
  const indexOfFirstTicket = indexOfLastTicket - ticketsPerPage;

  const currentTickets = tickets.slice(indexOfFirstTicket, indexOfLastTicket);
  const fetchTickets = async () => {
    try {
      setError("");

      const response = await api.get("/tickets");

      setTickets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch tickets error:", err);
      setError(err.response?.data?.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setCurrentPage(1);
  }, [tickets.length]);
  const fetchUsers = async () => {
    try {
      const response = await api.get("/users");

      // Supports either an array or { data: [...] }
      const userData = Array.isArray(response.data)
        ? response.data
        : response.data?.data;

      setUsers(Array.isArray(userData) ? userData : []);
    } catch (err) {
      console.error("Fetch users error:", err);
      setUsers([]);
    }
  };

  useEffect(() => {
    if (!user) return;

    fetchTickets();

    if (user.role === "admin") {
      fetchUsers();
    }
  }, [user]);

  const handleTicketCreated = (newTicket) => {
    if (!newTicket) return;

    setTickets((prev) => [newTicket, ...prev]);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 py-6 lg:px-8">
      <div className="w-full max-w-7xl mx-auto space-y-7">
        {/* PAGE HEADER */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === "admin"
              ? "Ticket Management"
              : user?.role === "agent"
                ? "Assigned Tickets"
                : "My Tickets"}
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage, track and monitor IT support requests.
          </p>
        </div>

        {/* CREATE TICKET - USERS ONLY */}
        {/* {user?.role === "user" && (
          <TicketForm onCreated={handleTicketCreated} />
        )} */}

        {/* TICKET LIST CONTAINER */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Support Tickets
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  View and manage your tickets.
                </p>
              </div>

              <span className="bg-teal-50 text-teal-700 px-3 py-2 rounded-lg text-sm font-semibold">
                {tickets.length} Total
              </span>
            </div>
          </div>

          <div className="p-5 lg:p-6">
            {loading ? (
              <div className="py-16 text-center">
                <div className="w-9 h-9 mx-auto border-4 border-teal-100 border-t-teal-600 rounded-full animate-spin" />

                <p className="text-sm text-slate-500 mt-4">
                  Loading tickets...
                </p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-100 rounded-xl p-5 text-center">
                <p className="text-sm text-red-600">{error}</p>

                <button
                  onClick={fetchTickets}
                  className="mt-3 text-sm font-semibold text-red-700 hover:underline"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <TicketList
                  tickets={currentTickets}
                  users={users}
                  currentUser={user}
                  onRefresh={fetchTickets}
                />

                {/* PAGINATION */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-500">
                      Showing{" "}
                      <span className="font-semibold text-slate-700">
                        {indexOfFirstTicket + 1}-
                        {Math.min(indexOfLastTicket, tickets.length)}
                      </span>{" "}
                      of {tickets.length} tickets
                    </p>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setCurrentPage((prev) => prev - 1)}
                        disabled={currentPage === 1}
                        className="px-3 py-2 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>

                      {Array.from({ length: totalPages }, (_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentPage(index + 1)}
                          className={`w-8 h-8 rounded-lg text-xs font-semibold transition ${
                            currentPage === index + 1
                              ? "bg-teal-600 text-white shadow-sm"
                              : "border border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {index + 1}
                        </button>
                      ))}

                      <button
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tickets;
