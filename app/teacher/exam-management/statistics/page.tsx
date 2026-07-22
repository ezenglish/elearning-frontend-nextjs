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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Eye, Users, TrendingUp, Award, Clock, CheckCircle } from "lucide-react";

const mockBooks = [
  { id: 1, title: "ETS 2024" },
  { id: 2, title: "ETS 2025" },
  { id: 3, title: "Economy TOEIC RC" },
];

const mockTests = [
  { id: 1, title: "ETS 2024 - Test 1", bookId: 1 },
  { id: 2, title: "ETS 2024 - Test 2", bookId: 1 },
  { id: 3, title: "ETS 2025 - Test 1", bookId: 2 },
];

const mockBookStats = {
  totalAttempts: 342,
  students: 87,
  averageScore: 615,
  highestScore: 990,
};

const mockTestStats = {
  average: 620,
  highest: 985,
  lowest: 215,
  passRate: 72,
};

const mockPartStats = [
  { part: "Listening", accuracy: 74, questions: 100 },
  { part: "Reading", accuracy: 61, questions: 100 },
  { part: "Part 1", accuracy: 88, questions: 6 },
  { part: "Part 2", accuracy: 79, questions: 25 },
  { part: "Part 3", accuracy: 71, questions: 39 },
  { part: "Part 4", accuracy: 68, questions: 30 },
  { part: "Part 5", accuracy: 65, questions: 30 },
  { part: "Part 6", accuracy: 58, questions: 16 },
  { part: "Part 7", accuracy: 57, questions: 54 },
];

const mockAttempts = [
  {
    id: 1,
    student: "Nguyen Van A",
    score: 850,
    correct: 168,
    time: "1h 58m",
    mode: "Full Test",
    date: "2024-05-10",
  },
  {
    id: 2,
    student: "Tran Thi B",
    score: 720,
    correct: 143,
    time: "2h 00m",
    mode: "Full Test",
    date: "2024-05-11",
  },
  {
    id: 3,
    student: "Le Van C",
    score: 550,
    correct: 110,
    time: "1h 45m",
    mode: "Practice",
    date: "2024-05-12",
  },
  {
    id: 4,
    student: "Pham Thi D",
    score: 920,
    correct: 184,
    time: "1h 52m",
    mode: "Full Test",
    date: "2024-05-13",
  },
  {
    id: 5,
    student: "Hoang Van E",
    score: 480,
    correct: 96,
    time: "1h 30m",
    mode: "Practice",
    date: "2024-05-14",
  },
];

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = "text-gray-900",
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <div className={`text-2xl font-bold mt-1 ${color}`}>{value}</div>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function ExamStatisticsPage() {
  const [selectedBook, setSelectedBook] = useState("1");
  const [selectedTest, setSelectedTest] = useState("1");

  const filteredTests = mockTests.filter(
    (t) => t.bookId === Number(selectedBook)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Statistics</h1>
        <p className="text-muted-foreground">
          View performance analytics for exam books and tests.
        </p>
      </div>

      <Tabs defaultValue="book">
        <TabsList>
          <TabsTrigger value="book">Book Overview</TabsTrigger>
          <TabsTrigger value="test">Test Detail</TabsTrigger>
          <TabsTrigger value="attempts">Attempts</TabsTrigger>
        </TabsList>

        {/* ─── Book Statistics ─── */}
        <TabsContent value="book" className="space-y-6 mt-6">
          <div className="flex items-center gap-4">
            <Label className="text-sm font-medium whitespace-nowrap">
              Select Book
            </Label>
            <Select value={selectedBook} onValueChange={setSelectedBook}>
              <SelectTrigger className="w-[240px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {mockBooks.map((b) => (
                  <SelectItem key={b.id} value={String(b.id)}>
                    {b.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <StatCard
              icon={TrendingUp}
              label="Total Attempts"
              value={mockBookStats.totalAttempts}
            />
            <StatCard
              icon={Users}
              label="Students"
              value={mockBookStats.students}
            />
            <StatCard
              icon={Award}
              label="Average Score"
              value={mockBookStats.averageScore}
              color="text-blue-600"
            />
            <StatCard
              icon={Award}
              label="Highest Score"
              value={mockBookStats.highestScore}
              color="text-green-600"
            />
          </div>
        </TabsContent>

        {/* ─── Test Statistics ─── */}
        <TabsContent value="test" className="space-y-6 mt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium whitespace-nowrap">Book</span>
              <Select value={selectedBook} onValueChange={(v: string) => { setSelectedBook(v); setSelectedTest(""); }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockBooks.map((b) => (
                    <SelectItem key={b.id} value={String(b.id)}>
                      {b.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium whitespace-nowrap">Test</span>
              <Select value={selectedTest} onValueChange={setSelectedTest}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Select test..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredTests.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <StatCard
              icon={Award}
              label="Average Score"
              value={mockTestStats.average}
              color="text-blue-600"
            />
            <StatCard
              icon={Award}
              label="Highest Score"
              value={mockTestStats.highest}
              color="text-green-600"
            />
            <StatCard
              icon={Award}
              label="Lowest Score"
              value={mockTestStats.lowest}
              color="text-red-500"
            />
            <StatCard
              icon={CheckCircle}
              label="Pass Rate"
              value={`${mockTestStats.passRate}%`}
              sub="Score ≥ 450"
              color="text-emerald-600"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Part Accuracy</CardTitle>
              <CardDescription>
                Average accuracy per part across all attempts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockPartStats.map((p) => (
                <div key={p.part} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{p.part}</span>
                    <span className="text-muted-foreground">
                      {p.accuracy}% · {p.questions} questions
                    </span>
                  </div>
                  <Progress value={p.accuracy} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Attempts ─── */}
        <TabsContent value="attempts" className="space-y-6 mt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium whitespace-nowrap">Book</span>
              <Select value={selectedBook} onValueChange={setSelectedBook}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockBooks.map((b) => (
                    <SelectItem key={b.id} value={String(b.id)}>
                      {b.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium whitespace-nowrap">Test</span>
              <Select value={selectedTest} onValueChange={setSelectedTest}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Select test..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredTests.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Student Attempts</CardTitle>
              <CardDescription>
                All student submissions for the selected test.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead className="text-center">Score</TableHead>
                    <TableHead className="text-center">Correct</TableHead>
                    <TableHead className="text-center">Time</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Detail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockAttempts.map((attempt) => (
                    <TableRow key={attempt.id}>
                      <TableCell className="font-medium">
                        {attempt.student}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`font-bold ${
                            attempt.score >= 700
                              ? "text-green-600"
                              : attempt.score >= 450
                                ? "text-blue-600"
                                : "text-red-500"
                          }`}
                        >
                          {attempt.score}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {attempt.correct}/200
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          {attempt.time}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            attempt.mode === "Full Test" ? "default" : "secondary"
                          }
                        >
                          {attempt.mode}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {attempt.date}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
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

function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <label className={className}>{children}</label>;
}