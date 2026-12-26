import Link from "next/link";
import AuthCard from "@/components/auth/AuthCard";
import AuthCentered from "@/components/auth/AuthCentered";

export default function ForgotPasswordPage() {
  return (
    <AuthCentered
      title="Quên mật khẩu"
      subtitle="Hệ thống chưa hỗ trợ đặt lại mật khẩu qua email."
    >
      <AuthCard>
        <p className="text-sm leading-6 text-slate-600">
          Vui lòng liên hệ giáo viên hoặc quản trị viên của trung tâm để được hỗ
          trợ. Nếu email của bạn là tài khoản Google, bạn có thể đăng nhập bằng
          Google rồi tiếp tục học bình thường.
        </p>
        <p className="mt-6 text-center text-sm text-slate-600">
          <Link
            href="/login"
            className="font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Quay lại đăng nhập
          </Link>
        </p>
      </AuthCard>
    </AuthCentered>
  );
}
