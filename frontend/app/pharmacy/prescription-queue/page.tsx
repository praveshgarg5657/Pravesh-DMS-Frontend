"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { getQueueStatus, type QueueItem } from "@/lib/hms-api";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Clock,
  Search,
  Filter,
  ClipboardList,
  Activity,
  FileText,
  ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";

export default function PrescriptionQueuePage() {
  const { accessToken } = useAuth();
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!accessToken) return;
    getQueueStatus(accessToken)
      .then(data => {
        setQueueItems(data.items.filter(i => i.current_stage === "pharmacy"));
      })
      .finally(() => setIsLoading(false));
  }, [accessToken]);

  const filtered = queueItems.filter(i =>
    i.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.patient_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#0d7377] tracking-tight flex items-center gap-3">
            <ClipboardList className="h-8 w-8" />
            Prescription Queue
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">Verify check-in tickets and generate invoices for patients.</p>
        </div>
        <div className="bg-[#e6f4f1] text-[#0d7377] font-bold px-4 py-2 rounded-lg border border-[#0d7377]/20 shadow-sm flex items-center gap-2">
          <Clock className="h-4 w-4" />
          {queueItems.length} {queueItems.length === 1 ? "Patient" : "Patients"} Waiting
        </div>
      </div>

      <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/30 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-8 px-8">
          <div>
            <CardTitle className="text-2xl font-black text-slate-800 tracking-tight">Active Queue</CardTitle>
            <CardDescription className="font-bold text-slate-400 uppercase text-[10px] tracking-widest mt-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Patient Stream
            </CardDescription>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by Patient Name or File ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-12 h-14 bg-white border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-[#0d7377]/20 font-medium"
              />
            </div>
            <Button variant="outline" className="h-14 w-14 rounded-2xl border-slate-200 flex-shrink-0">
              <Filter className="h-5 w-5 text-slate-500" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filtered.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {filtered.map((item) => (
                <div
                  key={item.session_id}
                  className="flex flex-col md:flex-row items-center justify-between p-8 hover:bg-slate-50/50 transition-all gap-6 group"
                >
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-white to-slate-100 flex items-center justify-center flex-shrink-0 border border-slate-200 shadow-sm group-hover:shadow-md transition-all group-hover:-rotate-3">
                      <User className="h-8 w-8 text-[#0d7377]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-black text-xl text-slate-800 tracking-tight">{item.patient_name}</p>
                        <Badge className="bg-[#0d7377]/5 text-[#0d7377] border-[#0d7377]/10 font-black uppercase text-[10px] tracking-widest px-2 py-0.5 rounded-lg">
                          ID: {item.patient_id.slice(0, 8)}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-tight">
                        <div className="flex items-center gap-2 bg-slate-100/80 text-slate-600 px-3 py-1.5 rounded-xl border border-slate-200/50">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Check-in: {new Date(item.checked_in_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl border border-emerald-100/50">
                          <Activity className="h-3.5 w-3.5" />
                          <span>Waiting</span>
                        </div>
                        <span className="text-slate-400 lowercase italic font-medium">
                          {Math.max(0, Math.round((Date.now() - new Date(item.checked_in_at).getTime()) / 60000))} mins wait
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Open Invoice */}
                  <Button
                    className="flex-shrink-0 bg-[#0d7377] hover:bg-[#0a5c5f] text-white font-black h-14 px-10 rounded-2xl shadow-xl shadow-teal-900/10 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
                    onClick={() => { window.location.href = `/pharmacy/dispense/${item.session_id}`; }}
                  >
                    <FileText className="h-5 w-5" />
                    Open Invoice
                    <ArrowRight className="h-4 w-4 ml-1 opacity-50" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center opacity-40">
              <div className="h-24 w-24 rounded-full bg-slate-100 flex items-center justify-center mb-6">
                <ClipboardList className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">No Pending Prescriptions</h3>
              <p className="text-slate-500 font-medium max-w-[280px] mx-auto mt-2">
                {searchQuery ? `No results for "${searchQuery}"` : "The queue is currently clear."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
