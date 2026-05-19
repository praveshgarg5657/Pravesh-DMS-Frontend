"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  CalendarDays,
  CheckCircle,
  ClipboardList,
  Clock,
  Download,
  Phone,
  BarChart3,
  Users,
  TrendingUp,
  Search,
  MessageSquare,
  AlertCircle,
  XCircle,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { 
  getReceptionDailyReport, 
  getReceptionMonthlyReport, 
  getReceptionCustomRangeReport,
  type DailyReportResponse,
  type MonthlyReportResponse,
  type CustomRangeReportResponse
} from "@/lib/hms-api";

export default function ReportsPage() {
  const { accessToken } = useAuth();
  
  // Top Level Tabs: Check-in vs Calling
  const [mainTab, setMainTab] = useState("checkin");
  
  // Sub Tabs: Daily, Monthly, Custom
  const [subTab, setSubTab] = useState("daily");

  // Search State for Records
  const [recordsSearchQuery, setRecordsSearchQuery] = useState("");

  // Filter States
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Check-in Report Data
  const [dailyData, setDailyData] = useState<DailyReportResponse | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyReportResponse | null>(null);
  const [customData, setCustomData] = useState<CustomRangeReportResponse | null>(null);
  const [monthlyRecords, setMonthlyRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Derived Category Breakdown for Monthly
  const monthlyBreakdown = useMemo(() => {
    if (subTab !== "monthly" || !monthlyRecords.length) return [];
    
    const days: Record<string, { total: number; deAddiction: number; psychiatric: number }> = {};
    
    monthlyRecords.forEach(record => {
      const date = record.visit_date;
      if (!days[date]) {
        days[date] = { total: 0, deAddiction: 0, psychiatric: 0 };
      }
      days[date].total++;
      const cat = record.patient?.patient_category?.toLowerCase() || "";
      if (cat.includes('addiction')) {
        days[date].deAddiction++;
      } else if (cat.includes('psychiatric')) {
        days[date].psychiatric++;
      }
    });

    return Object.entries(days).map(([date, counts]) => ({
      date,
      ...counts
    })).sort((a, b) => b.date.localeCompare(a.date));
  }, [monthlyRecords, subTab]);

  // Calling Report Mock Stats (Dynamic based on sub-tab)
  const getMockCallStats = (tab: string) => {
    const stats = {
      daily: { total: 12, completed: 8, success: 4, rate: "50%" },
      monthly: { total: 340, completed: 280, success: 120, rate: "42%" },
      custom: { total: 45, completed: 38, success: 18, rate: "47%" }
    };
    return stats[tab as keyof typeof stats] || stats.daily;
  };

  const currentCallStats = getMockCallStats(subTab);

  // API Call Effect
  useEffect(() => {
    if (!accessToken || mainTab !== "checkin") return;

    setLoading(true);
    if (subTab === "daily") {
      getReceptionDailyReport(accessToken, { date: selectedDate })
        .then(setDailyData)
        .catch(() => setDailyData(null))
        .finally(() => setLoading(false));
    } else if (subTab === "monthly") {
      const [year, month] = selectedMonth.split("-").map(Number);
      const lastDay = new Date(year, month, 0).getDate();
      const monthStart = `${selectedMonth}-01`;
      const monthEnd = `${selectedMonth}-${lastDay}`;

      Promise.all([
        getReceptionMonthlyReport(accessToken, { year, month }),
        getReceptionCustomRangeReport(accessToken, { start_date: monthStart, end_date: monthEnd })
      ]).then(([rep, recs]) => {
        setMonthlyData(rep);
        setMonthlyRecords(recs.items || []);
      })
      .catch(() => {
        setMonthlyData(null);
        setMonthlyRecords([]);
      })
      .finally(() => setLoading(false));
    } else if (subTab === "custom" && startDate && endDate) {
      getReceptionCustomRangeReport(accessToken, { start_date: startDate, end_date: endDate })
        .then(setCustomData)
        .catch(() => setCustomData(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [accessToken, mainTab, subTab, selectedDate, selectedMonth, startDate, endDate]);

  const filteredRecords = useMemo(() => {
    const data = subTab === 'daily' ? dailyData?.items : subTab === 'monthly' ? monthlyRecords : customData?.items;
    if (!data) return [];
    if (!recordsSearchQuery) return data;

    const query = recordsSearchQuery.toLowerCase();
    return data.filter((item: any) => 
      item.patient.full_name.toLowerCase().includes(query) ||
      item.patient.registration_number.toLowerCase().includes(query)
    );
  }, [dailyData, monthlyRecords, customData, subTab, recordsSearchQuery]);

  const exportCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(","),
      ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#0d7377] tracking-tight flex items-center gap-3">
            <BarChart3 className="h-8 w-8" />
            Hospital Analytics & Reports
          </h1>
          <p className="text-slate-500 mt-1 font-medium">
            Generate day-wise, monthly, and custom reports for hospital operations.
          </p>
        </div>
      </div>

      <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
           <TabsList className="bg-slate-100 p-1.5 rounded-2xl h-14 shadow-sm border border-slate-200">
            <TabsTrigger value="checkin" className="rounded-xl px-8 h-full data-[state=active]:bg-[#0d7377] data-[state=active]:text-white font-bold transition-all">
              <ClipboardList className="h-4 w-4 mr-2" />
              Check-in Reports
            </TabsTrigger>
            <TabsTrigger value="calling" className="rounded-xl px-8 h-full data-[state=active]:bg-[#0d7377] data-[state=active]:text-white font-bold transition-all">
              <Phone className="h-4 w-4 mr-2" />
              Calling Reports
            </TabsTrigger>
          </TabsList>

          <Tabs value={subTab} onValueChange={setSubTab} className="w-full md:w-auto">
             <TabsList className="bg-white p-1 rounded-xl h-11 border border-slate-200 shadow-sm">
                <TabsTrigger value="daily" className="rounded-lg data-[state=active]:bg-[#0d7377]/10 data-[state=active]:text-[#0d7377] font-bold">Daily</TabsTrigger>
                <TabsTrigger value="monthly" className="rounded-lg data-[state=active]:bg-[#0d7377]/10 data-[state=active]:text-[#0d7377] font-bold">Monthly</TabsTrigger>
                <TabsTrigger value="custom" className="rounded-lg data-[state=active]:bg-[#0d7377]/10 data-[state=active]:text-[#0d7377] font-bold">Custom Range</TabsTrigger>
             </TabsList>
          </Tabs>
        </div>

        {/* --- GLOBAL FILTERS --- */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8 flex flex-wrap items-end gap-6">
           {subTab === "daily" && (
             <div className="space-y-2">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Date</Label>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2">
                  <Calendar className="h-4 w-4 text-[#0d7377]" />
                  <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="border-none bg-transparent shadow-none focus-visible:ring-0 font-bold text-[#0d7377] p-0 h-auto" />
                </div>
             </div>
           )}

           {subTab === "monthly" && (
             <div className="space-y-2">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Month</Label>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2">
                  <CalendarDays className="h-4 w-4 text-[#0d7377]" />
                  <Input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="border-none bg-transparent shadow-none focus-visible:ring-0 font-bold text-[#0d7377] p-0 h-auto" />
                </div>
             </div>
           )}

           {subTab === "custom" && (
             <div className="flex items-center gap-4">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">From</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded-xl border-slate-200 focus-visible:ring-[#0d7377]" />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">To</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="rounded-xl border-slate-200 focus-visible:ring-[#0d7377]" />
               </div>
             </div>
           )}

           <div className="ml-auto">
              <Button 
                onClick={() => exportCSV(mainTab === 'checkin' ? (subTab === 'daily' ? dailyData?.items || [] : subTab === 'monthly' ? monthlyRecords : customData?.items || []) : [], `${mainTab}_report`)}
                className="bg-[#0d7377] hover:bg-[#0d7377]/90 text-white rounded-xl px-8 h-12 shadow-lg shadow-teal-900/20"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV Report
              </Button>
           </div>
        </div>

        {/* --- CHECK-IN REPORTS CONTENT --- */}
        <TabsContent value="checkin" className="space-y-8">
           <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-none shadow-sm bg-white overflow-hidden">
                <div className="h-1.5 bg-[#0d7377] w-full"></div>
                <CardContent className="p-6">
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Total Visits</p>
                  <p className="text-4xl font-black text-slate-800">
                    {subTab === 'daily' ? dailyData?.total_checkins : subTab === 'monthly' ? monthlyData?.total_checkins : customData?.total_checkins || 0}
                  </p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white overflow-hidden">
                <div className="h-1.5 bg-emerald-500 w-full"></div>
                <CardContent className="p-6">
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
                  <p className="text-4xl font-black text-slate-800">
                    {subTab === 'daily' ? dailyData?.completed_checkins : subTab === 'monthly' ? monthlyData?.completed_checkins : customData?.completed_checkins || 0}
                  </p>
                </CardContent>
              </Card>
           </div>

           {/* --- MONTHLY CATEGORY BREAKDOWN TABLE --- */}
           {subTab === 'monthly' && (
             <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white mt-8">
               <CardHeader className="border-b border-slate-50 bg-slate-50/30">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                      <CardTitle className="text-xl font-black text-slate-800">Day-wise Category Breakdown</CardTitle>
                      <CardDescription>Daily split between Psychiatric and De-Addiction patients.</CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => exportCSV(monthlyBreakdown, `category_breakdown_${selectedMonth}`)}
                        className="border-[#0d7377]/30 text-[#0d7377] hover:bg-[#0d7377]/10 font-bold rounded-xl h-10 px-6"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Sheet
                      </Button>
                      <Badge className="bg-[#0d7377] text-white py-2 px-4 rounded-lg font-bold">Month: {selectedMonth}</Badge>
                    </div>
                  </div>
               </CardHeader>
               <CardContent className="p-0">
                 <Table>
                   <TableHeader className="bg-slate-50/50">
                     <TableRow>
                       <TableHead className="px-6 font-bold uppercase text-[10px] tracking-wider text-slate-500">Date</TableHead>
                       <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500 text-center">Total Visits</TableHead>
                       <TableHead className="font-bold uppercase text-[10px] tracking-wider text-[#0d7377] text-center">De-Addiction</TableHead>
                       <TableHead className="font-bold uppercase text-[10px] tracking-wider text-blue-600 text-center">Psychiatric</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {monthlyBreakdown.map((row) => (
                        <TableRow key={row.date} className="hover:bg-slate-50/50">
                          <TableCell className="px-6 font-bold text-slate-800">
                            {new Date(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', weekday: 'short' })}
                          </TableCell>
                          <TableCell className="font-black text-lg text-center">{row.total}</TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-teal-50 text-teal-700 border-teal-100 font-bold px-4 py-1">{row.deAddiction}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-blue-50 text-blue-700 border-blue-100 font-bold px-4 py-1">{row.psychiatric}</Badge>
                          </TableCell>
                        </TableRow>
                     ))}
                     {loading && (
                        <TableRow>
                          <TableCell colSpan={4} className="py-20 text-center text-slate-400 italic">Processing monthly breakdown...</TableCell>
                        </TableRow>
                     )}
                     {!loading && !monthlyBreakdown.length && (
                        <TableRow>
                          <TableCell colSpan={4} className="py-20 text-center text-slate-300 italic">No data available for category breakdown.</TableCell>
                        </TableRow>
                     )}
                   </TableBody>
                   {monthlyBreakdown.length > 0 && (
                     <TableFooter className="bg-slate-900 text-white border-t-0">
                       <TableRow>
                         <TableCell className="px-6 font-black uppercase text-xs tracking-wider">Monthly Total</TableCell>
                         <TableCell className="text-center text-xl font-black">{monthlyBreakdown.reduce((sum, r) => sum + r.total, 0)}</TableCell>
                         <TableCell className="text-center text-xl font-black text-teal-300">{monthlyBreakdown.reduce((sum, r) => sum + r.deAddiction, 0)}</TableCell>
                         <TableCell className="text-center text-xl font-black text-blue-300">{monthlyBreakdown.reduce((sum, r) => sum + r.psychiatric, 0)}</TableCell>
                       </TableRow>
                     </TableFooter>
                   )}
                 </Table>
               </CardContent>
             </Card>
           )}

           <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
             <CardHeader className="border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-[#0d7377]" />
                  Visit Records - {subTab.toUpperCase()}
                </CardTitle>
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search name or file no..." 
                    value={recordsSearchQuery}
                    onChange={(e) => setRecordsSearchQuery(e.target.value)}
                    className="pl-10 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-[#0d7377]"
                  />
                </div>
             </CardHeader>
             <CardContent className="p-0">
               <Table>
                 <TableHeader className="bg-slate-50/50">
                   <TableRow>
                     <TableHead className="px-6 font-bold uppercase text-[10px] tracking-wider text-slate-500">File No.</TableHead>
                     <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500">Patient Name</TableHead>
                     <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500">Date</TableHead>
                     <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500">Status</TableHead>
                     <TableHead className="px-6 text-right font-bold uppercase text-[10px] tracking-wider text-slate-500">Time</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {filteredRecords.map((item: any) => (
                      <TableRow key={item.id} className="hover:bg-slate-50/50">
                        <TableCell className="px-6 font-mono font-bold text-[#0d7377]">{item.patient.registration_number}</TableCell>
                        <TableCell className="font-bold text-slate-800">{item.patient.full_name}</TableCell>
                        <TableCell className="text-slate-500 font-medium">{item.visit_date}</TableCell>
                        <TableCell>
                          <Badge className={item.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}>
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 text-right font-medium text-slate-400">
                          {new Date(item.checkin_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </TableCell>
                      </TableRow>
                   ))}
                   {loading && (
                      <TableRow>
                        <TableCell colSpan={5} className="py-20 text-center text-slate-400 italic">Fetching records...</TableCell>
                      </TableRow>
                   )}
                   {(!loading && !filteredRecords.length) && (
                      <TableRow>
                        <TableCell colSpan={5} className="py-20 text-center text-slate-300 italic">
                          {recordsSearchQuery ? "No matching records found for your search." : `No records found for the selected ${subTab} range.`}
                        </TableCell>
                      </TableRow>
                   )}
                 </TableBody>
               </Table>
             </CardContent>
           </Card>
        </TabsContent>

        {/* --- CALLING REPORTS CONTENT --- */}
        <TabsContent value="calling" className="space-y-8">
           <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-none shadow-sm bg-white overflow-hidden p-6 relative">
                 <div className="absolute top-0 left-0 h-full w-1.5 bg-blue-600"></div>
                 <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Calls Scheduled</p>
                 <p className="text-4xl font-black text-slate-800">{currentCallStats.total}</p>
              </Card>
              <Card className="border-none shadow-sm bg-white overflow-hidden p-6 relative">
                 <div className="absolute top-0 left-0 h-full w-1.5 bg-indigo-500"></div>
                 <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Calls Completed</p>
                 <p className="text-4xl font-black text-slate-800">{currentCallStats.completed}</p>
              </Card>
              <Card className="border-none shadow-sm bg-white overflow-hidden p-6 relative">
                 <div className="absolute top-0 left-0 h-full w-1.5 bg-emerald-500"></div>
                 <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Successful (Confirmed)</p>
                 <div className="flex items-baseline gap-2">
                   <p className="text-4xl font-black text-emerald-600">{currentCallStats.success}</p>
                   <span className="text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">{currentCallStats.rate} Rate</span>
                 </div>
              </Card>
           </div>

           <div className="grid gap-8 mb-8">
              <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
                <CardHeader className="border-b border-slate-50">
                  <CardTitle className="text-lg font-bold">Call Outcomes Distribution ({subTab})</CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                      {[
                        { label: "Confirmed / Coming", value: 45, color: "bg-emerald-500", icon: CheckCircle2 },
                        { label: "Busy / Call Later", value: 22, color: "bg-amber-500", icon: Clock },
                        { label: "Wrong Number", value: 8, color: "bg-red-500", icon: AlertCircle },
                        { label: "Not Reachable", value: 15, color: "bg-slate-400", icon: XCircle },
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                            <span className="flex items-center gap-2">
                              <item.icon className="h-3 w-3" />
                              {item.label}
                            </span>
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
           </div>

           <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white">
              <CardHeader className="border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Phone className="h-5 w-5 text-blue-600" />
                  Detailed Call History - {subTab.toUpperCase()}
                </CardTitle>
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search call logs..." 
                    className="pl-10 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-blue-600"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="px-6 font-bold uppercase text-[10px] tracking-wider text-slate-500">File No.</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500">Patient Name</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500">Date</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500 text-center">Result</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider text-slate-500">Feedback / Notes</TableHead>
                      <TableHead className="px-6 text-right font-bold uppercase text-[10px] tracking-wider text-slate-500">Log Staff</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { id: 1, fileNo: "F-10234", patient: "Rahul Sharma", date: "2026-04-25", result: "Confirmed", note: "Will visit tomorrow morning", staff: "Receptionist A" },
                      { id: 2, fileNo: "F-10567", patient: "Priya Patel", date: "2026-04-25", result: "Busy", note: "Call back at 4 PM as they were in a meeting", staff: "Receptionist A" },
                      { id: 3, fileNo: "F-09821", patient: "Amit Singh", date: "2026-04-24", result: "Confirmed", note: "Ready for checkup, needs wheelchair", staff: "Receptionist B" },
                      { id: 4, fileNo: "F-11200", patient: "Vikram Chauhan", date: "2026-04-24", result: "Switched Off", note: "Tried 3 times, number unreachable", staff: "Receptionist A" },
                      { id: 5, fileNo: "F-10444", patient: "Deepak Verma", date: "2026-04-23", result: "Confirmed", note: "Coming for de-addiction therapy", staff: "Receptionist B" },
                    ].map((rec) => (
                      <TableRow key={rec.id} className="hover:bg-slate-50/50">
                        <TableCell className="px-6 font-mono font-bold text-[#0d7377]">{rec.fileNo}</TableCell>
                        <TableCell className="font-bold text-slate-800">{rec.patient}</TableCell>
                        <TableCell className="text-slate-500 font-medium">{rec.date}</TableCell>
                        <TableCell className="text-center">
                          <Badge className={rec.result === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-600 border-slate-200'}>
                            {rec.result}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 italic max-w-[300px] truncate">
                          "{rec.note}"
                        </TableCell>
                        <TableCell className="px-6 text-right">
                           <div className="flex items-center justify-end gap-2">
                             <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-[10px] font-bold text-blue-600">
                               {rec.staff.split(' ').pop()}
                             </div>
                             <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{rec.staff}</span>
                           </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
