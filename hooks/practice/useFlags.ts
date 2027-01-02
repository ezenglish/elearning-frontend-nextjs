import { useLocalState } from "@/hooks/useLocalState";

const NONE: string[] = [];

/** Questions the student flagged in one attempt. Kept after submitting, for the review; in this browser only. */
export function useFlags(attemptId: string) {
  const [flags, setFlags] = useLocalState(`exam-flags:${attemptId}`, NONE);
  const setFlag = (id: string, flagged: boolean) =>
    setFlags(flagged ? [...flags, id] : flags.filter((item) => item !== id));
  return { flags, setFlag };
}
