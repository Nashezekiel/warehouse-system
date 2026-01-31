import { useMemo, useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  FileText,
  Download,
  BarChart3,
  TrendingUp,
  Calendar,
  Filter,
  Clock,
  AlertCircle,
  Package,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface ReportMetric {
  label: string;
  value: string | number;
  change: number;
  trend: "up" | "down" | "stable";
  isCurrency?: boolean;
}

interface DateRange {
  from: string;
  to: string;
}

const mockMetrics: ReportMetric[] = [
  {
    label: "Total Stock Value",
    value: 48250,
    change: 12.5,
    trend: "up",
    isCurrency: true,
  },
  {
    label: "Items Moved",
    value: "2,450",
    change: -3.2,
    trend: "down",
  },
  {
    label: "Inventory Accuracy",
    value: "99.2%",
    change: 0.8,
    trend: "up",
  },
  {
    label: "Stock Outs",
    value: "3",
    change: 50,
    trend: "up",
  },
];

interface AvailableReport {
  id: string;
  name: string;
  description: string;
  type: "batch" | "stock" | "exception" | "audit";
  lastGenerated: string;
  frequency: string;
}

const mockReports: AvailableReport[] = [
  {
    id: "RPT-001",
    name: "Batch Traceability Report",
    description: "Track product batches and expiry dates across inventory",
    type: "batch",
    lastGenerated: "2024-12-13",
    frequency: "Daily",
  },
  {
    id: "RPT-002",
    name: "Stock Ageing Report",
    description: "Identify slow-moving and obsolete inventory",
    type: "stock",
    lastGenerated: "2024-12-12",
    frequency: "Weekly",
  },
  {
    id: "RPT-003",
    name: "Stock Out Exception Report",
    description: "Monitor items below reorder levels",
    type: "exception",
    lastGenerated: "2024-12-13",
    frequency: "Daily",
  },
  {
    id: "RPT-004",
    name: "Audit Trail Report",
    description: "Detailed log of all inventory movements and adjustments",
    type: "audit",
    lastGenerated: "2024-12-11",
    frequency: "On Demand",
  },
  {
    id: "RPT-005",
    name: "Warehouse Utilization Report",
    description: "Zone and bin capacity utilization analysis",
    type: "stock",
    lastGenerated: "2024-12-13",
    frequency: "Weekly",
  },
  {
    id: "RPT-006",
    name: "Discrepancy Report",
    description: "Variance between system and physical inventory",
    type: "exception",
    lastGenerated: "2024-12-10",
    frequency: "Monthly",
  },
];

function ReportTypeBadge({
  type,
}: {
  type: AvailableReport["type"];
}) {
  const styles = {
    batch: "bg-blue-100 text-blue-800 border-blue-300",
    stock: "bg-emerald-100 text-emerald-800 border-emerald-300",
    exception: "bg-red-100 text-red-800 border-red-300",
    audit: "bg-purple-100 text-purple-800 border-purple-300",
  };

  const labels = {
    batch: "Batch",
    stock: "Stock",
    exception: "Exception",
    audit: "Audit",
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[type]}`}>
      {labels[type]}
    </span>
  );
}

function PerformanceCard({ metric }: { metric: ReportMetric }) {
  const formattedValue = useMemo(() => {
    if (metric.isCurrency && typeof metric.value === "number") {
      return formatCurrency(metric.value, { maximumFractionDigits: 0 });
    }
    if (typeof metric.value === "number") {
      return metric.value.toLocaleString("en-NG");
    }
    return metric.value;
  }, [metric.isCurrency, metric.value]);

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground mb-2">{metric.label}</p>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-bold text-foreground">{formattedValue}</p>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp
              className={`h-4 w-4 ${
                metric.trend === "up"
                  ? "text-emerald-600 rotate-0"
                  : metric.trend === "down"
                    ? "text-red-600 rotate-180"
                    : "text-gray-400"
              }`}
            />
            <span
              className={`text-sm font-semibold ${
                metric.trend === "up"
                  ? "text-emerald-600"
                  : metric.trend === "down"
                    ? "text-red-600"
                    : "text-gray-600"
              }`}
            >
              {metric.change > 0 ? "+" : ""}
              {metric.change}%
            </span>
            <span className="text-xs text-muted-foreground">vs last period</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartPlaceholder({ title }: { title: string }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-12 flex flex-col items-center justify-center h-64">
      <BarChart3 className="h-12 w-12 text-muted-foreground mb-3" />
      <p className="text-foreground font-semibold mb-1">{title}</p>
      <p className="text-sm text-muted-foreground text-center">
        Chart visualization would be displayed here
      </p>
    </div>
  );
}

export default function Reports() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: "2024-12-01",
    to: "2024-12-13",
  });

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Reports & Analytics
            </h1>
            <p className="text-lg text-muted-foreground">
              Access batch traceability, stock ageing, and exception reports
            </p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
            <Download className="h-4 w-4" />
            Export All
          </Button>
        </div>

        {/* Date Range Filter */}
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-foreground mb-2">
                <Calendar className="inline h-4 w-4 mr-2" />
                Date Range
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    From
                  </label>
                  <input
                    type="date"
                    value={dateRange.from}
                    onChange={(e) =>
                      setDateRange({ ...dateRange, from: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    To
                  </label>
                  <input
                    type="date"
                    value={dateRange.to}
                    onChange={(e) =>
                      setDateRange({ ...dateRange, to: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
                  />
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              className="border-border text-foreground hover:bg-secondary gap-2 w-full sm:w-auto"
            >
              <Filter className="h-4 w-4" />
              Apply Filter
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">
            Key Performance Metrics
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mockMetrics.map((metric, idx) => (
              <PerformanceCard key={idx} metric={metric} />
            ))}
          </div>
        </div>

        {/* Charts */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">
            Inventory Trends
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartPlaceholder title="Stock Value Trend" />
            <ChartPlaceholder title="Movement Activity" />
          </div>
        </div>

        {/* Zone Utilization */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">
            Zone Utilization
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { zone: "General Storage", util: 75, color: "bg-blue-100 text-blue-800" },
              { zone: "Chilled Storage", util: 82, color: "bg-cyan-100 text-cyan-800" },
              { zone: "Hazmat Storage", util: 45, color: "bg-red-100 text-red-800" },
            ].map((zone, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border bg-card p-6"
              >
                <p className="text-sm text-muted-foreground mb-3">{zone.zone}</p>
                <div className="space-y-3">
                  <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full ${
                        zone.util >= 80
                          ? "bg-emerald-600"
                          : zone.util >= 60
                            ? "bg-amber-600"
                            : "bg-blue-600"
                      }`}
                      style={{ width: `${zone.util}%` }}
                    />
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {zone.util}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Available Reports */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">
            Available Reports
          </h2>
          <div className="space-y-3">
            {mockReports.map((report) => (
              <div
                key={report.id}
                className="rounded-lg border border-border bg-card p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <p className="font-semibold text-foreground text-lg">
                        {report.name}
                      </p>
                      <ReportTypeBadge type={report.type} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {report.description}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="border-border text-foreground hover:bg-secondary gap-2 flex-shrink-0"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm pt-4 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      <Clock className="inline h-3 w-3 mr-1" />
                      Last Generated
                    </p>
                    <p className="text-foreground">
                      {new Date(report.lastGenerated).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Frequency
                    </p>
                    <p className="text-foreground">{report.frequency}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-lg bg-primary/5 border border-primary/20 p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 justify-start gap-2"
            >
              <AlertCircle className="h-4 w-4" />
              Critical Stock Items
            </Button>
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 justify-start gap-2"
            >
              <Package className="h-4 w-4" />
              Stock Ageing Analysis
            </Button>
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 justify-start gap-2"
            >
              <DollarSign className="h-4 w-4" />
              Inventory Valuation
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
