import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ classId: string }> };

// The class page already shows the real sessions of the class.
export default async function ClassSchedulePage({ params }: PageProps) {
  const { classId } = await params;
  redirect(`/dashboard/student/my-courses/${encodeURIComponent(classId)}`);
}
