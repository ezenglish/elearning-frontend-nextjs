const testimonials = [
  {
    name: "Emma Watson",
    role: "Quản lý sản phẩm, Singapore",
    quote:
      "Chỉ sau 2 tháng, tôi tự tin hơn hẳn khi họp với đối tác quốc tế. Lộ trình luyện nói rất thực tế và hiệu quả.",
  },
  {
    name: "Daniel Tran",
    role: "Học viên IELTS, Việt Nam",
    quote:
      "Điểm IELTS Speaking của tôi tăng từ 6.0 lên 7.5. Nhận xét rõ ràng, sửa đúng lỗi nên tiến bộ rất nhanh.",
  },
  {
    name: "Carla Rivera",
    role: "Chuyên viên Marketing, Mexico",
    quote:
      "Cấu trúc khóa học rất chỉn chu và dễ theo. Cảm giác như có gia sư đồng hành xuyên suốt.",
  },
];

export default function Testimonials() {
  return (
    <section id="danh-gia" className="section-spacing scroll-mt-24 bg-white">
      <div className="section-container">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold text-[#00A667]">Cảm nhận học viên</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl">
            Được yêu thích bởi học viên trên toàn thế giới
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <article key={item.name} className="edtech-card-green p-6">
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
