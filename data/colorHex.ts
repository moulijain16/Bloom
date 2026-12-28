export const DEFAULT_COLOR_HEX = "#B08D57";

const COLOR_HEX_BY_NAME: Record<string, string> = {
  red: "#A83232",
  maroon: "#6B1E2E",
  green: "#55734B",
  olive: "#73734A",
  blue: "#476D9A",
  navy: "#263C5A",
  black: "#171717",
  white: "#FFFFFF",
  ivory: "#F5F0E6",
  cream: "#F3EAD8",
  beige: "#D8C7B2",
  brown: "#76523B",
  chocolate: "#5A3825",
  pink: "#D9A6A1",
  peach: "#E6B49C",
  lavender: "#A99AC5",
  purple: "#76528A",
  yellow: "#E4C34E",
  orange: "#D87832",
  grey: "#8A8885",
  charcoal: "#2E2E2E",
  gold: DEFAULT_COLOR_HEX,
  burgundy: "#722F37",
  sand: "#D4C3A8",
  oatmeal: "#DDD2C0",
  terracotta: "#A85842",
  "warm stone": "#B7AEA0",
  "warm cream": "#F3EAD8",
  pitch: "#242124",
  ecru: "#EAE1D0",
  "warm ivory": "#F4EFE4",
  "soft clay": "#C79B86",
  "off white": "#F7F4EE",
  "warm beige": "#D8C7B2",
  champagne: "#E6D4B8",
  espresso: "#4A3429",
  "antique gold": DEFAULT_COLOR_HEX,
  wine: "#5A1D2B",
  "unbleached ecru": "#E6DEC8",
};

function normalizeColorName(name: string): string {
  return name.trim().toLowerCase().replace(/[-_]+/g, " ").replace(/\s+/g, " ");
}

export function colorHexFromName(name: string): string | null {
  const normalized = normalizeColorName(name);
  const exactMatch = COLOR_HEX_BY_NAME[normalized];
  if (exactMatch) return exactMatch;

  for (const word of normalized.match(/[a-z]+/g) ?? []) {
    const wordMatch = COLOR_HEX_BY_NAME[word];
    if (wordMatch) return wordMatch;
  }
  return null;
}

export function resolveColorHex(
  name: string,
  savedHex?: string | null
): string {
  const isValidSavedHex =
    typeof savedHex === "string" && /^#[\da-f]{6}$/i.test(savedHex);
  const inferredHex = colorHexFromName(name);

  if (isValidSavedHex && savedHex.toUpperCase() !== DEFAULT_COLOR_HEX) {
    return savedHex;
  }
  return inferredHex ?? (isValidSavedHex ? savedHex : DEFAULT_COLOR_HEX);
}
