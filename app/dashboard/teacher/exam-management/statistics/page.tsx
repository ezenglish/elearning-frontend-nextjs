"use client";

import { useEffect, useState, type ReactNode } from "react";
import DataState from "@/components/dashboard/DataState";
import ErrorState from "@/components/dashboard/ErrorState";
import StatCard from "@/components/dashboard/StatCard";
import ExamFrame from "@/components/teacher/exam/ExamFrame";
import Field from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { Select, SelectItem } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { TONES, partTone } from "@/constants/tones";
import { ChartNoAxesColumn, ClipboardList, Target, TrendingDown, TrendingUp, Users } from "lucide-react";

type Book = { book_id: string; title: string };
type Test = { test_id: string; title: string };
type BookStats = {
  total_attempts: number;
  students: number;
  average_score: number | null;
  highest_score: number | null;
};
type TestStats = {
  average_score: number | null;
  highest_score: number | null;
  lowest_score: number | null;
  pass_rate: number | null;
};
type PartStat = { part: number; correct_rate: number; question_count: number };
type Attempt = {
  attempt_id: string;
  student_name?: string | null;
  score: number | null;
  correct?: number | null;
  time_spent_seconds?: number | null;
  mode: string;
  submitted_at: string;
};

const get = async <T,>(url: string): Promise<T> => {
  const { data } = await api.get(url);
  return data?.data ?? data;
};
const score = (value: number | null | undefined) => (value == null ? "Chưa có" : String(value));

export default function ExamStatisticsPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [bookId, setBookId] = useState("");
  const [tests, setTests] = useState<Test[]>([]);
  const [testId, setTestId] = useState("");
  const [bookStats, setBookStats] = useState<BookStats | null>(null);
  const [testStats, setTestStats] = useState<TestStats | null>(null);
  const [parts, setParts] = useState<PartStat[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    get<Book[]>("/teacher/exam-books")
      .then((list) => {
        if (cancelled) return;
        setBooks(list);
        setBookId((current) => current || (list[0]?.book_id ?? ""));
        if (list.length === 0) setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getApiErrorMessage(err, "Không thể tải danh sách bộ đề. Vui lòng thử lại."));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  useEffect(() => {
    if (!bookId) return;
    let cancelled = false;
    Promise.all([
      get<Test[]>(`/teacher/exam-books/${bookId}/tests`),
      get<BookStats>(`/teacher/exam-books/${bookId}/statistics`),
    ])
      .then(([testList, stats]) => {
        if (cancelled) return;
        setTests(testList);
        setTestId(testList[0]?.test_id ?? "");
        setBookStats(stats);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getApiErrorMessage(err, "Không thể tải thống kê bộ đề. Vui lòng thử lại."));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bookId, retryKey]);

  useEffect(() => {
    if (!testId) return;
    let cancelled = false;
    Promise.all([
      get<TestStats>(`/teacher/exam-tests/${testId}/statistics`),
      get<PartStat[]>(`/teacher/exam-tests/${testId}/parts`),
      get<{ items?: Attempt[] }>(`/teacher/exam-tests/${testId}/attempts`),
    ])
      .then(([stats, partList, attemptPage]) => {
        if (cancelled) return;
        setTestStats(stats);
        setParts(partList);
        setAttempts(attemptPage.items ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Không thể tải thống kê bài test. Vui lòng thử lại."));
      });
    return () => {
      cancelled = true;
    };
  }, [testId, retryKey]);

  const bookSelect = (label: string) => (
    <Field label={label} className="w-full sm:w-80">
      <Select
        value={bookId}
        onValueChange={(value: string) => {
          setError("");
          setBookId(value);
        }}
      >
        {books.map((book) => (
          <SelectItem key={book.book_id} value={book.book_id}>
            {book.title}
          </SelectItem>
        ))}
      </Select>
    </Field>
  );
  const testSelect = (
    <Field label="Test" className="w-full sm:w-80">
      <Select
        value={testId}
        disabled={tests.length === 0}
        onValueChange={(value: string) => {
          setError("");
          setTestId(value);
        }}
      >
        {tests.length === 0 ? <SelectItem value="">Bộ đề chưa có test</SelectItem> : null}
        {tests.map((test) => (
          <SelectItem key={test.test_id} value={test.test_id}>
            {test.title}
          </SelectItem>
        ))}
      </Select>
    </Field>
  );

  let body: ReactNode;
  if (loading || (books.length === 0 && !error)) {
    body = (
      <div className="soft-card p-6">
        <DataState
          loading={loading}
          error=""
          empty="Chưa có bộ đề nào để thống kê"
          hint="Tạo bộ đề và xuất bản để học viên làm bài."
          action={{ label: "Mở bộ đề thi", href: "/dashboard/teacher/exam-management/books" }}
        />
      </div>
    );
  } else if (books.length > 0) {
    body = (
      <Tabs defaultValue="book">
        <TabsList>
          <TabsTrigger value="book">
            <span className="sm:hidden">Bộ đề</span>
            <span className="hidden sm:inline">Tổng quan bộ đề</span>
          </TabsTrigger>
          <TabsTrigger value="test">
            <span className="sm:hidden">Chi tiết</span>
            <span className="hidden sm:inline">Chi tiết test</span>
          </TabsTrigger>
          <TabsTrigger value="attempts">
            <span className="sm:hidden">Lượt làm</span>
            <span className="hidden sm:inline">Lượt làm bài</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="book" className="!mt-6 space-y-6">
          {bookSelect("Chọn bộ đề")}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            <StatCard icon={ClipboardList} label="Tổng lượt làm bài" value={String(bookStats?.total_attempts ?? 0)} />
            <StatCard icon={Users} tone={TONES.people} label="Số học viên" value={String(bookStats?.students ?? 0)} />
            <StatCard icon={ChartNoAxesColumn} tone="violet" label="Điểm trung bình" value={score(bookStats?.average_score)} />
            <StatCard icon={TrendingUp} tone="orange" label="Điểm cao nhất" value={score(bookStats?.highest_score)} />
          </div>
        </TabsContent>

        <TabsContent value="test" className="!mt-6 space-y-6">
          <div className="flex flex-wrap gap-4">
            {bookSelect("Bộ đề")}
            {testSelect}
          </div>
          {testId ? (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
                <StatCard icon={ChartNoAxesColumn} tone="violet" label="Điểm trung bình" value={score(testStats?.average_score)} />
                <StatCard icon={TrendingUp} tone="orange" label="Điểm cao nhất" value={score(testStats?.highest_score)} />
                <StatCard icon={TrendingDown} tone="cyan" label="Điểm thấp nhất" value={score(testStats?.lowest_score)} />
                <StatCard
                  icon={Target}
                  tone="green"
                  label="Tỉ lệ đạt"
                  value={testStats?.pass_rate == null ? "Chưa có" : `${testStats.pass_rate}%`}
                  hint="Từ 450 điểm trở lên"
                />
              </div>
              <section className="soft-card p-6">
                <h2 className="text-lg font-bold text-slate-900">Độ chính xác từng Part</h2>
                {parts.length === 0 ? (
                  <p className="mt-3 text-slate-600">Chưa có học viên nào làm test này.</p>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {parts.map((item) => (
                      <li key={item.part} data-tone={partTone(item.part)} className="flex items-center gap-4 text-sm">
                        <span className="w-14 shrink-0 font-semibold text-slate-900">Part {item.part}</span>
                        <Progress
                          value={item.correct_rate}
                          aria-label={`Part ${item.part}`}
                          indicatorClassName={item.correct_rate < 50 ? "!bg-amber-500" : ""}
                        />
                        <span className="w-12 shrink-0 text-right font-semibold text-slate-900">
                          {item.correct_rate}%
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : null}
        </TabsContent>

        <TabsContent value="attempts" className="!mt-6 space-y-6">
          <div className="flex flex-wrap gap-4">
            {bookSelect("Bộ đề")}
            {testSelect}
          </div>
          <div className="soft-card overflow-hidden">
            {!testId || attempts.length === 0 ? (
              <div className="p-6">
                <DataState loading={false} error="" empty="Chưa có lượt làm bài nào cho test này." />
              </div>
            ) : (
              <Table className="min-w-[720px]">
                <TableHeader>
                  <TableRow>
                    {["Học viên", "Điểm", "Câu đúng", "Thời gian", "Chế độ", "Ngày làm"].map((head) => (
                      <TableHead key={head}>{head}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attempts.map((attempt) => (
                    <TableRow key={attempt.attempt_id}>
                      <TableCell className="font-semibold text-slate-900">
                        {attempt.student_name || "Không rõ"}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900">
                        {attempt.score ?? "Chưa quy đổi"}
                      </TableCell>
                      <TableCell>{attempt.correct ?? 0}</TableCell>
                      <TableCell>{Math.round((attempt.time_spent_seconds ?? 0) / 60)} phút</TableCell>
                      <TableCell>
                        <span
                          className={`ui-badge ${
                            attempt.mode === "exam"
                              ? "bg-primary-light text-primary-hover"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {attempt.mode === "exam" ? "Thi thử" : "Luyện tập"}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(attempt.submitted_at).toLocaleDateString("vi-VN")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>
    );
  }

  return (
    <ExamFrame title="Thống kê đề thi" subtitle="Kết quả làm bài của học viên theo bộ đề và bài test.">
      {error ? (
        <div className="mb-6">
          <ErrorState
            message={error}
            onRetry={() => {
              setError("");
              setRetryKey((key) => key + 1);
            }}
          />
        </div>
      ) : null}
      {body}
    </ExamFrame>
  );
}
