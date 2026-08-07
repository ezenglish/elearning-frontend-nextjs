export default function ReviewPage({ params }: { params: { attemptId: string } }) {
  // ponytail: implement review page UI here.
  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold">Kết quả bài thi</h1>
      <p>Attempt ID: {params.attemptId}</p>
      {/* TODO: Review UI */}
    </div>
  );
}