"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { Button } from "@/components/ui/button";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { notifyApiError } from "@/lib/api-error";
import { assignmentService } from "@/services/assignment.service";
import InfoFields, { infoErrors, type InfoForm } from "./InfoFields";
import PartPicker, { NO_PARTS, partChoiceError, toPartRequests } from "./PartPicker";
import { assignmentsPath } from "./shared";
import { useSession } from "./useSession";

/** First step of a new homework: name, note and parts, then straight to the editor. */
export default function AssignmentStart({ courseId, sessionId }: { courseId: string; sessionId: string }) {
  const router = useRouter();
  const session = useSession(courseId, sessionId);
  const listPath = assignmentsPath(courseId, sessionId);
  const [form, setForm] = useState<InfoForm>({
    title: "",
    description: "",
    assignmentType: "toeic_listening",
  });
  const [choice, setChoice] = useState(NO_PARTS);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  // Kept when a part fails, so that trying again does not make a second homework.
  const created = useRef<{ id: string; parts: Set<number> } | null>(null);
  const choiceError = partChoiceError(choice);

  const submit = async () => {
    setTried(true);
    if (choiceError || Object.values(infoErrors(form)).some(Boolean)) return;
    const info = { ...form, title: form.title.trim(), description: form.description.trim() };
    setBusy(true);
    try {
      if (created.current) await assignmentService.update(created.current.id, info);
      else {
        const { id } = await assignmentService.create(sessionId, info);
        created.current = { id, parts: new Set() };
      }
      const { id, parts } = created.current!;
      for (const part of toPartRequests(choice)) {
        if (parts.has(part.partNo)) continue;
        await assignmentService.createPart(id, part);
        parts.add(part.partNo);
      }
      router.replace(`${listPath}/${id}`);
    } catch (error) {
      notifyApiError(error, "Chưa tạo được bài tập. Vui lòng thử lại.");
      setBusy(false);
    }
  };

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giáo viên"
      title="Tạo bài tập"
      subtitle={session.subtitle}
      back={{ label: `Bài tập của ${session.name}`, href: listPath }}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <form
        noValidate
        className="soft-card max-w-[820px] space-y-5 p-4 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <InfoFields form={form} onChange={setForm} showErrors={tried} />
        <fieldset>
          <legend className="font-semibold text-slate-900">Bài tập có những Part nào?</legend>
          <p className="mb-3 text-sm text-slate-600">
            Chọn được nhiều Part. Thêm hoặc bỏ Part sau cũng được.
          </p>
          <PartPicker value={choice} onChange={setChoice} />
          {tried && choiceError ? (
            <p role="alert" className="mt-2 text-sm text-red-700">{choiceError}</p>
          ) : null}
        </fieldset>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href={listPath} className="ui-btn ui-btn-outline">Hủy</Link>
          <Button type="submit" disabled={busy}>
            {busy ? "Đang tạo..." : "Bắt đầu soạn câu hỏi"}
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
