import api from "@/lib/axios";

export const NOTEBOOK_NAME_MAX = 60;

export interface WordMeaning {
  partOfSpeech: string;
  text: string;
  example?: string;
  exampleVi?: string;
}

export interface WordEntry {
  /** The word as it stands in a dictionary: "rotate" for "rotated". */
  term: string;
  pronunciation?: string;
  meanings: WordMeaning[];
}

export interface WordNotebook {
  study_set_id: string;
  title: string;
  total_terms: number | null;
}

export interface SavedWord {
  termId: string;
  notebook: WordNotebook;
}

export interface WordLookupResult {
  /** Null when the dictionary does not have the word. */
  entry: WordEntry | null;
  /** Where the student keeps the word, null when it is not saved. */
  saved: SavedWord | null;
  /** Whether an AI can be asked for the meaning in the sentence. */
  ai: boolean;
}

/** What the AI says the word means in its sentence. */
export interface WordInSentence extends WordMeaning {
  note?: string;
}

export const vocabularyService = {
  lookup: async (term: string) => {
    const { data } = await api.get<WordLookupResult>("/vocabulary/lookup", { params: { term } });
    return data;
  },

  /** Null when no AI can answer now. */
  explain: async (term: string, sentence?: string) => {
    const { data } = await api.post<{ meaning: WordInSentence | null }>("/vocabulary/explain", { term, sentence });
    return data.meaning;
  },

  save: async (term: string, example: string | undefined, notebook: { id?: string; title: string }) => {
    const { data } = await api.post<SavedWord>("/vocabulary/words", {
      term,
      example,
      ...(notebook.id ? { notebookId: notebook.id } : { notebookTitle: notebook.title }),
    });
    return data;
  },

  remove: async (termId: string) => {
    await api.delete(`/vocabulary/words/${termId}`);
  },

  /** The one a word was last saved in comes first. */
  getNotebooks: async () => {
    const { data } = await api.get<{ notebooks: WordNotebook[] }>("/vocabulary/notebooks");
    return data.notebooks;
  },

  createNotebook: async (title: string) => {
    const { data } = await api.post<WordNotebook>("/vocabulary/notebooks", { title });
    return data;
  },

  renameNotebook: async (notebookId: string, title: string) => {
    const { data } = await api.patch<WordNotebook>(`/vocabulary/notebooks/${notebookId}`, { title });
    return data;
  },

  removeNotebook: async (notebookId: string) => {
    await api.delete(`/vocabulary/notebooks/${notebookId}`);
  },
};
