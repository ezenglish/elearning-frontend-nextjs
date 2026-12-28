import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";

// 32 characters, so every random byte maps evenly; no l, o, 0 or 1 to misread.
const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";

export const randomPassword = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => ALPHABET[byte % 32]).join("");

export const passwordError = (value: string) => {
  if (value.length < 8) return "Mật khẩu cần ít nhất 8 ký tự.";
  return new TextEncoder().encode(value).length > 72 ? "Mật khẩu quá dài." : "";
};

/** Shown as plain text: the admin has to pass the password on. */
export default function PasswordField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <Field label="Mật khẩu" required error={error} hint="Tối thiểu 8 ký tự." className="min-w-0 flex-1">
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
        />
      </Field>
      <Button type="button" variant="outline" className="mt-6.5 !h-12 shrink-0" onClick={() => onChange(randomPassword())}>
        <RefreshCw className="h-4.5 w-4.5" aria-hidden="true" />
        Tạo mới
      </Button>
    </div>
  );
}
