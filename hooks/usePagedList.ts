import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import type { PageMeta } from "@/types/review";

/** Loads one page at a time. `load` must be stable; a new one starts at page 1. */
export function usePagedList<R extends { meta: PageMeta }>(load: (page: number) => Promise<R>) {
  const [request, setRequest] = useState({ load, page: 1, attempt: 0 });
  const [state, setState] = useState<{ result: R | null; error: string; key: object | null }>({
    result: null,
    error: "",
    key: null,
  });
  if (request.load !== load) setRequest({ load, page: 1, attempt: 0 });

  useEffect(() => {
    let cancelled = false;
    request
      .load(request.page)
      .then((result) => !cancelled && setState({ result, error: "", key: request }))
      .catch(
        (err) =>
          !cancelled &&
          setState((prev) => ({ ...prev, error: getApiErrorMessage(err, "Không tải được danh sách."), key: request }))
      );
    return () => {
      cancelled = true;
    };
  }, [request]);

  const setPage = useCallback((page: number) => setRequest((prev) => ({ ...prev, page })), []);
  const reload = useCallback(() => setRequest((prev) => ({ ...prev, attempt: prev.attempt + 1 })), []);
  return { result: state.result, error: state.error, loading: state.key !== request, page: request.page, setPage, reload };
}
