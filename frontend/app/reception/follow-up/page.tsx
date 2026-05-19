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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Phone,
  Search,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  User,
  ArrowRight,
  MessageSquare,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Plus,
} from "lucide-react";
import { navigate } from "@/lib/navigation";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface FollowUpItem {
  id: string;
  patientName: string;
  fileNumber: string;
  phone: string;
  followUpDate: string;
  status: string;
  category: string;
  callStatus: "pending" | "completed";
  lastResponse: string | null;
  lastCallDate?: string | null;
  lastCallNote?: string | null;
  nextFollowUpDate?: string | null;
}

// Mock Data for Follow-ups
const mockFollowUps: FollowUpItem[] = [
  {
    id: "f1",
    patientName: "Rahul Sharma",
    fileNumber: "AGH260426001",
    phone: "9876543210",
    followUpDate: new Date().toISOString().split("T")[0],
    status: "pending",
    category: "De-Addiction",
    callStatus: "pending",
    lastResponse: null,
    lastCallDate: null,
    lastCallNote: null,
    nextFollowUpDate: null,
  },
  {
    id: "f2",
    patientName: "Priya Patel",
    fileNumber: "AGH260426002",
    phone: "9876543211",
    followUpDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    status: "missed",
    category: "Psychiatric",
    callStatus: "completed",
    lastResponse: "Confirmed",
    lastCallDate: "2026-04-24",
    lastCallNote: "Patient confirmed they will visit tomorrow morning.",
    nextFollowUpDate: null,
  },
  {
    id: "f3",
    patientName: "Amit Singh",
    fileNumber: "AGH260426003",
    phone: "9876543212",
    followUpDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    status: "upcoming",
    category: "De-Addiction",
    callStatus: "pending",
    lastResponse: null,
    lastCallDate: null,
    lastCallNote: null,
    nextFollowUpDate: null,
  },
  {
    id: "f4",
    patientName: "Vikram Chauhan",
    fileNumber: "AGH260426004",
    phone: "9876543213",
    followUpDate: new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0],
    status: "missed",
    category: "De-Addiction",
    callStatus: "completed",
    lastResponse: "Switched Off",
    lastCallDate: "2026-04-23",
    lastCallNote: "Number was switched off. Tried multiple times.",
    nextFollowUpDate: null,
  },
  {
    id: "f5",
    patientName: "Deepak Verma",
    fileNumber: "AGH260426005",
    phone: "9876543214",
    followUpDate: new Date(Date.now() - 5 * 86400000).toISOString().split("T")[0],
    status: "missed",
    category: "Psychiatric",
    callStatus: "completed",
    lastResponse: "Will come next week",
    lastCallDate: "2026-04-22",
    lastCallNote: "Patient requested a follow-up next month.",
    nextFollowUpDate: null,
  },
];

export default function FollowUpPage() {
  const [followUps, setFollowUps] = useState(mockFollowUps);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedPatient, setSelectedPatient] = useState<FollowUpItem | null>(null);
  const [isResponseDialogOpen, setIsResponseDialogOpen] = useState(false);
  const [callResponse, setCallResponse] = useState("");
  const [callNote, setCallNote] = useState("");
  const [nextCallDate, setNextCallDate] = useState("");

  // Manual Ticket State
  const [isTicketDialogOpen, setIsTicketDialogOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    fileNumber: "",
    patientName: "",
    callDate: new Date().toISOString().split("T")[0],
    reason: ""
  });

  const filteredFollowUps = followUps.filter((f) => {
    const matchesSearch = 
      f.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.fileNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.phone.includes(searchQuery);

    let matchesTab = false;
    if (activeTab === "pending") matchesTab = f.callStatus === "pending";
    if (activeTab === "completed") matchesTab = f.callStatus === "completed";
    if (activeTab === "success") matchesTab = f.lastResponse === "Confirmed";
    if (activeTab === "all") matchesTab = true;

    return matchesSearch && matchesTab;
  });

  const handleCall = (patient: any) => {
    setSelectedPatient(patient);
    setIsResponseDialogOpen(true);
  };

  const handleSaveResponse = () => {
    if (!selectedPatient) return;
    
    if (!callResponse) {
      toast.error("Please select a call result");
      return;
    }

    setFollowUps((prev) =>
      prev.map((f) =>
        f.id === selectedPatient.id
          ? { 
              ...f, 
              callStatus: "completed", 
              lastResponse: callResponse,
              lastCallDate: new Date().toISOString().split("T")[0],
              lastCallNote: callNote,
              nextFollowUpDate: nextCallDate || f.nextFollowUpDate
            }
          : f
      )
    );

    toast.success(`Response logged for ${selectedPatient.patientName}`);
    setIsResponseDialogOpen(false);
    setCallResponse("");
    setCallNote("");
    setNextCallDate("");
  };

  const handleGenerateTicket = () => {
    if (!newTicket.fileNumber || !newTicket.patientName || !newTicket.reason) {
      toast.error("Please fill in all required fields");
      return;
    }

    const ticket: FollowUpItem = {
      id: `m${Date.now()}`,
      patientName: newTicket.patientName,
      fileNumber: newTicket.fileNumber,
      phone: "Manual Entry",
      followUpDate: newTicket.callDate,
      status: "upcoming",
      category: "General",
      callStatus: "pending",
      lastResponse: null,
      lastCallDate: null,
      lastCallNote: `Reason: ${newTicket.reason}`,
      nextFollowUpDate: null,
    };

    setFollowUps([ticket, ...followUps]);
    toast.success(`Call ticket generated for ${newTicket.patientName}`);
    setIsTicketDialogOpen(false);
    setNewTicket({
      fileNumber: "",
      patientName: "",
      callDate: new Date().toISOString().split("T")[0],
      reason: ""
    });
  };



  const getDaysOverdue = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const followUpDateObj = new Date(dateStr);
    followUpDateObj.setHours(0, 0, 0, 0);
    const diffTime = today.getTime() - followUpDateObj.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Follow-Up Calling System</h1>
          <p className="text-slate-500 mt-1">
            Manage patient follow-ups scheduled by the pharmacy.
          </p>
        </div>
        <Button 
          onClick={() => setIsTicketDialogOpen(true)}
          className="bg-[#00695c] hover:bg-[#004d40] text-white rounded-xl px-6 h-12 shadow-lg shadow-teal-900/10 font-bold"
        >
          <Plus className="h-5 w-5 mr-2" />
          Generate Call Ticket
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-[#e0f2f1] to-teal-50 border-teal-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-20">
            <Clock className="h-16 w-16 text-[#00695c]" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-[#00695c] flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Pending Calls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-[#004d40]">
              {followUps.filter(f => f.callStatus === "pending").length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-blue-700 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Completed Calls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800">
              {followUps.filter(f => f.callStatus === "completed").length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Call Success (Confirmed)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-800">
              {followUps.filter(f => f.lastResponse === "Confirmed").length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-2xl overflow-hidden">
        <CardHeader className="bg-white border-b border-slate-100 pb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <Tabs defaultValue="pending" className="w-full md:w-auto" onValueChange={setActiveTab}>
              <TabsList className="bg-slate-100 p-1">
                <TabsTrigger value="pending" className="data-[state=active]:bg-[#00695c] data-[state=active]:text-white font-semibold shadow-sm px-4">
                  Pending Calls
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-white data-[state=active]:text-blue-600 shadow-sm px-4">
                  Completed
                </TabsTrigger>
                <TabsTrigger value="success" className="data-[state=active]:bg-white data-[state=active]:text-emerald-600 shadow-sm px-4">
                  Success
                </TabsTrigger>
                <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:text-slate-600 shadow-sm px-4">
                  All Records
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search name, file no, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-emerald-500"
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          {filteredFollowUps.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredFollowUps.map((patient) => {
                const daysOverdue = getDaysOverdue(patient.followUpDate);
                const isCritical = daysOverdue > 2;
                
                return (
                <div key={patient.id} className={`p-5 flex flex-col md:flex-row items-center justify-between transition-colors gap-4 ${isCritical && activeTab === 'critical' ? 'bg-red-50/30 hover:bg-red-50/60' : 'hover:bg-slate-50'}`}>
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${isCritical ? 'bg-red-100' : 'bg-slate-100'}`}>
                      <User className={`h-6 w-6 ${isCritical ? 'text-red-500' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-bold text-lg ${isCritical ? 'text-red-900' : 'text-slate-800'}`}>{patient.patientName}</h3>
                        <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider ${isCritical ? 'border-red-200 text-red-600 bg-white' : 'bg-slate-50'}`}>
                          {patient.category}
                        </Badge>
                        {isCritical && (
                          <Badge className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider ml-1">
                            {daysOverdue} Days Overdue
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-slate-500">
                        <span className="flex items-center gap-1">
                          <span className="text-slate-400">File:</span> {patient.fileNumber}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className={`h-3.5 w-3.5 ${isCritical ? 'text-red-400' : 'text-slate-400'}`} /> {patient.phone}
                        </span>
                        <span className={`flex items-center gap-1 ${isCritical ? 'text-red-600 font-semibold' : 'text-sky-600'}`}>
                          <Calendar className="h-3.5 w-3.5" /> Follow-up Date: {patient.followUpDate}
                        </span>
                        {patient.callStatus === 'completed' && (
                          <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border border-emerald-100">
                            <CheckCircle2 className="h-3 w-3" /> Last Call: {patient.lastResponse} {patient.lastCallDate && `on ${patient.lastCallDate}`}
                          </span>
                        )}
                        {patient.nextFollowUpDate && (
                          <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border border-amber-100">
                            <Clock className="h-3 w-3" /> Next Call: {patient.nextFollowUpDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="w-full md:w-auto">
                    <Button 
                      onClick={() => handleCall(patient)}
                      className={`w-full md:w-auto shadow-none border ${
                        patient.callStatus === 'completed'
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200' 
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200 font-bold px-8'
                      }`}
                    >
                      {patient.callStatus === 'completed' ? <RotateCcw className="h-4 w-4 mr-2" /> : <Phone className="h-4 w-4 mr-2" />}
                      {patient.callStatus === 'completed' ? 'Redial / Update' : 'Call Patient'}
                    </Button>
                  </div>
                </div>
              )})}
            </div>
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-5 border border-slate-100">
                <CheckCircle className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-700">No {activeTab} follow-ups found</h3>
              <p className="text-slate-500 mt-2 max-w-sm">
                There are no patients scheduled for {activeTab} matching your criteria. Great job keeping the queue clear!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Call Response Dialog */}
      <Dialog open={isResponseDialogOpen} onOpenChange={setIsResponseDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Phone className="h-5 w-5 text-emerald-600" />
              Call Result: {selectedPatient?.patientName}
            </DialogTitle>
            <DialogDescription>
              Record the outcome of your conversation with the patient.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status" className="font-bold text-slate-700">Response Status</Label>
              <Select onValueChange={setCallResponse} value={callResponse}>
                <SelectTrigger id="status" className="bg-slate-50 border-slate-200">
                  <SelectValue placeholder="Select outcome..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confirmed">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Confirmed (Will Come)
                    </div>
                  </SelectItem>
                  <SelectItem value="Busy / Later">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-500" />
                      Busy / Call Back Later
                    </div>
                  </SelectItem>
                  <SelectItem value="Wrong Number">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      Wrong Number
                    </div>
                  </SelectItem>
                  <SelectItem value="Not Reachable">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-slate-400" />
                      Not Reachable / Switched Off
                    </div>
                  </SelectItem>
                  <SelectItem value="Other">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-blue-400" />
                      Other Response
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="next-call" className="font-bold text-slate-700">Schedule Next Call (Optional)</Label>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-md px-3 h-11">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <Input
                  id="next-call"
                  type="date"
                  value={nextCallDate}
                  onChange={(e) => setNextCallDate(e.target.value)}
                  className="border-none bg-transparent shadow-none focus-visible:ring-0 p-0 h-full text-sm font-medium"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="note" className="font-bold text-slate-700">Internal Note (Optional)</Label>
              <Textarea 
                id="note" 
                placeholder="Add any specific details about the call..." 
                className="bg-slate-50 border-slate-200 min-h-[80px]"
                value={callNote}
                onChange={(e) => setCallNote(e.target.value)}
              />
            </div>
          </div>
          {selectedPatient?.lastResponse && (
            <div className="mx-6 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 mb-4">
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <RotateCcw className="h-3 w-3" />
                Last Call Feedback
              </p>
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {selectedPatient.lastResponse} 
                  <span className="text-slate-400 text-xs font-normal">• {selectedPatient.lastCallDate}</span>
                </p>
                {selectedPatient.lastCallNote && (
                  <p className="text-xs text-slate-600 bg-white/50 p-2 rounded border border-emerald-100/50 italic">
                    "{selectedPatient.lastCallNote}"
                  </p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResponseDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleSaveResponse} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-8">
              Save Response
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Ticket Generation Dialog */}
      <Dialog open={isTicketDialogOpen} onOpenChange={setIsTicketDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-black text-[#00695c]">
              <Plus className="h-6 w-6" />
              Manual Call Ticket
            </DialogTitle>
            <DialogDescription>
              Create a new follow-up task manually for the reception team.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 py-6">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fileNo" className="text-right font-bold text-slate-600">File No.</Label>
              <Input
                id="fileNo"
                placeholder="AGH2024..."
                value={newTicket.fileNumber}
                onChange={(e) => setNewTicket({...newTicket, fileNumber: e.target.value})}
                className="col-span-3 bg-slate-50 border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right font-bold text-slate-600">Patient Name</Label>
              <Input
                id="name"
                placeholder="Full Name"
                value={newTicket.patientName}
                onChange={(e) => setNewTicket({...newTicket, patientName: e.target.value})}
                className="col-span-3 bg-slate-50 border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right font-bold text-slate-600">Call Date</Label>
              <Input
                id="date"
                type="date"
                value={newTicket.callDate}
                onChange={(e) => setNewTicket({...newTicket, callDate: e.target.value})}
                className="col-span-3 bg-slate-50 border-slate-200 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason" className="font-bold text-slate-600 ml-1">Reason for Calling</Label>
              <Textarea
                id="reason"
                placeholder="Explain the purpose of this call..."
                value={newTicket.reason}
                onChange={(e) => setNewTicket({...newTicket, reason: e.target.value})}
                className="bg-slate-50 border-slate-200 rounded-xl min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTicketDialogOpen(false)} className="rounded-xl border-slate-200">Cancel</Button>
            <Button onClick={handleGenerateTicket} className="bg-[#00695c] hover:bg-[#004d40] text-white rounded-xl px-8 font-bold">
              Schedule Call Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
