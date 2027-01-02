import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";

/** Loads data once on mount. `load` must be a stable function (service method). */
export function useApiData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    load()
      .then((result) => !cancelled && setData(result))
      .catch(
        (err) =>
          !cancelled &&
          setError(getApiErrorMessage(err, "Không thể tải dữ liệu. Vui lòng tải lại trang."))
      );
    return () => {
      cancelled = true;
    };
  }, [load]);

  return { data, setData, error, loading: !data && !error };
}
