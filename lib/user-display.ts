/** Name to show for the signed-in user: full name, then username, then e-mail. */
export function getDisplayName(user: unknown): string {
  if (!user || typeof user !== "object") return "";
  const { full_name, name, email } = user as Record<string, unknown>;
  for (const value of [full_name, name, email]) {
    if (typeof value === "string" && value) return value;
  }
  return "";
}

/** First letters of the last two words: in Vietnamese the given name comes last. */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}
