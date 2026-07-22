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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  ArrowLeft,
  Edit,
  Plus,
  MoreHorizontal,
  GripVertical,
  Trash2,
  RefreshCw,
  Globe,
  GlobeLock,
  BookOpen,
  Calendar,
  FileText,
  Clock,
} from "lucide-react";
import Link from "next/link";

const mockBook = {
  id: 1,
  title: "ETS 2024",
  publisher: "ETS",
  year: 2024,
  description: "Official ETS TOEIC practice tests 2024",
  published: true,
  totalTests: 5,
};

const mockAssignments = [
  { id: 1, title: "ETS 2024 Test 1" },
  { id: 2, title: "ETS 2024 Test 2" },
  { id: 3, title: "ETS 2024 Test 3" },
  { id: 4, title: "ETS 2025 Test 1" },
];

const initialTests = [
  {
    id: 1,
    testNo: 1,
    title: "Test 1",
    assignmentTitle: "ETS 2024 Test 1",
    durationMinutes: 120,
  },
  {
    id: 2,
    testNo: 2,
    title: "Test 2",
    assignmentTitle: "ETS 2024 Test 2",
    durationMinutes: 120,
  },
  {
    id: 3,
    testNo: 3,
    title: "Test 3",
    assignmentTitle: "ETS 2024 Test 3",
    durationMinutes: 120,
  },
  {
    id: 4,
    testNo: 4,
    title: "Mini Test A",
    assignmentTitle: "ETS 2025 Test 1",
    durationMinutes: 60,
  },
];

function CreateTestDialog({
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
          <DialogTitle className="text-xl font-bold text-gray-900">Create Test</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Add a new test to {mockBook.title}. Select an assignment to link
            questions.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Assignment</Label>
            <Select>
              <SelectTrigger className="rounded-xl border-gray-200 focus:ring-[#2B59FF]">
                <SelectValue placeholder="Select assignment..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                {mockAssignments.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="testNo" className="font-medium text-gray-700">Test Number</Label>
              <Input id="testNo" type="number" placeholder="5" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration" className="font-medium text-gray-700">Duration (min)</Label>
              <Input id="duration" type="number" placeholder="120" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="testTitle" className="font-medium text-gray-700">Title</Label>
            <Input id="testTitle" placeholder="e.g. Test 5" className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChangeAssignmentDialog({
  open,
  onOpenChange,
  testTitle,
  currentAssignment,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  testTitle: string;
  currentAssignment: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Change Assignment</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Change assignment for &ldquo;{testTitle}&rdquo;.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Assignment</Label>
            <Select defaultValue={currentAssignment}>
              <SelectTrigger className="rounded-xl border-gray-200 focus:ring-[#2B59FF]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                {mockAssignments.map((a) => (
                  <SelectItem key={a.id} value={a.title} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditBookDialog({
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
          <DialogTitle className="text-xl font-bold text-gray-900">Edit Book</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Title</Label>
            <Input defaultValue={mockBook.title} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-medium text-gray-700">Publisher</Label>
              <Input defaultValue={mockBook.publisher} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
            <div className="space-y-2">
              <Label className="font-medium text-gray-700">Year</Label>
              <Input type="number" defaultValue={mockBook.year} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Description</Label>
            <Input defaultValue={mockBook.description} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BookDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [createTestOpen, setCreateTestOpen] = useState(false);
  const [editBookOpen, setEditBookOpen] = useState(false);
  const [changeAssignmentTarget, setChangeAssignmentTarget] = useState<{
    testTitle: string;
    assignment: string;
  } | null>(null);
  const [published, setPublished] = useState(mockBook.published);
  const [tests, setTests] = useState(initialTests);

  // Simple drag-to-reorder state
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  function handleDragStart(idx: number) {
    setDragIdx(idx);
  }

  function handleDrop(idx: number) {
    if (dragIdx === null || dragIdx === idx) return;
    const next = [...tests];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(idx, 0, moved);
    setTests(next);
    setDragIdx(null);
  }

  return (
    <div className="space-y-8 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6 rounded-[32px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="h-10 w-10 rounded-full hover:bg-white shrink-0">
          <Link href="/teacher/exam-management/books">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {mockBook.title}
            </h1>
            {published ? (
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 font-medium px-2.5 py-0.5 rounded-full">
                <Globe className="mr-1.5 h-3.5 w-3.5" />
                Published
              </Badge>
            ) : (
              <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0 font-medium px-2.5 py-0.5 rounded-full">
                <GlobeLock className="mr-1.5 h-3.5 w-3.5" />
                Draft
              </Badge>
            )}
          </div>
          <p className="text-[#6B7280] text-sm sm:text-base">
            {mockBook.publisher} · {mockBook.year}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
            <span className="font-medium">Published</span>
            <Switch checked={published} onCheckedChange={setPublished} className="data-[state=checked]:bg-[#2B59FF]" />
          </div>
          <Button variant="outline" onClick={() => setEditBookOpen(true)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50 bg-white shadow-sm flex-1 sm:flex-none">
            <Edit className="mr-2 h-4 w-4" />
            Edit Book
          </Button>
          <Button onClick={() => setCreateTestOpen(true)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white shadow-sm shadow-blue-500/20 flex-1 sm:flex-none">
            <Plus className="mr-2 h-4 w-4" />
            Add Test
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6 flex items-center gap-4">
             <div className="p-3 bg-purple-50 rounded-2xl">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
               <p className="text-sm font-medium text-[#6B7280]">Total Tests</p>
              <div className="text-2xl font-bold text-gray-900 mt-0.5">{tests.length}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-2xl">
              <BookOpen className="h-6 w-6 text-[#2B59FF]" />
            </div>
             <div>
               <p className="text-sm font-medium text-[#6B7280]">Publisher</p>
              <div className="text-lg font-bold text-gray-900 mt-1 truncate">{mockBook.publisher}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-orange-50 rounded-2xl">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <div>
               <p className="text-sm font-medium text-[#6B7280]">Year</p>
              <div className="text-2xl font-bold text-gray-900 mt-0.5">{mockBook.year}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tests Table */}
      <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
        <CardHeader className="px-6 py-6 border-b border-gray-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">Tests</CardTitle>
            <CardDescription className="text-[#6B7280] text-sm mt-1">
              Drag rows to reorder. Order is saved automatically.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[#F8F9FB]/50">
                <TableRow className="border-b-0 hover:bg-transparent">
                  <TableHead className="w-[40px] pl-6 h-12"></TableHead>
                  <TableHead className="w-[80px] font-semibold text-gray-500 h-12">No.</TableHead>
                  <TableHead className="font-semibold text-gray-500 h-12">Title</TableHead>
                  <TableHead className="font-semibold text-gray-500 h-12">Assignment</TableHead>
                  <TableHead className="text-center font-semibold text-gray-500 h-12">Duration</TableHead>
                  <TableHead className="text-right font-semibold text-gray-500 pr-6 h-12">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tests.map((test, idx) => (
                  <TableRow
                    key={test.id}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(e: React.DragEvent<HTMLTableRowElement>) => e.preventDefault()}
                    onDrop={() => handleDrop(idx)}
                    className={`border-b border-gray-50 hover:bg-blue-50/30 transition-colors ${dragIdx === idx ? "opacity-50 bg-gray-50" : ""}`}
                  >
                    <TableCell className="pl-6 py-4">
                      <GripVertical className="h-4 w-4 text-gray-400 cursor-grab hover:text-gray-600 active:cursor-grabbing" />
                    </TableCell>
                    <TableCell className="font-mono text-[#6B7280] py-4">
                      #{test.testNo}
                    </TableCell>
                    <TableCell className="font-bold text-gray-900 py-4">{test.title}</TableCell>
                    <TableCell className="py-4">
                      <Badge className="bg-purple-50 text-purple-700 hover:bg-purple-100 border-0 font-medium px-2.5 py-0.5 rounded-md">
                        {test.assignmentTitle}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center justify-center gap-1.5 text-[#6B7280]">
                        <Clock className="h-4 w-4" />
                        <span>{test.durationMinutes} min</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6 py-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-100 text-gray-500">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg border-gray-100 p-1.5">
                          <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]"
                            onClick={() =>
                              setChangeAssignmentTarget({
                                testTitle: test.title,
                                assignment: test.assignmentTitle,
                              })
                            }
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Change Assignment
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-gray-100 my-1" />
                          <DropdownMenuItem className="rounded-lg cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <CreateTestDialog open={createTestOpen} onOpenChange={setCreateTestOpen} />
      <EditBookDialog open={editBookOpen} onOpenChange={setEditBookOpen} />
      {changeAssignmentTarget && (
        <ChangeAssignmentDialog
          open={!!changeAssignmentTarget}
          onOpenChange={(v) => !v && setChangeAssignmentTarget(null)}
          testTitle={changeAssignmentTarget.testTitle}
          currentAssignment={changeAssignmentTarget.assignment}
        />
      )}
    </div>
  );
}