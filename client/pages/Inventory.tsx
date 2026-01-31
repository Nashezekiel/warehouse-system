import { useMemo, useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  Package,
  Plus,
  X,
  Eye,
  TrendingUp,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface StockMovement {
  id: string;
  date: string;
  type: "inbound" | "outbound" | "adjustment" | "transfer";
  sku: string;
  quantity: number;
  reference: string;
  remarks: string;
}

interface InventoryItem {
  id: string;
  sku: string;
  productName: string;
  currentStock: number;
  allocatedStock: number;
  freeStock: number;
  reorderLevel: number;
  uom: string;
  lastMovement: string;
  value: number;
  status: "normal" | "low" | "critical" | "overstock";
}

const mockMovements: StockMovement[] = [
  {
    id: "MOV-001",
    date: "2024-12-13",
    type: "inbound",
    sku: "SKU-001",
    quantity: 100,
    reference: "PO-2024-001",
    remarks: "Purchase order received",
  },
  {
    id: "MOV-002",
    date: "2024-12-13",
    type: "outbound",
    sku: "SKU-003",
    quantity: 15,
    reference: "SHP-2024-001",
    remarks: "Shipment dispatched",
  },
  {
    id: "MOV-003",
    date: "2024-12-12",
    type: "adjustment",
    sku: "SKU-002",
    quantity: -5,
    reference: "ADJ-2024-001",
    remarks: "Damage during handling",
  },
  {
    id: "MOV-004",
    date: "2024-12-12",
    type: "transfer",
    sku: "SKU-004",
    quantity: 50,
    reference: "TRN-2024-001",
    remarks: "Transfer to branch warehouse",
  },
  {
    id: "MOV-005",
    date: "2024-12-11",
    type: "inbound",
    sku: "SKU-004",
    quantity: 200,
    reference: "PO-2024-002",
    remarks: "Purchase order received",
  },
];

const mockInventory: InventoryItem[] = [
  {
    id: "INV-001",
    sku: "SKU-001",
    productName: "Electrical Components - Type A",
    currentStock: 450,
    allocatedStock: 100,
    freeStock: 350,
    reorderLevel: 100,
    uom: "pcs",
    lastMovement: "2024-12-13",
    value: 20250.0,
    status: "normal",
  },
  {
    id: "INV-002",
    sku: "SKU-002",
    productName: "Electrical Components - Type B",
    currentStock: 75,
    allocatedStock: 50,
    freeStock: 25,
    reorderLevel: 80,
    uom: "pcs",
    lastMovement: "2024-12-12",
    value: 3900.0,
    status: "low",
  },
  {
    id: "INV-003",
    sku: "SKU-003",
    productName: "Hydraulic Pumps",
    currentStock: 15,
    allocatedStock: 10,
    freeStock: 5,
    reorderLevel: 20,
    uom: "pcs",
    lastMovement: "2024-12-13",
    value: 6750.0,
    status: "critical",
  },
  {
    id: "INV-004",
    sku: "SKU-004",
    productName: "Packaging Materials - Box",
    currentStock: 1250,
    allocatedStock: 200,
    freeStock: 1050,
    reorderLevel: 500,
    uom: "box",
    lastMovement: "2024-12-12",
    value: 5000.0,
    status: "overstock",
  },
  {
    id: "INV-005",
    sku: "SKU-005",
    productName: "Steel Fasteners - M8",
    currentStock: 4500,
    allocatedStock: 1000,
    freeStock: 3500,
    reorderLevel: 5000,
    uom: "pcs",
    lastMovement: "2024-12-11",
    value: 2250.0,
    status: "normal",
  },
];

function StatusBadge({ status }: { status: InventoryItem["status"] }) {
  const styles = {
    normal: "bg-emerald-100 text-emerald-800 border-emerald-300",
    low: "bg-amber-100 text-amber-800 border-amber-300",
    critical: "bg-red-100 text-red-800 border-red-300",
    overstock: "bg-blue-100 text-blue-800 border-blue-300",
  };

  const labels = {
    normal: "Normal",
    low: "Low Stock",
    critical: "Critical",
    overstock: "Overstock",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function MovementTypeBadge({ type }: { type: StockMovement["type"] }) {
  const styles = {
    inbound: "bg-emerald-100 text-emerald-800",
    outbound: "bg-blue-100 text-blue-800",
    adjustment: "bg-amber-100 text-amber-800",
    transfer: "bg-purple-100 text-purple-800",
  };

  const labels = {
    inbound: "Inbound",
    outbound: "Outbound",
    adjustment: "Adjustment",
    transfer: "Transfer",
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${styles[type]}`}>
      {labels[type]}
    </span>
  );
}

function InventoryDetailModal({
  item,
  isOpen,
  onClose,
}: {
  item: InventoryItem;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const stockHealth = ((item.currentStock / item.reorderLevel) * 100).toFixed(0);
  const relevantMovements = mockMovements.filter((m) => m.sku === item.sku);
  const formattedItemValue = useMemo(() => formatCurrency(item.value), [item.value]);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Inventory Details
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Item Info */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">SKU</p>
              <p className="text-lg font-mono font-bold text-primary">
                {item.sku}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <StatusBadge status={item.status} />
            </div>
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground mb-1">Product Name</p>
              <p className="text-lg font-semibold text-foreground">
                {item.productName}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Unit of Measure</p>
              <p className="text-foreground">{item.uom}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Last Movement</p>
              <p className="text-foreground">
                {new Date(item.lastMovement).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Stock Overview */}
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-6">
            <p className="text-sm font-semibold text-foreground mb-6">
              Stock Overview
            </p>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Current Stock
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {item.currentStock}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground mb-1">Reorder Level</p>
                  <p className="text-lg font-semibold text-primary">
                    {item.reorderLevel}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 bg-card rounded-lg border border-border">
                  <p className="text-xs text-muted-foreground mb-2">Allocated</p>
                  <p className="text-lg font-bold text-amber-600">
                    {item.allocatedStock}
                  </p>
                </div>
                <div className="p-4 bg-card rounded-lg border border-border">
                  <p className="text-xs text-muted-foreground mb-2">Free Stock</p>
                  <p className="text-lg font-bold text-emerald-600">
                    {item.freeStock}
                  </p>
                </div>
                <div className="p-4 bg-card rounded-lg border border-border">
                  <p className="text-xs text-muted-foreground mb-2">Health</p>
                  <p className="text-lg font-bold text-primary">
                    {stockHealth}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Inventory Value */}
          <div className="rounded-lg bg-secondary/30 p-6">
            <p className="text-sm font-semibold text-foreground mb-4">
              Inventory Value
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-primary">
                {formattedItemValue}
              </span>
            </div>
          </div>

          {/* Recent Movements */}
          <div>
            <p className="text-sm font-semibold text-foreground mb-4">
              Recent Stock Movements
            </p>
            {relevantMovements.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {relevantMovements.map((movement) => (
                  <div
                    key={movement.id}
                    className="p-4 rounded-lg border border-border bg-secondary/30 text-sm"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MovementTypeBadge type={movement.type} />
                          <p className="font-mono text-foreground">
                            {movement.reference}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {movement.remarks}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(movement.date).toLocaleDateString()}
                        </p>
                        <p
                          className={`text-lg font-bold ${
                            movement.quantity > 0
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {movement.quantity > 0 ? "+" : ""}
                          {movement.quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground p-4 bg-secondary/30 rounded-lg">
                No movements recorded
              </p>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary"
          >
            Download Report
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-border text-foreground hover:bg-secondary"
          >
            Close
          </Button>
        </div>
      </div>
    </>
  );
}

function StockAdjustmentModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    sku: "",
    type: "adjustment",
    quantity: "",
    remarks: "",
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Stock Adjustment
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6 max-w-2xl">
            <div>
              <label className="text-xs text-muted-foreground mb-2 block">
                Select SKU
              </label>
              <select
                value={formData.sku}
                onChange={(e) =>
                  setFormData({ ...formData, sku: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
              >
                <option value="">Choose a product</option>
                {mockInventory.map((item) => (
                  <option key={item.sku} value={item.sku}>
                    {item.sku} - {item.productName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-2 block">
                Adjustment Type
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
              >
                <option value="adjustment">Adjustment (Loss/Damage)</option>
                <option value="transfer">Transfer</option>
                <option value="inbound">Inbound</option>
                <option value="outbound">Outbound</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-2 block">
                Quantity
              </label>
              <input
                type="number"
                placeholder="Enter quantity (positive or negative)"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
              />
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-2 block">
                Remarks
              </label>
              <textarea
                placeholder="Reason for adjustment..."
                rows={4}
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
              />
            </div>
          </div>
        </form>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-border text-foreground hover:bg-secondary"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Submit Adjustment
          </Button>
        </div>
      </div>
    </>
  );
}

export default function Inventory() {
  const [inventory] = useState(mockInventory);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "normal" | "low" | "critical">(
    "all"
  );

  const filteredInventory =
    filter === "all"
      ? inventory
      : inventory.filter((i) => i.status === filter);

  const stats = {
    total: inventory.length,
    critical: inventory.filter((i) => i.status === "critical").length,
    totalValue: inventory.reduce((acc, i) => acc + i.value, 0),
  };

  const formattedTotalValue = useMemo(() => formatCurrency(stats.totalValue, { maximumFractionDigits: 0 }), [stats.totalValue]);

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Inventory Management
            </h1>
            <p className="text-lg text-muted-foreground">
              Track stock levels, view ledger, and manage stock movements
            </p>
          </div>
          <Button
            onClick={() => setShowAdjustmentModal(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Plus className="h-4 w-4" />
            Stock Adjustment
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-blue-100">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Stock</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {stats.critical}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {formattedTotalValue}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-emerald-100">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-border">
          {["all", "normal", "low", "critical"].map((f) => (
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
                ? "All Items"
                : f === "normal"
                  ? "Normal"
                  : f === "low"
                    ? "Low Stock"
                    : "Critical"}
            </button>
          ))}
        </div>

        {/* Inventory Table */}
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    SKU
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Product Name
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Current
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Free
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Allocated
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Reorder Level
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
                {filteredInventory.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-secondary/50 transition-colors"
                  >
                    <td className="p-4 font-mono font-semibold text-primary">
                      {item.sku}
                    </td>
                    <td className="p-4 text-foreground">{item.productName}</td>
                    <td className="p-4 text-center font-semibold text-foreground">
                      {item.currentStock}
                    </td>
                    <td className="p-4 text-center text-emerald-600 font-semibold">
                      {item.freeStock}
                    </td>
                    <td className="p-4 text-center text-amber-600 font-semibold">
                      {item.allocatedStock}
                    </td>
                    <td className="p-4 text-center text-foreground">
                      {item.reorderLevel}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Movements */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Recent Stock Movements
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {mockMovements.map((movement) => (
              <div
                key={movement.id}
                className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-lg">
                    {movement.type === "inbound" ? (
                      <ArrowUp className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <ArrowDown className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <p className="font-mono font-semibold text-primary">
                        {movement.sku}
                      </p>
                      <MovementTypeBadge type={movement.type} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {movement.remarks}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-lg font-bold ${
                      movement.quantity > 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {movement.quantity > 0 ? "+" : ""}
                    {movement.quantity}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(movement.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedItem && (
        <InventoryDetailModal
          item={selectedItem}
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {showAdjustmentModal && (
        <StockAdjustmentModal
          isOpen={showAdjustmentModal}
          onClose={() => setShowAdjustmentModal(false)}
        />
      )}
    </MainLayout>
  );
}
