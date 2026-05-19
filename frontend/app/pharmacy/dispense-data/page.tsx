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
  Search,
  Download,
  Filter,
  FileText,
  Clock,
  User,
  Eye,
  CheckCircle2,
  Calendar,
  Pill,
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

export default function DispenseDataPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const mockDispenseLogs = [
    { id: "INV-1001", patient: "Rahul Sharma", file: "F-102", meds: "Buprenorphine x10", date: "2026-04-25", time: "10:30 AM", pharmacist: "John Doe", status: "Success" },
    { id: "INV-1002", patient: "Amit Verma", file: "F-205", meds: "Olanzapine x30", date: "2026-04-25", time: "11:15 AM", pharmacist: "John Doe", status: "Success" },
    { id: "INV-1003", patient: "Sneha Kapur", file: "F-156", meds: "Diazepam x5", date: "2026-04-25", time: "11:45 AM", pharmacist: "Sarah J.", status: "Success" },
    { id: "INV-1004", patient: "Vikram Singh", file: "F-098", meds: "Naltrexone x15", date: "2026-04-24", time: "04:20 PM", pharmacist: "John Doe", status: "Success" },
    { id: "INV-1005", patient: "Priya Das", file: "F-312", meds: "Vitamins x60", date: "2026-04-24", time: "05:10 PM", pharmacist: "Sarah J.", status: "Success" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#0d7377] tracking-tight flex items-center gap-3">
            <FileText className="h-8 w-8" />
            Invoice History
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">Historical record of all invoices and medications fulfilled by the pharmacy.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#e6f4f1] text-[#0d7377] font-bold px-4 py-2 rounded-lg border border-[#0d7377]/20 shadow-sm flex items-center gap-2 animate-in fade-in zoom-in-95 duration-300">
            <CheckCircle2 className="h-4 w-4" />
            Audit Compliant
          </div>
          <Button variant="outline" className="border-slate-200 text-slate-600 font-bold rounded-xl px-6 h-10 shadow-sm">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Audit Table */}
      <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6">
          <div className="flex gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search by ID, patient, or medicine..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 bg-white border-slate-200 rounded-xl" 
                />
             </div>
             <Button variant="outline" className="h-11 rounded-xl border-slate-200">
                <Calendar className="h-4 w-4 mr-2" />
                Filter Date
             </Button>
          </div>
          <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase">
             <CheckCircle2 className="h-4 w-4 text-emerald-500" />
             Audit Compliant
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow>
                <TableHead className="px-6 font-black uppercase text-[10px] tracking-wider">Invoice ID</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-wider">Patient Details</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-wider">Medications</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-wider">Fulfillment</TableHead>
                <TableHead className="px-6 text-right font-black uppercase text-[10px] tracking-wider">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockDispenseLogs.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="px-6 py-5 font-mono text-xs font-bold text-slate-500">
                    {log.id}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                          <User className="h-4 w-4 text-slate-400" />
                       </div>
                       <div>
                          <p className="font-black text-slate-800 tracking-tight">{log.patient}</p>
                          <p className="text-[10px] font-bold text-[#0d7377] uppercase tracking-widest">File: {log.file}</p>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                       <Pill className="h-3.5 w-3.5 text-blue-500" />
                       <span className="text-sm font-bold text-slate-600">{log.meds}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                       <span className="text-xs font-bold text-slate-700">{log.date}</span>
                       <span className="text-[10px] font-medium text-slate-400">{log.time} by {log.pharmacist}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 text-right">
                    <Button variant="ghost" size="sm" className="font-bold text-[#0d7377] hover:bg-[#0d7377]/5">
                      <Eye className="h-4 w-4 mr-2" />
                      Invoice
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
