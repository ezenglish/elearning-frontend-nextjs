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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create Exam Book</DialogTitle>
          <DialogDescription>
            Add a new exam book collection. Tests can be added after creation.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="e.g. ETS 2024" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="publisher">Publisher</Label>
              <Input id="publisher" placeholder="e.g. ETS" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input id="year" type="number" placeholder="2024" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Optional description" rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="thumbnail">Thumbnail URL</Label>
            <Input id="thumbnail" placeholder="https://..." />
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
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Delete Exam Book</DialogTitle>
          <DialogDescription>
            Permanently delete &ldquo;{title}&rdquo; and all its tests?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => onOpenChange(false)}>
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exam Books</h1>
          <p className="text-muted-foreground">
            Manage TOEIC exam book collections and their tests.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Book
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Books</CardTitle>
          <CardDescription>
            Each book contains multiple exam tests linked to assignments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book</TableHead>
                <TableHead>Publisher</TableHead>
                <TableHead className="text-center">Year</TableHead>
                <TableHead className="text-center">Tests</TableHead>
                <TableHead className="text-center">Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockBooks.map((book) => (
                <TableRow key={book.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-8 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-4 w-4 text-gray-400" />
                      </div>
                      <span className="font-medium">{book.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {book.publisher}
                  </TableCell>
                  <TableCell className="text-center">{book.year}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{book.totalTests} tests</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Switch
                        checked={publishStates[book.id]}
                        onCheckedChange={(v: boolean) =>
                          setPublishStates((s) => ({ ...s, [book.id]: v }))
                        }
                      />
                      {publishStates[book.id] ? (
                        <Globe className="h-4 w-4 text-green-500" />
                      ) : (
                        <GlobeLock className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/teacher/exam-management/books/${book.id}`}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Tests
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() =>
                            setDeleteTarget({ id: book.id, title: book.title })
                          }
                        >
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