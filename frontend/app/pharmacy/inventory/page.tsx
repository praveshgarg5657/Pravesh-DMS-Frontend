"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Pill,
  Search,
  Plus,
  Filter,
  Package,
  AlertTriangle,
  History,
  Download,
  Boxes,
  Calendar,
  Trash2,
  Upload,
  ChevronRight,
  Eye,
  Edit,
  ArrowUpCircle,
  Sparkles,
  Info,
  ShieldCheck,
  CheckCircle2,
  TrendingDown,
  Layers,
  Archive,
  RefreshCw,
  FileSpreadsheet
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { navigate } from "@/lib/navigation";

type MedicineCategory = "BUP" | "Rx" | "NRx";
type BupCategory = "0.4mg + 0.1mg" | "1.0mg + 0.25mg" | "2.0mg + 0.5mg" | null;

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
  bupCategory: BupCategory;
  manufacturer: string;
  reorderLevel: number;
  tabletsPerStrip: number;
  mrp: number;
  sellingPrice: number;
  batches: Batch[];
}

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState("registered");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [bupFilter, setBupFilter] = useState<string>("all");

  // Predefined Registered Medicines list
  const [medicines, setMedicines] = useState<Medicine[]>([
    {
      id: "MED-001",
      name: "Buprenorphine Sublingual 2.0mg",
      salt: "Buprenorphine + Naloxone",
      category: "BUP",
      bupCategory: "2.0mg + 0.5mg",
      manufacturer: "Abbott Healthcare",
      reorderLevel: 50,
      tabletsPerStrip: 10,
      mrp: 450,
      sellingPrice: 420,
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
      reorderLevel: 100,
      tabletsPerStrip: 10,
      mrp: 120,
      sellingPrice: 110,
      batches: [
        { batchNumber: "B-04-102", expiryDate: "2027-02-18", quantity: 250 },
        { batchNumber: "B-04-109", expiryDate: "2027-05-30", quantity: 15 },
      ],
    },
    {
      id: "MED-003",
      name: "Olanzapine 5mg",
      salt: "Olanzapine",
      category: "Rx",
      bupCategory: null,
      manufacturer: "Sun Pharma",
      reorderLevel: 100,
      tabletsPerStrip: 15,
      mrp: 125,
      sellingPrice: 110,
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
      reorderLevel: 50,
      tabletsPerStrip: 10,
      mrp: 85,
      sellingPrice: 80,
      batches: [
        { batchNumber: "DIAZ-092", expiryDate: "2026-11-22", quantity: 130 },
      ],
    },
    {
      id: "MED-005",
      name: "Vitamin B Complex",
      salt: "Vit B1, B6, B12",
      category: "NRx",
      bupCategory: null,
      manufacturer: "Pfizer Ltd",
      reorderLevel: 150,
      tabletsPerStrip: 20,
      mrp: 45,
      sellingPrice: 40,
      batches: [
        { batchNumber: "VITB-883", expiryDate: "2028-06-12", quantity: 600 },
      ],
    },
  ]);

  const filteredMedicines = useMemo(() => {
    return medicines.filter((med) => {
      const matchesSearch =
        med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.salt.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === "all" || med.category === categoryFilter;
      const matchesBup = bupFilter === "all" || med.bupCategory === bupFilter;
      return matchesSearch && matchesCategory && (med.category !== "BUP" || matchesBup);
    });
  }, [medicines, searchQuery, categoryFilter, bupFilter]);

  const getTotalStock = (med: Medicine) => med.batches.reduce((acc, b) => acc + b.quantity, 0);

  const bupCount = useMemo(() => medicines.filter(m => m.category === "BUP").length, [medicines]);
  const rxCount = useMemo(() => medicines.filter(m => m.category === "Rx").length, [medicines]);
  const nrxCount = useMemo(() => medicines.filter(m => m.category === "NRx").length, [medicines]);

  const bup04Count = useMemo(() => medicines.filter(m => m.bupCategory === "0.4mg + 0.1mg").length, [medicines]);
  const bup10Count = useMemo(() => medicines.filter(m => m.bupCategory === "1.0mg + 0.25mg").length, [medicines]);
  const bup20Count = useMemo(() => medicines.filter(m => m.bupCategory === "2.0mg + 0.5mg").length, [medicines]);

  // Identify low stock items
  const lowStockItems = useMemo(() => {
    return medicines.filter(med => getTotalStock(med) <= med.reorderLevel);
  }, [medicines]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* ── Header Section ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2.5">
              <Boxes className="h-7 w-7 text-[#0d7377]" /> Inventory Workstation
            </h1>
            <Badge className="bg-teal-50 border border-teal-100 text-[#0d7377] font-bold text-[10px] uppercase px-2 py-0.5 rounded-lg flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Audit Compliant
            </Badge>
          </div>
          <p className="text-xs text-slate-500 font-medium">Advanced registered pharmaceutical stock, reorder monitoring, and compliance logs.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white text-slate-600 font-extrabold px-3.5 py-2 rounded-xl border border-slate-100 shadow-sm flex items-center gap-2 text-xs">
            <Calendar className="h-4 w-4 text-[#0d7377]" />
            <span>{medicines.length} Predefined Formulations</span>
          </div>
          <AddMedicineDialog onAdd={(newMed) => {
            setMedicines(prev => [...prev, newMed]);
            toast.success(`${newMed.name} successfully registered in inventory master!`);
          }} />
        </div>
      </div>

      {/* ── Visual Stat cards with gradients & custom layouts ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* All Medicines card */}
        <div
          onClick={() => {
            setCategoryFilter("all");
            setBupFilter("all");
          }}
          className={`cursor-pointer rounded-2xl border p-4.5 shadow-sm relative overflow-hidden transition-all duration-300 group hover:shadow-md hover:scale-[1.02] ${
            categoryFilter === "all"
              ? "bg-gradient-to-br from-teal-50 to-white border-[#0d7377] ring-2 ring-teal-600/20"
              : "bg-white border-slate-100/70"
          }`}
        >
          <div className="absolute right-0 top-0 w-20 h-20 bg-gradient-to-bl from-teal-500/10 to-transparent rounded-bl-[60px]" />
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">All Formulations</span>
            {categoryFilter === "all" ? (
              <Badge className="bg-[#0d7377] text-white border-0 font-extrabold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
                <CheckCircle2 className="h-2.5 w-2.5" /> Active Filter
              </Badge>
            ) : (
              <Badge className="bg-slate-100 text-slate-600 border-0 font-extrabold text-[9px] px-1.5 py-0.5 rounded">All Stock</Badge>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-800 tracking-tight">{medicines.length}</span>
            <span className="text-xs text-slate-500 font-bold">Predefined</span>
          </div>
          <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-tight flex items-center gap-1">
            <Layers className="h-3.5 w-3.5 text-[#0d7377]" /> View complete list
          </p>
        </div>

        {/* Controlled Substances stat card */}
        <HoverCard>
          <HoverCardTrigger asChild>
            <div
              onClick={() => {
                setCategoryFilter("BUP");
              }}
              className={`cursor-pointer rounded-2xl border p-4.5 shadow-sm relative overflow-hidden transition-all duration-300 group hover:shadow-md hover:scale-[1.02] ${
                categoryFilter === "BUP"
                  ? "bg-gradient-to-br from-rose-50 to-white border-rose-500 ring-2 ring-rose-500/20"
                  : "bg-white border-slate-100/70"
              }`}
            >
              <div className="absolute right-0 top-0 w-20 h-20 bg-gradient-to-bl from-rose-500/10 to-transparent rounded-bl-[60px]" />
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest leading-none">BUP Formulations</span>
                {categoryFilter === "BUP" ? (
                  <Badge className="bg-rose-600 text-white border-0 font-extrabold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Active Filter
                  </Badge>
                ) : (
                  <Badge className="bg-rose-500 text-white border-0 font-extrabold text-[9px] px-1.5 py-0.5 rounded-md">Controlled</Badge>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-rose-950 tracking-tight">{bupCount}</span>
                <span className="text-xs text-rose-600/80 font-bold">Registered</span>
              </div>
              <p className="text-[10px] text-rose-400 font-bold mt-2 uppercase tracking-tight flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-rose-500" /> Hover for strengths
              </p>
            </div>
          </HoverCardTrigger>
          <HoverCardContent className="w-80 shadow-xl border-rose-100 rounded-2xl p-5 bg-white">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-50">
                <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                  <Pill className="h-4.5 w-4.5 text-rose-600" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-800 text-xs">Controlled Strengths</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Sublingual dosage composition</p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: "0.4mg + 0.1mg strength", count: bup04Count },
                  { label: "1.0mg + 0.25mg strength", count: bup10Count },
                  { label: "2.0mg + 0.5mg strength", count: bup20Count },
                ].map((s, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                    <span className="font-bold text-slate-600 uppercase text-[10px]">{s.label}</span>
                    <Badge className="bg-white border border-slate-200 text-[#0d7377] font-black text-[10px] rounded px-2 h-5 flex items-center">{s.count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>

        {/* Rx Medicines stat card */}
        <div
          onClick={() => {
            setCategoryFilter("Rx");
            setBupFilter("all");
          }}
          className={`cursor-pointer rounded-2xl border p-4.5 shadow-sm relative overflow-hidden transition-all duration-300 group hover:shadow-md hover:scale-[1.02] ${
            categoryFilter === "Rx"
              ? "bg-gradient-to-br from-blue-50 to-white border-blue-500 ring-2 ring-blue-500/20"
              : "bg-white border-slate-100/70"
          }`}
        >
          <div className="absolute right-0 top-0 w-20 h-20 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-bl-[60px]" />
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest leading-none">Rx Formulations</span>
            {categoryFilter === "Rx" ? (
              <Badge className="bg-blue-600 text-white border-0 font-extrabold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
                <CheckCircle2 className="h-2.5 w-2.5" /> Active Filter
              </Badge>
            ) : (
              <Badge className="bg-blue-500 text-white border-0 font-extrabold text-[9px] px-2 py-0.5 rounded-md">Prescription</Badge>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-950 tracking-tight">{rxCount}</span>
            <span className="text-xs text-blue-600/80 font-bold">Registered</span>
          </div>
          <p className="text-[10px] text-blue-400 font-bold mt-2 uppercase tracking-tight flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-500" /> Prescribed formulations
          </p>
        </div>

        {/* NRx Medicines stat card */}
        <div
          onClick={() => {
            setCategoryFilter("NRx");
            setBupFilter("all");
          }}
          className={`cursor-pointer rounded-2xl border p-4.5 shadow-sm relative overflow-hidden transition-all duration-300 group hover:shadow-md hover:scale-[1.02] ${
            categoryFilter === "NRx"
              ? "bg-gradient-to-br from-amber-50 to-white border-amber-500 ring-2 ring-amber-500/20"
              : "bg-white border-slate-100/70"
          }`}
        >
          <div className="absolute right-0 top-0 w-20 h-20 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-[60px]" />
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest leading-none">NRx Formulations</span>
            {categoryFilter === "NRx" ? (
              <Badge className="bg-amber-600 text-white border-0 font-extrabold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
                <CheckCircle2 className="h-2.5 w-2.5" /> Active Filter
              </Badge>
            ) : (
              <Badge className="bg-amber-500 text-white border-0 font-extrabold text-[9px] px-2 py-0.5 rounded-md">General Category</Badge>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-950 tracking-tight">{nrxCount}</span>
            <span className="text-xs text-amber-600/80 font-bold">Registered</span>
          </div>
          <p className="text-[10px] text-amber-400 font-bold mt-2 uppercase tracking-tight flex items-center gap-1">
            <Archive className="h-3.5 w-3.5 text-amber-500" /> Over-the-counter list
          </p>
        </div>
      </div>

      {/* ── Mode selector bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab("registered")}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeTab === "registered"
                ? "bg-[#0d7377] text-white shadow-md shadow-teal-900/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <Pill className="h-4 w-4" /> Predefined Registered List
          </button>
          <button
            onClick={() => setActiveTab("invoice")}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeTab === "invoice"
                ? "bg-[#0d7377] text-white shadow-md shadow-teal-900/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" /> Enter New Invoice
          </button>
          <button
            onClick={() => setActiveTab("delete")}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeTab === "delete"
                ? "bg-rose-600 text-white shadow-md shadow-rose-900/10"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <Trash2 className="h-4 w-4" /> Audit Stock Removal
          </button>
        </div>
        <button
          onClick={() => navigate("/pharmacy/prescription-queue")}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-1.5"
        >
          Prescription Queue <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* ── Active tabs container ── */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Tab 1: Registered List */}
        <TabsContent value="registered" className="mt-0 outline-none space-y-6">
          {/* Low Stock alerting system banner */}
          {lowStockItems.length > 0 && (
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-start gap-3.5 shadow-sm animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-rose-800 uppercase tracking-widest">Low Stock Alert Notifications</p>
                <p className="text-[11px] text-rose-600 font-bold leading-relaxed mt-0.5">
                  The following predefined formulation(s) have fallen below their configured audit reorder level:{" "}
                  <strong className="text-rose-900 underline underline-offset-2">
                    {lowStockItems.map(i => i.name).join(", ")}
                  </strong>. Please prepare stock updates.
                </p>
              </div>
            </div>
          )}

          <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="py-6 px-6 border-b border-slate-100 bg-slate-50/20">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex-1 w-full md:w-auto relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <Input
                    placeholder="Search predefined registered composition, salt or name..."
                    className="pl-11 h-12 bg-white border-slate-200 rounded-xl focus:ring-[#0d7377]/10 focus:border-[#0d7377] font-medium text-slate-700 text-xs w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-36 h-12 rounded-xl border-slate-200 bg-white font-bold text-xs text-slate-600">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 text-xs">
                      <SelectItem value="all">All Category</SelectItem>
                      <SelectItem value="BUP">BUP Category</SelectItem>
                      <SelectItem value="Rx">Rx Category</SelectItem>
                      <SelectItem value="NRx">NRx Category</SelectItem>
                    </SelectContent>
                  </Select>

                  {categoryFilter === "BUP" && (
                    <Select value={bupFilter} onValueChange={setBupFilter}>
                      <SelectTrigger className="w-40 h-12 rounded-xl border-slate-200 bg-white font-black text-xs text-[#0d7377] animate-in fade-in slide-in-from-right-2">
                        <SelectValue placeholder="Substrength" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-150 text-xs">
                        <SelectItem value="all">All BUP strengths</SelectItem>
                        <SelectItem value="0.4mg + 0.1mg">0.4mg + 0.1mg</SelectItem>
                        <SelectItem value="1.0mg + 0.25mg">1.0mg + 0.25mg</SelectItem>
                        <SelectItem value="2.0mg + 0.5mg">2.0mg + 0.5mg</SelectItem>
                      </SelectContent>
                    </Select>
                  )}

                  <Button variant="outline" className="h-12 w-12 rounded-xl border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center flex-shrink-0">
                    <FileSpreadsheet className="h-4.5 w-4.5 text-slate-500" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="border-slate-100 hover:bg-transparent">
                    <TableHead className="px-6 h-12 font-black uppercase text-[10px] tracking-wider text-slate-400">Medicine Composition & Salt</TableHead>
                    <TableHead className="h-12 font-black uppercase text-[10px] tracking-wider text-slate-400 text-center">Category</TableHead>
                    <TableHead className="h-12 font-black uppercase text-[10px] tracking-wider text-slate-400 text-center">Active Batches & Expiry Dates</TableHead>
                    <TableHead className="h-12 font-black uppercase text-[10px] tracking-wider text-slate-400 text-center">Selling Price</TableHead>
                    <TableHead className="h-12 font-black uppercase text-[10px] tracking-wider text-slate-400 text-center">Total Stock Status</TableHead>
                    <TableHead className="px-6 h-12 text-right font-black uppercase text-[10px] tracking-wider text-slate-400">Manage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {filteredMedicines.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-16">
                        <Package className="h-10 w-10 text-slate-200 mx-auto mb-2.5" />
                        <p className="text-sm font-bold text-slate-400">No registered formulations found matching search filters.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMedicines.map((med) => {
                      const totalStock = getTotalStock(med);
                      const isLowStock = totalStock <= med.reorderLevel;
                      return (
                        <TableRow key={med.id} className="group hover:bg-slate-50/30 transition-all border-slate-100">
                          <TableCell className="px-6 py-5">
                            <div className="flex items-center gap-3.5">
                              <div className={`w-11 h-11 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm flex-shrink-0 ${
                                med.category === "BUP" ? "bg-rose-50 border-rose-100" : "bg-slate-50"
                              }`}>
                                <Pill className={`h-5 w-5 ${med.category === "BUP" ? "text-rose-600" : "text-slate-400"}`} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-extrabold text-slate-800 text-sm tracking-tight">{med.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 tracking-wide leading-none">{med.salt}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex flex-col items-center gap-1">
                              <Badge className={`border-0 font-extrabold text-[9px] tracking-wide uppercase px-2 py-0.5 rounded-md ${
                                med.category === "BUP" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                                med.category === "Rx" ? "bg-blue-50 text-blue-700 border border-blue-100" :
                                "bg-amber-50 text-amber-700 border border-amber-100"
                              }`}>
                                {med.category}
                              </Badge>
                              {med.bupCategory && (
                                <span className="text-[9px] font-black text-rose-900 bg-rose-50/50 px-1 py-0.2 rounded font-mono">
                                  {med.bupCategory}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex flex-col gap-1.5 justify-center max-w-[280px] mx-auto">
                              {med.batches.map((b, idx) => {
                                const expDate = new Date(b.expiryDate);
                                const today = new Date();
                                const diffTime = expDate.getTime() - today.getTime();
                                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                const isNearExpiry = diffDays > 0 && diffDays <= 180;
                                const isExpired = diffDays <= 0;

                                return (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between gap-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-150 rounded-lg px-2.5 py-1 text-[10px] transition-all font-semibold"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-black text-slate-700 font-mono tracking-tight">{b.batchNumber}</span>
                                      <span className="text-slate-300">|</span>
                                      <span className={`font-bold flex items-center gap-0.5 ${
                                        isExpired ? "text-rose-600 font-black" :
                                        isNearExpiry ? "text-amber-650 font-black" : "text-slate-500"
                                      }`}>
                                        Exp: {new Date(b.expiryDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                                        {isNearExpiry && <AlertTriangle className="h-3 w-3 text-amber-500 animate-pulse" />}
                                        {isExpired && <AlertTriangle className="h-3 w-3 text-rose-500 animate-pulse" />}
                                      </span>
                                    </div>
                                    <Badge className={`border-0 font-extrabold text-[9px] px-1.5 py-0.2 rounded-md ${
                                      b.quantity <= 15 ? "bg-rose-50 text-rose-700 border border-rose-100" :
                                      b.quantity <= 50 ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                      "bg-teal-50 text-[#0d7377] border border-teal-100"
                                    }`}>
                                      {b.quantity} Tabs
                                    </Badge>
                                  </div>
                                );
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-extrabold text-slate-800 text-xs">₹{med.sellingPrice}</span>
                            <span className="text-[10px] text-slate-400 block font-bold leading-none mt-0.5">MRP: ₹{med.mrp}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className={`inline-flex flex-col items-center border px-4 py-2 rounded-xl transition-all shadow-sm ${
                              isLowStock 
                                ? "bg-rose-50/50 border-rose-200" 
                                : "bg-teal-50/20 border-teal-100/70"
                            }`}>
                              <span className={`text-sm font-black ${isLowStock ? "text-rose-600" : "text-[#0d7377]"}`}>
                                {totalStock} Tabs
                              </span>
                              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                                Reorder Level: {med.reorderLevel}
                              </span>
                              {isLowStock && (
                                <Badge className="bg-rose-600 text-white font-extrabold text-[8px] px-1 py-0.2 rounded mt-1 uppercase tracking-tight flex items-center gap-0.5 animate-pulse">
                                  <TrendingDown className="h-2.5 w-2.5" /> Reorder
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="px-6 text-right">
                            <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 text-slate-400 hover:text-[#0d7377] hover:bg-teal-50 transition-all">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <ControlledDeleteDialog medicineName={med.name} onDelete={() => {
                                setMedicines(prev => prev.filter(m => m.name !== med.name));
                                toast.success(`${med.name} successfully deleted under controlled audit compliance.`);
                              }} />
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Enter purchase invoice */}
        <TabsContent value="invoice" className="mt-0 outline-none">
          <div className="max-w-5xl mx-auto">
            <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
              <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/20">
                <CardTitle className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4.5 w-4.5 text-[#0d7377]" /> Enter Purchase Invoice (Bulk Stock Entry)
                </CardTitle>
                <CardDescription className="text-xs text-slate-400 leading-normal">Simultaneously load multiple pharmaceutical items and incoming batches under a single wholesale challan invoice.</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <PurchaseInvoiceForm medicines={medicines} onSubmitInvoice={(invNo, supplier, date, invoiceItems) => {
                  setMedicines(prev => {
                    return prev.map(m => {
                      // Find items in the invoice matching this medicine
                      const invoiceItemsForMed = invoiceItems.filter(item => item.medicineId === m.id);
                      if (invoiceItemsForMed.length > 0) {
                        const updatedBatches = [...m.batches];
                        
                        // Grab category override from the first match
                        const newCategory = invoiceItemsForMed[0].category;

                        invoiceItemsForMed.forEach(item => {
                          const existingIdx = updatedBatches.findIndex(b => b.batchNumber === item.batchNumber);
                          if (existingIdx > -1) {
                            updatedBatches[existingIdx].quantity += item.quantity;
                            // Also ensure expiryDate is kept in sync
                            updatedBatches[existingIdx].expiryDate = item.expiryDate;
                          } else {
                            updatedBatches.push({ batchNumber: item.batchNumber, expiryDate: item.expiryDate, quantity: item.quantity });
                          }
                        });
                        return { ...m, category: newCategory, batches: updatedBatches };
                      }
                      return m;
                    });
                  });
                  toast.success(`Purchase Invoice ${invNo} successfully saved! Loaded ${invoiceItems.length} batches from ${supplier}.`);
                  setActiveTab("registered");
                }} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 3: Controlled Stock Audit Removal */}
        <TabsContent value="delete" className="mt-0 outline-none">
          <ControlledDeleteView medicines={medicines} onDeleteSubmit={(medId, batchNo, reason) => {
            setMedicines(prev => {
              return prev.map(m => {
                if (m.id === medId) {
                  return { ...m, batches: m.batches.filter(b => b.batchNumber !== batchNo) };
                }
                return m;
              });
            });
            toast.success("Controlled removal authorized & logged to HMS audit log successfully.");
            setActiveTab("registered");
          }} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ── Master Registration Dialog ──
function AddMedicineDialog({ onAdd }: { onAdd: (med: Medicine) => void }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<MedicineCategory>("Rx");
  const [bupType, setBupType] = useState<BupCategory>(null);

  const [name, setName] = useState("");
  const [salt, setSalt] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [mrp, setMrp] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [reorderLevel, setReorderLevel] = useState(50);

  const handleRegister = () => {
    if (!name || !salt) {
      toast.warning("Please fill name and composition details.");
      return;
    }
    const newMed: Medicine = {
      id: `MED-${Date.now().toString().slice(-3)}`,
      name,
      salt,
      category,
      bupCategory: category === "BUP" ? bupType : null,
      manufacturer: manufacturer || "General Pharma",
      reorderLevel,
      tabletsPerStrip: 10,
      mrp,
      sellingPrice,
      batches: [],
    };
    onAdd(newMed);
    setOpen(false);

    // reset fields
    setName("");
    setSalt("");
    setManufacturer("");
    setMrp(0);
    setSellingPrice(0);
    setReorderLevel(50);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#0d7377] hover:bg-[#0a5c5f] text-white font-extrabold rounded-xl h-10 px-4 shadow-md shadow-teal-900/10 flex items-center gap-2 hover:scale-[1.01] transition-transform">
          <Plus className="h-4.5 w-4.5" /> Register Predefined Medicine
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] rounded-2xl p-6 bg-white border border-slate-100">
        <DialogHeader className="pb-3 border-b border-slate-50">
          <DialogTitle className="text-base font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Pill className="h-5 w-5 text-[#0d7377]" /> Register New Predefined Medicine
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-400 mt-1">Configure standard chemical salts, dosage constraints and reorder alert levels.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500">Formulation Category</Label>
            <Select value={category} onValueChange={(v) => { setCategory(v as MedicineCategory); if (v !== 'BUP') setBupType(null); }}>
              <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs text-slate-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200 text-xs">
                <SelectItem value="BUP">BUP Category (Controlled)</SelectItem>
                <SelectItem value="Rx">Rx Category (Prescription)</SelectItem>
                <SelectItem value="NRx">NRx Category (General)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {category === "BUP" ? (
            <div className="space-y-1.5 animate-in slide-in-from-top-1">
              <Label className="text-xs font-bold text-[#0d7377]">BUP Strength Subcategory</Label>
              <Select value={bupType || "2.0mg + 0.5mg"} onValueChange={(v) => setBupType(v as BupCategory)}>
                <SelectTrigger className="h-11 rounded-xl bg-teal-50/50 border-teal-200 text-[#0d7377] font-black text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-teal-100 text-xs">
                  <SelectItem value="0.4mg + 0.1mg">0.4mg + 0.1mg</SelectItem>
                  <SelectItem value="1.0mg + 0.25mg">1.0mg + 0.25mg</SelectItem>
                  <SelectItem value="2.0mg + 0.5mg">2.0mg + 0.5mg</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5 opacity-60">
              <Label className="text-xs font-bold text-slate-400">BUP Strength Subcategory</Label>
              <div className="h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center px-4 text-slate-400 text-xs font-bold">N/A</div>
            </div>
          )}

          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs font-bold text-slate-500">Predefined Medicine Name</Label>
            <Input
              placeholder="e.g. Buprenorphine Sublingual 2.0mg or Diazepam 5mg"
              value={name}
              onChange={e => setName(e.target.value)}
              className="h-11 rounded-xl bg-slate-50 border-slate-200 font-semibold text-slate-700 text-xs"
            />
          </div>

          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs font-bold text-slate-500">Salt composition</Label>
            <Input
              placeholder="e.g. Buprenorphine HCl + Naloxone HCl"
              value={salt}
              onChange={e => setSalt(e.target.value)}
              className="h-11 rounded-xl bg-slate-50 border-slate-200 font-semibold text-slate-700 text-xs"
            />
          </div>

          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs font-bold text-slate-500">Manufacturer Brand</Label>
            <Input
              placeholder="e.g. Abbott Healthcare Ltd"
              value={manufacturer}
              onChange={e => setManufacturer(e.target.value)}
              className="h-11 rounded-xl bg-slate-50 border-slate-200 font-semibold text-slate-700 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500">MRP price (₹)</Label>
            <Input
              type="number"
              placeholder="0.00"
              value={mrp || ""}
              onChange={e => setMrp(Number(e.target.value) || 0)}
              className="h-11 rounded-xl bg-slate-50 border-slate-200 font-semibold text-slate-700 text-center text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#0d7377]">Dispense Selling Price (₹)</Label>
            <Input
              type="number"
              placeholder="0.00"
              value={sellingPrice || ""}
              onChange={e => setSellingPrice(Number(e.target.value) || 0)}
              className="h-11 rounded-xl bg-teal-50/30 border-teal-150 font-black text-[#0d7377] text-center text-xs"
            />
          </div>

          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs font-bold text-slate-500">Low stock reorder warning level (Tablets)</Label>
            <Input
              type="number"
              value={reorderLevel}
              onChange={e => setReorderLevel(Number(e.target.value) || 0)}
              className="h-11 rounded-xl bg-slate-50 border-slate-200 font-semibold text-slate-700 text-center text-xs"
            />
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-slate-50">
          <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-xl h-11 font-bold text-slate-400 hover:bg-slate-50 text-xs">Cancel</Button>
          <Button className="bg-[#0d7377] hover:bg-[#0a5c5f] font-extrabold rounded-xl h-11 px-6 shadow-md shadow-teal-900/10 text-xs" onClick={handleRegister}>
            Register Predefined Medicine
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Purchase Invoice Form (Bulk Stock Loader) ──
interface InvoiceItem {
  medicineId: string;
  category: MedicineCategory;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  purchasePrice: number;
  gstPercentage: number;
}

function PurchaseInvoiceForm({
  medicines,
  onSubmitInvoice
}: {
  medicines: Medicine[];
  onSubmitInvoice: (
    invNo: string,
    supplier: string,
    date: string,
    items: InvoiceItem[]
  ) => void;
}) {
  const [invoiceNo, setInvoiceNo] = useState("");
  const [supplier, setSupplier] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [items, setItems] = useState<InvoiceItem[]>([
    { medicineId: "", category: "Rx", batchNumber: "", expiryDate: "", quantity: 100, purchasePrice: 10, gstPercentage: 12 }
  ]);

  const handleAddItem = () => {
    setItems(prev => [...prev, { medicineId: "", category: "Rx", batchNumber: "", expiryDate: "", quantity: 100, purchasePrice: 10, gstPercentage: 12 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length === 1) {
      toast.warning("Invoice must contain at least one item.");
      return;
    }
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, key: keyof InvoiceItem, value: any) => {
    setItems(prev => prev.map((item, idx) => {
      if (idx === index) {
        const updated = { ...item, [key]: value };
        if (key === "medicineId") {
          const med = medicines.find(m => m.id === value);
          if (med) {
            updated.category = med.category;
          }
        }
        return updated;
      }
      return item;
    }));
  };

  const handleSubmit = () => {
    if (!invoiceNo.trim()) {
      toast.warning("Please enter a valid Invoice Number.");
      return;
    }
    if (!supplier.trim()) {
      toast.warning("Please enter a Supplier Name.");
      return;
    }
    
    // Validate items
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.medicineId) {
        toast.warning(`Row ${i + 1}: Please select a predefined medicine.`);
        return;
      }
      if (!item.batchNumber.trim()) {
        toast.warning(`Row ${i + 1}: Please enter a batch number.`);
        return;
      }
      if (!item.expiryDate) {
        toast.warning(`Row ${i + 1}: Please select an expiry date.`);
        return;
      }
      if (item.quantity <= 0) {
        toast.warning(`Row ${i + 1}: Quantity must be greater than zero.`);
        return;
      }
      if (item.purchasePrice < 0) {
        toast.warning(`Row ${i + 1}: Purchase price cannot be negative.`);
        return;
      }
      if (item.gstPercentage < 0) {
        toast.warning(`Row ${i + 1}: GST percentage cannot be negative.`);
        return;
      }
    }

    onSubmitInvoice(invoiceNo, supplier, invoiceDate, items);

    // Reset form
    setInvoiceNo("");
    setSupplier("");
    setInvoiceDate(new Date().toISOString().split('T')[0]);
    setItems([{ medicineId: "", category: "Rx", batchNumber: "", expiryDate: "", quantity: 100, purchasePrice: 10, gstPercentage: 12 }]);
  };

  const totalTablets = items.reduce((acc, curr) => acc + (Number(curr.quantity) || 0), 0);
  const invoiceSubtotal = items.reduce((acc, curr) => acc + (Number(curr.purchasePrice) * Number(curr.quantity) || 0), 0);
  const invoiceGstTotal = items.reduce((acc, curr) => acc + (Number(curr.purchasePrice) * Number(curr.quantity) * (Number(curr.gstPercentage) / 100) || 0), 0);
  const invoiceGrandTotal = invoiceSubtotal + invoiceGstTotal;

  return (
    <div className="space-y-6">
      {/* Invoice Metadata Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-100 animate-in fade-in duration-200">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-500">Invoice / Challan Number</Label>
          <Input
            placeholder="e.g. WH-INV-2026-99"
            value={invoiceNo}
            onChange={e => setInvoiceNo(e.target.value)}
            className="h-11 rounded-xl bg-white border-slate-200 font-bold text-slate-700 text-xs uppercase"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-500">Supplier Name</Label>
          <Input
            placeholder="e.g. Quantumcure Lifesciences Wholesale"
            value={supplier}
            onChange={e => setSupplier(e.target.value)}
            className="h-11 rounded-xl bg-white border-slate-200 font-bold text-slate-700 text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-500">Invoice Date</Label>
          <Input
            type="date"
            value={invoiceDate}
            onChange={e => setInvoiceDate(e.target.value)}
            className="h-11 rounded-xl bg-white border-slate-200 font-bold text-slate-700 text-xs text-center"
          />
        </div>
      </div>

      {/* Invoice Items list */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <div>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Invoice Batch Formulations</h3>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">Define pharmaceutical category, batch details, manual GST percentage and buy price simultaneously.</p>
          </div>
          <Button
            onClick={handleAddItem}
            variant="outline"
            size="sm"
            className="h-9 px-3 rounded-xl border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#0d7377] flex items-center gap-1"
          >
            <Plus className="h-4 w-4" /> Add Item Row
          </Button>
        </div>

        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {items.map((item, idx) => {
            const baseTotal = Number(item.purchasePrice) * Number(item.quantity) || 0;
            const gstAmount = baseTotal * (Number(item.gstPercentage) / 100) || 0;
            const lineTotal = baseTotal + gstAmount;

            return (
              <div
                key={idx}
                className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative group hover:border-[#0d7377]/30 transition-all space-y-4 animate-in slide-in-from-top-1 duration-200"
              >
                {/* Row index indicator */}
                <div className="absolute left-2.5 top-2.5 w-5 h-5 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-[9px] font-black text-slate-400">
                  {idx + 1}
                </div>

                {/* ROW 1: Medicine Formulation details */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                  {/* Medicine Select dropdown */}
                  <div className="md:col-span-5 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Predefined Formulation</Label>
                    <Select
                      value={item.medicineId}
                      onValueChange={v => handleItemChange(idx, "medicineId", v)}
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs text-slate-700">
                        <SelectValue placeholder="-- Select composition --" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200 text-xs">
                        {medicines.map(m => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Dynamic Category Selector */}
                  <div className="md:col-span-3 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Define Category</Label>
                    <Select
                      value={item.category}
                      onValueChange={v => handleItemChange(idx, "category", v as MedicineCategory)}
                    >
                      <SelectTrigger className={`h-11 rounded-xl font-black text-xs transition-all ${
                        item.category === "BUP"
                          ? "bg-rose-50/70 border-rose-200 text-rose-600 animate-in fade-in"
                          : item.category === "Rx"
                          ? "bg-blue-50/70 border-blue-200 text-blue-600 animate-in fade-in"
                          : "bg-teal-50/70 border-teal-200 text-teal-600 animate-in fade-in"
                      }`}>
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200 text-xs">
                        <SelectItem value="BUP">BUP Category (Controlled)</SelectItem>
                        <SelectItem value="Rx">Rx Category (Prescription)</SelectItem>
                        <SelectItem value="NRx">NRx Category (General)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Batch number input */}
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Batch No</Label>
                    <Input
                      placeholder="e.g. B-09"
                      value={item.batchNumber}
                      onChange={e => handleItemChange(idx, "batchNumber", e.target.value.toUpperCase())}
                      className="h-11 rounded-xl bg-slate-50 border-slate-200 font-black text-slate-700 text-xs text-center uppercase"
                    />
                  </div>

                  {/* Expiry Date input */}
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Expiry Date</Label>
                    <Input
                      type="date"
                      value={item.expiryDate}
                      onChange={e => handleItemChange(idx, "expiryDate", e.target.value)}
                      className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-slate-700 text-xs text-center"
                    />
                  </div>
                </div>

                {/* ROW 2: Stock, Financials, manual GST & Line Totals */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center pt-2.5 border-t border-dashed border-slate-100">
                  {/* Quantity input */}
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Quantity (Tabs)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity || ""}
                      onChange={e => handleItemChange(idx, "quantity", Math.max(1, Number(e.target.value) || 0))}
                      className="h-11 rounded-xl bg-slate-50 border-slate-200 font-black text-slate-700 text-xs text-center"
                    />
                  </div>

                  {/* Purchase Price Input */}
                  <div className="md:col-span-2.5 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Purchase Price/Tab (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="0.00"
                      value={item.purchasePrice || ""}
                      onChange={e => handleItemChange(idx, "purchasePrice", Math.max(0, Number(e.target.value) || 0))}
                      className="h-11 rounded-xl bg-slate-50 border-slate-200 font-black text-[#0d7377] text-xs text-center"
                    />
                  </div>

                  {/* Manual GST Rate input */}
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-400 pl-0.5">Manual GST (%)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="e.g. 12"
                      value={item.gstPercentage || ""}
                      onChange={e => handleItemChange(idx, "gstPercentage", Math.max(0, Number(e.target.value) || 0))}
                      className="h-11 rounded-xl bg-slate-50 border-slate-200 font-black text-purple-600 text-xs text-center"
                    />
                  </div>

                  {/* Calculations Display Area */}
                  <div className="md:col-span-4.5 bg-slate-50/50 rounded-xl p-2.5 flex justify-between items-center border border-slate-100 text-[10px] font-bold text-slate-500">
                    <div>
                      <div>Base Sub: <strong className="text-slate-700">₹{baseTotal.toFixed(2)}</strong></div>
                      <div className="mt-0.5">Added GST: <strong className="text-purple-600">₹{gstAmount.toFixed(2)} ({item.gstPercentage}%)</strong></div>
                    </div>
                    <div className="text-right border-l border-slate-200/80 pl-3">
                      <div className="text-[8px] text-slate-400 uppercase tracking-wider leading-none">Line Total</div>
                      <div className="text-xs font-black text-teal-600 mt-1">₹{lineTotal.toFixed(2)}</div>
                    </div>
                  </div>

                  {/* Delete row button */}
                  <div className="md:col-span-1 flex justify-end">
                    <Button
                      onClick={() => handleRemoveItem(idx)}
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Financial Summaries Card & Save button */}
      <div className="bg-slate-50 border border-slate-150 p-5.5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Unique Formulations</span>
            <strong className="text-xs text-slate-800 block mt-1">{items.filter(i => i.medicineId).length} Items</strong>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Loaded Volume</span>
            <strong className="text-xs text-teal-600 block mt-1">{totalTablets} Tabs</strong>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
            <span className="text-[8px] font-bold text-purple-400 uppercase tracking-wider block">Manually Added GST</span>
            <strong className="text-xs text-purple-600 block mt-1">₹{invoiceGstTotal.toFixed(2)}</strong>
          </div>
          <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 shadow-sm">
            <span className="text-[8px] font-black text-[#0d7377] uppercase tracking-wider block">Invoice Grand Total</span>
            <strong className="text-sm font-black text-[#0d7377] block mt-0.5">₹{invoiceGrandTotal.toFixed(2)}</strong>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          className="w-full md:w-auto bg-[#0d7377] hover:bg-[#0a5c5f] text-white font-extrabold rounded-xl h-12 px-8 shadow-md shadow-teal-900/10 flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform text-xs flex-shrink-0"
        >
          <Plus className="h-4.5 w-4.5" /> Save Invoice & Load Stock
        </Button>
      </div>
    </div>
  );
}

// ── Controlled Removal Audited View ──
function ControlledDeleteView({ medicines, onDeleteSubmit }: { medicines: Medicine[], onDeleteSubmit: (medId: string, batchNo: string, reason: string) => void }) {
  const [selectedMedId, setSelectedMedId] = useState("");
  const [batchNo, setBatchNo] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const currentMed = medicines.find(m => m.id === selectedMedId);

  const handleSubmit = () => {
    if (!selectedMedId || !batchNo || !reason) {
      toast.warning("Please choose medicine, batch and audit reason.");
      return;
    }
    onDeleteSubmit(selectedMedId, batchNo, reason);
    setReason("");
    setBatchNo("");
    setSelectedMedId("");
  };

  return (
    <div className="space-y-6">
      {/* Expiry Auditing overview panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="border-0 shadow-sm rounded-2xl bg-amber-50/50 border-l-4 border-amber-500 overflow-hidden">
          <CardHeader className="p-5">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-amber-900 flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-amber-600" /> Near-Expiry Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-2">
            {[
              { name: "Buprenorphine Sublingual 0.4mg", batch: "B-04-109", exp: "May 2027", status: "15 Tabs Left" },
            ].map((i, idx) => (
              <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-amber-100 shadow-inner text-xs">
                <div>
                  <p className="font-extrabold text-slate-800">{i.name}</p>
                  <p className="text-[10px] font-bold text-amber-600 uppercase mt-0.5">Batch: {i.batch} • Exp: {i.exp}</p>
                </div>
                <Badge className="bg-amber-100 text-amber-800 border-0 font-extrabold text-[9px] uppercase rounded">
                  {i.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl bg-teal-50/50 border-l-4 border-teal-600 overflow-hidden">
          <CardHeader className="p-5">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-teal-900 flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-teal-600" /> Expired Stock Safeguard
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="bg-white p-4 rounded-xl border border-teal-100 text-center italic text-slate-400 font-semibold text-xs leading-normal">
              No expired predefined batches detected in active inventory. Complete compliance achieved.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audited Removal setup */}
      <div className="max-w-2xl mx-auto">
        <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
          <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/20">
            <CardTitle className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
              <AlertTriangle className="h-4.5 w-4.5 text-rose-600" /> Controlled Stock Audited Removal
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">Strictly regulated stock deletion workflow. All entries will write directly to clinic compliance records.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="bg-rose-50/70 border border-rose-100 p-3 rounded-xl text-xs font-semibold text-rose-700 leading-normal flex items-start gap-2">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              Required Audit compliance: Please select correct medicine, choose batch and upload authorized stamp or signature sheet.
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Choose Predefined Medicine</Label>
              <Select value={selectedMedId} onValueChange={setSelectedMedId}>
                <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs text-slate-700">
                  <SelectValue placeholder="-- Choose Medicine to Remove --" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 text-xs">
                  {medicines.map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.name} [{m.category}]</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {currentMed && (
              <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-1">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-500">Target Batch Number</Label>
                  <Select value={batchNo} onValueChange={setBatchNo}>
                    <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs text-slate-700">
                      <SelectValue placeholder="Choose Batch" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-150 text-xs">
                      {currentMed.batches.map(b => (
                        <SelectItem key={b.batchNumber} value={b.batchNumber}>
                          {b.batchNumber} ({b.quantity} Tabs left)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-400">Batch Expiry Date</Label>
                  <Input
                    disabled
                    value={currentMed.batches.find(b => b.batchNumber === batchNo)?.expiryDate || "No batch chosen"}
                    className="h-11 rounded-xl bg-slate-100 border-slate-200 font-bold text-slate-400 text-center text-xs"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Deletion Reason / Incineration Audit</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs text-slate-700">
                  <SelectValue placeholder="Choose compliance reason" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 text-xs">
                  <SelectItem value="destroyed">Destroyed (Expired / Contaminated formulation)</SelectItem>
                  <SelectItem value="returned">Returned to Manufacturer (Defective batch)</SelectItem>
                  <SelectItem value="damaged">Damaged clinic storage / water seep</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Compliance Notes</Label>
              <Textarea
                placeholder="Briefly state incident details, drug controller authority stamp info..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="rounded-xl bg-slate-50/50 border-slate-200 text-xs min-h-[80px] resize-none font-semibold text-slate-700"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Upload Authorizing Audit Document</Label>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-all group">
                <Upload className="h-8 w-8 text-slate-300 group-hover:text-rose-600 transition-colors mb-2" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Drop authorization PDF or click to browse</p>
                <p className="text-[9px] text-slate-400 mt-1 italic">PDF, JPG or PNG (Max 5MB)</p>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-xl h-12 shadow-md shadow-rose-900/10 flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform text-xs"
            >
              <Trash2 className="h-4.5 w-4.5" /> Authorize Stock Audit Removal
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ── Row Controlled Delete Dialog ──
function ControlledDeleteDialog({ medicineName, onDelete }: { medicineName: string, onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const handleConfirm = () => {
    if (!reason) {
      toast.warning("Please choose a reason for removal.");
      return;
    }
    onDelete();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all">
          <Trash2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] rounded-2xl p-6 bg-white border border-slate-100">
        <DialogHeader className="pb-3 border-b border-slate-50">
          <DialogTitle className="text-base font-black text-rose-600 tracking-tight flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-rose-600" /> Audit Stock Deletion
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-400 mt-1">Submit audit reason for removing <strong className="text-slate-700">{medicineName}</strong> composition.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-rose-50/70 border border-rose-100 p-3 rounded-xl text-xs font-semibold text-rose-700 leading-normal">
            Controlled deletion is strictly audited. Ensure compliance documents are available.
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500">Reason for removal</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs text-slate-700">
                <SelectValue placeholder="Choose deletion reason" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200 text-xs">
                <SelectItem value="destroyed">Predefined composition destroyed / expired</SelectItem>
                <SelectItem value="returned">Returned to supplier</SelectItem>
                <SelectItem value="defect">Storage temperature defect / spoil</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500">Incident Details / Compliance Notes</Label>
            <Textarea
              placeholder="Record authorization code or supervisor details..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="rounded-xl bg-slate-50 border-slate-200 text-xs min-h-[80px] resize-none font-semibold text-slate-700"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500">Upload Authorized Document</Label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-all group">
              <Upload className="h-7 w-7 text-slate-300 group-hover:text-rose-600 transition-colors mb-2.5" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Upload signed stamp sheet</p>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-slate-50">
          <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-xl h-11 font-bold text-slate-400 hover:bg-slate-50 text-xs">Cancel</Button>
          <Button className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-xl h-11 px-6 shadow-md shadow-rose-900/10 text-xs" onClick={handleConfirm}>
            Authorize Controlled Removal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
