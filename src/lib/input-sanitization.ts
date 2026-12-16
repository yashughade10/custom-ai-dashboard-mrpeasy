const EMOJI_REGEX =
  /(?:[0-9#*]\uFE0F?\u20E3|[\u{1F1E6}-\u{1F1FF}]{2}|[\u{1F3FB}-\u{1F3FF}]|\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)/gu;

/**
 * Strips emoji / pictograph characters while preserving all standard text,
 * numbers, punctuation, accents, and newlines.
 */
export function stripEmojis(value: string): string {
  if (!value) return value;
  return value.replace(EMOJI_REGEX, "").replace(/[\uFE0F\u200D]/g, "");
}

export function containsEmoji(value: string): boolean {
  if (!value) return false;
  EMOJI_REGEX.lastIndex = 0;
  return EMOJI_REGEX.test(value);
}
