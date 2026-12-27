import Image from "next/image";
import { CONTACT_URL } from "@/constants/contact";

const courses = [
  {
    title: "Luyện Nói Tiếng Anh Chuyên Sâu",
    level: "Cơ bản đến trung cấp",
    lessons: "36 buổi học",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Lộ Trình IELTS 7.0+",
    level: "Trung cấp",
    lessons: "42 buổi học",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Tiếng Anh Thương Mại Chuyên Sâu",
    level: "Trung cấp đến nâng cao",
    lessons: "28 buổi học",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1200&auto=format&fit=crop",
  },
];

export default function Courses() {
  return (
    <section id="courses" className="section-spacing bg-slate-50">
      <div className="section-container">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Các lộ trình khác
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {courses.map((course) => (
            <article key={course.title} className="soft-card flex flex-col p-6">
              <Image
                src={course.image}
                alt=""
                width={1200}
                height={800}
                className="h-40 w-full rounded-xl object-cover"
              />
              <h3 className="mt-4 text-lg font-bold text-slate-900">{course.title}</h3>
              <p className="mt-1 text-sm text-slate-600">
                {course.level}, {course.lessons}
              </p>
              <a
                href={CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center self-start font-semibold text-primary-hover underline-offset-4 hover:underline"
              >
                Hỏi về khóa học này
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
