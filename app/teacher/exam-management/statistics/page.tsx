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
  iconBg = "bg-gray-50",
  iconColor = "text-gray-500",
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  iconBg?: string;
  iconColor?: string;
}) {
  return (
    <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-[#6B7280]">{label}</p>
            <div className={`text-2xl sm:text-3xl font-bold mt-1.5 ${color}`}>{value}</div>
            {sub && <p className="text-xs font-medium text-gray-500 mt-1.5">{sub}</p>}
          </div>
          <div className={`p-3 rounded-2xl ${iconBg}`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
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
    <div className="space-y-8 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6 rounded-[32px]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Statistics</h1>
        <p className="text-[#6B7280] mt-1.5 text-sm sm:text-base">
          View performance analytics for exam books and tests.
        </p>
      </div>

      <Tabs defaultValue="book" className="w-full">
        <TabsList className="bg-white p-1 rounded-2xl border border-gray-100 shadow-sm mb-6 h-auto flex flex-wrap sm:flex-nowrap">
          <TabsTrigger value="book" className="rounded-xl data-[state=active]:bg-[#2B59FF] data-[state=active]:text-white text-gray-600 py-2.5 px-6 font-medium transition-all flex-1 sm:flex-none">
            Book Overview
          </TabsTrigger>
          <TabsTrigger value="test" className="rounded-xl data-[state=active]:bg-[#2B59FF] data-[state=active]:text-white text-gray-600 py-2.5 px-6 font-medium transition-all flex-1 sm:flex-none">
            Test Detail
          </TabsTrigger>
          <TabsTrigger value="attempts" className="rounded-xl data-[state=active]:bg-[#2B59FF] data-[state=active]:text-white text-gray-600 py-2.5 px-6 font-medium transition-all flex-1 sm:flex-none">
            Attempts
          </TabsTrigger>
        </TabsList>

        {/* ─── Book Statistics ─── */}
        <TabsContent value="book" className="space-y-6 m-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-4 rounded-[24px] shadow-sm border-0">
            <Label className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[80px]">
              Select Book
            </Label>
            <Select value={selectedBook} onValueChange={setSelectedBook}>
              <SelectTrigger className="w-full sm:w-[280px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                {mockBooks.map((b) => (
                  <SelectItem key={b.id} value={String(b.id)} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                    {b.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={TrendingUp}
              label="Total Attempts"
              value={mockBookStats.totalAttempts}
              iconBg="bg-blue-50"
              iconColor="text-[#2B59FF]"
            />
            <StatCard
              icon={Users}
              label="Students"
              value={mockBookStats.students}
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
            <StatCard
              icon={Award}
              label="Average Score"
              value={mockBookStats.averageScore}
              color="text-blue-600"
              iconBg="bg-orange-50"
              iconColor="text-orange-600"
            />
            <StatCard
              icon={Award}
              label="Highest Score"
              value={mockBookStats.highestScore}
              color="text-emerald-600"
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
          </div>
        </TabsContent>

        {/* ─── Test Statistics ─── */}
        <TabsContent value="test" className="space-y-6 m-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white p-4 rounded-[24px] shadow-sm border-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Book</span>
              <Select value={selectedBook} onValueChange={(v: string) => { setSelectedBook(v); setSelectedTest(""); }}>
                <SelectTrigger className="w-full sm:w-[200px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {mockBooks.map((b) => (
                    <SelectItem key={b.id} value={String(b.id)} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {b.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-100"></div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Test</span>
              <Select value={selectedTest} onValueChange={setSelectedTest}>
                <SelectTrigger className="w-full sm:w-[240px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue placeholder="Select test..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {filteredTests.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Award}
              label="Average Score"
              value={mockTestStats.average}
              color="text-blue-600"
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />
            <StatCard
              icon={Award}
              label="Highest Score"
              value={mockTestStats.highest}
              color="text-emerald-600"
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
            <StatCard
              icon={Award}
              label="Lowest Score"
              value={mockTestStats.lowest}
              color="text-red-500"
              iconBg="bg-red-50"
              iconColor="text-red-500"
            />
            <StatCard
              icon={CheckCircle}
              label="Pass Rate"
              value={`${mockTestStats.passRate}%`}
              sub="Score ≥ 450"
              color="text-purple-600"
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
          </div>

          <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
            <CardHeader className="px-6 py-6 border-b border-gray-50">
              <CardTitle className="text-lg font-bold text-gray-900">Part Accuracy</CardTitle>
              <CardDescription className="text-[#6B7280] text-sm mt-1">
                Average accuracy per part across all attempts.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {mockPartStats.map((p) => (
                <div key={p.part} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-gray-700">{p.part}</span>
                    <span className="text-[#6B7280] font-medium bg-gray-50 px-2.5 py-1 rounded-lg">
                      <span className={p.accuracy >= 70 ? "text-emerald-600 font-bold" : p.accuracy >= 50 ? "text-blue-600 font-bold" : "text-orange-600 font-bold"}>{p.accuracy}%</span>
                      <span className="mx-1.5 text-gray-300">|</span>
                      {p.questions} questions
                    </span>
                  </div>
                  <Progress 
                    value={p.accuracy} 
                    className="h-2.5 bg-gray-100" 
                    indicatorClassName={p.accuracy >= 70 ? "bg-emerald-500" : p.accuracy >= 50 ? "bg-[#2B59FF]" : "bg-orange-500"}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Attempts ─── */}
        <TabsContent value="attempts" className="space-y-6 m-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white p-4 rounded-[24px] shadow-sm border-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Book</span>
              <Select value={selectedBook} onValueChange={setSelectedBook}>
                <SelectTrigger className="w-full sm:w-[200px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {mockBooks.map((b) => (
                    <SelectItem key={b.id} value={String(b.id)} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {b.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-100"></div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Test</span>
              <Select value={selectedTest} onValueChange={setSelectedTest}>
                <SelectTrigger className="w-full sm:w-[240px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue placeholder="Select test..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {filteredTests.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
            <CardHeader className="px-6 py-6 border-b border-gray-50">
              <CardTitle className="text-lg font-bold text-gray-900">Student Attempts</CardTitle>
              <CardDescription className="text-[#6B7280] text-sm mt-1">
                All student submissions for the selected test.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-[#F8F9FB]/50">
                    <TableRow className="border-b-0 hover:bg-transparent">
                      <TableHead className="font-semibold text-gray-500 pl-6 h-12">Student</TableHead>
                      <TableHead className="text-center font-semibold text-gray-500 h-12">Score</TableHead>
                      <TableHead className="text-center font-semibold text-gray-500 h-12">Correct</TableHead>
                      <TableHead className="text-center font-semibold text-gray-500 h-12">Time</TableHead>
                      <TableHead className="font-semibold text-gray-500 h-12">Mode</TableHead>
                      <TableHead className="font-semibold text-gray-500 h-12">Date</TableHead>
                      <TableHead className="text-right font-semibold text-gray-500 pr-6 h-12">Detail</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockAttempts.map((attempt) => (
                      <TableRow key={attempt.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                        <TableCell className="font-bold text-gray-900 pl-6 py-4">
                          {attempt.student}
                        </TableCell>
                        <TableCell className="text-center py-4">
                          <Badge
                            className={`font-bold px-3 py-1 border-0 rounded-lg ${
                              attempt.score >= 700
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : attempt.score >= 450
                                  ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
                                  : "bg-red-50 text-red-700 hover:bg-red-100"
                            }`}
                          >
                            {attempt.score}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-medium text-gray-700 py-4">
                          {attempt.correct}<span className="text-gray-400">/200</span>
                        </TableCell>
                        <TableCell className="text-center py-4">
                          <div className="inline-flex items-center justify-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-lg text-[#6B7280] font-medium text-sm">
                            <Clock className="h-3.5 w-3.5 text-gray-400" />
                            {attempt.time}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge
                            className={`border-0 font-medium px-2.5 py-0.5 rounded-md ${
                              attempt.mode === "Full Test" ? "bg-purple-50 text-purple-700 hover:bg-purple-100" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                          >
                            {attempt.mode}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[#6B7280] font-medium py-4">
                          {attempt.date}
                        </TableCell>
                        <TableCell className="text-right pr-6 py-4">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-[#2B59FF]">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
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