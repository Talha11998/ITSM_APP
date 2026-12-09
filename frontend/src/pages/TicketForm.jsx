import React, { useState } from "react";
import axios from "axios";
import {
  Ticket,
  Send,
  Paperclip,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const TicketForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "incident",
    category: "",
    priority: "medium",
    affectedService: "",
    assignedTo: "",
  });

  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const categories = [
    "Hardware",
    "Software",
    "Network",
    "Email",
    "Access Management",
    "Database",
    "Other",
  ];

  const services = [
    "Email Service",
    "Network & VPN",
    "Employee Portal",
    "Database Service",
    "Hardware Support",
    "Other",
  ];

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      // FormData allows file uploads.
      const payload = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        payload.append(key, value);
      });

      if (attachment) {
        payload.append("attachment", attachment);
      }

      await axios.post(`${API_URL}/api/tickets`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSuccess("Ticket created successfully!");

      setTimeout(() => {
        navigate("/tickets");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create ticket. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 px-5 lg:px-8 py-5">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-teal-700 mb-3"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-teal-50 text-teal-600">
            <Ticket size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Create a Support Ticket
            </h1>
            <p className="text-sm text-slate-500">
              Submit an incident or request to the IT support team.
            </p>
          </div>
        </div>
      </header>

      {/* FORM */}
      <main className="max-w-4xl mx-auto p-5 lg:p-8">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Ticket Information</h2>
            <p className="text-xs text-slate-500 mt-1">
              Fields marked with * are required.
            </p>
          </div>

          <div className="p-6 space-y-6">
            {error && (
              <div className="flex gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {success && (
              <div className="flex gap-2 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm">
                <CheckCircle2 size={18} />
                {success}
              </div>
            )}

            {/* TITLE */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Ticket Title *
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Example: Unable to connect to company VPN"
                className={inputClass}
                maxLength={120}
                required
              />
            </div>

            {/* TYPE + CATEGORY */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Request Type *
                </label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="incident">Incident</option>
                  <option value="service_request">Service Request</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Category *
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* PRIORITY + SERVICE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Priority *
                </label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Assigned To
                </label>

                <input
                  type="text"
                  name="assignedTo"
                  value={form.assignedTo}
                  onChange={handleChange}
                  placeholder="Enter Agent name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Affected Service
                </label>

                <select
                  name="affectedService"
                  value={form.affectedService}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select service</option>

                  {services.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                maxLength={5000}
                placeholder="Describe the issue, error message, steps to reproduce and business impact..."
                className={`${inputClass} resize-y`}
                required
              />

              <p className="text-xs text-slate-400 text-right mt-1">
                {form.description.length}/5000 characters
              </p>
            </div>

            {/* ATTACHMENT */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Attach Screenshot or Document
              </label>

              <label className="border-2 border-dashed border-slate-200 hover:border-teal-400 rounded-xl p-6 flex flex-col items-center cursor-pointer transition">
                <Paperclip className="text-teal-600 mb-2" size={25} />

                <span className="text-sm font-semibold text-slate-700">
                  {attachment ? attachment.name : "Click to upload attachment"}
                </span>

                <span className="text-xs text-slate-400 mt-1">
                  Maximum 5 MB
                </span>

                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file && file.size > 5 * 1024 * 1024) {
                      setError("Attachment must be smaller than 5 MB.");
                      e.target.value = "";
                      return;
                    }

                    setError("");
                    setAttachment(file || null);
                  }}
                />
              </label>
            </div>
          </div>

          {/* FOOTER */}
          <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50"
            >
              <Send size={16} />
              {loading ? "Submitting..." : "Submit Ticket"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default TicketForm;
