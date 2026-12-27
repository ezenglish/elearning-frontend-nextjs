const stats = [
  { value: "4.9/5.0", label: "Được đánh giá bởi hơn 12.000 học viên tiếng Anh" },
  { value: "50.000+", label: "Học viên đang học tại 120+ quốc gia" },
  { value: "92%", label: "Học viên cải thiện giao tiếp sau 8 tuần" },
];
const logos = ["Microsoft", "Shopify", "Stripe", "Notion", "HubSpot"];

export default function SocialProof() {
  return (
    <section className="border-b border-border bg-slate-50 py-8" aria-label="Số liệu học viên">
      <div className="section-container">
        <dl className="grid gap-5 sm:grid-cols-3">
          {stats.map((item) => (
            <div key={item.value} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm text-slate-600">{item.label}</dt>
              <dd className="text-2xl font-bold text-slate-900">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-slate-600">
          Được đội ngũ và chuyên gia từ các doanh nghiệp tin tưởng: {logos.join(", ")}.
        </p>
      </div>
    </section>
  );
}
