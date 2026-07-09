"use client";

import { useState } from "react";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");

  const onUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Vui lòng điền đầy đủ thông tin mật khẩu.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage("Mật khẩu mới và xác nhận mật khẩu chưa khớp.");
      return;
    }

    setIsUpdating(true);
    setMessage("");
    await new Promise((resolve) => setTimeout(resolve, 700));
    setMessage("Cập nhật mật khẩu thành công.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setIsUpdating(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">Đổi mật khẩu</h2>
      <p className="mt-1 text-sm text-slate-600">
        Đảm bảo mật khẩu đủ mạnh để bảo vệ tài khoản của bạn.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Mật khẩu hiện tại
          </span>
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Mật khẩu mới
          </span>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Xác nhận mật khẩu mới
          </span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </label>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={onUpdatePassword}
          disabled={isUpdating}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {isUpdating ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </button>
      </div>
      <p className="mt-3 min-h-5 text-sm text-blue-600">{message}</p>
    </section>
  );
}

