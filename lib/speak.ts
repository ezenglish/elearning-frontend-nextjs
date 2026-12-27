/** Plays the recording of a word, or lets the browser read it when there is none. */
export function playWord({ term, audio_url }: { term: string; audio_url?: string | null }) {
  if (audio_url) {
    new Audio(audio_url).play().catch(() => {});
    return;
  }
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(term);
  utterance.lang = "en-GB";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}
