/** One line of text for a list that is loading, failed or empty. */
export default function DataState({
  loading,
  error,
  empty,
}: {
  loading: boolean;
  error: string;
  empty: string;
}) {
  if (error) {
    return (
      <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
        {error}
      </p>
    );
  }
  return (
    <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
      {loading ? "Đang tải..." : empty}
    </p>
  );
}
