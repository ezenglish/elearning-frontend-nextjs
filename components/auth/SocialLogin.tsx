"use client";

import { GoogleLogin } from "@react-oauth/google";
import { getApiErrorMessage } from "@/lib/api-error";
import { afterLoginUrl } from "@/lib/login-redirect";
import { notify } from "@/lib/notify";
import { storage } from "@/lib/storage";
import { authService } from "@/services/auth.service";

export default function SocialLogin() {

  const handleGoogleSuccess = async (
    response: any
  ) => {

    try {

      const data = await authService.googleLogin(response.credential);
      storage.setToken(data.access_token);
      storage.setUser(data.user);

      notify.success("Đăng nhập bằng Google thành công.");
      window.location.href = afterLoginUrl();


    } catch (error) {

      console.error(
        "Google login error:",
        error
      );
      notify.error(
        getApiErrorMessage(
          error,
          "Đăng nhập bằng Google thất bại. Vui lòng thử lại."
        )
      );

    }

  };


  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        <span className="flex-1 border-t border-border" />
        <span className="text-sm text-slate-600">Hoặc tiếp tục với</span>
        <span className="flex-1 border-t border-border" />
      </div>

      <div className="mt-5 flex justify-center">

        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() =>
            notify.error("Không thể xác thực với Google. Vui lòng thử lại.")
          }
        />

      </div>

    </div>
  );

}