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
        className="ui-field mt-2"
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
