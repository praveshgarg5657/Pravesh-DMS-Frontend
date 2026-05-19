"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Eye, Loader2, Search, Trash2, Download, Phone, Calendar, User, Clock, ShieldCheck, Camera, RotateCcw, ChevronRight } from "lucide-react";
import {
  deleteReceptionCheckinHistoryVisit,
  getReceptionCheckinHistory,
  type CheckinHistoryItem,
  type CheckinHistoryVerificationMethod,
} from "@/lib/hms-api";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export default function ReceptionQueuePage() {
  const { accessToken } = useAuth();
  const [historyItems, setHistoryItems] = useState<CheckinHistoryItem[]>([]);
  const [selectedVisit, setSelectedVisit] = useState<CheckinHistoryItem | null>(
    null,
  );
  const [visitPendingDelete, setVisitPendingDelete] =
    useState<CheckinHistoryItem | null>(null);
  const [isDeletingVisit, setIsDeletingVisit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [verificationFilter, setVerificationFilter] = useState<
    "all" | CheckinHistoryVerificationMethod
  >("all");


  // Default to today's date
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
    total: 0,
  });

  useEffect(() => {
    const debounceTimer = window.setTimeout(() => {
      setPage(1);
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);
    return () => window.clearTimeout(debounceTimer);
  }, [searchQuery]);

  const loadCheckinHistory = useCallback(() => {
    if (!accessToken) return Promise.resolve();

    setIsLoading(true);
    setErrorMessage("");

    return getReceptionCheckinHistory(accessToken, {
      q: debouncedSearchQuery || undefined,
      page,
      pageSize,
      verification_method:
        verificationFilter === "all" ? undefined : verificationFilter,
      start_date: selectedDate || undefined,
      end_date: selectedDate || undefined,
    })
      .then((response) => {
        setHistoryItems(response.items || []);
        setPagination(
          response.pagination || {
            page,
            pageSize,
            total: response.items?.length || 0,
          },
        );
      })
      .catch((error: unknown) => {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load check-in history.",
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [
    accessToken,
    debouncedSearchQuery,
    page,
    pageSize,
    verificationFilter,
    selectedDate,
  ]);

  useEffect(() => {
    loadCheckinHistory();
  }, [loadCheckinHistory]);

  const totalPages = Math.max(1, Math.ceil((pagination.total || 0) / pageSize));

  const pageStart = pagination.total === 0 ? 0 : (page - 1) * pageSize + 1;
  const pageEnd = Math.min(page * pageSize, pagination.total || 0);

  const verificationCounts = useMemo(() => {
    let fingerprint = 0;
    let photo = 0;
    historyItems.forEach((item) => {
      if (item.verification_method === "photo") {
        photo += 1;
      } else {
        fingerprint += 1;
      }
    });
    return { fingerprint, photo };
  }, [historyItems]);

  const formatTime = (value?: string | null) => {
    if (!value) return "-";
    return new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (value?: string | null) => {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("en-IN");
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case "pharmacy":
        return "bg-purple-100 text-purple-800";
      case "completed":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const calculateAge = (dob?: string) => {
    if (!dob) return "-";
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return `${age} years`;
  };

  const handleDeleteVisit = async () => {
    if (!accessToken || !visitPendingDelete) return;

    setIsDeletingVisit(true);
    setErrorMessage("");
    try {
      await deleteReceptionCheckinHistoryVisit(
        accessToken,
        visitPendingDelete.id,
      );
      if (selectedVisit?.id === visitPendingDelete.id) {
        setSelectedVisit(null);
      }
      setVisitPendingDelete(null);
      if (historyItems.length === 1 && page > 1) {
        setPage((current) => Math.max(1, current - 1));
      } else {
        await loadCheckinHistory();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete visit.",
      );
    } finally {
      setIsDeletingVisit(false);
    }
  };

  const exportToCSV = () => {
    if (historyItems.length === 0) {
      toast.error("No check-ins to export");
      return;
    }

    const headers = [
      "Visit UID",
      "File Number",
      "Patient Name",
      "Mobile Number",
      "Check-in Date",
      "Check-in Time",
      "Verification Method",
      "Status",
      "Checked-in By"
    ];

    const rows = historyItems.map(item => [
      item.visit_uid,
      item.patient.registration_number,
      item.patient.full_name,
      item.patient.phone,
      formatDate(item.checkin_time),
      formatTime(item.checkin_time),
      item.verification_method === "photo" ? "Photo Stamp" : "Fingerprint",
      item.status,
      item.checked_in_by_name || "N/A"
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `checkin_report_${selectedDate}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Report downloaded successfully");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d7377]">
            Check-in History
          </h1>
          <p className="text-muted-foreground">
            Search, review, and manage completed and in-progress visit check-ins.
          </p>
        </div>
        <div className="bg-[#e6f4f1] text-[#0d7377] font-bold px-4 py-2 rounded-lg border border-[#0d7377]/20 shadow-sm flex items-center gap-2 animate-in fade-in zoom-in-95 duration-300">
          <Calendar className="h-4 w-4" />
          {pagination.total} {pagination.total === 1 ? 'Check-in' : 'Check-ins'} on {new Date(selectedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>

      {/* Removed Redundant Cards Grid */}









      <Card className="border-none shadow-sm bg-white">
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by file no., visit ID, patient name, phone"
                className="pl-10 bg-[#f9fafb] border-slate-200 h-11"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-[#f9fafb] border border-slate-200 rounded-md px-3 h-11">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Select Date:</span>
                <Calendar className="h-4 w-4 text-[#0d7377]" />
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => {
                    setPage(1);
                    setSelectedDate(event.target.value);
                  }}
                  className="border-none bg-transparent shadow-none focus-visible:ring-0 p-0 w-[130px] h-full text-sm font-bold text-[#0d7377]"
                  aria-label="Select date"
                />
              </div>
            </div>

            <Select
              value={verificationFilter}
              onValueChange={(value) => {
                setPage(1);
                setVerificationFilter(
                  value as "all" | CheckinHistoryVerificationMethod,
                );
              }}
            >
              <SelectTrigger className="w-[180px] h-11 bg-[#f9fafb] border-slate-200">
                <SelectValue placeholder="Verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="fingerprint">Fingerprint</SelectItem>
                <SelectItem value="photo">Photo Stamp</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={exportToCSV}
              className="h-11 border-slate-200 gap-2 text-slate-600"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setPage(1);

                setVerificationFilter("all");
                setSelectedDate(todayStr);
                setSearchQuery("");
                setDebouncedSearchQuery("");
              }}
              className="h-11 w-11 text-slate-400 hover:text-[#0d7377] hover:bg-[#0d7377]/5"
              title="Reset Filters"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>



          {errorMessage ? (
            <p className="text-sm text-destructive">{errorMessage}</p>
          ) : null}

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : historyItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No matching history records found.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="w-[120px] font-bold text-slate-700 uppercase text-[10px] tracking-wider">File No.</TableHead>
                    <TableHead className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">Patient Name</TableHead>
                    <TableHead className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">Mobile Number</TableHead>
                    <TableHead className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">Check-in Time</TableHead>
                    <TableHead className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">Verification</TableHead>
                    <TableHead className="text-right font-bold text-slate-700 uppercase text-[10px] tracking-wider">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyItems.map((visit) => (
                    <TableRow key={visit.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell>
                        <Badge variant="outline" className="bg-[#f0f9f8] text-[#0d7377] border-[#0d7377]/20 font-bold font-mono">
                          {visit.patient.registration_number}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-bold text-slate-800">{visit.patient.full_name}</div>
                        <div className="text-[10px] text-slate-400 font-mono uppercase mt-0.5">UID: {visit.visit_uid}</div>
                      </TableCell>
                      <TableCell>
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <div className="flex items-center gap-2 text-slate-600 cursor-help hover:text-[#0d7377] transition-colors w-max">
                              <Phone className="h-3 w-3 text-slate-400" />
                              <span className="font-medium">{visit.patient.phone}</span>
                            </div>
                          </HoverCardTrigger>
                          <HoverCardContent className="w-80 border-slate-200 shadow-md">
                            <div className="space-y-3">
                              <h4 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">Relative & Emergency Details</h4>
                              <div className="text-xs grid grid-cols-3 gap-y-3 gap-x-2 text-slate-600">
                                <div className="font-bold text-slate-400">Father's Name:</div>
                                <div className="col-span-2 font-medium">{visit.patient.father_name || "N/A"}</div>
                                
                                <div className="font-bold text-slate-400">Mother's Name:</div>
                                <div className="col-span-2 font-medium">{visit.patient.mother_name || "N/A"}</div>
                                
                                <div className="font-bold text-slate-400">Spouse Name:</div>
                                <div className="col-span-2 font-medium">{visit.patient.spouse_name || "N/A"}</div>
                                
                                <div className="font-bold text-slate-400">Relative Phone:</div>
                                <div className="col-span-2 font-medium text-[#0d7377]">{visit.patient.relative_phone || "N/A"}</div>
                                
                                <div className="col-span-3 border-t border-slate-50 pt-2 mt-1"></div>

                                <div className="font-bold text-slate-400">Emergency Contact:</div>
                                <div className="col-span-2 font-medium">
                                  {visit.patient.emergency_contact_name ? (
                                    <>
                                      {visit.patient.emergency_contact_name}
                                      {visit.patient.emergency_contact_relation && <span className="text-slate-400 ml-1">({visit.patient.emergency_contact_relation})</span>}
                                    </>
                                  ) : "N/A"}
                                </div>
                                
                                <div className="font-bold text-slate-400">Emergency Phone:</div>
                                <div className="col-span-2 font-medium text-rose-600">{visit.patient.emergency_contact_phone || "N/A"}</div>
                              </div>
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-700">{formatTime(visit.checkin_time)}</span>
                          <span className="text-[10px] text-slate-400">{formatDate(visit.checkin_time)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {visit.verification_method === "photo" ? (
                            <div className="flex items-center gap-1.5 bg-purple-50 text-purple-700 px-2 py-1 rounded-md border border-purple-100 text-xs font-bold">
                              <Camera className="h-3 w-3" />
                              Photo Stamp
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2 py-1 rounded-md border border-blue-100 text-xs font-bold">
                              <ShieldCheck className="h-3 w-3" />
                              Fingerprint
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            "capitalize",
                            visit.status === "completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100"
                              : visit.status === "in_progress"
                                ? "bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100"
                                : "bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100"
                          )}
                        >
                          {visit.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end items-center gap-1">
                          <Sheet>
                            <SheetTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSelectedVisit(visit)}
                                className="h-8 w-8 text-slate-400 hover:text-[#0d7377] hover:bg-[#0d7377]/5 rounded-full"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </SheetTrigger>
                            <SheetContent className="overflow-y-auto sm:max-w-md">
                              <SheetHeader>
                                <SheetTitle>Visit Details</SheetTitle>
                                <SheetDescription>
                                  Complete visit context for{" "}
                                  {selectedVisit?.patient.full_name}
                                </SheetDescription>
                              </SheetHeader>

                              {selectedVisit && (
                                <div className="mt-6 space-y-4">
                                  <div className="rounded-lg border p-4 space-y-3">
                                    <h4 className="font-semibold text-sm">
                                      Patient Information
                                    </h4>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                      <div>
                                        <p className="text-muted-foreground">
                                          File No.
                                        </p>
                                        <p className="font-medium">
                                          {
                                            selectedVisit.patient
                                              .registration_number
                                          }
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Name
                                        </p>
                                        <p className="font-medium">
                                          {selectedVisit.patient.full_name}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Phone
                                        </p>
                                        <p className="font-medium">
                                          {selectedVisit.patient.phone}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Age
                                        </p>
                                        <p className="font-medium">
                                          {calculateAge(
                                            selectedVisit.patient.date_of_birth,
                                          )}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Gender
                                        </p>
                                        <p className="font-medium capitalize">
                                          {selectedVisit.patient.gender}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Blood Group
                                        </p>
                                        <p className="font-medium">
                                          {selectedVisit.patient.blood_group ||
                                            "-"}
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="rounded-lg border p-4 space-y-3">
                                    <h4 className="font-semibold text-sm">
                                      Visit Information
                                    </h4>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                      <div>
                                        <p className="text-muted-foreground">
                                          Visit UID
                                        </p>
                                        <p className="font-medium font-mono text-xs">
                                          {selectedVisit.visit_uid}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Visit Type
                                        </p>
                                        <p className="font-medium capitalize">
                                          {selectedVisit.visit_type.replace(
                                            "_",
                                            " ",
                                          )}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Visit Date
                                        </p>
                                        <p className="font-medium">
                                          {formatDate(selectedVisit.visit_date)}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Check-in Time
                                        </p>
                                        <p className="font-medium">
                                          {formatTime(
                                            selectedVisit.checkin_time,
                                          )}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Completed Time
                                        </p>
                                        <p className="font-medium">
                                          {formatTime(
                                            selectedVisit.completed_time,
                                          )}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Checked In By
                                        </p>
                                        <p className="font-medium">
                                          {selectedVisit.checked_in_by_name ||
                                            "-"}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Current Stage
                                        </p>
                                        <div>
                                          <Badge
                                            variant="secondary"
                                            className={getStageColor(
                                              selectedVisit.current_stage,
                                            )}
                                          >
                                            {selectedVisit.current_stage}
                                          </Badge>
                                        </div>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          Status
                                        </p>
                                        <div>
                                          <Badge
                                            variant={
                                              selectedVisit.status ===
                                                "completed"
                                                ? "default"
                                                : "outline"
                                            }
                                            className={
                                              selectedVisit.status ===
                                                "completed"
                                                ? "bg-emerald-600"
                                                : ""
                                            }
                                          >
                                            {selectedVisit.status}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="rounded-lg border p-4 space-y-3">
                                    <h4 className="font-semibold text-sm">
                                      Verification
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <p>
                                        <span className="text-muted-foreground">
                                          Method:
                                        </span>{" "}
                                        <span className="font-medium capitalize">
                                          {selectedVisit.verification_method}
                                        </span>
                                      </p>
                                      <p>
                                        <span className="text-muted-foreground">
                                          Captured At:
                                        </span>{" "}
                                        <span className="font-medium">
                                          {formatDate(
                                            selectedVisit.verification_photo_captured_at,
                                          )}{" "}
                                          {formatTime(
                                            selectedVisit.verification_photo_captured_at,
                                          )}
                                        </span>
                                      </p>
                                    </div>

                                    {selectedVisit.verification_method ===
                                      "photo" ? (
                                      selectedVisit.verification_photo_available &&
                                        selectedVisit.verification_photo_url ? (
                                        <div className="space-y-2">
                                          <p className="text-xs text-muted-foreground">
                                            Secure verification photo
                                          </p>
                                          <img
                                            src={
                                              selectedVisit.verification_photo_url
                                            }
                                            alt="Verification photo"
                                            className="w-full rounded-md border object-cover max-h-72"
                                          />
                                        </div>
                                      ) : (
                                        <p className="text-sm text-muted-foreground">
                                          Verification photo is not available
                                          for this record.
                                        </p>
                                      )
                                    ) : (
                                      <p className="text-sm text-muted-foreground">
                                        Fingerprint verification was used for
                                        this visit.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}
                            </SheetContent>
                          </Sheet>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setVisitPendingDelete(visit)}
                            className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                            aria-label="Delete visit"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

        </CardContent>
      </Card>


      <Dialog
        open={Boolean(visitPendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeletingVisit) {
            setVisitPendingDelete(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Delete Check-in Record
            </DialogTitle>
            <DialogDescription>
              Delete visit {visitPendingDelete?.visit_uid} for{" "}
              {visitPendingDelete?.patient.full_name}. This will remove the
              visit and verification photo (if present) but will not delete
              patient data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setVisitPendingDelete(null)}
              disabled={isDeletingVisit}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteVisit}
              disabled={isDeletingVisit}
            >
              {isDeletingVisit ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Visit
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
