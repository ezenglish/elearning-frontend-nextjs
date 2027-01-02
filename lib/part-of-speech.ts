/** The short English mark learners know from paper dictionaries. */
const MARKS: Record<string, string> = {
  "danh từ": "n",
  "danh từ riêng": "n",
  "động từ": "v",
  "cụm động từ": "phr v",
  "trợ động từ": "aux v",
  "tính từ": "adj",
  "phó từ": "adv",
  "trạng từ": "adv",
  "giới từ": "prep",
  "liên từ": "conj",
  "đại từ": "pron",
  "từ hạn định": "det",
  "mạo từ": "art",
  "số từ": "num",
  "thán từ": "interj",
  "tiền tố": "pref",
  "cụm từ": "phr",
  "thành ngữ": "idiom",
  "từ viết tắt": "abbr",
};

/** "danh từ" as "(n) danh từ". */
export function withMark(partOfSpeech: string) {
  const mark = MARKS[partOfSpeech.toLowerCase()];
  return mark ? `(${mark}) ${partOfSpeech}` : partOfSpeech;
}
