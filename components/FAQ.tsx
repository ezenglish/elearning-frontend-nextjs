const faqs = [
  {
    question: "How fast can I improve my speaking?",
    answer:
      "Most learners feel noticeable improvement in confidence within 4 to 8 weeks with consistent practice.",
  },
  {
    question: "Is this suitable for beginners?",
    answer:
      "Yes. We have beginner-friendly paths and a placement quiz to match you to the right level.",
  },
  {
    question: "Do you provide IELTS preparation?",
    answer:
      "Absolutely. Our IELTS path includes speaking simulations, writing feedback, and strategy sessions.",
  },
  {
    question: "Can I cancel my subscription anytime?",
    answer:
      "Yes, all plans are monthly and you can cancel anytime from your account dashboard.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="section-spacing bg-white">
      <div className="section-container">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold text-blue-600">FAQ</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to know
          </h2>
        </div>

        <div className="mx-auto grid max-w-4xl gap-4">
          {faqs.map((item) => (
            <article key={item.question} className="soft-card p-6">
              <h3 className="text-lg font-semibold text-slate-900">{item.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
