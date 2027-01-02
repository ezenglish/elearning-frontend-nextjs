import type { CSSProperties } from "react";

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** A whole number whose digits roll up from zero once, when it first appears. */
export function RollingNumber({ value }: { value: number }) {
  return (
    <span className="rolling-number">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="flex">
        {[...String(value)].map((digit, index) => (
          <span key={index} className="rolling-digit">
            <span style={{ "--digit": digit, "--order": index } as CSSProperties}>
              {DIGITS.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
