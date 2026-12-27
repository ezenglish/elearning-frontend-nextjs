import { getInitials } from "@/lib/user-display";

/** Round initials (or picture), name and a line below it. */
export default function Person({ name, detail, avatar }: { name: string; detail?: string; avatar?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      {avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- the picture can be on any host
        <img src={avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary-hover"
        >
          {getInitials(name)}
        </span>
      )}
      <span className="min-w-0">
        <span className="block break-words font-semibold text-slate-900">{name}</span>
        {detail ? <span className="block break-words text-sm text-slate-600">{detail}</span> : null}
      </span>
    </span>
  );
}
