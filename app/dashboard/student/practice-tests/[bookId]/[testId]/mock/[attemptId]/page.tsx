import { use } from "react";
import { MockTestClient } from "../MockTestClient";

export default function MockSessionPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const params = use(props.params);

  return (
    <MockTestClient 
      testId={params.testId} 
      attemptId={params.attemptId} 
      mode="mock" 
    />
  );
}