import AssignmentList from "@/components/teacher/assignment/AssignmentList";

type PageProps = { params: Promise<{ courseId: string; sessionId: string }> };

export default async function SessionAssignmentsPage({ params }: PageProps) {
  return <AssignmentList {...await params} />;
}
