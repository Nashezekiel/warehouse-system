import { Link } from "react-router-dom";
import MainLayout from "@/components/MainLayout";
import {
  BarChart3,
  Truck,
  Boxes,
  ShoppingCart,
  Warehouse,
  FileText,
  Settings,
  Users,
  TrendingUp,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Index() {
  const quickStats = [
    {
      title: "Active SKUs",
      value: "2,458",
      change: "+12%",
      trend: "up",
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Inventory Accuracy",
      value: "99.2%",
      change: "+0.5%",
      trend: "up",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pending Tasks",
      value: "34",
      change: "-8%",
      trend: "down",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "System Alerts",
      value: "3",
      change: "Low Stock",
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  const operationModules = [
    {
      title: "Inbound",
      description: "Receive & Quality Check",
      icon: Truck,
      href: "/inbound",
      color: "border-blue-200 bg-blue-50",
      iconColor: "text-blue-600",
      action: "Start GRN",
    },
    {
      title: "Putaway",
      description: "Storage & Bin Assignment",
      icon: Boxes,
      href: "/storage",
      color: "border-purple-200 bg-purple-50",
      iconColor: "text-purple-600",
      action: "Assign Bins",
    },
    {
      title: "Inventory",
      description: "Stock Management",
      icon: Package,
      href: "/inventory",
      color: "border-indigo-200 bg-indigo-50",
      iconColor: "text-indigo-600",
      action: "View Stock",
    },
    {
      title: "Picking",
      description: "Order Fulfillment",
      icon: ShoppingCart,
      href: "/picking",
      color: "border-emerald-200 bg-emerald-50",
      iconColor: "text-emerald-600",
      action: "Create Order",
    },
    {
      title: "Dispatch",
      description: "Shipment Preparation",
      icon: Warehouse,
      href: "/dispatch",
      color: "border-orange-200 bg-orange-50",
      iconColor: "text-orange-600",
      action: "Dispatch",
    },
    {
      title: "Analytics",
      description: "Reports & Insights",
      icon: BarChart3,
      href: "/reports",
      color: "border-cyan-200 bg-cyan-50",
      iconColor: "text-cyan-600",
      action: "View Reports",
    },
  ];

  const recentActivity = [
    {
      type: "GRN Received",
      description: "Purchase Order #PO-2024-1456 received",
      time: "2 hours ago",
      status: "completed",
    },
    {
      type: "Inventory Adjustment",
      description: "Stock count correction in Zone B",
      time: "4 hours ago",
      status: "completed",
    },
    {
      type: "Low Stock Alert",
      description: "SKU-8845 inventory below minimum",
      time: "6 hours ago",
      status: "alert",
    },
    {
      type: "Pick Order Completed",
      description: "Order #ORD-2024-5678 ready for dispatch",
      time: "8 hours ago",
      status: "completed",
    },
  ];

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Warehouse Operations Dashboard
          </h1>
          <p className="text-lg text-muted-foreground">
            Real-time inventory management and warehouse logistics
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickStats.map((stat) => {
            const IconComponent = stat.icon;
            return (
              <div
                key={stat.title}
                className="rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-foreground">
                      {stat.value}
                    </p>
                    <p
                      className={`mt-2 text-sm font-medium ${
                        stat.trend === "up" ? "text-success" : "text-amber-600"
                      }`}
                    >
                      {stat.change}
                    </p>
                  </div>
                  <div className={`rounded-lg p-3 ${stat.color}`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Operation Modules Grid */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              Warehouse Operations
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Access key operational workflows
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {operationModules.map((module) => {
              const IconComponent = module.icon;
              return (
                <Link
                  key={module.href}
                  to={module.href}
                  className={`group rounded-lg border-2 ${module.color} p-6 transition-all hover:shadow-md hover:border-opacity-60`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div
                        className={`rounded-lg p-2 inline-block mb-3 ${module.color}`}
                      >
                        <IconComponent
                          className={`h-6 w-6 ${module.iconColor}`}
                        />
                      </div>
                      <h3 className="font-bold text-foreground">
                        {module.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {module.description}
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                  <div className="mt-4 pt-4 border-t border-current border-opacity-10">
                    <button className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                      {module.action} →
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              Recent Activity
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Latest warehouse operations
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card shadow-sm">
            <div className="divide-y divide-border">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`rounded-full p-2 ${
                        activity.status === "completed"
                          ? "bg-success/20"
                          : "bg-amber-100"
                      }`}
                    >
                      {activity.status === "completed" ? (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        {activity.type}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {activity.time}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-foreground">
                Need to manage your inventory?
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Access detailed reports and analytics to optimize warehouse operations
              </p>
            </div>
            <Link to="/reports">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                View Analytics <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
