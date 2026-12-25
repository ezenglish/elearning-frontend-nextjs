"use client";

import { useState, useEffect } from "react";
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
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import Link from "next/link";

function formatDate(dateString: string) {
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type Book = { book_id: string; title: string };
type Test = { test_id: string; title: string };

type BookStats = {
  totalAttempts: number;
  students: number;
  averageScore: number;
  highestScore: number;
};

type TestStats = {
  average: number;
  highest: number;
  lowest: number;
  passRate: number;
};

type PartStat = {
  partName: string;
  accuracy: number;
  questionsCount: number;
};

type Attempt = {
  attempt_id: string;
  student: string;
  score: number;
  correct: number;
  time: string;
  mode: string;
  date: string;
};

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
  const [books, setBooks] = useState<Book[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [selectedBook, setSelectedBook] = useState<string>("");
  const [selectedTest, setSelectedTest] = useState<string>("");
  
  const [bookStats, setBookStats] = useState<BookStats | null>(null);
  const [testStats, setTestStats] = useState<TestStats | null>(null);
  const [partStats, setPartStats] = useState<PartStat[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api.get("/teacher/exam-books").then(res => {
      if (!cancelled) {
        const data = (res.data as any)?.data ?? res.data;
        if (data.length > 0) {
          setBooks(data);
          setSelectedBook(data[0].book_id);
        }
      }
    }).catch((error) => {
      if (!cancelled) {
        setLoadError((prev) =>
          prev || getApiErrorMessage(error, "Không thể tải danh sách bộ đề. Vui lòng thử lại.")
        );
      }
    });
    return () => { cancelled = true; };
  }, [retryKey]);

  useEffect(() => {
    if (!selectedBook) return;
    let cancelled = false;
    api.get(`/teacher/exam-books/${selectedBook}/tests`).then(res => {
      if (!cancelled) {
        const data = (res.data as any)?.data ?? res.data;
        setTests(data);
        if (data.length > 0) {
          setSelectedTest(data[0].test_id);
        } else {
          setSelectedTest("");
        }
      }
    }).catch((error) => {
      if (!cancelled) {
        setLoadError((prev) =>
          prev || getApiErrorMessage(error, "Không thể tải danh sách bài test. Vui lòng thử lại.")
        );
      }
    });

    api.get(`/teacher/exam-books/${selectedBook}/statistics`).then(res => {
      if (!cancelled) {
        setBookStats((res.data as any)?.data ?? res.data);
      }
    }).catch((error) => {
      if (!cancelled) {
        setLoadError((prev) =>
          prev || getApiErrorMessage(error, "Không thể tải thống kê bộ đề. Vui lòng thử lại.")
        );
      }
    });

    return () => { cancelled = true; };
  }, [selectedBook, retryKey]);

  useEffect(() => {
    if (!selectedTest) {
      setTestStats(null);
      setPartStats([]);
      setAttempts([]);
      return;
    }
    let cancelled = false;
    api.get(`/teacher/exam-tests/${selectedTest}/statistics`).then(res => {
      if (!cancelled) setTestStats((res.data as any)?.data ?? res.data);
    }).catch((error) => {
      if (!cancelled) {
        setLoadError((prev) =>
          prev || getApiErrorMessage(error, "Không thể tải thống kê bài test. Vui lòng thử lại.")
        );
      }
    });

    api.get(`/teacher/exam-tests/${selectedTest}/parts`).then(res => {
      if (!cancelled) setPartStats((res.data as any)?.data ?? res.data);
    }).catch((error) => {
      if (!cancelled) {
        setLoadError((prev) =>
          prev || getApiErrorMessage(error, "Không thể tải thống kê từng phần. Vui lòng thử lại.")
        );
      }
    });

    api.get(`/teacher/exam-tests/${selectedTest}/attempts`).then(res => {
      if (!cancelled) {
        const data = ((res.data as any)?.data ?? res.data)?.items ?? [];
        setAttempts(data.map((a: any) => ({
          attempt_id: a.attempt_id,
          student: a.user?.full_name || "Unknown",
          score: a.total_score || 0,
          correct: (a.listening_correct || 0) + (a.reading_correct || 0),
          time: `${Math.floor(a.duration_seconds / 60)}m ${a.duration_seconds % 60}s`,
          mode: "Full Test", // mock or adjust if real schema has test mode
          date: formatDate(a.started_at),
        })));
      }
    }).catch((error) => {
      if (!cancelled) {
        setLoadError((prev) =>
          prev || getApiErrorMessage(error, "Không thể tải danh sách lượt làm bài. Vui lòng thử lại.")
        );
      }
    });

    return () => { cancelled = true; };
  }, [selectedTest, retryKey]);

  return (
    <div className="space-y-8 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6 rounded-[32px]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Thống kê</h1>
        <p className="text-[#6B7280] mt-1.5 text-sm sm:text-base">
          Xem phân tích hiệu quả cho các bộ đề và bài kiểm tra.
        </p>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => {
              setLoadError("");
              setRetryKey((key) => key + 1);
            }}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      ) : null}

      <Tabs defaultValue="book" className="w-full">
        <TabsList className="bg-white p-1 rounded-2xl border border-gray-100 shadow-sm mb-6 h-auto flex flex-wrap sm:flex-nowrap">
          <TabsTrigger value="book" className="rounded-xl data-[state=active]:bg-[#2B59FF] data-[state=active]:text-white text-gray-600 py-2.5 px-6 font-medium transition-all flex-1 sm:flex-none">
            Tổng quan Bộ đề
          </TabsTrigger>
          <TabsTrigger value="test" className="rounded-xl data-[state=active]:bg-[#2B59FF] data-[state=active]:text-white text-gray-600 py-2.5 px-6 font-medium transition-all flex-1 sm:flex-none">
            Chi tiết Test
          </TabsTrigger>
          <TabsTrigger value="attempts" className="rounded-xl data-[state=active]:bg-[#2B59FF] data-[state=active]:text-white text-gray-600 py-2.5 px-6 font-medium transition-all flex-1 sm:flex-none">
            Lượt làm bài
          </TabsTrigger>
        </TabsList>

        {/* ─── Book Statistics ─── */}
        <TabsContent value="book" className="space-y-6 m-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-4 rounded-[24px] shadow-sm border-0">
            <Label className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[80px]">
              Chọn bộ đề
            </Label>
            <Select value={selectedBook} onValueChange={(value: string) => { setLoadError(""); setSelectedBook(value); }}>
              <SelectTrigger className="w-full sm:w-[280px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                {books.map((b) => (
                  <SelectItem key={b.book_id} value={b.book_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                    {b.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={TrendingUp}
              label="Tổng lượt làm bài"
              value={bookStats?.totalAttempts ?? 0}
              iconBg="bg-blue-50"
              iconColor="text-[#2B59FF]"
            />
            <StatCard
              icon={Users}
              label="Số học sinh"
              value={bookStats?.students ?? 0}
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
            <StatCard
              icon={Award}
              label="Điểm trung bình"
              value={bookStats?.averageScore ?? 0}
              color="text-blue-600"
              iconBg="bg-orange-50"
              iconColor="text-orange-600"
            />
            <StatCard
              icon={Award}
              label="Điểm cao nhất"
              value={bookStats?.highestScore ?? 0}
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
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Bộ đề</span>
              <Select value={selectedBook} onValueChange={(value: string) => { setLoadError(""); setSelectedBook(value); }}>
                <SelectTrigger className="w-full sm:w-[200px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {books.map((b) => (
                    <SelectItem key={b.book_id} value={b.book_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {b.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-100"></div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Test</span>
              <Select value={selectedTest} onValueChange={(value: string) => { setLoadError(""); setSelectedTest(value); }}>
                <SelectTrigger className="w-full sm:w-[240px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue placeholder="Chọn test..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {tests.map((t) => (
                    <SelectItem key={t.test_id} value={t.test_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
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
              label="Điểm trung bình"
              value={testStats?.average ?? 0}
              color="text-blue-600"
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />
            <StatCard
              icon={Award}
              label="Điểm cao nhất"
              value={testStats?.highest ?? 0}
              color="text-emerald-600"
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
            <StatCard
              icon={Award}
              label="Điểm thấp nhất"
              value={testStats?.lowest ?? 0}
              color="text-red-500"
              iconBg="bg-red-50"
              iconColor="text-red-500"
            />
            <StatCard
              icon={CheckCircle}
              label="Tỷ lệ đạt"
              value={`${testStats?.passRate ?? 0}%`}
              sub="Điểm ≥ 450"
              color="text-purple-600"
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
          </div>

          <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
            <CardHeader className="px-6 py-6 border-b border-gray-50">
              <CardTitle className="text-lg font-bold text-gray-900">Độ chính xác từng Phần</CardTitle>
              <CardDescription className="text-[#6B7280] text-sm mt-1">
                Độ chính xác trung bình mỗi phần qua tất cả các lượt làm bài.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {partStats.map((p) => (
                <div key={p.partName} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-gray-700">{p.partName}</span>
                    <span className="text-[#6B7280] font-medium bg-gray-50 px-2.5 py-1 rounded-lg">
                      <span className={p.accuracy >= 70 ? "text-emerald-600 font-bold" : p.accuracy >= 50 ? "text-blue-600 font-bold" : "text-orange-600 font-bold"}>{p.accuracy}%</span>
                      <span className="mx-1.5 text-gray-300">|</span>
                      {p.questionsCount} câu hỏi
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
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Bộ đề</span>
              <Select value={selectedBook} onValueChange={(value: string) => { setLoadError(""); setSelectedBook(value); }}>
                <SelectTrigger className="w-full sm:w-[200px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {books.map((b) => (
                    <SelectItem key={b.book_id} value={b.book_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {b.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-100"></div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap min-w-[40px]">Test</span>
              <Select value={selectedTest} onValueChange={(value: string) => { setLoadError(""); setSelectedTest(value); }}>
                <SelectTrigger className="w-full sm:w-[240px] rounded-xl border-gray-200 focus:ring-[#2B59FF] bg-[#F8F9FB]">
                  <SelectValue placeholder="Chọn test..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                  {tests.map((t) => (
                    <SelectItem key={t.test_id} value={t.test_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
            <CardHeader className="px-6 py-6 border-b border-gray-50">
              <CardTitle className="text-lg font-bold text-gray-900">Lượt làm bài của học sinh</CardTitle>
              <CardDescription className="text-[#6B7280] text-sm mt-1">
                Tất cả các bài làm của học sinh cho bài test đã chọn.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-[#F8F9FB]/50">
                    <TableRow className="border-b-0 hover:bg-transparent">
                      <TableHead className="font-semibold text-gray-500 pl-6 h-12">Học sinh</TableHead>
                      <TableHead className="text-center font-semibold text-gray-500 h-12">Điểm</TableHead>
                      <TableHead className="text-center font-semibold text-gray-500 h-12">Số câu đúng</TableHead>
                      <TableHead className="text-center font-semibold text-gray-500 h-12">Thời gian</TableHead>
                      <TableHead className="font-semibold text-gray-500 h-12">Chế độ</TableHead>
                      <TableHead className="font-semibold text-gray-500 h-12">Ngày làm</TableHead>
                      <TableHead className="text-right font-semibold text-gray-500 pr-6 h-12">Chi tiết</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attempts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-[#6B7280]">Không tìm thấy lượt làm bài nào.</TableCell>
                      </TableRow>
                    ) : attempts.map((attempt) => (
                      <TableRow key={attempt.attempt_id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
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
                          <Button variant="ghost" size="icon" asChild className="h-8 w-8 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-[#2B59FF]">
                            {/* Dummy link until attempt detail route is ready, normally /dashboard/teacher/exam-management/attempts/:id */}
                            <Link href={`#`}>
                              <Eye className="h-4 w-4" />
                            </Link>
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