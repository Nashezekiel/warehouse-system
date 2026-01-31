import MainLayout from "@/components/MainLayout";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  Package,
  Truck,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";

const inboundOutboundData = [
  { name: "Mon", inbound: 1200, outbound: 800 },
  { name: "Tue", inbound: 1100, outbound: 920 },
  { name: "Wed", inbound: 1400, outbound: 1050 },
  { name: "Thu", inbound: 1300, outbound: 1100 },
  { name: "Fri", inbound: 1500, outbound: 1200 },
  { name: "Sat", inbound: 800, outbound: 900 },
  { name: "Sun", inbound: 600, outbound: 700 },
];

const inventoryAgeData = [
  { name: "0-30 days", value: 45 },
  { name: "30-60 days", value: 25 },
  { name: "60-90 days", value: 18 },
  { name: "90+ days", value: 12 },
];

const warehouseOccupancyData = [
  { name: "Zone A", occupied: 85, capacity: 100 },
  { name: "Zone B", occupied: 72, capacity: 100 },
  { name: "Zone C", occupied: 95, capacity: 100 },
  { name: "Zone D", occupied: 60, capacity: 100 },
  { name: "Zone E", occupied: 78, capacity: 100 },
];

const COLORS = ["#0ea5e9", "#06b6d4", "#06d6a0", "#f59e0b"];

export default function Dashboard() {
  const kpis = [
    {
      title: "Stock Turnover",
      value: "4.2x",
      change: "+0.3x",
      trend: "up",
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Inventory Accuracy",
      value: "99.5%",
      change: "+0.2%",
      trend: "up",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Putaway Time",
      value: "12.3 min",
      change: "-2.1 min",
      trend: "down",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Pick Accuracy",
      value: "99.8%",
      change: "+0.1%",
      trend: "up",
      icon: Package,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Executive Dashboard
          </h1>
          <p className="text-lg text-muted-foreground">
            Real-time warehouse performance metrics and KPIs
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const IconComponent = kpi.icon;
            return (
              <div
                key={kpi.title}
                className="rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {kpi.title}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-foreground">
                      {kpi.value}
                    </p>
                    <p
                      className={`mt-2 text-sm font-medium ${
                        kpi.trend === "up" ? "text-success" : "text-success"
                      }`}
                    >
                      {kpi.change}
                    </p>
                  </div>
                  <div className={`rounded-lg p-3 ${kpi.color}`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Inbound vs Outbound */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold text-foreground mb-4">
              Inbound vs Outbound (Units)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={inboundOutboundData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="inbound"
                  stroke="hsl(var(--primary))"
                  dot={{ fill: "hsl(var(--primary))" }}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="outbound"
                  stroke="hsl(var(--accent))"
                  dot={{ fill: "hsl(var(--accent))" }}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Warehouse Occupancy */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold text-foreground mb-4">
              Warehouse Zone Occupancy (%)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={warehouseOccupancyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Legend />
                <Bar
                  dataKey="occupied"
                  fill="hsl(var(--primary))"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="capacity"
                  fill="hsl(var(--secondary))"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Inventory Age Distribution */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold text-foreground mb-4">
              Inventory Age Distribution
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={inventoryAgeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {inventoryAgeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Performance Summary */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold text-foreground mb-4">
              Performance Summary
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-success/10 border border-success/20">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <span className="text-sm font-medium text-foreground">
                    On-Time Delivery Rate
                  </span>
                </div>
                <span className="font-bold text-success">97.2%</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-info/10 border border-info/20">
                <div className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-info" />
                  <span className="text-sm font-medium text-foreground">
                    Avg. Handling Time
                  </span>
                </div>
                <span className="font-bold text-info">3.2 hrs</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-warning/10 border border-warning/20">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-warning" />
                  <span className="text-sm font-medium text-foreground">
                    Low Stock Items
                  </span>
                </div>
                <span className="font-bold text-warning">7 SKUs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
