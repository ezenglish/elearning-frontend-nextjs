import { CircleAlert } from "lucide-react";

/** Why the whole form was refused. Errors of one field go under that field. */
export default function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-3 rounded-xl bg-red-50 px-4 py-3.5 text-sm text-red-700">
      <CircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
