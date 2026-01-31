import { useCallback, useEffect, useRef, useState } from "react";
import MainLayout from "@/components/MainLayout";
import {
  ShoppingCart,
  Plus,
  Barcode,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Eye,
  Maximize2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

interface PickLineItem {
  id: string;
  sku: string;
  itemName: string;
  orderedQty: number;
  pickedQty: number;
  location: string;
  uom: string;
}

interface DraftPickItem {
  id: string;
  sku: string;
  itemName: string;
  orderedQty: string;
  location: string;
  uom: string;
}

interface DraftPickForm {
  customerOrder: string;
  customerName: string;
  priority: PickOrder["priority"];
  createdDate: string;
  notes: string;
}

interface PickOrder {
  id: string;
  customerOrder: string;
  customerName: string;
  status: "created" | "in-progress" | "completed";
  items: PickLineItem[];
  createdDate: string;
  priority: "normal" | "high" | "urgent";
}

const mockPickOrders: PickOrder[] = [
  {
    id: "PK-2024-001",
    customerOrder: "CO-5001",
    customerName: "ABC Manufacturing",
    status: "created",
    priority: "high",
    items: [
      {
        id: "1",
        sku: "SKU-001",
        itemName: "Electrical Components",
        orderedQty: 50,
        pickedQty: 0,
        location: "A-2-15",
        uom: "pcs",
      },
      {
        id: "2",
        sku: "SKU-002",
        itemName: "Control Units",
        orderedQty: 25,
        pickedQty: 0,
        location: "B-3-08",
        uom: "pcs",
      },
    ],
    createdDate: "2024-12-11",
  },
  {
    id: "PK-2024-002",
    customerOrder: "CO-5002",
    customerName: "XYZ Solutions",
    status: "in-progress",
    priority: "normal",
    items: [
      {
        id: "1",
        sku: "SKU-004",
        itemName: "Packaging Materials",
        orderedQty: 100,
        pickedQty: 75,
        location: "C-1-12",
        uom: "kg",
      },
    ],
    createdDate: "2024-12-10",
  },
  {
    id: "PK-2024-003",
    customerOrder: "CO-5003",
    customerName: "Global Tech",
    status: "completed",
    priority: "normal",
    items: [
      {
        id: "1",
        sku: "SKU-003",
        itemName: "Hydraulic Pumps",
        orderedQty: 15,
        pickedQty: 15,
        location: "D-2-20",
        uom: "pcs",
      },
    ],
    createdDate: "2024-12-09",
  },
];

function PriorityBadge({ priority }: { priority: PickOrder["priority"] }) {
  const styles = {
    normal: "bg-blue-100 text-blue-800 border-blue-300",
    high: "bg-amber-100 text-amber-800 border-amber-300",
    urgent: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${styles[priority]}`}
    >
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
}

function PickStatusBadge({ status }: { status: PickOrder["status"] }) {
  const styles = {
    created: "bg-blue-100 text-blue-800 border-blue-300",
    "in-progress": "bg-amber-100 text-amber-800 border-amber-300",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-300",
  };

  const labels = {
    created: "Ready to Pick",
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

function PickExecutionModal({
  order,
  isOpen,
  onClose,
}: {
  order: PickOrder;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [scanInput, setScanInput] = useState("");
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [pickedQtys, setPickedQtys] = useState<{ [key: string]: number }>(
    order.items.reduce(
      (acc, item) => {
        acc[item.id] = item.pickedQty;
        return acc;
      },
      {} as { [key: string]: number }
    )
  );
  const [scanStatus, setScanStatus] = useState<
    { type: "success" | "error"; message: string } | null
  >(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const barcodeDetectorRef = useRef<any>(null);
  const detectionFrameRef = useRef<number | null>(null);
  const lastDetectedRef = useRef<string | null>(null);
  const cameraActiveRef = useRef(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scannerSupported, setScannerSupported] = useState(
    () => typeof window !== "undefined" && "BarcodeDetector" in window
  );

  const currentLine = order.items[currentLineIndex];

  useEffect(() => {
    setScannerSupported(typeof window !== "undefined" && "BarcodeDetector" in window);
  }, []);

  const stopScanner = useCallback(() => {
    cameraActiveRef.current = false;
    setCameraActive(false);
    if (detectionFrameRef.current) {
      cancelAnimationFrame(detectionFrameRef.current);
      detectionFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    barcodeDetectorRef.current = null;
    lastDetectedRef.current = null;
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
    }
    return () => {
      stopScanner();
    };
  }, [isOpen, stopScanner]);

  const handleScan = useCallback(
    (scannedSKU: string) => {
      const normalized = scannedSKU.trim();
      if (!normalized) return false;
      const itemIndex = order.items.findIndex(
        (item) => item.sku.toLowerCase() === normalized.toLowerCase()
      );
      if (itemIndex !== -1) {
        setCurrentLineIndex(itemIndex);
        setScanInput("");
        setScanStatus({
          type: "success",
          message: `Matched ${order.items[itemIndex].sku}`,
        });
        return true;
      }
      setScanStatus({
        type: "error",
        message: `SKU ${normalized} is not part of this pick list.`,
      });
      return false;
    },
    [order.items]
  );

  const startScanner = useCallback(async () => {
    if (cameraActiveRef.current) return;
    setCameraError(null);
    if (!scannerSupported) {
      setCameraError("Barcode Detector API is not supported in this browser.");
      return;
    }
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof window === "undefined"
    ) {
      setCameraError("Camera access is not available in this environment.");
      return;
    }

    try {
      const BarcodeDetectorCtor = (window as any).BarcodeDetector;
      barcodeDetectorRef.current = new BarcodeDetectorCtor({
        formats: [
          "code_128",
          "code_39",
          "code_93",
          "ean_13",
          "ean_8",
          "upc_a",
          "qr_code",
        ],
      });

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
        },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      cameraActiveRef.current = true;
      setCameraActive(true);

      const detect = async () => {
        if (!cameraActiveRef.current) return;
        if (!barcodeDetectorRef.current || !videoRef.current) return;
        try {
          const barcodes = await barcodeDetectorRef.current.detect(
            videoRef.current
          );
          if (barcodes.length) {
            const value = barcodes[0].rawValue?.trim();
            if (value && lastDetectedRef.current !== value) {
              lastDetectedRef.current = value;
              const matched = handleScan(value);
              if (matched) {
                stopScanner();
                return;
              }
            }
          }
        } catch (error) {
          console.warn("Barcode detection failed", error);
          setCameraError("Unable to read barcode from camera feed.");
          stopScanner();
          return;
        }
        detectionFrameRef.current = requestAnimationFrame(detect);
      };

      detectionFrameRef.current = requestAnimationFrame(detect);
    } catch (error) {
      console.error("Camera initialization failed", error);
      setCameraError(
        error instanceof Error
          ? error.message
          : "Unable to access camera stream."
      );
      stopScanner();
    }
  }, [handleScan, scannerSupported, stopScanner]);

  const toggleScanner = () => {
    if (cameraActiveRef.current) {
      stopScanner();
    } else {
      startScanner();
    }
  };

  const incrementQty = (itemId: string) => {
    const item = order.items.find((i) => i.id === itemId);
    if (item && pickedQtys[itemId] < item.orderedQty) {
      setPickedQtys((prev) => ({
        ...prev,
        [itemId]: prev[itemId] + 1,
      }));
    }
  };

  const decrementQty = (itemId: string) => {
    if (pickedQtys[itemId] > 0) {
      setPickedQtys((prev) => ({
        ...prev,
        [itemId]: prev[itemId] - 1,
      }));
    }
  };

  if (!isOpen) return null;

  const allPicked = order.items.every(
    (item) => pickedQtys[item.id] === item.orderedQty
  );

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 bg-card flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Pick Execution - Handheld Mode
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {order.id} - {order.customerName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Scanner Input */}
        <div className="p-6 border-b border-border bg-secondary/30">
          <label className="block text-sm font-semibold text-foreground mb-3">
            <Barcode className="inline h-4 w-4 mr-2" />
            Scan SKU or Item Code
          </label>
          <input
            type="text"
            value={scanInput}
            onChange={(e) => {
              setScanInput(e.target.value);
              if (scanStatus) {
                setScanStatus(null);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && scanInput.trim()) {
                handleScan(scanInput);
              }
            }}
            placeholder="Point scanner to item barcode..."
            className="w-full px-4 py-3 text-xl rounded-lg border-2 border-primary bg-background text-foreground placeholder:text-muted-foreground focus:outline-none"
            autoFocus
          />
          {scanStatus && (
            <p
              className={`mt-2 text-xs ${
                scanStatus.type === "success"
                  ? "text-success"
                  : "text-destructive"
              }`}
            >
              {scanStatus.message}
            </p>
          )}
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleScanner}
                disabled={!scannerSupported}
                className="border-border"
              >
                {cameraActive ? "Stop Camera" : "Enable Camera Scan"}
              </Button>
              {!scannerSupported && (
                <span className="text-xs text-muted-foreground">
                  Browser lacks native barcode detection. Use manual entry.
                </span>
              )}
            </div>
            {cameraError && (
              <p className="text-xs text-destructive">{cameraError}</p>
            )}
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-black/40">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  className="h-full w-full object-cover"
                  autoPlay
                  muted
                  playsInline
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                  Camera preview will appear here when enabled.
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Scan items in any order. System will track picked quantities.
          </p>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Progress */}
            <div className="bg-secondary/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-foreground">
                  Pick Progress
                </p>
                <p className="text-sm font-semibold text-primary">
                  {order.items.reduce((sum, item) => sum + pickedQtys[item.id], 0)} /{" "}
                  {order.items.reduce((sum, item) => sum + item.orderedQty, 0)}{" "}
                  items
                </p>
              </div>
              <div className="w-full bg-border rounded-full h-3 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all"
                  style={{
                    width: `${
                      (order.items.reduce(
                        (sum, item) => sum + pickedQtys[item.id],
                        0
                      ) /
                        order.items.reduce(
                          (sum, item) => sum + item.orderedQty,
                          0
                        )) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Pick Items - Large Buttons for Handheld */}
            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">
                Items to Pick
              </p>
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-lg border-2 p-4 transition-all ${
                    currentLineIndex === order.items.indexOf(item)
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-border"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="font-mono text-lg font-semibold text-primary">
                        {item.sku}
                      </p>
                      <p className="text-lg font-semibold text-foreground mt-1">
                        {item.itemName}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Location: {item.location}
                      </p>
                    </div>
                    {pickedQtys[item.id] === item.orderedQty && (
                      <CheckCircle2 className="h-8 w-8 text-success flex-shrink-0 ml-4" />
                    )}
                  </div>

                  {/* Quantity Control - Large for Handheld */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <button
                        onClick={() => decrementQty(item.id)}
                        className="h-12 w-12 rounded-lg border-2 border-border hover:border-primary bg-card hover:bg-primary/10 font-bold text-lg transition-all"
                      >
                        −
                      </button>
                      <div className="flex-1 text-center">
                        <p className="text-3xl font-bold text-foreground">
                          {pickedQtys[item.id]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          of {item.orderedQty} {item.uom}
                        </p>
                      </div>
                      <button
                        onClick={() => incrementQty(item.id)}
                        disabled={pickedQtys[item.id] >= item.orderedQty}
                        className="h-12 w-12 rounded-lg border-2 border-border hover:border-primary bg-card hover:bg-primary/10 font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex gap-3 bg-secondary/20">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 h-12 border-border text-foreground hover:bg-secondary"
          >
            Cancel
          </Button>
          <Button
            disabled={!allPicked}
            className="flex-1 h-12 bg-success text-white hover:bg-success/90 disabled:opacity-50"
          >
            <CheckCircle2 className="h-5 w-5 mr-2" />
            Confirm Pick & Close
          </Button>
        </div>
      </div>
    </>
  );
}

function PickOrderDetailModal({
  order,
  isOpen,
  onClose,
}: {
  order: PickOrder;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const totalOrdered = order.items.reduce((sum, item) => sum + item.orderedQty, 0);
  const totalPicked = order.items.reduce((sum, item) => sum + item.pickedQty, 0);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-4 sm:inset-20 z-50 bg-card rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Pick Order Details
          </h2>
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
              <p className="text-sm text-muted-foreground mb-1">Pick Order</p>
              <p className="text-lg font-semibold text-foreground">{order.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Customer Order
              </p>
              <p className="text-lg font-semibold text-foreground">
                {order.customerOrder}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Customer Name
              </p>
              <p className="text-foreground">{order.customerName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Priority</p>
              <PriorityBadge priority={order.priority} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <PickStatusBadge status={order.status} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Created Date</p>
              <p className="text-foreground">
                {new Date(order.createdDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Line Items ({totalPicked} / {totalOrdered} picked)
            </h3>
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
                      To Pick
                    </th>
                    <th className="text-center p-3 text-sm font-semibold text-foreground">
                      Picked
                    </th>
                    <th className="text-left p-3 text-sm font-semibold text-foreground">
                      Location
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3 text-sm text-foreground font-mono">
                        {item.sku}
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
                            item.pickedQty === item.orderedQty
                              ? "text-success font-semibold"
                              : "text-amber-600 font-semibold"
                          }
                        >
                          {item.pickedQty} {item.uom}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-foreground font-mono">
                        {item.location}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border flex gap-3 justify-end bg-secondary/20">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-border text-foreground hover:bg-secondary"
          >
            Close
          </Button>
          {order.status !== "completed" && (
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
              <Barcode className="h-4 w-4" />
              Start Picking
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

export default function Picking() {
  const [orders, setOrders] = useState(mockPickOrders);
  const [selectedOrder, setSelectedOrder] = useState<PickOrder | null>(null);
  const [executionOrder, setExecutionOrder] = useState<PickOrder | null>(null);
  const [filter, setFilter] = useState<"all" | "created" | "in-progress" | "completed">("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();

  const makeDraftItem = (): DraftPickItem => ({
    id: `draft-${Math.random().toString(36).slice(2, 9)}`,
    sku: "",
    itemName: "",
    orderedQty: "",
    location: "",
    uom: "",
  });

  const today = new Date().toISOString().split("T")[0];
  const [newPickForm, setNewPickForm] = useState<DraftPickForm>({
    customerOrder: "",
    customerName: "",
    priority: "normal",
    createdDate: today,
    notes: "",
  });
  const [newItems, setNewItems] = useState<DraftPickItem[]>([makeDraftItem()]);

  const resetCreateForm = () => {
    setNewPickForm({ customerOrder: "", customerName: "", priority: "normal", createdDate: today, notes: "" });
    setNewItems([makeDraftItem()]);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    resetCreateForm();
  };

  const handleItemChange = (index: number, field: keyof DraftPickItem, value: string) => {
    setNewItems((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const addItemRow = () => setNewItems((prev) => [...prev, makeDraftItem()]);

  const removeItemRow = (index: number) => {
    setNewItems((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== index)));
  };

  const handleCreatePickOrder = () => {
    const customerOrder = newPickForm.customerOrder.trim();
    const customerName = newPickForm.customerName.trim();

    if (!customerOrder || !customerName) {
      toast({
        title: "Missing details",
        description: "Customer order ID and customer name are required.",
        variant: "destructive",
      });
      return;
    }

    const preparedItems: PickLineItem[] = newItems
      .map((item, index) => ({
        id: `line-${Date.now()}-${index}`,
        sku: item.sku.trim(),
        itemName: item.itemName.trim(),
        orderedQty: Number(item.orderedQty),
        pickedQty: 0,
        location: item.location.trim(),
        uom: item.uom.trim(),
      }))
      .filter(
        (item) =>
          item.sku &&
          item.itemName &&
          item.location &&
          item.uom &&
          Number.isFinite(item.orderedQty) &&
          item.orderedQty > 0
      );

    if (preparedItems.length === 0) {
      toast({
        title: "Add at least one line item",
        description: "Provide SKU, item name, UOM, location, and quantity.",
        variant: "destructive",
      });
      return;
    }

    const sequence = orders.length + 1;
    const newId = `PK-${new Date().getFullYear()}-${String(sequence).padStart(3, "0")}`;

    const newOrder: PickOrder = {
      id: newId,
      customerOrder: customerOrder.toUpperCase(),
      customerName,
      status: "created",
      priority: newPickForm.priority,
      items: preparedItems,
      createdDate: new Date(newPickForm.createdDate || today).toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    toast({
      title: "Pick order created",
      description: `${newOrder.id} ready for picking.`,
    });
    closeCreateModal();
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((o) => o.status === filter);

  const stats = {
    created: orders.filter((o) => o.status === "created").length,
    inProgress: orders.filter((o) => o.status === "in-progress").length,
    completed: orders.filter((o) => o.status === "completed").length,
  };

  return (
    <MainLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Order Picking & Fulfillment
            </h1>
            <p className="text-lg text-muted-foreground">
              Create and execute pick orders with barcode scanning
            </p>
          </div>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="h-4 w-4" />
            Create Pick Order
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ready to Pick</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.created}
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
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.inProgress}
                </p>
              </div>
              <div className="rounded-lg p-3 bg-amber-100">
                <AlertCircle className="h-6 w-6 text-amber-600" />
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
          {["all", "created", "in-progress", "completed"].map((f) => (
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
                ? "All Orders"
                : f === "created"
                  ? "Ready to Pick"
                  : f === "in-progress"
                    ? "In Progress"
                    : "Completed"}
            </button>
          ))}
        </div>

        {/* Pick Orders Table */}
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Pick Order
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Customer
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Items
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Priority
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
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-secondary/50 transition-colors">
                    <td className="p-4 font-mono font-semibold text-primary">
                      {order.id}
                    </td>
                    <td className="p-4 text-foreground">{order.customerName}</td>
                    <td className="p-4 text-center text-foreground">
                      {order.items.length}
                    </td>
                    <td className="p-4">
                      <PriorityBadge priority={order.priority} />
                    </td>
                    <td className="p-4">
                      <PickStatusBadge status={order.status} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {order.status !== "completed" && (
                          <button
                            onClick={() => setExecutionOrder(order)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                          >
                            <Barcode className="h-4 w-4" />
                            Pick
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <PickOrderDetailModal
          order={selectedOrder}
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}

      {executionOrder && (
        <PickExecutionModal
          order={executionOrder}
          isOpen={!!executionOrder}
          onClose={() => setExecutionOrder(null)}
        />
      )}

      {showCreateModal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={closeCreateModal} />
          <div className="fixed inset-4 sm:inset-16 z-50 bg-card rounded-lg shadow-lg flex flex-col">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Create Pick Order
                </p>
                <h2 className="text-2xl font-bold text-foreground">New Picking Wave</h2>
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
                  Customer Order
                  <input
                    type="text"
                    value={newPickForm.customerOrder}
                    onChange={(e) => setNewPickForm((prev) => ({ ...prev, customerOrder: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="CO-5004"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Customer Name
                  <input
                    type="text"
                    value={newPickForm.customerName}
                    onChange={(e) => setNewPickForm((prev) => ({ ...prev, customerName: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="e.g. Kano Retail"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Priority
                  <select
                    value={newPickForm.priority}
                    onChange={(e) => setNewPickForm((prev) => ({ ...prev, priority: e.target.value as PickOrder["priority"] }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Requested Date
                  <input
                    type="date"
                    value={newPickForm.createdDate}
                    onChange={(e) => setNewPickForm((prev) => ({ ...prev, createdDate: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground md:col-span-2">
                  Notes (optional)
                  <textarea
                    value={newPickForm.notes}
                    onChange={(e) => setNewPickForm((prev) => ({ ...prev, notes: e.target.value }))}
                    className="min-h-[80px] rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="Delivery window, packing instructions, etc."
                  />
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Line Items</p>
                    <p className="text-xs text-muted-foreground">
                      Add SKUs and required quantities for this pick list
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
                        <p className="text-sm font-semibold text-muted-foreground">Item {index + 1}</p>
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
                          SKU
                          <input
                            type="text"
                            value={item.sku}
                            onChange={(e) => handleItemChange(index, "sku", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="SKU-0005"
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
                            placeholder="pcs, box, kg"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className="text-xs font-medium text-muted-foreground space-y-1">
                          Location
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => handleItemChange(index, "location", e.target.value)}
                            className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                            placeholder="A-1-05"
                          />
                        </label>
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
              <Button onClick={handleCreatePickOrder} className="bg-primary text-primary-foreground hover:bg-primary/90">
                Save Pick Order
              </Button>
            </div>
          </div>
        </>
      )}
    </MainLayout>
  );
}
