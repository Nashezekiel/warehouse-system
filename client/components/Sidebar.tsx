import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Package,
  Truck,
  Boxes,
  FileText,
  Settings,
  Users,
  Lock,
  Home,
  ChevronDown,
  ShoppingCart,
  Warehouse,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  currentPath?: string;
}

const menuSections = [
  {
    title: "Main",
    items: [
      { icon: Home, label: "Home", href: "/" },
      { icon: BarChart3, label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Operations",
    items: [
      { icon: Truck, label: "Inbound", href: "/inbound" },
      { icon: Boxes, label: "Storage", href: "/storage" },
      { icon: ShoppingCart, label: "Picking", href: "/picking" },
      { icon: Warehouse, label: "Dispatch", href: "/dispatch" },
    ],
  },
  {
    title: "Management",
    items: [
      { icon: Package, label: "Products", href: "/products" },
      { icon: Warehouse, label: "Locations", href: "/locations" },
      { icon: FileText, label: "Reports", href: "/reports" },
    ],
  },
  {
    title: "Administration",
    items: [
      { icon: Users, label: "Users & Roles", href: "/admin/users" },
      { icon: ClipboardList, label: "Audit Logs", href: "/admin/audit" },
      { icon: Settings, label: "Settings", href: "/admin/settings" },
    ],
  },
];

function NavLink({
  icon: Icon,
  label,
  href,
  isActive,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
  isActive: boolean;
}) {
  return (
    <Link
      to={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50"
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      <span>{label}</span>
    </Link>
  );
}

function NavSection({
  title,
  items,
  currentPath,
}: {
  title: string;
  items: Array<{ icon: React.ComponentType<{ className?: string }>; label: string; href: string }>;
  currentPath: string;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="mb-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-sidebar-foreground uppercase tracking-wider hover:text-sidebar-primary transition-colors"
      >
        {title}
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform",
            isExpanded && "rotate-180"
          )}
        />
      </button>
      {isExpanded && (
        <div className="space-y-1 mt-2">
          {items.map((item) => (
            <NavLink
              key={item.href}
              icon={item.icon}
              label={item.label}
              href={item.href}
              isActive={currentPath === item.href}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ isOpen = true, onClose, currentPath = "/" }: SidebarProps) {

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-16 z-40 h-[calc(100vh-64px)] w-64 border-r border-sidebar-border bg-sidebar overflow-y-auto transition-transform duration-300 lg:sticky lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <nav className="space-y-2 p-4">
          {menuSections.map((section) => (
            <NavSection
              key={section.title}
              title={section.title}
              items={section.items}
              currentPath={currentPath}
            />
          ))}
        </nav>
      </aside>
    </>
  );
}
