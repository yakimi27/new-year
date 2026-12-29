import { VISITOR_MAX_LENGTH } from "./config.js";

function defineProfile(id, displayName, vocativeName, aliases) {
  return Object.freeze({
    id,
    displayName,
    vocativeName,
    aliases: Object.freeze(aliases.trim().split(/\s+/))
  });
}

const FRIEND_PROFILES = Object.freeze({
  vlad: defineProfile("vlad", "Влад", "Владосік", `
    влад владислав владик владос владиславчик владюша
    владя владька владичка владось владюха владуся
    vlad vladyslav vladislav vladik vlados
  `),
  ksyusha: defineProfile("ksyusha", "Ксюша", "Ксюша", `
    ксюша ксенія ксюня ксюха ксю ксюшка ксюшенька ксюшечка ксенька
    ксеня ксенечка ксюнчик ксюся
    ksyusha ksiusha ksenia kseniia kseniya ksenya ksusha ksu xenia
  `),
  dima: defineProfile("dima", "Діма", "Дімка", `
    діма дмитро дмитрий дімон дімка дімуля дімас митя
    дімочка дімчик дімасик дімончик діман дмитрик
    dima dmytro dmitry dmitriy dmitrii dimon dimka dimas diman mitya
  `),
  kirill: defineProfile("kirill", "Кирило", "Кирільчіку", `
    кирило кирилл кирил киря кирюша кирюха
    кирилко кирюшка кирюня кирик
    kirill kyrylo kyryl kiril kiryl kirilo cyril
  `)
});

const LETTER_PATTERN = new RegExp("\\p{L}", "u");
const NON_LETTER_SPACE_PATTERN = new RegExp("[^\\p{L}\\s]", "gu");
const CONTROL_CHAR_PATTERN = new RegExp("[\\u0000-\\u001F\\u007F]+", "g");
const OUTER_PUNCTUATION_PATTERN = new RegExp("^[^\\p{L}\\p{N}]+|[^\\p{L}\\p{N}]+$", "gu");
const CYRILLIC_PATTERN = /\p{Script=Cyrillic}/u;

export function sanitizeVisitorDisplayName(rawInput) {
  if (typeof rawInput !== "string") {
    return "";
  }
  const withoutControls = rawInput.normalize("NFC").replace(CONTROL_CHAR_PATTERN, " ");
  const collapsed = withoutControls.trim().replace(/\s+/g, " ");
  const trimmedEdges = collapsed.replace(OUTER_PUNCTUATION_PATTERN, "").trim();
  return trimmedEdges.slice(0, VISITOR_MAX_LENGTH);
}

export function normalizeVisitorLookupKey(rawInput) {
  if (typeof rawInput !== "string") {
    return "";
  }
  return rawInput
    .normalize("NFC")
    .toLocaleLowerCase("uk")
    .replace(NON_LETTER_SPACE_PATTERN, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function foldLookupKey(token) {
  if (!CYRILLIC_PATTERN.test(token)) {
    return token;
  }
  return token
    .replace(/[iиыї]/g, "і")
    .replace(/[ёєэ]/g, "е");
}

const ALIAS_TO_PROFILE_ID = new Map();

for (const profile of Object.values(FRIEND_PROFILES)) {
  for (const alias of profile.aliases) {
    ALIAS_TO_PROFILE_ID.set(foldLookupKey(alias), profile.id);
  }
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

  const matchedToken = normalizeVisitorLookupKey(sanitizedName)
    .split(" ")
    .map(foldLookupKey)
    .find((token) => ALIAS_TO_PROFILE_ID.has(token));
  const matched = FRIEND_PROFILES[ALIAS_TO_PROFILE_ID.get(matchedToken)];

  if (matched) {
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