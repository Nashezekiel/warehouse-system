import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  Warehouse,
  Plus,
  X,
  Eye,
  Edit,
  AlertCircle,
  BarChart3,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Bin {
  id: string;
  binCode: string;
  capacity: number;
  currentLoad: number;
  status: "available" | "full" | "reserved" | "damaged";
}

interface Rack {
  id: string;
  rackCode: string;
  level: number;
  bins: Bin[];
  totalCapacity: number;
}

interface Zone {
  id: string;
  zoneCode: string;
  zoneName: string;
  racks: Rack[];
  description: string;
  type: "general" | "chilled" | "hazmat" | "quarantine";
  status: "active" | "inactive" | "maintenance";
  createdDate: string;
}

const mockZones: Zone[] = [
  {
    id: "ZN-001",
    zoneCode: "Z001",
    zoneName: "General Storage Zone A",
    type: "general",
    status: "active",
    description: "Main storage for general merchandise",
    createdDate: "2024-06-01",
    racks: [
      {
        id: "RCK-001",
        rackCode: "R-A-01",
        level: 3,
        totalCapacity: 1500,
        bins: [
          {
            id: "BIN-001",
            binCode: "A-01-001",
            capacity: 500,
            currentLoad: 450,
            status: "full",
          },
          {
            id: "BIN-002",
            binCode: "A-01-002",
            capacity: 500,
            currentLoad: 300,
            status: "available",
          },
          {
            id: "BIN-003",
            binCode: "A-01-003",
            capacity: 500,
            currentLoad: 0,
            status: "available",
          },
        ],
      },
      {
        id: "RCK-002",
        rackCode: "R-A-02",
        level: 3,
        totalCapacity: 1500,
        bins: [
          {
            id: "BIN-004",
            binCode: "A-02-001",
            capacity: 500,
            currentLoad: 500,
            status: "full",
          },
          {
            id: "BIN-005",
            binCode: "A-02-002",
            capacity: 500,
            currentLoad: 200,
            status: "available",
          },
          {
            id: "BIN-006",
            binCode: "A-02-003",
            capacity: 500,
            currentLoad: 50,
            status: "available",
          },
        ],
      },
    ],
  },
  {
    id: "ZN-002",
    zoneCode: "Z002",
    zoneName: "Chilled Storage Zone",
    type: "chilled",
    status: "active",
    description: "Temperature controlled storage for perishables",
    createdDate: "2024-06-15",
    racks: [
      {
        id: "RCK-003",
        rackCode: "R-C-01",
        level: 2,
        totalCapacity: 1000,
        bins: [
          {
            id: "BIN-007",
            binCode: "C-01-001",
            capacity: 500,
            currentLoad: 480,
            status: "full",
          },
          {
            id: "BIN-008",
            binCode: "C-01-002",
            capacity: 500,
            currentLoad: 100,
            status: "available",
          },
        ],
      },
    ],
  },
  {
    id: "ZN-003",
    zoneCode: "Z003",
    zoneName: "Hazmat Storage Zone",
    type: "hazmat",
    status: "active",
    description: "Hazardous materials storage with safety protocols",
    createdDate: "2024-07-01",
    racks: [
      {
        id: "RCK-004",
        rackCode: "R-H-01",
        level: 1,
        totalCapacity: 800,
        bins: [
          {
            id: "BIN-009",
            binCode: "H-01-001",
            capacity: 400,
            currentLoad: 350,
            status: "available",
          },
          {
            id: "BIN-010",
            binCode: "H-01-002",
            capacity: 400,
            currentLoad: 0,
            status: "reserved",
          },
        ],
      },
    ],
  },
];

function TypeBadge({ type }: { type: Zone["type"] }) {
  const styles = {
    general: "bg-blue-100 text-blue-800 border-blue-300",
    chilled: "bg-cyan-100 text-cyan-800 border-cyan-300",
    hazmat: "bg-red-100 text-red-800 border-red-300",
    quarantine: "bg-amber-100 text-amber-800 border-amber-300",
  };

  const labels = {
    general: "General",
    chilled: "Chilled",
    hazmat: "Hazmat",
    quarantine: "Quarantine",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[type]}`}
    >
      {labels[type]}
    </span>
  );
}

function StatusBadge({ status }: { status: Zone["status"] }) {
  const styles = {
    active: "bg-emerald-100 text-emerald-800 border-emerald-300",
    inactive: "bg-gray-100 text-gray-800 border-gray-300",
    maintenance: "bg-orange-100 text-orange-800 border-orange-300",
  };

  const labels = {
    active: "Active",
    inactive: "Inactive",
    maintenance: "Maintenance",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function ZoneDetailModal({
  zone,
  isOpen,
  onClose,
}: {
  zone: Zone;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const totalBins = zone.racks.reduce((acc, rack) => acc + rack.bins.length, 0);
  const fullBins = zone.racks.reduce(
    (acc, rack) =>
      acc +
      rack.bins.filter((b) => b.status === "full").length,
    0
  );
  const totalCapacity = zone.racks.reduce(
    (acc, rack) => acc + rack.totalCapacity,
    0
  );
  const totalLoad = zone.racks.reduce(
    (acc, rack) =>
      acc +
      rack.bins.reduce((binAcc, bin) => binAcc + bin.currentLoad, 0),
    0
  );
  const utilizationPercent = ((totalLoad / totalCapacity) * 100).toFixed(1);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Zone Details</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Zone Info */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Zone Code</p>
              <p className="text-lg font-mono font-bold text-primary">
                {zone.zoneCode}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Zone Type</p>
              <TypeBadge type={zone.type} />
            </div>
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground mb-1">Zone Name</p>
              <p className="text-lg font-semibold text-foreground">
                {zone.zoneName}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground mb-1">Description</p>
              <p className="text-foreground">{zone.description}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <StatusBadge status={zone.status} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Created Date</p>
              <p className="text-foreground">
                {new Date(zone.createdDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Capacity Overview */}
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-6">
            <p className="text-sm font-semibold text-foreground mb-6">
              Capacity Overview
            </p>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-xs text-muted-foreground mb-2">Total Bins</p>
                <p className="text-2xl font-bold text-foreground">{totalBins}</p>
              </div>
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-xs text-muted-foreground mb-2">Full Bins</p>
                <p className="text-2xl font-bold text-primary">{fullBins}</p>
              </div>
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-xs text-muted-foreground mb-2">
                  Total Capacity
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {totalCapacity}
                </p>
              </div>
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-xs text-muted-foreground mb-2">
                  Utilization
                </p>
                <p className="text-2xl font-bold text-emerald-600">
                  {utilizationPercent}%
                </p>
              </div>
            </div>
          </div>

          {/* Racks */}
          <div>
            <p className="text-sm font-semibold text-foreground mb-4">Racks</p>
            <div className="space-y-3">
              {zone.racks.map((rack) => {
                const rackLoad = rack.bins.reduce(
                  (acc, bin) => acc + bin.currentLoad,
                  0
                );
                const rackUtilization = (
                  (rackLoad / rack.totalCapacity) *
                  100
                ).toFixed(1);

                return (
                  <div
                    key={rack.id}
                    className="rounded-lg border border-border p-4 bg-secondary/30"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-foreground">
                          {rack.rackCode}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {rack.level} Level(s)
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-primary">
                        {rackUtilization}% Full
                      </span>
                    </div>
                    <div className="space-y-2">
                      {rack.bins.map((bin) => (
                        <div
                          key={bin.id}
                          className="flex items-center justify-between p-3 bg-card rounded-lg border border-border text-sm"
                        >
                          <div>
                            <p className="font-mono font-semibold text-foreground">
                              {bin.binCode}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Load: {bin.currentLoad} / {bin.capacity}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div
                              className={`px-2 py-1 rounded text-xs font-semibold ${
                                bin.status === "available"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : bin.status === "full"
                                    ? "bg-blue-100 text-blue-800"
                                    : bin.status === "reserved"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-red-100 text-red-800"
                              }`}
                            >
                              {bin.status}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit Zone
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

function AddLocationModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    zoneCode: "",
    zoneName: "",
    type: "general",
    description: "",
    racks: "1",
    levels: "3",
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
          <h2 className="text-2xl font-bold text-foreground">Add New Zone</h2>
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
              <label className="block text-sm font-semibold text-foreground mb-3">
                Zone Information
              </label>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Zone Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Z001"
                      value={formData.zoneCode}
                      onChange={(e) =>
                        setFormData({ ...formData, zoneCode: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
                    >
                      <option value="general">General</option>
                      <option value="chilled">Chilled</option>
                      <option value="hazmat">Hazmat</option>
                      <option value="quarantine">Quarantine</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Zone Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., General Storage Zone A"
                    value={formData.zoneName}
                    onChange={(e) =>
                      setFormData({ ...formData, zoneName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Description
                  </label>
                  <textarea
                    placeholder="Zone description..."
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground placeholder-muted-foreground"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                Rack Configuration
              </label>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Number of Racks
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.racks}
                      onChange={(e) =>
                        setFormData({ ...formData, racks: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-2 block">
                      Levels per Rack
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.levels}
                      onChange={(e) =>
                        setFormData({ ...formData, levels: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/50 text-foreground"
                    />
                  </div>
                </div>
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
            Create Zone
          </Button>
        </div>
      </div>
    </>
  );
}

export default function Locations() {
  const [zones] = useState(mockZones);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "general" | "chilled" | "hazmat">(
    "all"
  );

  const filteredZones =
    filter === "all"
      ? zones
      : zones.filter((z) => z.type === filter);

  const stats = {
    total: zones.length,
    active: zones.filter((z) => z.status === "active").length,
    totalBins: zones.reduce(
      (acc, z) =>
        acc +
        z.racks.reduce((rAcc, r) => rAcc + r.bins.length, 0),
      0
    ),
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Warehouse Locations
            </h1>
            <p className="text-lg text-muted-foreground">
              Manage zones, racks, bins, and warehouse capacity
            </p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Zone
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Zones</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-blue-100">
                <Warehouse className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Zones</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.active}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-emerald-100">
                <MapPin className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bins</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.totalBins}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-amber-100">
                <BarChart3 className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-border">
          {["all", "general", "chilled", "hazmat"].map((f) => (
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
                ? "All Zones"
                : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Zones Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredZones.map((zone) => {
            const totalBins = zone.racks.reduce(
              (acc, rack) => acc + rack.bins.length,
              0
            );
            const fullBins = zone.racks.reduce(
              (acc, rack) =>
                acc +
                rack.bins.filter((b) => b.status === "full").length,
              0
            );
            const totalCapacity = zone.racks.reduce(
              (acc, rack) => acc + rack.totalCapacity,
              0
            );
            const totalLoad = zone.racks.reduce(
              (acc, rack) =>
                acc +
                rack.bins.reduce((binAcc, bin) => binAcc + bin.currentLoad, 0),
              0
            );
            const utilizationPercent = (
              (totalLoad / totalCapacity) *
              100
            ).toFixed(0);

            return (
              <div
                key={zone.id}
                className="rounded-lg border border-border bg-card p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-mono font-bold text-primary text-lg">
                      {zone.zoneCode}
                    </p>
                    <p className="font-semibold text-foreground mt-1">
                      {zone.zoneName}
                    </p>
                  </div>
                  <TypeBadge type={zone.type} />
                </div>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {zone.description}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Bins</p>
                    <p className="text-lg font-bold text-foreground">
                      {fullBins}/{totalBins}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Utilization</p>
                    <p className="text-lg font-bold text-primary">
                      {utilizationPercent}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Racks</p>
                    <p className="text-lg font-bold text-foreground">
                      {zone.racks.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <StatusBadge status={zone.status} />
                  </div>
                </div>

                <button
                  onClick={() => setSelectedZone(zone)}
                  className="w-full mt-4 px-4 py-2 rounded-lg font-medium text-sm text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  View Details
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {selectedZone && (
        <ZoneDetailModal
          zone={selectedZone}
          isOpen={!!selectedZone}
          onClose={() => setSelectedZone(null)}
        />
      )}

      {showAddModal && (
        <AddLocationModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </MainLayout>
  );
}
