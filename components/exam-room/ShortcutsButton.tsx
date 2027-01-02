"use client";

import { useState } from "react";
import { Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";

const ROWS: { keys: string[]; does: string; playerOnly?: boolean }[] = [
  { keys: ["Space"], does: "Phát hoặc dừng audio", playerOnly: true },
  { keys: ["R"], does: "Bật hoặc tắt lặp lại audio", playerOnly: true },
  { keys: ["A", "D"], does: "Tua lùi hoặc tua tới 3 giây", playerOnly: true },
  { keys: ["←", "→"], does: "Câu trước hoặc câu sau" },
  { keys: ["↑", "↓"], does: "Tăng hoặc giảm âm lượng trong bài nghe" },
  { keys: ["+", "-"], does: "Tăng hoặc giảm cỡ chữ" },
];

/** Shows the keys of the exam room. Left out on phones, which have no keyboard. */
export function ShortcutsButton({ exam = false }: { exam?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        className="h-11 px-3 max-md:hidden"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.blur();
          setOpen(true);
        }}
      >
        <Keyboard className="h-5 w-5" aria-hidden="true" />
        Phím tắt
      </Button>
      {open && (
        <Modal title="Phím tắt" icon={Keyboard} width={400} onClose={() => setOpen(false)}>
          <dl className="space-y-2.5">
            {ROWS.filter((row) => !exam || !row.playerOnly).map(({ keys, does }) => (
              <div key={does} className="flex items-center gap-4">
                <dt className="flex w-20 shrink-0 gap-1.5">
                  {keys.map((key) => (
                    <kbd
                      key={key}
                      className="min-w-8 rounded-md border border-border bg-slate-50 px-2 py-1 text-center font-sans text-sm font-semibold text-slate-800"
                    >
                      {key}
                    </kbd>
                  ))}
                </dt>
                <dd className="text-slate-700">{does}</dd>
              </div>
            ))}
          </dl>
          {exam && (
            <p className="mt-4 text-sm text-slate-600">
              Khi thi thử, audio tự phát một lần như thi thật nên không dừng hay tua được. Trong bài nghe, đề cũng tự
              chuyển câu.
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
