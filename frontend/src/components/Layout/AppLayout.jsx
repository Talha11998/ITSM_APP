import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import AgentSidebar from "./AgentSidebar";

const AppLayout = () => {
  const { user } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAgent = user?.role === "agent";

  return (
    <div className="flex min-h-screen w-full bg-gray-100">

      {isAgent ? (
        <AgentSidebar
          user={user}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
      ) : (
        <Sidebar />
      )}

      <main className="flex-1 min-w-0">

        {/* Mobile Agent Header */}
        {isAgent && (
          <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="font-semibold text-gray-800">
                ServiceDesk
              </h2>
              <p className="text-xs text-gray-500">
                Agent Workspace
              </p>
            </div>
          </div>
        )}

        <Outlet />

      </main>
    </div>
  );
};

export default AppLayout;