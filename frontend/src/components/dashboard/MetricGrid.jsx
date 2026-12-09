import {
  Ticket,
  Clock,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";

const MetricGrid = ({ metrics }) => {
  const cards = [
    {
      title: "Total Tickets",
      value: metrics.totalTickets,
      icon: Ticket,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Open Tickets",
      value: metrics.openTickets,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: metrics.inProgressTickets,
      icon: Activity,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Resolved",
      value: metrics.resolvedTickets,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Closed",
      value: metrics.closedTickets,
      icon: XCircle,
      color: "bg-slate-100 text-slate-600",
    },
    {
      title: "High Priority",
      value: metrics.highPriorityTickets,
      icon: AlertTriangle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2
      xl:grid-cols-3 gap-4">

      {cards.map(({ title, value, icon: Icon, color }) => (
        <div
          key={title}
          className="bg-white border border-slate-200
          rounded-xl p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                {title}
              </p>

              <h3 className="text-3xl font-bold text-slate-800 mt-3">
                {value ?? 0}
              </h3>
            </div>

            <div className={`p-3 rounded-xl ${color}`}>
              <Icon size={23} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MetricGrid;
