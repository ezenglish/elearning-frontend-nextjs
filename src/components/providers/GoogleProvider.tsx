"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { useEffect } from "react";

export default function GoogleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Suppress the duplicate initialization warning in development
    // This is caused by React Strict Mode and is harmless
    const originalConsoleWarn = console.warn;
    console.warn = (...args: any[]) => {
      if (
        typeof args[0] === "string" &&
        args[0].includes("google.accounts.id.initialize")
      ) {
        return;
      }
      originalConsoleWarn.apply(console, args);
    };

    return () => {
      console.warn = originalConsoleWarn;
    };
  }, []);

  return (
    <GoogleOAuthProvider
      clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}
    >
      {children}
    </GoogleOAuthProvider>
  );
}