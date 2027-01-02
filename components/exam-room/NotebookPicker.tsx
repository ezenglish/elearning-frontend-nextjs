"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { NOTEBOOK_NAME_MAX, type WordNotebook } from "@/services/vocabulary.service";

/** Where the next word goes: a notebook there is (with its id), or a new one of this name. */
export interface NotebookChoice {
  id?: string;
  title: string;
  /** The learner types the name; empty until then. */
  typed?: boolean;
}

const NEW = "new";
const SUGGESTED = "suggested";

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const toChoice = (notebook: WordNotebook): NotebookChoice => ({ id: notebook.study_set_id, title: notebook.title });

/** A new notebook named after the test, unless there is one already. */
function newForTest(notebooks: WordNotebook[], testName?: string): NotebookChoice | undefined {
  const title = testName?.slice(0, NOTEBOOK_NAME_MAX) || (notebooks.length ? "" : "Sổ từ vựng");
  return title && !notebooks.some((notebook) => sameName(notebook.title, title)) ? { title } : undefined;
}

/**
 * The notebook offered first: the one chosen for this test before, the one named after it,
 * the one used last (often that of the test done before), or a new one named after the test.
 */
export function suggestNotebook(
  notebooks: WordNotebook[],
  testName?: string,
  chosenId?: string | null,
): NotebookChoice {
  const known =
    notebooks.find((notebook) => notebook.study_set_id === chosenId) ??
    notebooks.find((notebook) => testName && sameName(notebook.title, testName)) ??
    notebooks[0];
  return known ? toChoice(known) : (newForTest(notebooks, testName) ?? { title: "", typed: true });
}

/** What to save into: nothing while a new name is missing; a name that is taken means that notebook. */
export function readyNotebook(notebooks: WordNotebook[], choice: NotebookChoice): NotebookChoice | null {
  if (!choice.typed) return choice;
  const title = choice.title.trim();
  if (!title) return null;
  const taken = notebooks.find((notebook) => sameName(notebook.title, title));
  return taken ? toChoice(taken) : { title };
}

/** The list of notebooks, and a field for the name below it when a new one is wanted. */
export function NotebookPicker({
  notebooks,
  testName,
  choice,
  onChoose,
  children,
}: {
  /** The one used last first. */
  notebooks: WordNotebook[];
  testName?: string;
  choice: NotebookChoice;
  onChoose: (choice: NotebookChoice) => void;
  /** The save button, on the same line as the list. */
  children: React.ReactNode;
}) {
  const nameId = useId();
  const suggested = newForTest(notebooks, testName);

  const handleSelect = (value: string) => {
    if (value === NEW) return onChoose({ title: "", typed: true });
    if (value === SUGGESTED) return suggested && onChoose(suggested);
    const notebook = notebooks.find((each) => each.study_set_id === value);
    if (notebook) onChoose(toChoice(notebook));
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Select
            aria-label="Lưu vào sổ"
            value={choice.typed ? NEW : (choice.id ?? SUGGESTED)}
            onValueChange={handleSelect}
            className="h-9! truncate py-1! pl-2.5! text-sm!"
          >
            {suggested && <SelectItem value={SUGGESTED}>{suggested.title} (sổ mới)</SelectItem>}
            {notebooks.map((notebook) => (
              <SelectItem key={notebook.study_set_id} value={notebook.study_set_id}>
                {notebook.title} ({notebook.total_terms ?? 0} từ)
              </SelectItem>
            ))}
            <SelectItem value={NEW}>+ Tạo sổ mới...</SelectItem>
          </Select>
        </div>
        {children}
      </div>
      {choice.typed && (
        <>
          <label htmlFor={nameId} className="sr-only">
            Tên sổ mới
          </label>
          <Input
            id={nameId}
            autoFocus
            value={choice.title}
            maxLength={NOTEBOOK_NAME_MAX}
            autoComplete="off"
            placeholder="Nhập tên sổ mới để lưu"
            onChange={(event) => onChoose({ title: event.target.value, typed: true })}
            // Under 16 px an iPhone zooms the page in when the field is pressed.
            className="mt-2 h-9! py-1! sm:text-sm!"
          />
        </>
      )}
    </>
  );
}
