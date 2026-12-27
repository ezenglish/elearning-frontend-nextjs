"use client";

import { Construction } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DevelopingPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <section className="max-w-md text-center">
        <Construction className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Chức năng đang được phát triển</h1>
        <p className="mt-2 text-slate-600">
          Tính năng này hiện chưa hoàn thiện. Chúng tôi sẽ cập nhật trong thời gian sắp tới.
        </p>
        <Button className="mt-6" onClick={() => window.history.back()}>
          Quay lại
        </Button>
      </section>
    </div>
  );
}
