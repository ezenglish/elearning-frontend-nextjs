import Image from "next/image";

const courses = [
  {
    title: "Luyện Nói Tiếng Anh Chuyên Sâu",
    level: "Cơ bản đến trung cấp",
    lessons: "36 buổi học",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Lộ Trình IELTS 7.0+",
    level: "Trung cấp",
    lessons: "42 buổi học",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Tiếng Anh Thương Mại Chuyên Sâu",
    level: "Trung cấp đến nâng cao",
    lessons: "28 buổi học",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1200&auto=format&fit=crop",
  },
];

export default function Courses() {
  return (
    <section id="courses" className="section-spacing">
      <div className="section-container">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-600">Khóa học phổ biến</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Lộ trình thực tiễn để tạo tiến bộ rõ ràng
            </h2>
          </div>
          <button className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
            Xem tất cả khóa học
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article key={course.title} className="soft-card overflow-hidden">
              <Image
                src={course.image}
                alt={course.title}
                width={1200}
                height={800}
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <div className="mb-3 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  {course.level}
                </div>
                <h3 className="text-xl font-semibold text-slate-900">{course.title}</h3>
                <p className="mt-4 text-sm text-slate-600">
                  {course.lessons} • ⭐ {course.rating} đánh giá
                </p>
                <button className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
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
