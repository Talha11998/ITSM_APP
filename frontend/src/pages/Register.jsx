import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const APP_NAME = "ITSM Platform"; // change to your product name

const DEPARTMENTS = ["IT", "HR", "Finance", "Operations", "Sales", "Support"];

// Only features that exist in the project (icon paths are 24x24 outline icons)
const COLUMN_ONE = [
  {
    title: "Create & Track Tickets",
    desc: "Raise requests and follow progress",
    path: "M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z",
  },
  {
    title: "Ticket Assignment",
    desc: "Route work to the right agent",
    path: "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z",
  },
  {
    title: "Status Monitoring",
    desc: "See every ticket's state live",
    path: "M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z",
  },
  {
    title: "Category Management",
    desc: "Keep requests organised",
    path: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
  },
];

const COLUMN_TWO = [
  {
    title: "Role-Based Access",
    desc: "Separate views for users, agents and admins",
    path: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  },
  {
    title: "Activity Oversight",
    desc: "Admins monitor system activity",
    path: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  },
  {
    title: "Metrics Dashboard",
    desc: "Charts that show ticket trends",
    path: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
  {
    title: "Secure Sign-in",
    desc: "Token-based authentication",
    path: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
  },
];


const Icon = ({ path, className = "h-6 w-6" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={path} />
  </svg>
);

// Logo mark (shield with a check) drawn as inline SVG
const Logo = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 64 64"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#a855f7" />
      </linearGradient>
    </defs>
    <path
      d="M32 4 L56 13 V30 C56 45 46 56 32 60 C18 56 8 45 8 30 V13 Z"
      fill="url(#logoGrad)"
    />
    <path
      d="M20 32 L28 40 L44 24"
      fill="none"
      stroke="#fff"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FeatureCard = ({ item }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
      <Icon path={item.path} />
    </span>
    <div>
      <h3 className="text-sm font-semibold">{item.title}</h3>
      <p className="mt-0.5 text-xs leading-snug text-indigo-100/80">
        {item.desc}
      </p>
    </div>
  </div>
);

// One auto-scrolling column. The list is rendered twice so the loop is seamless.
// Hover pauses it; with "reduce motion" on, it becomes a normal scrollable list.
const MarqueeColumn = ({ items, reverse = false, duration = 26 }) => (
  <div className="h-full overflow-hidden motion-reduce:overflow-y-auto">
    <div
      className="hover:[animation-play-state:paused] motion-reduce:!animate-none"
      style={{
        animation: `${reverse ? "itsm-scroll-down" : "itsm-scroll-up"} ${duration}s linear infinite`,
      }}
    >
      {[...items, ...items].map((item, i) => (
        <div key={`${item.title}-${i}`} className="pb-4">
          <FeatureCard item={item} />
        </div>
      ))}
    </div>
  </div>
);

const inputClass =
  "w-full rounded-xl border-[1.5px] border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[0.95rem] text-gray-900 placeholder-gray-400 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-600/15";

const labelClass = "mb-1.5 block text-sm font-semibold text-gray-700";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    department: "IT",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-600">
      {/* Keyframes for the scrolling columns */}
      <style>{`
        @keyframes itsm-scroll-up {
          from { transform: translateY(0); }
          to   { transform: translateY(-50%); }
        }
        @keyframes itsm-scroll-down {
          from { transform: translateY(-50%); }
          to   { transform: translateY(0); }
        }
      `}</style>

      {/* Background layers */}
      <div className="pointer-events-none absolute -left-24 -top-32 h-[420px] w-[420px] rounded-full bg-cyan-500 opacity-50 blur-[80px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-[380px] w-[380px] rounded-full bg-pink-500 opacity-50 blur-[80px]" />
      <div className="pointer-events-none absolute right-1/4 top-2/5 h-[260px] w-[260px] rounded-full bg-violet-500 opacity-35 blur-[80px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[length:28px_28px]" />
      <Logo className="pointer-events-none absolute -bottom-56 -left-44 h-[760px] w-[760px] -rotate-12 opacity-[0.07]" />

      {/* Left: scrolling project showcase (desktop only) */}
      <section className="relative z-10 hidden flex-1 flex-col justify-center px-12 text-white lg:flex xl:px-20">
        <div className="flex items-center gap-3">
          <Logo className="h-14 w-14 drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]" />
          <span className="text-2xl font-bold uppercase tracking-widest">
            {APP_NAME}
          </span>
        </div>

        <h2 className="mt-8 max-w-lg text-4xl font-bold leading-tight xl:text-5xl">
          Manage IT requests, end to end.
        </h2>
        <p className="mt-4 max-w-md text-base text-indigo-100/90">
          Create an account to raise tickets, track their status and keep
          everything organised in one platform.
        </p>

        {/* Two columns scrolling in opposite directions, faded at top and bottom */}
        <div className="mt-8 grid h-[330px] max-w-xl grid-cols-2 gap-4 [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]">
          <MarqueeColumn items={COLUMN_ONE} duration={26} />
          <MarqueeColumn items={COLUMN_TWO} duration={32} reverse />
        </div>

        {/* Tech stack chips */}
       
      </section>

      {/* Right: form */}
      <section className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[460px] rounded-2xl bg-white/95 px-5 pb-6 pt-7 shadow-2xl shadow-indigo-950/50 backdrop-blur-md sm:px-8 sm:pb-8 sm:pt-9">
          {/* Logo shown in the card on mobile only (desktop has it on the left) */}
          <div className="mb-5 flex flex-col items-center lg:hidden">
            <Logo className="h-16 w-16 drop-shadow-[0_6px_14px_rgba(79,70,229,0.45)]" />
            <span className="mt-2.5 text-base font-bold uppercase tracking-widest text-indigo-900">
              {APP_NAME}
            </span>
          </div>

          <h1 className="text-center text-2xl font-bold text-gray-900">
            Create your account
          </h1>
          <p className="mb-6 mt-1.5 text-center text-sm text-gray-500">
            Fill in the details below to get started
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className={labelClass}>
                Full name
              </label>
              <input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                autoComplete="name"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@company.com"
                autoComplete="email"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className={`${inputClass} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="role" className={labelClass}>
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="user">User</option>
                  <option value="agent">Agent</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label htmlFor="department" className={labelClass}>
                  Department
                </label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-600/35 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/45 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {submitting ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Register;
