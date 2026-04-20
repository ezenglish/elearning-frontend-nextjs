const plans = [
  {
    name: "Starter",
    price: "$19",
    description: "Perfect for consistent self-study",
    features: [
      "Access to 100+ video lessons",
      "Daily vocabulary trainer",
      "Weekly quiz and progress report",
    ],
    highlight: false,
  },
  {
    name: "Pro",
    price: "$39",
    description: "Best for fast speaking improvement",
    features: [
      "Everything in Starter",
      "Live speaking rooms 3x/week",
      "AI pronunciation coach",
    ],
    highlight: true,
  },
  {
    name: "Elite",
    price: "$79",
    description: "For career and exam breakthroughs",
    features: [
      "Everything in Pro",
      "1:1 coach session every week",
      "Custom IELTS/Business roadmap",
    ],
    highlight: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="section-spacing">
      <div className="section-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-blue-600">Pricing Plans</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Flexible plans for every learning goal
          </h2>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`soft-card p-6 ${
                plan.highlight
                  ? "border-blue-600 ring-2 ring-blue-200"
                  : "border-slate-200"
              }`}
            >
              {plan.highlight ? (
                <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                  Most Popular
                </span>
              ) : null}
              <h3 className="mt-4 text-2xl font-bold text-slate-900">{plan.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{plan.description}</p>
              <p className="mt-4 text-4xl font-bold text-slate-900">
                {plan.price}
                <span className="text-base font-medium text-slate-500">/month</span>
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                {plan.features.map((feature) => (
                  <li key={feature}>✓ {feature}</li>
                ))}
              </ul>
              <button
                className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  plan.highlight
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "border border-slate-300 text-slate-700 hover:border-blue-500 hover:text-blue-700"
                }`}
              >
                Choose {plan.name}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
