const features = [
  {
    title: "Live Speaking Rooms",
    description:
      "Practice with expert tutors and peers in guided conversation sessions every day.",
    icon: "🎙️",
  },
  {
    title: "AI Pronunciation Coach",
    description:
      "Get instant pronunciation and fluency feedback while speaking naturally.",
    icon: "🤖",
  },
  {
    title: "Structured Learning Paths",
    description:
      "Follow goal-based roadmaps for Grammar, IELTS, Business English, and more.",
    icon: "🧭",
  },
  {
    title: "Progress Analytics",
    description:
      "Track your vocabulary, confidence, and test readiness with clear dashboards.",
    icon: "📈",
  },
];

export default function Features() {
  return (
    <section id="features" className="section-spacing bg-white">
      <div className="section-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-blue-600">Why Choose Us</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to become fluent faster
          </h2>
          <p className="mt-4 text-slate-600">
            Built for modern learners who want practical outcomes, confidence, and
            a premium learning experience.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {features.map((item) => (
            <article key={item.title} className="soft-card p-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl">
                {item.icon}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
