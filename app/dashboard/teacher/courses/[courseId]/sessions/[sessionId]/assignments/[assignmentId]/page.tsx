import AssignmentEditor from "@/components/teacher/assignment/AssignmentEditor";

type PageProps = {
  params: Promise<{ courseId: string; sessionId: string; assignmentId: string }>;
  searchParams: Promise<{ "xem-truoc"?: string }>;
};

export default async function EditAssignmentPage({ params, searchParams }: PageProps) {
  const query = await searchParams;
  return <AssignmentEditor {...await params} startInPreview={query["xem-truoc"] === "1"} />;
}
