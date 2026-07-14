import Image from "next/image";

const courses = [
  {
    title: "Luyện Nói Tiếng Anh Chuyên Sâu",
    level: "Cơ bản đến trung cấp",
    lessons: "36 buổi học",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop",
    accent: "border-l-[#00A667]",
    badge: "bg-[#00A667]/10 text-[#00A667]",
  },
  {
    title: "Lộ Trình IELTS 7.0+",
    level: "Trung cấp",
    lessons: "42 buổi học",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop",
    accent: "border-l-[#2B6BF3]",
    badge: "bg-[#2B6BF3]/10 text-[#2B6BF3]",
  },
  {
    title: "Tiếng Anh Thương Mại Chuyên Sâu",
    level: "Trung cấp đến nâng cao",
    lessons: "28 buổi học",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1200&auto=format&fit=crop",
    accent: "border-l-[#F59E0B]",
    badge: "bg-[#F59E0B]/10 text-[#F59E0B]",
  },
];

export default function Courses() {
  return (
    <section id="courses" className="section-spacing">
      <div className="section-container">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#00A667]">Khóa học phổ biến</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl">
              Lộ trình thực tiễn để tạo tiến bộ rõ ràng
            </h2>
          </div>
          <button className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-sm font-semibold text-[#1F2937] transition hover:border-[#00A667]/50 hover:text-[#00A667]">
            Xem tất cả khóa học
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.title}
              className={`edtech-card border-l-[5px] ${course.accent} overflow-hidden`}
            >
              <Image
                src={course.image}
                alt={course.title}
                width={1200}
                height={800}
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <div className={`mb-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${course.badge}`}>
                  {course.level}
                </div>
                <h3 className="text-xl font-semibold text-[#1F2937]">{course.title}</h3>
                <p className="mt-4 text-sm text-[#6B7280]">
                  {course.lessons} • ⭐ {course.rating} đánh giá
                </p>
                <button className="mt-5 rounded-xl bg-[#00A667] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#008A56]">
                  Khám phá khóa học
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
