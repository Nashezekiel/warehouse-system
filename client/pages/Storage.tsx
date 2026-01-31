import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  Package,
  Search,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Plus,
  Zap,
  BarChart3,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  currentLocation?: string;
  quantity: number;
  minStock: number;
  uom: string;
  lastUpdated: string;
}

interface PutawayTask {
  id: string;
  sku: string;
  itemName: string;
  grnId: string;
  quantity: number;
  uom: string;
  source: string;
  status: "pending" | "in-progress" | "completed";
  assignedTo?: string;
  suggestedBin?: string;
  assignedBin?: string;
  createdDate: string;
}

const mockPutawayTasks: PutawayTask[] = [
  {
    id: "PUT-001",
    sku: "SKU-001",
    itemName: "Electrical Components",
    grnId: "GRN-2024-001",
    quantity: 100,
    uom: "pcs",
    source: "Receiving Bay A",
    status: "pending",
    suggestedBin: "A-2-15",
    createdDate: "2024-12-11",
  },
  {
    id: "PUT-002",
    sku: "SKU-002",
    itemName: "Control Units",
    grnId: "GRN-2024-001",
    quantity: 50,
    uom: "pcs",
    source: "Receiving Bay A",
    status: "in-progress",
    suggestedBin: "B-3-08",
    assignedBin: "B-3-08",
    assignedTo: "John Doe",
    createdDate: "2024-12-11",
  },
  {
    id: "PUT-003",
    sku: "SKU-004",
    itemName: "Packaging Materials",
    grnId: "GRN-2024-003",
    quantity: 500,
    uom: "kg",
    source: "Receiving Bay B",
    status: "completed",
    assignedBin: "C-1-12",
    assignedTo: "Jane Smith",
    createdDate: "2024-12-10",
  },
];

const mockInventory: InventoryItem[] = [
  {
    id: "1",
    sku: "SKU-001",
    name: "Electrical Components",
    currentLocation: "A-2-15",
    quantity: 250,
    minStock: 50,
    uom: "pcs",
    lastUpdated: "2024-12-11",
  },
  {
    id: "2",
    sku: "SKU-002",
    name: "Control Units",
    currentLocation: "B-3-08",
    quantity: 75,
    minStock: 25,
    uom: "pcs",
    lastUpdated: "2024-12-11",
  },
  {
    id: "3",
    sku: "SKU-004",
    name: "Packaging Materials",
    currentLocation: "C-1-12",
    quantity: 450,
    minStock: 100,
    uom: "kg",
    lastUpdated: "2024-12-10",
  },
  {
    id: "4",
    sku: "SKU-005",
    name: "Fasteners & Bolts",
    currentLocation: "D-2-05",
    quantity: 30,
    minStock: 100,
    uom: "kg",
    lastUpdated: "2024-12-09",
  },
];

function PutawayStatusBadge({ status }: { status: PutawayTask["status"] }) {
  const styles = {
    pending: "bg-amber-100 text-amber-800 border-amber-300",
    "in-progress": "bg-blue-100 text-blue-800 border-blue-300",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-300",
  };

  const labels = {
    pending: "Pending",
    "in-progress": "In Progress",
    completed: "Completed",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function PutawayModal({
  task,
  isOpen,
  onClose,
}: {
  task: PutawayTask;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [assignedBin, setAssignedBin] = useState(task.assignedBin || "");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Assign Bin Location
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Task ID</p>
                <p className="text-lg font-semibold text-foreground">
                  {task.id}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">SKU</p>
                <p className="text-lg font-semibold text-foreground">
                  {task.sku}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Item Name</p>
                <p className="text-foreground">{task.itemName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Quantity</p>
                <p className="text-foreground">
                  {task.quantity} {task.uom}
                </p>
              </div>
            </div>

            <div className="bg-secondary/30 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-2">
                AI Suggested Bin
              </p>
              <div className="flex items-center gap-3">
                <code className="text-lg font-bold text-primary">
                  {task.suggestedBin}
                </code>
                <Zap className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Based on capacity, accessibility, and item characteristics
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Assign Bin Location
              </label>
              <input
                type="text"
                value={assignedBin}
                onChange={(e) => setAssignedBin(e.target.value)}
                placeholder="e.g., A-2-15"
                className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Enter warehouse zone, rack, and bin position
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special handling instructions..."
                rows={3}
                className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-border text-foreground hover:bg-secondary"
          >
            Cancel
          </Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Confirm & Save
          </Button>
        </div>
      </div>
    </>
  );
}

function InventoryLookupModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const filteredInventory = mockInventory.filter(
    (item) =>
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  if (selectedItem) {
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
        <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground">
              Inventory Details
            </h2>
            <button
              onClick={() => setSelectedItem(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">SKU</p>
                <p className="text-lg font-semibold text-foreground">
                  {selectedItem.sku}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Item Name
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {selectedItem.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Current Location
                </p>
                <p className="text-lg font-mono text-primary">
                  {selectedItem.currentLocation}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Total Quantity
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {selectedItem.quantity} {selectedItem.uom}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Minimum Stock
                </p>
                <p className="text-foreground">
                  {selectedItem.minStock} {selectedItem.uom}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                {selectedItem.quantity < selectedItem.minStock ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-300">
                    <AlertCircle className="h-3 w-3" />
                    Low Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    OK
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 p-4 bg-secondary/30 rounded-lg">
              <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-semibold">
                Last Updated
              </p>
              <p className="text-foreground">
                {new Date(selectedItem.lastUpdated).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
            <Button
              variant="outline"
              onClick={() => setSelectedItem(null)}
              className="border-border text-foreground hover:bg-secondary"
            >
              Back
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Edit2 className="h-4 w-4 mr-2" />
              Adjust Stock
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Inventory Lookup
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by SKU or item name..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredInventory.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">
                No items found matching your search
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredInventory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="w-full p-4 text-left hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">
                        {item.sku}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Location: {item.currentLocation}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">
                        {item.quantity} {item.uom}
                      </p>
                      {item.quantity < item.minStock && (
                        <p className="text-xs text-red-600 font-semibold">
                          Low Stock
                        </p>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function Storage() {
  const [tasks, setTasks] = useState(mockPutawayTasks);
  const [selectedTask, setSelectedTask] = useState<PutawayTask | null>(null);
  const [showInventoryLookup, setShowInventoryLookup] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "in-progress" | "completed">("all");

  const filteredTasks =
    filter === "all"
      ? tasks
      : tasks.filter((t) => t.status === filter);

  const stats = {
    pending: tasks.filter((t) => t.status === "pending").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Storage & Inventory Control
            </h1>
            <p className="text-lg text-muted-foreground">
              Manage putaway operations, inventory lookup, and stock adjustments
            </p>
          </div>
          <Button
            onClick={() => setShowInventoryLookup(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Search className="h-4 w-4" />
            Search Inventory
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Putaway</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.pending}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-amber-100">
                <Package className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.inProgress}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-blue-100">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.completed}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-emerald-100">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-border">
          {["all", "pending", "in-progress", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 ${
                filter === f
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "all"
                ? "All Tasks"
                : f === "pending"
                  ? "Pending"
                  : f === "in-progress"
                    ? "In Progress"
                    : "Completed"}
            </button>
          ))}
        </div>

        {/* Putaway Tasks Table */}
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Task ID
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    SKU
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Item Name
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Quantity
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Suggested Bin
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Assigned Bin
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Status
                  </th>
                  <th className="text-right p-4 text-sm font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-secondary/50 transition-colors">
                    <td className="p-4 font-mono font-semibold text-primary">
                      {task.id}
                    </td>
                    <td className="p-4 text-foreground font-mono">
                      {task.sku}
                    </td>
                    <td className="p-4 text-foreground">{task.itemName}</td>
                    <td className="p-4 text-center text-foreground">
                      {task.quantity} {task.uom}
                    </td>
                    <td className="p-4 text-foreground font-mono">
                      {task.suggestedBin && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100">
                          {task.suggestedBin}
                          <Zap className="h-3 w-3 text-amber-500" />
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-foreground font-mono">
                      {task.assignedBin || "-"}
                    </td>
                    <td className="p-4">
                      <PutawayStatusBadge status={task.status} />
                    </td>
                    <td className="p-4 text-right">
                      {task.status !== "completed" && (
                        <button
                          onClick={() => setSelectedTask(task)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                          Assign
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedTask && (
        <PutawayModal
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {showInventoryLookup && (
        <InventoryLookupModal
          isOpen={showInventoryLookup}
          onClose={() => setShowInventoryLookup(false)}
        />
      )}
    </MainLayout>
  );
}
