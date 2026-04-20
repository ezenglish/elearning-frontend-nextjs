import Image from "next/image";

export default function LearningExperience() {
  return (
    <section className="section-spacing">
      <div className="section-container grid items-center gap-8 lg:grid-cols-2">
        <div className="relative">
          <div className="soft-card overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1571260899304-425eee4c7efc?q=80&w=1200&auto=format&fit=crop"
              alt="Online class experience"
              width={1200}
              height={800}
              className="h-[420px] w-full object-cover"
            />
          </div>
          <div className="soft-card absolute -right-2 -top-5 p-4 sm:-right-5">
            <p className="text-xs text-slate-500">Live class score</p>
            <p className="text-lg font-bold text-slate-900">98% engagement</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-blue-600">Learning Experience</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Feel like one-on-one coaching, at online scale
          </h2>
          <p className="mt-4 text-slate-600">
            Every lesson combines interactive video, live speaking prompts, and
            immediate corrections to help you speak naturally in daily life and at
            work.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li>✓ Real-life speaking scenarios and role plays</li>
            <li>✓ Personal study plan based on your level and goals</li>
            <li>✓ Weekly live workshops with certified teachers</li>
          </ul>

          <button className="mt-7 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700">
            Book a Free Level Assessment
          </button>
        </div>
      </div>
    </section>
  );
}
