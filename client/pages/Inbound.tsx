import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  Truck,
  Plus,
  Check,
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Eye,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

interface GRNItem {
  id: string;
  itemCode: string;
  itemName: string;
  orderedQty: number;
  receivedQty: number;
  uom: string;
}

interface DraftGrnItem {
  id: string;
  itemCode: string;
  itemName: string;
  orderedQty: string;
  receivedQty: string;
  uom: string;
}

interface DraftGrnForm {
  poNumber: string;
  supplier: string;
  createdDate: string;
  notes: string;
}

interface GRN {
  id: string;
  poNumber: string;
  supplier: string;
  status: "pending" | "received" | "approved" | "rejected";
  createdDate: string;
  items: GRNItem[];
  notes?: string;
}

const mockGRNs: GRN[] = [
  {
    id: "GRN-2024-001",
    poNumber: "PO-2024-5678",
    supplier: "Tech Supplies Inc",
    status: "received",
    createdDate: "2024-12-10",
    items: [
      {
        id: "1",
        itemCode: "SKU-001",
        itemName: "Electrical Components",
        orderedQty: 100,
        receivedQty: 100,
        uom: "pcs",
      },
      {
        id: "2",
        itemCode: "SKU-002",
        itemName: "Control Units",
        orderedQty: 50,
        receivedQty: 50,
        uom: "pcs",
      },
    ],
  },
  {
    id: "GRN-2024-002",
    poNumber: "PO-2024-5679",
    supplier: "Industrial Parts Co",
    status: "pending",
    createdDate: "2024-12-11",
    items: [
      {
        id: "1",
        itemCode: "SKU-003",
        itemName: "Hydraulic Pumps",
        orderedQty: 25,
        receivedQty: 0,
        uom: "pcs",
      },
    ],
  },
  {
    id: "GRN-2024-003",
    poNumber: "PO-2024-5680",
    supplier: "Global Logistics",
    status: "approved",
    createdDate: "2024-12-09",
    items: [
      {
        id: "1",
        itemCode: "SKU-004",
        itemName: "Packaging Materials",
        orderedQty: 500,
        receivedQty: 500,
        uom: "kg",
      },
    ],
  },
];

function GRNStatusBadge({ status }: { status: GRN["status"] }) {
  const styles = {
    pending: "bg-amber-100 text-amber-800 border-amber-300",
    received: "bg-blue-100 text-blue-800 border-blue-300",
    approved: "bg-emerald-100 text-emerald-800 border-emerald-300",
    rejected: "bg-red-100 text-red-800 border-red-300",
  };

  const labels = {
    pending: "Pending Receipt",
    received: "Received - Awaiting Approval",
    approved: "Approved",
    rejected: "Rejected",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function GRNDetailModal({
  grn,
  isOpen,
  onClose,
}: {
  grn: GRN;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">GRN Details</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-sm text-muted-foreground mb-1">GRN Number</p>
              <p className="text-lg font-semibold text-foreground">{grn.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">PO Number</p>
              <p className="text-lg font-semibold text-foreground">
                {grn.poNumber}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Supplier</p>
              <p className="text-lg font-semibold text-foreground">
                {grn.supplier}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <GRNStatusBadge status={grn.status} />
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Line Items
            </h3>
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-3 text-sm font-semibold text-foreground">
                      Item Code
                    </th>
                    <th className="text-left p-3 text-sm font-semibold text-foreground">
                      Item Name
                    </th>
                    <th className="text-center p-3 text-sm font-semibold text-foreground">
                      Ordered
                    </th>
                    <th className="text-center p-3 text-sm font-semibold text-foreground">
                      Received
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {grn.items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3 text-sm text-foreground font-mono">
                        {item.itemCode}
                      </td>
                      <td className="p-3 text-sm text-foreground">
                        {item.itemName}
                      </td>
                      <td className="p-3 text-center text-sm text-foreground">
                        {item.orderedQty} {item.uom}
                      </td>
                      <td className="p-3 text-center text-sm">
                        <span
                          className={
                            item.receivedQty === item.orderedQty
                              ? "text-success font-semibold"
                              : "text-amber-600 font-semibold"
                          }
                        >
                          {item.receivedQty} {item.uom}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {grn.notes && (
            <div className="bg-secondary/30 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-2">Notes</p>
              <p className="text-foreground">{grn.notes}</p>
            </div>
          )}
        </div>

        {grn.status === "received" && (
          <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
            <Button
              variant="outline"
              className="border-border text-foreground hover:bg-secondary"
            >
              Reject
            </Button>
            <Button className="bg-success text-white hover:bg-success/90">
              Approve GRN
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

export default function Inbound() {
  const [grns, setGrns] = useState(mockGRNs);
  const [selectedGRN, setSelectedGRN] = useState<GRN | null>(null);
  const [tab, setTab] = useState<"all" | "pending" | "received" | "approved">(
    "all"
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();

  const makeDraftItem = (): DraftGrnItem => ({
    id: `draft-${Math.random().toString(36).slice(2, 9)}`,
    itemCode: "",
    itemName: "",
    orderedQty: "",
    receivedQty: "",
    uom: "",
  });

  const today = new Date().toISOString().split("T")[0];
  const [newGrnForm, setNewGrnForm] = useState<DraftGrnForm>({
    poNumber: "",
    supplier: "",
    createdDate: today,
    notes: "",
  });
  const [newItems, setNewItems] = useState<DraftGrnItem[]>([makeDraftItem()]);

  const resetCreateForm = () => {
    setNewGrnForm({ poNumber: "", supplier: "", createdDate: today, notes: "" });
    setNewItems([makeDraftItem()]);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    resetCreateForm();
  };

  const handleItemChange = (index: number, field: keyof DraftGrnItem, value: string) => {
    setNewItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const addItemRow = () => setNewItems((prev) => [...prev, makeDraftItem()]);

  const removeItemRow = (index: number) => {
    setNewItems((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== index)));
  };

  const handleCreateGrn = () => {
    const poNumber = newGrnForm.poNumber.trim();
    const supplier = newGrnForm.supplier.trim();

    if (!poNumber || !supplier) {
      toast({
        title: "Missing details",
        description: "PO number and supplier are required to create a GRN.",
        variant: "destructive",
      });
      return;
    }

    const preparedItems: GRNItem[] = newItems
      .map((item, index) => ({
        id: `item-${Date.now()}-${index}`,
        itemCode: item.itemCode.trim(),
        itemName: item.itemName.trim(),
        uom: item.uom.trim(),
        orderedQty: Number(item.orderedQty),
        receivedQty: Number(item.receivedQty || 0),
      }))
      .filter(
        (item) => item.itemCode && item.itemName && item.uom && item.orderedQty > 0
      )
      .map((item) => ({
        ...item,
        receivedQty: Math.min(item.receivedQty, item.orderedQty),
      }));

    if (preparedItems.length === 0) {
      toast({
        title: "Add at least one line item",
        description: "Provide item code, description, UOM, and quantities.",
        variant: "destructive",
      });
      return;
    }

    const sequence = grns.length + 1;
    const newId = `GRN-${new Date().getFullYear()}-${String(sequence).padStart(3, "0")}`;
    const createdDateIso = new Date(newGrnForm.createdDate || today).toISOString();

    const newGrn: GRN = {
      id: newId,
      poNumber: poNumber.toUpperCase(),
      supplier,
      status: "pending",
      createdDate: createdDateIso,
      items: preparedItems,
      ...(newGrnForm.notes.trim() ? { notes: newGrnForm.notes.trim() } : {}),
    };

    setGrns((prev) => [newGrn, ...prev]);
    toast({
      title: "GRN created",
      description: `${newGrn.id} logged for ${newGrn.supplier}.`,
    });
    closeCreateModal();
  };

  const filteredGRNs =
    tab === "all"
      ? grns
      : grns.filter((g) => {
          if (tab === "pending") return g.status === "pending";
          if (tab === "received")
            return g.status === "received" || g.status === "pending";
          if (tab === "approved") return g.status === "approved";
          return true;
        });

  const stats = {
    pending: grns.filter((g) => g.status === "pending").length,
    received: grns.filter((g) => g.status === "received").length,
    approved: grns.filter((g) => g.status === "approved").length,
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Inbound Operations
            </h1>
            <p className="text-lg text-muted-foreground">
              Manage GRNs, receive shipments, and coordinate quality checks
            </p>
          </div>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="h-4 w-4" />
            Create GRN
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Receipt</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.pending}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-amber-100">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Awaiting Approval
                </p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.received}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-blue-100">
                <AlertCircle className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved GRNs</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.approved}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-emerald-100">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border">
          {["all", "pending", "received", "approved"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as any)}
              className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 ${
                tab === t
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all"
                ? "All GRNs"
                : t === "pending"
                  ? "Pending"
                  : t === "received"
                    ? "Received"
                    : "Approved"}
            </button>
          ))}
        </div>

        {/* GRN Table */}
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    GRN Number
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    PO Number
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Supplier
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Items
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Status
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Date
                  </th>
                  <th className="text-right p-4 text-sm font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredGRNs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center">
                      <p className="text-muted-foreground">
                        No GRNs found for this filter
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredGRNs.map((grn) => (
                    <tr key={grn.id} className="hover:bg-secondary/50 transition-colors">
                      <td className="p-4 font-mono font-semibold text-primary">
                        {grn.id}
                      </td>
                      <td className="p-4 text-foreground">{grn.poNumber}</td>
                      <td className="p-4 text-foreground">{grn.supplier}</td>
                      <td className="p-4 text-foreground">
                        {grn.items.length} items
                      </td>
                      <td className="p-4">
                        <GRNStatusBadge status={grn.status} />
                      </td>
                      <td className="p-4 text-foreground text-sm">
                        {new Date(grn.createdDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedGRN(grn)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedGRN && (
        <GRNDetailModal
          grn={selectedGRN}
          isOpen={!!selectedGRN}
          onClose={() => setSelectedGRN(null)}
        />
      )}

      {showCreateModal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={closeCreateModal} />
          <div className="fixed inset-4 sm:inset-16 z-50 bg-card rounded-lg shadow-lg flex flex-col">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Generate GRN
                </p>
                <h2 className="text-2xl font-bold text-foreground">New Goods Receipt</h2>
              </div>
              <button
                onClick={closeCreateModal}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  PO Number
                  <input
                    type="text"
                    value={newGrnForm.poNumber}
                    onChange={(e) => setNewGrnForm((prev) => ({ ...prev, poNumber: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="PO-2024-9001"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Supplier
                  <input
                    type="text"
                    value={newGrnForm.supplier}
                    onChange={(e) => setNewGrnForm((prev) => ({ ...prev, supplier: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="e.g. Lagos Components Ltd"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Receipt Date
                  <input
                    type="date"
                    value={newGrnForm.createdDate}
                    onChange={(e) => setNewGrnForm((prev) => ({ ...prev, createdDate: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Notes (optional)
                  <textarea
                    value={newGrnForm.notes}
                    onChange={(e) => setNewGrnForm((prev) => ({ ...prev, notes: e.target.value }))}
                    className="min-h-[80px] rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="Inspection notes, seal numbers, etc."
                  />
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Line Items</p>
                    <p className="text-xs text-muted-foreground">
                      Add products and expected quantities to this GRN
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={addItemRow}>
                    <Plus className="h-4 w-4 mr-2" /> Add Item
                  </Button>
                </div>

                <div className="space-y-4">
                  {newItems.map((item, index) => (
                    <div key={item.id} className="rounded-lg border border-border p-4 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold text-muted-foreground">
                          Item {index + 1}
                        </p>
                        {newItems.length > 1 && (
                          <button
                            onClick={() => removeItemRow(index)}
                            className="text-xs text-destructive hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <label className="text-xs font-medium text-muted-foreground space-y-1">
                          Item Code
                          <input
                            type="text"
                            value={item.itemCode}
                            onChange={(e) => handleItemChange(index, "itemCode", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="SKU-0001"
                          />
                        </label>
                        <label className="text-xs font-medium text-muted-foreground space-y-1">
                          Item Name
                          <input
                            type="text"
                            value={item.itemName}
                            onChange={(e) => handleItemChange(index, "itemName", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="Describe the item"
                          />
                        </label>
                        <label className="text-xs font-medium text-muted-foreground space-y-1">
                          UOM
                          <input
                            type="text"
                            value={item.uom}
                            onChange={(e) => handleItemChange(index, "uom", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="pcs, kg, box"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className="text-xs font-medium text-muted-foreground space-y-1">
                          Ordered Qty
                          <input
                            type="number"
                            min={0}
                            value={item.orderedQty}
                            onChange={(e) => handleItemChange(index, "orderedQty", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="0"
                          />
                        </label>
                        <label className="text-xs font-medium text-muted-foreground space-y-1">
                          Received Qty
                          <input
                            type="number"
                            min={0}
                            value={item.receivedQty}
                            onChange={(e) => handleItemChange(index, "receivedQty", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="0"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border bg-secondary/20 flex justify-end gap-3">
              <Button variant="outline" onClick={closeCreateModal} className="border-border">
                Cancel
              </Button>
              <Button onClick={handleCreateGrn} className="bg-primary text-primary-foreground hover:bg-primary/90">
                Save GRN
              </Button>
            </div>
          </div>
        </>
      )}
    </MainLayout>
  );
}
