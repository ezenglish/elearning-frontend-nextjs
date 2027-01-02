import type { Metadata } from "next";
import { Be_Vietnam_Pro, Lora } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoogleProvider from "@/components/providers/GoogleProvider";
import { ToastProvider } from "@/components/ui/toast";
import { ConfirmProvider } from "@/components/ui/confirm-dialog";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/** Only for the pages where a test is taken or reviewed, so it loads when one of them opens. */
const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "EasyEnglish - Học tiếng Anh bứt phá",
  description:
    "Nền tảng eLearning cao cấp giúp bạn chinh phục tiếng Anh tự tin và thực chiến.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${beVietnamPro.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleProvider>
          <ToastProvider>
            <ConfirmProvider>
              <Navbar />

              <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">{children}</main>

              <Footer />
            </ConfirmProvider>
          </ToastProvider>
        </GoogleProvider>
      </body>
    </html>
  );
}