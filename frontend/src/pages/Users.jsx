import { useCallback, useEffect, useState } from "react";
import {
  Users as UsersIcon,
  UserCheck,
  UserX,
  ShieldCheck,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Pencil,
  X,
  Check,
} from "lucide-react";
import api from "../api/axios";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    agents: 0,
    admins: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);

  const fetchUsers = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);

        const response = await api.get("/users", {
          params: {
            page,
            limit: 10,
            search,
            role,
            status,
          },
        });

        const data = response.data;

        setUsers(data.users || []);
        setStats(data.stats || {});
        setPagination(
          data.pagination || {
            page: 1,
            totalPages: 1,
            total: 0,
          },
        );
      } catch (error) {
        console.error("Failed to fetch users:", error);
        alert(error.response?.data?.message || "Unable to fetch users");
      } finally {
        setLoading(false);
      }
    },
    [search, role, status],
  );

  useEffect(() => {
    fetchUsers(1);
  }, [fetchUsers]);

  const updateRole = async () => {
    if (!editingUser) return;

    try {
      setSaving(true);

      await api.patch(`/users/${editingUser._id}/role`, {
        role: editingUser.role,
      });

      setEditingUser(null);
      await fetchUsers(pagination.page);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update role");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (user) => {
    const action = user.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      await api.patch(`/users/${user._id}/status`, {
        isActive: !user.isActive,
      });

      await fetchUsers(pagination.page);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const statCards = [
    {
      label: "Total Users",
      value: stats.total,
      icon: UsersIcon,
      color: "blue",
      bg: "bg-blue-50",
      text: "text-blue-600",
    },
    {
      label: "Active Users",
      value: stats.active,
      icon: UserCheck,
      color: "emerald",
      bg: "bg-emerald-50",
      text: "text-emerald-600",
    },
    {
      label: "Inactive Users",
      value: stats.inactive,
      icon: UserX,
      color: "rose",
      bg: "bg-rose-50",
      text: "text-rose-600",
    },
    {
      label: "Agents",
      value: stats.agents,
      icon: ShieldCheck,
      color: "violet",
      bg: "bg-violet-50",
      text: "text-violet-600",
    },
  ];

  const getRoleStyle = (value) => {
    const styles = {
      admin: "bg-violet-50 text-violet-700",
      agent: "bg-blue-50 text-blue-700",
      user: "bg-slate-100 text-slate-600",
    };

    return styles[value] || styles.user;
  };

  return (
    <div className="block w-full min-w-0 max-w-none min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage users, permissions and account access.
          </p>
        </div>

        <button
          onClick={() => fetchUsers(pagination.page)}
          disabled={loading}
          className="self-start inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-slate-500">{card.label}</p>
                  <h2 className="text-2xl font-bold text-slate-800 mt-2">
                    {card.value ?? 0}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${card.bg} ${card.text}`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Users Table */}
      <div className="block w-full min-w-0 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {" "}
        {/* Search and Filters */}
        <div className="p-5 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search name, email or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="agent">Agent</option>
                <option value="user">User</option>
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">User</th>
                <th className="px-5 py-4 font-semibold">Department</th>
                <th className="px-5 py-4 font-semibold">Role</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Joined</th>
                <th className="px-5 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-12 text-sm text-slate-500"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-12 text-sm text-slate-500"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {user.department || "General"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getRoleStyle(user.role)}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          user.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end items-center gap-2">
                        <button
                          onClick={() => setViewingUser(user)}
                          title="View user details"
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                        >
                          <UsersIcon size={15} />
                        </button>
                        <button
                          onClick={() => setEditingUser({ ...user })}
                          title="Edit role"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => toggleStatus(user)}
                          title={
                            user.isActive ? "Deactivate user" : "Activate user"
                          }
                          className={`p-2 rounded-lg ${
                            user.isActive
                              ? "text-rose-600 hover:bg-rose-50"
                              : "text-emerald-600 hover:bg-emerald-50"
                          }`}
                        >
                          {user.isActive ? (
                            <X size={16} />
                          ) : (
                            <Check size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-slate-500">
            Showing {users.length} of {pagination.total} users
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={pagination.page <= 1 || loading}
              onClick={() => fetchUsers(pagination.page - 1)}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="text-xs font-semibold text-slate-700">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
            </span>

            <button
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => fetchUsers(pagination.page + 1)}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Role Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800">
                Update User Role
              </h2>

              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-4">
              Change role for <strong>{editingUser.name}</strong>
            </p>

            <select
              value={editingUser.role}
              onChange={(e) =>
                setEditingUser({
                  ...editingUser,
                  role: e.target.value,
                })
              }
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500"
            >
              <option value="user">User</option>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={updateRole}
                disabled={saving}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* User Details Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  User Details
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Account information and access details
                </p>
              </div>

              <button
                onClick={() => setViewingUser(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-xl font-bold">
                {viewingUser.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3 className="font-bold text-slate-800">{viewingUser.name}</h3>
                <p className="text-sm text-slate-500">{viewingUser.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-xs text-slate-500">Role</p>
                <p className="text-sm font-semibold capitalize mt-1 text-slate-800">
                  {viewingUser.role}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-xs text-slate-500">Account Status</p>
                <p
                  className={`text-sm font-semibold mt-1 ${
                    viewingUser.isActive ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {viewingUser.isActive ? "Active" : "Inactive"}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-xs text-slate-500">Department</p>
                <p className="text-sm font-semibold mt-1 text-slate-800">
                  {viewingUser.department || "General"}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-xs text-slate-500">Joined Date</p>
                <p className="text-sm font-semibold mt-1 text-slate-800">
                  {viewingUser.createdAt
                    ? new Date(viewingUser.createdAt).toLocaleDateString(
                        "en-IN",
                      )
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs text-slate-500">User ID</p>
              <p className="text-xs font-mono text-slate-700 mt-1 break-all">
                {viewingUser._id}
              </p>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setViewingUser(null)}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Users;
