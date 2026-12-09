
import useAdminInsights from "../../../hooks/useAdminInsights";
import AgentPerformance from "./AgentPerformance";
import SlaMonitoring from "./SlaMonitoring";

const AdminInsights = () => {
  const {
    agentPerformance,
    slaSummary,
    slaTickets,
    loading,
    error,
    fetchInsights,
  } = useAdminInsights();

  if (loading) {
    return (
      <div className="bg-white border rounded-xl p-8 text-center text-slate-500">
        Loading admin insights...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-5">
        <p className="text-sm text-red-700">{error}</p>
        <button
          onClick={fetchInsights}
          className="mt-2 text-sm underline text-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <AgentPerformance agents={agentPerformance} />

      <SlaMonitoring
        summary={slaSummary}
        tickets={slaTickets}
      />
    </div>
  );
};

export default AdminInsights;
