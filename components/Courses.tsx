import Image from "next/image";
import { CONTACT_URL } from "@/constants/contact";

const courses = [
  {
    title: "Luyện Nói Tiếng Anh Chuyên Sâu",
    tone: "orange",
    level: "Cơ bản đến trung cấp",
    lessons: "36 buổi học",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Lộ Trình IELTS 7.0+",
    tone: "violet",
    level: "Trung cấp",
    lessons: "42 buổi học",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Tiếng Anh Thương Mại Chuyên Sâu",
    tone: "green",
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
        <h2 className="landing-title">
          Các lộ trình khác
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {courses.map((course) => (
            <article key={course.title} data-tone={course.tone} className="soft-card flex flex-col p-6">
              <Image
                src={course.image}
                alt=""
                width={1200}
                height={800}
                sizes="(max-width: 767px) calc(100vw - 5rem), (max-width: 1279px) 30vw, 342px"
                className="h-40 w-full rounded-xl object-cover"
              />
              <h3 className="mt-4 text-lg font-bold text-slate-900">{course.title}</h3>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                <span className="ui-badge bg-tone-soft text-tone">{course.level}</span>
                {course.lessons}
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
