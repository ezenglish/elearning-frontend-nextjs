import { QuestionOption as Option } from "@/types/practice";

interface Props {
  option: Option;
  selected: boolean;
  onSelect: () => void;
}

export function QuestionOption({ option, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted ${selected ? "border-primary bg-primary/5" : ""}`}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-sm font-semibold">
        {option.label}
      </span>
      <span>{option.text}</span>
    </button>
  );
}