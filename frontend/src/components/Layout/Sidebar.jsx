import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Ticket,
  Users,
  FolderOpen,
  ShieldCheck,
  Headset,
} from "lucide-react";
import "./Sidebar.css";

const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    {
      title: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      roles: ["agent", "user"],
    },
    {
      title: "Dashboard",
      path: "/dashboards",
      icon: LayoutDashboard,
      roles: ["admin"],
    },
    {
      title: "Agent Dashboard",
      path: "/agent-dashboard",
      icon: Headset,
      roles: ["agent"],
    },
    {
      title: "Tickets",
      path: "/tickets",
      icon: Ticket,
      roles: [ "agent", "user"],
    },
    {
      title: "All Tickets",
      path: "/admin/tickets",
      icon: Ticket,
      roles: [ "admin"],
    },
    {
      title: "Categories",
      path: "/categories",
      icon: FolderOpen,
      roles: ["admin"],
    },
    {
      title: "Users",
      path: "/users",
      icon: Users,
      roles: ["admin"],
    },
    {
      title: "SLA Management",
      path: "/sla",
      icon: ShieldCheck,
      roles: ["admin"],
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={25} />
        </div>

        <div>
          <h2>ITSM PANEL</h2>
          <span>Service Management</span>
        </div>
      </div>

      <div className="sidebar-divider"></div>

      <p className="sidebar-section">MAIN MENU</p>

      <nav className="sidebar-nav">
        {navItems
          .filter((item) => item.roles.includes(user?.role))
          .map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.title}</span>
                <div className="active-indicator"></div>
              </NavLink>
            );
          })}
      </nav>

      <div className="sidebar-footer">
        <div className="footer-glow"></div>
        <p>ITSM Platform</p>
        <span>Manage. Track. Resolve.</span>
      </div>
    </aside>
  );
};

export default Sidebar;
