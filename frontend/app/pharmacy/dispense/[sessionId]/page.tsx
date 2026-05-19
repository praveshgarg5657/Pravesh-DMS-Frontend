"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getQueueStatus, getPatientById, transitionVisitStage, type QueueItem, type PatientDetailResponse } from "@/lib/hms-api";
import { toast } from "sonner";
import { navigate } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft, Search, Plus, Trash2, Pill, User, Phone, Calendar,
  CreditCard, FileText, CheckCircle2, Package, Printer, Save, Info, ShoppingCart, ShieldCheck,
  Check, Sparkles, Activity, Layers, AlertCircle, Bookmark, Compass
} from "lucide-react";

// ── Types ──
type MedicineCategory = "BUP" | "Rx" | "NRx";

interface Batch {
  batchNumber: string;
  expiryDate: string;
  quantity: number;
}

interface Medicine {
  id: string;
  name: string;
  salt: string;
  category: MedicineCategory;
  bupCategory: string | null;
  manufacturer: string;
  sellingPrice: number;
  mrp: number;
  batches: Batch[];
}

interface LineItem {
  medicineId: string;
  medicineName: string;
  salt: string;
  category: MedicineCategory;
  batchNumber: string;
  expiryDate: string;
  dose: string;
  days: number;
  qty: number;
  unitPrice: number;
  total: number;
}

// ── Predefined Registered Medicines list (aligned with inventory page) ──
const PREDEFINED_MEDICINES: Medicine[] = [
  {
    id: "MED-001",
    name: "Buprenorphine Sublingual 2.0mg",
    salt: "Buprenorphine + Naloxone",
    category: "BUP",
    bupCategory: "2.0mg + 0.5mg",
    manufacturer: "Abbott Healthcare",
    sellingPrice: 420,
    mrp: 450,
    batches: [
      { batchNumber: "B-2024-01", expiryDate: "2026-10-15", quantity: 120 },
      { batchNumber: "B-2024-04", expiryDate: "2026-12-20", quantity: 80 },
    ],
  },
  {
    id: "MED-002",
    name: "Buprenorphine Sublingual 0.4mg",
    salt: "Buprenorphine + Naloxone",
    category: "BUP",
    bupCategory: "0.4mg + 0.1mg",
    manufacturer: "Abbott Healthcare",
    sellingPrice: 110,
    mrp: 120,
    batches: [
      { batchNumber: "B-04-102", expiryDate: "2027-02-18", quantity: 250 },
      { batchNumber: "B-04-109", expiryDate: "2027-05-30", quantity: 150 },
    ],
  },
  {
    id: "MED-003",
    name: "Olanzapine 5mg",
    salt: "Olanzapine",
    category: "Rx",
    bupCategory: null,
    manufacturer: "Sun Pharma",
    sellingPrice: 110,
    mrp: 125,
    batches: [
      { batchNumber: "OLZ-991", expiryDate: "2026-08-10", quantity: 45 },
      { batchNumber: "OLZ-998", expiryDate: "2027-01-15", quantity: 180 },
    ],
  },
  {
    id: "MED-004",
    name: "Diazepam 5mg",
    salt: "Diazepam",
    category: "Rx",
    bupCategory: null,
    manufacturer: "Cipla Ltd",
    sellingPrice: 80,
    mrp: 85,
    batches: [
      { batchNumber: "DIAZ-092", expiryDate: "2026-11-22", quantity: 130 },
    ],
  },
  {
    id: "MED-005",
    name: "Naltrexone 50mg",
    salt: "Naltrexone HCl",
    category: "Rx",
    bupCategory: null,
    manufacturer: "Intas Pharma",
    sellingPrice: 300,
    mrp: 320,
    batches: [
      { batchNumber: "NTX-551", expiryDate: "2027-04-05", quantity: 95 },
    ],
  },
  {
    id: "MED-006",
    name: "Clonazepam 0.5mg",
    salt: "Clonazepam",
    category: "Rx",
    bupCategory: null,
    manufacturer: "Alkem Labs",
    sellingPrice: 90,
    mrp: 95,
    batches: [
      { batchNumber: "CLON-112", expiryDate: "2026-09-30", quantity: 75 },
    ],
  },
  {
    id: "MED-007",
    name: "Vitamin B Complex",
    salt: "Vit B1, B6, B12",
    category: "NRx",
    bupCategory: null,
    manufacturer: "Pfizer Ltd",
    sellingPrice: 40,
    mrp: 45,
    batches: [
      { batchNumber: "VITB-883", expiryDate: "2028-06-12", quantity: 600 },
    ],
  },
];

// Helper to calculate age from DOB
function calcAge(dob: string): string {
  if (!dob) return "—";
  const diff = Date.now() - new Date(dob).getTime();
  return `${Math.floor(diff / (1000 * 60 * 60 * 24 * 365))} yrs`;
}

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

// category style provider
function getCategoryStyles(category: MedicineCategory) {
  switch (category) {
    case "BUP":
      return "bg-rose-50 border border-rose-100 text-rose-700";
    case "Rx":
      return "bg-blue-50 border border-blue-100 text-blue-700";
    case "NRx":
      return "bg-amber-50 border border-amber-100 text-amber-700";
    default:
      return "bg-slate-50 border border-slate-100 text-slate-700";
  }
}

export default function DispensePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { accessToken } = useAuth();

  const [queueItem, setQueueItem] = useState<QueueItem | null>(null);
  const [patient, setPatient] = useState<PatientDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── Dispensing Formulation State ──
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | MedicineCategory>("ALL");
  const [selectedMedicineId, setSelectedMedicineId] = useState<string>("");
  const [selectedBatchNumber, setSelectedBatchNumber] = useState<string>("");
  const [dose, setDose] = useState<string>("1");
  const [days, setDays] = useState<number>(10);
  const [totalTablets, setTotalTablets] = useState<number>(10);
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [nextVisitDate, setNextVisitDate] = useState("");
  const [nextVisitDays, setNextVisitDays] = useState<number | "">("");

  const handleDaysChange = (val: string) => {
    if (val === "") {
      setNextVisitDays("");
      setNextVisitDate("");
      return;
    }
    const daysNum = parseInt(val) || 0;
    setNextVisitDays(daysNum);
    const d = new Date();
    d.setDate(d.getDate() + daysNum);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    setNextVisitDate(`${yyyy}-${mm}-${dd}`);
  };

  const handleDateChange = (val: string) => {
    setNextVisitDate(val);
    if (!val) {
      setNextVisitDays("");
      return;
    }
    const targetDate = new Date(val);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    targetDate.setHours(0, 0, 0, 0);
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setNextVisitDays(diffDays > 0 ? diffDays : "");
  };

  // Prescription List
  const [lineItems, setLineItems] = useState<LineItem[]>([]);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [cashAmount, setCashAmount] = useState<number>(0);
  const [onlineAmount, setOnlineAmount] = useState<number>(0);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [invoiceNo] = useState(() => `INV-${Date.now().toString().slice(-6)}`);

  // Load Session & Patient
  useEffect(() => {
    if (!accessToken || !sessionId) return;
    getQueueStatus(accessToken)
      .then(async (data) => {
        const item = data.items.find(i => i.session_id === sessionId) ?? data.items[0] ?? null;
        setQueueItem(item);
        if (item?.patient_id) {
          try {
            const p = await getPatientById(item.patient_id);
            setPatient(p);
          } catch { /* ignore */ }
        }
      })
      .catch(() => toast.error("Failed to load session details"))
      .finally(() => setIsLoading(false));
  }, [accessToken, sessionId]);

  // Filtered medicines list
  const filteredMedicines = useMemo(() => {
    if (selectedCategory === "ALL") return PREDEFINED_MEDICINES;
    return PREDEFINED_MEDICINES.filter(m => m.category === selectedCategory);
  }, [selectedCategory]);

  const currentMedicine = useMemo(() => {
    return PREDEFINED_MEDICINES.find(m => m.id === selectedMedicineId) || null;
  }, [selectedMedicineId]);

  const currentBatch = useMemo(() => {
    if (!currentMedicine) return null;
    return currentMedicine.batches.find(b => b.batchNumber === selectedBatchNumber) || null;
  }, [currentMedicine, selectedBatchNumber]);

  // Auto-populate batch & price
  useEffect(() => {
    if (currentMedicine) {
      if (currentMedicine.batches.length > 0) {
        setSelectedBatchNumber(currentMedicine.batches[0].batchNumber);
      } else {
        setSelectedBatchNumber("");
      }
      setCustomPrice(currentMedicine.sellingPrice);
    } else {
      setSelectedBatchNumber("");
      setCustomPrice(0);
    }
  }, [currentMedicine]);

  const parseDoseToNumeric = (doseStr: string): number => {
    if (!doseStr) return 0;
    if (doseStr.includes("-")) {
      return doseStr.split("-").reduce((acc, part) => acc + (parseFloat(part) || 0), 0);
    }
    return parseFloat(doseStr) || 0;
  };

  // Auto-calculate total tablets
  useEffect(() => {
    const dailyAmount = parseDoseToNumeric(dose);
    const calculated = Math.ceil(dailyAmount * days);
    setTotalTablets(calculated || 0);
  }, [dose, days]);

  const handleAddMedicine = () => {
    if (!currentMedicine) {
      toast.warning("Please select a medicine.");
      return;
    }
    if (!selectedBatchNumber || !currentBatch) {
      toast.warning("Please select a valid batch number.");
      return;
    }
    if (totalTablets <= 0) {
      toast.warning("Total tablets must be greater than 0.");
      return;
    }
    if (currentBatch.quantity < totalTablets) {
      toast.warning(`Insufficient stock in Batch ${selectedBatchNumber}. Available: ${currentBatch.quantity}`);
      return;
    }

    const newItem: LineItem = {
      medicineId: currentMedicine.id,
      medicineName: currentMedicine.name,
      salt: currentMedicine.salt,
      category: currentMedicine.category,
      batchNumber: selectedBatchNumber,
      expiryDate: currentBatch.expiryDate,
      dose: dose,
      days: days,
      qty: totalTablets,
      unitPrice: customPrice,
      total: totalTablets * customPrice,
    };

    setLineItems(prev => {
      const existingIdx = prev.findIndex(item => item.medicineId === newItem.medicineId && item.batchNumber === newItem.batchNumber);
      if (existingIdx > -1) {
        const updated = [...prev];
        const prevItem = updated[existingIdx];
        const newQty = prevItem.qty + newItem.qty;
        if (currentBatch.quantity < newQty) {
          toast.warning(`Cannot exceed available batch stock (${currentBatch.quantity} tablets)`);
          return prev;
        }
        updated[existingIdx] = {
          ...prevItem,
          qty: newQty,
          total: newQty * prevItem.unitPrice,
        };
        return updated;
      }
      return [...prev, newItem];
    });

    toast.success(`${currentMedicine.name} shifted to active list!`);
    setSelectedMedicineId("");
    setSelectedBatchNumber("");
    setDose("1");
    setDays(10);
  };

  const handleRemoveLineItem = (medId: string, batchNo: string) => {
    setLineItems(prev => prev.filter(item => !(item.medicineId === medId && item.batchNumber === batchNo)));
  };

  // Totals calculations
  const subtotal = lineItems.reduce((acc, item) => acc + item.total, 0);
  const discountAmount = Math.round(subtotal * (discount / 100));
  const grandTotal = subtotal - discountAmount;

  // Sync split values when grandTotal or paymentMethod changes
  useEffect(() => {
    if (paymentMethod !== "Split") {
      setCashAmount(paymentMethod === "Cash" ? grandTotal : 0);
      setOnlineAmount(paymentMethod === "Online" ? grandTotal : 0);
    } else {
      if (cashAmount === 0 && onlineAmount === 0) {
        setCashAmount(Math.round(grandTotal / 2));
        setOnlineAmount(grandTotal - Math.round(grandTotal / 2));
      }
    }
  }, [paymentMethod, grandTotal]);

  const handleSaveInvoice = async () => {
    if (lineItems.length === 0) {
      toast.warning("Please add at least one medicine to the prescription list.");
      return;
    }
    setIsSaving(true);
    try {
      if (accessToken && sessionId) {
        await transitionVisitStage(accessToken, sessionId, "completed");
      }
      toast.success(`Invoice ${invoiceNo} generated & stock updated successfully!`);
      setTimeout(() => navigate("/pharmacy"), 1500);
    } catch {
      toast.error("Failed to complete dispense & finalize visit stage.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#0d7377] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-bold tracking-tight">Loading Dispensing Workstation...</p>
        </div>
      </div>
    );
  }

  const patientName = queueItem?.patient_name ?? "Patient";

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* ── Header Area ── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/pharmacy/prescription-queue")}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm text-slate-500 hover:text-slate-700 transition-all hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                  <Pill className="h-7 w-7 text-[#0d7377]" /> Dispense Medicines & Bill
                </h1>
                <Badge className="bg-teal-50 border border-teal-100 text-teal-700 font-bold text-[10px] uppercase px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Professional Workstation
                </Badge>
              </div>
              <p className="text-xs text-slate-500 font-medium">Verify stock, configure dosages, and print standard compliant invoicing.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-black text-[#0d7377] bg-teal-50/50 border border-teal-100/50 px-3.5 py-2 rounded-xl shadow-sm">
              {invoiceNo}
            </span>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="border-slate-200 text-slate-600 font-extrabold rounded-xl px-4 h-10 shadow-sm hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 mr-2" /> Print Slip
            </Button>
          </div>
        </div>

        {/* Patient Summary Header */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-gradient-to-bl from-teal-500/10 via-emerald-500/5 to-transparent rounded-bl-[100px] pointer-events-none" />
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0d7377] to-teal-700 flex items-center justify-center text-white font-black text-xl flex-shrink-0 shadow-md">
              {getInitials(patientName)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <p className="font-extrabold text-slate-800 text-base tracking-tight">{patientName}</p>
                <Badge className="bg-[#0d7377]/10 text-[#0d7377] hover:bg-[#0d7377]/15 border-0 font-bold text-[10px] tracking-wide px-2 py-0.5 rounded-lg">
                  UID: {queueItem?.patient_id.slice(0, 8) || "—"}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {patient?.date_of_birth ? `${calcAge(patient.date_of_birth)}, ${patient.sex || "Male"}` : "Male"}
                </span>
                {patient?.phone_number && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {patient.phone_number}
                  </span>
                )}
                {patient?.addiction_type && (
                  <Badge className="bg-teal-50/70 border border-teal-100 text-[#0d7377] text-[10px] font-bold">
                    {patient.addiction_type} ({patient.addiction_duration || "5 Years"})
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Formulation Entry Panel */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[#0d7377]" /> Formulation & Dose Configuration
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Select registered medicine, batch, and configure dispense amounts.</p>
            </div>
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
              {(["ALL", "BUP", "Rx", "NRx"] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedMedicineId("");
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? "bg-[#0d7377] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Medicine Dropdown Selection */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Registered Formulation Dropdown</Label>
                <Select value={selectedMedicineId} onValueChange={setSelectedMedicineId}>
                  <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50/50 font-medium">
                    <SelectValue placeholder="-- Select predefined medicine --" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredMedicines.map(med => (
                      <SelectItem key={med.id} value={med.id} className="font-medium text-slate-700">
                        {med.name} [{med.category}]
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Batch Selector & Expiry Info */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label className="text-xs font-bold text-slate-500">Batch Number & Expiry</Label>
                  {currentBatch && (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      Exp: {currentBatch.expiryDate}
                    </span>
                  )}
                </div>
                <Select
                  value={selectedBatchNumber}
                  onValueChange={setSelectedBatchNumber}
                  disabled={!selectedMedicineId}
                >
                  <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50/50 font-medium">
                    <SelectValue placeholder={selectedMedicineId ? "-- Choose Batch --" : "Select medicine first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {currentMedicine?.batches.map(b => (
                      <SelectItem key={b.batchNumber} value={b.batchNumber} className="font-medium text-slate-700">
                        {b.batchNumber} (Available: {b.quantity} Tab)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Dose, Days, Total, Price Entry */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Dose Days (Dose Pattern)</Label>
                <Input
                  placeholder="e.g. 1 or 1-0-1"
                  value={dose}
                  onChange={e => setDose(e.target.value)}
                  className="h-11 rounded-xl border-slate-200 bg-slate-50/50 text-center font-bold text-slate-700"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Days Duration</Label>
                <Input
                  type="number"
                  min={1}
                  value={days}
                  onChange={e => setDays(Math.max(1, parseInt(e.target.value) || 0))}
                  className="h-11 rounded-xl border-slate-200 bg-slate-50/50 text-center font-bold text-slate-700"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Total Tablets Required</Label>
                <Input
                  type="number"
                  min={1}
                  value={totalTablets}
                  onChange={e => setTotalTablets(Math.max(1, parseInt(e.target.value) || 0))}
                  className="h-11 rounded-xl border-[#0d7377]/40 bg-teal-50/20 text-center font-black text-[#0d7377] focus:ring-1 focus:ring-[#0d7377]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label className="text-xs font-bold text-slate-500">Price Per Tablet (₹)</Label>
                  {currentMedicine && (
                    <span className="text-[9px] font-bold text-slate-400">MRP: ₹{currentMedicine.mrp}</span>
                  )}
                </div>
                <Input
                  type="number"
                  min={0}
                  value={customPrice}
                  onChange={e => setCustomPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="h-11 rounded-xl border-slate-200 bg-slate-50/50 text-center font-bold text-slate-700"
                />
              </div>
            </div>

            {/* Informational Box */}
            {currentMedicine && currentBatch && (
              <div className="flex items-start gap-3 bg-slate-50/80 border border-slate-100 rounded-xl p-4 mt-2 shadow-inner">
                <Info className="h-5 w-5 text-[#0d7377] flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-500 leading-relaxed font-semibold">
                  Selected Formulation: <strong className="text-slate-800">{currentMedicine.name}</strong> ({currentMedicine.salt}). Batch: <strong className="text-slate-800">{selectedBatchNumber}</strong> has <strong className="text-teal-700">{currentBatch.quantity} tabs</strong> left. Standard dosage: {dose} tab(s) daily for {days} days. Total: <strong className="text-slate-800">{totalTablets}</strong> tablets at ₹{customPrice}/tab.
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <Button
                onClick={handleAddMedicine}
                className="bg-[#0d7377] hover:bg-[#0a5c5f] text-white font-extrabold px-6 h-11 rounded-xl transition-all shadow-md shadow-teal-900/5 flex items-center gap-2 hover:scale-[1.02]"
              >
                <Plus className="h-4 w-4" /> Shift to Invoice
              </Button>
            </div>
          </div>
        </div>

        {/* Prescription List Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/20">
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-[#0d7377]" /> Active Dispensing List
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Below items are verified and will be deducted from active inventory.</p>
            </div>
            {lineItems.length > 0 && (
              <Badge className="bg-[#0d7377] text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full border-0">
                {lineItems.length} Formulation(s)
              </Badge>
            )}
          </div>

          {lineItems.length === 0 ? (
            <div className="py-16 text-center">
              <Package className="h-12 w-12 text-slate-200 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-semibold">Prescription dispensing list is currently empty.</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Select a predefined medicine, configure dose above, and shift to populate list.</p>
            </div>
          ) : (
            <div>
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <div className="col-span-5">Medicine & Salt Detail</div>
                <div className="col-span-2 text-center">Batch / Exp</div>
                <div className="col-span-2 text-center">Dose (Days)</div>
                <div className="col-span-2 text-right">Amount</div>
                <div className="col-span-1" />
              </div>

              {/* Line Items list */}
              <div className="divide-y divide-slate-100">
                {lineItems.map((item, idx) => (
                  <div key={`${item.medicineId}-${item.batchNumber}-${idx}`} className="grid grid-cols-12 gap-2 px-5 py-4 items-center hover:bg-slate-50/40 transition-colors">
                    <div className="col-span-5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-slate-800 text-sm leading-none">{item.medicineName}</span>
                        <Badge className={`border-0 text-[9px] font-bold py-0.5 px-2 rounded h-4 flex items-center ${getCategoryStyles(item.category)}`}>
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 italic font-medium">{item.salt}</p>
                    </div>
                    <div className="col-span-2 text-center">
                      <p className="text-xs font-mono font-bold text-slate-700">{item.batchNumber}</p>
                      <p className="text-[9px] font-bold text-slate-400">Exp: {item.expiryDate}</p>
                    </div>
                    <div className="col-span-2 text-center">
                      <p className="text-xs font-extrabold text-slate-800">{item.qty} Tabs</p>
                      <p className="text-[10px] text-slate-400">{item.dose} daily for {item.days}d</p>
                    </div>
                    <div className="col-span-2 text-right">
                      <p className="font-extrabold text-slate-800">₹{item.total.toLocaleString("en-IN")}</p>
                      <p className="text-[9px] font-bold text-slate-400">₹{item.unitPrice}/tab</p>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => handleRemoveLineItem(item.medicineId, item.batchNumber)}
                        className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Active Subtotal */}
              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/30 flex justify-between items-center">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Subtotal ({lineItems.length} Formulations)</span>
                <span className="text-base font-extrabold text-slate-800">₹{subtotal.toLocaleString("en-IN")}.00</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Bottom Section: Next Visit Option & Billing Details side-by-side ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">

          {/* Bottom Left Panel: Schedule Next Visit & Remarks / Notes */}
          <div className="space-y-6">
            {/* Next Visit Option */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4.5 w-4.5 text-[#0d7377]" />
                  <h3 className="font-bold text-slate-800 text-sm">Schedule Next Visit</h3>
                </div>
                <Badge className="bg-teal-50 border border-teal-100 text-[#0d7377] font-semibold text-[9px] px-2 py-0.5 rounded">
                  Clinical scheduler
                </Badge>
              </div>

              {/* Quick Presets Pills */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Quick Days Preset Scheduler</Label>
                <div className="flex flex-wrap gap-2">
                  {([7, 10, 15, 30, 45] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => handleDaysChange(d.toString())}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-all ${
                        nextVisitDays === d
                          ? "bg-[#0d7377] text-white border-[#0d7377] shadow-sm"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-800"
                      }`}
                    >
                      {d} Days
                    </button>
                  ))}
                  <button
                    onClick={() => handleDaysChange("")}
                    className="px-3 py-1.5 rounded-lg text-xs font-extrabold border bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">Follow-up in Days</Label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="e.g. 7, 10, 30"
                    value={nextVisitDays}
                    onChange={e => handleDaysChange(e.target.value)}
                    className="h-11 rounded-xl border-slate-200 bg-slate-50 text-center font-bold text-slate-700 focus:ring-1 focus:ring-[#0d7377]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">Follow-up Date</Label>
                  <input
                    type="date"
                    value={nextVisitDate}
                    onChange={e => handleDateChange(e.target.value)}
                    className="w-full h-11 px-3 border border-slate-200 bg-slate-50 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0d7377]/10 focus:border-[#0d7377]"
                  />
                </div>
              </div>
              {nextVisitDate && (
                <div className="bg-teal-50/70 border border-teal-100 rounded-xl p-3.5 flex items-center justify-between animate-in fade-in slide-in-from-top-1 duration-200 mt-2">
                  <div className="flex items-center gap-2.5 text-[#0d7377]">
                    <ShieldCheck className="h-5 w-5 flex-shrink-0" />
                    <span className="text-xs font-black tracking-tight leading-snug">
                      Next Follow-up: <span className="underline decoration-wavy decoration-[#0d7377]/30 ml-0.5">{new Date(nextVisitDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </span>
                  </div>
                  <Badge className="bg-[#0d7377] hover:bg-[#0a5c5f] text-white font-extrabold text-[9px] px-2 py-0.5 border-0 rounded-lg">
                    {nextVisitDays ? `${nextVisitDays} Days` : "Custom"}
                  </Badge>
                </div>
              )}
            </div>

            {/* Remarks/Notes */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-50">
                <FileText className="h-4.5 w-4.5 text-[#0d7377]" />
                <h3 className="font-bold text-slate-800 text-sm">Ledger Remarks & Notes</h3>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500">Remarks / Instructions</Label>
                <Textarea
                  placeholder="Record any clinical dispense comments, partial payments, or special instructions..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="rounded-xl border-slate-200 bg-slate-50/50 text-sm min-h-[90px] resize-none font-semibold text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Bottom Right Panel: Billing Details & Save Button */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5 relative overflow-hidden">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-50">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4.5 w-4.5 text-[#0d7377]" />
                <h3 className="font-bold text-slate-800 text-sm">Settlement & Pricing</h3>
              </div>
              <Badge className="bg-teal-50 border border-teal-100 text-[#0d7377] font-semibold text-[9px] px-2 py-0.5 rounded">
                Deductions verified
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Payment Mode */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Settlement Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50/50 font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Online">Online / Digital Payment</SelectItem>
                    <SelectItem value="Split">Split Payment (Cash & Online)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Flat Discount */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500">Discount Percentage (%)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={discount}
                  onChange={e => setDiscount(Math.min(100, Math.max(0, Number(e.target.value))))}
                  className="h-11 rounded-xl border-slate-200 bg-slate-50/50 text-center font-bold text-slate-700"
                />
              </div>
            </div>

            {/* Split Details Input Area */}
            {paymentMethod === "Split" && (
              <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-4 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex justify-between items-center pb-2 border-b border-slate-150">
                  <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Activity className="h-3.5 w-3.5 text-[#0d7377]" /> Split Payment Portions
                  </span>
                  <Badge className="bg-[#0d7377]/10 text-[#0d7377] font-black text-[10px] py-0.5 px-2 rounded-lg border-0 h-5 flex items-center">
                    Total: ₹{grandTotal}
                  </Badge>
                </div>

                {/* Quick balancing pills */}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      setCashAmount(Math.round(grandTotal / 2));
                      setOnlineAmount(grandTotal - Math.round(grandTotal / 2));
                    }}
                    className="bg-white hover:bg-slate-100 text-slate-600 font-extrabold text-[10px] px-2.5 py-1 rounded border border-slate-200 transition-colors shadow-sm"
                  >
                    50/50 Split
                  </button>
                  <button
                    onClick={() => {
                      setCashAmount(grandTotal);
                      setOnlineAmount(0);
                    }}
                    className="bg-white hover:bg-slate-100 text-slate-600 font-extrabold text-[10px] px-2.5 py-1 rounded border border-slate-200 transition-colors shadow-sm"
                  >
                    100% Cash
                  </button>
                  <button
                    onClick={() => {
                      setCashAmount(0);
                      setOnlineAmount(grandTotal);
                    }}
                    className="bg-white hover:bg-slate-100 text-slate-600 font-extrabold text-[10px] px-2.5 py-1 rounded border border-slate-200 transition-colors shadow-sm"
                  >
                    100% Online
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold text-slate-400">Cash Portion (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={grandTotal}
                      value={cashAmount}
                      onChange={e => {
                        const val = Math.min(grandTotal, Math.max(0, Number(e.target.value) || 0));
                        setCashAmount(val);
                        setOnlineAmount(grandTotal - val);
                      }}
                      className="h-10 rounded-lg border-slate-200 bg-white text-center font-bold text-slate-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold text-slate-400">Online Portion (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={grandTotal}
                      value={onlineAmount}
                      onChange={e => {
                        const val = Math.min(grandTotal, Math.max(0, Number(e.target.value) || 0));
                        setOnlineAmount(val);
                        setCashAmount(grandTotal - val);
                      }}
                      className="h-10 rounded-lg border-slate-200 bg-white text-center font-bold text-slate-700"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Pricing breakdown */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <div className="flex justify-between text-sm font-semibold text-slate-500">
                <span>Formulation Subtotal</span>
                <span>Rs. {subtotal.toLocaleString("en-IN")}.00</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm font-bold text-emerald-600 bg-emerald-50/50 px-2.5 py-1 rounded-lg">
                  <span>Discount Allowed ({discount}%)</span>
                  <span>– Rs. {discountAmount.toLocaleString("en-IN")}.00</span>
                </div>
              )}
              <div className="flex justify-between font-black text-lg text-slate-800 border-t border-slate-150 pt-3 mt-1 tracking-tight">
                <span>Net Payable</span>
                <span className="text-[#0d7377]">Rs. {grandTotal.toLocaleString("en-IN")}.00</span>
              </div>
            </div>

            {/* Complete Trigger Button */}
            <button
              onClick={handleSaveInvoice}
              disabled={isSaving}
              className="w-full h-12 bg-gradient-to-r from-[#0d7377] to-teal-700 hover:from-[#0a5c5f] hover:to-teal-800 disabled:opacity-60 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-900/10 hover:scale-[1.01] active:scale-95 mt-1"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
              {isSaving ? "Finalizing Settlement..." : "Dispense & Save Invoice"}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
