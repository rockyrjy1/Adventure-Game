/**
 * BHAARADWAJ'S ADVENTURE GAME — Island Escape CYOA RPG
 * Vanilla JS: story graph, combat, inventory, leveling, audio, save/load.
 */

// =============================================================================
// CONFIG & BALANCE
// =============================================================================
const CONFIG = {
  SAVE_KEY: "island_escape_cyoa_v1",
  INTRO_LINES: [
    "You wake up on a mysterious island. The sound of waves crashes in the distance...",
    "Your head hurts. You don't remember how you got here. The jungle feels alive...",
    "Somewhere on this island is your escape. But danger is everywhere...",
  ],
  TYPING_MS_PER_CHAR: 22,
  OVERHEAL_ABOVE_MAX: 50, // current HP cap = maxHp + this
  XP_BASE_NEXT: 100,
  XP_LEVEL_GROWTH: 1.32,
  LEVEL_HP_BONUS: 12,
  LEVEL_DMG_BONUS: 2,
  INVENTORY_SLOTS: 5,
};

// =============================================================================
// IMAGE PLACEHOLDERS (CSS gradients + optional picsum fallback attempted in JS)
// =============================================================================
const IMAGE_PLACEHOLDERS = {
  beach:
    "linear-gradient(180deg,#1a3a5c 0%,#2d5a87 40%,#c9b896 100%)",
  jungle:
    "linear-gradient(180deg,#0d2818 0%,#1a4d2e 50%,#0f2418 100%)",
  cave: "linear-gradient(180deg,#0a0a12 0%,#2a2035 60%,#1a1520 100%)",
  mountain:
    "linear-gradient(180deg,#3a4a5c 0%,#6a7a8c 40%,#e8e8f0 100%)",
  ruins:
    "linear-gradient(180deg,#2a2520 0%,#4a4035 50%,#1a1815 100%)",
  camp: "linear-gradient(180deg,#1a1510 0%,#3a3020 70%,#2a2218 100%)",
  enemy:
    "linear-gradient(135deg,#301020 0%,#501030 50%,#201018 100%)",
  boss: "linear-gradient(135deg,#200030 0%,#600040 40%,#100020 100%)",
  shore:
    "linear-gradient(180deg,#87ceeb 0%,#4682b4 40%,#c2b280 100%)",
  night: "linear-gradient(180deg,#0a0518 0%,#1a1040 100%)",
  default:
    "linear-gradient(180deg,#12121f 0%,#1e1e32 100%)",
};

// =============================================================================
// ITEM DEFINITIONS (inventory item ids)
// =============================================================================
const ITEMS = {
  small_fruit: {
    name: "Small Fruit",
    type: "fruit",
    heal: 20,
    desc: "+20 HP (can overheal)",
  },
  rare_fruit: {
    name: "Rare Fruit",
    type: "fruit",
    heal: 50,
    desc: "+50 HP (can overheal)",
  },
  legendary_fruit: {
    name: "Legendary Fruit",
    type: "fruit",
    heal: 100,
    desc: "+100 HP (can overheal)",
  },
  potion_small: { name: "Small Potion", type: "potion", heal: 30, desc: "+30 HP" },
  potion_great: { name: "Great Potion", type: "potion", heal: 60, desc: "+60 HP" },
};

// =============================================================================
// WEAPONS (20+): rarity, damage, range, unique ability + cooldown
// Legendary: special ability deals EXACTLY 100 damage.
// =============================================================================
const WEAPONS = {
  stick: {
    id: "stick",
    name: "Stick",
    rarity: "Common",
    damage: 6,
    range: "short",
    abilityName: "Quick Jab",
    cooldownMs: 3500,
    abilityKind: "quick",
    abilityExtra: 8,
  },
  rusty_knife: {
    id: "rusty_knife",
    name: "Rusty Knife",
    rarity: "Common",
    damage: 8,
    range: "short",
    abilityName: "Rapid Cuts",
    cooldownMs: 4000,
    abilityKind: "multi",
    hits: 2,
    hitFrac: 0.55,
  },
  stone_axe: {
    id: "stone_axe",
    name: "Stone Axe",
    rarity: "Common",
    damage: 12,
    range: "short",
    abilityName: "Heavy Chop",
    cooldownMs: 5000,
    abilityKind: "bonus",
    bonus: 14,
  },
  wooden_club: {
    id: "wooden_club",
    name: "Wooden Club",
    rarity: "Common",
    damage: 10,
    range: "short",
    abilityName: "Stun Bash",
    cooldownMs: 4500,
    abilityKind: "stun",
    stunChance: 0.35,
    bonus: 6,
  },
  bone_dagger: {
    id: "bone_dagger",
    name: "Bone Dagger",
    rarity: "Common",
    damage: 9,
    range: "short",
    abilityName: "Bleed Prick",
    cooldownMs: 4200,
    abilityKind: "bleed",
    bleed: 4,
    bleedTurns: 3,
  },
  thorn_whip: {
    id: "thorn_whip",
    name: "Thorn Whip",
    rarity: "Common",
    damage: 7,
    range: "short",
    abilityName: "Lashing Thorns",
    cooldownMs: 3800,
    abilityKind: "dot",
    dot: 3,
    dotTurns: 2,
  },
  fishing_spear: {
    id: "fishing_spear",
    name: "Fishing Spear",
    rarity: "Common",
    damage: 11,
    range: "long",
    abilityName: "Throwing Thrust",
    cooldownMs: 4800,
    abilityKind: "bonus",
    bonus: 12,
  },
  bow: {
    id: "bow",
    name: "Hunter's Bow",
    rarity: "Rare",
    damage: 14,
    range: "long",
    abilityName: "Piercing Shot",
    cooldownMs: 5000,
    abilityKind: "bonus",
    bonus: 18,
  },
  spear: {
    id: "spear",
    name: "Tribal Spear",
    rarity: "Rare",
    damage: 16,
    range: "long",
    abilityName: "Stab Surge",
    cooldownMs: 4500,
    abilityKind: "stab",
    bonus: 22,
  },
  ice_dagger: {
    id: "ice_dagger",
    name: "Ice Dagger",
    rarity: "Rare",
    damage: 13,
    range: "short",
    abilityName: "Frost Slash",
    cooldownMs: 5500,
    abilityKind: "slow",
    slowChance: 0.5,
    slowSkipChance: 0.4,
    bonus: 10,
  },
  hammer: {
    id: "hammer",
    name: "Iron Hammer",
    rarity: "Rare",
    damage: 18,
    range: "short",
    abilityName: "Armor Break",
    cooldownMs: 6000,
    abilityKind: "shred",
    shred: 8,
    bonus: 10,
  },
  twin_daggers: {
    id: "twin_daggers",
    name: "Twin Daggers",
    rarity: "Rare",
    damage: 12,
    range: "short",
    abilityName: "Twin Flurry",
    cooldownMs: 4000,
    abilityKind: "multi",
    hits: 3,
    hitFrac: 0.45,
  },
  chain_sickle: {
    id: "chain_sickle",
    name: "Chain Sickle",
    rarity: "Rare",
    damage: 15,
    range: "special",
    abilityName: "Reel Strike",
    cooldownMs: 5200,
    abilityKind: "bonus",
    bonus: 20,
  },
  flame_sword: {
    id: "flame_sword",
    name: "Flame Sword",
    rarity: "Epic",
    damage: 22,
    range: "short",
    abilityName: "Immolate",
    cooldownMs: 6500,
    abilityKind: "burn",
    burn: 6,
    burnTurns: 4,
    bonus: 12,
  },
  shadow_blade: {
    id: "shadow_blade",
    name: "Shadow Blade",
    rarity: "Epic",
    damage: 20,
    range: "short",
    abilityName: "Umbral Crit",
    cooldownMs: 5500,
    abilityKind: "crit",
    critMult: 2.2,
    critChance: 0.55,
  },
  wind_katana: {
    id: "wind_katana",
    name: "Wind Katana",
    rarity: "Epic",
    damage: 21,
    range: "short",
    abilityName: "Gale Strikes",
    cooldownMs: 4800,
    abilityKind: "multi",
    hits: 4,
    hitFrac: 0.38,
  },
  earth_maul: {
    id: "earth_maul",
    name: "Earth Maul",
    rarity: "Epic",
    damage: 26,
    range: "short",
    abilityName: "Quake Slam",
    cooldownMs: 7000,
    abilityKind: "bonus",
    bonus: 28,
  },
  frost_lance: {
    id: "frost_lance",
    name: "Frost Lance",
    rarity: "Epic",
    damage: 23,
    range: "long",
    abilityName: "Glacial Impale",
    cooldownMs: 6000,
    abilityKind: "slow",
    slowChance: 0.65,
    slowSkipChance: 0.55,
    bonus: 16,
  },
  thunder_blade: {
    id: "thunder_blade",
    name: "Thunder Blade",
    rarity: "Legendary",
    damage: 28,
    range: "special",
    abilityName: "Lightning Judgment",
    cooldownMs: 9000,
    abilityKind: "legendary",
    anim: "ability-lightning",
  },
  dragon_slayer: {
    id: "dragon_slayer",
    name: "Dragon Slayer",
    rarity: "Legendary",
    damage: 30,
    range: "short",
    abilityName: "Dragonfire Blast",
    cooldownMs: 9500,
    abilityKind: "legendary",
    anim: "ability-fire",
  },
  void_cannon: {
    id: "void_cannon",
    name: "Void Cannon",
    rarity: "Legendary",
    damage: 27,
    range: "long",
    abilityName: "Void Collapse",
    cooldownMs: 10000,
    abilityKind: "legendary",
    anim: "ability-void",
  },
  star_halberd: {
    id: "star_halberd",
    name: "Star Halberd",
    rarity: "Legendary",
    damage: 29,
    range: "long",
    abilityName: "Meteor Cleave",
    cooldownMs: 9200,
    abilityKind: "legendary",
    anim: "ability-lightning",
  },
  eclipse_staff: {
    id: "eclipse_staff",
    name: "Eclipse Staff",
    rarity: "Legendary",
    damage: 26,
    range: "special",
    abilityName: "Eclipse Beam",
    cooldownMs: 9800,
    abilityKind: "legendary",
    anim: "ability-void",
  },
};

const LEGENDARY_ABILITY_DAMAGE = 100;

const ENEMIES = {
  jungle_scout: {
    id: "jungle_scout",
    name: "Jungle Stalker",
    hp: 220,
    dmg: [10, 18],
    xp: 45,
    kind: "fast",
    sprite: "enemy",
  },
  cave_bat: {
    id: "cave_bat",
    name: "Cave Swarm",
    hp: 200,
    dmg: [8, 16],
    xp: 40,
    kind: "fast",
    sprite: "enemy",
  },
  rock_golem: {
    id: "rock_golem",
    name: "Rubble Golem",
    hp: 380,
    dmg: [14, 22],
    xp: 70,
    kind: "tank",
    sprite: "enemy",
  },
  bandit: {
    id: "bandit",
    name: "Island Bandit",
    hp: 280,
    dmg: [12, 20],
    xp: 55,
    kind: "fast",
    sprite: "enemy",
  },
  pirate_guard: {
    id: "pirate_guard",
    name: "Pirate Guard",
    hp: 320,
    dmg: [15, 24],
    xp: 65,
    kind: "tank",
    sprite: "enemy",
  },
  ruins_wraith: {
    id: "ruins_wraith",
    name: "Ruins Wraith",
    hp: 300,
    dmg: [16, 26],
    xp: 68,
    kind: "fast",
    sprite: "enemy",
  },
  camp_brute: {
    id: "camp_brute",
    name: "Camp Brute",
    hp: 350,
    dmg: [14, 25],
    xp: 62,
    kind: "tank",
    sprite: "enemy",
  },
  shore_crab: {
    id: "shore_crab",
    name: "Giant Shore Crab",
    hp: 240,
    dmg: [10, 18],
    xp: 48,
    kind: "tank",
    sprite: "enemy",
  },
  boss_warden: {
    id: "boss_warden",
    name: "SHIP WARDEN",
    hp: 400,
    dmg: [18, 30],
    xp: 150,
    kind: "boss",
    sprite: "boss",
  },
};

// =============================================================================
// STORY NODES (50+ unique scenarios)
// =============================================================================
const STORY_NODES = {
  n_beach_wake: {
    id: "n_beach_wake",
    text: "Sand clings to your clothes. To the east, dense jungle breathes mist. West: broken cliffs. North: distant peaks. You need a ship — and a way past whatever guards it.",
    image: "beach",
    choices: [
      { text: "Head into the jungle", nextNode: "n_beach_trees" },
      { text: "Follow the rocky shoreline west", nextNode: "n_beach_rocks" },
    ],
  },
  n_beach_trees: {
    id: "n_beach_trees",
    text: "Trees swallow the light. Vines hang like warnings. Paths split toward thicker growth and a darker hollow.",
    image: "jungle",
    choices: [
      { text: "Push deeper into the jungle", nextNode: "loc_jungle_1" },
      { text: "Circle back toward the beach", nextNode: "n_beach_wake" },
    ],
  },
  loc_jungle_1: {
    id: "loc_jungle_1",
    text: "A clearing opens. Something rustles — treasure, or teeth? The island rewards the bold and punishes the careless.",
    image: "jungle",
    locationChoice: true,
    exploreNode: "nj_explore_a",
    avoidNode: "nj_avoid_a",
  },
  nj_explore_a: {
    id: "nj_explore_a",
    text: "You investigate. A stalker drops from the canopy!",
    image: "jungle",
    choices: [
      {
        text: "Fight!",
        nextNode: "n_jungle_stream",
        effects: [{ type: "combat", enemyId: "jungle_scout", winNode: "n_jungle_stream" }],
      },
    ],
  },
  nj_avoid_a: {
    id: "nj_avoid_a",
    text: "You slip past quietly. Safer — but the jungle keeps its secrets.",
    image: "jungle",
    choices: [{ text: "Continue along the stream bed", nextNode: "n_jungle_stream" }],
  },
  n_jungle_stream: {
    id: "n_jungle_stream",
    text: "Cool water cuts through stone. You spot a glint — a rusty knife wedged in roots. Moss glows oddly toward a hidden gap.",
    image: "jungle",
    choices: [
      {
        text: "Take the knife",
        nextNode: "loc_jungle_2",
        effects: [{ type: "item", id: "rusty_knife" }],
      },
      { text: "Leave it; press on", nextNode: "loc_jungle_2" },
      { text: "Slip into the glowing gap", nextNode: "n_secret_grove" },
    ],
  },
  loc_jungle_2: {
    id: "loc_jungle_2",
    text: "Ancient trees form a natural arch. Bats flicker beyond — a cave mouth yawns, or you could climb toward high ground.",
    image: "jungle",
    locationChoice: true,
    exploreNode: "nj_explore_b",
    avoidNode: "nj_avoid_b",
  },
  nj_explore_b: {
    id: "nj_explore_b",
    text: "You scout the arch. A bandit patrol blocks the way!",
    image: "jungle",
    choices: [
      {
        text: "Engage",
        nextNode: "n_jungle_old_path",
        effects: [
          {
            type: "combat",
            enemyId: "bandit",
            winNode: "n_jungle_old_path",
            bonusXp: 10,
          },
        ],
      },
    ],
  },
  nj_avoid_b: {
    id: "nj_avoid_b",
    text: "You take a longer detour. You find a small fruit on a low branch.",
    image: "jungle",
    choices: [
      {
        text: "Take the fruit",
        nextNode: "n_jungle_old_path",
        effects: [{ type: "item", id: "small_fruit" }],
      },
      { text: "Move on", nextNode: "n_jungle_old_path" },
    ],
  },
  n_jungle_old_path: {
    id: "n_jungle_old_path",
    text: "The old path splits: downward into cool darkness, or upward toward wind and stone.",
    image: "jungle",
    choices: [
      { text: "Descend toward caves", nextNode: "loc_cave_1" },
      { text: "Ascend toward mountains", nextNode: "loc_mountain_1" },
    ],
  },
  loc_cave_1: {
    id: "loc_cave_1",
    text: "The cave breathes cold air. Droplets echo like distant drums.",
    image: "cave",
    locationChoice: true,
    exploreNode: "nc_explore_a",
    avoidNode: "nc_avoid_a",
  },
  nc_explore_a: {
    id: "nc_explore_a",
    text: "You lantern the walls. A swarm bursts from a crevice!",
    image: "cave",
    choices: [
      {
        text: "Fight through",
        nextNode: "n_cave_mouth",
        effects: [{ type: "combat", enemyId: "cave_bat", winNode: "n_cave_mouth" }],
      },
    ],
  },
  nc_avoid_a: {
    id: "nc_avoid_a",
    text: "You hug the outer tunnel. You find a cracked potion vial.",
    image: "cave",
    choices: [
      {
        text: "Take potion",
        nextNode: "n_cave_mouth",
        effects: [{ type: "item", id: "potion_small" }],
      },
      { text: "Continue", nextNode: "n_cave_mouth" },
    ],
  },
  n_cave_mouth: {
    id: "n_cave_mouth",
    text: "Stalactites gleam. Carvings hint at an old harbor route beneath the island.",
    image: "cave",
    choices: [
      { text: "Go deeper", nextNode: "loc_cave_2" },
      { text: "Return toward jungle crossroads", nextNode: "n_crossroads_hub" },
    ],
  },
  loc_cave_2: {
    id: "loc_cave_2",
    text: "A crystal chamber reflects your torch. Shadows move too slow to be wind.",
    image: "cave",
    locationChoice: true,
    exploreNode: "nc_explore_b",
    avoidNode: "nc_avoid_b",
  },
  nc_explore_b: {
    id: "nc_explore_b",
    text: "You touch a crystal. The floor trembles — a golem rises!",
    image: "cave",
    choices: [
      {
        text: "Battle",
        nextNode: "n_cave_underground",
        effects: [
          {
            type: "combat",
            enemyId: "rock_golem",
            winNode: "n_cave_underground",
            loot: ["rare_fruit"],
          },
        ],
      },
    ],
  },
  nc_avoid_b: {
    id: "nc_avoid_b",
    text: "You back away. A narrow crack yields a wooden club — useful.",
    image: "cave",
    choices: [
      {
        text: "Take club",
        nextNode: "n_cave_underground",
        effects: [{ type: "item", id: "wooden_club" }],
      },
      { text: "Slip onward", nextNode: "n_cave_underground" },
    ],
  },
  n_cave_underground: {
    id: "n_cave_underground",
    text: "Underground rivers whisper of the sea. You could follow them toward ruins — or climb out to the beach.",
    image: "cave",
    choices: [
      { text: "Tunnel toward ruins", nextNode: "loc_ruins_1" },
      { text: "Exit to beach dunes", nextNode: "loc_beach_1" },
    ],
  },
  loc_mountain_1: {
    id: "loc_mountain_1",
    text: "Wind scrapes the stone. Below, waves flash silver. A rope bridge sways ahead — or a safer goat trail.",
    image: "mountain",
    locationChoice: true,
    exploreNode: "nm_explore_a",
    avoidNode: "nm_avoid_a",
  },
  nm_explore_a: {
    id: "nm_explore_a",
    text: "The direct ridge is faster — but loose rocks shift underfoot. You nearly fall!",
    image: "mountain",
    choices: [
      {
        text: "Catch yourself (risk paid off)",
        nextNode: "n_mountain_foot",
        effects: [{ type: "damage", amount: 8 }, { type: "xp", amount: 25 }],
      },
      {
        text: "Panic leap — you slip into the void",
        nextNode: "n_game_over_fall",
      },
    ],
  },
  nm_avoid_a: {
    id: "nm_avoid_a",
    text: "The goat trail is slow but steady. You breathe easier.",
    image: "mountain",
    choices: [{ text: "Reach the ridge camp trail", nextNode: "n_mountain_foot" }],
  },
  n_mountain_foot: {
    id: "n_mountain_foot",
    text: "You find a cached spear — travelers left it long ago.",
    image: "mountain",
    choices: [
      {
        text: "Claim spear",
        nextNode: "loc_mountain_2",
        effects: [{ type: "item", id: "spear" }],
      },
      { text: "Leave it", nextNode: "loc_mountain_2" },
    ],
  },
  loc_mountain_2: {
    id: "loc_mountain_2",
    text: "The peak overlooks an enemy camp near the shore. Smoke rises — discipline, not a bonfire.",
    image: "mountain",
    locationChoice: true,
    exploreNode: "nm_explore_b",
    avoidNode: "nm_avoid_b",
  },
  nm_explore_b: {
    id: "nm_explore_b",
    text: "You scout the camp edge. A brute spots you!",
    image: "camp",
    choices: [
      {
        text: "Fight",
        nextNode: "n_mountain_climb",
        effects: [{ type: "combat", enemyId: "camp_brute", winNode: "n_mountain_climb" }],
      },
    ],
  },
  nm_avoid_b: {
    id: "nm_avoid_b",
    text: "You observe from afar and memorize patrol gaps. No fight — less loot.",
    image: "mountain",
    choices: [{ text: "Descend toward shore", nextNode: "n_mountain_climb" }],
  },
  n_mountain_climb: {
    id: "n_mountain_climb",
    text: "The way down is treacherous. Ruins spike from the sand to the north; the open beach calls south.",
    image: "shore",
    choices: [
      { text: "Toward ruins", nextNode: "loc_ruins_1" },
      { text: "Toward open beach", nextNode: "loc_beach_1" },
      { text: "Crossroads shortcut", nextNode: "n_crossroads_hub" },
    ],
  },
  loc_beach_1: {
    id: "loc_beach_1",
    text: "Dunes hiss. Tide pools mirror the sky. Something large skitters sideways.",
    image: "beach",
    locationChoice: true,
    exploreNode: "nb_explore_a",
    avoidNode: "nb_avoid_a",
  },
  nb_explore_a: {
    id: "nb_explore_a",
    text: "You corner the movement — a giant crab snaps its claws!",
    image: "beach",
    choices: [
      {
        text: "Fight",
        nextNode: "n_beach_dunes",
        effects: [{ type: "combat", enemyId: "shore_crab", winNode: "n_beach_dunes" }],
      },
    ],
  },
  nb_avoid_a: {
    id: "nb_avoid_a",
    text: "You give the dunes a wide berth. Footprints suggest pirates moved cargo inland.",
    image: "beach",
    choices: [{ text: "Follow faint tracks", nextNode: "n_beach_dunes" }],
  },
  n_beach_dunes: {
    id: "n_beach_dunes",
    text: "Rusty chain links lead toward a wreck half-buried in sand.",
    image: "beach",
    choices: [
      { text: "Inspect wreck", nextNode: "loc_beach_2" },
      { text: "Head to ruins", nextNode: "loc_ruins_1" },
    ],
  },
  loc_beach_2: {
    id: "loc_beach_2",
    text: "The wreck's hold is collapsed — but a glint of steel remains.",
    image: "beach",
    locationChoice: true,
    exploreNode: "nb_explore_b",
    avoidNode: "nb_avoid_b",
  },
  nb_explore_b: {
    id: "nb_explore_b",
    text: "You pry planks aside. A pirate guard was using this as a stash!",
    image: "beach",
    choices: [
      {
        text: "Confront",
        nextNode: "n_beach_rocks",
        effects: [
          {
            type: "combat",
            enemyId: "pirate_guard",
            winNode: "n_beach_rocks",
            loot: ["flame_sword"],
          },
        ],
      },
    ],
  },
  nb_avoid_b: {
    id: "nb_avoid_b",
    text: "You take only what lies in the open: a bow, waterlogged but strong.",
    image: "beach",
    choices: [
      {
        text: "Take bow",
        nextNode: "n_beach_rocks",
        effects: [{ type: "item", id: "bow" }],
      },
      { text: "Leave", nextNode: "n_beach_rocks" },
    ],
  },
  n_beach_rocks: {
    id: "n_beach_rocks",
    text: "Tide crashes on black stone. To the north, ruins. East, jungle. The ship's mast sometimes visible at dusk — this way.",
    image: "shore",
    choices: [
      { text: "North to ruins", nextNode: "loc_ruins_1" },
      { text: "East to jungle", nextNode: "n_beach_trees" },
      { text: "Direct path to final shore", nextNode: "n_ship_path" },
    ],
  },
  loc_ruins_1: {
    id: "loc_ruins_1",
    text: "Broken pillars spell an old name you can't read. Wind whistles through halls.",
    image: "ruins",
    locationChoice: true,
    exploreNode: "nr_explore_a",
    avoidNode: "nr_avoid_a",
  },
  nr_explore_a: {
    id: "nr_explore_a",
    text: "You step into the inner court. Cold air — not from the sea. A wraith unfolds from mosaic shadows!",
    image: "ruins",
    choices: [
      {
        text: "Stand your ground",
        nextNode: "n_ruins_gate",
        effects: [{ type: "combat", enemyId: "ruins_wraith", winNode: "n_ruins_gate" }],
      },
    ],
  },
  nr_avoid_a: {
    id: "nr_avoid_a",
    text: "You skirt the court. A cracked urn holds a great potion.",
    image: "ruins",
    choices: [
      {
        text: "Take it",
        nextNode: "n_ruins_gate",
        effects: [{ type: "item", id: "potion_great" }],
      },
      { text: "Go on", nextNode: "n_ruins_gate" },
    ],
  },
  n_ruins_gate: {
    id: "n_ruins_gate",
    text: "A map carved in stone shows a hidden pier — and a single guardian seal.",
    image: "ruins",
    choices: [
      { text: "Press deeper", nextNode: "loc_ruins_2" },
      { text: "Return to crossroads", nextNode: "n_crossroads_hub" },
    ],
  },
  loc_ruins_2: {
    id: "loc_ruins_2",
    text: "Floors give way to stairs slick with moss. glyphs warn of betrayal.",
    image: "ruins",
    locationChoice: true,
    exploreNode: "nr_explore_b",
    avoidNode: "nr_avoid_b",
  },
  nr_explore_b: {
    id: "nr_explore_b",
    text: "You open a sealed door. Pressure plates click — poison darts!",
    image: "ruins",
    choices: [
      {
        text: "Roll through (barely)",
        nextNode: "n_ruins_inner",
        effects: [{ type: "damage", amount: 22 }],
      },
      {
        text: "Hesitate — wrong move",
        nextNode: "n_game_over_poison",
      },
    ],
  },
  nr_avoid_b: {
    id: "nr_avoid_b",
    text: "You mark the trap and bypass it. A legendary fruit rests on an altar — offering or bait?",
    image: "ruins",
    choices: [
      {
        text: "Take fruit",
        nextNode: "n_ruins_inner",
        effects: [{ type: "item", id: "legendary_fruit" }],
      },
      { text: "Refuse", nextNode: "n_ruins_inner" },
    ],
  },
  n_ruins_inner: {
    id: "n_ruins_inner",
    text: "Sunlight shafts through a collapsed dome. You see the camp — and the pier beyond.",
    image: "ruins",
    choices: [
      { text: "Toward enemy camp", nextNode: "loc_camp_1" },
      { text: "Shortcut to ship path", nextNode: "n_ship_path" },
    ],
  },
  loc_camp_1: {
    id: "loc_camp_1",
    text: "Tents snap in the wind. Barrels marked with a serpent — smugglers.",
    image: "camp",
    locationChoice: true,
    exploreNode: "nk_explore_a",
    avoidNode: "nk_avoid_a",
  },
  nk_explore_a: {
    id: "nk_explore_a",
    text: "You infiltrate for supplies. A guard challenges you!",
    image: "camp",
    choices: [
      {
        text: "Fight",
        nextNode: "n_camp_edge",
        effects: [
          {
            type: "combat",
            enemyId: "pirate_guard",
            winNode: "n_camp_edge",
            loot: ["thunder_blade"],
          },
        ],
      },
    ],
  },
  nk_avoid_a: {
    id: "nk_avoid_a",
    text: "You stay in the treeline. You overhear: 'Warden holds the only launch key.'",
    image: "camp",
    choices: [{ text: "Slip away", nextNode: "n_camp_edge" }],
  },
  n_camp_edge: {
    id: "n_camp_edge",
    text: "The pier stretches into foam. A single figure in a long coat blocks the gangplank.",
    image: "shore",
    choices: [{ text: "Approach the pier", nextNode: "loc_camp_2" }],
  },
  loc_camp_2: {
    id: "loc_camp_2",
    text: "Crates hide contraband weapons. Taking one will make noise — or you could try diplomacy (risky).",
    image: "camp",
    locationChoice: true,
    exploreNode: "nk_explore_b",
    avoidNode: "nk_avoid_b",
  },
  nk_explore_b: {
    id: "nk_explore_b",
    text: "You pry a crate: a void cannon! Alarms — no turning back.",
    image: "camp",
    choices: [
      {
        text: "Grab weapon and run",
        nextNode: "n_camp_intel",
        effects: [{ type: "item", id: "void_cannon" }],
      },
    ],
  },
  nk_avoid_b: {
    id: "nk_avoid_b",
    text: "You avoid the crates. Safer — you filch a small fruit from a supply line.",
    image: "camp",
    choices: [
      {
        text: "Take fruit",
        nextNode: "n_camp_intel",
        effects: [{ type: "item", id: "small_fruit" }],
      },
      { text: "Move on", nextNode: "n_camp_intel" },
    ],
  },
  n_camp_intel: {
    id: "n_camp_intel",
    text: "The ship is real — rigging intact. The Warden paces the deck. One way to the open sea.",
    image: "shore",
    choices: [{ text: "March to the final confrontation", nextNode: "n_boss_arena" }],
  },
  n_crossroads_hub: {
    id: "n_crossroads_hub",
    text: "A weathered signpost: Jungle, Caves, Mountain, Beach, Ruins. You've mapped the island in bruises and stories.",
    image: "jungle",
    choices: [
      { text: "Jungle", nextNode: "loc_jungle_1" },
      { text: "Caves", nextNode: "loc_cave_1" },
      { text: "Mountain", nextNode: "loc_mountain_1" },
      { text: "Beach", nextNode: "loc_beach_1" },
      { text: "Ruins", nextNode: "loc_ruins_1" },
      { text: "Push for the ship", nextNode: "n_ship_path" },
    ],
  },
  n_ship_path: {
    id: "n_ship_path",
    text: "Waves thunder. The pier is close — you smell tar and fear. The Warden waits.",
    image: "shore",
    choices: [{ text: "Face the Warden", nextNode: "n_boss_arena" }],
  },
  n_boss_arena: {
    id: "n_boss_arena",
    text: "The SHIP WARDEN descends the plank. 'No one leaves my island without paying the tide.' Steel clears leather.",
    image: "boss",
    choices: [
      {
        text: "Fight for freedom",
        nextNode: "n_victory_shore",
        effects: [{ type: "combat", enemyId: "boss_warden", winNode: "n_victory_shore" }],
      },
      { text: "Drop your weapon and beg", nextNode: "n_game_over_deserter" },
    ],
  },
  n_victory_shore: {
    id: "n_victory_shore",
    text: "The Warden falls. You cut the moorings. The sail catches wind — mainland lights blur on the horizon. YOU ESCAPED THE ISLAND.",
    image: "shore",
    choices: [],
    ending: "win",
  },
  n_game_over_fall: {
    id: "n_game_over_fall",
    text: "Stone gives way. The last thing you hear is the sea, far below.",
    image: "mountain",
    choices: [],
    ending: "lose",
  },
  n_game_over_poison: {
    id: "n_game_over_poison",
    text: "The darts find flesh. The world narrows to a pinprick of light — then nothing.",
    image: "ruins",
    choices: [],
    ending: "lose",
  },
  n_game_over_deserter: {
    id: "n_game_over_deserter",
    text: "You turned your back when it mattered. The island does not forgive cowards — something hunts you down in the dark.",
    image: "night",
    choices: [],
    ending: "lose",
  },
  n_secret_grove: {
    id: "n_secret_grove",
    text: "A hidden grove shimmers. A legendary fruit glows on a pedestal — a gift from the island itself.",
    image: "jungle",
    choices: [
      {
        text: "Claim it",
        nextNode: "n_crossroads_hub",
        effects: [{ type: "item", id: "legendary_fruit" }, { type: "xp", amount: 40 }],
      },
      { text: "Return to hub", nextNode: "n_crossroads_hub" },
    ],
  },
};

// Count story nodes (dev sanity)
const STORY_NODE_COUNT = Object.keys(STORY_NODES).length;

// =============================================================================
// GAME STATE
// =============================================================================
function defaultGameState() {
  return {
    hp: 100,
    maxHp: 100,
    level: 1,
    xp: 0,
    xpToNext: xpRequiredForLevel(1),
    baseDamage: 4,
    flags: {},
    nodeId: "n_beach_wake",
    inventory: [], // strings: item ids (weapons use weapon id, consumables use item id)
    equippedWeaponId: "stick",
    visitedNodes: [],
    abilityReadyAt: 0,
    introIndex: 0,
    inCombat: false,
    combat: null,
    pendingReplace: null,
    typingSkip: false,
    hasWon: false,
    isDead: false,
    lastLossMessage: "",
  };
}

let gameState = defaultGameState();

function xpRequiredForLevel(level) {
  return Math.floor(
    CONFIG.XP_BASE_NEXT * Math.pow(CONFIG.XP_LEVEL_GROWTH, level - 1)
  );
}

// =============================================================================
// AUDIO (Web Audio API + optional BGM element)
// =============================================================================
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}

function beep(freq, dur, type = "square", vol = 0.08) {
  initAudio();
  if (!audioCtx) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = vol;
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + dur);
}

function sfxClick() {
  beep(880, 0.04, "square", 0.06);
}
function sfxAttack() {
  beep(220, 0.06, "sawtooth", 0.07);
  setTimeout(() => beep(120, 0.08, "square", 0.06), 40);
}
function sfxAbility() {
  beep(660, 0.05, "square", 0.07);
  setTimeout(() => beep(990, 0.12, "sine", 0.09), 60);
}
function sfxLevelUp() {
  [523, 659, 784, 1046].forEach((f, i) => {
    setTimeout(() => beep(f, 0.1, "square", 0.07), i * 90);
  });
}
function sfxHit() {
  beep(150, 0.1, "sawtooth", 0.1);
}

function sfxVictory() {
  beep(440, 0.08, "square", 0.07);
  setTimeout(() => beep(554, 0.12, "square", 0.07), 80);
}

function startBgmIfPossible() {
  const el = document.getElementById("bgm");
  if (!el || !el.src) return;
  el.volume = 0.35;
  el.play().catch(() => {});
}

// =============================================================================
// DOM REFERENCES
// =============================================================================
const dom = {};

function cacheDom() {
  dom.screenStart = document.getElementById("screen-start");
  dom.screenIntro = document.getElementById("screen-intro");
  dom.screenGame = document.getElementById("screen-game");
  dom.screenCombat = document.getElementById("screen-combat");
  dom.screenGameover = document.getElementById("screen-gameover");
  dom.btnStart = document.getElementById("btn-start");
  dom.btnContinue = document.getElementById("btn-continue");
  dom.introText = document.getElementById("intro-text");
  dom.btnIntroNext = document.getElementById("btn-intro-next");
  dom.storyText = document.getElementById("story-text");
  dom.sceneImage = document.getElementById("scene-image");
  dom.sceneWrap = document.getElementById("scene-wrap");
  dom.hudLevel = document.getElementById("hud-level");
  dom.barHpFill = document.getElementById("bar-hp-fill");
  dom.hudHpText = document.getElementById("hud-hp-text");
  dom.barXpFill = document.getElementById("bar-xp-fill");
  dom.hudXpText = document.getElementById("hud-xp-text");
  dom.choicesGeneric = document.getElementById("choices-generic");
  dom.choicesLocation = document.getElementById("choices-location");
  dom.btnExplore = document.getElementById("btn-explore");
  dom.btnAvoid = document.getElementById("btn-avoid");
  dom.inventorySlots = document.getElementById("inventory-slots");
  dom.weaponHud = document.getElementById("weapon-hud");
  dom.weaponName = document.getElementById("weapon-name");
  dom.weaponAbilityHint = document.getElementById("weapon-ability-hint");
  dom.abilityCd = document.getElementById("ability-cd");
  dom.modalReplace = document.getElementById("modal-replace");
  dom.replaceSlots = document.getElementById("replace-slots");
  dom.btnReplaceCancel = document.getElementById("btn-replace-cancel");
  dom.combatLog = document.getElementById("combat-log");
  dom.btnAttack = document.getElementById("btn-attack");
  dom.btnAbility = document.getElementById("btn-ability");
  dom.combatItems = document.getElementById("combat-items");
  dom.enemySprite = document.getElementById("enemy-sprite");
  dom.enemyName = document.getElementById("enemy-name");
  dom.barEnemyFill = document.getElementById("bar-enemy-fill");
  dom.enemyHpText = document.getElementById("enemy-hp-text");
  dom.combatPanel = document.getElementById("combat-panel");
  dom.endTitle = document.getElementById("end-title");
  dom.endText = document.getElementById("end-text");
  dom.btnRestart = document.getElementById("btn-restart");
  dom.btnMap = document.getElementById("btn-map");
  dom.btnMapClose = document.getElementById("btn-map-close");
  dom.panelMap = document.getElementById("panel-map");
  dom.progressList = document.getElementById("progress-list");
  dom.btnSave = document.getElementById("btn-save");
}

// =============================================================================
// HEAL / DAMAGE / LEVEL
// =============================================================================
function maxOverhealCap() {
  return gameState.maxHp + CONFIG.OVERHEAL_ABOVE_MAX;
}

function applyHeal(amount) {
  gameState.hp = Math.min(gameState.hp + amount, maxOverhealCap());
}

function applyDamageToPlayer(n) {
  gameState.hp -= n;
  if (gameState.hp <= 0) {
    gameState.hp = 0;
    gameOver("Your wounds overcome you...");
  }
}

function addXp(amount) {
  gameState.xp += amount;
  while (gameState.xp >= gameState.xpToNext) {
    gameState.xp -= gameState.xpToNext;
    gameState.level += 1;
    gameState.maxHp += CONFIG.LEVEL_HP_BONUS;
    gameState.baseDamage += CONFIG.LEVEL_DMG_BONUS;
    gameState.hp = Math.min(gameState.hp + CONFIG.LEVEL_HP_BONUS, maxOverhealCap());
    gameState.xpToNext = xpRequiredForLevel(gameState.level);
    sfxLevelUp();
    if (gameState.inCombat) {
      combatLogLine(
        `LEVEL UP! Now level ${gameState.level}. Max HP +${CONFIG.LEVEL_HP_BONUS}.`
      );
    }
  }
}

// =============================================================================
// INVENTORY SYSTEM
// =============================================================================
function isWeaponItemId(id) {
  return !!WEAPONS[id];
}

function itemDisplayName(id) {
  if (WEAPONS[id]) return WEAPONS[id].name;
  if (ITEMS[id]) return ITEMS[id].name;
  return id;
}

function inventoryFull() {
  return gameState.inventory.length >= CONFIG.INVENTORY_SLOTS;
}

function addItemToInventory(id) {
  if (inventoryFull()) {
    gameState.pendingReplace = id;
    openReplaceModal();
    return false;
  }
  gameState.inventory.push(id);
  return true;
}

function removeInventoryAt(index) {
  gameState.inventory.splice(index, 1);
}

function equipWeapon(id) {
  if (!WEAPONS[id]) return;
  gameState.equippedWeaponId = id;
  renderInventoryBar();
  updateWeaponHud();
}

function openReplaceModal() {
  dom.modalReplace.classList.remove("hidden");
  dom.replaceSlots.innerHTML = "";
  gameState.inventory.forEach((itemId, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-small";
    b.textContent = `Slot ${idx + 1}: ${itemDisplayName(itemId)}`;
    b.addEventListener("click", () => {
      const incoming = gameState.pendingReplace;
      gameState.inventory[idx] = incoming;
      gameState.pendingReplace = null;
      dom.modalReplace.classList.add("hidden");
      sfxClick();
      if (WEAPONS[incoming]) equipWeapon(incoming);
      renderInventoryBar();
      saveGame();
    });
    dom.replaceSlots.appendChild(b);
  });
}

function cancelReplace() {
  gameState.pendingReplace = null;
  dom.modalReplace.classList.add("hidden");
}

function renderInventoryBar() {
  dom.inventorySlots.innerHTML = "";
  for (let i = 0; i < CONFIG.INVENTORY_SLOTS; i++) {
    const id = gameState.inventory[i];
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "inv-slot" + (id ? "" : " empty");
    if (id && isWeaponItemId(id) && id === gameState.equippedWeaponId) {
      slot.classList.add("equipped");
    }
    slot.textContent = id ? itemDisplayName(id) : "—";
    if (id) {
      slot.addEventListener("click", () => {
        sfxClick();
        if (isWeaponItemId(id)) equipWeapon(id);
        else useConsumableOutsideCombat(id, i);
      });
    }
    dom.inventorySlots.appendChild(slot);
  }
}

function useConsumableOutsideCombat(itemId, index) {
  const def = ITEMS[itemId];
  if (!def || (def.type !== "fruit" && def.type !== "potion")) return;
  applyHeal(def.heal);
  removeInventoryAt(index);
  renderScene();
  renderInventoryBar();
  saveGame();
}

// =============================================================================
// COMBAT SYSTEM
// =============================================================================
let combatEnemyDot = { dmg: 0, turns: 0 };
let combatEnemyBleed = { dmg: 0, turns: 0 };
let combatEnemySlow = false;
let combatEnemyStunned = false;

function combatLogLine(msg) {
  if (!dom.combatLog) return;
  const p = document.createElement("p");
  p.textContent = msg;
  dom.combatLog.appendChild(p);
  dom.combatLog.scrollTop = dom.combatLog.scrollHeight;
}

function clearCombatLog() {
  if (dom.combatLog) dom.combatLog.innerHTML = "";
}

function getEquippedWeapon() {
  return WEAPONS[gameState.equippedWeaponId] || WEAPONS.stick;
}

function startCombat(enemyId, winNode, opts) {
  const def = ENEMIES[enemyId];
  if (!def) return;
  const o = opts || {};
  initAudio();
  gameState.inCombat = true;
  gameState.combat = {
    enemyId,
    enemyHp: def.hp,
    enemyMax: def.hp,
    winNode,
    loot: o.loot || [],
    bonusXp: o.bonusXp || 0,
  };
  combatEnemyDot = { dmg: 0, turns: 0 };
  combatEnemyBleed = { dmg: 0, turns: 0 };
  combatEnemySlow = false;
  combatEnemyStunned = false;
  clearCombatLog();
  dom.screenCombat.classList.remove("hidden");
  dom.screenCombat.classList.add("active");
  dom.enemyName.textContent = def.name;
  updateEnemyBar();
  combatLogLine(`${def.name} appears! (${def.kind})`);
  renderCombatItems();
  updateAbilityButton();
}

function endCombat(won) {
  dom.screenCombat.classList.add("hidden");
  dom.screenCombat.classList.remove("active");
  gameState.inCombat = false;
  const ctx = gameState.combat;
  gameState.combat = null;
  if (won && ctx) {
    const def = ENEMIES[ctx.enemyId];
    if (def) addXp(def.xp);
    if (ctx.bonusXp) addXp(ctx.bonusXp);
    if (ctx.loot && ctx.loot.length) {
      ctx.loot.forEach((id) => giveItemWithRules(id));
    }
    goToNode(ctx.winNode);
  }
  saveGame();
}

function updateEnemyBar() {
  const ctx = gameState.combat;
  if (!ctx) return;
  const pct = (ctx.enemyHp / ctx.enemyMax) * 100;
  dom.barEnemyFill.style.width = `${Math.max(0, pct)}%`;
  dom.enemyHpText.textContent = `${ctx.enemyHp}/${ctx.enemyMax}`;
}

function playerAttackDamage() {
  const w = getEquippedWeapon();
  const roll = Math.floor(Math.random() * 6);
  return gameState.baseDamage + w.damage + roll;
}

function enemyTurnDamage() {
  const ctx = gameState.combat;
  if (!ctx) return 0;
  const def = ENEMIES[ctx.enemyId];
  const [lo, hi] = def.dmg;
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function applyDotBleedToEnemy() {
  const ctx = gameState.combat;
  if (!ctx) return;
  let extra = 0;
  if (combatEnemyDot.turns > 0 && combatEnemyDot.dmg > 0) {
    extra += combatEnemyDot.dmg;
    combatEnemyDot.turns--;
    combatLogLine(`Burn deals ${combatEnemyDot.dmg} damage.`);
  }
  if (combatEnemyBleed.turns > 0 && combatEnemyBleed.dmg > 0) {
    extra += combatEnemyBleed.dmg;
    combatEnemyBleed.turns--;
    combatLogLine(`Bleed deals ${combatEnemyBleed.dmg} damage.`);
  }
  if (extra) {
    ctx.enemyHp -= extra;
    dom.enemySprite.classList.add("hit-flash");
    setTimeout(() => dom.enemySprite.classList.remove("hit-flash"), 260);
    updateEnemyBar();
    if (ctx.enemyHp <= 0) {
      ctx.enemyHp = 0;
      combatLogLine("Enemy defeated!");
      sfxVictory();
      setTimeout(() => endCombat(true), 600);
    }
  }
}

function enemyAttackPhase() {
  const ctx = gameState.combat;
  if (!ctx || ctx.enemyHp <= 0) return;
  applyDotBleedToEnemy();
  if (ctx.enemyHp <= 0) return;

  if (combatEnemyStunned) {
    combatLogLine("Enemy is stunned and skips a turn!");
    combatEnemyStunned = false;
    return;
  }
  let skip = false;
  if (combatEnemySlow && Math.random() < 0.45) {
    skip = true;
    combatLogLine("Enemy is slowed and falters!");
  }
  if (skip) {
    combatEnemySlow = false;
    return;
  }
  combatEnemySlow = false;

  const dmg = enemyTurnDamage();
  combatLogLine(`${ENEMIES[ctx.enemyId].name} hits you for ${dmg}.`);
  sfxHit();
  dom.combatPanel.classList.add("player-hit");
  setTimeout(() => dom.combatPanel.classList.remove("player-hit"), 400);
  applyDamageToPlayer(dmg);
  updateHudBars();
}

function doPlayerAttack() {
  const ctx = gameState.combat;
  if (!ctx || ctx.enemyHp <= 0) return;
  sfxAttack();
  let dmg = playerAttackDamage();
  const w = getEquippedWeapon();
  combatLogLine(`You strike with ${w.name} for ${dmg}.`);
  ctx.enemyHp -= dmg;
  dom.enemySprite.classList.add("shake", "hit-flash");
  setTimeout(() => {
    dom.enemySprite.classList.remove("shake", "hit-flash");
  }, 400);
  updateEnemyBar();
  if (ctx.enemyHp <= 0) {
    ctx.enemyHp = 0;
    combatLogLine("Victory!");
    setTimeout(() => endCombat(true), 500);
    return;
  }
  enemyAttackPhase();
}

function abilityReady() {
  return Date.now() >= gameState.abilityReadyAt;
}

function updateAbilityButton() {
  const w = getEquippedWeapon();
  const ready = abilityReady();
  dom.btnAbility.disabled = !ready;
  if (!ready) {
    const s = Math.ceil((gameState.abilityReadyAt - Date.now()) / 1000);
    dom.btnAbility.textContent = `ABILITY (${s}s)`;
  } else {
    dom.btnAbility.textContent = `ABILITY [Z] ${w.abilityName}`;
  }
}

setInterval(() => {
  if (gameState.inCombat) updateAbilityButton();
  updateWeaponHud();
}, 250);

function playAbilityAnim(className) {
  dom.enemySprite.classList.remove(
    "ability-lightning",
    "ability-fire",
    "ability-void"
  );
  void dom.enemySprite.offsetWidth;
  dom.enemySprite.classList.add(className);
  setTimeout(() => dom.enemySprite.classList.remove(className), 700);
}

function applyWeaponAbility() {
  const ctx = gameState.combat;
  if (!ctx || ctx.enemyHp <= 0 || !abilityReady()) return;
  const w = getEquippedWeapon();
  gameState.abilityReadyAt = Date.now() + w.cooldownMs;
  sfxAbility();

  if (w.abilityKind === "legendary") {
    playAbilityAnim(w.anim || "ability-lightning");
    const dmg = LEGENDARY_ABILITY_DAMAGE;
    combatLogLine(`${w.abilityName}! ${dmg} DAMAGE!`);
    ctx.enemyHp -= dmg;
    updateEnemyBar();
    if (ctx.enemyHp <= 0) {
      ctx.enemyHp = 0;
      combatLogLine("Enemy obliterated!");
      setTimeout(() => endCombat(true), 600);
      return;
    }
    enemyAttackPhase();
    return;
  }

  let total = 0;
  if (w.abilityKind === "quick") {
    total = w.abilityExtra + Math.floor(Math.random() * 4);
  } else if (w.abilityKind === "bonus" || w.abilityKind === "stab") {
    total = w.bonus + Math.floor(Math.random() * 5);
  } else if (w.abilityKind === "multi") {
    const hits = w.hits || 2;
    for (let i = 0; i < hits; i++) {
      total += Math.floor((gameState.baseDamage + w.damage) * (w.hitFrac || 0.5));
    }
  } else if (w.abilityKind === "stun") {
    total = w.bonus + Math.floor(Math.random() * 4);
    if (Math.random() < (w.stunChance || 0.3)) combatEnemyStunned = true;
  } else if (w.abilityKind === "bleed") {
    total = Math.floor(w.damage * 0.6);
    combatEnemyBleed = { dmg: w.bleed || 3, turns: w.bleedTurns || 3 };
  } else if (w.abilityKind === "dot") {
    total = Math.floor(w.damage * 0.5);
    combatEnemyDot = { dmg: w.dot || 3, turns: w.dotTurns || 3 };
  } else if (w.abilityKind === "burn") {
    total = (w.bonus || 10) + Math.floor(Math.random() * 5);
    combatEnemyDot = { dmg: w.burn || 5, turns: w.burnTurns || 3 };
    playAbilityAnim("ability-fire");
  } else if (w.abilityKind === "crit") {
    const roll = Math.random();
    const mult = roll < (w.critChance || 0.5) ? w.critMult || 2 : 1;
    total = Math.floor((gameState.baseDamage + w.damage) * mult);
  } else if (w.abilityKind === "slow") {
    total = (w.bonus || 10) + Math.floor(Math.random() * 6);
    if (Math.random() < (w.slowChance || 0.5)) combatEnemySlow = true;
  } else if (w.abilityKind === "shred") {
    total = (w.bonus || 10) + Math.floor(Math.random() * 6);
  } else {
    total = Math.floor(w.damage * 1.2);
  }

  combatLogLine(`${w.abilityName}! Deals ${total} damage.`);
  ctx.enemyHp -= total;
  if (w.abilityKind === "burn") {
    /* anim already */
  } else if (w.rarity === "Epic" && w.id.includes("shadow")) {
    playAbilityAnim("ability-void");
  } else {
    dom.enemySprite.classList.add("hit-flash");
    setTimeout(() => dom.enemySprite.classList.remove("hit-flash"), 200);
  }
  updateEnemyBar();
  if (ctx.enemyHp <= 0) {
    ctx.enemyHp = 0;
    combatLogLine("Victory!");
    setTimeout(() => endCombat(true), 500);
    return;
  }
  enemyAttackPhase();
}

function renderCombatItems() {
  dom.combatItems.innerHTML = "";
  gameState.inventory.forEach((id, idx) => {
    const def = ITEMS[id];
    if (!def || (def.type !== "fruit" && def.type !== "potion")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = `Use ${def.name}`;
    b.addEventListener("click", () => useCombatConsumable(idx));
    dom.combatItems.appendChild(b);
  });
}

function useCombatConsumable(index) {
  const ctx = gameState.combat;
  if (!ctx) return;
  const id = gameState.inventory[index];
  const def = ITEMS[id];
  if (!def) return;
  applyHeal(def.heal);
  removeInventoryAt(index);
  combatLogLine(`Used ${def.name}. Healed.`);
  renderCombatItems();
  renderInventoryBar();
  updateHudBars();
  enemyAttackPhase();
}

function gameOver(reason) {
  gameState.isDead = true;
  gameState.hasWon = false;
  gameState.lastLossMessage = reason || "The island claims another soul.";
  dom.screenGameover.classList.remove("hidden");
  dom.screenGameover.classList.remove("win");
  dom.endTitle.textContent = "GAME OVER";
  dom.endText.textContent = gameState.lastLossMessage;
  gameState.inCombat = false;
  gameState.combat = null;
  dom.screenCombat.classList.add("hidden");
  dom.screenCombat.classList.remove("active");
  saveGame();
}

function showWinScreen() {
  gameState.hasWon = true;
  gameState.isDead = false;
  dom.screenGameover.classList.remove("hidden");
  dom.screenGameover.classList.add("win");
  dom.endTitle.textContent = "YOU WIN";
  dom.endText.textContent =
    "You reached the shore and escaped the island. Well played, survivor.";
  saveGame();
}

// =============================================================================
// applyEffects & handleChoice
// =============================================================================
function applyEffects(effects, choice) {
  if (!effects || !effects.length) return true;
  for (const e of effects) {
    if (e.type === "damage") {
      applyDamageToPlayer(e.amount);
      if (gameState.hp <= 0) return false;
    } else if (e.type === "heal") {
      applyHeal(e.amount);
    } else if (e.type === "xp") {
      addXp(e.amount);
    } else if (e.type === "flag") {
      gameState.flags[e.name] = true;
    } else if (e.type === "item") {
      giveItemWithRules(e.id);
    } else if (e.type === "combat") {
      const winNode = e.winNode || choice.nextNode;
      startCombat(e.enemyId, winNode, {
        loot: e.loot,
        bonusXp: e.bonusXp,
      });
      return false;
    } else if (e.type === "goto") {
      gameState.nodeId = e.node;
      renderScene();
      return false;
    }
  }
  return true;
}

function giveItemWithRules(id) {
  if (WEAPONS[id]) {
    if (!addItemToInventory(id)) return;
    equipWeapon(id);
  } else {
    addItemToInventory(id);
  }
  renderInventoryBar();
}

function goToNode(nextId) {
  const node = STORY_NODES[nextId];
  if (!node) return;
  gameState.nodeId = nextId;
  if (!gameState.visitedNodes.includes(nextId)) {
    gameState.visitedNodes.push(nextId);
  }
  if (node.ending === "win") {
    showWinScreen();
    return;
  }
  if (node.ending === "lose") {
    gameOver(node.text);
    return;
  }
  renderScene();
  saveGame();
}

function handleChoice(choice) {
  sfxClick();
  if (!choice) return;
  const ok = applyEffects(choice.effects, choice);
  if (!ok) return;
  if (gameState.inCombat) return;
  if (choice.nextNode) goToNode(choice.nextNode);
}

function handleExploreAvoid(explore) {
  sfxClick();
  const node = STORY_NODES[gameState.nodeId];
  if (!node || !node.locationChoice) return;
  const next = explore ? node.exploreNode : node.avoidNode;
  if (next) goToNode(next);
}

// =============================================================================
// renderScene & typing
// =============================================================================
let typingTimer = null;

function resolveImageKey(keyOrUrl) {
  if (!keyOrUrl) return IMAGE_PLACEHOLDERS.default;
  if (keyOrUrl.startsWith("http")) return `url(${keyOrUrl})`;
  return IMAGE_PLACEHOLDERS[keyOrUrl] || IMAGE_PLACEHOLDERS.default;
}

function updateHudBars() {
  const hpCap = maxOverhealCap();
  const hp = gameState.hp;
  const hpPct = Math.min(100, (hp / hpCap) * 100);
  dom.barHpFill.style.width = `${hpPct}%`;
  dom.hudHpText.textContent =
    hp > gameState.maxHp
      ? `${Math.ceil(hp)} (${gameState.maxHp} base)`
      : `${Math.ceil(hp)}/${gameState.maxHp}`;
  dom.hudLevel.textContent = String(gameState.level);
  const xpPct = (gameState.xp / gameState.xpToNext) * 100;
  dom.barXpFill.style.width = `${xpPct}%`;
  dom.hudXpText.textContent = `${gameState.xp}/${gameState.xpToNext}`;
}

function updateWeaponHud() {
  const w = getEquippedWeapon();
  dom.weaponHud.classList.remove("hidden");
  dom.weaponName.textContent = w.name;
  if (gameState.inCombat) {
    dom.weaponAbilityHint.classList.remove("hidden");
    const ready = abilityReady();
    if (!ready) {
      dom.abilityCd.classList.remove("hidden");
      dom.abilityCd.textContent = `${Math.ceil(
        (gameState.abilityReadyAt - Date.now()) / 1000
      )}s`;
    } else {
      dom.abilityCd.classList.add("hidden");
    }
  } else {
    dom.weaponAbilityHint.classList.add("hidden");
    dom.abilityCd.classList.add("hidden");
  }
}

function clearTyping() {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }
  dom.storyText.classList.remove("typing");
}

function runTyping(fullText, onDone) {
  clearTyping();
  dom.storyText.textContent = "";
  if (!fullText) {
    onDone && onDone();
    return;
  }
  let i = 0;
  dom.storyText.classList.add("typing");
  typingTimer = setInterval(() => {
    if (gameState.typingSkip) {
      clearTyping();
      dom.storyText.textContent = fullText;
      onDone && onDone();
      gameState.typingSkip = false;
      return;
    }
    i++;
    dom.storyText.textContent = fullText.slice(0, i);
    if (i >= fullText.length) {
      clearTyping();
      onDone && onDone();
    }
  }, CONFIG.TYPING_MS_PER_CHAR);
}

function renderScene() {
  const node = STORY_NODES[gameState.nodeId];
  if (!node) return;

  dom.sceneWrap.classList.remove("scene-enter");
  dom.sceneWrap.classList.add("scene-exit");
  setTimeout(() => {
    dom.sceneImage.style.background = resolveImageKey(node.image);
    dom.sceneImage.style.backgroundSize = "cover";
    dom.sceneWrap.classList.remove("scene-exit");
    dom.sceneWrap.classList.add("scene-enter");
  }, 200);

  updateHudBars();
  updateWeaponHud();

  dom.choicesGeneric.innerHTML = "";
  dom.choicesGeneric.classList.add("hidden");
  dom.choicesLocation.classList.add("hidden");

  runTyping(node.text, () => {
    if (node.locationChoice) {
      dom.choicesLocation.classList.remove("hidden");
    } else {
      dom.choicesGeneric.classList.remove("hidden");
      (node.choices || []).forEach((ch) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn-choice";
        b.textContent = ch.text;
        b.addEventListener("click", () => handleChoice(ch));
        dom.choicesGeneric.appendChild(b);
      });
    }
  });

  renderInventoryBar();
}

// =============================================================================
// SCREENS: start, intro, restart
// =============================================================================
function showStartScreen() {
  dom.screenStart.classList.add("active");
  dom.screenIntro.classList.remove("active");
  dom.screenGame.classList.remove("active");
  dom.screenGameover.classList.add("hidden");
  const saved = localStorage.getItem(CONFIG.SAVE_KEY);
  dom.btnContinue.classList.toggle("hidden", !saved);
}

function showIntro() {
  gameState.introIndex = 0;
  dom.screenStart.classList.remove("active");
  dom.screenIntro.classList.add("active");
  dom.introText.textContent = CONFIG.INTRO_LINES[0];
}

function advanceIntro() {
  sfxClick();
  gameState.introIndex++;
  if (gameState.introIndex >= CONFIG.INTRO_LINES.length) {
    dom.screenIntro.classList.remove("active");
    dom.screenGame.classList.add("active");
    if (!gameState.inventory.includes("stick")) {
      gameState.inventory.push("stick");
    }
    gameState.equippedWeaponId = "stick";
    gameState.nodeId = "n_beach_wake";
    gameState.visitedNodes = ["n_beach_wake"];
    renderScene();
    startBgmIfPossible();
    saveGame();
    return;
  }
  dom.introText.textContent = CONFIG.INTRO_LINES[gameState.introIndex];
}

function restartGame() {
  localStorage.removeItem(CONFIG.SAVE_KEY);
  gameState = defaultGameState();
  dom.screenGameover.classList.add("hidden");
  dom.screenGameover.classList.remove("win");
  showStartScreen();
}

// =============================================================================
// SAVE / LOAD
// =============================================================================
function saveGame() {
  try {
    const data = JSON.stringify(gameState);
    localStorage.setItem(CONFIG.SAVE_KEY, data);
  } catch (_) {}
}

function loadGame() {
  try {
    const raw = localStorage.getItem(CONFIG.SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    gameState = { ...defaultGameState(), ...parsed };
    gameState.inCombat = false;
    gameState.combat = null;
    gameState.pendingReplace = null;
    return true;
  } catch (_) {
    return false;
  }
}

function continueGame() {
  if (!loadGame()) return;
  sfxClick();
  dom.screenStart.classList.remove("active");
  dom.screenIntro.classList.remove("active");
  dom.screenGame.classList.add("active");
  if (gameState.hasWon) {
    showWinScreen();
    startBgmIfPossible();
    return;
  }
  if (gameState.isDead || gameState.hp <= 0) {
    dom.screenGameover.classList.remove("hidden");
    dom.screenGameover.classList.remove("win");
    dom.endTitle.textContent = "GAME OVER";
    dom.endText.textContent =
      gameState.lastLossMessage ||
      "Your journey ended here. Restart to try again.";
    startBgmIfPossible();
    return;
  }
  renderScene();
  startBgmIfPossible();
}

// =============================================================================
// MAP / PROGRESS PANEL
// =============================================================================
function refreshProgressPanel() {
  dom.progressList.innerHTML = "";
  gameState.visitedNodes.slice(-24).forEach((id) => {
    const li = document.createElement("li");
    li.textContent = id;
    dom.progressList.appendChild(li);
  });
}

// =============================================================================
// PLAN API — named system entry points (implementations above)
// =============================================================================
function combatSystem() {
  return {
    startCombat,
    endCombat,
    doPlayerAttack,
    applyWeaponAbility,
    useCombatConsumable,
    combatLogLine,
  };
}

function inventorySystem() {
  return {
    addItemToInventory,
    renderInventoryBar,
    giveItemWithRules,
    equipWeapon,
    openReplaceModal,
  };
}

function levelSystem() {
  return {
    addXp,
    xpRequiredForLevel,
    updateHudBars,
  };
}

// =============================================================================
// INIT
// =============================================================================
function onKeyDown(e) {
  if (e.code === "KeyZ" && gameState.inCombat) {
    e.preventDefault();
    applyWeaponAbility();
    updateAbilityButton();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  cacheDom();

  if (STORY_NODE_COUNT < 50) {
    console.warn("Story node count:", STORY_NODE_COUNT);
  }

  dom.btnStart.addEventListener("click", () => {
    sfxClick();
    initAudio();
    gameState = defaultGameState();
    showIntro();
    startBgmIfPossible();
  });

  dom.btnContinue.addEventListener("click", continueGame);

  dom.btnIntroNext.addEventListener("click", advanceIntro);

  dom.btnExplore.addEventListener("click", () => handleExploreAvoid(true));
  dom.btnAvoid.addEventListener("click", () => handleExploreAvoid(false));

  dom.storyText.addEventListener("click", () => {
    gameState.typingSkip = true;
  });

  dom.btnAttack.addEventListener("click", () => {
    sfxClick();
    doPlayerAttack();
  });
  dom.btnAbility.addEventListener("click", () => {
    sfxClick();
    applyWeaponAbility();
    updateAbilityButton();
  });

  dom.btnReplaceCancel.addEventListener("click", () => {
    sfxClick();
    cancelReplace();
  });

  dom.btnRestart.addEventListener("click", () => {
    sfxClick();
    restartGame();
  });

  dom.btnMap.addEventListener("click", () => {
    sfxClick();
    refreshProgressPanel();
    dom.panelMap.classList.remove("hidden");
  });
  dom.btnMapClose.addEventListener("click", () => {
    sfxClick();
    dom.panelMap.classList.add("hidden");
  });

  dom.btnSave.addEventListener("click", () => {
    sfxClick();
    saveGame();
    if (gameState.inCombat) combatLogLine("Game saved.");
  });

  document.addEventListener("keydown", onKeyDown);

  showStartScreen();
});
