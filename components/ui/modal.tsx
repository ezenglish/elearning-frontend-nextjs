"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const TONES = {
  blue: "bg-primary-light text-primary-hover",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
};

/** Dialog with an icon, a title, a scrolling body and buttons under a line. */
export default function Modal({
  title,
  description,
  icon: Icon,
  tone = "blue",
  width = 480,
  footer,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  /** Widest size in px; narrower screens use the full width. */
  width?: number;
  footer?: ReactNode;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-label={title}
        className="!flex !flex-col !gap-0 !overflow-hidden !p-0"
        style={{ maxWidth: width }}
      >
        <div className="flex items-start gap-3.5 px-6 pb-4 pr-14 pt-6">
          {Icon ? (
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-snug text-slate-900">{title}</h2>
            {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
          </div>
        </div>
        {children ? <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div> : null}
        {footer ? (
          <div className="flex flex-col-reverse gap-3 border-t border-border px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
