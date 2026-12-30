import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CommentSection from "../components/tickets/CommentSection";

const TicketDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [agents, setAgents] = useState([]);
  const [status, setStatus] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const fetchTicket = async () => {
    try {
      const response = await api.get(`/tickets/${id}`);
      setTicket(response.data);
      setStatus(response.data.status || "");
      setAssignedTo(response.data.assignedTo?._id || "");
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  };

const fetchUsersForAssignment = async () => {
  if (user?.role !== "admin") return;

  try {
    const response = await api.get("/agents");
    console.log("response",response);
    setAgents(response.data || []);
  } catch (err) {
    setActionError(
      err.response?.data?.message || "Failed to load agents"
    );
  }
};

useEffect(() => {
  fetchTicket();

  if (user?.role === "admin") {
    fetchUsersForAssignment();
  }
}, [id, user?.role]);

  const handleStatusUpdate = async () => {
    setActionError("");
    try {
      const response = await api.patch(`/tickets/${id}/status`, { status });
      setTicket(response.data);
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleAssign = async () => {
    setActionError("");
    try {
      const response = await api.patch(`/tickets/${id}/assign`, { assignedTo });
      setTicket(response.data);
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to assign ticket");
    }
  };

  if (loading) return <p>Loading ticket...</p>;
  if (!ticket) return <p style={{ color: "red" }}>{actionError || "Ticket not found"}</p>;
  console.log("agents",agents);

  return (
    <div>
      <h1>{ticket.title}</h1>

      <div
        style={{
          background: "#fff",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        }}
      >
        <p><strong>Description:</strong> {ticket.description}</p>
        <p><strong>Category:</strong> {ticket.category}</p>
        <p><strong>Status:</strong> {ticket.status}</p>
        <p><strong>Priority:</strong> {ticket.priority}</p>
        <p>
          <strong>Created By:</strong> {ticket.createdBy?.name} ({ticket.createdBy?.email})
        </p>
        <p>
          <strong>Assigned To:</strong>{" "}
          {ticket.assignedTo ? `${ticket.assignedTo.name} (${ticket.assignedTo.email})` : "Unassigned"}
        </p>
      </div>

      {(user?.role === "admin" || user?.role === "agent") && (
        <section
          style={{
            background: "#fff",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            marginTop: "24px",
          }}
        >
          <h2>Update Status</h2>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ padding: "10px" }}
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <button onClick={handleStatusUpdate}>Update Status</button>
          </div>
        </section>
      )}

      {/* {user?.role === "admin" && (
        <section
          style={{
            background: "#fff",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            marginTop: "24px",
          }}
        >
          <h2>Assign Ticket</h2>
          <p style={{ color: "#666" }}>
            For now, paste an agent user id manually until we build user management UI.
          </p>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <input
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              placeholder="Enter agent user id"
              style={{ flex: 1, padding: "10px" }}
            />
            <button onClick={handleAssign}>Assign</button>
          </div>
        </section>
      )} */}

{user?.role === "admin" && (
  <section className="bg-white p-6 rounded-xl shadow mt-6">
    <h2 className="text-xl font-semibold mb-4">
      Assign Ticket to Agent
    </h2>

    <p className="text-gray-500 mb-3">
      Select an active agent to handle this ticket.
    </p>

    <div className="flex flex-col sm:flex-row gap-3">
      <select
        value={assignedTo}
        onChange={(e) => setAssignedTo(e.target.value)}
        className="border rounded-lg p-3 flex-1"
      >
        <option value="">Select an agent</option>

        {agents.map((agent) => (
          <option key={agent._id} value={agent._id}>
            {agent.name} - {agent.email} ({agent.department})
          </option>
        ))}
      </select>

      <button
        onClick={handleAssign}
        disabled={!assignedTo}
        className="bg-blue-600 text-white px-5 py-3 rounded-lg
        hover:bg-blue-700 disabled:opacity-50"
      >
        Assign Ticket
      </button>
    </div>

    {agents.length === 0 && (
      <p className="text-orange-600 mt-3">
        No active agents available.
      </p>
    )}
  </section>
)}


      {actionError && <p style={{ color: "red", marginTop: "16px" }}>{actionError}</p>}

      <CommentSection ticket={ticket} onUpdated={setTicket} />
    </div>
  );
};

export default TicketDetails;