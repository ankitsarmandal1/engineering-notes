// ONE slug for the whole toolchain — because a name we cannot key is a business we cannot board.
//
// ⚠️ THE HOLE THIS CLOSES (found by Distill, 2026-07-27). Every slug in these tools was
// `toLowerCase().replace(/[^a-z0-9]+/g, "_")`, which silently deletes anything that isn't ASCII.
// A real NSW venue trading as **ครัวอีแม่** slugged to the EMPTY STRING and was rejected by the gate
// for "no key" — a genuine merchant dropped for the crime of not being written in Latin script.
//
// Measured across scripts we will actually meet:
//   ครัวอีแม่ → ""      서울식당 → ""      鼎泰豐 → ""        (dropped entirely)
//   Phở Bắc  → "ph_b_c"                                   (mangled, and it deduped wrongly)
//
// Vietnamese, Korean, Japanese and Chinese verticals are all ahead of us, so this had to be fixed
// centrally rather than patched per tool. Two rules:
//   1. TRANSLITERATE what can be transliterated. Phở Bắc → pho_bac. Accents are decoration on a
//      Latin letter, not a different letter, and stripping them to "_" loses a real word.
//   2. NEVER RETURN EMPTY for a non-empty name. If nothing Latin survives, key it by a stable hash
//      of the original. It is opaque, but it is deterministic, it dedupes correctly, and the real
//      name is preserved untouched in `title`/`label` where humans and search will read it.
//
// A key is an identity, not a display. Losing the display would be bad; losing the row is worse.
import { createHash } from "node:crypto";

// Letters that are NOT combining-mark decompositions, so NFD alone won't reach them.
const SPECIALS = { "đ": "d", "Đ": "d", "ø": "o", "Ø": "o", "ß": "ss", "æ": "ae", "Æ": "ae", "œ": "oe", "Œ": "oe", "ł": "l", "Ł": "l", "ð": "d", "þ": "th", "ı": "i" };

export function slug(s, max = 70) {
  const raw = String(s ?? "").trim();
  if (!raw) return "";
  const folded = raw.replace(/[đĐøØßæÆœŒłŁðþı]/g, (c) => SPECIALS[c] || c)
    .normalize("NFD").replace(/[̀-ͯ]/g, "");        // strip combining accents
  const out = folded.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, max);
  if (out) return out;
  // Nothing Latin survived — a real name in a non-Latin script. Key it, never drop it.
  return `x${createHash("sha1").update(raw).digest("hex").slice(0, 12)}`;
}

// Same rules, no separator — for comparison keys rather than storage keys.
export const norm = (s) => slug(s).replace(/_/g, "");

// ── MINTING A TYPED ID ────────────────────────────────────────────────────────────────────────
// `<PREFIX><10 digits>` derived from a sha256 of the seed, so the same seed always mints the same
// id, salted forward on collision. Lives here (2026-08-14) so the lambda and the toolchain mint
// identically — a row born in Hopemaker must be indistinguishable from one born in a loader.
//
export function mintId(prefix, seed, taken = new Set()) {
  for (let salt = 0; salt < 50; salt++) {
    const h = createHash("sha256").update(`${prefix}|${seed}|${salt}`).digest();
    const n = h.readUInt32BE(0) * 65536 + h.readUInt16BE(4);
    const id = `${prefix}${String(n % 10_000_000_000).padStart(10, "0")}`;
    if (!taken.has(id)) { taken.add(id); return id; }
  }
  throw new Error(`mint fail ${prefix} ${seed}`);
}
