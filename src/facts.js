// Curated pack facts, keyed by lowercase set-name substring (89 sets,
// researched 2026-12-27 from Bulbapedia/TCGplayer/Pokemon press sources).
// Only verified pack-structure quirks belong here — never invented
// guarantees. Sets without an entry get data-driven fallback facts in
// the page (era, pool size, top-hit multiple, tier pull rates).
// Note: Southern Islands was NOT a booster pack (fixed binder set) and
// has no guaranteed reverse holo — corrected from the original request.
export const FACTS = {
  "30th celebration": ["Every pack: 1 of 30 Pikachu, each by a different artist.", "5 foil cards + 1 foil Basic Energy; every card is foil, no booster box."],
  "southern islands": ["Not a booster: fixed 18-card binder set, same cards in every copy.", "6 of 18 cards are reverse holo; art forms six 3-card panoramas."],
  "celebrations": ["4-card packs, all foil; packs only came inside collections.", "25-card Classic Collection subset reprints iconic cards, incl. Base Charizard."],
  "crown zenith": ["70-card Galarian Gallery subset; roughly 1 in 3 packs has one.", "Special set with no booster box; gold Giratina/Arceus VSTAR top the Gallery."],
  "brilliant stars": ["First Trainer Gallery subset: 30 full-art Trainer/Pokemon cards.", "Introduced Pokemon VSTAR; Gallery card roughly 1 in 8 packs."],
  "astral radiance": ["Introduced Radiant Pokemon: shiny Basics, only 1 per deck.", "30-card Trainer Gallery; Gallery card roughly 1 in 8 packs."],
  "lost origin": ["30-card Trainer Gallery subset, numbered TG01-TG30.", "Gallery card roughly 1 in 8 packs; Pikachu V TG16 is a top chase."],
  "silver tempest": ["Last Trainer Gallery set: 30 cards, TG01-TG30.", "Gallery card roughly 1 in 8 packs; Rayquaza VMAX TG20 leads it."],
  "hidden fates": ["94-card Shiny Vault subset (SV1-SV94) of shiny reprints.", "10-card packs only in collections/tins/ETB; no booster box."],
  "shining fates": ["122-card Shiny Vault subset; a Vault card replaces the reverse holo.", "Special set: packs came in collections/ETB, not a booster box."],
  "generations": ["10-card packs: 8 core cards + 2 Radiant Collection cards, guaranteed.", "20th Anniversary special set; no booster box, packs in collections."],
  "legendary treasures": ["First Radiant Collection: 25-card RC subset with special foil coating.", "Final Black & White set; reprint-heavy, incl. returning Pokemon-EX."],
  "prismatic evolutions": ["Poke Ball pattern roughly 1 in 3 packs; Master Ball roughly 1 in 20.", "God packs exist: Master Ball Eevee + Eevee ex SIR + Eeveelution SIRs."],
  "paldean fates": ["Shiny Rare roughly 1 in 4 packs, in the first reverse-holo slot.", "120 Shiny Rares + 12 Shiny Ultra Rares; shiny is not guaranteed."],
  "151": ["Only the original 151 Pokemon, numbered in National Pokedex order.", "Rarely, a whole starter evolution line appears as secrets in one pack."],
  "surging sparks": ["8 ACE SPEC cards and 9 Stellar Tera Pokemon ex in the set.", "23 Illustration Rares and 11 Special Illustration Rares to chase."],
  "evolving skies": ["6 alternate-art VMAX, incl. Umbreon VMAX 'Moonbreon' 215/203.", "Dragon-type Pokemon returned; every Eeveelution got V and VMAX cards."],
  "chilling reign": ["Galarian Articuno, Zapdos and Moltres each have an alternate art.", "13 alternate-art V/VMAX; Ice/Shadow Rider Calyrex VMAX headline."],
  "fusion strike": ["Largest Sword & Shield main set at 264 numbered cards.", "Introduced Fusion Strike style; alt-art Mew/Gengar VMAX are top chases."],
  "vivid voltage": ["Introduced Amazing Rare cards with rainbow-splash art.", "Gigantamax Pikachu VMAX rainbow rare is the set's face card."],
  "darkness ablaze": ["Charizard VMAX debuts here, alongside Eternatus VMAX.", "Standard Sword & Shield pack: 1 reverse holo + 1 rare-or-better slot."],
  "rebel clash": ["Introduced Boss's Orders, a format-defining Supporter.", "Galar starter final evolutions appear as Pokemon VMAX."],
  "sword & shield": ["Introduced Pokemon V and VMAX, replacing Pokemon-GX.", "Fairy and Dragon types were dropped from the TCG in this era."],
  "cosmic eclipse": ["Final main Sun & Moon set; 9 TAG TEAM GX, the most of any set.", "Introduced TAG TEAM Supporter cards like Cynthia & Caitlin."],
  "unified minds": ["8 TAG TEAM GX, headlined by Mewtwo & Mew-GX.", "TAG TEAM GX give up 3 Prize cards when Knocked Out."],
  "team up": ["TAG TEAM GX debuted here: Pikachu & Zekrom-GX and 5 others.", "Alternate-art Latias & Latios-GX is the era's iconic chase."],
  "burning shadows": ["Charizard's first GX; its rainbow rare 150/147 is the chase.", "13 rainbow rares, numbered above the set total."],
  "guardians rising": ["Tapu Pokemon-GX headline; Sylveon-GX rainbow rare leads chases.", "15 rainbow rares above the printed set total."],
  "sun & moon": ["Introduced Pokemon-GX and Rainbow Rare secret cards.", "Full-art Lillie and rainbow Umbreon-GX are signature pulls."],
  "ultra prism": ["Introduced Prism Star cards: 1 per deck, Lost Zone when discarded.", "Only 6 Prism Stars in the set, incl. Giratina and Darkrai."],
  "evolutions": ["Base Set cards reprinted with modern layout, HP and attacks.", "Unlike 1999 Base Set, packs contain reverse holos; EX get gold borders."],
  "roaring skies": ["Mega Rayquaza-EX and Shaymin-EX headline the set.", "Gold secret rares include VS Seeker and Energy Switch."],
  "primal clash": ["Introduced Ancient Traits and Primal Kyogre/Groudon-EX.", "First set where Mega Pokemon-EX also got full-art prints."],
  "flashfire": ["The Charizard set: two Mega Charizard-EX, secret versions 107-108.", "Full-art Charizard-EX and Lysandre round out the chases."],
  "boundaries crossed": ["ACE SPEC cards debuted here: 4 cards, only 1 allowed per deck.", "Computer Search returned as an ACE SPEC after Base Set."],
  "plasma storm": ["3 ACE SPEC cards, incl. Dowsing Machine; Team Plasma theme.", "Secret rare Charizard sits above the set total."],
  "plasma freeze": ["2 ACE SPEC cards: Life Dew and Rock Guard.", "Gold secret rares include Max Potion and Ultra Ball."],
  "plasma blast": ["4 ACE SPEC cards, incl. Master Ball and G Booster.", "Last ACE SPEC set until Temporal Forces a decade later."],
  "dragons exalted": ["Introduced the Dragon type to the Pokemon TCG.", "Shiny black Rayquaza secret rare 128/124 tops the set."],
  "next destinies": ["Pokemon-EX debuted, each with a regular and full-art print.", "Secret cards became shiny Pokemon reprints from this set on."],
  "noble victories": ["N 101/101 was the first full-art Supporter card.", "Full-art Virizion, Victini, Terrakion and Cobalion also feature."],
  "heartgold": ["Introduced Pokemon Prime and two-card Pokemon LEGEND.", "Ho-Oh LEGEND and Lugia LEGEND each split across two cards."],
  "call of legends": ["11 shiny legendary Pokemon, numbered SL1-SL11 above the set total.", "Basic Energy only came as reverse holo; no Prime or LEGEND cards."],
  "arceus": ["Last set with Pokemon LV.X cards.", "Nine Arceus, one per type; arts join across a 9-pocket page."],
  "stormfront": ["Three secret cards retell the Base Set Charmander line.", "Shiny Pokemon and 5 LV.X, incl. Machamp and Raichu LV.X."],
  "secret wonders": ["Only 2 LV.X: Gardevoir LV.X and Honchkrow LV.X.", "Lugia, Ho-Oh, Charizard and Mew headline the holos."],
  "diamond & pearl": ["Pokemon LV.X debuted: level up on top of the matching Pokemon.", "Sinnoh debut set with a redesigned, metallic card frame."],
  "firered": ["Kanto-only set: Charizard ex, Blastoise ex and Venusaur ex.", "Legendary birds are secret rares above the set total."],
  "team rocket returns": ["First Gold Star cards: Mudkip, Torchic and Treecko star.", "Dark Pokemon returned as dual Darkness types."],
  "deoxys": ["Gold Stars: Latias, Latios and Rayquaza star.", "Three different Deoxys ex formes in one set."],
  "emerald": ["11 Pokemon-ex, one of the deepest ex rosters of the era.", "No Gold Star cards, unlike the EX sets around it."],
  "unseen forces": ["Full 28-card Unown alphabet subset: A-Z plus ! and ?.", "Gold Star Entei, Raikou and Suicune; Lugia ex headlines."],
  "delta species": ["Delta Species debuted: Pokemon printed in off-types, marked delta.", "Flareon ex, Jolteon ex and Vaporeon ex are the set's ex cards."],
  "legend maker": ["Only 1 Delta Species card: secret Pikachu delta 93/92.", "Mew ex is the set's signature chase card."],
  "holon phantoms": ["50 Delta Species cards in the Holon storyline.", "Gold Stars: Gyarados star delta, Mewtwo star and Pikachu star."],
  "crystal guardians": ["12 Delta Species cards, incl. Lightning/Metal Charizard delta.", "Delta density varied wildly set to set in this era."],
  "dragon frontiers": ["Nearly all-Delta set: 79 of 83 Pokemon carry the delta mark.", "Charizard star delta and Mew star delta are the Gold Stars."],
  "power keepers": ["Final EX-era set before Diamond & Pearl.", "No Delta Species cards; Gold Stars continued to the end."],
  "neo genesis": ["Johto Pokemon debuted, plus Darkness/Metal types and Baby Pokemon.", "Holo Lugia 9/111 is the era's signature chase."],
  "neo discovery": ["Espeon and Umbreon's first TCG cards, both holo rares.", "Unown and Ruins of Alph theme; smallest Neo set at 75 cards."],
  "neo revelation": ["First Shining Pokemon: Shining Magikarp and Gyarados, secret rares.", "First set with no theme decks at all."],
  "neo destiny": ["8 Shining secret rares, incl. Shining Charizard 107/105.", "Light Pokemon debuted; last English set with a 1st Edition stamp."],
  "gym heroes": ["Owner's Pokemon debuted: Brock, Misty, Lt. Surge and Erika's cards.", "132 cards, 1st Edition and Unlimited printings."],
  "gym challenge": ["Sabrina, Koga, Blaine and Giovanni's Pokemon, plus Rocket's.", "Blaine's Charizard is the marquee holo."],
  "team rocket": ["Dark Pokemon debuted; every evolved Pokemon is a Dark Pokemon.", "Dark Raichu 83/82 was the first English secret rare."],
  "fossil": ["11-card packs; holo rare roughly 1 in 3 packs.", "Rares came in both holo and non-holo versions."],
  "jungle": ["11-card packs; holo rare roughly 1 in 3 packs.", "Some holos were misprinted without the Jungle set symbol."],
  "base set": ["11-card packs; 16 holo rares, holo roughly 1 in 3 packs.", "No set symbol; 1st Edition, Shadowless and Unlimited printings."],
  "skyridge": ["Final Wizards of the Coast set; only one print run.", "6 Crystal Pokemon; holos separately numbered H1-H32."],
  "aquapolis": ["Crystal Pokemon introduced: type changes with attached Energy.", "Holos got their own H-numbering, separate from the main set."],
  "expedition": ["e-Reader dot-code strips on cards for Game Boy Advance scanning.", "Packs dropped to 9 cards with a reverse holo in every pack."],
  "legendary collection": ["First reverse holos: a reverse version of every card, 1 per pack.", "Fireworks reverse pattern; introduced the booster box topper."],
  "ruby & sapphire": ["Pokemon-ex debuted: 8 of them, worth 2 Prize cards.", "EX-era packs hold 9 cards with a reverse holo slot."],
  "sandstorm": ["Wailord ex was the first 200 HP Pokemon card.", "First set with dual Weakness and dual Resistance cards."],
  "ex dragon": ["Secret Charmander, Charmeleon and Charizard 98-100/97.", "First Rayquaza card: Rayquaza ex 97/97; 9-card packs."],
  "mega evolution": ["Mega Evolution ex returned as 3-Prize Pokemon; 10 in this set.", "Mega Hyper Rare gold tier debuted, replacing the second reverse slot."],
  "phantasmal flames": ["Mega Charizard X ex set: SIR 125/094, Mega Hyper Rare 130/094.", "Small main set: 94 numbered cards plus secrets."],
  "ascended heroes": ["Real set: largest English set ever at 295 cards, no booster box.", "Mega Gengar ex and Pikachu ex SIRs are the top chases."],
  "destined rivals": ["Trainer's Pokemon set built around Team Rocket's return.", "Team Rocket's Mewtwo ex and Cynthia's Garchomp ex headline."],
  "journey together": ["Trainer's Pokemon returned: N's Zoroark ex, Lillie's Clefairy ex.", "Owner-named Pokemon echo the old Gym sets."],
  "black bolt": ["Split Unova set: every Unova Pokemon gets an IR or SIR across both sets.", "Poke Ball and Master Ball pattern reverse holos; no booster box."],
  "white flare": ["Split Unova set headlined by Reshiram; Black White rares debuted.", "Reported god packs: 9 Illustration Rares + 1 Special Illustration Rare."],
  "scarlet & violet": ["Pack overhaul: 2 reverse holos + guaranteed holo rare, 3 foils minimum.", "Illustration Rare and Special Illustration Rare rarities debuted."],
  "paldea evolved": ["Paldea starter final evolutions as Pokemon ex; Treasures of Ruin.", "Large Illustration Rare block, incl. the starter lines."],
  "obsidian flames": ["Type-shifted Tera ex debuted: Darkness-type Charizard ex.", "Charizard ex Special Illustration Rare is the chase."],
  "paradox rift": ["Ancient and Future Paradox Pokemon got dedicated labels.", "Roaring Moon ex and Iron Valiant ex headline the set."],
  "temporal forces": ["ACE SPEC cards returned after a decade, in magenta frames.", "7 ACE SPEC, incl. Prime Catcher; only 1 ACE SPEC per deck."],
  "twilight masquerade": ["All four Ogerpon ex mask forms in one set.", "6 more ACE SPEC cards, incl. Unfair Stamp."],
  "stellar crown": ["Stellar Tera Pokemon ex debuted, led by Terapagos ex.", "Stellar attacks need a mix of Energy types."]
};

// Era/base-set names that also appear inside other set names: only match
// when the set name ends with the key (optionally + " base set").
const ALIASES = { "sm base set": "sun & moon", "ruby and sapphire": "ruby & sapphire", "diamond and pearl": "diamond & pearl" };
const GATED = new Set(["sword & shield", "sun & moon", "scarlet & violet", "diamond & pearl", "mega evolution"]);
const KEYS = Object.keys(FACTS).sort((a, b) => b.length - a.length); // longest first

export function factsFor(setName) {
  const n = String(setName || "").toLowerCase().trim();
  for (const [alias, key] of Object.entries(ALIASES)) if (n.includes(alias)) return FACTS[key];
  for (const key of KEYS) {
    if (GATED.has(key)) {
      if (n === key || n.endsWith(": " + key) || n.endsWith(key + " base set") || n.endsWith(": " + key + " base set")) return FACTS[key];
      continue;
    }
    if (key === "151") {
      if (/\b151\b/.test(n)) return FACTS[key];
      continue;
    }
    if (n.includes(key)) return FACTS[key];
  }
  return [];
}
