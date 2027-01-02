"use client";

import AccountFrame from "@/components/profile/AccountFrame";
import ChangePassword from "@/components/profile/ChangePassword";
import ProfileForm from "@/components/profile/ProfileForm";
import ProfileSummary from "@/components/profile/ProfileSummary";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";

export default function ProfilePage() {
  const user = useAuthSnapshot().user;
  const email = user?.email || "Chưa cập nhật";

  return (
    <AccountFrame title="Thông tin cá nhân" subtitle="Quản lý hồ sơ và mật khẩu.">
      <div className="grid items-start gap-6 lg:grid-cols-[18.75rem_1fr]">
        <ProfileSummary
          name={user?.full_name?.trim() || user?.name?.trim() || user?.email || "Người dùng"}
          email={email}
          user={user}
        />
        <div className="space-y-6">
          <ProfileForm email={email} />
          <ChangePassword />
        </div>
      </div>
    </AccountFrame>
  );
}
