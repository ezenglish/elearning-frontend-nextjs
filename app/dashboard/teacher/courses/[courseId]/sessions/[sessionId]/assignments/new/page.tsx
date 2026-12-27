import AssignmentStart from "@/components/teacher/assignment/AssignmentStart";

type PageProps = { params: Promise<{ courseId: string; sessionId: string }> };

export default async function NewAssignmentPage({ params }: PageProps) {
  return <AssignmentStart {...await params} />;
}
