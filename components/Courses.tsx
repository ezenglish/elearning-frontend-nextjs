import Image from "next/image";
import { CONTACT_URL } from "@/constants/contact";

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
    <section id="courses" className="section-spacing bg-white">
      <div className="section-container">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Các lộ trình khác
        </h2>

        <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
          {courses.map((course) => (
            <article key={course.title} className="flex flex-col">
              <Image
                src={course.image}
                alt=""
                width={1200}
                height={800}
                className="aspect-[3/2] w-full rounded-2xl object-cover"
              />
              <h3 className="mt-5 text-xl font-semibold text-slate-900">{course.title}</h3>
              <p className="mt-2 text-sm text-slate-600">
                {course.level}, {course.lessons}. Đánh giá {course.rating}/5.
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
