import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/Layout/AppLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tickets from "./pages/Tickets";
import AdminTickets from "./pages/AdminTickets";
import AgentSlaMonitoring from "./pages/Agent/AgentSlaMonitoring";
import TicketDetails from "./pages/TicketDetails";
import Categories from "./pages/Categories";
import Users from "./pages/Users";
import Notifications from "./pages/Notifications";
import Dashboards from "./pages/Dashboard/Dashboards";
import TicketForm from "./pages/TicketForm";
import Incidents from "./pages/Incidents";
import SlaMonitoring from "./components/dashboard/insights/SlaMonitoring";
import AgentDashboard from "./pages/AgentDashboard";
import "./index.css";
import UserLayout from "./components/Layout/UserLayout";
import AgentTickets from "./pages/AgentTickets";
const App = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Authenticated routes */}
      <Route element={<ProtectedRoute />}>
        {/* User routes - New UserSidebar */}
        <Route element={<UserLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/tickets/create" element={<TicketForm />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/ticket/:id" element={<TicketDetails />} />
        </Route>

        {/* Admin and Agent routes - Existing Sidebar */}
        <Route element={<AppLayout />}>
          <Route path="/admin/tickets" element={<AdminTickets />} />
          <Route path="/agent-dashboard" element={<AgentDashboard />} />
          <Route path="/dashboards" element={<Dashboards />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/users" element={<Users />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/agent/tickets/:id" element={<TicketDetails />} />
          <Route path="/agent/tickets" element={<AgentTickets />} />
          <Route path="/tickets/:id" element={<TicketDetails />} />
          <Route path="/agent/sla" element={<AgentSlaMonitoring />} />
          {/* <Route path="/agent/performance" element={<AgentPerformance />} /> */}
          <Route path="/agent/sla" element={<AgentSlaMonitoring />} />
          {/* Admin-only routes */}
          <Route element={<AdminRoute />}>
            <Route path="/sla" element={<SlaMonitoring />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
