import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Bell, Settings, User, LogOut, ChevronDown, ChevronUp } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  onToggleSidebar?: () => void;
  showSidebarToggle?: boolean;
}

const currencyPresets = [
  { label: "Naira", value: "NGN" },
  { label: "USD", value: "USD" },
];

export default function Navbar({ onToggleSidebar, showSidebarToggle = true }: NavbarProps) {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState("NGN");
  const [showNotifications, setShowNotifications] = useState(false);
  const formattedBudgetSample = useMemo(() => formatCurrency(1500000, { currency }), [currency]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-card shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          {showSidebarToggle && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold">
              W
            </div>
            <span className="hidden sm:inline text-foreground">WarehouseOS</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden sm:flex items-center rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
            <span className="uppercase tracking-wide">Budget</span>
            <span className="mx-2 text-border">•</span>
            <span className="text-foreground font-bold">{formattedBudgetSample}</span>
          </div>

          <button
            className={cn(
              "relative inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors",
              showNotifications && "bg-secondary text-foreground",
            )}
            onClick={() => setShowNotifications((prev) => !prev)}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
          </button>

          {showNotifications && (
            <div className="absolute top-16 right-4 w-72 rounded-lg border border-border bg-card shadow-lg p-4 text-sm space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-foreground">Alerts</p>
                <Button variant="ghost" size="xs" className="text-xs" onClick={() => setShowNotifications(false)}>
                  Clear
                </Button>
              </div>
              <div className="space-y-2">
                <div className="rounded-md border border-border p-2">
                  <p className="font-medium text-foreground">2 shipments delayed</p>
                  <p className="text-xs text-muted-foreground">Expedite dispatch for Lagos East route.</p>
                </div>
                <div className="rounded-md border border-border p-2">
                  <p className="font-medium text-foreground">New audit events</p>
                  <p className="text-xs text-muted-foreground">Policy updates pending approval.</p>
                </div>
              </div>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors gap-1">
                {currency}
                <ChevronDown className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Currency</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {currencyPresets.map((preset) => (
                <DropdownMenuItem
                  key={preset.value}
                  onClick={() => setCurrency(preset.value)}
                  className={cn(currency === preset.value && "bg-primary/10 text-primary")}
                >
                  {preset.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Settings className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-semibold text-foreground">Admin User</span>
                  <span className="text-xs text-muted-foreground">Warehouse Manager</span>
                </div>
                <ChevronDown className="hidden sm:inline h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/admin/settings")}>System Settings</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/admin/users")}>Manage Users</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/admin/audit")}>Audit Logs</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
