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
    <section id="danh-gia" className="section-spacing scroll-mt-20 bg-white">
      <div className="section-container">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Cảm nhận học viên
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.name} className="flex flex-col border-t-2 border-primary pt-5">
              <blockquote className="flex-1 leading-relaxed text-slate-800">“{item.quote}”</blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="block font-semibold text-slate-900">{item.name}</span>
                <span className="text-slate-600">{item.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
