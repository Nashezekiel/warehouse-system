import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  Warehouse,
  FileText,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Eye,
  Download,
  User,
  Phone,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ShipmentItem {
  id: string;
  sku: string;
  itemName: string;
  quantity: number;
  uom: string;
}

interface Shipment {
  id: string;
  pickOrder: string;
  customer: string;
  customerAddress: string;
  items: ShipmentItem[];
  status: "ready" | "assigned" | "dispatched" | "delivered";
  createdDate: string;
  truckId?: string;
  driverId?: string;
  dispatchDate?: string;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  licenseNo: string;
}

interface Truck {
  id: string;
  registrationNo: string;
  capacity: number;
  currentLoad: number;
  status: "available" | "assigned" | "in-transit";
}

const mockShipments: Shipment[] = [
  {
    id: "SHP-2024-001",
    pickOrder: "PK-2024-003",
    customer: "Global Tech",
    customerAddress: "123 Tech Ave, Silicon Valley, CA 94025",
    items: [
      {
        id: "1",
        sku: "SKU-001",
        itemName: "Electrical Components",
        quantity: 50,
        uom: "pcs",
      },
    ],
    status: "ready",
    createdDate: "2024-12-11",
  },
  {
    id: "SHP-2024-002",
    pickOrder: "PK-2024-002",
    customer: "ABC Manufacturing",
    customerAddress: "456 Factory Rd, Detroit, MI 48201",
    items: [
      {
        id: "1",
        sku: "SKU-004",
        itemName: "Packaging Materials",
        quantity: 100,
        uom: "kg",
      },
    ],
    status: "assigned",
    createdDate: "2024-12-10",
    truckId: "TRK-001",
    driverId: "DRV-001",
  },
  {
    id: "SHP-2024-003",
    pickOrder: "PK-2024-001",
    customer: "XYZ Solutions",
    customerAddress: "789 Business Blvd, New York, NY 10001",
    items: [
      {
        id: "1",
        sku: "SKU-003",
        itemName: "Hydraulic Pumps",
        quantity: 15,
        uom: "pcs",
      },
    ],
    status: "dispatched",
    createdDate: "2024-12-09",
    truckId: "TRK-002",
    driverId: "DRV-002",
    dispatchDate: "2024-12-11",
  },
];

const mockDrivers: Driver[] = [
  {
    id: "DRV-001",
    name: "John Smith",
    phone: "+1-555-0101",
    email: "john.smith@logistics.com",
    licenseNo: "DL123456",
  },
  {
    id: "DRV-002",
    name: "Jane Doe",
    phone: "+1-555-0102",
    email: "jane.doe@logistics.com",
    licenseNo: "DL123457",
  },
  {
    id: "DRV-003",
    name: "Mike Johnson",
    phone: "+1-555-0103",
    email: "mike.johnson@logistics.com",
    licenseNo: "DL123458",
  },
];

const mockTrucks: Truck[] = [
  {
    id: "TRK-001",
    registrationNo: "ABC-1234",
    capacity: 5000,
    currentLoad: 2500,
    status: "assigned",
  },
  {
    id: "TRK-002",
    registrationNo: "XYZ-5678",
    capacity: 5000,
    currentLoad: 4500,
    status: "in-transit",
  },
  {
    id: "TRK-003",
    registrationNo: "DEF-9012",
    capacity: 5000,
    currentLoad: 0,
    status: "available",
  },
];

function ShipmentStatusBadge({ status }: { status: Shipment["status"] }) {
  const styles = {
    ready: "bg-blue-100 text-blue-800 border-blue-300",
    assigned: "bg-amber-100 text-amber-800 border-amber-300",
    dispatched: "bg-purple-100 text-purple-800 border-purple-300",
    delivered: "bg-emerald-100 text-emerald-800 border-emerald-300",
  };

  const labels = {
    ready: "Ready to Dispatch",
    assigned: "Assigned",
    dispatched: "In Transit",
    delivered: "Delivered",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function TruckAssignmentModal({
  shipment,
  isOpen,
  onClose,
}: {
  shipment: Shipment;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedTruck, setSelectedTruck] = useState("");

  const availableTrucks = mockTrucks.filter((t) => t.status === "available");
  const availableDrivers = mockDrivers;

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Assign Truck & Driver
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-8">
            {/* Shipment Info */}
            <div className="rounded-lg bg-secondary/30 p-4">
              <p className="text-sm font-semibold text-foreground mb-3">
                Shipment Details
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Shipment ID</p>
                  <p className="font-semibold text-foreground">{shipment.id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Customer</p>
                  <p className="font-semibold text-foreground">
                    {shipment.customer}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Destination</p>
                  <p className="text-sm text-foreground">
                    {shipment.customerAddress}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Items Count</p>
                  <p className="font-semibold text-foreground">
                    {shipment.items.length}
                  </p>
                </div>
              </div>
            </div>

            {/* Driver Selection */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                <User className="inline h-4 w-4 mr-2" />
                Select Driver
              </label>
              <div className="space-y-2">
                {availableDrivers.map((driver) => (
                  <label
                    key={driver.id}
                    className="flex items-center p-4 rounded-lg border-2 border-border hover:border-primary cursor-pointer transition-all"
                  >
                    <input
                      type="radio"
                      name="driver"
                      value={driver.id}
                      checked={selectedDriver === driver.id}
                      onChange={(e) => setSelectedDriver(e.target.value)}
                      className="w-4 h-4"
                    />
                    <div className="ml-4 flex-1">
                      <p className="font-semibold text-foreground">
                        {driver.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        License: {driver.licenseNo}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {driver.phone}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Truck Selection */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                <Truck className="inline h-4 w-4 mr-2" />
                Select Truck
              </label>
              {availableTrucks.length === 0 ? (
                <p className="text-sm text-muted-foreground p-4 bg-secondary/30 rounded-lg">
                  No available trucks. All trucks are currently in use.
                </p>
              ) : (
                <div className="space-y-2">
                  {availableTrucks.map((truck) => (
                    <label
                      key={truck.id}
                      className="flex items-center p-4 rounded-lg border-2 border-border hover:border-primary cursor-pointer transition-all"
                    >
                      <input
                        type="radio"
                        name="truck"
                        value={truck.id}
                        checked={selectedTruck === truck.id}
                        onChange={(e) => setSelectedTruck(e.target.value)}
                        className="w-4 h-4"
                      />
                      <div className="ml-4 flex-1">
                        <p className="font-semibold text-foreground">
                          {truck.registrationNo}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Capacity: {truck.capacity} kg | Current Load:{" "}
                          {truck.currentLoad} kg
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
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
          <Button
            disabled={!selectedDriver || !selectedTruck}
            className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            Assign & Confirm
          </Button>
        </div>
      </div>
    </>
  );
}

function ShipmentDetailModal({
  shipment,
  isOpen,
  onClose,
}: {
  shipment: Shipment;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const assignedDriver = mockDrivers.find((d) => d.id === shipment.driverId);
  const assignedTruck = mockTrucks.find((t) => t.id === shipment.truckId);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Shipment Details
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Main Details */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Shipment ID</p>
              <p className="text-lg font-semibold text-primary">{shipment.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <ShipmentStatusBadge status={shipment.status} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Pick Order
              </p>
              <p className="text-foreground">{shipment.pickOrder}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Created Date</p>
              <p className="text-foreground">
                {new Date(shipment.createdDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Customer Info */}
          <div className="rounded-lg bg-secondary/30 p-6">
            <p className="text-sm font-semibold text-foreground mb-4">
              Customer Information
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Customer Name
                </p>
                <p className="font-semibold text-foreground">
                  {shipment.customer}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Address</p>
                <p className="text-sm text-foreground flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  {shipment.customerAddress}
                </p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <p className="text-sm font-semibold text-foreground mb-4">Items</p>
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-3 text-sm font-semibold text-foreground">
                      SKU
                    </th>
                    <th className="text-left p-3 text-sm font-semibold text-foreground">
                      Item Name
                    </th>
                    <th className="text-center p-3 text-sm font-semibold text-foreground">
                      Quantity
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {shipment.items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3 text-sm font-mono text-foreground">
                        {item.sku}
                      </td>
                      <td className="p-3 text-sm text-foreground">
                        {item.itemName}
                      </td>
                      <td className="p-3 text-center text-sm text-foreground">
                        {item.quantity} {item.uom}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Assignment */}
          {(assignedDriver || assignedTruck) && (
            <div className="rounded-lg bg-primary/5 border border-primary/20 p-6">
              <p className="text-sm font-semibold text-foreground mb-4">
                Assignment Information
              </p>
              <div className="space-y-4">
                {assignedDriver && (
                  <div className="flex items-center justify-between p-3 bg-card rounded-lg border border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">Driver</p>
                      <p className="font-semibold text-foreground">
                        {assignedDriver.name}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {assignedDriver.phone}
                    </p>
                  </div>
                )}
                {assignedTruck && (
                  <div className="flex items-center justify-between p-3 bg-card rounded-lg border border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">Truck</p>
                      <p className="font-semibold text-foreground">
                        {assignedTruck.registrationNo}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Capacity: {assignedTruck.capacity} kg
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary gap-2"
          >
            <Download className="h-4 w-4" />
            Download Packing List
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

export default function Dispatch() {
  const [shipments] = useState(mockShipments);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(
    null
  );
  const [assignmentShipment, setAssignmentShipment] = useState<Shipment | null>(
    null
  );
  const [filter, setFilter] = useState<"all" | "ready" | "assigned" | "dispatched">(
    "all"
  );

  const filteredShipments =
    filter === "all"
      ? shipments
      : shipments.filter((s) => s.status === filter);

  const stats = {
    ready: shipments.filter((s) => s.status === "ready").length,
    assigned: shipments.filter((s) => s.status === "assigned").length,
    dispatched: shipments.filter((s) => s.status === "dispatched").length,
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Dispatch & Shipping
            </h1>
            <p className="text-lg text-muted-foreground">
              Prepare shipments, assign trucks and drivers, generate packing lists
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ready to Dispatch</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.ready}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-blue-100">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Assigned</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.assigned}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-amber-100">
                <Truck className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Transit</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.dispatched}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-purple-100">
                <AlertCircle className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-border">
          {["all", "ready", "assigned", "dispatched"].map((f) => (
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
                ? "All Shipments"
                : f === "ready"
                  ? "Ready"
                  : f === "assigned"
                    ? "Assigned"
                    : "In Transit"}
            </button>
          ))}
        </div>

        {/* Shipments Table */}
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Shipment ID
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Customer
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Items
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Truck
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Driver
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
                {filteredShipments.map((shipment) => {
                  const truck = mockTrucks.find((t) => t.id === shipment.truckId);
                  const driver = mockDrivers.find(
                    (d) => d.id === shipment.driverId
                  );

                  return (
                    <tr
                      key={shipment.id}
                      className="hover:bg-secondary/50 transition-colors"
                    >
                      <td className="p-4 font-mono font-semibold text-primary">
                        {shipment.id}
                      </td>
                      <td className="p-4 text-foreground">
                        {shipment.customer}
                      </td>
                      <td className="p-4 text-center text-foreground">
                        {shipment.items.length}
                      </td>
                      <td className="p-4 text-foreground">
                        {truck ? truck.registrationNo : "-"}
                      </td>
                      <td className="p-4 text-foreground">
                        {driver ? driver.name : "-"}
                      </td>
                      <td className="p-4">
                        <ShipmentStatusBadge status={shipment.status} />
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setSelectedShipment(shipment)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {shipment.status === "ready" && (
                            <button
                              onClick={() => setAssignmentShipment(shipment)}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Truck className="h-4 w-4" />
                              Assign
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedShipment && (
        <ShipmentDetailModal
          shipment={selectedShipment}
          isOpen={!!selectedShipment}
          onClose={() => setSelectedShipment(null)}
        />
      )}

      {assignmentShipment && (
        <TruckAssignmentModal
          shipment={assignmentShipment}
          isOpen={!!assignmentShipment}
          onClose={() => setAssignmentShipment(null)}
        />
      )}
    </MainLayout>
  );
}
