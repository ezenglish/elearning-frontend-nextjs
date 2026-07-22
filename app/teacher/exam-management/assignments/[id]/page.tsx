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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Edit,
  Download,
  Upload,
  MoreHorizontal,
  Volume2,
  ImageIcon,
  FileText,
} from "lucide-react";
import Link from "next/link";

const mockAssignment = {
  id: 1,
  title: "ETS 2024 Test 1",
  description: "Full TOEIC test from ETS 2024 official book",
  durationMinutes: 120,
  totalQuestions: 200,
  totalParts: 7,
  createdAt: "2024-01-10",
};

const mockQuestions = [
  {
    id: 1,
    part: 1,
    questionNo: 1,
    type: "Photo Description",
    hasImage: true,
    hasAudio: true,
    options: 4,
  },
  {
    id: 2,
    part: 1,
    questionNo: 2,
    type: "Photo Description",
    hasImage: true,
    hasAudio: true,
    options: 4,
  },
  {
    id: 3,
    part: 2,
    questionNo: 7,
    type: "Question-Response",
    hasImage: false,
    hasAudio: true,
    options: 3,
  },
  {
    id: 4,
    part: 5,
    questionNo: 101,
    type: "Incomplete Sentences",
    hasImage: false,
    hasAudio: false,
    options: 4,
  },
  {
    id: 5,
    part: 6,
    questionNo: 131,
    type: "Text Completion",
    hasImage: false,
    hasAudio: false,
    options: 4,
  },
  {
    id: 6,
    part: 7,
    questionNo: 147,
    type: "Reading Comprehension",
    hasImage: false,
    hasAudio: false,
    options: 4,
  },
];

function EditAssignmentDialog({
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
          <DialogTitle>Edit Assignment</DialogTitle>
          <DialogDescription>Update assignment information.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" defaultValue={mockAssignment.title} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              defaultValue={mockAssignment.description}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              defaultValue={mockAssignment.durationMinutes}
            />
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

function ExportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>Export Assignment</DialogTitle>
          <DialogDescription>Choose export format.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Select defaultValue="excel">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="excel">Excel (.xlsx)</SelectItem>
              <SelectItem value="csv">CSV (.csv)</SelectItem>
              <SelectItem value="json">JSON (.json)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const partColors: Record<number, string> = {
  1: "bg-blue-100 text-blue-800",
  2: "bg-green-100 text-green-800",
  3: "bg-yellow-100 text-yellow-800",
  4: "bg-orange-100 text-orange-800",
  5: "bg-purple-100 text-purple-800",
  6: "bg-pink-100 text-pink-800",
  7: "bg-red-100 text-red-800",
};

export default function AssignmentDetailPage() {
  const [editOpen, setEditOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/teacher/exam-management/assignments">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">
            {mockAssignment.title}
          </h1>
          <p className="text-muted-foreground">{mockAssignment.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setExportOpen(true)}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import Questions
          </Button>
          <Button onClick={() => setEditOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {mockAssignment.durationMinutes}
            </div>
            <p className="text-sm text-muted-foreground">Duration (min)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {mockAssignment.totalQuestions}
            </div>
            <p className="text-sm text-muted-foreground">Total Questions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {mockAssignment.totalParts}
            </div>
            <p className="text-sm text-muted-foreground">Parts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {mockAssignment.createdAt}
            </div>
            <p className="text-sm text-muted-foreground">Created</p>
          </CardContent>
        </Card>
      </div>

      {/* Questions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
          <CardDescription>
            {mockQuestions.length} of {mockAssignment.totalQuestions} questions
            shown
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Part</TableHead>
                <TableHead className="w-[100px]">No.</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-center">Media</TableHead>
                <TableHead className="text-center">Options</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockQuestions.map((q) => (
                <TableRow key={q.id}>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${partColors[q.part]}`}
                    >
                      Part {q.part}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono">#{q.questionNo}</TableCell>
                  <TableCell>{q.type}</TableCell>
                  <TableCell>
                    <div className="flex justify-center gap-2">
                      {q.hasAudio && (
                        <Volume2 className="h-4 w-4 text-blue-500" />
                      )}
                      {q.hasImage && (
                        <ImageIcon className="h-4 w-4 text-green-500" />
                      )}
                      {!q.hasAudio && !q.hasImage && (
                        <FileText className="h-4 w-4 text-gray-300" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{q.options}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View</DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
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

      <EditAssignmentDialog open={editOpen} onOpenChange={setEditOpen} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
    </div>
  );
}