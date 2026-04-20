import Image from "next/image";

const courses = [
  { id: 1, title: "Basic Grammar", level: "Beginner" },
  { id: 2, title: "Listening Skills", level: "Intermediate" },
  { id: 3, title: "Speaking Mastery", level: "Advanced" },
];

export default function CourseList() {
  return (
    <div className="py-[80px] bg-white">
      <div className="max-w-[1440px] mx-auto px-8">
        <h2 className="text-[36px] font-medium text-[#1C2B33] mb-10">
          Popular Courses
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-[20px] shadow-md overflow-hidden hover:-translate-y-1 transition"
            >
              <Image
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop"
                alt={course.title}
                width={1200}
                height={800}
                className="w-full h-[200px] object-cover"
              />

              <div className="p-6">
                <h3 className="text-[18px] font-bold text-[#1C2B33]">
                  {course.title}
                </h3>
                <p className="text-[#5D6C7B] text-[14px] mt-2">
                  {course.level}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}