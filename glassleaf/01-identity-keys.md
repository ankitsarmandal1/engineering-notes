# A key is an identity, not a display

## The defect

Every tool in the chain slugged merchant names the same way:

```js
name.toLowerCase().replace(/[^a-z0-9]+/g, "_")
```

That is the slug function almost everyone writes. On an English name it is fine. On the
actual names of actual Sydney restaurants, it deletes the business.

Measured across the scripts the roadmap was about to meet:

| Trading name | Old slug | Consequence |
|---|---|---|
| ครัวอีแม่ | `""` | **Row dropped** — refused by the ingest gate for having no key |
| 서울식당 | `""` | **Row dropped** |
| 鼎泰豐 | `""` | **Row dropped** |
| Phở Bắc | `ph_b_c` | Mangled, and deduplicated against the wrong things |

A real NSW venue trading as ครัวอีแม่ keyed to the empty string and was rejected — a genuine
merchant dropped for the crime of not being written in the Latin alphabet.

## Where to fix it

The bug surfaced in one vertical. It would have surfaced again in the Vietnamese, Korean,
Japanese and Chinese verticals, all of which were still ahead. Patching the tool in front of
me meant meeting the same defect four more times, each time after it had already dropped
rows.

So: one module, one slug, for the whole toolchain.

## The two rules

**Transliterate what can be transliterated.** An accent is decoration on a Latin letter, not
a different letter. Stripping it to `_` loses a real word. `Phở Bắc → pho_bac` keeps the word
and deduplicates correctly.

**Never return empty for a non-empty name.** If nothing Latin survives, key it by a
deterministic hash of the original. That key is opaque to a human, but it is stable, it
deduplicates correctly, and the real name is preserved untouched in the display field, where
people and search actually read it.

> Losing the display would be bad. Losing the row is worse.

## The code

[`code/identity-keys.mjs`](./code/identity-keys.mjs) — the whole module, 50 lines.

```js
export function slug(s, max = 70) {
  const raw = String(s ?? "").trim();
  if (!raw) return "";
  const folded = raw.replace(/[đĐøØßæÆœŒłŁðþı]/g, (c) => SPECIALS[c] || c)
    .normalize("NFD").replace(/[̀-ͯ]/g, "");   // strip combining accents
  const out = folded.toLowerCase().replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "").slice(0, max);
  if (out) return out;
  // Nothing Latin survived — a real name in a non-Latin script. Key it, never drop it.
  return `x${createHash("sha1").update(raw).digest("hex").slice(0, 12)}`;
}
```

`SPECIALS` exists because some letters are not combining-mark decompositions, so `NFD` alone
never reaches them — `đ`, `ø`, `ß`, `æ`, `ł`, `þ` and friends are separate letters in their
own alphabets, not decorated Latin ones.

The same file also mints typed identifiers deterministically from a seed, salted forward on
collision, so that a row created by an interactive tool is indistinguishable from one created
by a bulk loader.

## What it generalises to

Any system that keys human-supplied names — customers, merchants, counterparties — and any
system whose gate rejects records it cannot key. The failure is silent, it correlates exactly
with the customers you are least likely to be testing with, and by the time you notice, the
rows are already missing.
