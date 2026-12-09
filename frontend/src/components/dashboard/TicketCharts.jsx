import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  XAxis,
  YAxis,
  Bar,
  CartesianGrid,
} from "recharts";

const TicketCharts = ({ metrics }) => {
  // 🔹 Status data
  const statusData = [
    { name: "Open", value: metrics.openTickets },
    { name: "In Progress", value: metrics.inProgressTickets },
    { name: "Resolved", value: metrics.resolvedTickets },
    { name: "Closed", value: metrics.closedTickets },
  ];

  // 🔹 Priority data (basic)
  const priorityData = [
    { name: "High Priority", value: metrics.highPriorityTickets },
    {
      name: "Other",
      value:
        metrics.totalTickets - metrics.highPriorityTickets,
    },
  ];

  const COLORS = ["#0088FE", "#FFBB28", "#00C49F", "#FF8042"];

  return (
    <div style={{ display: "flex", gap: "40px", marginTop: "30px" }}>
      
      {/* Pie Chart */}
      <div>
        <h3>Tickets by Status</h3>
        <PieChart width={300} height={300}>
          <Pie
            data={statusData}
            cx="50%"
            cy="50%"
            outerRadius={100}
            dataKey="value"
            label
          >
            {statusData.map((entry, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </div>

      {/* Bar Chart */}
      <div>
        <h3>Priority Distribution</h3>
        <BarChart width={400} height={300} data={priorityData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </div>

    </div>
  );
};

export default TicketCharts;