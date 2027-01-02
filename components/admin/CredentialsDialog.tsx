"use client";

import { Copy, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { notify } from "@/lib/notify";

export type Credentials = { title: string; email: string; password: string };

/** The only time the password can be read: the server keeps a hash. */
export default function CredentialsDialog({
  title,
  email,
  password,
  onClose,
}: Credentials & { onClose: () => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Email: ${email}\nMật khẩu: ${password}`);
      notify.success("Đã sao chép.");
    } catch {
      notify.error("Không sao chép được. Hãy chọn và sao chép thủ công.");
    }
  };

  return (
    <Modal
      title={title}
      description="Hãy gửi thông tin này cho người dùng. Bạn sẽ không xem lại được mật khẩu."
      icon={KeyRound}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
          <Button onClick={copy}>
            <Copy className="h-4.5 w-4.5" aria-hidden="true" />
            Sao chép
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-xl bg-slate-50 p-4 text-sm">
        <dt className="text-slate-600">Email</dt>
        <dd className="break-all font-semibold text-slate-900">{email}</dd>
        <dt className="text-slate-600">Mật khẩu</dt>
        <dd className="break-all font-mono font-semibold text-slate-900">{password}</dd>
      </dl>
    </Modal>
  );
}
