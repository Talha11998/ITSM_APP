
import { useCallback, useEffect, useState } from "react";
import { Clock3, ShieldCheck, RefreshCw } from "lucide-react";
import api from "../../../api/axios";
import SlaSummaryCard from "../../sla/SlaSummaryCard";
import SlaTicketTable from "../../sla/SlaTicketTable";
import SlaFilters from "../../sla/SlaFilters";

const SlaMonitoring = () => {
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

  const fetchSLAOverview = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/sla/overview", {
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
      console.error("SLA overview error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load SLA information"
      );
    } finally {
      setLoading(false);
    }
  }, [search, priority, status]);

  useEffect(() => {
    fetchSLAOverview(1);
  }, [fetchSLAOverview]);

  const handlePageChange = (newPage) => {
    fetchSLAOverview(newPage);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            SLA Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor service-level agreements, response times and resolution targets.
          </p>
        </div>
        <button
  onClick={() => fetchSLAOverview(pagination.page)}
  disabled={loading}
  className="inline-flex self-start sm:self-center h-fit w-fit items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
>
  <RefreshCw size={10} />
  Refresh
</button>
      </div>

      {/* SLA Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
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

      {/* Ticket Table Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-slate-800">
          SLA Ticket Monitoring
        </h2>

        <span className="text-sm text-slate-500">
          {pagination.total || 0} tickets
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
          Loading SLA information...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Results */}
      {!loading && !error && (
        <>
          <SlaTicketTable tickets={tickets} />

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-5">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm disabled:opacity-40 hover:bg-white"
                >
                  Previous
                </button>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm disabled:opacity-40 hover:bg-white"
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

export default SlaMonitoring;
