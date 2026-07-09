"use client";

export default function DevelopingPage() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center p-6">
      <section className="soft-card max-w-lg p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
          🚧
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Chức năng đang được phát triển
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          Tính năng này hiện chưa hoàn thiện.
          Chúng tôi sẽ cập nhật trong thời gian sắp tới.
        </p>

        <button
          onClick={() => window.history.back()}
          className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Quay lại
        </button>
      </section>
    </main>
  );
}