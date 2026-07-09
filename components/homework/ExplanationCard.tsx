type ExplanationCardProps = {
  explanation: string;
};

export default function ExplanationCard({ explanation }: ExplanationCardProps) {
  return (
    <div className="animate-fade-in rounded-2xl border border-blue-100 bg-blue-50/80 p-5">
      <div className="flex items-start gap-3">
        <span className="text-xl" aria-hidden>
          💡
        </span>
        <div>
          <h4 className="font-semibold text-blue-900">Giải thích</h4>
          <p className="mt-2 text-sm leading-relaxed text-blue-800">{explanation}</p>
        </div>
      </div>
    </div>
  );
}
