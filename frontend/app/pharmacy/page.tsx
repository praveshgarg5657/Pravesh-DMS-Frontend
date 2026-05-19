"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  getQueueStatus,
  transitionVisitStage,
  type QueueItem,
} from "@/lib/hms-api";
import { toast } from "sonner";
import { navigate } from "@/lib/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Calendar,
  AlertTriangle,
  TrendingUp,
  ChevronRight,
  Pill,
  Package,
  FileText,
  Boxes,
  PrinterIcon,
  Eye,
  IndianRupee,
  CheckCircle2,
} from "lucide-react";

// ── helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(name: string) {
  const colors = [
    "bg-emerald-500",
    "bg-blue-500",
    "bg-violet-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-teal-500",
    "bg-cyan-500",
    "bg-fuchsia-500",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  return colors[hash % colors.length];
}

// ── Near-expiry mock data ─────────────────────────────────────────────────────

const nearExpiryData = {
  alerts: 9,
  expired: 9,
  critical: 0,
  warning: 0,
  watch: 0,
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function PharmacyDashboard() {
  const { accessToken } = useAuth();
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowUpDialogOpen, setIsFollowUpDialogOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null
  );
  const [followUpDate, setFollowUpDate] = useState("");
  const [dispensedToday] = useState(0);

  const fetchQueue = async () => {
    if (!accessToken) return;
    try {
      const data = await getQueueStatus(accessToken);
      const pharmacyQueue = data.items.filter(
        (item) => item.current_stage === "pharmacy"
      );
      setQueueItems(pharmacyQueue);
    } catch (error) {
      console.error("Failed to fetch queue", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 10000);
    return () => clearInterval(interval);
  }, [accessToken]);

  const openFollowUpDialog = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setFollowUpDate("");
    setIsFollowUpDialogOpen(true);
  };

  const handleCompleteVisit = async () => {
    if (!accessToken || !selectedSessionId) return;
    try {
      await transitionVisitStage(accessToken, selectedSessionId, "completed");
      toast.success("Medications dispensed and visit completed!");
      setIsFollowUpDialogOpen(false);
      setSelectedSessionId(null);
      fetchQueue();
    } catch {
      toast.error("Failed to complete visit");
    }
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // KPI Cards config
  const kpiCards = [
    {
      label: "Pending Dispense",
      value: queueItems.length,
      icon: (
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
          <Clock className="h-5 w-5 text-orange-500" />
        </div>
      ),
      accent: "bg-orange-400",
      trend: null,
    },
    {
      label: "Dispensed Today",
      value: dispensedToday,
      icon: (
        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
        </div>
      ),
      accent: "bg-emerald-500",
      trend: "+15% from last week",
    },
    {
      label: "Low Stock Items",
      value: nearExpiryData.expired > 0 ? 1 : 0,
      icon: (
        <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center">
          <AlertTriangle className="h-5 w-5 text-rose-500" />
        </div>
      ),
      accent: "bg-rose-500",
      trend: null,
    },
    {
      label: "Today's Revenue",
      value: "Rs. 0",
      icon: (
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
          <IndianRupee className="h-5 w-5 text-blue-500" />
        </div>
      ),
      accent: "bg-blue-500",
      trend: null,
    },
  ];

  // Quick actions config
  const quickActions = [
    {
      title: "Prescription Queue",
      desc: "View all pending prescriptions",
      icon: <Pill className="h-5 w-5 text-teal-600" />,
      iconBg: "bg-teal-50",
      href: "/pharmacy/prescription-queue",
      primary: false,
    },
    {
      title: "Manage Inventory",
      desc: "Stock levels and medicine management",
      icon: <Boxes className="h-5 w-5 text-teal-600" />,
      iconBg: "bg-teal-50",
      href: "/pharmacy/inventory",
      primary: false,
    },
    {
      title: "Invoice History",
      desc: "View past invoices and payments",
      icon: <FileText className="h-5 w-5 text-teal-600" />,
      iconBg: "bg-teal-50",
      href: "/pharmacy/dispense-data",
      primary: false,
    },
    {
      title: "Dispense Next",
      desc:
        queueItems.length > 0 ? queueItems[0].patient_name : "No patients",
      icon: <Pill className="h-5 w-5 text-white" />,
      iconBg: "bg-white/20",
      href: null,
      primary: true,
      onClick: () => {
        if (queueItems.length > 0) {
          window.location.href = `/pharmacy/dispense/${queueItems[0].session_id}`;
        } else {
          toast.info("No patients in queue");
        }
      },
    },
  ];

  // Near-expiry status blocks
  const expiryBlocks = [
    {
      label: "EXPIRED",
      sub: "Remove immediately",
      value: nearExpiryData.expired,
      dot: "bg-red-500",
      bg: "bg-red-50",
      textColor: "text-red-600",
    },
    {
      label: "CRITICAL",
      sub: "Within 7 days",
      value: nearExpiryData.critical,
      dot: "bg-orange-400",
      bg: "bg-white",
      textColor: "text-slate-800",
    },
    {
      label: "WARNING",
      sub: "Within 30 days",
      value: nearExpiryData.warning,
      dot: "bg-amber-400",
      bg: "bg-white",
      textColor: "text-slate-800",
    },
    {
      label: "WATCH",
      sub: "Within 90 days",
      value: nearExpiryData.watch,
      dot: "bg-slate-300",
      bg: "bg-white",
      textColor: "text-slate-800",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 pb-20">

        {/* ── Header ── */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
              Pharmacy Dashboard
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              Manage prescriptions and inventory
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <Clock className="h-4 w-4" />
            <span>{today}</span>
          </div>
        </div>

        {/* ── KPI Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {kpiCards.map((card, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* coloured top bar */}
              <div className={`h-1 w-full ${card.accent}`} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-2xl font-bold text-slate-800">
                      {card.value}
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">{card.label}</p>
                  </div>
                  {card.icon}
                </div>
                {card.trend && (
                  <div className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                    <TrendingUp className="h-3 w-3" />
                    <span>{card.trend}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ── Prescription Queue + Quick Actions ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Prescription Queue */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Prescription Queue
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Patients waiting for medicine dispense
                </p>
              </div>
              <button
                onClick={() => navigate("/pharmacy/prescription-queue")}
                className="flex items-center gap-1 text-sm font-medium text-[#0d7377] hover:underline"
              >
                View All <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-50">
              {isLoading ? (
                <div className="py-16 text-center text-sm text-slate-400">
                  Loading…
                </div>
              ) : queueItems.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Clock className="h-7 w-7 text-slate-200" />
                  </div>
                  <p className="text-slate-400 text-sm font-medium">
                    Queue is currently empty
                  </p>
                </div>
              ) : (
                queueItems.map((item) => (
                  <button
                    key={item.session_id}
                    onClick={() => { window.location.href = `/pharmacy/dispense/${item.session_id}`; }}
                    className="w-full flex items-center justify-between px-6 py-4 hover:bg-teal-50/50 transition-colors group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div
                        className={`w-9 h-9 rounded-full ${getAvatarColor(item.patient_name)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        {getInitials(item.patient_name)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm group-hover:text-[#0d7377] transition-colors">
                          {item.patient_name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.patient_id ?? "—"} | 0 medicines
                        </p>
                      </div>
                    </div>
                    {/* Open Invoice arrow */}
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-[#0d7377] transition-colors">
                      <span className="hidden sm:inline">Open Invoice</span>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-50">
              <h2 className="font-semibold text-slate-800">Quick Actions</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Common tasks and navigation
              </p>
            </div>
            <div className="p-4 space-y-3">
              {quickActions.map((action, i) =>
                action.primary ? (
                  <button
                    key={i}
                    onClick={action.onClick}
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-[#0d7377] hover:bg-[#0a5c5f] text-white transition-colors text-left"
                  >
                    <div className={`w-9 h-9 rounded-lg ${action.iconBg} flex items-center justify-center flex-shrink-0`}>
                      {action.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{action.title}</p>
                      <p className="text-xs text-white/70">{action.desc}</p>
                    </div>
                  </button>
                ) : (
                  <button
                    key={i}
                    onClick={() => action.href && navigate(action.href)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left border border-slate-100"
                  >
                    <div className={`w-9 h-9 rounded-lg ${action.iconBg} border border-teal-100 flex items-center justify-center flex-shrink-0`}>
                      {action.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">
                        {action.title}
                      </p>
                      <p className="text-xs text-slate-400">{action.desc}</p>
                    </div>
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* ── Near Expiry Medicines ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Section header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-slate-800">
                    Near Expiry Medicines
                  </h2>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
                    {nearExpiryData.alerts} alerts
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Medicines approaching expiry date
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("/pharmacy/inventory")}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                <Eye className="h-4 w-4" />
                View Details
              </button>
              <button
                onClick={() => toast.info("Print report coming soon")}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0d7377] text-white text-sm font-medium hover:bg-[#0a5c5f] transition-colors"
              >
                <PrinterIcon className="h-4 w-4" />
                Print Report
              </button>
            </div>
          </div>

          {/* Expiry status blocks */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-100">
            {expiryBlocks.map((block, i) => (
              <div key={i} className={`p-6 ${block.bg}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full ${block.dot}`} />
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">
                    {block.label}
                  </span>
                </div>
                <p className={`text-3xl font-bold ${block.textColor}`}>
                  {block.value}
                </p>
                <p className="text-xs text-slate-400 mt-1">{block.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Low Stock Alert ── */}
        {nearExpiryData.expired > 0 && (
          <div className="bg-amber-50 rounded-2xl border border-amber-200 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-6 py-5">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-amber-800">
                    Low Stock Alert
                  </h3>
                  <p className="text-sm text-amber-700 mt-0.5">
                    1 medicine below reorder level. Please restock soon.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate("/pharmacy/inventory")}
                className="flex-shrink-0 px-4 py-2 rounded-lg border border-amber-300 text-amber-800 text-sm font-medium hover:bg-amber-100 transition-colors"
              >
                View Inventory
              </button>
            </div>
          </div>
        )}

      </div>

      {/* ── Dispense Dialog ── */}
      <Dialog open={isFollowUpDialogOpen} onOpenChange={setIsFollowUpDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-[#0d7377] flex items-center gap-3">
              <Calendar className="h-6 w-6" />
              Complete Visit
            </DialogTitle>
            <DialogDescription className="font-bold text-slate-400">
              Confirm dispensing and schedule the next follow-up call date.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-6">
            <div className="space-y-2">
              <Label
                htmlFor="followup-date"
                className="font-black text-xs uppercase tracking-widest text-slate-500 ml-1"
              >
                Next Follow-Up Date (Optional)
              </Label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0d7377]" />
                <Input
                  id="followup-date"
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="pl-12 h-14 rounded-2xl bg-slate-50 border-slate-200 focus:ring-[#0d7377] font-bold"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-3">
            <Button
              variant="outline"
              onClick={() => setIsFollowUpDialogOpen(false)}
              className="rounded-2xl h-12 px-8 font-bold border-slate-200"
            >
              Cancel
            </Button>
            <Button
              className="bg-[#0d7377] hover:bg-[#0a5c5f] rounded-2xl h-12 px-10 font-black shadow-lg shadow-teal-900/10"
              onClick={handleCompleteVisit}
            >
              Finalize &amp; Dispense
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
