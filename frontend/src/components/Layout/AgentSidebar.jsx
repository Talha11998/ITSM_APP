import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Inbox,
  AlertTriangle,
  Timer,
  ChartNoAxesCombined,
  BookOpen,
  UserRound,
  Headset,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import "./Sidebar.css";

const AgentSidebar = ({
  user,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const navGroups = [
    {
      title: "WORKSPACE",
      items: [
        {
          title: "My Dashboard",
          path: "/agent-dashboard",
          icon: LayoutDashboard,
          active: true,
        },
        {
          title: "My Assigned Tickets",
          path: "/agent/tickets",
          icon: Ticket,
          active:true,
        },
      ],
    },
    {
      title: "PERFORMANCE",
      items: [
        {
          title: "SLA Monitoring",
          path:"/agent/sla",
          icon: Timer,
          active:true,
        },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full min-h-screen w-full flex-col bg-slate-950 text-white">

      {/* Brand */}
      <div
        className={`flex h-20 shrink-0 items-center gap-3 border-b border-white/10 ${
          collapsed ? "justify-center px-2" : "px-6"
        }`}
      >
        <div className="shrink-0 rounded-xl bg-blue-600 p-2.5">
          <Headset size={23} />
        </div>

        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Agent Profile */}
      <div
        className={`flex items-center border-b border-white/10 py-5 ${
          collapsed ? "justify-center px-2" : "gap-3 px-5"
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/20 font-bold text-blue-300">
          {(user?.name || user?.fullName || "A")
            .charAt(0)
            .toUpperCase()}
        </div>

        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name || user?.fullName || "Agent"}
            </p>
            <p className="text-xs text-slate-400">
              Support Agent
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-7">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-8">

            {!collapsed && (
              <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[2px] text-slate-500">
                {group.title}
              </p>
            )}

            <nav className="space-y-2">
              {group.items.map((item) => {
                const Icon = item.icon;

                return item.path ? (
                  <NavLink
                    key={item.title}
                    to={item.path}
                    end
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.title : ""}
                    className={({ isActive }) =>
                      `group flex items-center rounded-xl py-3 text-sm font-medium transition-all duration-200 ${
                        collapsed
                          ? "justify-center px-2"
                          : "gap-3 px-4"
                      } ${
                        isActive
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-950/40"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    {!collapsed && <span>{item.title}</span>}
                  </NavLink>
                ) : (
                  <div
                    key={item.title}
                    title={
                      collapsed
                        ? `${item.title} - Coming soon`
                        : "Coming soon"
                    }
                    className={`flex cursor-not-allowed items-center rounded-xl py-3 text-sm font-medium text-slate-500 opacity-60 ${
                      collapsed
                        ? "justify-center px-2"
                        : "gap-3 px-4"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    {!collapsed && (
                      <>
                        <span>{item.title}</span>
                        <span className="ml-auto text-[9px] uppercase tracking-wide">
                          Soon
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer */}
      {!collapsed && (
        <div className="mx-4 mb-4 rounded-2xl border border-white/10 bg-slate-900 p-4">
          <Headset className="mb-3 text-blue-400" size={21} />
          <h3 className="text-sm font-semibold">
            Agent Workspace
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Manage tickets, monitor SLAs and deliver better support.
          </p>
        </div>
      )}

      {/* Logout */}
      <div className="shrink-0 border-t border-white/10 p-4">
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : ""}
          className={`flex w-full items-center rounded-xl py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 ${
            collapsed ? "justify-center" : "gap-3 px-3"
          }`}
        >
          <LogOut size={19} />
          {!collapsed && "Logout"}
        </button>
      </div>

      {/* Collapse Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-24 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md hover:bg-blue-50 lg:flex"
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronRight size={16} />
        ) : (
          <ChevronLeft size={16} />
        )}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`relative hidden h-screen shrink-0 overflow-visible transition-all duration-300 lg:sticky lg:top-0 lg:flex ${
          collapsed ? "w-[72px]" : "w-[260px]"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <div className="relative h-full w-72 max-w-[85vw]">
            {sidebarContent}
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/60 backdrop-blur-sm"
            aria-label="Close navigation"
          />
        </div>
      )}
    </>
  );
};

export default AgentSidebar;