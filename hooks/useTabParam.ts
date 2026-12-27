import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** The open tab, kept in `?tab=` so links and Back land on the right one. */
export function useTabParam<T extends string>(tabs: readonly T[]): [T, (tab: string) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const current = useSearchParams().get("tab") as T | null;
  const tab = current && tabs.includes(current) ? current : tabs[0];
  const setTab = (next: string) =>
    router.replace(next === tabs[0] ? pathname : `${pathname}?tab=${next}`, { scroll: false });
  return [tab, setTab];
}
