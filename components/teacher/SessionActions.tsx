"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import SessionEditModal from "@/components/teacher/SessionEditModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { sessionService } from "@/services/session.service";
import type { CourseSession } from "@/types/session.type";

/** Menu of a lesson: edit its details or delete it. */
export default function SessionActions({
  session,
  onDeleted,
  onEdited,
}: {
  session: CourseSession;
  onDeleted: () => void;
  onEdited: (updated: CourseSession) => void;
}) {
  const confirm = useConfirm();
  const [editing, setEditing] = useState(false);

  const remove = async () => {
    const confirmed = await confirm({
      title: "Xóa buổi học?",
      description: `Bạn sẽ xóa “${session.title}”. Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa buổi học",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await sessionService.delete(session.id);
      notify.success("Đã xóa buổi học.");
      onDeleted();
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể xóa buổi học. Vui lòng thử lại."));
    }
  };

  return (
    <>
      <MoreMenu label={session.title}>
        <DropdownMenuItem onClick={() => setEditing(true)}>
          <Pencil className="h-5 w-5" aria-hidden="true" />
          Sửa buổi học
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-red-700" onClick={remove}>
          <Trash2 className="h-5 w-5" aria-hidden="true" />
          Xóa buổi học
        </DropdownMenuItem>
      </MoreMenu>
      <SessionEditModal
        session={session}
        open={editing}
        onClose={() => setEditing(false)}
        onSuccess={(updated) => {
          notify.success("Đã lưu buổi học.");
          onEdited(updated);
        }}
      />
    </>
  );
}
