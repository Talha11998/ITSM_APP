import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  FolderOpen,
  Search,
} from "lucide-react";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const API_URL = "https://itsmappbackend.vercel.app/api/categories";

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL, authHeaders);
      setCategories(res.data);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!name.trim()) return;

    try {
      setSaving(true);
      await axios.post(API_URL, { name: name.trim() }, authHeaders);
      setName("");
      await fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create category");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) return;

    try {
      setSaving(true);
      await axios.put(
        `${API_URL}/${id}`,
        { name: editName.trim() },
        authHeaders,
      );

      setEditingId(null);
      setEditName("");
      await fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;

    try {
      await axios.delete(`${API_URL}/${id}`, authHeaders);
      await fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete category");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="w-full min-h-screen bg-slate-50 p-5 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Category Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage your service request categories
          </p>
        </div>

        <span className="rounded-full bg-blue-50 text-blue-600 px-3 py-1.5 text-xs font-semibold">
          {categories.length} Categories
        </span>
      </div>

      {/* Add Category */}
      <form
        onSubmit={handleCreate}
        className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-4 mb-5 shadow-sm"
      >
        <input
          type="text"
          placeholder="Enter category name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-[180px] border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
        />

        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-xs font-semibold transition"
        >
          <Plus size={16} />
          {saving ? "Saving..." : "Add Category"}
        </button>
      </form>

      {/* Category Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Search */}
        <div className="flex items-center justify-between gap-3 p-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700">
            All Categories
          </h3>

          <div className="relative w-52">
            <Search
              size={15}
              className="absolute left-3 top-2.5 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wide">
              <tr>
                <th className="px-5 py-3 font-semibold">Category Name</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="3"
                    className="text-center py-10 text-sm text-slate-400"
                  >
                    Loading categories...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center py-10">
                    <FolderOpen
                      className="mx-auto text-slate-300 mb-2"
                      size={25}
                    />
                    <p className="text-sm text-slate-500">
                      No categories found
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr
                    key={category._id}
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="px-5 py-3">
                      {editingId === category._id ? (
                        <input
                          autoFocus
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full max-w-xs px-3 py-1.5 border border-blue-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-100"
                        />
                      ) : (
                        <span className="text-sm font-medium text-slate-700">
                          {category.name}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3">
                      <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-[10px] font-semibold">
                        Active
                      </span>
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        {editingId === category._id ? (
                          <>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleUpdate(category._id)}
                              className="p-2 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition"
                              title="Save"
                            >
                              <Check size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditName("");
                              }}
                              className="p-2 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                              title="Cancel"
                            >
                              <X size={15} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(category._id);
                                setEditName(category.name);
                              }}
                              className="p-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(category._id)}
                              className="p-2 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
          Showing {filteredCategories.length} of {categories.length} categories
        </div>
      </div>
    </div>
  );
}

export default Categories;
