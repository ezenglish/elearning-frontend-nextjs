type AnswerOptionProps = {
  optionKey: string;
  label: string;
  text: string;
  isSelected: boolean;
  isCorrect: boolean;
  isWrong: boolean;
  showResult: boolean;
  disabled: boolean;
  onSelect: () => void;
};

export default function AnswerOption({
  optionKey,
  label,
  text,
  isSelected,
  isCorrect,
  isWrong,
  showResult,
  disabled,
  onSelect,
}: AnswerOptionProps) {
  let className =
    "flex w-full items-center gap-4 rounded-xl border-2 px-4 py-3.5 text-left transition-all duration-200 ";

  if (showResult) {
    if (isCorrect) {
      className += "border-emerald-500 bg-emerald-50 text-emerald-900";
    } else if (isWrong) {
      className += "border-red-500 bg-red-50 text-red-900";
    } else if (isSelected) {
      className += "border-slate-300 bg-slate-50 text-slate-700";
    } else {
      className += "border-slate-200 bg-white text-slate-700";
    }
  } else if (isSelected) {
    className += "border-[#2B6BF3] bg-[#2B6BF3]/5 text-[#1F2937] shadow-sm";
  } else {
    className +=
      "border-slate-200 bg-white text-slate-700 hover:border-[#2B6BF3]/40 hover:bg-[#2B6BF3]/5";
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`${className} ${disabled ? "cursor-default" : "cursor-pointer"}`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
          showResult && isCorrect
            ? "bg-emerald-500 text-white"
            : showResult && isWrong
              ? "bg-red-500 text-white"
              : isSelected
                ? "bg-[#2B6BF3] text-white"
                : "bg-slate-100 text-slate-600"
        }`}
      >
        {label}
      </span>
      <span className="text-sm font-medium">{text}</span>
    </button>
  );
}
