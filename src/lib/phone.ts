/** "+44 20 3951 0203" → "020 3951 0203": the form people in the UK dial and search for. */
export function displayPhone(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith("+44")) {
    return `0${trimmed.slice(3).trim()}`;
  }
  return trimmed;
}

/** A `tel:` href with spaces and punctuation removed. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
