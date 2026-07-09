import HomeworkBuilder from "@/components/teacher/HomeworkBuilder";

export const metadata = {
  title: "Tạo bài tập | Easy English",
};

export default function CreateHomeworkPage() {
  return (
    <div className="section-container section-spacing pt-24">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Tạo bài tập</h1>
          <p className="mt-2 text-slate-500">
            Tạo bài tập TOEIC cho học viên.
          </p>
        </div>

        <HomeworkBuilder />
      </div>
    </div>
  );
}
