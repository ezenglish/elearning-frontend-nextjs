"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

type ScoreMap = Record<string, number>;

/** Lines of "correct answers, Listening score, Reading score", e.g. pasted from Excel. */
function parseTable(text: string): { listening: ScoreMap; reading: ScoreMap } | string {
  const listening: ScoreMap = {};
  const reading: ScoreMap = {};
  for (const line of text.split("\n")) {
    const cells = line.trim().split(/[\s,;]+/);
    if (!/^\d+$/.test(cells[0])) continue; // blank line or header
    const [raw, l, r] = cells.map(Number);
    if (cells.length !== 3 || [l, r].some((v) => !Number.isInteger(v) || v < 5 || v > 495 || v % 5)) {
      return `Dòng "${line.trim()}" chưa đúng: cần 3 số, điểm từ 5 đến 495 và chia hết cho 5.`;
    }
    listening[raw] = l;
    reading[raw] = r;
  }
  for (let raw = 0; raw <= 100; raw++) {
    if (!(raw in listening)) return `Bảng còn thiếu dòng ${raw} câu đúng (cần đủ từ 0 đến 100).`;
  }
  return { listening, reading };
}

export default function ConversionTableDialog({
  testId,
  testTitle,
  onClose,
}: {
  testId: string;
  testTitle: string;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [version, setVersion] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/teacher/exam-tests/${testId}/conversion-table`)
      .then(({ data: { table } }) => {
        if (cancelled) return;
        setVersion(table.version);
        setText(
          Object.keys(table.listening_map)
            .map(Number)
            .sort((a, b) => a - b)
            .map((raw) => `${raw}\t${table.listening_map[raw]}\t${table.reading_map[raw]}`)
            .join("\n")
        );
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Không thể tải bảng quy đổi hiện tại."));
      });
    return () => {
      cancelled = true;
    };
  }, [testId]);

  const save = async () => {
    const parsed = parseTable(text);
    if (typeof parsed === "string") {
      setError(parsed);
      return;
    }
    setError("");
    setSaving(true);
    try {
      const { data } = await api.post(`/teacher/exam-tests/${testId}/conversion-table`, {
        listening_map: parsed.listening,
        reading_map: parsed.reading,
      });
      notify.success(
        data.rescored
          ? `Đã áp dụng bảng quy đổi và tính điểm cho ${data.rescored} bài đã nộp.`
          : "Đã áp dụng bảng quy đổi."
      );
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Không thể lưu bảng quy đổi. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-[520px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">Bảng quy đổi điểm</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            {testTitle} {version ? `(đang dùng phiên bản ${version})` : "(đang dùng bảng chung của hệ thống)"}
          </DialogDescription>
        </DialogHeader>
        <label className="block text-sm text-gray-700">
          Mọi đề dùng chung một bảng ước tính. Chỉ sửa ở đây nếu đề này có bảng riêng, ví dụ bảng đi
          kèm sách. Dán 3 cột từ Excel: số câu đúng, điểm Listening, điểm Reading (đủ 101 dòng, từ 0 đến 100).
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={12}
            spellCheck={false}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-[#F8F9FB] p-3 font-mono text-sm outline-none focus:border-[#2B59FF]"
          />
        </label>
        {error ? (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        ) : null}
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Hủy
          </Button>
          <Button
            onClick={save}
            disabled={saving}
            className="rounded-xl bg-[#2B59FF] text-white hover:bg-[#2B59FF]/90"
          >
            {saving ? "Đang lưu..." : "Lưu và áp dụng"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
