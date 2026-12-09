
import { useCallback, useEffect, useState } from "react";
import { Clock3, ShieldCheck, RefreshCw } from "lucide-react";

import api from "../../api/axios";

import SlaSummaryCard from "../../components/sla/SlaSummaryCard";
import SlaTicketTable from "../../components/sla/SlaTicketTable";
import SlaFilters from "../../components/sla/SlaFilters";

const AgentSlaMonitoring = () => {
  const [summary, setSummary] = useState({
    response: null,
    resolution: null,
  });

  const [tickets, setTickets] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAgentSLA = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/sla/agent-overview", {
        params: {
          page,
          limit: 4,
          search,
          priority,
          status,
        },
      });

      const data = response.data;

      setSummary(data.summary);
      setTickets(data.tickets || []);
      setPagination(data.pagination);
    } catch (err) {
      console.error("Agent SLA error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load your SLA information"
      );
    } finally {
      setLoading(false);
    }
  }, [search, priority, status]);

  useEffect(() => {
    fetchAgentSLA(1);
  }, [fetchAgentSLA]);

  const handlePageChange = (newPage) => {
    fetchAgentSLA(newPage);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My SLA Monitoring
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track response deadlines, resolution targets
            and SLA compliance for your assigned tickets.
          </p>
        </div>

        <button
          onClick={() => fetchAgentSLA(pagination.page)}
          disabled={loading}
          className="inline-flex h-fit w-fit items-center gap-2 self-start rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* SLA Summary */}
      <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <SlaSummaryCard
          title="First Response SLA"
          data={summary?.response}
          icon={Clock3}
          color="blue"
        />

        <SlaSummaryCard
          title="Resolution SLA"
          data={summary?.resolution}
          icon={ShieldCheck}
          color="teal"
        />
      </div>

      {/* Filters */}
      <div className="mb-5">
        <SlaFilters
          search={search}
          setSearch={setSearch}
          priority={priority}
          setPriority={setPriority}
          status={status}
          setStatus={setStatus}
        />
      </div>

      {/* Tickets */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">
          My SLA Tickets
        </h2>

        <span className="text-sm text-slate-500">
          {pagination.total || 0} tickets
        </span>
      </div>

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading your SLA information...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {tickets.length > 0 ? (
            <SlaTicketTable tickets={tickets} />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <Clock3 className="mx-auto mb-3 text-slate-400" size={32} />

              <h3 className="font-semibold text-slate-700">
                No assigned SLA tickets
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Tickets assigned to you will appear here.
              </p>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-white disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AgentSlaMonitoring;
