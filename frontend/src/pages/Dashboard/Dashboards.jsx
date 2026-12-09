import { useNavigate } from "react-router-dom";
import useAdminDashboard from "../../hooks/useAdminDashboard";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import MetricGrid from "../../components/dashboard/MetricGrid";
import TicketCharts from "../../components/dashboard/TicketCharts";
import RecentTicketsTable from "../../components/dashboard/RecentTicketsTable";
import AdminInsights from "../../components/dashboard/insights/AdminInsights";
import AgentWorkload from "../../components/dashboard/insights/AgentWorkload";

const Dashboard = () => {
  const navigate = useNavigate();
  const { tickets, users, metrics, loading, error, fetchData } =
    useAdminDashboard();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-600 font-medium">Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1600px] mx-auto space-y-8">
        <DashboardHeader onRefresh={fetchData} onLogout={handleLogout} />

        {error && (
          <div
            className="bg-red-50 border border-red-200
            text-red-700 rounded-xl p-4 flex justify-between gap-3"
          >
            <p className="text-sm">{error}</p>
            <button
              onClick={fetchData}
              className="text-sm font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Ticket Statistics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              Support Overview
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Current IT service desk statistics.
            </p>
          </div>

          <MetricGrid metrics={metrics} />
        </section>

        {/* Ticket Analytics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              Ticket Analytics
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Ticket status and priority distribution.
            </p>
          </div>

          <div
            className="bg-white border border-slate-200
            rounded-xl p-5 shadow-sm"
          >
            <TicketCharts metrics={metrics} />
          </div>
        </section>

        {/* Agent Performance and SLA */}
        <AdminInsights />
        <AgentWorkload tickets={tickets} users={users} />

        {/* Recent Tickets */}
        <RecentTicketsTable tickets={metrics.recentTickets || []} />
      </div>
    </main>
  );
};

export default Dashboard;
