const testimonials = [
  {
    name: "Emma Watson",
    role: "Product Manager, Singapore",
    quote:
      "I became confident in meetings after just two months. The speaking practice is practical and intense.",
  },
  {
    name: "Daniel Tran",
    role: "IELTS Learner, Vietnam",
    quote:
      "My IELTS speaking improved from 6.0 to 7.5. The feedback is clear and helps me fix mistakes fast.",
  },
  {
    name: "Carla Rivera",
    role: "Marketing Specialist, Mexico",
    quote:
      "The course flow is polished and easy to follow. It feels like learning with a private coach.",
  },
];

export default function Testimonials() {
  return (
    <section className="section-spacing bg-white">
      <div className="section-container">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold text-blue-600">Testimonials</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Loved by learners around the world
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <article key={item.name} className="soft-card p-6">
              <p className="text-sm leading-relaxed text-slate-700">
                &ldquo;{item.quote}&rdquo;
              </p>
              <p className="mt-5 text-sm font-semibold text-slate-900">{item.name}</p>
              <p className="text-xs text-slate-500">{item.role}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
