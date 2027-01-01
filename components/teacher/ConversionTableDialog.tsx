"use client";

import { useEffect, useState } from "react";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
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
    <Modal
      title="Bảng quy đổi điểm"
      description={`${testTitle}, ${version ? `đang dùng phiên bản ${version}` : "đang dùng bảng chung của hệ thống"}`}
      icon={Calculator}
      width={480}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu và áp dụng"}
          </Button>
        </>
      }
    >
        <label className="block text-slate-600">
          Chỉ sửa nếu đề này có bảng riêng, ví dụ bảng đi kèm sách. Dán 3 cột từ Excel: số câu đúng, điểm Listening, điểm Reading (đủ 101 dòng, từ 0 đến 100).
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={12}
            spellCheck={false}
            className="ui-field mt-3 text-slate-900"
          />
        </label>
        {error ? (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
    </Modal>
  );
}
