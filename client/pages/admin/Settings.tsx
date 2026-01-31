import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import MainLayout from "@/components/MainLayout";
import {
  Settings,
  Save,
  RotateCcw,
  AlertCircle,
  Check,
  Database,
  Shield,
  Sliders,
  Zap,
  Activity,
  Plug,
  RefreshCcw,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

interface UOM {
  id: number;
  code: string;
  name: string;
  category: string;
}

interface StockRule {
  id: number;
  sku: string;
  minLevel: number;
  maxLevel: number;
  reorderQty: number;
  leadTime: number;
}

interface ConfigSetting {
  key: string;
  label: string;
  value: any;
  type: "text" | "number" | "toggle" | "select";
  options?: string[];
}

interface ConfigSection {
  id: string;
  title: string;
  iconType: string;
  settings: ConfigSetting[];
}

interface ChangeLogEntry {
  key: string;
  label: string;
  value: any;
  timestamp: string;
}

interface IntegrationStatus {
  name: string;
  status: "connected" | "degraded" | "offline";
  lastSync: string;
  description: string;
}

interface DeploymentRecord {
  id: string;
  summary: string;
  actor: string;
  timestamp: string;
  environment: "production" | "staging";
}

interface SettingsResponse {
  sections: ConfigSection[];
  uoms: UOM[];
  stockRules: StockRule[];
  changeLog: ChangeLogEntry[];
  integrations: IntegrationStatus[];
  deployments: DeploymentRecord[];
}

interface SettingsUpdatePayload {
  updates: { key: string; value: any }[];
}

interface UomPayload {
  code: string;
  name: string;
  category: string;
}

interface StockRulePayload {
  sku: string;
  minLevel: number;
  maxLevel: number;
  reorderQty: number;
  leadTime: number;
}

const fetchSettings = async (): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch("/api/v1/settings", {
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
    throw new Error(message || "Unable to load configuration");
  }

  return response.json();
};

const createStockRuleRequest = async (payload: StockRulePayload): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch("/api/v1/settings/stock-rules", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to create stock rule");
  }

  return response.json();
};

const updateStockRuleRequest = async (
  ruleId: number,
  payload: StockRulePayload
): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch(`/api/v1/settings/stock-rules/${ruleId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to update stock rule");
  }

  return response.json();
};

const deleteStockRuleRequest = async (ruleId: number): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch(`/api/v1/settings/stock-rules/${ruleId}`, {
    method: "DELETE",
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
    throw new Error(message || "Unable to delete stock rule");
  }

  return response.json();
};

const createUomRequest = async (payload: UomPayload): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch("/api/v1/settings/uoms", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to create unit of measure");
  }

  return response.json();
};

const updateUomRequest = async (uomId: number, payload: UomPayload): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch(`/api/v1/settings/uoms/${uomId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to update unit of measure");
  }

  return response.json();
};

const deleteUomRequest = async (uomId: number): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch(`/api/v1/settings/uoms/${uomId}`, {
    method: "DELETE",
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
    throw new Error(message || "Unable to delete unit of measure");
  }

  return response.json();
};

const useSettingsQuery = () =>
  useQuery<SettingsResponse>({
    queryKey: ["admin-settings"],
    queryFn: fetchSettings,
  });

const updateSettings = async (payload: SettingsUpdatePayload): Promise<SettingsResponse> => {
  const token = localStorage.getItem("access_token");
  const response = await fetch("/api/v1/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to update settings");
  }

  return response.json();
};

const integrationStatusStyles: Record<
  IntegrationStatus["status"],
  { badge: string; dot: string }
> = {
  connected: {
    badge: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    dot: "bg-emerald-500",
  },
  degraded: {
    badge: "bg-amber-50 text-amber-700 border border-amber-100",
    dot: "bg-amber-500",
  },
  offline: {
    badge: "bg-red-50 text-red-700 border border-red-100",
    dot: "bg-red-500",
  },
};

const envBadgeStyles: Record<
  DeploymentRecord["environment"],
  string
> = {
  production: "bg-emerald-100 text-emerald-800",
  staging: "bg-blue-100 text-blue-800",
};

const getIconComponent = (iconType: string) => {
  switch (iconType) {
    case "sliders":
      return <Sliders className="h-5 w-5" />;
    case "database":
      return <Database className="h-5 w-5" />;
    case "shield":
      return <Shield className="h-5 w-5" />;
    case "zap":
      return <Zap className="h-5 w-5" />;
    default:
      return null;
  }
};

function SettingInput({
  setting,
  value,
  onChange,
}: {
  setting: any;
  value: any;
  onChange: (val: any) => void;
}) {
  if (setting.type === "toggle") {
    return (
      <button
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          value ? "bg-primary" : "bg-secondary"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            value ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    );
  }

  if (setting.type === "select") {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
      >
        {setting.options?.map((opt: string) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    );
  }

  if (setting.type === "number") {
    return (
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
      />
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
    />
  );
}

export default function SettingsPage() {
  const settingsQuery = useSettingsQuery();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [configSections, setConfigSections] = useState<ConfigSection[]>([]);
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [uoms, setUoms] = useState<UOM[]>([]);
  const [stockRules, setStockRules] = useState<StockRule[]>([]);
  const [changeLogEntries, setChangeLogEntries] = useState<ChangeLogEntry[]>([]);
  const [integrationStatuses, setIntegrationStatuses] = useState<IntegrationStatus[]>([]);
  const [deploymentHistory, setDeploymentHistory] = useState<DeploymentRecord[]>([]);

  const [showUOMForm, setShowUOMForm] = useState(false);
  const [newUOM, setNewUOM] = useState({ code: "", name: "", category: "" });
  const [editingUom, setEditingUom] = useState<UOM | null>(null);
  const [deletingUomId, setDeletingUomId] = useState<number | null>(null);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [newRule, setNewRule] = useState<StockRulePayload>({
    sku: "",
    minLevel: 0,
    maxLevel: 0,
    reorderQty: 0,
    leadTime: 1,
  });
  const [editingRule, setEditingRule] = useState<StockRule | null>(null);
  const [deletingRuleId, setDeletingRuleId] = useState<number | null>(null);

  useEffect(() => {
    if (!settingsQuery.data) {
      return;
    }

    setConfigSections(settingsQuery.data.sections);
    setUoms(settingsQuery.data.uoms);
    setStockRules(settingsQuery.data.stockRules);
    setChangeLogEntries(settingsQuery.data.changeLog);
    setIntegrationStatuses(settingsQuery.data.integrations);
    setDeploymentHistory(settingsQuery.data.deployments);

    const nextSettings: Record<string, any> = {};
    settingsQuery.data.sections.forEach((section) => {
      section.settings.forEach((setting) => {
        nextSettings[setting.key] = setting.value;
      });
    });
    setSettings(nextSettings);
  }, [settingsQuery.data]);

  const completion = useMemo(() => {
    const total = Object.keys(settings).length;
    if (total === 0) return 0;
    const filled = Object.entries(settings).filter(
      ([, value]) => value !== "" && value !== null && value !== undefined
    ).length;
    return Math.round((filled / total) * 100);
  }, [settings]);

  const securityScore = useMemo(() => {
    let score = 60;
    if (settings.require_2fa) score += 15;
    if ((settings.password_min_length ?? 0) >= 10) score += 15;
    if ((settings.session_timeout ?? 0) <= 20 && settings.session_timeout !== undefined) score += 10;
    return Math.min(score, 100);
  }, [settings]);

  const operationalPulse = useMemo(
    () =>
      stockRules.reduce(
        (acc, rule) => {
          acc.min += rule.minLevel;
          acc.max += rule.maxLevel;
          return acc;
        },
        { min: 0, max: 0 }
      ),
    [stockRules]
  );

  const resetUomForm = useCallback(() => {
    setNewUOM({ code: "", name: "", category: "" });
    setEditingUom(null);
  }, []);

  const handleSettingChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetRuleForm = useCallback(() => {
    setNewRule({
      sku: "",
      minLevel: 0,
      maxLevel: 0,
      reorderQty: 0,
      leadTime: 1,
    });
    setEditingRule(null);
  }, []);

  const isLoading = settingsQuery.isLoading;
  const isRefetching = settingsQuery.isFetching;
  const loadError = settingsQuery.error instanceof Error ? settingsQuery.error.message : null;

  const buildUpdatesPayload = useCallback((): SettingsUpdatePayload => {
    const updates: SettingsUpdatePayload["updates"] = [];
    configSections.forEach((section) => {
      section.settings.forEach((setting) => {
        if (Object.prototype.hasOwnProperty.call(settings, setting.key)) {
          updates.push({
            key: setting.key,
            value: settings[setting.key],
          });
        }
      });
    });
    return { updates };
  }, [configSections, settings]);

  const settingsMutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setConfigSections(data.sections);
      setUoms(data.uoms);
      setStockRules(data.stockRules);
      setChangeLogEntries(data.changeLog);
      setIntegrationStatuses(data.integrations);
      setDeploymentHistory(data.deployments);

      const nextSettings: Record<string, any> = {};
      data.sections.forEach((section) => {
        section.settings.forEach((setting) => {
          nextSettings[setting.key] = setting.value;
        });
      });
      setSettings(nextSettings);
      toast({
        title: "Settings updated",
        description: "System configuration saved successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to update settings";
      toast({
        title: "Update failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handlePersistSettings = () => {
    settingsMutation.mutate(buildUpdatesPayload());
  };

  const uomMutation = useMutation({
    mutationFn: (payload: UomPayload) => createUomRequest(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setUoms(data.uoms);
      resetUomForm();
      setShowUOMForm(false);
      toast({
        title: "Unit created",
        description: "New unit of measure added successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to create unit of measure";
      toast({
        title: "Creation failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const uomUpdateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UomPayload }) =>
      updateUomRequest(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setUoms(data.uoms);
      resetUomForm();
      setShowUOMForm(false);
      toast({
        title: "Unit updated",
        description: "Unit of measure updated successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to update unit of measure";
      toast({
        title: "Update failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const uomDeleteMutation = useMutation({
    mutationFn: (id: number) => deleteUomRequest(id),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setUoms(data.uoms);
      setDeletingUomId(null);
      toast({
        title: "Unit removed",
        description: "Unit of measure deleted successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to delete unit of measure";
      toast({
        title: "Delete failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleSubmitUom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUOM.code || !newUOM.name || !newUOM.category) {
      toast({
        title: "Missing data",
        description: "Please fill code, name, and category.",
        variant: "destructive",
      });
      return;
    }

    if (editingUom) {
      uomUpdateMutation.mutate({
        id: editingUom.id,
        payload: newUOM,
      });
      return;
    }

    uomMutation.mutate(newUOM);
  };

  const handleConfirmDeleteUom = (uom: UOM) => {
    setDeletingUomId(uom.id);
    uomDeleteMutation.mutate(uom.id);
  };

  const ruleCreateMutation = useMutation({
    mutationFn: (payload: StockRulePayload) => createStockRuleRequest(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setStockRules(data.stockRules);
      resetRuleForm();
      setShowRuleForm(false);
      toast({
        title: "Rule created",
        description: "Stock rule added successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to create stock rule";
      toast({
        title: "Creation failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const ruleUpdateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: StockRulePayload }) =>
      updateStockRuleRequest(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setStockRules(data.stockRules);
      resetRuleForm();
      setShowRuleForm(false);
      toast({
        title: "Rule updated",
        description: "Stock rule updated successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to update stock rule";
      toast({
        title: "Update failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const ruleDeleteMutation = useMutation({
    mutationFn: (id: number) => deleteStockRuleRequest(id),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setStockRules(data.stockRules);
      setDeletingRuleId(null);
      toast({
        title: "Rule removed",
        description: "Stock rule deleted successfully.",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unable to delete stock rule";
      toast({
        title: "Delete failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleSubmitRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.sku || newRule.minLevel < 0 || newRule.maxLevel < newRule.minLevel || newRule.reorderQty <= 0 || newRule.leadTime <= 0) {
      toast({
        title: "Invalid data",
        description: "Please provide SKU, non-negative levels, reorder qty > 0, and lead time > 0.",
        variant: "destructive",
      });
      return;
    }

    if (editingRule) {
      ruleUpdateMutation.mutate({
        id: editingRule.id,
        payload: newRule,
      });
      return;
    }

    ruleCreateMutation.mutate(newRule);
  };

  const handleConfirmDeleteRule = (rule: StockRule) => {
    setDeletingRuleId(rule.id);
    ruleDeleteMutation.mutate(rule.id);
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                System Configuration
              </h1>
              <p className="text-lg text-muted-foreground">
                Configure system settings, UOM, stock rules, and operational parameters
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="gap-2 text-sm"
                onClick={() => settingsQuery.refetch()}
                disabled={isRefetching}
              >
                <RefreshCcw className="h-4 w-4" />
                {isRefetching ? "Refreshing..." : "Pull latest config"}
              </Button>
              <Button variant="outline" className="gap-2 text-sm">
                <History className="h-4 w-4" />
                View version history
              </Button>
            </div>
          </div>
        </div>

        {/* Summary */}
        {loadError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-semibold">Unable to load configuration</p>
            <p className="text-sm">{loadError}</p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <p className="text-sm text-muted-foreground">Config completion</p>
            <p className="text-3xl font-bold text-foreground">{completion}%</p>
            <div className="h-2 rounded-full bg-secondary">
              <div
                className="h-2 rounded-full bg-primary"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <p className="text-sm text-muted-foreground">Security posture</p>
            <p className="text-3xl font-bold text-emerald-600">{securityScore}</p>
            <p className="text-xs text-muted-foreground">
              2FA {settings.require_2fa ? "enabled" : "pending"}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <p className="text-sm text-muted-foreground">Stock capacity window</p>
            <p className="text-3xl font-bold text-foreground">
              {operationalPulse.min.toLocaleString()} - {operationalPulse.max.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Target units across active SKUs</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <p className="text-sm text-muted-foreground">Pending approvals</p>
            <p className="text-3xl font-bold text-foreground">{changeLogEntries.length}</p>
            <p className="text-xs text-muted-foreground">Changes awaiting sign-off</p>
          </div>
        </div>

        {/* Quick toggles */}
        <div className="rounded-lg border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Quick controls</p>
              <p className="text-xs text-muted-foreground">
                Apply common governance toggles in one place
              </p>
            </div>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border ${
                settings.require_2fa
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground"
              }`}
              onClick={() => handleSettingChange("require_2fa", !settings.require_2fa)}
            >
              <Shield className="h-4 w-4" />
              Require 2FA
            </button>
            <button
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border ${
                settings.auto_reorder
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground"
              }`}
              onClick={() => handleSettingChange("auto_reorder", !settings.auto_reorder)}
            >
              <Zap className="h-4 w-4" />
              Auto reorder
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border border-border text-muted-foreground hover:text-foreground"
            >
              <Plug className="h-4 w-4" />
              Pause integrations
            </button>
          </div>
        </div>

        {/* Configuration Sections */}
        <div className="space-y-6">
          {configSections.map((section) => (
            <div
              key={section.id}
              className="rounded-lg border border-border bg-card overflow-hidden"
            >
              <div className="p-6 border-b border-border bg-secondary/20">
                <div className="flex items-center gap-3">
                  <div className="text-primary">{getIconComponent(section.iconType)}</div>
                  <h2 className="text-lg font-bold text-foreground">
                    {section.title}
                  </h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {section.settings.map((setting) => (
                  <div key={setting.key}>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      {setting.label}
                    </label>
                    <SettingInput
                      setting={setting}
                      value={settings[setting.key]}
                      onChange={(val) =>
                        handleSettingChange(setting.key, val)
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Integration health */}
        <div className="rounded-lg border border-border bg-card p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold text-foreground">Integration health</h2>
              <p className="text-sm text-muted-foreground">
                Monitor real-time syncs across finance, ecommerce, and identity layers.
              </p>
            </div>
            <Button variant="outline" className="gap-2 text-sm">
              <Plug className="h-4 w-4" />
              Manage connectors
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {integrationStatuses.map((integration) => {
              const style = integrationStatusStyles[integration.status];
              return (
                <div
                  key={integration.name}
                  className="rounded-lg border border-border bg-muted/30 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-foreground">{integration.name}</p>
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${style.badge}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                      {integration.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                  <div className="text-xs font-mono text-muted-foreground">
                    Last sync • {integration.lastSync}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Deployments & Change Log */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-foreground">Deployment history</h2>
                <p className="text-sm text-muted-foreground">
                  Empowered releases across environments tracked automatically.
                </p>
              </div>
              <Button variant="outline" className="gap-2 text-sm">
                <Activity className="h-4 w-4" />
                Open release log
              </Button>
            </div>
            <div className="space-y-4">
              {deploymentHistory.map((deployment) => (
                <div key={deployment.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-3 rounded-full bg-primary" />
                    <div className="flex-1 w-[2px] bg-border min-h-6" />
                  </div>
                  <div className="flex-1 pb-4 border-b border-border">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-foreground">{deployment.summary}</p>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${envBadgeStyles[deployment.environment]}`}
                      >
                        {deployment.environment}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {deployment.actor} • {deployment.timestamp}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">{deployment.id}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-foreground">Change log</h2>
                <p className="text-sm text-muted-foreground">
                  Configuration updates awaiting review and rollout.
                </p>
              </div>
              <Button variant="outline" className="gap-2 text-sm">
                <History className="h-4 w-4" />
                Export log
              </Button>
            </div>
            <div className="space-y-4">
              {changeLogEntries.map((entry) => (
                <div
                  key={entry.key}
                  className="rounded-lg border border-border bg-secondary/30 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground">{entry.label}</p>
                    <span className="text-xs text-muted-foreground">{entry.timestamp}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{entry.value}</p>
                  <p className="text-xs font-mono text-muted-foreground">{entry.key}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Unit of Measure Management */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="p-6 border-b border-border bg-secondary/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Database className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">
                Units of Measure (UOM)
              </h2>
            </div>
            <Button
              onClick={() => {
                resetUomForm();
                setShowUOMForm(true);
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-sm"
            >
              Add UOM
            </Button>
          </div>

          <div className="p-6">
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-3 font-semibold text-foreground">
                      Code
                    </th>
                    <th className="text-left p-3 font-semibold text-foreground">
                      Name
                    </th>
                    <th className="text-left p-3 font-semibold text-foreground">
                      Category
                    </th>
                    <th className="text-right p-3 font-semibold text-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {uoms.map((uom) => (
                    <tr key={uom.id}>
                      <td className="p-3 font-mono font-semibold text-primary">
                        {uom.code}
                      </td>
                      <td className="p-3 text-foreground">{uom.name}</td>
                      <td className="p-3 text-foreground">{uom.category}</td>
                      <td className="p-3 text-right">
                        <div className="flex gap-2 justify-end text-xs">
                          <button
                            className="text-muted-foreground hover:text-foreground disabled:opacity-50"
                            onClick={() => {
                              setEditingUom(uom);
                              setNewUOM({
                                code: uom.code,
                                name: uom.name,
                                category: uom.category,
                              });
                              setShowUOMForm(true);
                            }}
                            disabled={uomDeleteMutation.isPending && deletingUomId === uom.id}
                          >
                            Edit
                          </button>
                          <button
                            className="text-muted-foreground hover:text-red-600 disabled:opacity-50"
                            onClick={() => handleConfirmDeleteUom(uom)}
                            disabled={uomDeleteMutation.isPending && deletingUomId === uom.id}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {showUOMForm && (
              <form onSubmit={handleSubmitUom} className="mt-4 p-4 bg-secondary/30 rounded-lg space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Code (e.g., pcs)"
                    value={newUOM.code}
                    onChange={(e) =>
                      setNewUOM({ ...newUOM, code: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                  <input
                    type="text"
                    placeholder="Name (e.g., Pieces)"
                    value={newUOM.name}
                    onChange={(e) =>
                      setNewUOM({ ...newUOM, name: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                  <input
                    type="text"
                    placeholder="Category (e.g., Count)"
                    value={newUOM.category}
                    onChange={(e) =>
                      setNewUOM({ ...newUOM, category: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-sm disabled:opacity-70"
                    disabled={uomMutation.isPending || uomUpdateMutation.isPending}
                  >
                    <Check className="h-4 w-4" />
                    {editingUom ? "Update" : "Save"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUOMForm(false);
                      resetUomForm();
                    }}
                    className="px-3 py-2 rounded-lg border border-border text-foreground hover:bg-secondary text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Stock Rules Management */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="p-6 border-b border-border bg-secondary/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">Stock Rules</h2>
            </div>
            <Button
              onClick={() => setShowRuleForm(true)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-sm"
            >
              Add Rule
            </Button>
          </div>

          <div className="p-6">
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-3 font-semibold text-foreground">
                      SKU
                    </th>
                    <th className="text-center p-3 font-semibold text-foreground">
                      Min Level
                    </th>
                    <th className="text-center p-3 font-semibold text-foreground">
                      Max Level
                    </th>
                    <th className="text-center p-3 font-semibold text-foreground">
                      Reorder Qty
                    </th>
                    <th className="text-center p-3 font-semibold text-foreground">
                      Lead Time
                    </th>
                    <th className="text-right p-3 font-semibold text-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stockRules.map((rule) => (
                    <tr key={rule.id}>
                      <td className="p-3 font-mono font-semibold text-primary">
                        {rule.sku}
                      </td>
                      <td className="p-3 text-center text-foreground">
                        {rule.minLevel}
                      </td>
                      <td className="p-3 text-center text-foreground">
                        {rule.maxLevel}
                      </td>
                      <td className="p-3 text-center text-foreground">
                        {rule.reorderQty}
                      </td>
                      <td className="p-3 text-center text-foreground">
                        {rule.leadTime}d
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex gap-2 justify-end text-xs">
                          <button
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => {
                              setEditingRule(rule);
                              setNewRule({
                                sku: rule.sku,
                                minLevel: rule.minLevel,
                                maxLevel: rule.maxLevel,
                                reorderQty: rule.reorderQty,
                                leadTime: rule.leadTime,
                              });
                              setShowRuleForm(true);
                            }}
                            disabled={ruleDeleteMutation.isPending && deletingRuleId === rule.id}
                          >
                            Edit
                          </button>
                          <button
                            className="text-muted-foreground hover:text-red-600 disabled:opacity-50"
                            onClick={() => handleConfirmDeleteRule(rule)}
                            disabled={ruleDeleteMutation.isPending && deletingRuleId === rule.id}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {showRuleForm && (
              <form onSubmit={handleSubmitRule} className="mt-4 p-4 bg-secondary/30 rounded-lg space-y-4">
                <div className="grid grid-cols-5 gap-4">
                  <input
                    type="text"
                    placeholder="SKU"
                    value={newRule.sku}
                    onChange={(e) =>
                      setNewRule((prev) => ({
                        ...prev,
                        sku: e.target.value,
                      }))
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                  <input
                    type="number"
                    placeholder="Min Level"
                    value={newRule.minLevel}
                    onChange={(e) =>
                      setNewRule((prev) => ({
                        ...prev,
                        minLevel: Number(e.target.value),
                      }))
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                  <input
                    type="number"
                    placeholder="Max Level"
                    value={newRule.maxLevel}
                    onChange={(e) =>
                      setNewRule((prev) => ({
                        ...prev,
                        maxLevel: Number(e.target.value),
                      }))
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                  <input
                    type="number"
                    placeholder="Reorder Qty"
                    value={newRule.reorderQty}
                    onChange={(e) =>
                      setNewRule((prev) => ({
                        ...prev,
                        reorderQty: Number(e.target.value),
                      }))
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                  <input
                    type="number"
                    placeholder="Lead Time (days)"
                    value={newRule.leadTime}
                    onChange={(e) =>
                      setNewRule((prev) => ({
                        ...prev,
                        leadTime: Number(e.target.value),
                      }))
                    }
                    className="px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-sm disabled:opacity-70"
                    disabled={ruleCreateMutation.isPending || ruleUpdateMutation.isPending}
                  >
                    <Check className="h-4 w-4" />
                    {editingRule ? "Update" : "Save"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRuleForm(false);
                      resetRuleForm();
                    }}
                    className="px-3 py-2 rounded-lg border border-border text-foreground hover:bg-secondary text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to Defaults
          </Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
            <Save className="h-4 w-4" />
            Save All Settings
          </Button>
        </div>

        {/* Info Banner */}
        <div className="rounded-lg bg-blue-100 border border-blue-300 p-4 flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-900">Configuration Notice</p>
            <p className="text-sm text-blue-800">
              Changes to system settings take effect immediately. Some changes may require
              user logout for full effect.
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
