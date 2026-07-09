type AnswerSelectorProps = {
  value: string;
  onChange: (value: string) => void;
};

const OPTIONS = ["A", "B", "C", "D"];

export default function AnswerSelector({ value, onChange }: AnswerSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">
        Đáp án đúng
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
      >
        {OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
