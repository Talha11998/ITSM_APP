
import { LayoutDashboard, RefreshCw, LogOut } from "lucide-react";
import NotificationBell from "../notifications/NotificationBell";

const DashboardHeader = ({ onRefresh, onLogout }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center
      justify-between gap-4 mb-8">

      <div>
        <div className="flex items-center gap-2 text-teal-600 mb-2">
          <LayoutDashboard size={18} />
          <span className="text-sm font-semibold uppercase">
            Administration
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
          Admin Dashboard
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Monitor tickets, agents and IT support operations.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />

        <button
          onClick={onRefresh}
          className="flex items-center gap-2 px-4 py-2.5
          bg-white border border-slate-200 rounded-lg
          text-slate-600 hover:bg-slate-100 transition"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2.5
          bg-red-50 border border-red-200 rounded-lg
          text-red-600 font-semibold hover:bg-red-600
          hover:text-white transition"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default DashboardHeader;
