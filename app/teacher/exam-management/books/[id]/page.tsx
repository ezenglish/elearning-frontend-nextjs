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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create Test</DialogTitle>
          <DialogDescription>
            Add a new test to {mockBook.title}. Select an assignment to link
            questions.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Assignment</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select assignment..." />
              </SelectTrigger>
              <SelectContent>
                {mockAssignments.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="testNo">Test Number</Label>
              <Input id="testNo" type="number" placeholder="5" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (min)</Label>
              <Input id="duration" type="number" placeholder="120" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="testTitle">Title</Label>
            <Input id="testTitle" placeholder="e.g. Test 5" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)}>Create</Button>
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
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Change Assignment</DialogTitle>
          <DialogDescription>
            Change assignment for &ldquo;{testTitle}&rdquo;.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-2">
            <Label>Assignment</Label>
            <Select defaultValue={currentAssignment}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {mockAssignments.map((a) => (
                  <SelectItem key={a.id} value={a.title}>
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)}>Save</Button>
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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Edit Book</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input defaultValue={mockBook.title} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Publisher</Label>
              <Input defaultValue={mockBook.publisher} />
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Input type="number" defaultValue={mockBook.year} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input defaultValue={mockBook.description} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)}>Save Changes</Button>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/teacher/exam-management/books">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              {mockBook.title}
            </h1>
            {published ? (
              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                <Globe className="mr-1 h-3 w-3" />
                Published
              </Badge>
            ) : (
              <Badge variant="secondary">
                <GlobeLock className="mr-1 h-3 w-3" />
                Draft
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">
            {mockBook.publisher} · {mockBook.year}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Published</span>
            <Switch checked={published} onCheckedChange={setPublished} />
          </div>
          <Button variant="outline" onClick={() => setEditBookOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Book
          </Button>
          <Button onClick={() => setCreateTestOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Test
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{tests.length}</div>
            <p className="text-sm text-muted-foreground">Total Tests</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{mockBook.publisher}</div>
            <p className="text-sm text-muted-foreground">Publisher</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{mockBook.year}</div>
            <p className="text-sm text-muted-foreground">Year</p>
          </CardContent>
        </Card>
      </div>

      {/* Tests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tests</CardTitle>
          <CardDescription>
            Drag rows to reorder. Order is saved automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]"></TableHead>
                <TableHead className="w-[80px]">No.</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Assignment</TableHead>
                <TableHead className="text-center">Duration</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                  className={dragIdx === idx ? "opacity-50" : ""}
                >
                  <TableCell>
                    <GripVertical className="h-4 w-4 text-gray-300 cursor-grab" />
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    #{test.testNo}
                  </TableCell>
                  <TableCell className="font-medium">{test.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{test.assignmentTitle}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {test.durationMinutes} min
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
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
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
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