import { redirect } from "next/navigation";

/** Homework belongs to a lesson: pick the course, then the lesson. */
export default function CreateHomeworkPage() {
  redirect("/dashboard/teacher/courses");
}
