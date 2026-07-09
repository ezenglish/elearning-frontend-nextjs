"use client";

import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";

export default function SocialLogin() {

  const handleGoogleSuccess = async (
    response: any
  ) => {

    try {

      const idToken =
        response.credential;


      const result =
        await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/auth/google`,
          {
            idToken,
          }
        );


      console.log(
        "Google login success:",
        result.data
      );


      localStorage.setItem(
        "access_token",
        result.data.access_token
      );


      localStorage.setItem(
        "user",
        JSON.stringify(result.data.user)
      );


      window.location.href = "/";


    } catch (error) {

      console.error(
        "Google login error:",
        error
      );

    }

  };


  return (
    <div className="mt-5">

      <div className="relative py-3">

        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-200" />
        </div>

        <p className="relative mx-auto w-fit bg-white px-3 text-xs font-medium text-slate-500">
          Hoặc tiếp tục với
        </p>

      </div>


      <div className="mt-3 flex justify-center">

        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() =>
            console.log(
              "Google login failed"
            )
          }
        />

      </div>

    </div>
  );

}