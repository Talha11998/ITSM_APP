const API_URL =
  import.meta.env.VITE_API_URL || "https://itsmappbackend.vercel.app";

import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  AlertCircle,
  CalendarDays,
  User,
  RefreshCw,
  FileText,
  UserCheck,
  Tag,
  Briefcase,
} from "lucide-react";
const Incidents = () => {
  const { user } = useAuth();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`${API_URL}/api/tickets/incidents`);

      setIncidents(response.data.data || []);
    } catch (err) {
      console.error("Fetch incidents error:", err);

      setError(err.response?.data?.message || "Failed to fetch incidents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchIncidents();
    }
  }, [user]);

  const getStatusStyle = (status) => {
    const styles = {
      open: "bg-blue-100 text-blue-700",
      "in-progress": "bg-yellow-100 text-yellow-700",
      resolved: "bg-green-100 text-green-700",
      closed: "bg-gray-100 text-gray-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const getPriorityStyle = (priority) => {
    const styles = {
      low: "bg-green-100 text-green-700",
      medium: "bg-yellow-100 text-yellow-700",
      high: "bg-orange-100 text-orange-700",
      critical: "bg-red-100 text-red-700",
    };

    return styles[priority] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Incident Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor and manage reported IT incidents.
          </p>
        </div>

        <button
          onClick={fetchIncidents}
          className="flex items-center justify-center gap-2 px-4 py-2
          bg-white border border-slate-200 rounded-lg
          hover:bg-slate-100 text-slate-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Incident count */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-50 rounded-lg">
            <AlertCircle className="text-red-600" size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Total Incidents</p>

            <h2 className="text-2xl font-bold text-slate-800">
              {incidents.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12 text-slate-500">
          Loading incidents...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          className="bg-red-50 border border-red-200
        text-red-700 p-4 rounded-lg"
        >
          {error}
        </div>
      )}

      {/* Empty state */}

      {/* Incident cards */}
      {!loading && !error && incidents.length > 0 && (
        <div className="space-y-3">
          {incidents.map((incident) => (
            <article
              key={incident._id}
              className="bg-white border border-slate-200 rounded-xl hover:border-teal-300 hover:shadow-md transition-all duration-200 overflow-hidden"
            >
              <div className="p-4 lg:p-5">
                {/* TOP ROW: INCIDENT ID, PRIORITY, STATUS */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-bold">
                      #{incident._id.slice(-6).toUpperCase()}
                    </span>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                        incident.status,
                      )}`}
                    >
                      {incident.status}
                    </span>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getPriorityStyle(
                        incident.priority,
                      )}`}
                    >
                      {incident.priority?.toUpperCase() || "MEDIUM"}
                    </span>

                    <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
                      <AlertCircle size={14} />
                      INCIDENT
                    </span>
                  </div>
                </div>

                {/* TITLE AND DESCRIPTION */}
                <div className="mt-3 min-w-0">
                  <h3 className="text-base font-bold text-slate-900 break-words">
                    {incident.title}
                  </h3>

                  <p className="text-sm text-slate-500 mt-1 line-clamp-1">
                    {incident.description}
                  </p>
                </div>

                {/* COMPACT INCIDENT INFORMATION */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-4 pt-3 border-t border-slate-100">
                  {/* CATEGORY */}
                  <div className="flex items-center gap-2">
                    <Tag size={15} className="text-teal-600 shrink-0" />
                    <span className="text-xs text-slate-400">Category:</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {incident.category || "N/A"}
                    </span>
                  </div>

                  {/* AFFECTED SERVICE */}
                  <div className="flex items-center gap-2">
                    <Briefcase size={15} className="text-teal-600 shrink-0" />
                    <span className="text-xs text-slate-400">Service:</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {incident.affectedService || "N/A"}
                    </span>
                  </div>

                  {/* CREATED BY */}
                  <div className="flex items-center gap-2">
                    <User size={15} className="text-teal-600 shrink-0" />
                    <span className="text-xs text-slate-400">Created:</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {incident.createdBy?.name || "Unknown"}
                    </span>
                  </div>

                  {/* CREATED DATE */}
                  <div className="flex items-center gap-2">
                    <CalendarDays
                      size={15}
                      className="text-teal-600 shrink-0"
                    />
                    <span className="text-xs text-slate-400">Date:</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {new Date(incident.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* ASSIGNED USER */}
                  <div className="flex items-center gap-2">
                    <UserCheck size={15} className="text-teal-600 shrink-0" />
                    <span className="text-xs text-slate-400">Assigned To:</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {incident.assignedTo?.name || "Unassigned"}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Incidents;
