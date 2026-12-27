import AccountFrame from "@/components/profile/AccountFrame";
import ChangePassword from "@/components/profile/ChangePassword";

export default function ChangePasswordPage() {
  return (
    <AccountFrame title="Đổi mật khẩu" subtitle="Dùng mật khẩu bạn không dùng ở nơi khác.">
      <div className="max-w-[560px]">
        <ChangePassword />
      </div>
    </AccountFrame>
  );
}
