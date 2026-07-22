"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  BookOpen,
  Globe,
  GlobeLock,
} from "lucide-react";
import Link from "next/link";

const mockBooks = [
  {
    id: 1,
    title: "ETS 2024",
    publisher: "ETS",
    year: 2024,
    totalTests: 10,
    published: true,
    thumbnail: null,
  },
  {
    id: 2,
    title: "ETS 2025",
    publisher: "ETS",
    year: 2025,
    totalTests: 6,
    published: false,
    thumbnail: null,
  },
  {
    id: 3,
    title: "Economy TOEIC RC",
    publisher: "Darakwon",
    year: 2023,
    totalTests: 4,
    published: true,
    thumbnail: null,
  },
  {
    id: 4,
    title: "Hacker TOEIC",
    publisher: "Hackers",
    year: 2023,
    totalTests: 5,
    published: true,
    thumbnail: null,
  },
];

function CreateBookDialog({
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
          <DialogTitle className="text-xl font-bold text-gray-900">Create Exam Book</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Add a new exam book collection. Tests can be added after creation.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-medium text-gray-700">Title</Label>
            <Input id="title" placeholder="e.g. ETS 2024" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="publisher" className="font-medium text-gray-700">Publisher</Label>
              <Input id="publisher" placeholder="e.g. ETS" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year" className="font-medium text-gray-700">Year</Label>
              <Input id="year" type="number" placeholder="2024" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium text-gray-700">Description</Label>
            <Textarea id="description" placeholder="Optional description" rows={3} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF] resize-none" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="thumbnail" className="font-medium text-gray-700">Thumbnail URL</Label>
            <Input id="thumbnail" placeholder="https://..." className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
            Create Book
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
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <div className="mx-auto w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <Trash2 className="h-6 w-6 text-red-500" />
          </div>
          <DialogTitle className="text-xl font-bold text-center text-gray-900">Delete Exam Book</DialogTitle>
          <DialogDescription className="text-center text-[#6B7280]">
            Are you sure you want to permanently delete <span className="font-semibold text-gray-900">&ldquo;{title}&rdquo;</span> and all its tests? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6 flex sm:justify-center gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl flex-1 border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => onOpenChange(false)} className="rounded-xl flex-1 bg-red-500 hover:bg-red-600 text-white">
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ExamBooksPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const [publishStates, setPublishStates] = useState<Record<number, boolean>>(
    Object.fromEntries(mockBooks.map((b) => [b.id, b.published]))
  );

  return (
    <div className="space-y-6 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6">
      {/* Header Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">Good afternoon 👋</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Exam Books</h1>
          <p className="text-[#6B7280] text-sm">Manage TOEIC exam book collections and their tests.</p>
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
            <h2 className="text-xl font-bold text-gray-900">All Books</h2>
            <p className="text-[#6B7280] text-sm mt-1">Each book contains multiple exam tests linked to assignments.</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="rounded-[12px] bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white shadow-sm w-full sm:w-auto h-11 px-6">
            + Create Book
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockBooks.map((book) => (
            <div key={book.id} className="border border-gray-100 rounded-[20px] p-5 hover:border-blue-100 hover:shadow-sm transition-all bg-white flex flex-col">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-gray-900 text-lg">{book.title}</h3>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-50 text-gray-400 -mr-2 -mt-1">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-lg border-gray-100 p-1.5">
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                      <Link href={`/teacher/exam-management/books/${book.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Tests
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100 my-1" />
                    <DropdownMenuItem
                      className="rounded-lg cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
                      onClick={() => setDeleteTarget({ id: book.id, title: book.title })}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-[#6B7280] text-sm mb-4">
                {book.publisher} • {book.year}
              </p>
              
              <div className="flex items-center gap-4 text-sm text-[#6B7280] mb-6">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" /> {book.totalTests} tests
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                <Button variant="outline" asChild className="rounded-[10px] text-gray-700 border-gray-200 hover:bg-gray-50 h-9 px-4">
                  <Link href={`/teacher/exam-management/books/${book.id}`}>Manage</Link>
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{publishStates[book.id] ? "Published" : "Draft"}</span>
                  <Switch
                    checked={publishStates[book.id]}
                    onCheckedChange={(v: boolean) =>
                      setPublishStates((s) => ({ ...s, [book.id]: v }))
                    }
                    className="data-[state=checked]:bg-[#2B59FF]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <CreateBookDialog open={createOpen} onOpenChange={setCreateOpen} />
      {deleteTarget && (
        <DeleteDialog
          open={!!deleteTarget}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title={deleteTarget.title}
        />
      )}
    </div>
  );
}