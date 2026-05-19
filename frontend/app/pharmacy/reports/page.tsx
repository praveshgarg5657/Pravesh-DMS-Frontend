"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  Calendar,
  Download,
  Filter,
  TrendingUp,
  PieChart,
  Activity,
  ArrowUpRight,
  ShoppingCart,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PharmacyReportsPage() {
  const [reportType, setReportType] = useState("daily");

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#0d7377] tracking-tight flex items-center gap-3">
            <BarChart3 className="h-8 w-8" />
            Pharmacy Analytics
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">Analyze sales performance and dispensing patterns.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#e6f4f1] text-[#0d7377] font-bold px-4 py-2 rounded-lg border border-[#0d7377]/20 shadow-sm flex items-center gap-2 animate-in fade-in zoom-in-95 duration-300">
             <TrendingUp className="h-4 w-4" />
             Live Analytics
          </div>
          <Button className="bg-[#0d7377] hover:bg-[#0a5c5f] text-white font-black rounded-xl px-8 h-12 shadow-lg shadow-teal-900/10">
            <Download className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="border-0 shadow-sm bg-white p-6 rounded-2xl">
         <div className="flex flex-wrap items-end gap-6">
            <div className="space-y-2">
               <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time Period</Label>
               <div className="flex bg-slate-100 p-1 rounded-xl">
                  {["daily", "weekly", "monthly", "custom"].map((t) => (
                    <button 
                      key={t}
                      onClick={() => setReportType(t)}
                      className={`px-6 py-2 rounded-lg text-xs font-bold capitalize transition-all ${reportType === t ? "bg-white text-[#0d7377] shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                    >
                      {t}
                    </button>
                  ))}
               </div>
            </div>
            {reportType === 'custom' && (
               <div className="flex items-center gap-4 animate-in slide-in-from-left-2">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">From</Label>
                     <Input type="date" className="rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">To</Label>
                     <Input type="date" className="rounded-xl border-slate-200" />
                  </div>
               </div>
            )}
            <div className="ml-auto flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
               <Activity className="h-4 w-4 text-emerald-500" />
               Live Updates Active
            </div>
         </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-4">
         <Card className="border-0 shadow-sm bg-slate-900 text-white overflow-hidden p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Net Revenue</p>
            <div className="flex items-baseline gap-2">
               <p className="text-3xl font-black">₹84,250</p>
               <span className="text-emerald-400 text-xs font-bold flex items-center">
                  <ArrowUpRight className="h-3 w-3" />
                  14%
               </span>
            </div>
         </Card>
         <Card className="border-0 shadow-sm bg-white overflow-hidden p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Avg. Sale/Patient</p>
            <p className="text-3xl font-black text-slate-800">₹450</p>
         </Card>
         <Card className="border-0 shadow-sm bg-white overflow-hidden p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Most Dispensed</p>
            <p className="text-xl font-black text-slate-800">Buprenorphine</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">420 Tablets today</p>
         </Card>
         <Card className="border-0 shadow-sm bg-white overflow-hidden p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Pending Invoices</p>
            <p className="text-3xl font-black text-slate-800">12</p>
         </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <Card className="border-0 shadow-sm bg-white rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between">
               <CardTitle className="text-lg font-black text-slate-800">Category Sales</CardTitle>
               <PieChart className="h-5 w-5 text-slate-300" />
            </CardHeader>
            <CardContent className="p-8">
               <div className="space-y-6">
                  {[
                    { label: "Opiate Blockers", value: 65, color: "bg-[#0d7377]" },
                    { label: "Antipsychotics", value: 20, color: "bg-blue-500" },
                    { label: "Vitamins & Misc", value: 15, color: "bg-amber-500" },
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-2">
                       <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-500">
                          <span>{item.label}</span>
                          <span>{item.value}%</span>
                       </div>
                       <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${item.color}`} style={{ width: `${item.value}%` }}></div>
                       </div>
                    </div>
                  ))}
               </div>
            </CardContent>
         </Card>

         <Card className="border-0 shadow-sm bg-slate-900 text-white rounded-2xl overflow-hidden relative">
            <CardHeader className="border-b border-white/10 flex flex-row items-center justify-between">
               <CardTitle className="text-lg font-black text-white">Efficiency Insights</CardTitle>
               <TrendingUp className="h-5 w-5 text-emerald-400" />
            </CardHeader>
            <CardContent className="p-8">
               <div className="space-y-8">
                  <div>
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Wait Time to Dispense</p>
                     <p className="text-4xl font-black text-emerald-400 tracking-tighter">8.4 <span className="text-xl font-bold">min</span></p>
                     <p className="text-[10px] font-bold text-slate-500 mt-1 italic">-2 min from monthly average</p>
                  </div>
                  <div className="pt-6 border-t border-white/5">
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Fulfillment Rate</p>
                     <p className="text-4xl font-black text-blue-400 tracking-tighter">98.2%</p>
                  </div>
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
