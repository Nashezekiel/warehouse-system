import { useMemo, useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  Package,
  Plus,
  X,
  Eye,
  Edit,
  Trash2,
  Barcode,
  DollarSign,
  Box,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  supplierId: string;
  unitCost: number;
  sellingPrice: number;
  uom: string;
  reorderLevel: number;
  status: "active" | "inactive" | "discontinued";
  createdDate: string;
}

const mockSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    name: "Global Tech Supplies",
    contact: "John Brown",
    phone: "+1-555-0201",
  },
  {
    id: "SUP-002",
    name: "Industrial Components Ltd",
    contact: "Sarah Lee",
    phone: "+1-555-0202",
  },
  {
    id: "SUP-003",
    name: "Packaging Solutions Inc",
    contact: "Mike Chen",
    phone: "+1-555-0203",
  },
];

const mockProducts: Product[] = [
  {
    id: "PRD-001",
    sku: "SKU-001",
    name: "Electrical Components - Type A",
    category: "Electronics",
    supplierId: "SUP-001",
    unitCost: 45.5,
    sellingPrice: 72.8,
    uom: "pcs",
    reorderLevel: 100,
    status: "active",
    createdDate: "2024-08-15",
  },
  {
    id: "PRD-002",
    sku: "SKU-002",
    name: "Electrical Components - Type B",
    category: "Electronics",
    supplierId: "SUP-001",
    unitCost: 52.0,
    sellingPrice: 83.2,
    uom: "pcs",
    reorderLevel: 80,
    status: "active",
    createdDate: "2024-08-16",
  },
  {
    id: "PRD-003",
    sku: "SKU-003",
    name: "Hydraulic Pumps",
    category: "Mechanical",
    supplierId: "SUP-002",
    unitCost: 450.0,
    sellingPrice: 720.0,
    uom: "pcs",
    reorderLevel: 20,
    status: "active",
    createdDate: "2024-08-17",
  },
  {
    id: "PRD-004",
    sku: "SKU-004",
    name: "Packaging Materials - Box",
    category: "Packaging",
    supplierId: "SUP-003",
    unitCost: 2.5,
    sellingPrice: 4.0,
    uom: "box",
    reorderLevel: 500,
    status: "active",
    createdDate: "2024-08-18",
  },
  {
    id: "PRD-005",
    sku: "SKU-005",
    name: "Steel Fasteners - M8",
    category: "Hardware",
    supplierId: "SUP-002",
    unitCost: 0.5,
    sellingPrice: 0.85,
    uom: "pcs",
    reorderLevel: 5000,
    status: "inactive",
    createdDate: "2024-08-19",
  },
];

function StatusBadge({ status }: { status: "active" | "inactive" | "discontinued" }) {
  const styles = {
    active: "bg-emerald-100 text-emerald-800 border-emerald-300",
    inactive: "bg-gray-100 text-gray-800 border-gray-300",
    discontinued: "bg-red-100 text-red-800 border-red-300",
  };

  const labels = {
    active: "Active",
    inactive: "Inactive",
    discontinued: "Discontinued",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function ProductDetailModal({
  product,
  isOpen,
  onClose,
}: {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const supplier = mockSuppliers.find((s) => s.id === product.supplierId);
  const margin = product.sellingPrice - product.unitCost;
  const marginPercent = ((margin / product.sellingPrice) * 100).toFixed(1);
  const formattedUnitCost = useMemo(() => formatCurrency(product.unitCost), [product.unitCost]);
  const formattedSellingPrice = useMemo(() => formatCurrency(product.sellingPrice), [product.sellingPrice]);
  const formattedMarginValue = useMemo(() => formatCurrency(margin), [margin]);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Product Details</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">SKU</p>
              <p className="text-lg font-mono font-bold text-primary">
                {product.sku}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <StatusBadge status={product.status} />
            </div>
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground mb-1">Product Name</p>
              <p className="text-lg font-semibold text-foreground">
                {product.name}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Category</p>
              <p className="text-foreground">{product.category}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Unit of Measure</p>
              <p className="text-foreground">{product.uom}</p>
            </div>
          </div>

          {/* Supplier Info */}
          {supplier && (
            <div className="rounded-lg bg-secondary/30 p-6">
              <p className="text-sm font-semibold text-foreground mb-4">
                Supplier Information
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Supplier Name
                  </p>
                  <p className="font-semibold text-foreground">
                    {supplier.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Contact Person
                  </p>
                  <p className="text-foreground">{supplier.contact}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground mb-1">
                    Contact Number
                  </p>
                  <p className="text-foreground">{supplier.phone}</p>
                </div>
              </div>
            </div>
          )}

          {/* Pricing & Margins */}
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-6">
            <p className="text-sm font-semibold text-foreground mb-4">
              Pricing & Profitability
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Unit Cost</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-foreground">
                    {formattedUnitCost}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2">Selling Price</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-primary">
                    {formattedSellingPrice}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2">Margin</p>
                <div>
                  <p className="text-2xl font-bold text-emerald-600">
                    {marginPercent}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formattedMarginValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stock Parameters */}
          <div className="rounded-lg bg-secondary/30 p-6">
            <p className="text-sm font-semibold text-foreground mb-4">
              Stock Management Parameters
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-card rounded-lg border border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Reorder Level</p>
                  <p className="font-semibold text-foreground">
                    {product.reorderLevel} {product.uom}
                  </p>
                </div>
                <Box className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Created Date */}
          <div className="p-4 bg-secondary/20 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground mb-1">Created Date</p>
            <p className="text-foreground">
              {new Date(product.createdDate).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit Product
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

function AddProductModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    category: "",
    supplier: "",
    unitCost: "",
    sellingPrice: "",
    uom: "pcs",
    reorderLevel: "",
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
          <h2 className="text-2xl font-bold text-foreground">Add New Product</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6 max-w-2xl">
            {/* Basic Info */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                Product Information
              </label>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      SKU
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., SKU-001"
                      value={formData.sku}
                      onChange={(e) =>
                        setFormData({ ...formData, sku: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Category
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Electronics"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Product Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Electrical Components"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Supplier & UOM */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                Supplier & Unit
              </label>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Supplier
                  </label>
                  <select
                    value={formData.supplier}
                    onChange={(e) =>
                      setFormData({ ...formData, supplier: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
                  >
                    <option value="">Select a supplier</option>
                    {mockSuppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Unit of Measure
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., pcs, kg, box"
                    value={formData.uom}
                    onChange={(e) =>
                      setFormData({ ...formData, uom: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                Pricing
              </label>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Unit Cost ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.unitCost}
                      onChange={(e) =>
                        setFormData({ ...formData, unitCost: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Selling Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.sellingPrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sellingPrice: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Stock Parameters */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                Stock Parameters
              </label>
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">
                  Reorder Level
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.reorderLevel}
                  onChange={(e) =>
                    setFormData({ ...formData, reorderLevel: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                />
              </div>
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
            Add Product
          </Button>
        </div>
      </div>
    </>
  );
}

export default function Products() {
  const [products] = useState(mockProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

  const filteredProducts =
    filter === "all"
      ? products
      : products.filter((p) => p.status === filter);

  const formattedProducts = useMemo(
    () =>
      filteredProducts.map((product) => ({
        ...product,
        unitCostFormatted: formatCurrency(product.unitCost),
        sellingPriceFormatted: formatCurrency(product.sellingPrice),
      })),
    [filteredProducts],
  );

  const stats = {
    total: products.length,
    active: products.filter((p) => p.status === "active").length,
    inactive: products.filter((p) => p.status === "inactive").length,
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Product Master Data
            </h1>
            <p className="text-lg text-muted-foreground">
              Manage products, SKUs, pricing, suppliers, and stock parameters
            </p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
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
                <p className="text-sm text-muted-foreground">Active SKUs</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.active}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-emerald-100">
                <Zap className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.inactive}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-gray-100">
                <Barcode className="h-6 w-6 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-border">
          {["all", "active", "inactive"].map((f) => (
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
                ? "All Products"
                : f === "active"
                  ? "Active"
                  : "Inactive"}
            </button>
          ))}
        </div>

        {/* Products Table */}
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
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Category
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Unit Cost
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Selling Price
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
                {formattedProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-secondary/50 transition-colors"
                  >
                    <td className="p-4 font-mono font-semibold text-primary">
                      {product.sku}
                    </td>
                    <td className="p-4 text-foreground">{product.name}</td>
                    <td className="p-4 text-foreground">{product.category}</td>
                    <td className="p-4 text-center text-foreground">
                      {product.unitCostFormatted}
                    </td>
                    <td className="p-4 text-center font-semibold text-primary">
                      {product.sellingPriceFormatted}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-red-600 hover:bg-red-100/20 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {showAddModal && (
        <AddProductModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </MainLayout>
  );
}
