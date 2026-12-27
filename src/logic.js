// Booster pack value logic: identify single booster packs in tracker set blobs,
// compute biggest hits and an estimated expected value (EV) per pack from
// era pull-rate assumptions. Prices are TCGplayer market prices via the
// Pokémon price tracker (tcgcsv). EV is an estimate, not a promise: pull
// rates are published-opening/community approximations and vintage rates
// are rough, so those packs are flagged low-confidence.

import { factsFor } from "./facts.js";

const r2 = (x) => (x == null ? null : Math.round(x * 100) / 100);

// Thin/distorted guard: cap the value used in EV math at 1.6x the lowest
// listing so one stale market price can't crown a pack. The displayed hit
// price stays the real market price; `thin` flags the divergence.
export const clampVal = (it) =>
  it.m == null ? 0 : it.l != null && it.l > 0 ? Math.min(it.m, 1.6 * it.l) : it.m;
export const isThin = (it) =>
  it.m != null && it.l != null && it.l > 0 && (it.m > 1.75 * it.l || it.l > 3 * it.m);

// Subsets that live in their own tracker set but come out of the parent
// set's packs. Cards from these get the subset tier label.
export const SUBSETS = {
  2867: [{ id: 2931, tier: "Classic Collection" }], // Celebrations
  24722: [{ id: 24837, tier: "Classic Collection" }], // 30th Celebration
  17688: [{ id: 17689, tier: "Galarian Gallery" }], // Crown Zenith
  2948: [{ id: 3020, tier: "Trainer Gallery" }], // Brilliant Stars
  3040: [{ id: 3068, tier: "Trainer Gallery" }], // Astral Radiance
  3118: [{ id: 3172, tier: "Trainer Gallery" }], // Lost Origin
  3170: [{ id: 17674, tier: "Trainer Gallery" }], // Silver Tempest
  2480: [{ id: 2594, tier: "Shiny Vault" }], // Hidden Fates
  2754: [{ id: 2781, tier: "Shiny Vault" }], // Shining Fates
  1728: [{ id: 1729, tier: "Radiant Collection" }], // Generations
  1409: [{ id: 1465, tier: "Radiant Collection" }], // Legendary Treasures
};
export const SUBSET_IDS = new Set(Object.values(SUBSETS).flat().map((s) => s.id));

// Era pull-rate assumptions: probability per pack of pulling a card of each
// rarity tier, plus a baseline value for the guaranteed bulk/reverse slots.
// Modern rates follow published TCGplayer opening data (early Scarlet &
// Violet SIR ~1/32, Hyper ~1/54; later SV SIR+Hyper ~1/53-60 combined;
// Mega SIR ~1/70-100, Mega Hyper Rare ~1/1000). Older eras are community
// approximations. Tracker only carries $1+ cards, so low-tier means run a
// little hot; the baseline absorbs the rest of the pack.
const ERAS = {
  vintage: { label: "WOTC / Neo / e-Card era", confidence: "Low", baseline: 0.45,
    tiers: { "Holo Rare": 0.333, "Rare": 0.667, "Secret Rare": 0.02, "Ultra Rare": 0.02 } },
  ex: { label: "EX era", confidence: "Low", baseline: 0.4,
    tiers: { "Ultra Rare": 0.07, "Holo Rare": 0.33, "Rare": 0.6, "Secret Rare": 0.02 } },
  dp: { label: "Diamond & Pearl / HGSS era", confidence: "Low", baseline: 0.45,
    tiers: { "Ultra Rare": 0.075, "Holo Rare": 0.3, "Rare": 0.55, "Secret Rare": 0.02, "Shiny Holo Rare": 0.03 } },
  bw: { label: "Black & White era", confidence: "Low", baseline: 0.4,
    tiers: { "Secret Rare": 0.018, "Ultra Rare": 0.09, "Holo Rare": 0.28, "Rare": 0.5, "ACE SPEC Rare": 0.03, "Radiant Collection": 0.5 } },
  xy: { label: "XY era", confidence: "Medium-low", baseline: 0.4,
    tiers: { "Ultra Rare": 0.11, "Secret Rare": 0.03, "Holo Rare": 0.24, "Rare": 0.45, "Rare BREAK": 0.05, "Prism Rare": 0.03, "Radiant Collection": 0.5 } },
  sm: { label: "Sun & Moon era", confidence: "Medium-low", baseline: 0.45,
    tiers: { "Ultra Rare": 0.13, "Secret Rare": 0.03, "Holo Rare": 0.2, "Rare": 0.4, "Prism Rare": 0.03, "Shiny Vault": 0.17 } },
  swsh: { label: "Sword & Shield era", confidence: "Medium", baseline: 0.5,
    tiers: { "Secret Rare": 0.045, "Ultra Rare": 0.145, "Holo Rare": 0.22, "Rare": 0.35,
      "Radiant Rare": 0.04, "Amazing Rare": 0.03, "Trainer Gallery": 0.3, "Galarian Gallery": 0.5,
      "Shiny Vault": 0.17, "Classic Collection": 0.32 } },
  svEarly: { label: "Scarlet & Violet (2023 sets)", confidence: "Medium", baseline: 0.85,
    tiers: { "Double Rare": 0.16, "Ultra Rare": 0.07, "Illustration Rare": 0.08,
      "Special Illustration Rare": 0.032, "Hyper Rare": 0.019, "ACE SPEC Rare": 0.025 } },
  svLate: { label: "Scarlet & Violet (later sets)", confidence: "Medium", baseline: 0.85,
    tiers: { "Double Rare": 0.16, "Ultra Rare": 0.06, "Illustration Rare": 0.07,
      "Special Illustration Rare": 0.016, "Hyper Rare": 0.008, "ACE SPEC Rare": 0.025,
      "Shiny Rare": 0.22, "Shiny Ultra Rare": 0.012, "Black White Rare": 0.004 } },
  mega: { label: "Mega Evolution era", confidence: "Medium", baseline: 0.9,
    tiers: { "Double Rare": 0.18, "Ultra Rare": 0.09, "Illustration Rare": 0.1,
      "Special Illustration Rare": 0.012, "Mega Hyper Rare": 0.0012, "Mega Attack Rare": 0.02,
      "Classic Collection": 0.3 } },
};

// Per-set overrides where the pack structure differs from its era.
const SPECIAL = {
  2867: { baseline: 0.35, tiers: { "Classic Collection": 0.32, "Secret Rare": 0.03, "Holo Rare": 0.3, "Ultra Rare": 0.18 },
    note: "Celebrations packs hold 4 cards plus a chance at a Classic Collection reprint." },
  17688: { tiers: { "Galarian Gallery": 0.5, "Secret Rare": 0.045, "Ultra Rare": 0.145, "Holo Rare": 0.22, "Radiant Rare": 0.04, "Rare": 0.35 },
    note: "Galarian Gallery cards sit in their own slot, roughly one every two packs." },
  2480: { note: "Shiny Vault cards appear in roughly 1 of 6 packs." },
  2754: { tiers: { "Shiny Vault": 0.17, "Ultra Rare": 0.13, "Amazing Rare": 0.03, "Secret Rare": 0.03, "Holo Rare": 0.2, "Rare": 0.4 },
    note: "Shiny Vault cards appear in roughly 1 of 6 packs." },
  23353: { tiers: { "Special Illustration Rare": 0.014, "Shiny Rare": 0.22, "Shiny Ultra Rare": 0.012, "Double Rare": 0.16, "Illustration Rare": 0.07, "Ultra Rare": 0.06, "Hyper Rare": 0.006 },
    note: "Shiny Rare / Shiny Ultra Rare tiers modeled from Paldean Fates' shiny slot." },
  23821: { tiers: { "Special Illustration Rare": 0.02, "Double Rare": 0.16, "Hyper Rare": 0.006, "Master Ball Pattern": 0.05, "Poké Ball Pattern": 0.55 },
    note: "Prismatic has no Illustration/Ultra Rare slot; Poké Ball and Master Ball pattern cards are modeled as their own tiers." },
  24722: { tiers: { "Classic Collection": 0.3, "Special Illustration Rare": 0.012, "Illustration Rare": 0.1 },
    note: "Classic Collection reprints modeled as their own slot. The RGB Mew chase cards are too rare to model and are excluded from EV." },
  2948: { note: "Trainer Gallery cards occupy the reverse-holo slot in roughly 3 of 10 packs." },
  3040: { note: "Trainer Gallery cards occupy the reverse-holo slot in roughly 3 of 10 packs." },
  3118: { note: "Trainer Gallery cards occupy the reverse-holo slot in roughly 3 of 10 packs." },
  3170: { note: "Trainer Gallery cards occupy the reverse-holo slot in roughly 3 of 10 packs." },
};

export function eraFor(blob) {
  const name = blob.name || "";
  const pub = blob.pub || "";
  if (/^(ME\d|ME:|First Partner)/.test(name) || pub >= "2025-09-01") return "mega";
  if (pub >= "2024-01-01") return "svLate";
  if (pub >= "2023-03-01") return "svEarly";
  if (pub >= "2020-02-01") return "swsh";
  if (pub >= "2017-02-01") return "sm";
  if (pub >= "2014-02-01") return "xy";
  if (pub >= "2011-04-01") return "bw";
  if (pub >= "2007-05-01") return "dp";
  if (pub >= "2003-06-01") return "ex";
  return "vintage";
}

const PACK_RE = /Booster Pack(\s*\[[^\]]+\])?$/;
const PACK_EXCLUDE = /Sleeved|Art Bundle|Blister|Bundle|Case|Display|Promo|Mini|Checklane|General Mills/i;

function editionOf(name) {
  if (/1st Edition/i.test(name)) return "1st";
  if (/Unlimited/i.test(name)) return "unlimited";
  return "standard";
}

// Cards that can actually come out of this pack variant.
function poolCards(blob, subsetBlobs, edition) {
  let cards = [];
  for (const it of blob.items || []) {
    if (it.k !== 0 || it.m == null || it.m <= 0) continue;
    if (["Code Card", "None", "Unconfirmed", "Promo"].includes(it.r)) continue;
    cards.push({ ...it, tier: tierOf(it, blob.id), srcSetId: blob.id });
  }
  for (const sub of subsetBlobs) {
    for (const it of sub.blob.items || []) {
      if (it.k !== 0 || it.m == null || it.m <= 0) continue;
      if (["Code Card", "None", "Unconfirmed", "Promo"].includes(it.r)) continue;
      cards.push({ ...it, tier: sub.tier, srcSetId: sub.blob.id });
    }
  }
  if (edition === "1st" || edition === "unlimited") {
    const want = edition === "1st" ? /^1st Edition/ : /^Unlimited/;
    const matched = cards.filter((c) => want.test(c.s));
    // Only filter when the set actually carries edition-specific printings;
    // otherwise the pack pulls the normal printings.
    if (matched.length >= 10) cards = matched;
  }
  return cards;
}

function tierOf(it, setId) {
  if (setId === 23821) {
    if (/Master Ball Pattern/.test(it.n)) return "Master Ball Pattern";
    if (/Poke Ball Pattern|Poké Ball Pattern/.test(it.n)) return "Poké Ball Pattern";
  }
  return it.r;
}

const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

// "Ways to find this pack": sealed products in the same set that contain
// booster packs. Pack counts are only stated where the product type has a
// standard count (labeled estimates in the UI); collection boxes vary too
// much, so those get no count rather than an invented one. Cases/displays
// and multi-unit "Set of N" listings are excluded as bulk duplicates.
function sealedWays(blob, sealed) {
  const pub = blob.pub || "";
  // Special sets whose ETBs hold 10 packs instead of the era standard.
  const specialEtb = /crown zenith|hidden fates|shining fates|champion's path/i.test(blob.name || "");
  const etbPacks = specialEtb ? 10 : pub >= "2023-03-01" ? 9 : 8;
  const out = [];
  for (const it of sealed) {
    const n = it.n;
    if (/Case|Display|\[Set of \d+\]/i.test(n)) continue;
    let kind = null, packs = null;
    const explicit = n.match(/(\d+)[\s-]*(?:booster\s*)?packs?\b/i);
    if (/Booster Box/i.test(n)) { kind = "Booster box"; packs = 36; }
    else if (/Pokemon Center Elite Trainer Box|Elite Trainer Box Plus/i.test(n)) { kind = "Pokémon Center ETB"; packs = etbPacks + 2; }
    else if (/Elite Trainer Box/i.test(n)) { kind = "Elite Trainer Box"; packs = etbPacks; }
    else if (/Booster Bundle/i.test(n)) { kind = "Booster bundle"; packs = 6; }
    else if (/Build & Battle Stadium/i.test(n)) { kind = "Build & Battle Stadium"; }
    else if (/Build & Battle/i.test(n)) { kind = "Build & Battle Box"; packs = 4; }
    else if (/Mini Tin/i.test(n)) { kind = "Mini tin"; packs = 2; }
    else if (/\bTin\b/i.test(n)) { kind = "Tin"; }
    else if (/3[ -]?Pack Blister|Three Pack Blister/i.test(n)) { kind = "3-pack blister"; packs = 3; }
    else if (/Checklane|Single Pack Blister|Sleeved Booster/i.test(n)) { kind = "Sleeved / checklane pack"; packs = 1; }
    else if (/Blister/i.test(n)) { kind = "Blister"; }
    else if (/Ultra Premium Collection/i.test(n)) { kind = "Ultra Premium Collection"; }
    else if (/Premium Collection|Special Collection|Pin Collection|Figure Collection|Collection Box|Collection$/i.test(n)) { kind = "Collection box"; }
    else if (/Booster Pack/i.test(n)) { kind = "Single pack"; packs = 1; }
    else continue;
    if (explicit && kind !== "Single pack") {
      // "Mini Tin 4-Pack" = 4 tins x 2 packs; other explicit counts are literal.
      packs = kind === "Mini tin" && Number(explicit[1]) > 2 ? Number(explicit[1]) * 2 : Number(explicit[1]);
    }
    out.push({
      name: n, kind, productId: it.i,
      price: r2(it.m), lowest: r2(it.l),
      packs, perPack: packs && it.m ? r2(it.m / packs) : null,
      thin: isThin(it),
    });
  }
  out.sort((a, b) =>
    (a.perPack ?? 1e9) - (b.perPack ?? 1e9) || (a.price ?? 1e9) - (b.price ?? 1e9));
  return out.slice(0, 30);
}

// Compute every pack entry for one set blob. subsetBlobs: [{tier, blob}].
export function packsForSet(blob, subsetBlobs = []) {
  if (!blob || !blob.items) return [];
  if (/McDonald's|Miscellaneous|Blister Exclusives|Prize Pack|World Championship|League &|Jumbo|Deck Exclusives/i.test(blob.name || "")) return [];
  const sealed = blob.items.filter((it) => it.k === 1);
  const candidates = sealed.filter((it) => PACK_RE.test(it.n) && !PACK_EXCLUDE.test(it.n));
  if (!candidates.length) return [];

  // One entry per edition; if a set has several series packs, keep the
  // highest series as the entry and list the rest as variants.
  const byEdition = new Map();
  for (const c of candidates) {
    const ed = editionOf(c.n);
    const series = Number((c.n.match(/Series\s*(\d+)/i) || [])[1] || 0);
    const cur = byEdition.get(ed);
    if (!cur || series > cur.series) byEdition.set(ed, { item: c, series });
  }

  const box = sealed
    .filter((it) => /Booster Box$/.test(it.n) && it.m != null)
    .sort((a, b) => a.m - b.m)[0];
  const variantsAll = sealed
    .filter((it) => PACK_RE.test(it.n) && !/Art Bundle|Blister|Bundle|Case|Display|Mini|Checklane/i.test(it.n))
    .map((it) => ({ name: it.n, price: r2(it.m), lowest: r2(it.l), productId: it.i }));

  const era = eraFor(blob);
  const eraCfg = ERAS[era];
  const special = SPECIAL[blob.id] || {};
  const tierProbs = special.tiers || eraCfg.tiers;
  const baseline = special.baseline ?? eraCfg.baseline;

  const out = [];
  for (const [edition, { item: pack }] of byEdition) {
    const cards = poolCards(blob, subsetBlobs, edition);
    // Tier means dedupe by product (prefer the non-reverse printing) so a
    // card with Normal + Reverse printings isn't counted twice in its tier.
    const deduped = new Map();
    for (const c of cards) {
      const cur = deduped.get(c.i);
      if (!cur || (cur.s === "Reverse Holofoil" && c.s !== "Reverse Holofoil")) deduped.set(c.i, c);
    }
    const byTier = new Map();
    for (const c of deduped.values()) {
      if (!byTier.has(c.tier)) byTier.set(c.tier, []);
      byTier.get(c.tier).push(c);
    }
    const tiers = [];
    let ev = 0;
    for (const [tier, prob] of Object.entries(tierProbs)) {
      const list = byTier.get(tier) || [];
      if (!list.length) continue;
      const vals = list.map(clampVal);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const contribution = prob * mean;
      ev += contribution;
      tiers.push({
        tier, count: list.length, probPerPack: prob,
        mean: r2(mean), median: r2(median(list.map((c) => c.m))),
        contribution: r2(contribution),
      });
    }
    tiers.sort((a, b) => b.contribution - a.contribution);
    const hasEv = cards.length >= 5 && tiers.length > 0;
    if (hasEv) {
      ev += baseline;
      tiers.push({ tier: "Bulk & reverse slots (baseline)", count: 0, probPerPack: 1,
        mean: baseline, median: baseline, contribution: baseline });
    } else {
      ev = null;
    }

    // Biggest hits: best printing per product, ranked by clamped value so
    // distorted prices don't float to the top.
    const bestPrinting = new Map();
    for (const c of cards) {
      const cur = bestPrinting.get(c.i);
      if (!cur || clampVal(c) > clampVal(cur)) bestPrinting.set(c.i, c);
    }
    const ranked = [...bestPrinting.values()].sort((a, b) => clampVal(b) - clampVal(a));
    const hits = ranked
      .slice(0, 12)
      .map((c) => ({
        name: c.n, number: c.no, rarity: c.tier, printing: c.s,
        price: r2(c.m), lowest: r2(c.l), productId: c.i, thin: isThin(c),
        setId: c.srcSetId ?? blob.id,
      }));
    const chase10 = r2(ranked.slice(0, 10).reduce((a, c) => a + clampVal(c), 0));

    const price = pack.m ?? null;
    out.push({
      id: `${blob.id}-${edition}`,
      setId: blob.id,
      setName: blob.name + (edition === "1st" ? " (1st Edition)" : edition === "unlimited" && byEdition.size > 1 ? " (Unlimited)" : ""),
      abbr: blob.abbr || "",
      pub: blob.pub || null,
      era, eraLabel: eraCfg.label, confidence: eraCfg.confidence,
      packName: pack.n, productId: pack.i,
      price: r2(price), lowest: r2(pack.l),
      boxPrice: box ? r2(box.m) : null,
      ev: hasEv ? r2(ev) : null,
      roi: hasEv && price ? Math.round((ev / price) * 10000) / 10000 : null,
      chase10: cards.length ? chase10 : 0,
      cardCount: cards.length,
      thin: isThin(pack),
      topHitName: hits[0]?.name ?? null,
      topHitPrice: hits[0]?.price ?? null,
      topHitProduct: hits[0]?.productId ?? null,
      hits, tiers,
      variants: variantsAll,
      sealed: sealedWays(blob, sealed),
      facts: factsFor(blob.name),
      notes: special.note ? [special.note] : [],
    });
  }
  return out;
}

export const METHODOLOGY = {
  summary:
    "EV per pack = sum over rarity tiers of (pull probability per pack × mean market price of that tier's tracked cards in the set) + a small baseline for the guaranteed bulk/reverse slots. ROI = EV ÷ current pack market price. Net ROI applies your selling-fee percentage to the EV.",
  points: [
    "Prices are TCGplayer market prices via the Pokémon price tracker (tcgcsv feed), refreshed daily. The tracker carries cards at $1+, so low-rarity tier averages run slightly hot.",
    "Pull rates are estimates from published pack-opening data and community counts, grouped by era. The Pokémon Company does not publish official rates. Vintage and EX-era rates are rough and flagged low-confidence.",
    "Thin/distorted prices are clamped in the EV math at 1.6× the lowest listing and flagged, so one stale market price can't crown a pack.",
    "Most packs are negative EV at market prices. ROI here is gross of grading, shipping and your time, and says nothing about sealed appreciation if you keep the pack unopened.",
    "Subset slots (Trainer/Galarian Gallery, Shiny Vault, Classic Collection, Radiant Collection) are modeled as their own tiers where they exist. A few ultra-rare chases (e.g. the 30th Celebration RGB Mew) are excluded from EV because their rates aren't measurable yet.",
  ],
};
