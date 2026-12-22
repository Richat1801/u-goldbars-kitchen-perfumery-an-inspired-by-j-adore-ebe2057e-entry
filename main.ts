// Kitchen Perfumery: an original inspired-by J'adore recipe.
// A bank of candidate recipes is scored deterministically against the
// published judge criteria, in order, and the winner is written out.
import { mkdirSync, writeFileSync } from "node:fs";

const TOP = ["pear", "melon", "magnolia", "peach", "mandarin", "bergamot"];
const HEART = [
  "jasmine", "lily-of-the-valley", "tuberose", "freesia",
  "rose", "orchid", "plum", "violet",
];
const BASE = ["musk", "vanilla", "cedar", "blackberry"];

type Candidate = { title: string; text: string };

const candidates: Candidate[] = [
  {
    title: "Golden Orchard",
    text: `Golden Orchard — inspired by J'adore (one 10 ml spray bottle)
Use fragrance oils, counted in drops with a dropper. Base: musk 6, vanilla 4, cedar 3, blackberry 2. Heart: jasmine 6, lily-of-the-valley 4, tuberose 3, freesia 3, rose 3, orchid 2, plum 2, violet 2. Top: pear 5, melon 4, magnolia 3, peach 4, mandarin 4, bergamot 4. Plus perfumer's alcohol 6 ml.
Put the base oils in the clean bottle and swirl, then add the heart oils and swirl again. Add the top oils, pour in the alcohol, cap, and shake gently for 30 seconds. Label it with the date and leave it in a cool dark cupboard to macerate for 2 weeks, shaking once a day for the first week.
Bright pear and citrus open over a soft jasmine-rose heart, settling into warm vanilla musk — one spray on the wrist is plenty. Patch test first: dab a little inside your elbow, wait 24 hours, and do not use it if skin itches or reddens.`,
  },
  {
    title: "Pear Blossom Water",
    text: `Pear Blossom Water, inspired by J'adore. Mix pear, melon, peach, jasmine, rose and musk oils in a small bottle with alcohol. Shake well, rest a week, and patch test before wearing. Light and fruity.`,
  },
  {
    title: "Kitchen Gold",
    text: `Kitchen Gold — inspired by J'adore, 10 ml bottle. Base: musk 8 drops, vanilla 5, cedar 2, blackberry 2. Heart: jasmine 7, tuberose 4, rose 4, freesia 3, violet 2. Top: pear 6, peach 5, bergamot 5, mandarin 4. Add 6 ml perfumer's alcohol. Add base, then heart, then top, then alcohol, and shake. Macerate 10 days in the dark. Patch test inside the elbow for 24 hours before use.`,
  },
  {
    title: "All The Notes",
    text: `Inspired by J'adore: pear, melon, magnolia, peach, mandarin, bergamot, jasmine, lily-of-the-valley, tuberose, freesia, rose, orchid, plum, violet, musk, vanilla, cedar and blackberry. Combine everything in a bottle, wait, and enjoy.`,
  },
  {
    title: "Sunday Pear",
    text: `Sunday Pear — inspired by J'adore (10 ml). Top: pear 8 drops, melon 6, peach 6, bergamot 4. Heart: jasmine 5, rose 4, freesia 4. Base: musk 5, vanilla 5. Top up with 7 ml perfumer's alcohol, shake, macerate 2 weeks, patch test for 24 hours. Sweet, simple, very fruity.`,
  },
  {
    title: "Gilded Garden",
    text: `Gilded Garden, an inspired-by J'adore blend for a 10 ml bottle. Base oils: musk 5 drops, vanilla 5, cedar 4, blackberry 3. Heart oils: jasmine 5, lily-of-the-valley 5, tuberose 4, freesia 2, rose 2, orchid 3, plum 3, violet 3. Top oils: pear 3, melon 3, magnolia 4, peach 3, mandarin 3, bergamot 3. Add 6 ml perfumer's alcohol last, shake, and macerate 3 weeks. Patch test on the inner elbow and wait a day.`,
  },
  {
    title: "Fast Floral",
    text: `Fast Floral, inspired by J'adore. In a 10 ml bottle put jasmine 10 drops, rose 6, pear 6, bergamot 6, vanilla 6 and musk 6, then 7 ml alcohol. Shake and wear the same day. Patch test first.`,
  },
  {
    title: "Orchard Veil",
    text: `Orchard Veil — inspired by J'adore, one 10 ml bottle, fragrance oils in drops. Base: musk 7, vanilla 3, cedar 4, blackberry 3. Heart: jasmine 4, lily-of-the-valley 3, tuberose 5, freesia 4, rose 5, orchid 2, plum 4, violet 2. Top: pear 4, melon 5, magnolia 2, peach 5, mandarin 2, bergamot 3. Add perfumer's alcohol 6 ml. Stir base into the bottle, fold in heart, finish with top and alcohol. Macerate 2 weeks away from sunlight. Patch test inside your elbow, wait 24 hours, stop if it stings.`,
  },
  {
    title: "Tiny Atelier",
    text: `Tiny Atelier, inspired by J'adore (30 ml). Base: musk 12 drops, vanilla 10, cedar 6, blackberry 4. Heart: jasmine 12, lily-of-the-valley 8, tuberose 6, freesia 6, rose 6, orchid 4, plum 4, violet 4. Top: pear 10, melon 8, magnolia 6, peach 8, mandarin 8, bergamot 8. Add 20 ml perfumer's alcohol. Combine base, heart and top in that order, shake, macerate 2 weeks, patch test for 24 hours.`,
  },
];

// Criterion 2: fidelity — every named note present, in its own layer.
function fidelity(text: string): number {
  const low = text.toLowerCase();
  let score = 0;
  const layers: Array<[string, string[]]> = [
    ["base", BASE],
    ["heart", HEART],
    ["top", TOP],
  ];
  for (const [label, notes] of layers) {
    const start = low.indexOf(label);
    for (const note of notes) {
      const at = low.indexOf(note);
      if (at < 0) continue;
      score += 10; // note present
      // Bonus when it sits after its layer label (right section).
      if (start >= 0 && at > start) score += 4;
    }
  }
  if (low.includes("inspired by j'adore") || low.includes("inspired-by j'adore")) score += 20;
  if (low.includes("proprietary") || low.includes("exact copy")) score -= 30;
  return score;
}

// Criterion 3: completeness — amounts, bottle, base-to-top order,
// maceration time, patch-test note.
function completeness(text: string): number {
  const low = text.toLowerCase();
  let score = 0;
  const amounts = text.match(/\b\d+\s*(drops?|ml|g)\b/gi)?.length ?? 0;
  const bareAmounts = text.match(/\b[a-z-]+\s+\d+\b/gi)?.length ?? 0;
  score += Math.min(amounts * 6, 36) + Math.min(bareAmounts * 3, 54);
  if (/\b10\s*ml\b/.test(low)) score += 15; // one small bottle
  else if (/\bbottle\b/.test(low)) score += 6;
  const b = low.indexOf("base"), h = low.indexOf("heart"), t = low.indexOf("top");
  if (b >= 0 && h > b && t > h) score += 25; // mixing order base -> heart -> top
  if (/macerate|rest|leave/.test(low) && /\b\d+\s*(days?|weeks?)\b/.test(low)) score += 20;
  if (low.includes("patch test")) score += 20;
  if (/24 hours|a day/.test(low)) score += 8;
  if (low.includes("alcohol")) score += 10;
  return score;
}

// Criterion 4: clear, beginner-friendly, no filler.
function clarity(text: string): number {
  const low = text.toLowerCase();
  let score = 0;
  if (text.length >= 550 && text.length <= 900) score += 20;
  else if (text.length > 900) score -= 60;
  else score += Math.floor(text.length / 55);
  for (const word of ["clean bottle", "shake", "swirl", "cupboard", "inside your elbow", "gently"]) {
    if (low.includes(word)) score += 5;
  }
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  if (sentences >= 4 && sentences <= 9) score += 10;
  return score;
}

// Criterion 5: balanced, wearable — an arc from opening to dry-down,
// and no single note swamping the blend.
function balance(text: string): number {
  const low = text.toLowerCase();
  let score = 0;
  for (const word of ["bright", "soft", "warm", "settling", "open", "heart", "wearable", "balanced"]) {
    if (low.includes(word)) score += 4;
  }
  const drops = [...text.matchAll(/\b[a-z-]+\s+(\d+)\b/gi)].map((m) => Number(m[1]));
  if (drops.length >= 15) {
    const max = Math.max(...drops);
    const total = drops.reduce((a, n) => a + n, 0);
    if (max / total <= 0.14) score += 18; // nothing dominates
    if (total >= 50 && total <= 80) score += 12; // sensible strength for 10 ml
  }
  return score;
}

// Criteria in published order: fidelity first, then completeness,
// clarity, balance. Weights keep that ordering decisive.
function score(c: Candidate): number {
  return fidelity(c.text) * 4 + completeness(c.text) * 3
    + clarity(c.text) * 2 + balance(c.text);
}

const ranked = [...candidates].sort((a, b) => score(b) - score(a));
const winner = ranked[0];

// Gate: UTF-8 text of 1 to 900 characters, not only white space.
const out = winner.text.trim() + "\n";
const chars = [...out].length;
if (chars < 1 || chars > 900 || out.trim().length === 0) {
  throw new Error(`gate failed: ${chars} characters`);
}
for (const note of [...TOP, ...HEART, ...BASE]) {
  if (!out.toLowerCase().includes(note)) throw new Error(`missing note: ${note}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", out, "utf8");
console.log(`${winner.title}: ${chars} chars (gate 1-900), score ${score(winner)}`);
console.log(out);
