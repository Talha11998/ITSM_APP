import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Plus,
  AlertCircle,
  CircleHelp,
  LogOut,
  Headphones,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const UserSidebar = ({
  user,
  mobileOpen,
  setMobileOpen,
  collapsed,
  setCollapsed,
}) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const navItems = [
    { title: "My Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { title: "My Requests", path: "/tickets", icon: Ticket },
    { title: "Create Request", path: "/tickets/create", icon: Plus },
    { title: "Incidents", path: "/incidents", icon: AlertCircle },
  ];

  const sidebarContent = (
    <div className="relative flex h-full min-h-screen w-full flex-col bg-slate-950 text-white">
      {/* Brand */}
      <div className={`flex h-20 shrink-0 items-center gap-3 border-b border-white/10 ${collapsed ? "justify-center px-2" : "px-6"}`}>
        <div className="shrink-0 rounded-xl bg-teal-500 p-2.5">
          <Headphones size={23} />
        </div>

        {!collapsed && (
          <div className="min-w-0">
            {/* <h1 className="text-lg font-bold">ServiceDesk</h1> */}
            <p className="text-xs text-slate-400">ITSM Platform</p>
          </div>
        )}

        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-7">
        {!collapsed && (
          <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[2px] text-slate-500">
            Workspace
          </p>
        )}

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={true}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.title : ""}
                className={({ isActive }) =>
                  `group flex items-center rounded-xl py-3 text-sm font-medium transition-all duration-200 ${
                    collapsed ? "justify-center px-2" : "gap-3 px-4"
                  } ${
                    isActive
                      ? "bg-teal-500 text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {!collapsed && <span>{item.title}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-slate-900 p-4">
            <CircleHelp className="mb-3 text-teal-400" size={21} />
            <h3 className="text-sm font-semibold">Need assistance?</h3>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Our support team is ready to help with your IT issues.
            </p>
            <button
              onClick={() => {
                navigate("/tickets/create");
                setMobileOpen(false);
              }}
              className="mt-4 text-xs font-semibold text-teal-400"
            >
              Get support →
            </button>
          </div>
        )}
      </div>

      {/* User profile */}
      <div className="shrink-0 border-t border-white/10 p-4">
        
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : ""}
          className={`flex w-full items-center rounded-xl py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 ${
            collapsed ? "justify-center" : "gap-3 px-3"
          }`}
        >
          <LogOut size={18} />
          {!collapsed && "Logout"}
        </button>
      </div>

      {/* Desktop collapse button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-24 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md hover:bg-teal-50 lg:flex"
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden overflow-visible transition-all duration-300 ease-in-out lg:block ${
          collapsed ? "w-[72px]" : "w-[240px]"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="h-full w-72 max-w-[85vw]">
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

export default UserSidebar;
