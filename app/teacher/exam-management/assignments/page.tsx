"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  MoreHorizontal,
  Clock,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";

type ExamAssignment = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  createdAt: string;
  status: string;
};

function unwrapList(data: unknown): Record<string, unknown>[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
        (data as { items?: unknown }).items)
      : [];

  return Array.isArray(items) ? (items as Record<string, unknown>[]) : [];
}

function normalizeAssignment(raw: Record<string, unknown>): ExamAssignment {
  const id = raw.id ?? raw.assignment_id ?? raw.assignmentId ?? "";
  const duration =
    raw.durationMinutes ?? raw.duration_minutes ?? raw.duration ?? raw.time_limit ?? 0;
  const totalQuestions =
    raw.totalQuestions ?? raw.total_questions ?? raw.question_count ?? raw.questionsCount ?? 0;

  return {
    id: String(id),
    title: String(raw.title ?? raw.name ?? "Untitled assignment"),
    description: String(raw.description ?? ""),
    durationMinutes: Number(duration),
    totalQuestions: Number(totalQuestions),
    createdAt: String(raw.createdAt ?? raw.created_at ?? ""),
    status: String(raw.status ?? (raw.deleted_at ? "Archived" : "Active")),
  };
}

function CreateAssignmentDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: (assignment: ExamAssignment) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("120");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const res = await api.post("/teacher/exam-assignments", {
        title,
        description,
        durationMinutes: Number(durationMinutes),
      });
      const raw = ((res.data as { data?: unknown })?.data ?? res.data) as Record<string, unknown>;
      onCreated(normalizeAssignment(raw));
      setTitle("");
      setDescription("");
      setDurationMinutes("120");
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Create Assignment</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Create a new exam assignment. Add questions after creation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-medium text-gray-700">Title</Label>
            <Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="e.g. ETS 2024 Test 1" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium text-gray-700">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief description of this assignment"
              rows={3}
              className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF] resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration" className="font-medium text-gray-700">Duration (minutes)</Label>
            <Input id="duration" type="number" min="1" value={durationMinutes} onChange={(event) => setDurationMinutes(event.target.value)} required placeholder="120" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
          <DialogFooter className="mt-6 gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
              {submitting ? "Creating..." : "Create Assignment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Import Questions</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Upload Excel or CSV file. Supports questions, answers, explanations,
            images, and audio.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="border-2 border-dashed border-blue-100 bg-blue-50/50 rounded-2xl p-10 text-center transition-colors hover:bg-blue-50">
            <div className="mx-auto w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
              <Upload className="h-6 w-6 text-[#2B59FF]" />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-[#6B7280]">
              Excel (.xlsx, .xls) or CSV up to 10MB
            </p>
          </div>
        </div>
        <DialogFooter className="mt-2 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
            Import Files
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({
  open,
  onOpenChange,
  title,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  onConfirm: () => Promise<void>;
}) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);

    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <div className="mx-auto w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <Trash2 className="h-6 w-6 text-red-500" />
          </div>
          <DialogTitle className="text-xl font-bold text-center text-gray-900">Delete Assignment</DialogTitle>
          <DialogDescription className="text-center text-[#6B7280]">
            Are you sure you want to delete <span className="font-semibold text-gray-900">&ldquo;{title}&rdquo;</span>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6 flex sm:justify-center gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl flex-1 border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting} className="rounded-xl flex-1 bg-red-500 hover:bg-red-600 text-white">
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ExamAssignmentsPage() {
  const [assignments, setAssignments] = useState<ExamAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAssignments() {
      try {
        const res = await api.get("/teacher/exam-assignments");
        if (!cancelled) {
          setAssignments(unwrapList(res.data).map(normalizeAssignment));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAssignments();

    return () => {
      cancelled = true;
    };
  }, []);

  async function deleteAssignment(id: string) {
    await api.delete(`/teacher/exam-assignments/${id}`);
    setAssignments((items) => items.filter((item) => item.id !== id));
  }

  async function exportAssignment(id: string) {
    const res = await api.get(`/teacher/exam-assignments/${id}/export`, {
      responseType: "blob",
    });
    const url = URL.createObjectURL(res.data);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `exam-assignment-${id}.xlsx`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 font-medium px-2.5 py-0.5 rounded-full">Active</Badge>;
      case "Draft":
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-0 font-medium px-2.5 py-0.5 rounded-full">Draft</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-100 border-0 font-medium px-2.5 py-0.5 rounded-full">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6">
      {/* Header Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">Good afternoon 👋</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Exam Assignments</h1>
          <p className="text-[#6B7280] text-sm">Manage question banks for TOEIC exams and track content.</p>
        </div>
        <div className="hidden sm:block text-right">
          <div className="text-xl font-bold text-gray-900">17:57</div>
          <div className="text-sm text-gray-500">Wednesday, 22/07/2026</div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">All Assignments</h2>
            <p className="text-[#6B7280] text-sm mt-1">Browse and manage all your created assignments.</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={() => setImportOpen(true)} className="rounded-[12px] border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm flex-1 sm:flex-none h-11 px-6">
              <Upload className="mr-2 h-4 w-4" />
              Import
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="rounded-[12px] bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white shadow-sm flex-1 sm:flex-none h-11 px-6">
              + Create Assignment
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[20px] border border-gray-100 p-6 text-sm text-[#6B7280]">
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="rounded-[20px] border border-gray-100 p-6 text-sm text-[#6B7280]">
            No assignments found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((a) => (
            <div key={a.id} className="border border-gray-100 rounded-[20px] p-5 hover:border-blue-100 hover:shadow-sm transition-all bg-white flex flex-col">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-gray-900 text-lg">{a.title}</h3>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-50 text-gray-400 -mr-2 -mt-1">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-lg border-gray-100 p-1.5">
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                      <Link href={`/teacher/exam-management/assignments/${a.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100 my-1" />
                    <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]" onClick={() => exportAssignment(a.id)}>
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100 my-1" />
                    <DropdownMenuItem
                      className="rounded-lg cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
                      onClick={() =>
                        setDeleteTarget({ id: a.id, title: a.title })
                      }
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-[#6B7280] text-sm mb-4 line-clamp-1">{a.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-[#6B7280] mb-6">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> {a.durationMinutes} min
                </div>
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4" /> {a.totalQuestions} qs
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                <Button variant="outline" asChild className="rounded-[10px] text-gray-700 border-gray-200 hover:bg-gray-50 h-9 px-4">
                  <Link href={`/teacher/exam-management/assignments/${a.id}`}>Manage</Link>
                </Button>
                {getStatusBadge(a.status)}
              </div>
            </div>
            ))}
          </div>
        )}
      </div>

      <CreateAssignmentDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(assignment) => setAssignments((items) => [assignment, ...items])}
      />
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
      {deleteTarget && (
        <DeleteDialog
          open={!!deleteTarget}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title={deleteTarget.title}
          onConfirm={() => deleteAssignment(deleteTarget.id)}
        />
      )}
    </div>
  );
}