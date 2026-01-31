import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/MainLayout";
import {
  ClipboardList,
  Download,
  Filter,
  Calendar,
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  BarChart3,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type AuditStatus = "success" | "failure" | "warning";

interface ApiAuditLog {
  id: number;
  user_id: number | null;
  username: string | null;
  action: string;
  module: string;
  entity: string | null;
  entity_id: string | null;
  status: AuditStatus;
  details: string | null;
  ip_address: string | null;
  occurred_at: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  entity: string;
  entityId: string;
  status: AuditStatus;
  details: string;
  ipAddress: string;
}

const fetchAuditLogs = async (filters: Record<string, string | undefined>) => {
  const token = localStorage.getItem("access_token");
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.append(key, value);
    }
  });

  const response = await fetch(`/api/v1/audit${params.size ? `?${params.toString()}` : ""}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (response.status === 401) {
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to load audit logs");
  }

  return (await response.json()) as ApiAuditLog[];
};

const useAuditLogsQuery = (filters: Record<string, string | undefined>) =>
  useQuery<ApiAuditLog[]>({
    queryKey: ["audit-logs", filters],
    queryFn: () => fetchAuditLogs(filters),
  });

function StatusBadge({ status }: { status: AuditLog["status"] }) {
  const styles = {
    success: "bg-emerald-100 text-emerald-800",
    failure: "bg-red-100 text-red-800",
    warning: "bg-amber-100 text-amber-800",
  };

  const icons = {
    success: <CheckCircle2 className="h-4 w-4" />,
    failure: <AlertCircle className="h-4 w-4" />,
    warning: <Clock className="h-4 w-4" />,
  };

  const labels = {
    success: "Success",
    failure: "Failure",
    warning: "Warning",
  };

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
      {icons[status]}
      {labels[status]}
    </div>
  );
}

function ActionBadge({ action }: { action: string }) {
  const actionColors: Record<string, string> = {
    Created: "bg-blue-100 text-blue-800",
    Updated: "bg-cyan-100 text-cyan-800",
    Approved: "bg-emerald-100 text-emerald-800",
    Deleted: "bg-red-100 text-red-800",
    Modified: "bg-amber-100 text-amber-800",
    Generated: "bg-purple-100 text-purple-800",
    Rejected: "bg-red-100 text-red-800",
    Completed: "bg-emerald-100 text-emerald-800",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
        actionColors[action] || "bg-gray-100 text-gray-800"
      }`}
    >
      {action}
    </span>
  );
}

export default function Audit() {
  const [statusFilter, setStatusFilter] = useState<"all" | AuditStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<"all" | "24h" | "7d">("all");

  const queryFilters = useMemo(() => {
    const filters: Record<string, string | undefined> = {};
    if (statusFilter !== "all") {
      filters.status = statusFilter;
    }
    if (selectedModule !== "all") {
      filters.module = selectedModule;
    }
    if (searchTerm.trim()) {
      filters.search = searchTerm.trim();
    }
    if (dateFilter !== "all") {
      const now = new Date();
      const from = new Date(
        dateFilter === "24h" ? now.getTime() - 24 * 60 * 60 * 1000 : now.getTime() - 7 * 24 * 60 * 60 * 1000
      );
      filters.date_from = from.toISOString();
      filters.date_to = now.toISOString();
    }
    return filters;
  }, [dateFilter, searchTerm, selectedModule, statusFilter]);

  const auditQuery = useAuditLogsQuery(queryFilters);
  const isLoading = auditQuery.isLoading;
  const isRefetching = auditQuery.isFetching;

  const logs: AuditLog[] = useMemo(() => {
    if (!auditQuery.data) return [];
    return auditQuery.data.map((log) => ({
      id: log.id.toString(),
      timestamp: new Date(log.occurred_at).toLocaleString(),
      user: log.username ?? "system",
      action: log.action,
      module: log.module,
      entity: log.entity ?? "—",
      entityId: log.entity_id ?? "—",
      status: log.status,
      details: log.details ?? "No details provided.",
      ipAddress: log.ip_address ?? "—",
    }));
  }, [auditQuery.data]);

  const modules = useMemo(
    () => Array.from(new Set((auditQuery.data ?? []).map((log) => log.module))).sort(),
    [auditQuery.data]
  );

  const referenceNow = useMemo(() => new Date(), []);

  const stats = useMemo(
    () => ({
      total: logs.length,
      success: logs.filter((l) => l.status === "success").length,
      failure: logs.filter((l) => l.status === "failure").length,
      warning: logs.filter((l) => l.status === "warning").length,
    }),
    [logs]
  );

  const moduleInsights = useMemo(() => {
    return modules.map((module) => {
      const moduleLogs = logs.filter((log) => log.module === module);
      const success = moduleLogs.filter((log) => log.status === "success").length;
      const issues = moduleLogs.length - success;
      return {
        module,
        total: moduleLogs.length,
        success,
        issues,
      };
    });
  }, [logs, modules]);

  const riskEvents = useMemo(
    () => logs.filter((log) => log.status !== "success"),
    [logs]
  );

  const riskNotice =
    auditQuery.error instanceof Error ? auditQuery.error.message : null;

  const displayLogs = logs;

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Audit Logs
            </h1>
            <p className="text-lg text-muted-foreground">
              Track system activities, user actions, and inventory movements
            </p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Activities</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-blue-100">
                <ClipboardList className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Successful</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2">
                  {stats.success}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-emerald-100">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Failed</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {stats.failure}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-red-100">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Warnings</p>
                <p className="text-3xl font-bold text-amber-600 mt-2">
                  {stats.warning}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-amber-100">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <Search className="inline h-4 w-4 mr-2" />
                Search
              </label>
              <input
                type="text"
                placeholder="Search by user, entity, or details..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <Filter className="inline h-4 w-4 mr-2" />
                Module
              </label>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
              >
                <option value="all">All Modules</option>
                {modules.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                <BarChart3 className="inline h-4 w-4 mr-2" />
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as AuditStatus | "all")}
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
              >
                <option value="all">All Statuses</option>
                <option value="success">Success</option>
                <option value="failure">Failure</option>
                <option value="warning">Warning</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">
              Time window
            </span>
            {[
              { label: "All time", value: "all" },
              { label: "Past 24h", value: "24h" },
              { label: "Past 7d", value: "7d" },
            ].map((range) => (
              <button
                key={range.value}
                onClick={() => setDateFilter(range.value as typeof dateFilter)}
                className={`rounded-full px-4 py-2 text-sm font-semibold border transition-colors ${
                  dateFilter === range.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {range.label}
              </button>
            ))}
            <span className="text-xs text-muted-foreground">
              Reference: {referenceNow.toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Module health */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Module health insights
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {moduleInsights.map((insight) => (
              <div
                key={insight.module}
                className="rounded-lg border border-border bg-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-foreground">
                    {insight.module}
                  </p>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-secondary text-muted-foreground">
                    {insight.total} events
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-emerald-600 font-semibold">
                    {insight.success} healthy
                  </span>
                  <span className="text-amber-600 font-semibold">
                    {insight.issues} issues
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className={`h-2 rounded-full ${
                      insight.issues === 0 ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                    style={{
                      width: `${(insight.success / insight.total) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Timestamp
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    User
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Action
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Module
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Entity
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Status
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    IP Address
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {displayLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-secondary/50 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-foreground">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {log.timestamp}
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-primary">
                      {log.user}
                    </td>
                    <td className="p-4">
                      <ActionBadge action={log.action} />
                    </td>
                    <td className="p-4 text-foreground">{log.module}</td>
                    <td className="p-4">
                      <div>
                        <p className="font-mono font-semibold text-primary">
                          {log.entityId}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {log.entity}
                        </p>
                      </div>
                    </td>
                    <td className="p-4">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="p-4 text-foreground text-xs font-mono">
                      {log.ipAddress}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk Center */}
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Risk center</h2>
              <p className="text-sm text-muted-foreground">
                Surface failures and warnings that require follow-up.
              </p>
            </div>
            <Button variant="outline" className="gap-2 text-sm">
              <AlertCircle className="h-4 w-4" />
              Escalate
            </Button>
          </div>
          {riskEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No risky events detected for the selected filters.
            </p>
          ) : (
            <div className="space-y-3">
              {riskEvents.slice(0, 4).map((event) => (
                <div
                  key={event.id}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-secondary/40 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {event.action} • {event.module}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {event.details}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-2">
                      <span>{event.user}</span>
                      <span>{event.timestamp}</span>
                      <span className="font-mono">{event.ipAddress}</span>
                    </div>
                  </div>
                  <StatusBadge status={event.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Timeline */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">
            Recent Activity Timeline
          </h2>
          <div className="space-y-3">
            {displayLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-border bg-card p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="pt-1">
                    {log.status === "success" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : log.status === "failure" ? (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    ) : (
                      <Clock className="h-5 w-5 text-amber-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-semibold text-foreground">
                        {log.user}
                        <span className="text-muted-foreground font-normal">
                          {" "}
                          {log.action}
                        </span>
                      </p>
                      <ActionBadge action={log.action} />
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {log.details}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="font-mono">{log.entityId}</span>
                      <span>{log.timestamp}</span>
                      <span>{log.ipAddress}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
