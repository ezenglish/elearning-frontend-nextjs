import { use } from "react";
import { MockTestClient } from "../../mock/MockTestClient";

export default function PracticeTestSessionPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const params = use(props.params);

  return (
    <MockTestClient 
      testId={params.testId} 
      attemptId={params.attemptId} 
      mode="practice" 
    />
  );
}