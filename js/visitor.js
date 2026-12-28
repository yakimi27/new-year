import { VISITOR_MAX_LENGTH } from "./config.js";

const FRIEND_PROFILES = Object.freeze({
  vlad: Object.freeze({
    id: "vlad",
    displayName: "Влад",
    vocativeName: "Владе",
    aliases: Object.freeze([
      "влад",
      "владислав",
      "владіслав",
      "владик",
      "владік",
      "владос",
      "владиславчик",
      "владюша",
      "vlad",
      "vladyslav",
      "vladislav",
      "vladik"
    ])
  }),
  ksyusha: Object.freeze({
    id: "ksyusha",
    displayName: "Ксюша",
    vocativeName: "Ксюшо",
    aliases: Object.freeze([
      "ксюша",
      "ксенія",
      "ксения",
      "ксюня",
      "ксюха",
      "ксю",
      "ксюшка",
      "ксюшенька",
      "ксюшечка",
      "ксенька",
      "ksyusha",
      "ksenia",
      "kseniia",
      "kseniya",
      "ksenya",
      "ksusha"
    ])
  }),
  dima: Object.freeze({
    id: "dima",
    displayName: "Діма",
    vocativeName: "Дімо",
    aliases: Object.freeze([
      "діма",
      "дима",
      "дмитро",
      "дмитрий",
      "дімон",
      "димон",
      "дімка",
      "димка",
      "димуля",
      "дімуля",
      "дімас",
      "димас",
      "митя",
      "dima",
      "dmytro",
      "dmitry",
      "dmitriy",
      "dimon",
      "dimka"
    ])
  }),
  kirill: Object.freeze({
    id: "kirill",
    displayName: "Кирило",
    vocativeName: "Кириле",
    aliases: Object.freeze([
      "кирило",
      "кирилл",
      "кіріл",
      "кірілл",
      "кирил",
      "киря",
      "кіря",
      "кирюша",
      "кірюша",
      "кирюха",
      "кірюха",
      "kirill",
      "kyrylo",
      "kyryl",
      "kiril"
    ])
  })
});

const ALIAS_TO_PROFILE_ID = new Map();

for (const profile of Object.values(FRIEND_PROFILES)) {
  for (const alias of profile.aliases) {
    ALIAS_TO_PROFILE_ID.set(alias, profile.id);
  }
}

const LETTER_PATTERN = new RegExp("\\p{L}", "u");
const NON_LETTER_SPACE_PATTERN = new RegExp("[^\\p{L}\\s]", "gu");
const CONTROL_CHAR_PATTERN = new RegExp("[\\u0000-\\u001F\\u007F]+", "g");
const OUTER_PUNCTUATION_PATTERN = new RegExp("^[^\\p{L}\\p{N}]+|[^\\p{L}\\p{N}]+$", "gu");

export function sanitizeVisitorDisplayName(rawInput) {
  if (typeof rawInput !== "string") {
    return "";
  }
  const withoutControls = rawInput.replace(CONTROL_CHAR_PATTERN, " ");
  const collapsed = withoutControls.trim().replace(/\s+/g, " ");
  const trimmedEdges = collapsed.replace(OUTER_PUNCTUATION_PATTERN, "").trim();
  return trimmedEdges.slice(0, VISITOR_MAX_LENGTH);
}

export function normalizeVisitorLookupKey(rawInput) {
  if (typeof rawInput !== "string") {
    return "";
  }
  return rawInput
    .toLocaleLowerCase("uk")
    .replace(NON_LETTER_SPACE_PATTERN, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function hasValidVisitorLetters(rawInput) {
  if (typeof rawInput !== "string") {
    return false;
  }
  const sanitized = sanitizeVisitorDisplayName(rawInput);
  return sanitized.length > 0 && LETTER_PATTERN.test(sanitized);
}

export function resolveVisitorProfile(rawInput) {
  const sanitizedName = sanitizeVisitorDisplayName(rawInput);
  if (!sanitizedName || !LETTER_PATTERN.test(sanitizedName)) {
    return null;
  }

  const normalizedKey = normalizeVisitorLookupKey(sanitizedName);
  const directMatchId = ALIAS_TO_PROFILE_ID.get(normalizedKey);
  const firstToken = normalizedKey.split(" ")[0] || "";
  const matchedId = directMatchId || ALIAS_TO_PROFILE_ID.get(firstToken) || null;

  if (matchedId && FRIEND_PROFILES[matchedId]) {
    const matched = FRIEND_PROFILES[matchedId];
    return {
      id: matched.id,
      displayName: matched.displayName,
      vocativeName: matched.vocativeName,
      enteredName: sanitizedName,
      isPersonalized: true
    };
  }

  return {
    id: "guest",
    displayName: sanitizedName,
    vocativeName: sanitizedName,
    enteredName: sanitizedName,
    isPersonalized: false
  };
}
