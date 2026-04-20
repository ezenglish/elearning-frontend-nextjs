const logos = ["Microsoft", "Shopify", "Stripe", "Notion", "HubSpot"];

export default function SocialProof() {
  return (
    <section className="pb-12 sm:pb-14">
      <div className="section-container">
        <div className="soft-card rounded-2xl p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-3 md:items-center">
            <div>
              <p className="text-3xl font-bold text-slate-900">4.9/5.0</p>
              <p className="mt-1 text-sm text-slate-600">
                Rated by 12,000+ English learners
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-slate-900">50,000+</p>
              <p className="mt-1 text-sm text-slate-600">
                Active students across 120 countries
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-slate-900">92%</p>
              <p className="mt-1 text-sm text-slate-600">
                Learners improve speaking in 8 weeks
              </p>
            </div>
          </div>

          <div className="mt-7 border-t border-slate-200 pt-5">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Teams and professionals from these companies learn with us
            </p>
            <div className="grid grid-cols-2 gap-3 text-center text-sm font-semibold text-slate-500 sm:grid-cols-3 lg:grid-cols-5">
              {logos.map((logo) => (
                <div
                  key={logo}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  {logo}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
