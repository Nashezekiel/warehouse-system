import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/MainLayout";
import {
  Users as UsersIcon,
  Plus,
  Shield,
  CheckCircle2,
  Search,
  Filter,
  UserCheck,
  UserX,
  RefreshCcw,
  AlertCircle,
  TrendingUp,
  ShieldCheck,
  KeyRound,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ApiRole {
  id: number;
  name: string;
  description?: string | null;
  is_default?: boolean;
}

interface ApiUser {
  id: number;
  username: string;
  email: string;
  full_name?: string | null;
  is_active: boolean;
  role?: ApiRole | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface UiUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  status: "active" | "inactive";
  createdAt: string;
  lastActivity: string;
}

const permissionMatrix = [
  { capability: "User Management", admin: true, manager: true, supervisor: false, staff: false },
  { capability: "Inventory Adjustments", admin: true, manager: true, supervisor: true, staff: false },
  { capability: "Workflow Approvals", admin: true, manager: true, supervisor: true, staff: false },
  { capability: "Operational Tasks", admin: true, manager: true, supervisor: true, staff: true },
  { capability: "System Settings", admin: true, manager: false, supervisor: false, staff: false },
];

const fetchWithAuth = async <T,>(path: string): Promise<T> => {
  const token = localStorage.getItem("access_token");
  
  try {
    const response = await fetch(path, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (response.status === 401) {
      throw new Error("Unauthorized. Please log in again.");
    }

    if (!response.ok) {
      // Handle network errors and connection issues
      if (response.status === 0 || response.type === "error") {
        throw new Error("Cannot connect to backend server. Please ensure the FastAPI backend is running on port 8000.");
      }
      
      const message = await response.text();
      throw new Error(message || `Request failed with status ${response.status}`);
    }

    return response.json();
  } catch (error) {
    // Handle fetch network errors (backend not running, CORS, etc.)
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error("Cannot connect to backend server. Please ensure the FastAPI backend is running on port 8000. Start it with: cd backend && uvicorn app.main:app --reload");
    }
    throw error;
  }
};

const formatTimestamp = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const useUsersQuery = () =>
  useQuery<ApiUser[]>({
    queryKey: ["admin-users"],
    queryFn: () => fetchWithAuth<ApiUser[]>("/api/v1/users"),
  });

const useRolesQuery = () =>
  useQuery<ApiRole[]>({
    queryKey: ["admin-roles"],
    queryFn: () => fetchWithAuth<ApiRole[]>("/api/v1/users/roles"),
  });

function StatusBadge({ status }: { status: "active" | "inactive" }) {
  const styleMap: Record<"active" | "inactive", string> = {
    active: "bg-emerald-100 text-emerald-800",
    inactive: "bg-gray-100 text-gray-800",
  };

  const labelMap: Record<"active" | "inactive", string> = {
    active: "Active",
    inactive: "Inactive",
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${styleMap[status]}`}>
      {labelMap[status]}
    </span>
  );
}

const roleAccentPalette = ["bg-primary/10 text-primary", "bg-emerald-100 text-emerald-800", "bg-amber-100 text-amber-800", "bg-blue-100 text-blue-800"];

export default function Users() {
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const usersQuery = useUsersQuery();
  const rolesQuery = useRolesQuery();
  const isRefetching = usersQuery.isFetching || rolesQuery.isFetching;

  const users: UiUser[] = useMemo(
    () =>
      (usersQuery.data ?? []).map((user) => ({
        id: user.id.toString(),
        username: user.username,
        email: user.email,
        fullName: user.full_name ?? "—",
        role: user.role?.name ?? "Unassigned",
        status: user.is_active ? "active" : "inactive",
        createdAt: formatTimestamp(user.created_at),
        lastActivity: formatTimestamp(user.updated_at),
      })),
    [usersQuery.data]
  );

  const roleCounts = useMemo(() => {
    const counts = new Map<string, { total: number; active: number }>();
    users.forEach((user) => {
      const current = counts.get(user.role) ?? { total: 0, active: 0 };
      counts.set(user.role, {
        total: current.total + 1,
        active: current.active + (user.status === "active" ? 1 : 0),
      });
    });
    return counts;
  }, [users]);

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === "active").length,
      inactive: users.filter((u) => u.status === "inactive").length,
      roles: rolesQuery.data?.length ?? 0,
    }),
    [rolesQuery.data, users]
  );

  const roleFilterOptions = useMemo(() => {
    const fromUsers = Array.from(new Set(users.map((u) => u.role)));
    const fromApi = rolesQuery.data?.map((role) => role.name) ?? [];
    return Array.from(new Set([...fromApi, ...fromUsers])).filter(Boolean);
  }, [rolesQuery.data, users]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesSearch =
        searchTerm === "" ||
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesRole && matchesSearch;
    });
  }, [roleFilter, searchTerm, statusFilter, users]);

  const roleCoverage = useMemo(() => {
    if (!rolesQuery.data?.length) {
      return [];
    }
    return rolesQuery.data.map((role) => {
      const counts = roleCounts.get(role.name) ?? { total: 0, active: 0 };
      return {
        role: role.name,
        total: counts.total,
        active: counts.active,
      };
    });
  }, [roleCounts, rolesQuery.data]);

  const roleTiles = useMemo(() => {
    if (!rolesQuery.data?.length) {
      return [];
    }
    return rolesQuery.data.map((role, idx) => ({
      name: role.name,
      summary: role.description ?? "No description provided yet.",
      accent: roleAccentPalette[idx % roleAccentPalette.length],
    }));
  }, [rolesQuery.data]);

  const riskNotice =
    usersQuery.error instanceof Error ? usersQuery.error.message : rolesQuery.error instanceof Error ? rolesQuery.error.message : null;

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Users & Roles</h1>
            <p className="text-lg text-muted-foreground">Backed by the new FastAPI admin endpoints.</p>
            {isRefetching && <p className="text-xs text-muted-foreground">Refreshing latest data…</p>}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-2 text-sm"
              onClick={() => {
                usersQuery.refetch();
                rolesQuery.refetch();
              }}
              disabled={isRefetching}
            >
              <RefreshCcw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button className="gap-2 text-sm">
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </div>
        </header>

        {riskNotice && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-semibold">Unable to load latest data</p>
            <p className="text-sm mt-1">{riskNotice}</p>
            {riskNotice.includes("Cannot connect to backend server") && (
              <div className="mt-3 text-xs bg-red-100 p-3 rounded border border-red-200">
                <p className="font-semibold mb-1">To fix this:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Open a terminal in the <code className="bg-red-200 px-1 rounded">backend</code> directory</li>
                  <li>Install dependencies: <code className="bg-red-200 px-1 rounded">pip install -r requirements.txt</code></li>
                  <li>Start the server: <code className="bg-red-200 px-1 rounded">uvicorn app.main:app --reload --host 127.0.0.1 --port 8000</code></li>
                </ol>
              </div>
            )}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total users</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="rounded-lg bg-blue-100 p-3">
                <UsersIcon className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active users</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{stats.active}</p>
              </div>
              <div className="rounded-lg bg-emerald-100 p-3">
                <TrendingUp className="h-6 w-6 text-emerald-700" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{stats.inactive}</p>
              </div>
              <div className="rounded-lg bg-slate-100 p-3">
                <AlertCircle className="h-6 w-6 text-slate-700" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Roles</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{stats.roles}</p>
              </div>
              <div className="rounded-lg bg-purple-100 p-3">
                <Shield className="h-6 w-6 text-purple-700" />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card p-4 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm font-semibold text-muted-foreground">
              Apply filters to quickly zero-in on users by cohort, access, or lifecycle state.
            </p>
            <Button variant="outline" className="gap-2 text-sm">
              <Filter className="h-4 w-4" />
              Save filter
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-1 text-sm font-semibold text-foreground">
              <span>Search</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Name, username, or email"
                  className="w-full rounded-lg border border-border bg-secondary/50 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </label>
            <label className="space-y-1 text-sm font-semibold text-foreground">
              <span>Role</span>
              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground"
              >
                <option value="all">All roles</option>
                {roleFilterOptions.map((roleName) => (
                  <option key={roleName} value={roleName}>
                    {roleName}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm font-semibold text-foreground">
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground"
              >
                <option value="all">All users</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-lg border border-dashed border-border bg-secondary/20 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <UserCheck className="h-5 w-5 text-primary" />
              <span>
                {filteredUsers.length} users match your filters. Trigger bulk actions, sync HRIS, or send security nudges.
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="gap-2 text-sm">
                <Building2 className="h-4 w-4" />
                Sync directory
              </Button>
              <Button variant="outline" className="gap-2 text-sm">
                <KeyRound className="h-4 w-4" />
                Force password reset
              </Button>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card">
          <div className="flex gap-2 border-b border-border px-4">
            {(["all", "active", "inactive"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  statusFilter === tab ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === "all" ? "All users" : tab === "active" ? "Active" : "Inactive"}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] divide-y divide-border">
              <thead className="bg-secondary/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Username</th>
                  <th className="px-4 py-3 text-left">Full name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Last activity</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-secondary/30">
                    <td className="px-4 py-4 font-mono text-primary">{user.username}</td>
                    <td className="px-4 py-4">{user.fullName}</td>
                    <td className="px-4 py-4">{user.email}</td>
                    <td className="px-4 py-4">{user.role}</td>
                    <td className="px-4 py-4 text-muted-foreground">{user.lastActivity}</td>
                    <td className="px-4 py-4">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-3 text-xs font-semibold text-muted-foreground">
                        <button className="hover:text-primary">View</button>
                        <span>•</span>
                        <button className={user.status === "active" ? "hover:text-red-600" : "hover:text-emerald-600"}>
                          {user.status === "active" ? (
                            <span className="inline-flex items-center gap-1">
                              <UserX className="h-4 w-4" />
                              Disable
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <UserCheck className="h-4 w-4" />
                              Activate
                            </span>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filteredUsers.length && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">
                      No users match this filter combo yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-6">
          <div>
            <h2 className="mb-3 text-xl font-bold text-foreground">Role coverage snapshot</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {roleCoverage.length ? (
                roleCoverage.map((roleStat) => (
                  <div key={roleStat.role} className="rounded-lg border border-border bg-card p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">{roleStat.role}</span>
                      <span className="rounded-full bg-secondary px-2 py-1 text-xs font-semibold text-muted-foreground">
                        {roleStat.total} {roleStat.total === 1 ? "user" : "users"}
                      </span>
                    </div>
                    <p className="mt-2 text-3xl font-bold text-foreground">{roleStat.active}</p>
                    <p className="text-xs text-muted-foreground">Active out of {roleStat.total}</p>
                    <div className="mt-3 h-2 rounded-full bg-secondary">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{ width: `${roleStat.total ? Math.round((roleStat.active / roleStat.total) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No roles defined yet.</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xl font-bold text-foreground">Available roles</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {roleTiles.length ? (
                roleTiles.map((role) => (
                  <article key={role.name} className="rounded-lg border border-border bg-card p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-foreground">{role.name}</p>
                        <p className="text-sm text-muted-foreground">{role.summary}</p>
                      </div>
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${role.accent}`}>Core access</span>
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">SLA 24h</span>
                    </div>
                  </article>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Define roles in the backend to populate this list.</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xl font-bold text-foreground">Access control matrix</h2>
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-sm">
                <thead className="bg-secondary/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Capability</th>
                    <th className="px-4 py-3 text-center">Admin</th>
                    <th className="px-4 py-3 text-center">Manager</th>
                    <th className="px-4 py-3 text-center">Supervisor</th>
                    <th className="px-4 py-3 text-center">Staff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {permissionMatrix.map((row) => (
                    <tr key={row.capability}>
                      <td className="px-4 py-3 font-medium text-foreground">{row.capability}</td>
                      {(["admin", "manager", "supervisor", "staff"] as const).map((roleKey) => (
                        <td key={roleKey} className="px-4 py-3 text-center">
                          {row[roleKey] ? (
                            <CheckCircle2 className="inline h-4 w-4 text-emerald-600" />
                          ) : (
                            <AlertCircle className="inline h-4 w-4 text-muted-foreground" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );

}
