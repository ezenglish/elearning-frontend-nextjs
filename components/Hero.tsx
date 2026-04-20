import Image from "next/image";

export default function Hero() {
  return (
    <section className="section-spacing overflow-hidden bg-gradient-to-b from-blue-50 via-slate-50 to-slate-50">
      <div className="section-container grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="inline-flex rounded-full border border-blue-200 bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            Trusted by 50,000+ learners worldwide
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Learn English Faster, Speak with Confidence
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Master Grammar, IELTS, Business English, and real conversation skills
            with guided lessons, live speaking practice, and AI feedback.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-blue-500/30 transition hover:bg-blue-700">
              Start Learning Today
            </button>
            <button className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700">
              Watch Demo
            </button>
          </div>

          <div className="mt-7 flex flex-wrap gap-6 text-sm text-slate-600">
            <span>4.9/5 average rating</span>
            <span>200+ expert lessons</span>
            <span>Daily speaking practice</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="soft-card overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop"
              alt="Students learning online"
              width={1200}
              height={800}
              className="h-[380px] w-full object-cover sm:h-[460px]"
              priority
            />
          </div>

          <div className="soft-card absolute -bottom-6 left-4 flex items-center gap-3 p-4 sm:left-8">
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-center text-xl leading-10">
              🎯
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Weekly Progress</p>
              <p className="text-xs text-slate-500">+32% speaking confidence</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}