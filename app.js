/* ============ Azoth Vault browser v2 ============
   Azoth Vault (https://azothvault.com) · © 2026 NoxieProxie. All rights reserved.
   Copying or re-hosting this code, design or the written guides is not allowed without permission. azv-2ue53jgfm6
   Last edited: 2026/12/12 18:39 - perk changes from Admin > Game data > Perks (perkEditsApply) are applied after gear_perks.json loads. Before that, 2026/12/12 17:52 - item changes from Admin > Game data (itemEditsApply) are applied after items.json loads. Before that, 2026/12/11 20:24 - Tools > Map (map.js): menu entry, a wide Map tile on the home page, and the 'map' page in openView. Before that, 2026/12/11 20:08 - home banner rings and the lines under the title come from Admin > Timers (timers.js: timerRingsHTML, timerLines); the two rings written into the code (closeRing, closeRing1, PLAYTEST2_..., SERVER_OPEN_AT) are gone. Before that, 2026/12/11 17:35 - Load my vault folder skips folders that hold a .private file (kept off the site). Before that, 2026/12/11 16:30 - HEADER: seasonTag / seasonTagText (the event badge next to the name) and backButton (off: the browser's Back does the same). Before that, 2026/12/11 16:19 - HEADER settings (logo, title on/off, background picture and strength, subtitle = current season) and applyHeader; sizes are the --hdr-... values in style2.css. Before that, 2026/12/11 16:11 - fewer top tabs: Raids & Bosses (two folders), Crafting & Housing (Crafting + References/Housing + recipe, tradeskill and trophy tools), Gear Grind under References > Basics, Saved Loadouts (your loadouts + favourites), a Current season tab for the newest Season folder (curSeason) and a matching home tile; Tools keeps the 4 game-wide tools; Ideas & problems only under Data (NAV_RULES, navPageTabs). Before that, 2026/12/04 16:10 - Playtest ring: after the start it counts down to PLAYTEST2_END_AT ("Until Playtest Ends"), then shows "Over"; the line under the home title says when it ends. Before that, 2026/12/03 18:45 - countdown rings drawn on a 72 x 72 canvas so the circle is centred (it sat 1.5 px off and could touch the edge). Before that, 2026/12/03 18:41 - page titles written with their sort number ("# 1 Raids") show without it; search previews trim half-cut [[links]]. Before that, 2026/12/03 18:40 - page names show without their sort number ("1 Builds" -> "Builds") in note links, search results and Carry on reading (the menu, breadcrumbs and favourites already did). Before that, 2026/12/03 18:30 - announcements links are server invites (discord.gg), so people not in the servers can join. Before that, 2026/12/03 18:13 - announcements heading reads "From Project Azoth and NW Buddies", each a link to that server's announcements channel (ANNC_LINKS). Before that, 2026/12/03 18:10 - announcements: a "Project Azoth Discord" link next to the heading (ANNC_LINK). Before that, 2026/12/03 17:40 - announcements: newest post is a wide feature card, longer posts show more lines, tidier spacing, card top strip no longer picks up the site header styling. Before that, 2026/12/03 16:30 - home page: Announcements box with the latest posts from the Discord channel picked on Admin > Discord bot (loadAnnouncements, anncHTML; text escaped, only safe Discord formatting turned back on). Before that, 2026/12/03 14:17 - picture lookup ignores capital letters as a last try ("Path of" / "Path Of"). Before that, 2026/12/03 14:17 - a skill-charm variant without its own picture ("Leeching Path of Destiny") uses its ability's picture. Before that, 2026/12/03 14:15 - note tables: a name with a note in brackets ("Shirking Heals II (PvP)") gets its picture, and a name used twice in a row (perk and charm) gets it both times. Before that, 2026/12/03 14:14 - perk pictures: names with an apostrophe find their picture in notes (&#39; decoded), renamed Season 10 perks (Flame Harnessing II ...) use the game name's picture, Empowering / Fortifying Toast use the Toast picture. Before that, 2026/12/03 14:09 - tier II gems ("Opportunist II", "Physical Ward II" ...) show their picture: icoFor looks gems up by their full name before dropping "II". Before that, 2026/12/03 13:55 - gems: gemInfo / gemTip / gemLine / gemAugment (stone, cut, runeglass, effect and what it does for any gem name); every gem, runeglass included, gets its picture and hover text in notes; icoFor finds gem pictures by their short name. Before that, 2026/12/03 13:40 - Build browser step 2: rows show the main weapon and, if there is one, the secondary weapon (main first, in the order the note lists them); the preview labels each weapon's abilities Main / Secondary with its picture. Before that, 2026/12/03 12:59 - Build browser step 2: a filter bar (role chips, Mode / Weapon / Raid drop-downs), a list of builds and a preview of the picked one on the right (buildInfo, buildPreview); "Load in builder" and "See the gear" buttons. Before that, 2026/12/03 12:51 - Build browser in two steps: step 1 (viewBuildPick) has a search box, role tiles and activity tiles with build counts; picking one opens the list (step 2) with that filter on. buildMatches() is the shared filter test. Before that, 2026/12/02 21:56 - notes with Windows line endings (CRLF) are read properly (their tags were lost, hiding 16 builds); Mutations M3 mode. Before that, 2026/12/02 12:18 - menu: sub-folders get their own small heading (Builds > Raid > Isle of Night / Hive of Gorgons / Sandworm), guide first, then tanks, healers and damage. Before that, 2026/12/02 11:53 - Raids mode (builder and Build browser) and a Raid filter row (Isle of Night, Hive of Gorgons, Sandworm); raid build guides kept out of the build cards. Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 2026/11/30 17:00 - closeGModal: closing the slot popup no longer runs an item change twice. Before that, 29 Nov 2026 - Seasonal home banner (detailed scenes, own pictures, countdown ring, welcome fade), boss strips, build card role colours and weapon pictures; loads perk_pools.json; tidied and commented.
   ================================================== */

/* ---------------- DATA KEYS (the game data uses one-letter keys to keep files small) ----------------
   Items (ITEMS / items.json):
     n name     i id        s slot      w weight      t weapon type   r kind       g gear score
     p perks    e set       d description             x icon          src sources  k sockets
     kp charms already in the sockets    fx fixed perks    inf infix      gi gem takes an any-type socket
     gp gem already in place             ng no gem slot    pre pre-Nighthaven item
     rp number of rolled perks           pl / pc pool indexes into perk_pools.json
   Perks (PERKS):  n name  t type (Gem / OffensiveCharm / DefensiveCharm / SkillCharm / Generated)
                   s slots  w weapons  d description  f effects
   Local names in this file are full words; only these data keys stay short.
   -------------------------------------------------------------------------------------------------------- */

/* =====================================================================================================
   app2.js - the core of Azoth Vault. Everything else (calc.js, gear.js, ...) is pasted into this file just
   before the "boot" marker by build-site.py, so they all share these helpers and globals.
   What lives here:
     - icons:      icoFor / itemIco / noteIcon / deco  (put little pictures next to perk, item and gem names)
     - markdown:   esc / inline / splitRow / md        (turn your Obsidian notes into web pages)
     - the vault:  reindex / navTabs / topnav         (build the menu and page index from vault.json)
     - pages:      viewBuilds / viewBosses / search / homeHero
     - routing:    openNote / openView / routeHash    (what shows when the address after # changes)
     - boot:       loads every .json file, then shows the first page
   Globals you'll see everywhere: META (every page by path), NAMES (page name -> path), G (the loadout
   being edited, see gear.js), LS (localStorage helper), CFG (site-config.json: worker address etc.).
   ===================================================================================================== */

const BUILD_AT = '2026-12-12 19:46';
let DATA = {},
  META = {},
  NAMES = {},
  SRC = 'snapshot',
  SRC_AT = BUILD_AT;
let current = null,
  hist = [],
  recent = [];

/* ---------- storage ---------- */
const LS = {
  get(key, d) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? d : JSON.parse(value);
    } catch (error) {
      return d;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  },
  del(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {}
  }
};
let pins = LS.get('nw_pins', []);
recent = LS.get('nw_recent', []);

/* ---------- icons ---------- */
let ICO = null;
const WALIAS = [
  [/^(s&amp;s|s&s|sword (&amp;|&|and) shield|sword|shield)\b/i, 'Sword and Shield'],
  [/^(hammer|war hammer)\b/i, 'War Hammer'],
  [/^(gs|greatsword)\b/i, 'Greatsword'],
  [/^great axe\b/i, 'Great Axe'],
  [/^hatchet\b/i, 'Hatchet'],
  [/^spear\b/i, 'Spear'],
  [/^bow\b/i, 'Bow'],
  [/^rapier\b/i, 'Rapier'],
  [/^musket\b/i, 'Musket'],
  [/^blunderbuss\b/i, 'Blunderbuss'],
  [/^fire staff\b/i, 'Fire Staff'],
  [/^ice gauntlet\b/i, 'Ice Gauntlet'],
  [/^void gauntlet\b/i, 'Void Gauntlet'],
  [/^life staff\b/i, 'Life Staff'],
  [/^flail\b/i, 'Flail']
];
// Weapon name aliases (e.g. "SnS" -> Sword and Shield).
function walias(weaponText) {
  weaponText = stripTags(weaponText || '')
    .replace(/\*/g, '')
    .trim();
  for (const [pattern, w] of WALIAS) if (pattern.test(weaponText)) return w;
  return '';
}
// icons ship as one WebP sprite sheet; cut it into small images once at load
async function sliceSprite(url, meta) {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob);
  const T = meta.tile,
    C = meta.cols,
    element = document.createElement('canvas');
  element.width = T;
  element.height = T;
  const ctx = element.getContext('2d'),
    out = {};
  for (const key in meta.idx) {
    const index = meta.idx[key];
    ctx.clearRect(0, 0, T, T);
    ctx.drawImage(bmp, (index % C) * T, Math.floor(index / C) * T, T, T, 0, 0, T, T);
    out[key] = element.toDataURL('image/webp');
  }
  return out;
}
// Picture for a perk, gem or charm name ("" if none).
function icoFor(n, w) {
  if (!ICO || !n) return '';
  // the name as written ("Opportunist II"). Names from notes arrive HTML-escaped, so turn &#39; back into ' too:
  // otherwise every perk with an apostrophe (Shooter's Stance, Light's Embrace, Defender's Resolve ...) found no picture
  const full = stripTags(n)
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
  n = full.replace(/\s+II$/, ''); // perks are filed without their "II" ("Vicious II" -> "Vicious")
  if (!ICO.short) {
    // gem pictures are filed under the game's long names ("Opportunist IV   Opportunistic", "Physical Ward IV   Reinforced");
    // builds, notes and the builder write the short name ("Opportunist IV"), so file each picture under that too
    ICO.short = {};
    for (const long in ICO.perk) if (long.includes('   ')) ICO.short[long.split('   ')[0]] = ICO.perk[long];
    // and every picture by its name in small letters, for names written with different capitals
    // ("Leeching Path of Destiny" in notes, "Leeching Path Of Destiny" in the game data)
    ICO.lc = {};
    for (const name in ICO.perk) ICO.lc[name.split('   ')[0].toLowerCase()] = ICO.perk[name];
  }
  // gems keep their tier, so look them up by the full name first: dropping the "II" turned "Opportunist II" into
  // "Opportunist", which matches no gem picture (all 27 tier II gems showed an empty box)
  let key = (w && ICO.ab[w + '|' + n]) || ICO.short[full] || ICO.perk[n] || ICO.perk[n + ' II'] || ICO.short[n] || ICO.ab[n];
  // perks the site shows under their Season 10 patch-note name ("Flame Harnessing II") keep their picture under the
  // game's name ("Fire Harnessing II"): S10NAMES in gear.js lists them (game name -> patch-note name)
  if (!key && typeof S10NAMES !== 'undefined') {
    const gameName = Object.keys(S10NAMES).find(old => S10NAMES[old] === full || S10NAMES[old] === n + ' II');
    if (gameName) key = ICO.perk[gameName] || ICO.perk[gameName.replace(/\s+II$/, '')];
  }
  if (!key) key = ICO.lc[full.toLowerCase()] || ICO.lc[n.toLowerCase()];
  // the Toast perks the game has no picture for (Empowering Toast, Fortifying Toast) use the Toast family's picture
  if (!key && / Toast$/.test(n)) key = ICO.perk['Refreshing Toast'] || ICO.perk['Healthy Toast'];
  // a skill-charm variant the game has no picture for ("Leeching Path of Destiny") uses its ability's picture
  // ("Path of Destiny"). Only when the ability name is two words or more, so "Holy Shield" doesn't become "Shield"
  if (!key) {
    const ability = n.split(' ').slice(1).join(' ');
    if (ability.includes(' ')) {
      const abKey = Object.keys(ICO.ab).find(innerKey => innerKey === ability || innerKey.endsWith('|' + ability));
      key = ICO.perk[ability] || (abKey && ICO.ab[abKey]);
    }
  }
  return key && ICO.img[key] ? ICO.img[key] : '';
}
// An <img> tag for a small picture.
// A gem's picture says which stone it is and what it does when you point at it (gemTip); anything else just its name.
const IMG = (src, n) => {
  const tip = typeof gemTip === 'function' ? gemTip(n) : '';
  return `<img class="ico${tip ? ' gci' : ''}" src="${src}" alt="" title="${esc(tip || n)}">`;
};
/* item pictures for names in notes: gear from the item list, everything else (potions, food, coatings...) from the recipe data */
let NOTEICO = null;
// Picture for a page in the menu.
function noteIcon(n, size = 22) {
  if (!NOTEICO) return '';
  const x = NOTEICO.map[n.toLowerCase()];
  if (x == null) return '';
  const T = NOTEICO.tile,
    C = NOTEICO.cols,
    sheet = Math.floor(x / NOTEICO.per),
    innerIndex = x % NOTEICO.per,
    sc = size / T;
  return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(${NOTEICO.urls[sheet]});background-size:${C * T * sc}px auto;background-position:-${(innerIndex % C) * T * sc}px -${Math.floor(innerIndex / C) * T * sc}px" title="${esc(n)}"></span>`;
}
// Picture for an item name written in a note.
function itemIco(n) {
  n = stripTags(n).replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
  if (n.length < 3 || n.length > 60) return '';
  const iconUrl = noteIcon(n);
  if (iconUrl) return iconUrl;
  if (typeof ITEMDB !== 'undefined' && ITEMDB) {
    if (!ITEMDB.byLc) {
      ITEMDB.byLc = {};
      ITEMDB.items.forEach(innerItem => {
        const key = innerItem.n.toLowerCase();
        if (!ITEMDB.byLc[key]) ITEMDB.byLc[key] = innerItem;
      });
    }
    const item = ITEMDB.byLc[n.toLowerCase()];
    if (item && item.x >= 0) return itemIcon(item, 22);
  }
  if (typeof CR !== 'undefined' && CR && CRSHEETS.length) {
    if (!CR.byName) {
      CR.byName = {};
      for (const [key, value] of Object.entries(CR.items))
        if (value[2] >= 0) {
          const innerKey = value[0].toLowerCase();
          if (!CR.byName[innerKey]) CR.byName[innerKey] = key;
        }
    }
    const id = CR.byName[n.toLowerCase()];
    if (id) return crIcon(id, 22);
  }
  return '';
}
/* ---------- gems: which stone a gem is, its effect and what it does ----------
   A gem name is an effect plus a tier ("Opportunist IV" = the Emerald's Opportunist effect, tier IV) or, for runeglass,
   a runeglass word plus an effect ("Ignited Opportunist" = an Emerald with Igniting runeglass). The stone and its cut
   come from noteicons.json's gem list (gc), the "what it does" text from gear_perks.json (PERKS). */
// runeglass word in a gem name -> the runeglass's own name (as on the Gems page)
const GEM_RUNE = { Abyssal: 'Abyss', Arboreal: 'Nature', Electrified: 'Electrifying', Empowered: 'Empowering', Energized: 'Energizing', Frozen: 'Freezing', Ignited: 'Igniting', Leeching: 'Leeching', Punishing: 'Punishing', Sighted: 'Sight', Siphoning: 'Siphoning' };
// a few effects are written shorter in runeglass names than in the plain gem's name
const GEM_ALIAS = { calm: 'calming', taunt: 'taunting' };
const GEMCACHE = {};
// Everything known about a gem name: { name, stone ("Emerald"), cut ("Cut Pristine Emerald"), rune ("Igniting" or ''),
// effect ("Opportunist"), tier, desc (what it does), pic (picture index in noteicons) }, or null if it isn't a gem.
function gemInfo(raw) {
  if (!raw) return null;
  const name = stripTags(String(raw)).replace(/&amp;/g, '&').split('   ')[0].trim();
  if (name in GEMCACHE) return GEMCACHE[name];
  const gc = (NOTEICO && NOTEICO.gc) || {};
  // a plain gem in the list, at this tier (or tier IV when the name has none)
  const plain = (effect, tier) => {
    const key = (GEM_ALIAS[effect.toLowerCase()] || effect.toLowerCase()) + ' ' + (tier || 'iv').toLowerCase();
    const entry = gc[key] || gc[effect.toLowerCase()];
    return entry && entry[2] === 'gem' ? entry : null;
  };
  const tierMatch = name.match(/^(.*?)\s+(I|II|III|IV|V)$/);
  let effect = tierMatch ? tierMatch[1] : name,
    tier = tierMatch ? tierMatch[2] : '',
    rune = '',
    entry = plain(effect, tier);
  if (!entry) {
    // runeglass: "<runeglass word> <effect>"
    const first = name.split(' ')[0],
      rest = name.slice(first.length + 1);
    if (GEM_RUNE[first] && rest && plain(rest, '')) {
      rune = GEM_RUNE[first];
      effect = rest;
      entry = plain(rest, '');
    }
  }
  const perk = (PERKS || []).find(perk => perk.t === 'Gem' && perk.n.split('   ')[0] === name);
  if (!entry && !perk) return (GEMCACHE[name] = null);
  // the list's hover text is "Opportunist IV gem: Cut Pristine Emerald\n<what it does>"
  const head = entry ? entry[1].split('\n')[0] : '';
  const cut = head.includes('gem: ') ? head.split('gem: ')[1].trim() : '';
  return (GEMCACHE[name] = {
    name,
    stone: cut.replace(/^Cut\s+(Flawed\s+|Brilliant\s+|Pristine\s+)?/i, ''),
    cut,
    rune,
    effect,
    tier,
    desc: (perk && perk.d) || (entry ? entry[1].split('\n').slice(1).join(' ') : ''),
    pic: entry ? entry[0] : null
  });
}
// Hover text for a gem: "Ignited Opportunist gem: Cut Pristine Emerald with Igniting runeglass" + what it does.
function gemTip(raw) {
  const gem = gemInfo(raw);
  if (!gem) return '';
  return `${gem.name} gem: ${gem.cut || gem.stone || 'gem'}${gem.rune ? ' with ' + gem.rune + ' runeglass' : ''}${gem.desc ? '\n' + gem.desc : ''}`;
}
// One line about a gem for the loadout builder: stone, effect and what it does.
function gemLine(raw) {
  const gem = gemInfo(raw);
  if (!gem) return '';
  const pic = gem.pic != null && NOTEICO ? gcIcon(gem.name.toLowerCase()) || '' : '';
  return `<div class="geminfo">${pic}<div><b>${esc(gem.stone || 'Gem')}${gem.rune ? ` + ${esc(gem.rune)} runeglass` : ''}</b> <span class="gemeff">${esc(gem.effect)}${gem.tier ? ' ' + esc(gem.tier) : ''}</span>${gem.desc ? `<p>${esc(gem.desc)}</p>` : ''}</div></div>`;
}
// Add every gem in gear_perks.json (runeglass and all tiers) to the note pictures list, so any gem written in a note
// gets its stone's picture and hover text, not only the plain gems that list was built with.
function gemAugment() {
  if (!NOTEICO || !NOTEICO.gc || !PERKS) return;
  PERKS.forEach(perk => {
    if (perk.t !== 'Gem') return;
    const name = perk.n.split('   ')[0],
      key = name.toLowerCase();
    if (NOTEICO.gc[key] || !/^[A-Za-z' ]+$/.test(name)) return;
    const gem = gemInfo(name);
    if (gem && gem.pic != null) NOTEICO.gc[key] = [gem.pic, gemTip(name), 'gem'];
  });
  // ward gems written without a tier ("Physical Ward on most pieces") point at tier IV. Only the two-word wards:
  // one-word effects (Frozen, Empowered, Rally ...) are also everyday words and status effects, so they're left alone
  Object.keys(NOTEICO.gc).forEach(key => {
    const ward = key.match(/^([a-z]+ ward) iv$/);
    if (ward && !NOTEICO.gc[ward[1]]) NOTEICO.gc[ward[1]] = NOTEICO.gc[key];
  });
  GCRX = null; // rebuild the find-gems-in-text pattern with the new names
}
/* gem perks ("Cruel IV") and charms ("Gravity Well" skill charm, "Slash Harnessing") get their gem/charm picture, with hover text saying which gem or charm it is */
let GCRX = null;
// Picture for a gem or charm (with hover text).
function gcIcon(key) {
  const g = NOTEICO.gc[key];
  if (!g) return '';
  const T = NOTEICO.tile,
    C = NOTEICO.cols,
    sheet = Math.floor(g[0] / NOTEICO.per),
    innerIndex = g[0] % NOTEICO.per,
    size = 22,
    sc = size / T;
  return `<span class="iic gci" style="width:${size}px;height:${size}px;background-image:url(${NOTEICO.urls[sheet]});background-size:${C * T * sc}px auto;background-position:-${(innerIndex % C) * T * sc}px -${Math.floor(innerIndex / C) * T * sc}px" title="${esc(g[1])}" aria-label="${esc(g[1].split('\n')[0])}"></span>`;
}
// Picture for a trade skill material name.
function tsNameIcon(key) {
  const g = TSD.names[key];
  if (!g) return '';
  const T = TSD.tile,
    C = TSD.cols,
    size = 22,
    sc = size / T;
  return `<span class="iic gci" style="width:${size}px;height:${size}px;background-image:url(${TSD.sheet});background-size:${C * T * sc}px auto;background-position:-${(g[0] % C) * T * sc}px -${Math.floor(g[0] / C) * T * sc}px" title="${esc(g[1])}" aria-label="${esc(g[1].split(':')[0])}"></span>`;
}
// Add gem / charm pictures to a page's HTML.
function gcDeco(html) {
  if (!NOTEICO || !NOTEICO.gc) return html; // (gem/charm data and the tradeskill names both arrive at start-up)
  if (!GCRX) {
    const q = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keys = Object.keys(NOTEICO.gc).sort((first, second) => second.length - first.length);
    GCRX = {
      gem: new RegExp(
        '\\b(' +
          keys
            .filter(key => NOTEICO.gc[key][2] === 'gem')
            .map(q)
            .join('|') +
          ')\\b',
        'gi'
      ),
      charm: new RegExp(
        '\\b(' +
          keys
            .filter(key => NOTEICO.gc[key][2] === 'charm')
            .map(q)
            .join('|') +
          ')\\b',
        'gi'
      )
    };
  }
  if (typeof TSD !== 'undefined' && TSD && TSD.names && !GCRX.ts) {
    const q = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    GCRX.ts = new RegExp(
      '\\b(' +
        Object.keys(TSD.names)
          .sort((first, second) => second.length - first.length)
          .map(q)
          .join('|') +
        ')\\b',
      'gi'
    );
  }
  const charm = /charm/i.test(stripTags(html));
  const parts = html.split(/(<[^>]+>)/);
  let inTag = 0,
    prevIco = false;
  return parts
    .map(part => {
      if (part.startsWith('<')) {
        prevIco = /class="(ico|iic)/.test(part) || (prevIco && /^<\/span>$/.test(part));
        return part;
      }
      if (!part) return part;
      let out = part.replace(GCRX.gem, (m, _, off) => (off === 0 && prevIco ? m : gcIcon(m.toLowerCase()) + m));
      if (charm) {
        out = out.replace(/\b(\w+)(?= or \w+ Harnessing\b)/g, m =>
          NOTEICO.gc[(m + ' harnessing').toLowerCase()] ? gcIcon((m + ' harnessing').toLowerCase()) + m : m
        );
        out = out
          .split(/(<[^>]+>)/)
          .map(innerPart =>
            innerPart.startsWith('<')
              ? innerPart
              : innerPart.replace(GCRX.charm, (m, _, off) => (off === 0 && prevIco ? m : gcIcon(m.toLowerCase()) + m))
          )
          .join('');
      }
      if (GCRX.ts) {
        const seen = new Set();
        out = out
          .split(/(<[^>]+>)/)
          .map(innerPart =>
            innerPart.startsWith('<')
              ? innerPart
              : innerPart.replace(GCRX.ts, (m, _, off) => {
                  const key = m.toLowerCase();
                  if (seen.has(key) || (off === 0 && prevIco)) return m;
                  seen.add(key);
                  return tsNameIcon(key) + m;
                })
          )
          .join('');
      }
      prevIco = false;
      return out;
    })
    .join('');
}
/* table columns that label or describe a row never get icons: the icon belongs next to the thing itself */
const NOICO_HEAD =
  /^(slots?|weapons?( type)?|weapon \d|type|types|role|roles|mode|modes|made for|tier|tiers|points|tree|trees|level|lvl|rank|weight|armou?r( weight)?|attributes?|stats?|when|where|location|sources?|drops? from|dropped by|boss|bosses|expedition|phase|time|cost|price|fee|gs|gear score|difficulty|what it does|what it gives|effects?|why|notes?|details?|description|how|how to get it|tip|tips|use|used for|best for|good for|values?|amount|qty|quantity|count|#|bonus|bonuses|requirement|requirements|cooldown|duration|percent|%)$/i;
/* a cell that is only a weapon type, a gear slot or an armour weight is a label, not an item */
const TYPE_WORDS = new Set([
  'sword and shield',
  'sword & shield',
  's&s',
  'sword',
  'longsword',
  'shield',
  'round shield',
  'kite shield',
  'tower shield',
  'rapier',
  'hatchet',
  'spear',
  'great axe',
  'greataxe',
  'war hammer',
  'warhammer',
  'hammer',
  'greatsword',
  'flail',
  'bow',
  'flatbow',
  'musket',
  'blunderbuss',
  'fire staff',
  'life staff',
  'ice gauntlet',
  'void gauntlet',
  'weapon',
  'weapons',
  'weapon 1',
  'weapon 2',
  'main hand',
  'off hand',
  'helmet',
  'helm',
  'head',
  'chest',
  'gloves',
  'hands',
  'pants',
  'legs',
  'boots',
  'feet',
  'amulet',
  'ring',
  'earring',
  'jewellery',
  'jewelry',
  'trinkets',
  'heartrune',
  'heart rune',
  'light',
  'medium',
  'heavy',
  'armour',
  'armor',
  'tool',
  'tools',
  'bag',
  'bags',
  'charm',
  'charms',
  'gem',
  'gems'
]);
// Is this word a weapon or armour type (so it shouldn't get a picture)?
const isTypeWord = h =>
  TYPE_WORDS.has(
    stripTags(h)
      .replace(/&amp;/g, '&')
      .replace(/\s*\(.*\)\s*$/, '')
      .trim()
      .toLowerCase()
  );
// Add pictures next to perk, item and gem names in a page's HTML.
function deco(html, w) {
  if (!ICO) return html;
  let done = false;
  html = html.replace(/<strong>([^<]{3,60})<\/strong>/g, (m, n) => {
    const innerIconUrl = icoFor(n, w);
    if (innerIconUrl) {
      done = true;
      return IMG(innerIconUrl, n) + m;
    }
    const innerInnerIndex = itemIco(n);
    if (innerInnerIndex) {
      done = true;
      return innerInnerIndex + m;
    }
    return m;
  });
  if (done || /<[^>]+>/.test(html)) return html;
  const text = html.trim();
  if (!text) return html;
  // "Shirking Heals II (PvP)", "Freedom (heavy)": a note in brackets after the name still gets the name's picture
  const bare = text.replace(/\s*\(.*\)\s*$/, '');
  const iconUrl = icoFor(text, w) || (bare !== text && icoFor(bare, w));
  if (iconUrl) return IMG(iconUrl, bare) + html;
  const innerIndex = itemIco(text);
  if (innerIndex) return innerIndex + html;
  if (text.includes(', '))
    return text
      .split(', ')
      .map(part => {
        const innerIconUrl = icoFor(part.replace(/\s*\(.*\)$/, ''), w);
        return innerIconUrl ? IMG(innerIconUrl, part) + part : part;
      })
      .join(', ');
  return html;
}

/* ---------- markdown ---------- */
const esc = text =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
// remove HTML tags completely (repeats until nothing is left, then drops any stray < or >)
const unesc = text =>
  String(text)
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
// Remove HTML tags from a text.
function stripTags(text) {
  text = String(text == null ? '' : text);
  let previous;
  do {
    previous = text;
    text = text.replace(/<[^<>]*>/g, '');
  } while (text !== previous);
  return text.replace(/[<>]/g, '');
}
// Remove HTML comments from a text.
function stripComments(text) {
  text = String(text == null ? '' : text);
  let previous;
  do {
    previous = text;
    text = text.replace(/<!--[\s\S]*?-->/g, '');
  } while (text !== previous);
  return text.replace(/<!--|-->/g, '');
}
// Turn a name into a safe id (lower case, dashes).
const slug = text =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
// Markdown for one line: bold, italics, links, [[wiki links]], code.
function inline(text) {
  text = esc(text);
  text = text.replace(/`([^`]+)`/g, (m, a) => `<code>${a}</code>`);
  text = text.replace(/\[\[([^\]]+?)\]\]/g, (m, inner) => {
    let [tgt, alias] = inner.split(/\\?\|/);
    tgt = unesc((tgt || '').trim());
    // a link with no text of its own shows the page name without the number that sorts it first in Obsidian
    // ("[[1 Builds]]" -> "Builds"); the page itself keeps its real name
    alias = (alias || esc(tgt.startsWith('#') ? tgt.slice(1) : label(tgt))).trim();
    if (tgt.startsWith('#')) return `<a class="wl" href="#" data-anchor="${esc(tgt.slice(1))}">${alias}</a>`;
    const base = tgt.split('#')[0].trim();
    if (NAMES[base]) return `<a class="wl" href="#" data-note="${esc(base)}">${alias}</a>`;
    return `<span class="wl dead" title="no page called ${esc(base)}">${alias}</span>`;
  });
  text = text.replace(
    /\[([^\]]+)\]\((https?:[^)]+)\)/g,
    (m, a, b) => `<a href="${esc(unesc(b))}" target="_blank" rel="noopener">${a} &#8599;</a>`
  );
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return text.replace(/\\\|/g, '|');
}
// Split a markdown table row into cells (ignoring | inside links and code).
function splitRow(line) {
  const out = [];
  let cur = '';
  for (let index = 0; index < line.length; index++) {
    const c = line[index];
    if (c === '\\' && line[index + 1] === '|') {
      cur += '\\|';
      index++;
      continue;
    }
    if (c === '|') {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  out.push(cur);
  if (out.length && !out[0].trim()) out.shift();
  if (out.length && !out[out.length - 1].trim()) out.pop();
  return out.map(entry => entry.trim());
}
const CALLOUT = {
  note: ['&#8505;', 'note'],
  tip: ['&#128161;', 'tip'],
  warning: ['&#9888;', 'warn'],
  info: ['&#128203;', 'info'],
  important: ['&#10071;', 'warn'],
  danger: ['&#128721;', 'warn']
};
// Turn a whole Obsidian note (markdown) into HTML: headings, tables, lists, callouts.
function md(src) {
  const parts = src.split('\n');
  const out = [];
  let index = 0,
    para = [],
    ctxW = '';
  const flush = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`);
      para = [];
    }
  };
  while (index < parts.length) {
    const line = parts[index];
    if (!line.trim()) {
      flush();
      index++;
      continue;
    }
    const emb = line.trim().match(/^!\[\[(.+?)\]\]$/);
    if (emb) {
      flush();
      out.push(typeof embedHTML === 'function' ? embedHTML(emb[1]) : '');
      index++;
      continue;
    }
    if (/^\s*\|/.test(line) && index + 1 < parts.length && /^\s*\|[\s:|-]+\|?\s*$/.test(parts[index + 1])) {
      flush();
      const head = splitRow(line);
      index += 2;
      const rows = [];
      while (index < parts.length && /^\s*\|/.test(parts[index])) {
        rows.push(splitRow(parts[index]));
        index++;
      }
      const wIdx = head.findIndex(entry => /^weapon$/i.test(entry.replace(/\*/g, '').trim()));
      // icons only where a column names things (items, perks, abilities, gems...): never in label or description columns
      const noIco = head.map(entry => NOICO_HEAD.test(stripTags(inline(entry)).replace(/\*/g, '').trim()));
      out.push(
        `<div class="tw"><table><thead><tr>${head.map(entry => `<th>${inline(entry)}</th>`).join('')}</tr></thead><tbody>` +
          rows
            .map(row => {
              const w = (wIdx >= 0 && walias(row[wIdx])) || ctxW;
              const seen = new Set(); // the same name twice in a row gets one icon
              return `<tr>${row
                .map((entry, innerIndex) => {
                  const h = inline(entry),
                    key = stripTags(h).trim().toLowerCase();
                  // every name cell gets its picture, even when the same name is in the row twice (a perk that is also
                  // the charm, the same perk under Tanks and Healers); only a cell repeating the cell just before it doesn't
                  const prevKey = innerIndex ? stripTags(inline(row[innerIndex - 1])).trim().toLowerCase() : '';
                  if (innerIndex === wIdx || noIco[innerIndex] || isTypeWord(h) || (seen.has(key) && key === prevKey)) return `<td>${h}</td>`;
                  const d = gcDeco(deco(h, w));
                  if (d !== h) seen.add(key);
                  return `<td>${d}</td>`;
                })
                .join('')}</tr>`;
            })
            .join('') +
          `</tbody></table></div>`
      );
      continue;
    }
    const match = line.match(/^>\s*\[!(\w+)\]\s*(.*)$/i);
    if (match) {
      flush();
      const [icon, cls] = CALLOUT[match[1].toLowerCase()] || ['&#8505;', 'note'];
      const txt = [match[2]];
      index++;
      while (index < parts.length && /^>/.test(parts[index])) {
        txt.push(parts[index].replace(/^>\s?/, ''));
        index++;
      }
      const lines = txt
        .join('\n')
        .split('\n')
        .filter(innerLine => innerLine.trim());
      const lis = lines.filter(innerLine => /^\s*[-*]\s/.test(innerLine));
      const lead = lines.filter(innerLine => !/^\s*[-*]\s/.test(innerLine)).join(' ');
      const body =
        (lead ? `<p>${inline(lead)}</p>` : '') +
        (lis.length
          ? '<ul>' + lis.map(entry => `<li>${inline(entry.replace(/^\s*[-*]\s/, ''))}</li>`).join('') + '</ul>'
          : '');
      out.push(`<div class="callout ${cls}"><span class="ci">${icon}</span><div>${body}</div></div>`);
      continue;
    }
    if (/^>/.test(line)) {
      flush();
      const list = [];
      while (index < parts.length && /^>/.test(parts[index])) {
        list.push(parts[index].replace(/^>\s?/, ''));
        index++;
      }
      out.push(`<blockquote>${inline(list.join(' '))}</blockquote>`);
      continue;
    }
    const match2 = line.match(/^(#{1,6})\s+(.*)$/);
    if (match2) {
      flush();
      const text = match2[2].replace(/^-#\s*/, '');
      const wa = walias(text.replace(/^\d+\.\s*/, ''));
      if (match2[1].length <= 2) ctxW = wa || '';
      else if (wa) ctxW = wa;
      // a page title that starts with its Obsidian sort number ("# 1 Raids") shows without it
      const shownText = match2[1].length === 1 && NAMES[text] ? label(text) : text;
      out.push(`<h${match2[1].length} id="${slug(text)}">${inline(shownText)}</h${match2[1].length}>`);
      index++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      flush();
      out.push('<hr>');
      index++;
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      flush();
      const ord = /^\s*\d+\./.test(line);
      const items = [];
      while (index < parts.length && /^\s*([-*]|\d+\.)\s+/.test(parts[index])) {
        items.push(parts[index].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        index++;
      }
      out.push(
        `<${ord ? 'ol' : 'ul'}>${items.map(item => `<li>${deco(inline(item), ctxW)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`
      );
      continue;
    }
    para.push(line.replace(/^-#\s*/, ''));
    index++;
  }
  flush();
  return out.join('\n');
}

/* ---------- index ---------- */
// tab and tool icons: real New World item art, small copies in ui/
const ICONS = [
  [/craft/i, 'craft'],
  [/my pages/i, 'mypages'],
  [/build/i, 'builds'],
  [/boss/i, 'bosses'],
  [/expedition|raid/i, 'raids'],
  [/pvp/i, 'pvp'],
  [/war/i, 'war'],
  [/outpost/i, 'outpost'],
  [/gear/i, 'grind'],
  [/reference/i, 'refs']
];
const ui = (key, c = 'ui') =>
  `<img class="${c}" src="ui/${key}.webp" alt="" width="64" height="64" decoding="async">`;
// Folder name without its "1 " number prefix.
const label = text => text.replace(/^\d+[\s._-]+/, '');
let TOPS = [],
  TOP_BUILDS = 'Builds',
  TOP_BOSSES = 'Bosses';
// Rebuild the page index (META, NAMES, menu) from the vault data.
function reindex() {
  META = {};
  NAMES = {};
  for (const key in DATA) {
    // anything wrapped in <!-- web-hide --> ... <!-- /web-hide --> stays in Obsidian only; other HTML comments are dropped too
    const raw = stripComments(
      String(DATA[key])
        .replace(/\r\n?/g, '\n') // Windows line endings (CRLF) -> plain \n, or the frontmatter and its tags aren't found
        .replace(/<!--\s*web-hide[\s\S]*?<!--\s*\/web-hide\s*-->\n?/g, '')
    );
    let body = raw,
      tags = [],
      source = '';
    const match = raw.match(/^---\n([\s\S]*?)\n---\n?/);
    if (match) {
      body = raw.slice(match[0].length);
      const innerMatch = match[1].match(/tags:\s*\[(.*?)\]/);
      if (innerMatch)
        tags = innerMatch[1]
          .split(',')
          .map(part => part.trim())
          .filter(Boolean);
      const match2 = match[1].match(/source:\s*(.*)/);
      if (match2) source = match2[1].trim();
    }
    const parts = key.split('/');
    const name = parts[parts.length - 1].replace(/\.md$/, '');
    META[key] = { name, folder: parts.slice(0, -1).join('/'), tags, source, body, path: key };
    NAMES[name] = key;
  }
  if (typeof injectCustom === 'function') injectCustom();
  TOPS = [
    ...new Set(
      Object.keys(META)
        .filter(key => key.includes('/'))
        .map(key => key.split('/')[0])
    )
  ].sort();
  TOP_BUILDS = TOPS.find(entry => /build/i.test(entry)) || 'Builds';
  TOP_BOSSES = TOPS.find(entry => /boss/i.test(entry)) || 'Bosses';
  if (typeof applyHeader === 'function') applyHeader(); // the subtitle follows the current season folder
}
// Top-level section a page belongs to.
const sectionOf = notePath => (notePath.includes('/') ? label(notePath.split('/')[0]) : 'Home');
// Menu picture for a section.
const iconOf = title => ui((ICONS.find(([pattern]) => pattern.test(title)) || [, 'page'])[1]);

/* ---------- top nav ---------- */
/* ---------- HEADER SETTINGS: pictures in the header ----------
   Sizes (how tall, how big the text is) are in style2.css, in the HEADER SETTINGS block at the end (--hdr-... values).
   Pictures are set here. A picture can be a file in the site's ui folder ('ui/logo.webp') or a full https address.
     logo               shown to the left of the site name ('' = no logo); its height is --hdr-logo in style2.css
     logoAlt            what screen readers say for the logo
     showTitle          false hides the words "Azoth Vault" (e.g. when the logo already has the name in it)
     background         a picture behind the whole header ('' = none)
     backgroundOpacity  0 (invisible) to 1 (full strength); the season colours show through when it's lower
     subtitle           the line under the name: 'season' = the current season's name (Season 10 Nighthaven), or your own words
     seasonTag          the event badge next to the name (e.g. "Winter Convergence"); true = show it while an event is on
     seasonTagText      your own words for that badge ('' = the event's own name); its size is --hdr-tag-... in style2.css
     backButton         the "Back" button by the search box; false hides it (the browser's Back button does the same job) */
var HEADER = { // var (not const) so it can be read safely from any file at any moment
  logo: '',
  logoAlt: 'Azoth Vault',
  showTitle: true,
  background: '',
  backgroundOpacity: 0.35,
  subtitle: 'season',
  seasonTag: true,
  seasonTagText: '',
  backButton: false
};
// Put the header pictures and subtitle in. Runs at start-up, after site settings change the name, and when the notes load.
function applyHeader() {
  if (!HEADER) return; // not set up yet (another file called this early)
  const head = document.querySelector('header'),
    brand = document.querySelector('header .brand');
  if (!head || !brand) return;
  const safe = url => (/^(https:\/\/|ui\/|img\/|\/)[^"'()<>\s]+$/.test(url || '') ? url : ''); // only plain picture addresses
  // logo: one <img> at the front of the name
  let logo = brand.querySelector('.hdrlogo');
  if (safe(HEADER.logo)) {
    if (!logo) {
      logo = document.createElement('img');
      logo.className = 'hdrlogo';
      brand.prepend(logo);
    }
    logo.src = safe(HEADER.logo);
    logo.alt = HEADER.logoAlt || '';
  } else if (logo) logo.remove();
  brand.classList.toggle('haslogo', !!safe(HEADER.logo));
  brand.classList.toggle('notitle', HEADER.showTitle === false);
  // the words "Azoth Vault" go in their own span so they can be hidden or sized on their own
  if (!brand.querySelector('.hdrtitle')) {
    const words = [...brand.childNodes].filter(node => node.nodeType === 3 && node.textContent.trim());
    if (words.length) {
      const span = document.createElement('span');
      span.className = 'hdrtitle';
      span.textContent = words.map(node => node.textContent).join('').trim();
      words.forEach(node => node.remove());
      brand.insertBefore(span, brand.querySelector('small, .sstag'));
    }
  }
  // subtitle: the current season, unless you wrote your own
  const small = brand.querySelector('small');
  const sub = HEADER.subtitle === 'season' ? (typeof curSeason === 'function' && curSeason() ? curSeason().name : '') : HEADER.subtitle;
  if (small && sub) small.textContent = sub;
  // event badge ("Winter Convergence"): on or off, and your own words if you set some
  brand.classList.toggle('notag', HEADER.seasonTag === false);
  const tag = brand.querySelector('.sstag');
  if (tag) tag.textContent = HEADER.seasonTagText || (window.NWSEASON ? NWSEASON.n : tag.textContent);
  // Back button: the browser's own Back button moves through the site's pages, so this one is optional
  document.body.classList.toggle('noback', HEADER.backButton === false);
  // background picture: drawn by header::before in style2.css
  head.style.setProperty('--hdr-bg-image', safe(HEADER.background) ? `url("${safe(HEADER.background)}")` : 'none');
  head.style.setProperty('--hdr-bg-opacity', String(Math.max(0, Math.min(1, +HEADER.backgroundOpacity || 0))));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyHeader);
else applyHeader();
/* ---------- which vault folders share a top-menu tab ----------
   Notes stay in their Obsidian folders; only the menu groups them. Each page gets a tab and a place in it
   (rel: "Heading/Sub-heading/Page.md"; a heading's number prefix is hidden). The first rule that matches wins;
   pages no rule picks keep their own top folder's tab, as before. */
const NAV_RULES = [
  // the newest "Season NN ..." folder gets its own tab, so a new season only needs a new folder in your vault
  { tab: 'Current season', test: path => !!curSeason() && path.startsWith(curSeason().path + '/'), rel: path => path.slice(curSeason().path.length + 1) },
  { tab: 'Crafting & Housing', test: path => /^(\d+[\s._-]+)?Crafting\//i.test(path), rel: path => path },
  { tab: 'Crafting & Housing', test: path => /^[^/]+\/Housing\//i.test(path), rel: path => path.split('/').slice(1).join('/') },
  // raids and expeditions first, then their bosses (the number in front only sets the order; it isn't shown)
  { tab: 'Raids & Bosses', test: path => /^(\d+[\s._-]+)?Raids/i.test(path), rel: path => '1 ' + label(path) },
  { tab: 'Raids & Bosses', test: path => /^(\d+[\s._-]+)?Bosses/i.test(path), rel: path => '2 ' + label(path) },
  { tab: 'References', test: path => /^(\d+[\s._-]+)?Gear Grind\//i.test(path), rel: path => 'Basics/Gear Grind/' + path.split('/').slice(1).join('/') }
];
// The newest season folder anywhere in the vault ("1 References/Season 10 Nighthaven"), or null.
function curSeason() {
  let best = null;
  Object.keys(META).forEach(path => {
    const folder = path.split('/').slice(0, -1).join('/');
    const match = folder.match(/(?:^|\/)(Season (\d+)[^/]*)$/i);
    if (match && (!best || +match[2] > best.num)) best = { path: folder, name: match[1], num: +match[2] };
  });
  if (best) {
    const pages = Object.keys(META).filter(path => path.startsWith(best.path + '/'));
    // the season's front page: its patch notes if there are some, otherwise its first page
    const front = pages.find(path => /patch notes/i.test(path)) || pages.sort()[0];
    best.front = front ? META[front].name : '';
    best.count = pages.length;
  }
  return best;
}
// The page tabs in menu order: [tab name, [{path, rel}, ...]].
function navPageTabs() {
  const tabs = new Map();
  if (curSeason()) tabs.set('Current season', []);
  for (const topFolder of TOPS) {
    for (const path of Object.keys(META).filter(key => key.startsWith(topFolder + '/'))) {
      const rule = NAV_RULES.find(entry => entry.test(path));
      // a rule naming an existing tab ("References") joins that folder's tab ("1 References")
      const tab = rule ? TOPS.find(folder => label(folder) === rule.tab) || rule.tab : topFolder,
        rel = rule ? rule.rel(path) : path.slice(topFolder.length + 1);
      if (!tabs.has(tab)) tabs.set(tab, []);
      tabs.get(tab).push({ path, rel });
    }
  }
  return [...tabs].filter(([, pages]) => pages.length);
}
function navTabs() {
  const hid = (typeof SITE !== 'undefined' && SITE.hidden) || [];
  const list = [];
  list.push({
    k: 'Home',
    h: `<button class="nb" data-note="${esc(typeof SITE !== 'undefined' && NAMES[SITE.start] ? SITE.start : 'New World Home')}">${ui('home')}Home</button>`
  });
  const tool = (value, n, d, index) =>
    `<a class="mi tl2" data-view="${value}">${ui(index)}<div><b>${n}</b><span>${d}</span></div></a>`;
  list.push({
    k: 'Tools',
    h: `<div class="drop"><button class="nb">${ui('tools')}Tools <span class="car">&#9662;</span></button><div class="menu">
    ${tool('items', 'Items', 'Search every weapon, armour piece and perk', 'items')}
    ${tool('gear', 'Loadout builder', 'Plan gear, perks and attributes, then share it', 'gear')}
    ${tool('calc', 'Calculator', 'Real damage and health, against raid bosses too', 'calc')}
    ${tool('weight', 'Weight calculator', 'Equip load, and what light, medium and heavy give and cost', 'weight')}
    ${tool('map', 'Map', 'Ores, named monsters, places and chests, with coordinates', 'map')}
    <div class="mn">Recipe finder, tradeskill levelling and the trophy planner are under Crafting &amp; Housing; the build browser under Builds; the boss browser under Raids &amp; Bosses.</div></div></div>`
  });
  // Saved Loadouts: your saved loadouts and your favourites folders in one menu (they were two tabs).
  // "Ideas & problems" is no longer a tab: it's under Data ("Send an idea or report a problem").
  if (typeof myLoMenu === 'function' || typeof favMenu === 'function')
    list.push({
      k: 'Saved Loadouts',
      h: `<div class="drop"><button class="nb">${ui('loadouts')}Saved Loadouts <span id="favcount" class="favn"></span><span class="car">&#9662;</span></button><div class="menu">
        ${typeof myLoMenu === 'function' ? `<div class="mh">Your loadouts</div>${myLoMenu()}` : ''}
        ${typeof favMenu === 'function' ? `<div class="mh">&#9733; Favourites</div><div id="favmenu">${favMenu()}</div>` : ''}</div></div>`
    });
  if (typeof edEnsure === 'function') {
    edEnsure();
    if (ED.roles.length && !edIsOwner())
      list.push({ k: 'Admin', h: `<button class="nb calcnb admnb" data-view="admin">Admin</button>` });
  }
  if (typeof OWNER !== 'undefined' && OWNER && OWNER.owner)
    list.push({
      k: 'Admin',
      h: `<button class="nb calcnb admnb" data-view="admin">${ui('admin')}Admin</button>`
    });
  if (typeof canWrite === 'function' && canWrite() && !TOPS.includes('My Pages'))
    list.push({
      k: 'My Pages',
      h: `<div class="drop"><button class="nb">${ui('mypages')}My Pages <span class="car">&#9662;</span></button><div class="menu"><a class="mi hi" data-newpage="1">&#65291; New page</a><div class="mn">Pages you write yourself show up here.</div></div></div>`
    });
  for (const [topFolder, tabPages] of navPageTabs()) {
    const relOf = {}; // where each page sits inside this tab ("Heading/Sub-heading/Page.md")
    tabPages.forEach(entry => (relOf[entry.path] = entry.rel));
    const paths = tabPages.map(entry => entry.path).sort((a, b) => relOf[a].localeCompare(relOf[b]));
    const groups = {};
    paths.forEach(path => {
      const rel = relOf[path];
      const sub = rel.includes('/') ? rel.split('/')[0] : '';
      (groups[sub] = groups[sub] || []).push(path);
    });
    const extra = /build/i.test(topFolder)
      ? `<a class="mi hi" data-view="builds">${ui('buildbrowser')}Build browser (filterable)</a>`
      : /boss/i.test(topFolder)
        ? `<a class="mi hi" data-view="bosses">${ui('bosses')}Boss browser (filterable)</a>`
        : /craft/i.test(topFolder)
          ? `<a class="mi hi" data-view="craft">${ui('recipe')}Recipe finder (every recipe, with shopping lists)</a><a class="mi hi" data-view="tslevel">${ui('recipe')}Tradeskill levelling planner</a><a class="mi hi" data-view="trophyplanner">${ui('trophy')}Trophy planner (houses)</a>`
          : /my pages/i.test(topFolder) && typeof canWrite === 'function' && canWrite()
            ? `<a class="mi hi" data-newpage="1">&#65291; New page</a>`
            : '';
    let menu = extra;
    const fold = paths.length > 12 && Object.keys(groups).some(key => key); // long menus: sub-folders start folded, click a heading to open it
    const links = l =>
      l.map(entry => `<a class="mi" data-note="${esc(META[entry].name)}">${esc(label(META[entry].name))}</a>`).join('');
    // A group's pages: pages straight in the folder first, then one small heading per sub-folder
    // (Builds > Raid > Isle of Night ...). In a sub-folder its guide ("... Raid Builds", "1 ...") comes first.
    const items = l => {
      // guide first, then tanks, healers, everyone else
      const guideFirst = path => {
        const note = META[path];
        if (/Raid Builds$|M3 Builds$|^\d/.test(note.name)) return 0;
        return note.tags.includes('tank') ? 1 : note.tags.includes('healer') ? 2 : 3;
      };
      const direct = [],
        subs = {};
      l.forEach(path => {
        const parts = relOf[path].split('/');
        if (parts.length > 2) (subs[parts[1]] = subs[parts[1]] || []).push(path);
        else direct.push(path);
      });
      const order = paths => paths.sort((first, second) => guideFirst(first) - guideFirst(second) || first.localeCompare(second));
      return (
        links(order(direct)) +
        Object.keys(subs)
          .sort()
          .map(sub => {
            return `<div class="msub"><div class="mh2">${esc(label(sub))}</div>${links(order(subs[sub]))}</div>`;
          })
          .join('')
      );
    };
    for (const key of Object.keys(groups).sort((first, second) => (first ? 1 : 0) - (second ? 1 : 0) || first.localeCompare(second))) {
      if (!key) {
        menu += items(groups[key]);
        continue;
      }
      menu += fold
        ? `<div class="fold"><button class="mh tg" aria-expanded="false">${esc(label(key))} <span class="cnt">${groups[key].length}</span></button><div class="grp">${items(groups[key])}</div></div>`
        : `<div class="mh">${esc(label(key))}</div>` + items(groups[key]);
    }
    list.push({
      k: label(topFolder),
      h: `<div class="drop"><button class="nb">${iconOf(topFolder)}${esc(label(topFolder))} <span class="car">&#9662;</span></button><div class="menu">${topFolder === 'Current season' && curSeason() ? `<div class="mn">${esc(curSeason().name)}</div>` : ''}${menu}</div></div>`
    });
  }
  const order = (typeof SITE !== 'undefined' && SITE.order) || [];
  const pos = key => {
    let position = order.indexOf(key);
    if (position < 0 && key === 'Tools') position = order.indexOf('Items');
    // tabs that replaced older ones sit where the old tab was in your saved order
    const was = {
      'Raids & Bosses': ['Raids & Expeditions', 'Bosses'],
      'Crafting & Housing': ['Crafting'],
      'Saved Loadouts': ['Your loadouts', 'Favourites']
    }[key];
    if (position < 0 && was) {
      const old = was.map(name => order.indexOf(name)).filter(i => i >= 0);
      if (old.length) position = Math.min(...old);
    }
    if (position < 0 && key === 'Current season') {
      const home = order.indexOf('Home');
      return home >= 0 ? home + 0.5 : 0.5; // right after Home
    }
    const after = { Editor: 0.7 };
    if (position < 0 && after[key]) {
      const innerPosition = order.indexOf('Your loadouts');
      if (innerPosition >= 0) return innerPosition + after[key];
    }
    return position < 0 ? 1000 : position;
  };
  const plain = text =>
    /Favourites/.test(text.slice(0, 120))
      ? text
      : text.replace(/(<button class="nb[^"]*"[^>]*>)\s*(?:&#\d+;)+\s*/, '$1');
  return list.map((entry, index) => ({ ...entry, h: plain(entry.h), i: index }))
    .sort((first, second) => pos(first.k) - pos(second.k) || first.i - second.i)
    .map(entry => ({ ...entry, hidden: hid.includes(entry.k) }));
}
// Draw the top menu.
function topnav() {
  const own = typeof canWrite === 'function' && canWrite();
  let h = navTabs()
    .filter(entry => !entry.hidden)
    .map(entry => `<span class="tabw" ${own ? 'draggable="true"' : ''} data-tabkey="${esc(entry.k)}">${entry.h}</span>`)
    .join('');
  if (own) h += `<span class="dragtip">drag tabs to reorder</span>`;
  h += `<div class="drop right"><button class="nb">Data <span class="car">&#9662;</span></button><div class="menu" id="datamenu"></div></div>`;
  if (own) h += `<button class="nb" id="gearbtn" title="Customise">&#9881;</button>`;
  document.getElementById('topnav').innerHTML = h;
  renderPinMenu();
  renderDataMenu();
  if (own) wireTabDrag();
}
let dragKey = null;
// Owner: drag menu tabs to reorder them.
function wireTabDrag() {
  document.querySelectorAll('.tabw[draggable]').forEach(element => {
    element.addEventListener('dragstart', event => {
      dragKey = element.dataset.tabkey;
      element.classList.add('dragging');
      try {
        event.dataTransfer.setData('text/plain', dragKey);
        event.dataTransfer.effectAllowed = 'move';
      } catch (error) {}
      document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    });
    element.addEventListener('dragend', () => {
      element.classList.remove('dragging');
      document.querySelectorAll('.tabw').forEach(innerElement => innerElement.classList.remove('over-l', 'over-r'));
      dragKey = null;
    });
    element.addEventListener('dragover', event => {
      if (!dragKey || dragKey === element.dataset.tabkey) return;
      event.preventDefault();
      const rect = element.getBoundingClientRect(),
        left = event.clientX < rect.left + rect.width / 2;
      element.classList.toggle('over-l', left);
      element.classList.toggle('over-r', !left);
    });
    element.addEventListener('dragleave', () => element.classList.remove('over-l', 'over-r'));
    element.addEventListener('drop', event => {
      event.preventDefault();
      event.stopPropagation();
      if (!dragKey) return;
      const rect = element.getBoundingClientRect(),
        left = event.clientX < rect.left + rect.width / 2;
      moveTab(dragKey, element.dataset.tabkey, left);
    });
  });
}
// Owner: save a new menu tab order.
async function moveTab(from, to, before) {
  const keys = navTabs()
    .map(entry => entry.k)
    .filter(entry => entry !== from);
  let position = keys.indexOf(to);
  if (position < 0) return;
  if (!before) position++;
  keys.splice(position, 0, from);
  await saveSite(Object.assign({}, SITE, { order: keys }));
  topnav();
}
/* seasonal look picker: Automatic follows the in-game event calendar (dates live in index.html) */
function seasonPickHTML() {
  if (!window.NWSEASONS) return '';
  let cur = 'auto';
  try {
    cur = localStorage.getItem('nw_season') || 'auto';
  } catch (error) {}
  const now = window.nwSeasonNow && nwSeasonNow();
  const b = (key, n, c) =>
    `<button type="button" data-season="${key}" aria-pressed="${cur === key}"><i style="background:${c}"></i>${esc(n)}</button>`;
  return `<div class="mn tiny">Automatic changes the look for each in-game event${now ? ` (now: <b>${esc(now.n)}</b>)` : ' (no event on right now)'}. Your pick is saved in this browser.</div>
    <div class="sspick">${b('auto', 'Automatic', 'conic-gradient(#9fd0e6,#e8b04a,#e7a3be,#f2a65a,#f0913c,#9fd0e6)')}${b('off', 'Normal look', '#cfa557')}${NWSEASONS.map(entry => b(entry.k, entry.n, entry.c)).join('')}</div>
    <label class="fxtog"><input type="checkbox" id="fxtog" ${window.nwFxOn && nwFxOn() ? 'checked' : ''}> Moving light, glow and seasonal effects</label>
    ${window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !document.body.classList.contains('fxforce') ? '<div class="mn tiny">Your device asks websites to reduce motion (on Windows: Settings → Accessibility → Visual effects → Animation effects), so these start switched off. Tick the box to turn them on anyway.</div>' : ''}`;
}
document.addEventListener('change', event => {
  if (event.target && event.target.id === 'fxtog' && window.nwFx) nwFx(event.target.checked);
});
document.addEventListener('click', event => {
  const element = event.target.closest('[data-season]');
  if (!element) return;
  event.preventDefault();
  event.stopPropagation();
  try {
    localStorage.setItem('nw_season', element.dataset.season);
  } catch (error) {}
  if (window.nwApplySeason) nwApplySeason();
  element.parentElement.querySelectorAll('[data-season]').forEach(innerElement => innerElement.setAttribute('aria-pressed', innerElement === element));
});
// The data / vault menu (page count, reload).
function renderDataMenu() {
  const n = Object.keys(META).length;
  document.getElementById('datamenu').innerHTML = `<div class="mh">Loaded</div>
     <div class="mn"><b>${n} pages</b> &middot; ${SRC === 'snapshot' ? 'built-in snapshot' : SRC === 'saved' ? 'your folder, saved to the page' : 'your own folder'}<br>${esc(SRC_AT)}</div>
     ${typeof canWrite === 'function' && canWrite() && !GHMODE ? `<a class="mi hi" id="pickfolder">&#128193; Load my vault folder&hellip;</a>` : `<div class="mn tiny">&#128274; Read-only. Only the page's owner can change what's shown here.</div>`}
     ${typeof canWrite === 'function' && canWrite() && !GHMODE ? `<div class="mn tiny">Pick the <b>New World</b> folder in your vault. ${typeof CMODE !== 'undefined' && CMODE === 'db' && IS_OWNER ? "The pages are saved into this page's own storage, so they stay put between sessions and show on every device. Only you can change them." : 'The page reads the .md files in your browser and remembers them in this browser.'}</div>` : ''}
     ${SRC !== 'snapshot' && typeof canWrite === 'function' && canWrite() && !GHMODE ? `<a class="mi" id="resetdata">&#8634; Back to the built-in snapshot</a>` : ''}
     ${
       typeof canWrite === 'function' && canWrite()
         ? `<div class="mh">Adding or changing things</div>
     <div class="mn tiny">${GHMODE ? 'The pages come from your Obsidian vault (Publish public site.bat). ' : ''}<b>&#9998; Edit</b> (top right of any page) changes that page. <b>Add your own notes</b> sits at the bottom of every page. <b>My Pages &rarr; New page</b> makes a page of your own. <b>&#9881;</b> changes the look.</div>`
         : ''
     }<div class="mh">Site look</div>${typeof seasonPickHTML === 'function' ? seasonPickHTML() : ''}<div class="mh">About</div>${typeof clAdmin === 'function' && clAdmin() ? '<a class="mi" data-view="changelog">Changelog</a>' : ''}<a class="mi" data-fbopen="idea">Send an idea or report a problem</a><a class="mi" href="terms.html">Terms of Service</a><a class="mi" href="privacy.html">Privacy Policy</a>`;
  const element = document.getElementById('pickfolder');
  if (element) element.onclick = pickFolder;
  const element2 = document.getElementById('resetdata');
  if (element2)
    element2.onclick = async () => {
      LS.del('nw_vault');
      LS.del('nw_vault_at');
      if (typeof clearVaultDb === 'function') await clearVaultDb();
      location.reload();
    };
}

/* ---------- load from a local folder ---------- */
function pickFolder() {
  if (!(typeof canWrite === 'function' && canWrite())) {
    toast('Only the owner can load a vault folder');
    return;
  }
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.multiple = true;
  inp.webkitdirectory = true;
  inp.setAttribute('webkitdirectory', '');
  inp.setAttribute('directory', '');
  inp.onchange = async () => {
    const files = [...inp.files].filter(file => file.name.toLowerCase().endsWith('.md'));
    if (!files.length) {
      toast('No .md files in that folder');
      return;
    }
    // folders holding a ".private" file stay off the site (your own notes, e.g. a private server plan)
    const privateDirs = [...inp.files]
      .filter(file => file.name === '.private')
      .map(file => (file.webkitRelativePath || '').split('/').slice(1, -1).join('/'))
      .filter(Boolean);
    const obj = {};
    for (const file of files) {
      let rel = file.webkitRelativePath || file.name;
      const bits = rel.split('/');
      if (bits.length > 1) bits.shift();
      rel = bits.join('/');
      if (/(^|\/)\./.test(rel)) continue;
      if (privateDirs.some(dir => rel.startsWith(dir + '/'))) continue;
      obj[rel] = await file.text();
    }
    applyData(obj, 'folder', new Date().toLocaleString());
    const ok = LS.set('nw_vault', obj) && LS.set('nw_vault_at', SRC_AT);
    persistVault(obj, ok);
  };
  inp.click();
}
// Keep a loaded vault in the browser (and the database for the owner).
async function persistVault(obj, okLocal) {
  const n = Object.keys(obj).length;
  if (typeof saveVaultToDb === 'function' && typeof CMODE !== 'undefined' && CMODE === 'db' && IS_OWNER) {
    toast(`Loaded ${n} pages, saving them to the page…`);
    const r = await saveVaultToDb(obj, SRC_AT);
    if (r === true) {
      SRC = 'saved';
      renderDataMenu();
      toast(
        typeof drafting === 'function' && drafting()
          ? `Saved ${n} pages as a draft. Press Publish to live when you're ready`
          : `Saved ${n} pages to the page: they'll be here next session, on any device`
      );
      return;
    }
    toast(
      `Loaded ${n} pages, but saving to the page failed (${r}). ${okLocal ? 'Kept in this browser instead.' : 'This session only.'}`
    );
    return;
  }
  toast(
    `Loaded ${n} pages from your folder${okLocal ? ' and remembered them in this browser' : ' (too big to remember, this session only)'}`
  );
}
// Use a newly loaded vault and redraw.
function applyData(obj, src, at, keep) {
  DATA = obj;
  SRC = src;
  SRC_AT = at;
  reindex();
  topnav();
  if (keep && current) {
    if (current.kind === 'note' && NAMES[current.name]) openNote(current.name, false);
    return;
  }
  openNote(NAMES['New World Home'] ? 'New World Home' : META[Object.keys(META)[0]].name, false);
}
// Show a short message at the bottom of the screen.
function toast(msg) {
  let target = document.getElementById('toast');
  if (!target) {
    target = document.createElement('div');
    target.id = 'toast';
    document.body.appendChild(target);
  }
  target.textContent = msg;
  target.className = 'show';
  clearTimeout(target._h);
  target._h = setTimeout(() => (target.className = ''), 4200);
}

/* ---------- browsers ---------- */
const ROLES = [
  ['tank', 'Tank'],
  ['bruiser', 'Bruiser'],
  ['melee', 'Melee'],
  ['ranged', 'Ranged'],
  ['healer', 'Healer'],
  ['caster', 'Caster']
];
const MODES = [
  'Expeditions & raids',
  'Raids',
  'Mutations M3',
  '3v3 Arenas',
  'Outpost Rush',
  'Capture the Flag',
  'Wars',
  'Duels',
  'FFA zone',
  'Influence races',
  'Open-world PvP',
  'Open-world PvE'
].map(entry => [entry, entry]);
// the "| Modes |" row of a build note -> ['3v3 Arenas', 'Outpost Rush', ...]
function noteModes(body) {
  const match = body.match(/^\|\s*Modes\s*\|(.*)\|\s*$/m);
  if (!match) return [];
  return [...match[1].matchAll(/\[\[([^\]]+?)\]\]/g)].map(entry => {
    const parts = entry[1].split(/\\?\|/);
    return (parts[1] || parts[0]).trim();
  });
}
const WEAPONS = [
  ['sword-and-shield', 'Sword & Shield'],
  ['war-hammer', 'War Hammer'],
  ['greatsword', 'Greatsword'],
  ['great-axe', 'Great Axe'],
  ['spear', 'Spear'],
  ['hatchet', 'Hatchet'],
  ['bow', 'Bow'],
  ['rapier', 'Rapier'],
  ['musket', 'Musket'],
  ['blunderbuss', 'Blunderbuss'],
  ['fire-staff', 'Fire Staff'],
  ['ice-gauntlet', 'Ice Gauntlet'],
  ['void-gauntlet', 'Void Gauntlet'],
  ['life-staff', 'Life Staff'],
  ['flail', 'Flail']
];
// raid chips in the build browser: [tag in the build note, label]
const RAID_TAGS = [
  ['isle-of-night', 'Isle of Night'],
  ['hive-of-gorgons', 'Hive of Gorgons'],
  ['sandworm', 'Sandworm']
];
let filt = { role: new Set(), mode: new Set(), weapon: new Set(), raid: new Set() },
  bfilt = { exp: '', dmg: '' };
// The build browser has two steps: 'pick' (choose a role or activity, viewBuildPick) and 'list' (the filters and
// build cards, viewBuilds). bq is the text typed in its "Search builds" box ('' = no text filter).
let bstep = 'pick',
  bq = '',
  bsel = '', // path of the build shown in step 2's preview ('' = the first one in the list)
  bopen = new Set(); // which of step 2's drop-downs (mode, weapon, raid) are open, so they stay open after a click
// Step 1's activity tiles: [which filter it sets, the value, the label, a short line under it]
const BUILD_ACTS = [
  ['raid', 'isle-of-night', 'Isle of Night', 'Raid builds'],
  ['raid', 'hive-of-gorgons', 'Hive of Gorgons', 'Raid builds'],
  ['raid', 'sandworm', 'Sandworm', 'Raid builds'],
  ['mode', 'Mutations M3', 'Mutations M3', 'Mutated expeditions'],
  ['mode', 'Expeditions & raids', 'Expeditions', 'Dungeons and raids'],
  ['mode', '3v3 Arenas', '3v3 Arenas', 'Small-group PvP'],
  ['mode', 'Outpost Rush', 'Outpost Rush', '20v20 PvP'],
  ['mode', 'Wars', 'Wars', '50v50 sieges'],
  ['mode', 'Open-world PvE', 'Open world', 'Levelling and farming']
];
// One line under each role tile on step 1.
const ROLE_LINE = {
  tank: 'Hold aggro and take the hits',
  bruiser: 'Tough melee that hits hard too',
  melee: 'Close in and burst',
  ranged: 'Damage from a distance',
  healer: 'Keep the group alive',
  caster: 'Magic damage and control'
};
// Every build page path.
const buildPaths = () =>
  Object.keys(META).filter(
    key =>
      key.startsWith(TOP_BUILDS + '/') &&
      META[key].tags.includes('builds') &&
      !/Builds\.md$|Gear Basics|Gear Rules|Activities|Raid Builds|Mutations M3 Builds/.test(key)
  );
// Read "| key | value |" rows from a note into an object.
function kv(body) {
  const o = {};
  body.split('\n').forEach(line => {
    const c = splitRow(line);
    if (c.length === 2) o[c[0].replace(/\*/g, '')] = c[1];
  });
  return o;
}
// Does the build note at this path pass these filters (f = {role, mode, weapon, raid} sets) and search text?
// Roles and weapons: the note needs every one picked. Modes and raids: any one of those picked is enough.
function buildMatches(entry, f, text) {
  const note = META[entry],
    tags = note.tags;
  const ok = key => f[key].size === 0 || [...f[key]].every(innerEntry => tags.includes(innerEntry));
  const modes = noteModes(note.body);
  const okm = f.mode.size === 0 || [...f.mode].some(innerEntry => modes.includes(innerEntry));
  const okr = f.raid.size === 0 || [...f.raid].some(raidTag => tags.includes(raidTag));
  const okq = !text || (note.name + ' ' + tags.join(' ')).toLowerCase().replace(/-/g, ' ').includes(text.toLowerCase());
  return ok('role') && okm && ok('weapon') && okr && okq;
}
// Empty filters, then one value switched on: oneFilter('role', 'tank').
function oneFilter(key, value) {
  const f = { role: new Set(), mode: new Set(), weapon: new Set(), raid: new Set() };
  if (key) f[key].add(value);
  return f;
}
// The "1 Pick a role or activity — 2 Choose a build" marker at the top of both steps.
function buildSteps(on) {
  const step = (n, t) => `<span class="bstep${on === n ? ' on' : ''}"><b>${n}</b>${t}</span>`;
  return `<div class="bsteps" aria-label="Step ${on} of 2">${step(1, 'Pick a role or activity')}<i></i>${step(2, 'Choose a build')}</div>`;
}
// The "Search builds" box (same box on both steps; typing on step 1 jumps to step 2).
const buildSearch = () =>
  `<label class="bsearch"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2"/></svg><input id="bq" type="search" value="${esc(bq)}" placeholder="Search builds by name or weapon" aria-label="Search builds by name or weapon" autocomplete="off"></label>`;
// Step 1 of the build browser: big role tiles and activity tiles. Each shows how many builds it leads to, and
// clicking one opens step 2 with just that filter on (data-bp="role:tank", "mode:Wars", "raid:sandworm").
function viewBuildPick() {
  const all = buildPaths();
  const count = (key, value) => all.filter(entry => buildMatches(entry, oneFilter(key, value), '')).length;
  const shield = colour =>
    `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" fill="none" stroke="${colour}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const roles = ROLES.map(([key, name]) => [key, name, count('role', key)])
    .filter(([, , n]) => n)
    .map(
      ([key, name, n]) =>
        `<button class="bptile bprole" style="--role:${ROLE_COL[key]}" data-bp="role:${key}"><span class="bpico">${shield(ROLE_COL[key])}</span><b>${esc(name)}</b><span>${esc(ROLE_LINE[key] || '')}</span><em>${n} build${n === 1 ? '' : 's'}</em></button>`
    )
    .join('');
  const acts = BUILD_ACTS.map(([key, value, name, line]) => [key, value, name, line, count(key, value)])
    .filter(entry => entry[4])
    .map(
      ([key, value, name, line, n]) =>
        `<button class="bptile bpact" data-bp="${key}:${esc(value)}"><span class="bpico">${ui(key === 'raid' ? 'bosses' : 'buildbrowser')}</span><span class="bptx"><b>${esc(name)}</b><span>${esc(line)} &middot; ${n}</span></span></button>`
    )
    .join('');
  return `<div class="bphead"><div><h1>Build browser</h1><p class="lede">${all.length} builds. Start with what you want to play, then pick a build.</p></div>${buildSteps(1)}</div>
   ${buildSearch()}
   <h2 class="bph2">Pick a role</h2><div class="bproles">${roles}</div>
   <h2 class="bph2">Or pick an activity</h2><div class="bpacts">${acts}</div>
   <p class="bpall"><a href="#" data-bp="all">Skip this and show all ${all.length} builds</a></p>`;
}
// A weapon tag's name: 'war-hammer' -> 'War Hammer'.
const weaponName = tag => (WEAPONS.find(([w]) => w === tag) || [, tag])[1];
// A weapon name as a note writes it ("Sword and Shield", "Fire Staff") -> its tag, or '' if it isn't one.
const weaponTagOf = text => (WEAPONS.find(([, name]) => name.toLowerCase().replace(/&/g, 'and') === String(text).toLowerCase().replace(/&/g, 'and').trim()) || [''])[0];
// What step 2 shows about one build note: names, role (a role tag, or a role word in its Role row or title),
// its two weapon tags, the "| key | value |" rows (q), modes and whether it has a Full loadout table.
function buildInfo(notePath) {
  const note = META[notePath];
  const q = kv(note.body);
  const title = (note.body.match(/^#\s+(.*)$/m) || [, note.name])[1];
  const roleTxt = ((q.Role || '') + ' ' + title).toLowerCase();
  const role =
    note.tags.find(tag => ROLE_COL[tag]) ||
    [['tank', /tank/], ['healer', /heal|support/], ['caster', /mage|caster|fire staff|ice|void/], ['ranged', /ranged|bow|musket|sniper|blunderbuss/], ['bruiser', /bruiser|juggernaut/], ['melee', /melee|dps|duelist|assassin|cleaver|rapier|greatsword/]].find(([, pattern]) => pattern.test(roleTxt))?.[0] ||
    '';
  const sum = (note.body.split('\n').find(line => line.trim() && !/^[#>|]/.test(line) && !line.startsWith('Related')) || '').replace(/\*\*/g, '');
  // the build's weapon tags, main weapon first: ordered by where each weapon's name appears in the note's
  // Weapons row ("Sword & Shield + War Hammer"; "and" and "&" count the same), otherwise in tag order
  const plain = text => String(text).toLowerCase().replace(/&/g, 'and');
  const listed = plain(q.Weapons || '');
  const where = tag => {
    const at = listed.indexOf(plain((WEAPONS.find(([w]) => w === tag) || [, tag])[1]));
    return at < 0 ? 999 : at;
  };
  const weaps = note.tags
    .filter(tag => WEAPONS.some(([w]) => w === tag))
    .sort((first, second) => where(first) - where(second))
    .slice(0, 2);
  // armour as one short word or two ("Heavy", "Full heavy"); a long sentence in the note is left out
  const armour = String(q.Armor || '').replace(/\*/g, '').trim();
  return {
    // weapons from the note's Weapons row, or else from its weapon tags ("Sword & Shield + Flail")
    weapons: (q.Weapons || weaps.map(tag => (WEAPONS.find(([w]) => w === tag) || [, tag])[1]).join(' + ')).replace(/\*/g, ''),
    armour: armour.length <= 20 ? armour : '',
    note,
    name: note.name,
    title,
    q,
    role,
    roleName: (q.Role || (ROLES.find(entry => entry[0] === role) || [, ''])[1]).replace(/\[\[|\]\]/g, ''),
    weaps,
    modes: noteModes(note.body),
    sum,
    hasLo: /\n## Full loadout/.test('\n' + note.body)
  };
}
// The preview panel on the right of step 2: role, summary, abilities, attribute bars and buttons.
function buildPreview(notePath) {
  const info = buildInfo(notePath);
  // "### Abilities" table: | Weapon | Ability 1 | Ability 2 | Ability 3 |
  const abil = [];
  const at = info.note.body.indexOf('### Abilities');
  if (at >= 0)
    info.note.body
      .slice(at)
      .split('\n')
      .slice(1)
      .find((line, index, lines) => {
        if (/^#/.test(line)) return true; // next heading: stop
        const cells = splitRow(line);
        if (cells.length >= 2 && !/^weapon$/i.test(cells[0]) && !/^:?-/.test(cells[0])) abil.push(cells);
        return false;
      });
  // "350 Dexterity / 150 Intelligence" -> bars
  const attrs = [...String(info.q.Attributes || '').matchAll(/(\d+)\s+([A-Za-z]+)/g)].map(match => [match[2], +match[1]]);
  const bar = ([name, value]) =>
    `<div class="bvbar"><span>${esc(name)}</span><i><u style="width:${Math.min(100, Math.round((value / 350) * 100))}%"></u></i><b>${value}</b></div>`;
  return `<aside class="bview"${info.role ? ` style="--role:${ROLE_COL[info.role]}"` : ''} aria-label="${esc(info.name)}">
    <div class="bvtop"><span class="rdot">&#9679; ${esc(info.roleName)}</span>${info.armour ? `<span>${esc(info.armour)} armour</span>` : ''}</div>
    <h2>${inline(info.title)}</h2>
    ${info.sum ? `<p>${inline(info.sum.slice(0, 260))}${info.sum.length > 260 ? '&hellip;' : ''}</p>` : ''}
    ${info.modes.length ? `<div class="bvmodes">${info.modes.map(mode => `<span class="tag">${esc(mode)}</span>`).join('')}</div>` : ''}
    ${abil.length ? `<div class="bvab">${abil.map((cells, index) => `<div><span class="bvw">${weaponTagOf(cells[0]) ? weaponPic(weaponTagOf(cells[0])) : ''}<span><small>${index ? 'Secondary weapon' : 'Main weapon'}</small>${inline(cells[0])}</span></span><div>${cells.slice(1).filter(cell => cell && cell !== '–').map(cell => `<em>${inline(cell)}</em>`).join('')}</div></div>`).join('')}</div>` : ''}
    ${attrs.length ? `<div class="bvattr">${attrs.map(bar).join('')}</div>` : ''}
    <div class="bvbtns"><button class="bvgo" data-note="${esc(info.name)}">Read the guide</button>${info.hasLo ? `<button data-bload="${esc(info.name)}">Load in builder</button><button data-peek="${esc(info.name)}">See the gear</button>` : ''}</div>
  </aside>`;
}
// Draw the build browser.
function viewBuilds() {
  if (typeof talkSummary === 'function') talkSummary();
  const chips = (key, l) =>
    l
      .map(
        ([value, t]) =>
          `<button class="chip ${filt[key].has(value) ? 'on' : ''}" data-f="${key}" data-v="${value}">${t}</button>`
      )
      .join('');
  if (bstep === 'pick') return viewBuildPick();
  const all = buildPaths();
  const shown = all.filter(entry => buildMatches(entry, filt, bq));
  if (!shown.includes(bsel)) bsel = shown[0] || '';
  // a drop-down of chips for one filter (Mode, Weapon, Raid). <details> opens and closes without any script.
  const drop = (key, name, list) => {
    const n = filt[key].size;
    return `<details class="bfdd" data-bdd="${key}"${bopen.has(key) ? ' open' : ''}><summary>${name}${n ? ` <b>${n}</b>` : ''}</summary><div class="bfpop">${chips(key, list)}</div></details>`;
  };
  const row = notePath => {
    const info = buildInfo(notePath),
      on = notePath === bsel;
    return `<div class="brow${on ? ' on' : ''}"${info.role ? ` style="--role:${ROLE_COL[info.role]}"` : ''}>
      <button class="brmain" data-bsel="${esc(notePath)}" aria-pressed="${on}">
        <span class="brweaps" aria-hidden="true">${info.weaps.length ? info.weaps.map((tag, index) => `<span class="brdot${index ? ' brdot2' : ''}" title="${index ? 'Secondary' : 'Main'} weapon: ${esc(weaponName(tag))}">${weaponPic(tag) || esc(weaponName(tag)[0])}</span>`).join('') : `<span class="brdot">${esc((info.roleName || '?')[0])}</span>`}</span>
        <span class="brtx"><b>${esc(info.name)}</b><span>${esc([info.weapons, info.armour && info.armour + ' armour'].filter(Boolean).join(' · '))}</span></span>
        <span class="brrole">${esc(info.roleName)}</span>
        <span class="brmode">${esc(info.modes.slice(0, 2).join(' · '))}</span>
      </button>${typeof favBtn === 'function' ? favBtn('note', info.name, 'card') : ''}</div>`;
  };
  return `<div class="bphead"><div><a href="#" class="bpback" data-bp="back">&larr; Pick a role or activity</a><h1>Build browser</h1><p class="lede">${all.length} builds. Change the filters, then pick a build to preview it.</p></div>${buildSteps(2)}</div>
   ${buildSearch()}
   <div class="bfbar" role="group" aria-label="Filter builds"><span class="fl">Role</span>${chips('role', ROLES)}<i></i>${drop('mode', 'Mode', MODES)}${drop('weapon', 'Weapon', WEAPONS)}${drop('raid', 'Raid', RAID_TAGS)}<button class="clear" id="clearf">Clear all</button></div>
   <div class="count">${shown.length} of ${all.length}</div>
   <div class="blist2"><div class="brows">${shown.map(row).join('') || '<p class="empty">Nothing matches that combination.</p>'}</div>${bsel ? buildPreview(bsel) : ''}</div>`;
}
// One row per boss page, for the Bosses table.
function bossRows() {
  return Object.keys(META)
    .filter(key => key.startsWith(TOP_BOSSES + '/') && key.split('/').length > 2)
    .map(key => {
      const note = META[key],
        q = kv(note.body);
      return {
        name: note.name,
        exp: key.split('/')[1],
        exact: (q['Exact damage taken (nwdb)'] || '').replace(/\*/g, ''),
        mit: q['Damage mitigation'] || '',
        weak: q['Weak to (guide)'] || '',
        tank: (note.body.match(/\*\*Your job as tank:\*\*\s*(.*)/) || [, ''])[1]
      };
    })
    .sort((first, second) => first.exp.localeCompare(second.exp) || first.name.localeCompare(second.name));
}
// Draw the Bosses page.
function viewBosses() {
  const rows = bossRows();
  const exps = [...new Set(rows.map(row => row.exp))].sort();
  const dmgs = ['Slash', 'Thrust', 'Strike', 'Fire', 'Ice', 'Nature', 'Lightning', 'Void', 'Arcane'];
  const shown = rows.filter(
    row =>
      (!bfilt.exp || row.exp === bfilt.exp) &&
      (!bfilt.dmg || (row.exact + row.weak).toLowerCase().includes(bfilt.dmg.toLowerCase()))
  );
  return `<h1>Boss browser</h1><p class="lede">${rows.length} bosses. Filter by expedition, or by what they take extra damage from.</p>
  <div class="filters" data-h="Filter bosses"><div class="frow"><span class="fl">Expedition</span>${['', ...exps].map(e => `<button class="chip ${bfilt.exp === e ? 'on' : ''}" data-bf="exp" data-v="${esc(e)}">${esc(label(e)) || 'All'}</button>`).join('')}</div>
  <div class="frow"><span class="fl">Weak to</span>${['', ...dmgs].map(entry => `<button class="chip ${bfilt.dmg === entry ? 'on' : ''}" data-bf="dmg" data-v="${entry}">${entry || 'All'}</button>`).join('')}</div></div>
  <div class="count">${shown.length} of ${rows.length}</div>
  <div class="tw"><table><thead><tr><th>Boss</th><th>Expedition</th><th>Exact damage taken</th><th>Mitigation</th><th>Your job as tank</th></tr></thead><tbody>
  ${shown.map(entry => `<tr><td><a class="wl" href="#" data-note="${esc(entry.name)}">${esc(entry.name)}</a></td><td>${esc(label(entry.exp))}</td><td>${esc(entry.exact) || '&ndash;'}</td><td>${esc(entry.mit) || '&ndash;'}</td><td class="small">${esc(entry.tank)}</td></tr>`).join('')}
  </tbody></table></div>`;
}

/* ---------- search ---------- */
function search(text) {
  text = text.trim().toLowerCase();
  if (!text) return null;
  const hits = [];
  for (const key in META) {
    const note = META[key];
    const inName = note.name.toLowerCase().includes(text);
    const idx = note.body.toLowerCase().indexOf(text);
    if (!inName && idx < 0) continue;
    let snip = '';
    if (idx >= 0) {
      const snippetStart = Math.max(0, idx - 70),
        e = Math.min(note.body.length, idx + 130);
      snip = note.body
        .slice(snippetStart, e)
        .replace(/\n/g, ' ')
        .replace(/:?-{3,}:?/g, ' ')
        .replace(/\s*\|[\s|]*/g, ' · ')
        .replace(/\s{2,}/g, ' ')
        // heading marks ("# ", "## ") and a title's sort number ("# 1 Raids" -> "Raids") don't belong in a preview
        .replace(/(^|\s)#{1,6}\s+(\d+\s+(?=[A-Z]))?/g, '$1')
        // a preview cut in the middle of a [[link]] would show it half-made: trim those half links off the ends
        .replace(/\[\[[^\]]*\]?$/, '…')
        .replace(/^[^[]*?\]\]/, '…');
    }
    hits.push({ m: note, p: key, score: inName ? 0 : 1, snip });
  }
  hits.sort((first, second) => first.score - second.score || first.m.name.localeCompare(second.m.name));
  return (
    `<h1>Search</h1><p class="lede">${hits.length} page${hits.length === 1 ? '' : 's'} mentioning &ldquo;${esc(text)}&rdquo;</p>` +
    hits
      .slice(0, 80)
      .map(
        hit => `<div class="hit" data-note="${esc(hit.m.name)}"><div class="hp">${esc(sectionOf(hit.p))}</div>
      <div class="ct">${esc(label(hit.m.name))}</div><div class="cs">${inline(hit.snip)}</div></div>`
      )
      .join('')
  );
}

/* ---------- render a note ---------- */
function siblings(path) {
  const dir = path.split('/').slice(0, -1).join('/');
  return Object.keys(META)
    .filter(key => key.split('/').slice(0, -1).join('/') === dir)
    .sort();
}

/* ---------- front page ---------- */
/* ---------- seasonal home banner: a drawn scene for the current season (follows the season picker), with how long
   it lasts and what's next. Scenes are plain SVG drawn here, so there are no picture files to load. ---------- */
const BANNER_TXT = {
  winter: ['Winter Convergence', 'Snow on the hills, the Winter Wanderer in town and gifts under the Tree of Light.'],
  lunar: ['Lunar New Year', 'Lanterns over the settlements and fireworks in the night sky.'],
  spring: ['Springtide Bloom', 'Blossom season in Aeternum: petals on the wind and fresh growth everywhere.'],
  summer: ['Summer Medleyfaire', 'Festival tents, music and long golden evenings.'],
  hallow: ['Nightveil Hallow', 'The veil is thin: a bright moon, bats in the trees and things in the mist.'],
  harvest: ['Turkey Terror', 'Autumn fields, a harvest moon and a few very angry turkeys.'],
  none: ['Nighthaven', 'The last season of Aeternum: castles, catacombs and the Isle of Night.']
};
// Date of the next "MM-DD" on or after today (this year or next).
function bannerNext(markdown, from) {
  const date = from || new Date(),
    [m, dd] = markdown.split('-').map(Number);
  let date2 = new Date(date.getFullYear(), m - 1, dd);
  if (date2 < new Date(date.getFullYear(), date.getMonth(), date.getDate())) date2 = new Date(date.getFullYear() + 1, m - 1, dd);
  return date2;
}
const bannerDays = date => Math.max(0, Math.ceil((date - new Date(new Date().toDateString())) / 864e5));
const bannerDate = date => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
// Falling bits (snow, petals, leaves ...) placed at fixed spots so the scene looks the same on every visit.
function bannerFall(shape, colours, n) {
  let h = '';
  for (let index = 0; index < n; index++) {
    const x = (index * 97) % 1200,
      y = (index * 53) % 300,
      scale = 0.6 + ((index * 37) % 10) / 10,
      c = colours[index % colours.length],
      dur = 9 + ((index * 7) % 9),
      del = -((index * 3) % 17);
    h += `<g class="bnfall" style="animation-duration:${dur}s;animation-delay:${del}s"><g transform="translate(${x} ${y}) scale(${scale})">${shape.replace(/COL/g, c)}</g></g>`;
  }
  return h;
}
// Extra detail for each banner scene, as [back layer, front layer]. Back: distant hills and glows. Front: buildings with lit windows, fog. Kept mostly on
// the right, so the words on the left stay easy to read.
function bannerExtra(key) {
  const id = n => `${n}-${key}`;
  const glow = (x, y, radius, colour, opacity) =>
    `<defs><radialGradient id="${id('glow' + x)}"><stop offset="0" stop-color="${colour}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${radius}" fill="url(#${id('glow' + x)})"/>`;
  const fog = (y, c, o) =>
    `<g class="bnfog"><path d="M-200 ${y} C0 ${y - 14} 200 ${y + 10} 400 ${y} S800 ${y - 12} 1000 ${y} S1300 ${y + 8} 1400 ${y} V${y + 26} H-200Z" fill="${c}" opacity="${o}"/></g>`;
  const hills = (pts, c) => `<path d="M0 300 ${pts} L1200 300Z" fill="${c}"/>`;
  // a little house: x, y = bottom-left; w, h = size; roof and wall colours; lit = window colour
  const house = (x, y, width, height, wall, roof, lit, snow) =>
    `<g><rect x="${x}" y="${y - height}" width="${width}" height="${height}" fill="${wall}"/><path d="M${x - 6} ${y - height} L${x + width / 2} ${y - height - width * 0.55} L${x + width + 6} ${y - height}Z" fill="${roof}"/>` +
    (snow ? `<path d="M${x - 6} ${y - height} L${x + width / 2} ${y - height - width * 0.55} L${x + width + 6} ${y - height} L${x + width + 2} ${y - height + 4} L${x + width / 2} ${y - height - width * 0.55 + 6} L${x - 2} ${y - height + 4}Z" fill="#f2fbff"/>` : '') +
    `<rect x="${x + width * 0.2}" y="${y - height * 0.62}" width="${width * 0.22}" height="${height * 0.26}" fill="${lit}"/><rect x="${x + width * 0.58}" y="${y - height * 0.62}" width="${width * 0.22}" height="${height * 0.26}" fill="${lit}"/>` +
    `<rect x="${x + width * 0.4}" y="${y - height * 0.3}" width="${width * 0.2}" height="${height * 0.3}" fill="${roof}"/></g>`;
  const birds = (list, c) => list.map(([x, y, scale]) => `<path transform="translate(${x} ${y}) scale(${scale})" d="M-10 0 Q-5 -6 0 0 Q5 -6 10 0" stroke="${c}" stroke-width="2" fill="none"/>`).join('');
  const smoke = (x, y) => `<path class="bnsmoke" d="M${x} ${y} c-6 -12 8 -18 2 -30 c-6 -12 8 -18 2 -30" stroke="#cfd8e3" stroke-width="5" fill="none" stroke-linecap="round" opacity=".25"/>`;
  const E = {
    none: () => [
      glow(1060, 80, 120, '#e8e2d0', 0.35) +
      hills('L0 200 C150 170 260 190 380 165 S620 150 760 175 S1000 140 1200 165', '#101828'),
      // a fuller castle: curtain wall, towers with lit windows, a bridge over the gorge
      `<g fill="#090d16"><rect x="600" y="175" width="430" height="125"/>` +
      [[610, 120, 34], [680, 90, 30], [760, 60, 40], [850, 100, 28], [930, 80, 34], [1000, 125, 26]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}"/><path d="M${x - 4} ${y} L${x + w / 2} ${y - w * 1.1} L${x + w + 4} ${y}Z"/>`).join('') +
      `<path d="M440 236 Q520 214 600 236 V250 H440Z"/><path d="M450 250 v20 M490 244 v26 M530 242 v28 M570 246 v24" stroke="#090d16" stroke-width="6"/></g>` +
      [[618, 150], [690, 120], [700, 160], [772, 95], [790, 140], [858, 130], [940, 110], [952, 160], [1008, 150], [640, 200], [720, 210], [880, 205], [980, 200]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="10" rx="2" fill="#f2c46a" opacity=".85"/>`).join('') +
      glow(790, 140, 40, '#f2c46a', 0.18) +
      birds([[1120, 140, 1], [1150, 120, 0.8], [1090, 110, 0.7]], '#05070c') +
      fog(238, '#a9b8d6', 0.12) + fog(262, '#a9b8d6', 0.1)
    ],
    winter: () => [
      glow(1050, 70, 110, '#eaf7ff', 0.3) +
      hills('L0 200 L120 150 L230 190 L360 130 L480 185 L600 140 L720 190 L860 120 L1000 180 L1200 140', '#16384c') +
      `<path d="M860 120 L896 138 L880 142 L860 132 L842 142 L826 137Z" fill="#e9f6fb" opacity=".8"/>`,
      // a winter village with lit windows and the glowing Tree of Light
      house(640, 236, 54, 34, '#3a2a24', '#5a3a2a', '#ffd27a', true) + house(712, 240, 44, 28, '#41302a', '#61402e', '#ffcf6e', true) + house(770, 238, 60, 38, '#3a2a24', '#5a3a2a', '#ffd88a', true) +
      smoke(660, 186) + smoke(800, 184) +
      glow(870, 190, 70, '#c38bff', 0.35) +
      `<path d="M870 140 L846 200 H894Z" fill="#2a5a46"/><path d="M870 160 L840 222 H900Z" fill="#2f6650"/><rect x="866" y="222" width="8" height="12" fill="#3a2a24"/>` +
      [[862, 170, '#ffd166'], [878, 186, '#c38bff'], [858, 200, '#7ff0c8'], [884, 210, '#ffd166'], [868, 214, '#ff8fab']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`).join('') +
      `<path d="M870 132 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" fill="#ffe08a"/>` +
      fog(250, '#e9f6fb', 0.18)
    ],
    lunar: () => [
      glow(900, 120, 180, '#ff6a3d', 0.25) +
      hills('L0 240 C200 220 300 236 420 226', '#2a0808'),
      // tiered rooftops with upturned eaves and lit windows
      [[660, 246, 120, 40], [800, 246, 150, 60], [970, 246, 110, 36]].map(([x, y, w, h]) => `<g fill="#160404"><rect x="${x + 10}" y="${y - h}" width="${w - 20}" height="${h}"/><path d="M${x - 14} ${y - h} Q${x + w / 2} ${y - h - 26} ${x + w + 14} ${y - h} Q${x + w / 2} ${y - h - 10} ${x - 14} ${y - h}Z"/><path d="M${x} ${y - h - 22} Q${x + w / 2} ${y - h - 44} ${x + w} ${y - h - 22} Q${x + w / 2} ${y - h - 32} ${x} ${y - h - 22}Z"/></g>` + [0.25, 0.5, 0.75].map(entry => `<rect x="${x + w * entry - 5}" y="${y - h * 0.7}" width="10" height="14" fill="#ffb347" opacity=".85"/>`).join('')).join('') +
      [0, 1, 2, 3].map(index => `<g transform="translate(${680 + index * 110} ${150 + (index % 2) * 14}) scale(.6)"><line y1="-30" y2="0" stroke="#e8b04a" stroke-width="2"/><ellipse cy="22" rx="20" ry="24" fill="#c92a1e"/></g>`).join('') +
      glow(820, 70, 60, '#ffd166', 0.3)
    ],
    spring: () => [
      glow(1000, 80, 140, '#fff6dc', 0.5) +
      hills('L0 220 C200 196 380 210 560 196 S900 182 1200 200', '#c3e2b4'),
      house(700, 232, 60, 36, '#f4ead8', '#b85c5c', '#ffd27a', false) + `<rect x="752" y="186" width="10" height="20" fill="#8a4040"/>` +
      `<path d="M640 240 Q700 232 760 240" stroke="#a87a5a" stroke-width="3" fill="none"/>` +
      [[600, 150], [640, 120], [820, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0 C-10 -12 -18 -2 -8 4Z M0 0 C10 -12 18 -2 8 4Z" fill="#f4a8c4"/><path d="M0 -4 V6" stroke="#5a3a4a" stroke-width="2"/></g>`).join('') +
      Array.from({ length: 22 }, (_, index) => `<circle cx="${560 + ((index * 53) % 400)}" cy="${250 + ((index * 17) % 40)}" r="3" fill="${['#ffd166', '#ffffff', '#f7a8c4'][index % 3]}"/>`).join('')
    ],
    summer: () => [
      glow(880, 250, 240, '#ffd27a', 0.4),
      // striped festival tents with lit doorways, bunting between them
      [[620, 262, 110, 80, '#e85d4a'], [760, 262, 90, 64, '#2a9d8f'], [1000, 262, 120, 86, '#e9c46a']].map(([x, y, w, h, c]) => `<g><path d="M${x} ${y} L${x + w / 2} ${y - h} L${x + w} ${y}Z" fill="${c}"/>` + [0.2, 0.4, 0.6, 0.8].map(entry => `<path d="M${x + w / 2} ${y - h} L${x + w * entry} ${y}" stroke="#fff" stroke-width="5" opacity=".35"/>`).join('') + `<path d="M${x + w / 2 - 12} ${y} L${x + w / 2} ${y - 30} L${x + w / 2 + 12} ${y}Z" fill="#ffcf6e"/><path d="M${x + w / 2} ${y - h} v-16 l14 6 -14 6" fill="${c}" stroke="#2b1630" stroke-width="1.5"/></g>`).join('') +
      `<path d="M675 190 Q745 214 805 204" stroke="#2b1630" stroke-width="1.5" fill="none"/>` + [690, 710, 730, 750, 770, 790].map((entry, index) => `<path d="M${entry} ${198 + Math.sin(index) * 4} l6 12 l6 -12z" fill="${['#ffd166', '#ef476f', '#06d6a0'][index % 3]}"/>`).join('') +
      birds([[640, 90, 1], [670, 80, 0.8], [1100, 100, 0.9]], '#2b1630')
    ],
    hallow: () => [
      glow(960, 110, 150, '#f3e6c4', 0.28) +
      hills('L0 250 C200 236 400 250 560 240 S760 210 840 200 C900 196 960 210 1040 226 S1160 240 1200 236', '#120a1c'),
      // the haunted house on the hill, with lit windows
      `<g fill="#0d0716"><rect x="800" y="140" width="110" height="64"/><path d="M790 140 L855 96 L920 140Z"/><rect x="880" y="104" width="22" height="50"/><path d="M874 104 L891 80 L908 104Z"/><rect x="810" y="120" width="10" height="20"/></g>` +
      [[816, 160], [846, 160], [876, 160], [830, 182], [886, 124]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="13" fill="#ffb347" opacity=".9"/>`).join('') +
      glow(855, 165, 60, '#ffb347', 0.2) +
      [[640, 270], [690, 274], [740, 268]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 0 V-18 A10 10 0 0 1 20 -18 V0Z" fill="#1a0f26"/>`).join('') +
      `<g fill="#ffcf4a"><circle cx="1110" cy="250" r="2.5"/><circle cx="1120" cy="250" r="2.5"/></g>` +
      fog(236, '#c9b6e8', 0.14) + fog(262, '#c9b6e8', 0.12)
    ],
    harvest: () => [
      glow(760, 110, 150, '#ffb347', 0.35) +
      hills('L0 210 C160 196 300 204 440 194 S700 186 860 196 S1080 184 1200 192', '#6e4016'),
      // a barn with a lit window, hay bales and pumpkins
      `<g><rect x="1020" y="160" width="100" height="70" fill="#7a2418"/><path d="M1010 160 L1070 118 L1130 160Z" fill="#5a1a10"/><rect x="1058" y="196" width="24" height="34" fill="#3a0f08"/><path d="M1058 196 L1082 230 M1082 196 L1058 230" stroke="#c9a06a" stroke-width="2"/><rect x="1062" y="140" width="16" height="12" fill="#ffd27a"/></g>` +
      [[880, 238], [930, 240]].map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="24" ry="14" fill="#d9a441"/><path d="M${x - 18} ${y - 4} h36 M${x - 20} ${y + 4} h40" stroke="#b98530" stroke-width="2"/></g>`).join('') +
      [[600, 250], [640, 254], [690, 248], [820, 254]].map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="14" ry="10" fill="#e8762a"/><path d="M${x} ${y - 10} v-5" stroke="#4a6a2a" stroke-width="3"/></g>`).join('') +
      birds([[1000, 90, 1], [1030, 80, 0.8], [1060, 96, 0.7]], '#1e0f04') +
      fog(244, '#ffd9a0', 0.1)
    ]
  };
  return (E[key] || E.none)(); // [behind the scene, in front of the scene]
}
// The SVG scene for a season key (or 'none' for the Nighthaven look).
function bannerScene(key) {
  const stars = n =>
    Array.from({ length: n }, (_, index) => `<circle cx="${(index * 131) % 1200}" cy="${(index * 71) % 170}" r="${index % 3 ? 0.9 : 1.6}" fill="#fff" opacity="${0.35 + (index % 4) * 0.15}"/>`).join('');
  const pine = (x, y, scale, colour) =>
    `<path transform="translate(${x} ${y}) scale(${scale})" fill="${colour}" d="M0 0 L-16 34 H-6 L-22 62 H-8 L-28 96 H28 L8 62 H22 L6 34 H16 Z M-4 96 h8 v14 h-8z"/>`;
  const sky = (a, b, c) =>
    `<defs><linearGradient id="bnsky-${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#bnsky-${key})"/>`;  // the id includes the season so several banners on one page don't share a sky
  const S = {
    winter: () =>
      sky('#071423', '#0f2c40', '#1c4a5e') + stars(60) +
      `<path d="M0 90 C200 40 380 120 600 70 S1000 30 1200 80 V130 C1000 80 800 150 600 115 S200 90 0 140Z" fill="#7ff0c8" opacity=".16"/>` +
      `<path d="M0 60 C240 20 420 90 640 50 S1020 10 1200 50 V85 C980 50 780 110 600 80 S220 60 0 100Z" fill="#8fd3f0" opacity=".14"/>` +
      `<path d="M0 230 C180 200 320 215 470 205 S800 180 960 200 1150 190 1200 196 V300 H0Z" fill="#c9e6f2"/>` +
      `<path d="M0 255 C220 235 420 250 640 238 S1000 230 1200 242 V300 H0Z" fill="#e9f6fb"/>` +
      pine(980, 120, 0.9, '#123447') + pine(1040, 140, 0.7, '#173d52') + pine(1110, 110, 1, '#0f2c3d') + pine(900, 150, 0.6, '#1b4459') +
      `<circle cx="1050" cy="70" r="26" fill="#eaf7ff" opacity=".9"/>` +
      bannerFall('<circle r="2.2" fill="COL"/>', ['#ffffff', '#dff2fb'], 70),
    lunar: () =>
      sky('#2a0707', '#5a1010', '#8c2a12') + stars(30) +
      [0, 1, 2, 3, 4, 5].map(index => `<g transform="translate(${720 + index * 80} ${40 + (index % 2) * 30})"><line y1="-40" y2="0" stroke="#e8b04a" stroke-width="1.5"/><ellipse cy="22" rx="20" ry="24" fill="#e33a2a"/><rect x="-8" y="-4" width="16" height="6" fill="#e8b04a"/><rect x="-8" y="44" width="16" height="6" fill="#e8b04a"/><line y1="50" y2="66" stroke="#e8b04a"/></g>`).join('') +
      [[200, 70], [420, 50], [560, 100]].map(([x, y]) => `<g transform="translate(${x} ${y})" stroke="#f5c96a" stroke-width="2" opacity=".7">${Array.from({ length: 12 }, (_, index) => `<line x2="${Math.cos(index * 0.52) * 34}" y2="${Math.sin(index * 0.52) * 34}"/>`).join('')}</g>`).join('') +
      `<path d="M0 250 L120 230 L200 240 L320 215 L420 238 L560 220 L700 246 L860 225 L1000 240 L1200 222 V300 H0Z" fill="#1d0505"/>`,
    spring: () =>
      sky('#f6c8d6', '#fbe3ea', '#fff4e8') +
      `<circle cx="1000" cy="80" r="40" fill="#fff6dc" opacity=".9"/>` +
      `<path d="M0 240 C200 210 360 230 560 215 S940 200 1200 222 V300 H0Z" fill="#a9d39a"/><path d="M0 268 C260 250 520 262 760 252 S1060 248 1200 256 V300 H0Z" fill="#8cc27e"/>` +
      `<path d="M1200 0 C1080 40 1010 90 960 160 M1100 30 C1060 70 1060 100 1080 130 M1020 110 C980 120 950 150 940 180" stroke="#6b4a3a" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      Array.from({ length: 30 }, (_, index) => `<circle cx="${940 + ((index * 47) % 260)}" cy="${10 + ((index * 29) % 170)}" r="${10 + (index % 4) * 4}" fill="${index % 2 ? '#f7a8c4' : '#fbd0de'}" opacity=".9"/>`).join('') +
      bannerFall('<ellipse rx="4" ry="2.4" fill="COL"/>', ['#f7a8c4', '#fde1ea'], 45),
    summer: () =>
      sky('#3b1d4a', '#c4583a', '#f4b25c') +
      `<circle cx="880" cy="250" r="110" fill="#ffd27a" opacity=".85"/>` +
      `<path d="M0 40 Q300 80 600 40 T1200 40" stroke="#2b1630" stroke-width="2" fill="none"/>` +
      Array.from({ length: 14 }, (_, index) => `<circle cx="${40 + index * 86}" cy="${48 + Math.sin(index / 2.2) * 18}" r="8" fill="${['#ffd166', '#ef476f', '#06d6a0', '#ffb703'][index % 4]}"/>`).join('') +
      `<path d="M0 260 L80 200 L160 260 Z M150 260 L250 180 L350 260 Z M880 260 L980 190 L1080 260 Z M1040 260 L1120 210 L1200 260 Z" fill="#2b1630"/><rect y="258" width="1200" height="42" fill="#2b1630"/>`,
    hallow: () =>
      sky('#0b0614', '#1f0f33', '#3a1a3f') + stars(40) +
      `<circle cx="960" cy="110" r="70" fill="#f3e6c4"/><circle cx="985" cy="95" r="70" fill="#1f0f33" opacity=".15"/>` +
      `<path d="M120 300 C130 220 110 170 70 130 M115 230 C150 190 190 180 220 150 M100 190 C70 170 40 175 20 160" stroke="#0a0510" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      [[700, 80], [760, 120], [830, 70], [1100, 160]].map(([x, y]) => `<path transform="translate(${x} ${y})" fill="#0a0510" d="M0 0 C-8 -10 -20 -10 -28 -2 C-20 -4 -14 0 -10 6 C-6 2 -2 2 0 6 C2 2 6 2 10 6 C14 0 20 -4 28 -2 C20 -10 8 -10 0 0Z"/>`).join('') +
      `<path d="M0 262 H1200 V300 H0Z" fill="#0a0510"/>` +
      [300, 360, 420, 520].map((entry, index) => `<path transform="translate(${entry} ${246 - index % 2 * 6})" d="M0 16 V0 A14 14 0 0 1 28 0 V16Z" fill="#160b22"/>`).join('') +
      `<rect y="215" width="1200" height="60" fill="#c9b6e8" opacity=".08"/>`,
    harvest: () =>
      sky('#2a1408', '#7a3a12', '#d9852f') +
      `<circle cx="760" cy="110" r="64" fill="#ffb347" opacity=".9"/>` +
      `<path d="M0 220 C260 190 500 215 760 196 S1100 186 1200 200 V300 H0Z" fill="#5c3410"/><path d="M0 250 C300 232 640 252 940 236 S1150 236 1200 240 V300 H0Z" fill="#3e2109"/>` +
      Array.from({ length: 18 }, (_, index) => `<path transform="translate(${30 + index * 66} ${238 + (index % 3) * 6})" d="M0 0 V-26 M-6 -18 L0 -26 L6 -18" stroke="#e0a446" stroke-width="2" fill="none"/>`).join('') +
      `<g transform="translate(980 200)" fill="#1e0f04"><rect x="-3" y="-60" width="6" height="64"/><rect x="-34" y="-46" width="68" height="5"/><circle cy="-70" r="12"/><path d="M-14 -80 H14 L8 -92 H-8Z"/></g>` +
      bannerFall('<path d="M0 -5 C4 -2 4 2 0 5 C-4 2 -4 -2 0 -5Z" fill="COL"/>', ['#e0a446', '#c4572a', '#f2c46a'], 40),
    none: () =>
      sky('#060a12', '#14202e', '#26304a') + stars(55) +
      `<circle cx="1060" cy="80" r="40" fill="#e8e2d0" opacity=".9"/>` +
      `<path d="M700 300 V170 h20 v-40 l10 -30 l10 30 v40 h30 v-70 l14 -44 l14 44 v70 h30 v-30 l10 -26 l10 26 v30 h20 V170 h18 v-24 l9 -22 l9 22 v24 h16 V300Z" fill="#0b0f18"/>` +
      `<path d="M0 250 C200 230 420 246 640 236 S1000 226 1200 240 V300 H0Z" fill="#0d1320"/>` +
      `<rect y="210" width="1200" height="70" fill="#9fb3d9" opacity=".07"/>`
  };
  // detail: the back layer goes just after the sky, the front layer in front of the scene but behind the falling bits
  const [back, front] = bannerExtra(key);
  let base = (S[key] || S.none)();
  const afterSky = base.indexOf('/>', base.indexOf('url(#bnsky')) + 2; // just after the sky
  base = base.slice(0, afterSky) + back + base.slice(afterSky);
  const cut = base.indexOf('<g class="bnfall"');
  base = cut < 0 ? base + front : base.slice(0, cut) + front + base.slice(cut);
  return `<svg class="bnsvg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}</svg>`;
}
// The banner itself: scene, season name, a short line and the dates.
function seasonBanner() {
  const all = window.NWSEASONS || [],
    cur = window.NWSEASON || null,
    key = cur ? cur.k : 'none',
    [title, line] = BANNER_TXT[key] || BANNER_TXT.none;
  const now = new Date();
  let chips = '';
  if (cur) {
    const end = bannerNext(cur.to, now),
      left = bannerDays(end);
    chips += `<span class="bnchip">Until ${bannerDate(end)}${left ? ` &middot; ${left} day${left === 1 ? '' : 's'} left` : ' &middot; last day'}</span>`;
  }
  const next = all
    .filter(entry => !cur || entry.k !== cur.k)
    .map(entry => ({ s: entry, t: bannerNext(entry.from, now) }))
    .sort((first, second) => first.t - second.t)[0];
  if (next) chips += `<span class="bnchip dim">Next: ${esc(next.s.n)} in ${bannerDays(next.t)} days</span>`;
  // your own picture (nw-site/banners/<season>.webp, e.g. winter.webp or none.webp) goes over the drawn scene; if the file isn't there it quietly removes itself
  const pic = `<img class="bnimg" src="banners/${key}.webp" alt="" loading="lazy" onerror="this.remove()">`;
  return `<div class="banner bn-${key}${bannerFirstVisit() ? ' bnwelcome' : ''}${timerRingsHTML() ? ' hasrings' : ''}">${bannerScene(key)}${pic}${timerRingsHTML()}<div class="bntext">
    <span class="bnkick">${cur ? 'Seasonal look' : 'Season 10'}</span>
    <h2 class="bntitle">${esc(title)}</h2>
    <p class="bnline">${esc(line)}</p>
    <div class="bnchips">${chips}</div>
  </div></div>`;
}

// Countdown rings: set them up in Admin > Timers (timers.js). These are shared time helpers.
const DAY_MS = 864e5;
const HOUR_MS = 60 * 60 * 1000;
const now = Date.now(); // when the page was opened
const start = Date.UTC(2026, 11, 1);

// A date and time in the visitor's own time, e.g. "4 Dec 2026, 14:00 GMT"
const formatLocalDateTime = timestamp =>
  new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  }).format(new Date(timestamp));

// True only the first time the home page is shown in this browser tab, so the banner fades in once.
function bannerFirstVisit() {
  try {
    if (sessionStorage.getItem('nw_bnseen')) return false;
    sessionStorage.setItem('nw_bnseen', '1');
    return true;
  } catch (error) {
    return false;
  }
}

/* ---------- boss pages: a coloured strip with the boss's weaknesses as badges ---------- */
const DMG_COL = {
  slash: '#c9ced6', thrust: '#d9a441', strike: '#b08a62', fire: '#e8673a', ice: '#7cc7e8',
  nature: '#6abf69', lightning: '#f2d14a', void: '#9b6bd6', arcane: '#6f8bff', corruption: '#b04a8a'
};
// The strip shown above a boss note (empty for other pages).
function bossStrip(notePath, m) {
  if (!notePath.startsWith(TOP_BOSSES + '/') || notePath.split('/').length < 3) return '';
  const q = kv(m.body),
    plain = text => stripTags(inline(String(text || ''))).replace(/\*\*/g, '').trim();
  const weak = plain(q['Weak to (guide)'])
    .replace(/\(.*?\)/g, '')
    .split(/,|\band\b/)
    .map(part => part.trim())
    .filter(part => DMG_COL[part.toLowerCase()]);
  const col = weak.length ? DMG_COL[weak[0].toLowerCase()] : 'var(--gold)';
  const facts = [
    ['Expedition', plain(q.Expedition).replace(/\(.*?\)/, '').trim()],
    ['Type', plain(q['Type (guide)'])],
    ['Level', plain(q['Level (normal)'])]
  ].filter(([, value]) => value && !/not shown/i.test(value));
  return `<div class="bossstrip" style="--boss:${col}"><div class="bsweak"><span class="bslab">Weak to</span>${weak.length ? weak.map(entry => `<span class="dmgb" style="--dmg:${DMG_COL[entry.toLowerCase()]}">${esc(entry)}</span>`).join('') : '<span class="dimtx">not known</span>'}</div><div class="bsfacts">${facts.map(([key, value]) => `<span><b>${key}</b> ${esc(value)}</span>`).join('')}</div></div>`;
}

/* ---------- build browser cards: role colour and the build's two weapons ---------- */
const ROLE_COL = { tank: '#5b8def', bruiser: '#e8823a', melee: '#d9534f', ranged: '#6abf69', healer: '#4fc3a1', caster: '#9b6bd6' };
const WEAP_PIC = {};
// A picture for a weapon type (a top crafted item of that type), from the item sprite sheets.
function weaponPic(tag) {
  if (!ITEMDB) return '';
  const text = tag === 'sword-and-shield' ? 'Sword' : tag.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join(' ');
  if (!(text in WEAP_PIC)) {
    const items = ITEMDB.items.filter(item => item.s === 'Weapon' && item.t && item.t.toLowerCase() === text.toLowerCase() && item.x >= 0);
    const best = items.filter(item => item.r === 'Crafting').sort((first, second) => second.g - first.g)[0] || items.sort((first, second) => second.g - first.g)[0];
    WEAP_PIC[text] = best ? itemIcon(best, 30).replace('class="iic', `title="${esc(text)}" class="iic`) : '';
  }
  return WEAP_PIC[text];
}

function homeHero() {
  const again = recent
    .filter(entry => NAMES[entry] && entry !== ((typeof SITE !== 'undefined' && SITE.start) || 'New World Home'))
    .slice(0, 5);
  return `<section class="hero">
    ${seasonBanner()}
    <h1>Azoth Vault</h1>
    <p class="sub">Builds, bosses, raids and gear for Season 10, worked out from the game's own data.</p>
    ${timerLines()}
    <div class="tools">
      <button class="tool" data-view="items">${ui('items', 'ti')}<b>Find an item</b><span>Search every weapon, armour piece and perk.</span></button>
      <button class="tool" data-view="gear">${ui('gear', 'ti')}<b>Build a loadout</b><span>Plan gear, perks and attributes, then share it.</span></button>
      <button class="tool" data-view="calc">${ui('calc', 'ti')}<b>Work out damage</b><span>Real hits and health for your build, against raid bosses too.</span></button>
      <button class="tool" data-view="craft">${ui('recipe', 'ti')}<b>Look up a recipe</b><span>Every recipe, with a shopping list.</span></button>
      <button class="tool maptile" data-view="map"><b>Map of Aeternum</b><span>Where to find ores, named monsters, places and chests, with coordinates you can search.</span></button>
      ${curSeason() && curSeason().front ? `<button class="tool seasontile" data-note="${esc(curSeason().front)}"><b>Current season: ${esc(curSeason().name)}</b><span>What changed this season: patch notes, sets, sockets and more (${curSeason().count} pages, also under Current season in the menu).</span></button>` : ''}
    </div>
    <section class="annc" id="annc" aria-label="Announcements from our Discord" hidden></section>
    ${again.length ? `<p class="again">Carry on reading: ${again.map(entry => `<a href="#" data-note="${esc(entry)}">${esc(label(entry))}</a>`).join('')}</p>` : ''}
  </section>`;
}
/* ---------- announcements: the latest posts from the Discord channel picked on Admin > Discord bot ----------
   The helper (worker /announcements) reads the channel with the bot and keeps a copy for 5 minutes; this asks it at
   most every 2 minutes per visit. Nothing shows if no channel is picked, the helper is unreachable or there are no posts.
   Everything from Discord is treated as plain text: it's escaped first, then only a few safe bits of Discord
   formatting are turned back on (bold, italics, underline, strikethrough, code, links to http(s) addresses). */
// The links next to the Announcements heading ("From Project Azoth and NW Buddies"): server invite links, so
// they work for everyone (people not in the server get Discord's "Join" screen; members go straight in).
// Edit or add entries here.
const ANNC_LINKS = [
  ['Project Azoth', 'https://discord.gg/Ya8xM2NaGf'], // Project Azoth invite
  ['NW Buddies', 'https://discord.gg/w3DBVkbB6U'] // NW Buddies invite
];
// Discord's logo, small, for the link buttons
const DISCORD_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.4C.6 9 -.3 13.6.2 18.1a19.8 19.8 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.7 19.7 0 0 0 6-3c.6-5.2-.9-9.8-3.5-13.7zM8.5 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm7 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z"/></svg>';
let ANNC = null; // { t: when fetched, d: the helper's reply }
let ANNCMORE = false; // "Show more" pressed
async function loadAnnouncements() {
  const box = document.getElementById('annc');
  const worker = typeof CFG !== 'undefined' && CFG && CFG.worker;
  if (!box || !worker) return;
  if (!ANNC || Date.now() - ANNC.t > 120000) {
    try {
      const reply = await fetch(String(worker).replace(/\/$/, '') + '/announcements', { cache: 'no-cache' }); // always ask the helper (it keeps its own copy), so an Admin change shows at once
      ANNC = { t: Date.now(), d: reply.ok ? await reply.json() : { items: [] } };
    } catch (error) {
      ANNC = { t: Date.now(), d: { items: [] } };
    }
  }
  const again = document.getElementById('annc'); // the page may have been redrawn while waiting
  if (!again) return;
  const items = (ANNC.d && Array.isArray(ANNC.d.items) && ANNC.d.items) || [];
  if (!items.length) {
    again.hidden = true;
    return;
  }
  again.innerHTML = anncHTML(ANNC.d, items);
  again.hidden = false;
  const more = again.querySelector('[data-anncmore]');
  if (more)
    more.onclick = () => {
      ANNCMORE = !ANNCMORE;
      loadAnnouncements();
    };
}
// Discord message text -> safe HTML (escaped first; then bold, italics, underline, strikethrough, code and links).
function anncText(text) {
  let h = esc(String(text || '').replace(/\n{3,}/g, '\n\n'));
  h = h
    .replace(/```([\s\S]*?)```/g, (m, code) => `<pre>${code.replace(/^\w*\n/, '')}</pre>`)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/^#{1,3} (.+)$/gm, '<b class="annh">$1</b>') // Discord headings
    .replace(/^-# (.+)$/gm, '<small>$1</small>') // Discord small text
    .replace(/^(?:-|\*) (.+)$/gm, '&bull; $1')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/__([^_\n]+)__/g, '<u>$1</u>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/~~([^~\n]+)~~/g, '<s>$1</s>')
    .replace(/\|\|([^|\n]+)\|\|/g, '<span class="annspoil" tabindex="0">$1</span>');
  // [label](https://...) and bare https:// links. Text was escaped, so a URL can't break out of the attribute.
  h = h.replace(/\[([^\]\n]{1,100})\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>');
  h = h.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener nofollow">$2</a>');
  // a blank line between paragraphs becomes a small gap; headings already start on their own line
  return h
    .replace(/\n\n/g, '<br><span class="anngap"></span>')
    .replace(/\n/g, '<br>')
    .replace(/(<br>)+(<b class="annh">)/g, '$2')
    .replace(/(<\/b>)<br>(?=<br>|<span class="anngap">)/g, '$1');
}
// "3 hours ago", "2 days ago", then a date.
function anncWhen(iso) {
  const t = Date.parse(iso);
  if (!t) return '';
  const mins = Math.round((Date.now() - t) / 60000);
  if (mins < 60) return mins <= 1 ? 'just now' : mins + ' minutes ago';
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : hours + ' hours ago';
  const days = Math.round(hours / 24);
  if (days < 7) return days === 1 ? 'yesterday' : days + ' days ago';
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
// The announcements box: newest first, 3 shown (6 after "Show more").
function anncHTML(data, items) {
  const shown = items.slice(0, ANNCMORE ? 6 : 3);
  const card = item => {
    const pics = (item.images || []).filter(url => /^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//.test(url));
    const embeds = (item.embeds || [])
      .map(
        embed =>
          `<div class="annemb">${embed.title ? `<b>${embed.url && /^https:\/\//.test(embed.url) ? `<a href="${esc(embed.url)}" target="_blank" rel="noopener nofollow">${esc(embed.title)}</a>` : esc(embed.title)}</b>` : ''}${embed.text ? `<p>${anncText(embed.text)}</p>` : ''}${embed.image && /^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//.test(embed.image) ? `<img src="${esc(embed.image)}" alt="" loading="lazy">` : ''}</div>`
      )
      .join('');
    return `<article class="anncard">
      <div class="annhd">${item.avatar && /^https:\/\/cdn\.discordapp\.com\//.test(item.avatar) ? `<img class="annav" src="${esc(item.avatar)}" alt="" loading="lazy">` : '<span class="annav"></span>'}
        <b>${esc(item.author || 'Announcement')}</b><time datetime="${esc(item.t || '')}" title="${esc(item.t ? new Date(item.t).toLocaleString() : '')}">${esc(anncWhen(item.t))}${item.edited ? ' (edited)' : ''}</time></div>
      ${item.text ? `<div class="anntx">${anncText(item.text)}</div>` : ''}
      ${embeds}
      ${pics.length ? `<div class="annpics">${pics.map(url => `<a href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(url)}" alt="Picture from the announcement" loading="lazy"></a>`).join('')}</div>` : ''}
      ${item.link && /^https:\/\/discord\.com\/channels\//.test(item.link) ? `<a class="annlink" href="${esc(item.link)}" target="_blank" rel="noopener">Open in Discord</a>` : ''}
    </article>`;
  };
  const links = ANNC_LINKS.map(
    ([name, url]) => `<a class="annjoin" href="${esc(url)}" target="_blank" rel="noopener">${DISCORD_SVG}${esc(name)}</a>`
  );
  // "From A and B" (or "From A, B and C")
  const from = links.length > 1 ? links.slice(0, -1).join(', ') + ' <span class="dimtx"><h4>and</h4></span> ' + links[links.length - 1] : links.join('');
  return `<div class="annhead"><h2>Announcements</h2><span class="annfrom"><span class="dimtx"><h4>From</h4></span> ${from}</span></div>
    <div class="anngrid">${shown.map(card).join('')}</div>
    ${items.length > 3 ? `<button class="mini" data-anncmore>${ANNCMORE ? 'Show fewer' : 'Show more'}</button>` : ''}`;
}
/* ---------- browser history: every page you open is a step, so the browser's Back and Forward buttons move through the site ---------- */
let NAVD = 0; // how many site pages deep this tab's history is
// Change the address bar (with or without a history entry).
function navWrite(url, st, push) {
  try {
    if (push && current) {
      NAVD = ((history.state && history.state.nwd) || 0) + 1;
      history.pushState({ nw: 1, nwd: NAVD, ...st }, '', url);
    } else history.replaceState({ nw: 1, nwd: (history.state && history.state.nwd) || 0, ...st }, '', url);
  } catch (error) {}
  backState();
}
// The site's Back button.
function goBack() {
  if (history.state && history.state.nwd > 0) history.back();
  else {
    const view = hist.pop();
    if (view) view.kind === 'note' ? openNote(view.name, false) : openView(view.v, false);
  }
}
// Enable or disable the Back button.
function backState() {
  const button = document.getElementById('back');
  if (!button) return;
  const can = (history.state && history.state.nwd > 0) || hist.length > 0;
  button.disabled = !can;
  button.title = can
    ? "Back to the previous page (or use your browser's Back button)"
    : 'Nothing to go back to yet';
}
// Open whatever the #address points at (a page, a view, a shared loadout, a recipe ...).
function routeHash(text) {
  if (text.startsWith('craft=')) {
    CQ.sel = decodeURIComponent(text.slice(6));
    CQ.all = true;
    openView('craft', false);
    return true;
  }
  if (
    [
      'builds',
      'bosses',
      'calc',
      'gear',
      'items',
      'myloadouts',
      'review',
      'admin',
      'craft',
      'weight',
      'trophyplanner',
      'favs',
      'feedback',
      'editor',
      'changelog',
      'tslevel',
      'map'
    ].includes(text)
  ) {
    openView(text, false);
    return true;
  }
  const hit = Object.keys(NAMES).find(key => slug(key) === text);
  if (hit) {
    openNote(hit, false);
    return true;
  }
  return false;
}
window.addEventListener('popstate', event => {
  if (typeof NAMES === 'undefined' || !Object.keys(NAMES).length) return;
  const view = event.state;
  if (view && view.nw) {
    if (hist.length) hist.pop();
    view.kind === 'note' ? openNote(view.name, false) : openView(view.v, false);
  } else routeHash((location.hash || '').replace('#', ''));
  backState();
});
// Close the builder's slot popup. Typing in it and then leaving would make the browser send a late "changed" event
// while the popup is being removed, which used to run the item change twice; GM_CLOSING tells that handler to skip it.
let GM_CLOSING = false;
function closeGModal() {
  const gm = [...document.querySelectorAll('body > .gmodal')];
  if (!gm.length || GM_CLOSING) return;
  GM_CLOSING = true;
  try {
    const a = document.activeElement;
    if (a && gm.some(entry => entry.contains(a))) a.blur();
    gm.forEach(entry => entry.isConnected && entry.remove());
  } finally {
    GM_CLOSING = false;
  }
}
// Show a vault page.
function openNote(name, push = true) {
  closeGModal(); // close the builder's slot popup when leaving
  const notePath = NAMES[name];
  if (!notePath) return;
  if (push && current && current.kind === 'note' && current.name === name) push = false; // clicking the page you're on isn't a new step
  if (push && current) hist.push(current);
  current = { kind: 'note', name };
  recent = [name, ...recent.filter(entry => entry !== name)].slice(0, 12);
  LS.set('nw_recent', recent);
  const note = META[notePath],
    pinned = pins.includes(name);
  if (
    /Game Data\/|Housing\//.test(notePath) &&
    typeof loadCrafting === 'function' &&
    typeof CR !== 'undefined' &&
    !CR
  )
    loadCrafting().then(() => {
      if (current && current.kind === 'note' && current.name === name) openNote(name, false);
    });
  const sib = siblings(notePath),
    position = sib.indexOf(notePath);
  const prev = position > 0 ? META[sib[position - 1]].name : null,
    next = position < sib.length - 1 ? META[sib[position + 1]].name : null;
  const heads = [...note.body.matchAll(/^##\s+(.*)$/gm)].map(entry => entry[1]);
  const toc =
    heads.length > 2
      ? `<aside class="toc"><div class="tl">On this page</div>${heads.map(head => `<a href="#" data-anchor="${esc(slug(head))}">${inline(head)}</a>`).join('')}</aside>`
      : '';
  const homeName =
    typeof SITE !== 'undefined' && SITE.start && NAMES[SITE.start] ? SITE.start : 'New World Home';
  const isHome = name === homeName;
  document.getElementById('main').classList.toggle('home', isHome);
  document.getElementById('main').innerHTML =
    (isHome ? homeHero() : '') +
    `<div class="crumb"><span>${esc(sectionOf(notePath))}${note.folder.includes('/') ? ' &rsaquo; ' + esc(label(note.folder.split('/').slice(1).join(' / '))) : ''}</span>
       ${typeof canWrite === 'function' && canWrite() ? (note.custom ? `<button class="pin" data-editpage="${esc(note.cid)}">&#9998; Edit</button>` : `<button class="pin" data-noteedit="${esc(name)}">&#9998; Edit</button>`) : ''}
       ${typeof edCanEdit === 'function' && edCanEdit(name) ? `<button class="pin" data-edsug="${esc(name)}">&#9998; Suggest a change</button>` : ''}
       ${typeof favBtn === 'function' ? favBtn('note', name, 'pin') : ''}</div>
     ${typeof editedBanner === 'function' ? editedBanner(name) : ''}
     <div class="cols">${toc}<article>${bossStrip(notePath, note)}${md(note.body)}
       <div class="pager">${prev ? `<button class="pg" data-note="${esc(prev)}">&larr; ${esc(label(prev))}</button>` : '<span></span>'}
         ${next ? `<button class="pg" data-note="${esc(next)}">${esc(label(next))} &rarr;</button>` : '<span></span>'}</div>
       ${note.custom && typeof canWrite === 'function' && canWrite() ? `<div class="addbar"><button class="mini" data-editpage="${esc(note.cid)}">&#9998; Edit this page</button></div>` : ''}
       ${!note.custom && typeof addendumHTML === 'function' ? addendumHTML(name) : ''}
       ${note.source ? `<div class="srcline">Source: ${esc(note.source)}</div>` : ''}
       ${typeof talkSlot === 'function' && notePath.startsWith(TOP_BUILDS + '/') && /\n## Full loadout/.test('\n' + note.body) ? talkSlot('note:' + name, name) : ''}
       ${typeof openFeedback === 'function' && !isHome ? `<div class="fbline">Spotted something wrong or out of date on this page? <a href="#" data-fbopen="problem">Report it</a> &middot; <a href="#" data-fbopen="idea">Suggest an idea</a></div>` : ''}</article></div>`;
  window.scrollTo(0, 0);
  navWrite('#' + slug(name), { kind: 'note', name }, push);
  const pb0 = document.querySelector('.crumb .pin');
  if (pb0) pb0.style.marginLeft = 'auto';
  if (!isHome && heads.length > 2) foldSections(document.querySelector('#main article'));
  if (isHome) loadAnnouncements(); // latest Discord announcements, if a channel is picked
  if (typeof talkMount === 'function') talkMount(document.getElementById('main'));
}
/* pages with an "On this page" list: each ## section folds shut, click its heading to open it */
function foldSections(art) {
  if (!art) return;
  let body = null,
    n = 0;
  for (const element of [...art.children]) {
    if (element.matches('.pager,.addbar,.mine,.srcline,.fbline,.talk')) break;
    if (element.tagName === 'H2') {
      const sec = document.createElement('section');
      sec.className = 'sec';
      body = document.createElement('div');
      body.className = 'secb';
      body.setAttribute('hidden', 'until-found');
      element.before(sec);
      sec.append(element, body);
      element.classList.add('sech');
      element.tabIndex = 0;
      element.setAttribute('role', 'button');
      element.setAttribute('aria-expanded', 'false');
      body.addEventListener('beforematch', () => openSec(sec, true)); // the browser's own find (Ctrl+F) opens the section it finds text in
      n++;
      continue;
    }
    if (body) body.append(element);
  }
  if (!n) return;
  art.querySelectorAll('section.sec').forEach(sec => {
    const button = sec.querySelector('.secb');
    const c =
      button.querySelectorAll('tbody tr').length ||
      button.querySelectorAll(':scope > ul > li, :scope > ol > li').length;
    if (c > 1) sec.firstElementChild.insertAdjacentHTML('beforeend', `<span class="seccnt">${c}</span>`);
  });
  const bar = document.createElement('div');
  bar.className = 'secbar';
  bar.innerHTML = `<button class="mini" data-secall="1">Open all sections</button>`;
  art.querySelector('section.sec').before(bar);
}
// Scroll to and open a folded section on a page.
function openSec(sec, o) {
  if (!sec) return;
  const h = sec.firstElementChild,
    button = sec.querySelector('.secb');
  if (sec.dataset && sec.dataset.gf) {
    try {
      const data = JSON.parse(localStorage.getItem('nw_gearfold') || '{}');
      data[sec.dataset.gf] = !!o;
      localStorage.setItem('nw_gearfold', JSON.stringify(data));
    } catch (error) {}
  }
  if (o) button.removeAttribute('hidden');
  else button.setAttribute('hidden', 'until-found');
  sec.classList.toggle('open', o);
  h.setAttribute('aria-expanded', o);
  const all = document.querySelector('[data-secall]');
  if (all) {
    const any = [...document.querySelectorAll('section.sec')].some(select => !select.classList.contains('open'));
    all.textContent = any ? 'Open all sections' : 'Close all sections';
  }
}
// Show one of the site's own pages (builder, calculator, admin ...).
function openView(value, push = true) {
  closeGModal(); // close the builder's slot popup when leaving
  if (value === 'review') value = 'admin';
  // editors (not the owner) get an Admin page with one section: suggesting changes in their area
  if (
    value === 'admin' &&
    typeof ED !== 'undefined' &&
    !(typeof OWNER !== 'undefined' && OWNER && OWNER.owner) &&
    (ED.roles.length || ED.loading)
  )
    value = 'editor';
  const same = current && current.kind === 'view' && current.v === value; // a re-render of the page you're on keeps your scroll position
  if (push && same) push = false;
  if (push && current) hist.push(current);
  current = { kind: 'view', v: value };
  document.getElementById('main').classList.remove('home');
  document.getElementById('main').innerHTML =
    value === 'builds'
      ? viewBuilds()
      : value === 'calc'
        ? viewCalc()
        : value === 'gear'
          ? viewGear()
          : value === 'items'
            ? viewItems()
            : value === 'myloadouts'
              ? viewMyLo()
              : value === 'admin'
                ? viewReview()
                : value === 'craft'
                  ? viewCraft()
                  : value === 'weight'
                    ? viewWeight()
                    : value === 'trophyplanner'
                      ? viewTrophies()
                      : value === 'favs'
                        ? viewFavs()
                        : value === 'feedback'
                          ? viewFeedback()
                          : value === 'editor'
                            ? viewEditor()
                            : value === 'changelog'
                              ? viewChangelog()
                              : value === 'tslevel'
                                ? viewTS()
                                : value === 'map'
                                  ? viewMap()
                                : viewBosses();
  if (value === 'items') itemsEvents();
  if (value === 'calc') calcEvents();
  if (value === 'gear') gearEvents();
  if (value === 'myloadouts') myLoEvents();
  if (value === 'admin') reviewEvents();
  if (value === 'craft') craftEvents();
  if (value === 'weight') weightEvents();
  if (value === 'trophyplanner') trophyEvents();
  if (value === 'favs') favsEvents();
  if (value === 'feedback') feedbackEvents();
  if (value === 'editor') editorEvents();
  if (value === 'tslevel') tsEvents();
  if (value === 'map') mapEvents();
  if (!same) window.scrollTo(0, 0);
  navWrite('#' + value, { kind: 'view', v: value }, push);
  const checkbox = document.getElementById('clearf');
  if (checkbox)
    checkbox.onclick = () => {
      filt = { role: new Set(), mode: new Set(), weapon: new Set(), raid: new Set() };
      bstep = 'pick';
      bq = '';
      openView('builds', false);
    };
  document.querySelectorAll('details[data-bdd]').forEach(box => {
    box.ontoggle = () => (box.open ? bopen.add(box.dataset.bdd) : bopen.delete(box.dataset.bdd));
  });
  const bqBox = document.getElementById('bq');
  if (bqBox)
    bqBox.oninput = () => {
      bq = bqBox.value.trim();
      if (bq) bstep = 'list';
      openView('builds', false);
      // the page was redrawn, so put the cursor back in the (new) box at the end of the text
      const again = document.getElementById('bq');
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    };
}

/* ---------- copies: a site running from another address says where the original is, and tells the helper ---------- */
const AZV_MARK = 'azv-2ue53jgfm6';
(function () {
  const text = location.hostname.toLowerCase();
  const ok =
    text === 'azothvault.com' ||
    text === 'www.azothvault.com' ||
    text === 'project-azoth-vault.pages.dev' ||
    text.endsWith('.project-azoth-vault.pages.dev') ||
    text === 'localhost' ||
    text === '127.0.0.1' ||
    text === '[::1]' ||
    text === 'noxieproxie.github.io';
  if (ok) return;
  try {
    if (location.protocol.startsWith('http'))
      new Image().src =
        'https://nw-vault-helper.volatilenox64.workers.dev/seen?m=' + AZV_MARK + '&t=' + Date.now();
  } catch (error) {}
  const show = () => {
    if (document.getElementById('azvcopy')) return;
    const element = document.createElement('div');
    element.id = 'azvcopy';
    element.innerHTML =
      'This is a copy of <b>Azoth Vault</b>. The original, kept up to date, is at <a href="https://azothvault.com/" rel="noopener">azothvault.com</a>';
    element.style.cssText =
      'position:fixed;left:0;right:0;bottom:0;z-index:300;background:#d9a84e;color:#111;font:600 15px/1.4 system-ui,sans-serif;padding:10px 16px;text-align:center';
    element.querySelector('a').style.cssText = 'color:#111;text-decoration:underline';
    document.body.appendChild(element);
  };
  document.body ? show() : addEventListener('DOMContentLoaded', show);
})();

/* ---------- phones: the Menu button ---------- */
function setNav(open) {
  document.body.classList.toggle('navopen', open);
  const button = document.getElementById('navbtn');
  if (button) button.setAttribute('aria-expanded', open);
  if (open) {
    document.documentElement.style.setProperty(
      '--hdr0',
      Math.round(document.querySelector('header .bar1').getBoundingClientRect().bottom) + 'px'
    );
    window.scrollTo(0, 0);
  }
}
(function () {
  const bar = document.querySelector('header .bar1');
  if (!bar || document.getElementById('navbtn')) return;
  const button = document.createElement('button');
  button.id = 'navbtn';
  button.type = 'button';
  button.setAttribute('aria-controls', 'topnav');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<span class="bars" aria-hidden="true"></span>Menu';
  button.onclick = event => {
    event.stopPropagation();
    setNav(!document.body.classList.contains('navopen'));
  };
  const acct = document.getElementById('acct');
  bar.insertBefore(button, acct || null);
  const element = document.getElementById('q');
  if (element && matchMedia('(pointer:coarse)').matches) element.placeholder = 'Search everything…';
  addEventListener('popstate', () => setNav(false));
  if (element) element.addEventListener('focus', () => setNav(false));
})();
/* phones: hover text (gem names and so on) shows on tap */
document.addEventListener(
  'click',
  event => {
    document.querySelectorAll('.taptip').forEach(innerElement => innerElement.remove());
    if (!matchMedia('(hover:none)').matches) return;
    const element = event.target.closest('.gci[title]');
    if (!element) return;
    const tip = document.createElement('div');
    tip.className = 'taptip';
    tip.textContent = element.getAttribute('title');
    document.body.appendChild(tip);
    const rect = element.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, rect.left + rect.width / 2 - w / 2)) + 'px';
    tip.style.top = (rect.top > h + 16 ? rect.top - h - 8 : rect.bottom + 8) + 'px';
    setTimeout(() => tip.remove(), 4000);
  },
  true
);
addEventListener('scroll', () => document.querySelectorAll('.taptip').forEach(element => element.remove()), {
  passive: true
});

/* ---------- events ---------- */
document.addEventListener('click', event => {
  const element = event.target.closest('.drop > .nb');
  if (element) {
    const innerElement = element.parentElement;
    const was = innerElement.classList.contains('open');
    document.querySelectorAll('.drop').forEach(element16 => element16.classList.remove('open'));
    if (!was) {
      innerElement.classList.add('open');
      const hb = document.querySelector('header').getBoundingClientRect().bottom;
      document.documentElement.style.setProperty('--hdr', Math.round(hb) + 'px');
      // open the section that holds the page you're reading, and mark that page
      innerElement.querySelectorAll('.mi.cur').forEach(element16 => element16.classList.remove('cur'));
      const cn = current && current.kind === 'note' ? current.name : '';
      const here = cn ? [...innerElement.querySelectorAll('.mi[data-note]')].find(element16 => element16.dataset.note === cn) : null;
      innerElement.querySelectorAll('.fold').forEach(element16 => {
        const o = !!(here && element16.contains(here));
        element16.classList.toggle('open', o);
        element16.firstElementChild.setAttribute('aria-expanded', o);
      });
      if (here) {
        here.classList.add('cur');
        here.scrollIntoView({ block: 'nearest' });
      }
    }
    event.stopPropagation();
    return;
  }
  const element2 = event.target.closest('.mh.tg');
  if (element2) {
    const innerElement = element2.parentElement;
    const o = !innerElement.classList.contains('open');
    // one section open at a time, so a long menu never runs past the bottom of the screen
    if (o)
      innerElement.parentElement.querySelectorAll(':scope > .fold.open').forEach(element16 => {
        element16.classList.remove('open');
        element16.firstElementChild.setAttribute('aria-expanded', 'false');
      });
    innerElement.classList.toggle('open', o);
    element2.setAttribute('aria-expanded', o);
    event.stopPropagation();
    return;
  }
  if (!event.target.closest('.menu')) document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
  const element3 = event.target.closest('[data-peek]');
  if (element3) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof peekBuild === 'function') peekBuild(element3.dataset.peek);
    return;
  }
  const element4 = event.target.closest('[data-note]');
  if (element4) {
    event.preventDefault();
    document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    setNav(false);
    document.getElementById('q').value = '';
    openNote(element4.dataset.note);
    return;
  }
  const element5 = event.target.closest('[data-view]');
  if (element5) {
    event.preventDefault();
    document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    setNav(false);
    if (element5.dataset.view === 'builds') {
      bstep = 'pick';
      bq = '';
    }
    openView(element5.dataset.view);
    return;
  }
  const elementSel = event.target.closest('[data-bsel]');
  if (elementSel) {
    bsel = elementSel.dataset.bsel;
    openView('builds', false); // same page, so the scroll position stays
    // on a phone the preview sits under the list, so bring it into view
    const view = document.querySelector('.bview');
    if (view && matchMedia('(max-width: 900px)').matches) view.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const elementLoad = event.target.closest('[data-bload]');
  if (elementLoad && typeof parseLoadout === 'function') {
    const name = elementLoad.dataset.bload;
    applyLoadout(name, parseLoadout(name));
    saveG();
    openView('gear');
    toast('Loaded ' + name + ' into the loadout builder');
    return;
  }
  const elementBp = event.target.closest('[data-bp]');
  if (elementBp) {
    event.preventDefault();
    const pick = elementBp.dataset.bp,
      cut = pick.indexOf(':');
    bopen.clear(); // drop-downs start closed
    if (pick === 'back') bstep = 'pick';
    else {
      // "all" = no filters; otherwise "role:tank" -> only that filter on
      filt = cut < 0 ? oneFilter() : oneFilter(pick.slice(0, cut), pick.slice(cut + 1));
      bstep = 'list';
    }
    openView('builds', false);
    window.scrollTo(0, 0);
    return;
  }
  const element6 = event.target.closest('[data-f]');
  if (element6) {
    const key = element6.dataset.f,
      val = element6.dataset.v;
    filt[key].has(val) ? filt[key].delete(val) : filt[key].add(val);
    openView('builds', false);
    return;
  }
  const element7 = event.target.closest('[data-bf]');
  if (element7) {
    bfilt[element7.dataset.bf] = bfilt[element7.dataset.bf] === element7.dataset.v ? '' : element7.dataset.v;
    openView('bosses', false);
    return;
  }
  const element8 = event.target.closest('.sech');
  if (element8) {
    openSec(element8.parentElement, !element8.parentElement.classList.contains('open'));
    return;
  }
  const element9 = event.target.closest('[data-secall]');
  if (element9) {
    const o = element9.textContent.startsWith('Open');
    document.querySelectorAll('section.sec').forEach(select => openSec(select, o));
    return;
  }
  const element10 = event.target.closest('[data-anchor]');
  if (element10) {
    event.preventDefault();
    const anchorTarget = document.getElementById(element10.dataset.anchor) || document.getElementById(slug(element10.dataset.anchor));
    if (anchorTarget) openSec(anchorTarget.closest('section.sec'), true);
    if (anchorTarget) anchorTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const element11 = event.target.closest('[data-newpage]');
  if (element11) {
    event.preventDefault();
    document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    openPageEditor(null);
    return;
  }
  const element12 = event.target.closest('[data-editpage]');
  if (element12) {
    openPageEditor(element12.dataset.editpage);
    return;
  }
  const element13 = event.target.closest('[data-addedit]');
  if (element13) {
    openAddendumEditor(element13.dataset.addedit);
    return;
  }
  const element14 = event.target.closest('[data-noteedit]');
  if (element14) {
    openNoteEditor(element14.dataset.noteedit);
    return;
  }
  const element15 = event.target.closest('[data-showorig]');
  if (element15) {
    const note = META[NAMES[element15.dataset.showorig]];
    if (note && note.orig != null) {
      const art = document.querySelector('article');
      if (art)
        art.innerHTML =
          md(note.orig) +
          `<div class="addbar"><button class="mini" data-note="${esc(note.name)}">&larr; Back to my version</button></div>`;
    }
    return;
  }
  if (event.target.closest('#gearbtn')) {
    openPanel();
    return;
  }
  if (event.target.closest('#back')) {
    goBack();
  }
});
const qEl = document.getElementById('q');
qEl.addEventListener('input', () => {
  const r = search(qEl.value);
  if (r === null) {
    current?.kind === 'view'
      ? openView(current.v, false)
      : openNote(current?.name || 'New World Home', false);
    return;
  }
  document.getElementById('main').innerHTML = r;
});
document.addEventListener('keydown', event => {
  const typing =
    /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') ||
    (document.activeElement || {}).isContentEditable;
  if (event.key === '/' && !typing) {
    event.preventDefault();
    qEl.focus();
  }
  if (
    (event.key === 'Enter' || event.key === ' ') &&
    document.activeElement &&
    document.activeElement.classList.contains('sech')
  ) {
    event.preventDefault();
    const select = document.activeElement.parentElement;
    openSec(select, !select.classList.contains('open'));
  }
  if (event.key === 'Escape') {
    qEl.value = '';
    qEl.blur();
    document.querySelectorAll('.drop').forEach(element => element.classList.remove('open'));
  }
});
/* drag a folder or files onto the page */
['dragover', 'drop'].forEach(event => document.addEventListener(event, innerEvent => innerEvent.preventDefault()));
document.addEventListener('drop', async event => {
  if (!(typeof canWrite === 'function' && canWrite()) || GHMODE) return;
  const items = [...(event.dataTransfer?.items || [])].map(index => index.webkitGetAsEntry?.()).filter(Boolean);
  if (!items.length) return;
  const obj = {};
  const walk = (entry, base = '') =>
    new Promise(res => {
      if (entry.isFile)
        entry.file(f => {
          if (f.name.toLowerCase().endsWith('.md'))
            f.text().then(result => {
              obj[base + f.name] = result;
              res();
            });
          else res();
        });
      else if (entry.isDirectory) {
        const rd = entry.createReader();
        rd.readEntries(async ents => {
          for (const ent of ents) await walk(ent, base + entry.name + '/');
          res();
        });
      } else res();
    });
  for (const item of items) await walk(item);
  const clean = {};
  Object.keys(obj).forEach(key => {
    const parts = key.split('/');
    if (parts.length > 1) parts.shift();
    clean[parts.join('/')] = obj[key];
  });
  if (!Object.keys(clean).length) {
    toast('No .md files found in what you dropped');
    return;
  }
  applyData(clean, 'folder', new Date().toLocaleString());
  const ok = LS.set('nw_vault', clean) && LS.set('nw_vault_at', SRC_AT);
  persistVault(clean, ok);
});

/* ---------- interactive background (see style.css: #bgfx) ---------- */
(function () {
  const off = () => {
    try {
      return localStorage.getItem('nw_fx') === 'off';
    } catch (error) {
      return false;
    }
  };
  const element = document.createElement('div');
  element.id = 'bgfx';
  element.innerHTML =
    '<div class="aur a1"></div><div class="aur a2"></div><div class="aur a3"></div><div class="g2"></div><div class="g1"></div><div class="dots"></div><div class="grain"></div><div class="vig"></div>';
  document.body.prepend(element);
  document.body.classList.toggle('nofx', off());
  try {
    document.body.classList.toggle('fxforce', localStorage.getItem('nw_fx') === 'on');
  } catch (error) {}
  let x = -999,
    y = -999,
    raf = 0,
    card = null,
    ctx = 0,
    cy = 0;
  const paint = () => {
    raf = 0;
    element.style.setProperty('--mx', x + 'px');
    element.style.setProperty('--my', y + 'px');
    if (x > -999) {
      element.style.setProperty('--px', (x / innerWidth - 0.5).toFixed(3));
      element.style.setProperty('--py', (y / innerHeight - 0.5).toFixed(3));
    }
    if (card) {
      card.style.setProperty('--cx', ctx + 'px');
      card.style.setProperty('--cy', cy + 'px');
    }
  };
  document.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType !== 'mouse' || document.body.classList.contains('nofx')) return;
      x = event.clientX;
      y = event.clientY;
      const c = event.target.closest && event.target.closest('.slot,.card,.callout,.tw,.lcard,.panel');
      card = c;
      if (c) {
        const rect = c.getBoundingClientRect();
        ctx = event.clientX - rect.left;
        cy = event.clientY - rect.top;
      }
      if (!raf) raf = requestAnimationFrame(paint);
    },
    { passive: true }
  );
  document.addEventListener('pointerleave', () => {
    x = y = -999;
    if (!raf) raf = requestAnimationFrame(paint);
  });
  window.nwFx = on => {
    try {
      localStorage.setItem('nw_fx', on ? 'on' : 'off');
    } catch (error) {}
    document.body.classList.toggle('nofx', !on);
    document.body.classList.toggle('fxforce', !!on);
  };
  window.nwFxOn = () =>
    !document.body.classList.contains('nofx') &&
    (document.body.classList.contains('fxforce') ||
      !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
})();
/* ---------- falling things in the top bar: snow in winter, leaves in autumn, petals in spring, fireflies in summer, embers at Lunar New Year ---------- */
(function () {
  const hdr = document.querySelector('header');
  if (!hdr) return;
  const element = document.createElement('canvas');
  element.id = 'hdrfx';
  element.setAttribute('aria-hidden', 'true');
  hdr.prepend(element);
  const ctx = element.getContext('2d');
  let W = 0,
    H = 0,
    dpr = 1,
    list = [],
    kind = '',
    last = 0,
    run = true;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  const KINDS = {
    winter: {
      n: 1 / 14,
      make: particle =>
        Object.assign(particle, {
          r: 0.8 + Math.random() * 1.9,
          vy: 0.25 + Math.random() * 0.55,
          vx: 0,
          sw: Math.random() * 6.28,
          col: 'rgba(235,246,255,' + (0.45 + Math.random() * 0.45) + ')'
        }),
      draw: particle => {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r, 0, 6.283);
        ctx.fillStyle = particle.col;
        ctx.fill();
      }
    },
    harvest: { n: 1 / 38, make: particle => leaf(particle, ['#c9682b', '#e0a446', '#9a4a1f', '#d98a3a']), draw: drawLeaf },
    hallow: { n: 1 / 40, make: particle => leaf(particle, ['#e2762a', '#b34a1c', '#7c3fb0', '#f0a040']), draw: drawLeaf },
    spring: {
      n: 1 / 34,
      make: particle =>
        Object.assign(leaf(particle, ['#f3b8cf', '#f7d3e2', '#e79ab9', '#fff0f5']), { s: 2.2 + Math.random() * 2 }),
      draw: drawLeaf
    },
    summer: {
      n: 1 / 40,
      up: true,
      make: particle =>
        Object.assign(particle, {
          r: 1 + Math.random() * 1.6,
          vy: -(0.08 + Math.random() * 0.2),
          vx: (Math.random() - 0.5) * 0.15,
          tw: Math.random() * 6.28,
          col: Math.random() < 0.6 ? '255,213,120' : '120,230,220'
        }),
      draw: particle => {
        const a = 0.35 + 0.45 * Math.sin((particle.tw += 0.05));
        const g = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.r * 4);
        g.addColorStop(0, 'rgba(' + particle.col + ',' + a + ')');
        g.addColorStop(1, 'rgba(' + particle.col + ',0)');
        ctx.fillStyle = g;
        ctx.fillRect(particle.x - particle.r * 4, particle.y - particle.r * 4, particle.r * 8, particle.r * 8);
      }
    },
    lunar: {
      n: 1 / 36,
      up: true,
      make: particle =>
        Object.assign(particle, {
          r: 0.8 + Math.random() * 1.5,
          vy: -(0.15 + Math.random() * 0.35),
          vx: (Math.random() - 0.5) * 0.25,
          tw: Math.random() * 6.28,
          col: Math.random() < 0.5 ? '240,120,70' : '246,200,110'
        }),
      draw: particle => {
        const a = 0.4 + 0.4 * Math.sin((particle.tw += 0.08));
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r, 0, 6.283);
        ctx.fillStyle = 'rgba(' + particle.col + ',' + a + ')';
        ctx.shadowColor = 'rgba(' + particle.col + ',.8)';
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    none: {
      n: 1 / 70,
      up: true,
      make: particle =>
        Object.assign(particle, {
          r: 0.7 + Math.random() * 1.1,
          vy: -(0.05 + Math.random() * 0.12),
          vx: (Math.random() - 0.5) * 0.1,
          tw: Math.random() * 6.28,
          col: '108,199,183'
        }),
      draw: particle => {
        const a = 0.15 + 0.25 * Math.sin((particle.tw += 0.03));
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r, 0, 6.283);
        ctx.fillStyle = 'rgba(' + particle.col + ',' + a + ')';
        ctx.fill();
      }
    }
  };
  function leaf(particle, cols) {
    return Object.assign(particle, {
      s: 3 + Math.random() * 3,
      vy: 0.35 + Math.random() * 0.5,
      vx: 0.15 + Math.random() * 0.35,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.05,
      sw: Math.random() * 6.28,
      col: cols[(Math.random() * cols.length) | 0]
    });
  }
  function drawLeaf(particle) {
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rot);
    ctx.scale(1, Math.abs(Math.cos(particle.sw * 0.7)) * 0.6 + 0.4);
    const scale = particle.s;
    ctx.beginPath();
    ctx.moveTo(-scale, 0);
    ctx.quadraticCurveTo(0, -scale * 0.75, scale, 0);
    ctx.quadraticCurveTo(0, scale * 0.75, -scale, 0);
    ctx.fillStyle = particle.col;
    ctx.globalAlpha = 0.85;
    ctx.fill();
    if (scale > 3) {
      ctx.beginPath();
      ctx.moveTo(-scale * 1.25, 0);
      ctx.lineTo(scale * 0.8, 0);
      ctx.strokeStyle = 'rgba(0,0,0,.25)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  function size() {
    const rect = hdr.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width;
    H = rect.height;
    element.width = W * dpr;
    element.height = H * dpr;
    element.style.width = W + 'px';
    element.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function reset() {
    const key = KINDS[kind];
    const n = Math.round(Math.min(90, W * key.n));
    list = [];
    for (let index = 0; index < n; index++) {
      const particle = { x: Math.random() * W, y: Math.random() * H };
      key.make(particle);
      list.push(particle);
    }
  }
  function off() {
    return (
      document.body.classList.contains('nofx') ||
      (reduce && reduce.matches && !document.body.classList.contains('fxforce'))
    );
  }
  function tick(time) {
    if (!run) return;
    requestAnimationFrame(tick);
    const want = window.NWSEASON && KINDS[window.NWSEASON.k] ? window.NWSEASON.k : 'none';
    if (off()) {
      if (kind !== 'off') {
        ctx.clearRect(0, 0, W, H);
        kind = 'off';
      }
      return;
    }
    if (want !== kind) {
      kind = want;
      reset();
    }
    const dataTransfer = Math.min(3, (time - last) / 16.7 || 1);
    last = time;
    const key = KINDS[kind];
    ctx.clearRect(0, 0, W, H);
    for (const entry of list) {
      if (entry.sw !== undefined) {
        entry.sw += 0.02 * dataTransfer;
        entry.x += (entry.vx + Math.sin(entry.sw) * 0.35) * dataTransfer;
      } else entry.x += entry.vx * dataTransfer;
      entry.y += entry.vy * dataTransfer;
      if (entry.vr) entry.rot += entry.vr * dataTransfer;
      if (key.up ? entry.y < -6 : entry.y > H + 6) {
        entry.y = key.up ? H + 4 : -4;
        entry.x = Math.random() * W;
      }
      if (entry.x > W + 8) entry.x = -8;
      if (entry.x < -8) entry.x = W + 8;
      key.draw(entry);
    }
  }
  size();
  new ResizeObserver(size).observe(hdr);
  document.addEventListener('visibilitychange', () => {
    run = !document.hidden;
    if (run) {
      last = performance.now();
      requestAnimationFrame(tick);
    }
  });
  requestAnimationFrame(tick);
})();
/* ================= build calculator ================= */

/* =====================================================================================================
   calc.js - the damage and defence calculator. C = the calculator's settings (saved as nw_calc),
   CALC = calc.json (weapon scaling, attributes, bosses, gear score maths). offence() and defence() do the
   maths; viewCalc() draws the page; calcEvents() wires the inputs.
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - Stifling set bonus switched off (25 Mar 2026 patch); attributes in steps of 1; tidied and commented.
   ===================================================================================================== */

let CALC = null;
const C = Object.assign(
  {
    weapon: 'Sword and Shield',
    ability: 'Upheaval',
    emp: 0,
    weak: 0,
    base: 0,
    bane: 0,
    behind: 0,
    critC: 0,
    critD: 0,
    tMit: 35,
    tRend: 0,
    pen: 0,
    tAbs: 0,
    weight: 'Heavy',
    mit: 40,
    fort: 0,
    rend: 0,
    abs: 0,
    enemyPen: 0,
    eWeak: 0,
    eHit: 5000,
    Str: 300,
    Dex: 0,
    Int: 0,
    Foc: 0,
    Con: 200,
    real: true,
    gs: 800,
    level: 70,
    wOver: 0,
    hpOver: 0,
    hpBonus: 0,
    food: '',
    hone: false,
    coat: false,
    ward: false,
    absorb: false,
    set: '',
    pieces: 4,
    stacks: 0,
    cond: false,
    boss: ''
  },
  LS.get('nw_calc', {})
);
if (!C.v) {
  C.critD = Math.max(0, (C.critD || 0) - 30);
  C.v = 2;
} // old saves stored crit damage including the base +30%
// Save the calculator settings.
const saveC = () => LS.set('nw_calc', C);
let compareSnap = LS.get('nw_calc_cmp', null);

// Keep a number between a minimum and a maximum.
const clamp = (value, a, b) => Math.max(a, Math.min(b, isNaN(value) ? a : value));
// Combine a base mitigation with extra mitigation.
const mitFrom = (m0, plus) => {
  const r0 = m0 / (1 - m0 || 0.0001);
  const r = Math.max(0, r0 * (1 + plus));
  return r / (1 + r);
};
// Whole number with thousands separators.
const fmt = n => Math.round(n).toLocaleString('en-GB');
const ELEM = ['Fire', 'Ice', 'Nature', 'Corruption', 'Lightning', 'Arcane'];
const ATTRS = [
  ['Str', 'Strength'],
  ['Dex', 'Dexterity'],
  ['Int', 'Intelligence'],
  ['Foc', 'Focus'],
  ['Con', 'Constitution']
];
const FOOD_PTS = 48; // tier 5 attribute food, from the game data

/* ---------- set bonuses (numbers from EquipmentSets / perk text) ---------- */
const SETS = {
  '': { n: 'None' },
  SecondWind: {
    n: "Dreadwarden's (Second Wind)",
    tiers: [2, 4],
    cond: 'Exhausted, enemy within 5 m',
    note: '4 pc adds 10% lifesteal and Empower stacks when you leave exhaustion (not modelled)'
  },
  Enrage: {
    n: 'Spectral Wrath (Enrage)',
    tiers: [1, 3, 5],
    stacks: true,
    cond: 'Below 70% health (5 pc)',
    note: 'Each stack: +1% damage, +0.5% damage taken. Max stacks 10 / 15 / 25 by pieces'
  },
  Overcharged: {
    n: "Barrow Robber's (Overcharged)",
    tiers: [3, 5],
    stacks: true,
    note: 'Each stack: +5% base damage and 4% Rend on you. Max 3 stacks, 5 at 5 pc. Getting hit clears them'
  },
  Protector: {
    n: "Hallowed Aegis (Protector's Blessing)",
    tiers: [2, 4],
    stacks: true,
    note: '4 pc: +3% base damage per stack (max 5). At 5 stacks you also take 7% Rend'
  },
  Stifling: {
    n: "Obstructor's (Stifling)",
    tiers: [2, 4],
    cond: 'You are silenced (basic attacks only)',
    note: 'Set effects disabled by the 25 Mar 2026 patch: no bonus applied',
    off: true
  },
  Elemental: {
    n: 'Grave Offering (Elementally Charged)',
    tiers: [2, 4],
    cond: 'Spending a stored charge on a non-magic weapon',
    note: 'Magic abilities do 7% less; a stored charge adds 10% weapon damage to non-magic attacks'
  },
  Tenacity: {
    n: 'Insurmountable (Tenacity)',
    tiers: [2, 4],
    cond: 'Grit is active',
    note: '2 pc: take 5% more damage while Grit is up. 4 pc: Grit on light attacks and 5% lifesteal'
  },
  Focused: {
    n: "Thaumaturge's (Focused)",
    tiers: [2, 4],
    note: 'Healing only: +15% healing (not part of damage)'
  }
};
// Bonuses from the chosen gear set (Stifling is disabled since 25 Mar 2026).
function setFx() {
  const s = SETS[C.set] || SETS[''];
  const pieces = C.pieces | 0;
  const fixedPerks = { base: 0, dmg: 0, taken: 0, rendYou: 0, txt: [] };
  if (!C.set) return fixedPerks;
  const magic = ELEM.includes((wData() || {}).type);
  if (C.set === 'SecondWind' && pieces >= 2 && C.cond) {
    fixedPerks.base += 20;
    fixedPerks.txt.push('+20% base damage while exhausted');
  }
  if (C.set === 'Enrage' && pieces >= 1) {
    const max = pieces >= 5 ? 25 : pieces >= 3 ? 15 : 10;
    const n = clamp(C.stacks | 0, 0, max);
    fixedPerks.dmg += n;
    fixedPerks.taken += n * 0.5;
    fixedPerks.txt.push(`${n} Enrage stacks: +${n}% damage, +${n * 0.5}% taken`);
    if (pieces >= 5 && C.cond) {
      fixedPerks.base += 8;
      fixedPerks.txt.push('+8% below 70% health');
    }
  }
  if (C.set === 'Overcharged' && pieces >= 3) {
    const max = pieces >= 5 ? 5 : 3;
    const n = clamp(C.stacks | 0, 0, max);
    fixedPerks.base += n * 5;
    fixedPerks.rendYou += n * 4;
    fixedPerks.txt.push(`${n} stacks: +${n * 5}% base damage, ${n * 4}% Rend on you`);
  }
  if (C.set === 'Protector' && pieces >= 4) {
    const n = clamp(C.stacks | 0, 0, 5);
    fixedPerks.base += n * 3;
    if (n >= 5) fixedPerks.rendYou += 7;
    fixedPerks.txt.push(`${n} stacks: +${n * 3}% base damage` + (n >= 5 ? ', 7% Rend on you' : ''));
  }
  if (C.set === 'Stifling' && pieces >= 4) {
    fixedPerks.txt.push('Stifling set effects are disabled (25 Mar 2026 patch)');
  }
  if (C.set === 'Elemental' && pieces >= 2) {
    if (magic) {
      fixedPerks.base -= 7;
      fixedPerks.txt.push('Magic weapon: −7% base damage');
    } else if (C.cond) {
      fixedPerks.base += 10;
      fixedPerks.txt.push('Stored charge: +10% weapon damage');
    }
  }
  if (C.set === 'Tenacity' && pieces >= 2 && C.cond) {
    fixedPerks.taken += 5;
    fixedPerks.txt.push('Grit up: +5% damage taken');
  }
  return fixedPerks;
}

/* ---------- real-number helpers ---------- */
const hasReal = () => !!(CALC && CALC.weapons && CALC.attrSum);
// True when "real numbers" mode is on and calc.json has the data for it.
const isReal = () => C.real && hasReal();
// Scaling data for the chosen weapon.
const wData = () => CALC && CALC.weapons && CALC.weapons[C.weapon];
// Data for the chosen boss.
const bossData = () => ((CALC && CALC.bosses) || []).find(entry => entry.id === C.boss);
// An attribute's value including food.
const attrVal = key => clamp((C[key] | 0) + (C.food === key ? FOOD_PTS : 0), 0, 500);
// Weapon base damage at a gear score.
function gsDamage(base, gearScore) {
  const g = CALC.gs || { rate: 0.0112, over500: 0.6667, step: 5 };
  gearScore = clamp(gearScore, 100, 800);
  const low = Math.floor((Math.min(gearScore, 500) - 100) / g.step),
    high = Math.max(0, Math.floor((gearScore - 500) / g.step));
  return base * Math.pow(1 + g.rate, low) * Math.pow(1 + g.over500 * g.rate, high);
}
// Base damage of the chosen weapon with your attributes.
function weaponDamage() {
  const w = wData();
  if (!w) return null;
  const gsd = gsDamage(w.base, C.gs);
  const lvl = 0.025 * (clamp(C.level, 1, 70) - 1);
  const parts = ['Str', 'Dex', 'Int', 'Foc']
    .map(entry => ({
      k: entry,
      s: w.scale[entry] || 0,
      v: attrVal(entry),
      m: (w.scale[entry] || 0) * ((CALC.attrSum[entry] || [])[attrVal(entry)] || 0)
    }))
    .filter(entry => entry.s > 0);
  const am = parts.reduce((total, part) => total + part.m, 0);
  const est = gsd * (1 + lvl + am);
  return { gsd, lvl, am, parts, est, used: C.wOver > 0 ? C.wOver : est, over: C.wOver > 0 };
}
// Your max health (or the number you typed in).
function maxHealth() {
  if (C.hpOver > 0) return { hp: C.hpOver, over: true };
  const L = clamp(C.level, 1, 70),
    lh = CALC.levelHealth || {};
  const base = lh[L] != null ? lh[L] : lh[L - 1] != null ? lh[L - 1] + 50 : 50 * L;
  const con = (CALC.conHealth || [])[attrVal('Con')] || 0;
  return { hp: (base + con) * (1 + clamp(C.hpBonus, 0, 100) / 100), base, con, over: false };
}
// Boss weakness to your damage type.
function bossWkn() {
  const b = bossData(),
    w = wData();
  if (!b || !w) return 0;
  return (b.wkn || {})[w.type] || 0;
}
// Boss absorption (resistance) against your damage type.
function bossAbs() {
  const b = bossData(),
    w = wData();
  if (!b || !w) return 0;
  return (b.abs || {})[w.type] || 0;
}

/* ---------- the maths ---------- */
function offence() {
  const abil = (CALC?.abilities?.[C.weapon] || []).find(entry => entry.n === C.ability);
  const abilPct = abil ? abil.d : 100;
  const sf = setFx(),
    b = bossData();
  const net = clamp(C.emp, 0, 50) - clamp(C.weak, 0, 50);
  const fEmp = 1 + net / 100;
  const extraBase = (C.hone ? 7 : 0) + sf.base,
    extraBane = C.coat ? 15 : 0;
  const fBase = 1 + (C.base + C.bane + C.behind + extraBase + extraBane) / 100;
  const fSet = 1 + sf.dmg / 100;
  const rendEff = clamp(C.tRend, 0, 70) * (1 - (b ? b.rendRes : 0) / 100);
  const timer = mitFrom(clamp(C.tMit, 0, 90) / 100, -rendEff / 100);
  const fMit = 1 - timer * (1 - clamp(C.pen, 0, 100) / 100);
  const fAbs = 1 - clamp(C.tAbs + bossAbs(), 0, 100) / 100;
  const fWkn = 1 + bossWkn() / 100;
  const w = wData(),
    real = isReal();
  const critBase = real && w ? w.critC * 100 : 0,
    critMulBase = real && w ? w.critM : 1.3;
  const critC = clamp(critBase + C.critC, 0, 100),
    critMul = critMulBase + clamp(C.critD, 0, 300) / 100;
  const wd = real ? weaponDamage() : null;
  const unit = real && wd ? wd.used : 100;
  const hit = unit * (abilPct / 100) * fEmp * fBase * fSet * fMit * fAbs * fWkn;
  const avg = hit * (1 + (critC / 100) * (critMul - 1));
  const baseline = unit * (abilPct / 100) * (1 - mitFrom(clamp(C.tMit, 0, 90) / 100, 0));
  return {
    abilPct,
    net,
    fEmp,
    fBase,
    fSet,
    tm: timer,
    fMit,
    fAbs,
    fWkn,
    hit,
    crit: hit * critMul,
    avg,
    baseline,
    critC,
    critMul,
    critBase,
    critMulBase,
    wd,
    unit,
    real,
    sf,
    extraBase,
    extraBane,
    rendEff,
    gain: baseline ? (avg / baseline - 1) * 100 : 0
  };
}
// Damage you take, after armour, absorption and fortify.
function defence() {
  const sf = setFx(),
    b = bossData();
  const rendYou = clamp(C.rend + sf.rendYou, 0, 70);
  const m = mitFrom(clamp(C.mit, 0, 90) / 100, clamp(C.fort, 0, 200) / 100 - rendYou / 100);
  const absT = clamp(C.abs + (C.ward ? 10 : 0) + (C.absorb ? 15 : 0), 0, 100);
  const weakEff = clamp(C.eWeak, 0, 50) * (1 - (b ? b.weakRes : 0) / 100);
  const taken =
    (1 - m * (1 - clamp(C.enemyPen, 0, 100) / 100)) *
    (1 - absT / 100) *
    (1 - weakEff / 100) *
    (1 + sf.taken / 100) *
    100;
  const m0 = mitFrom(clamp(C.mit, 0, 90) / 100, 0);
  const taken0 = (1 - m0) * 100;
  const H = hasReal() ? maxHealth() : null;
  const hitTaken = ((C.eHit || 0) * taken) / 100;
  return {
    m,
    taken,
    absT,
    weakEff,
    rendYou,
    ehp: taken ? 100 / taken : 0,
    ehp0: taken0 ? 100 / taken0 : 0,
    saved: taken0 ? (1 - taken / taken0) * 100 : 0,
    H,
    ehpReal: H && taken ? (H.hp * 100) / taken : 0,
    hitTaken,
    hits: hitTaken ? H && H.hp / hitTaken : 0
  };
}
const WEIGHTS = { Light: 25, Medium: 33, Heavy: 42 };
// A number input with a label.
function num(id, label, val, min, max, step, hint) {
  return `<label class="in"><span>${label}${hint ? `<i>${hint}</i>` : ''}</span>
    <input type="number" data-c="${id}" value="${val}" min="${min}" max="${max}" step="${step || 1}"></label>`;
}
// An on/off toggle with a label.
const tog = (id, label, hint) =>
  `<label class="tog ${C[id] ? 'on' : ''}"><input type="checkbox" data-ct="${id}" ${C[id] ? 'checked' : ''}> <span>${label}${hint ? ` <i>${hint}</i>` : ''}</span></label>`;

/* ---------- presets: raid bosses ---------- */
function applyBoss(id) {
  C.boss = id;
  const b = bossData();
  if (b) {
    const w = wData();
    const element = w && ELEM.includes(w.type);
    C.tMit = element ? b.em : b.pm;
    toast(
      `${b.name}: ${b.family}, ${element ? 'elemental' : 'physical'} mitigation ${C.tMit}%` +
        (b.rendRes ? `, Rend works at ${100 - b.rendRes}%` : '')
    );
  }
  saveC();
}

// Draw the calculator page.
function viewCalc() {
  if (!CALC)
    return `<h1>Build calculator</h1><p class="lede">calc.json did not load, so the ability list is missing.</p>`;
  const o = offence(),
    d = defence(),
    real = o.real,
    w = wData(),
    b = bossData();
  const ab = CALC.abilities[C.weapon] || [];
  const attrRows = ATTRS.map(([key, itemName]) => {
    const attrInfo = CALC.attrs[key] || {};
    const keys = Object.keys(attrInfo)
      .map(Number)
      .sort((first, second) => first - second);
    const val = attrVal(key);
    const active = keys.filter(innerKey => val >= innerKey);
    const next = keys.find(innerKey => val < innerKey);
    return `<tr><td><b>${itemName}</b>${C.food === key ? ` <span class="tag">+${FOOD_PTS} food</span>` : ''}<div class="stepper">
        <button data-step="${key}" data-by="-25">&minus;</button>
        <input type="number" data-c="${key}" value="${C[key] | 0}" min="0" max="500" step="1">
        <button data-step="${key}" data-by="25">+</button></div></td>
      <td>${active.length ? active.map(entry => `<div class="bp"><b>${entry}</b> ${esc((attrInfo[entry] || '').split('•').filter(Boolean)[0] || '').trim()}</div>`).join('') : '<span class="dimtx">nothing yet</span>'}</td>
      <td>${next ? `<span class="dimtx">${next - val} more to <b>${next}</b></span><div class="bp next">${esc((attrInfo[next] || '').split('•').filter(Boolean)[0] || '').trim()}</div>` : '<span class="dimtx">maxed</span>'}</td></tr>`;
  }).join('');
  const total = ATTRS.reduce((innerTotal, [value]) => innerTotal + (C[value] | 0), 0);
  const F = value => (real ? fmt(value) : value.toFixed(1));
  const cmp = compareSnap
    ? `<div class="cmp"><b>Saved for comparison:</b> ${esc(compareSnap.name)} &mdash;
      hit <b>${F(compareSnap.hit)}</b>, average <b>${F(compareSnap.avg)}</b>, damage taken <b>${compareSnap.taken.toFixed(1)}</b>
      &nbsp;<span class="delta">${o.avg - compareSnap.avg >= 0 ? '+' : ''}${F(o.avg - compareSnap.avg)} damage</span>,
      <span class="delta">${d.taken - compareSnap.taken >= 0 ? '+' : ''}${(d.taken - compareSnap.taken).toFixed(1)} taken</span>
      ${!!compareSnap.real !== real ? '<span class="dimtx">(saved in the other mode)</span>' : ''}
      <button class="mini" id="clearcmp">clear</button></div>`
    : '';
  const mylo = typeof MYLO !== 'undefined' ? MYLO : [];
  const importBar = `<div class="presetbar"><b>Import:</b>
      <select id="loimp"><option value="">Pick a loadout&hellip;</option><option value="cur">Loadout builder (current)</option>
        ${mylo.map((entry, index) => `<option value="${index}">${esc(entry.name)} &mdash; ${esc(entry.g.w1)}</option>`).join('')}</select>
      <button class="mini go" id="doimp">Import</button>
      <span class="dimtx tiny">Brings in weapon, attributes and perk totals (Empower, Fortify, Rend, crit, damage, absorption).</span></div>`;
  const bosses = CALC.bosses || [];
  const bossBar = bosses.length
    ? `<div class="presetbar"><b>Target:</b>
      <button class="chip ${!C.boss ? 'on' : ''}" data-boss="">Custom</button>
      ${bosses.map(boss => `<button class="chip ${C.boss === boss.id ? 'on' : ''}" data-boss="${esc(boss.id)}" title="${esc(boss.raid)}">${esc(boss.name)}</button>`).join('')}</div>
      ${
        b
          ? `<div class="callout info"><span class="ci">&#127919;</span><div><p><b>${esc(b.name)}</b> (${esc(b.raid)}) &middot; ${esc(b.family)} &middot; physical mitigation ${b.pm}%, elemental ${b.em}%
        ${b.rendRes ? ` &middot; <b>Rend works at ${100 - b.rendRes}%</b>` : ''}${b.weakRes ? ` &middot; Weaken works at ${100 - b.weakRes}%` : ''}
        &middot; weak to ${
          Object.entries(b.wkn || {})
            .map(([key, value]) => `${esc(key)} +${value}%`)
            .join(', ') || 'nothing'
        }.
        Bring the <b>${esc(b.family)}</b> coating and ward potion${w && b.wkn && b.wkn[w.type] ? `; your ${esc(C.weapon)} (${esc(w.type)}) gets the +${b.wkn[w.type]}% weakness` : ''}.</p></div></div>`
          : ''
      }`
    : '';
  const gearSet = SETS[C.set] || SETS[''];
  const wd = o.wd;
  return `<h1>Build calculator</h1>
  <p class="lede">${real ? `Real numbers from your game data: weapon base damage, gear score, level and attribute scaling, with each weapon's own crit. Switch to <b>per 100</b> to compare builds without the weapon's numbers.` : `Set your buffs, debuffs and the target, and see what your hit comes to. Everything is per <b>100 weapon damage</b>, so it compares builds rather than guessing your weapon's numbers.`}</p>
  <div class="presetbar"><b>Show:</b>
    <button class="chip ${real ? 'on' : ''}" data-real="1" ${hasReal() ? '' : 'disabled'}>Real numbers</button>
    <button class="chip ${!real ? 'on' : ''}" data-real="0">Per 100 weapon damage</button>
    ${hasReal() ? '' : '<span class="dimtx tiny">Real numbers need the new calc.json (run build-calc-data.py).</span>'}</div>
  ${importBar}
  ${bossBar}
  ${cmp}
  <div class="calcgrid">
    <section class="panel">
      <h2>&#9876; Your attack</h2>
      <label class="in"><span>Weapon<i><a class="wl" data-craftword="${esc((typeof CRAFT_WORD !== 'undefined' && CRAFT_WORD[C.weapon]) || C.weapon)}">&#9874;&#65039; craftable ${esc(C.weapon)} weapons</a></i></span><select data-c="weapon">${Object.keys(
        CALC.abilities
      )
        .sort()
        .map(key => `<option ${key === C.weapon ? 'selected' : ''}>${esc(key)}</option>`)
        .join('')}</select></label>
      ${w ? `<div class="wstats dimtx tiny">Base damage <b>${w.base}</b> &middot; ${esc(w.type)} &middot; crit ${Math.round(w.critC * 100)}% &times;${w.critM} &middot; stagger ${w.stagger} &middot; block stability ${w.block.stab}</div>` : ''}
      <label class="in"><span>Ability</span><select data-c="ability">${ab.map(entry => `<option ${entry.n === C.ability ? 'selected' : ''} value="${esc(entry.n)}">${esc(entry.n)} &mdash; ${entry.d ? entry.d + '%' : 'no damage'}</option>`).join('')}</select></label>
      ${
        real
          ? `<div class="two">
        ${num('gs', 'Weapon gear score', C.gs, 100, 800, 5, 'max 800')}
        ${num('level', 'Character level', C.level, 1, 70, 1, 'cap 70')}
      </div>
      ${num('wOver', 'Weapon damage from your tooltip', C.wOver || '', 0, 99999, 1, 'optional: overrides the estimate')}`
          : ''
      }
      <div class="two">
        ${num('emp', 'Empower %', C.emp, 0, 50, 1, 'cap 50')}
        ${num('weak', 'Weaken on you %', C.weak, 0, 50, 1, 'subtracts')}
      </div>
      <div class="two">
        ${num('base', 'Flat damage perks %', C.base, 0, 200, 1, 'Keenly, Attunement&hellip;')}
        ${num('bane', 'Enemy-type bonus %', C.bane, 0, 100, 1, 'Bane perks')}
      </div>
      <div class="two">
        ${num('behind', 'From behind %', C.behind, 0, 100, 1, 'backstab perks')}
        ${num('critC', real ? 'Extra crit chance %' : 'Crit chance %', C.critC, 0, 100, 1, real ? `weapon has ${o.critBase.toFixed(0)}%` : '')}
      </div>
      ${num('critD', 'Extra crit damage %', C.critD, 0, 300, 1, real ? `weapon crits do &times;${o.critMulBase}` : 'base crit is +30%')}
      <h3>The target</h3>
      <div class="two">
        ${num('tMit', 'Their mitigation %', C.tMit, 0, 90, 1, b ? `${esc(b.name)}: ${b.pm}% phys / ${b.em}% elem` : 'light 25 / med 33 / heavy 42')}
        ${num('tRend', 'Rend you apply %', C.tRend, 0, 70, 1, b && b.rendRes ? `boss resists: counts as ${o.rendEff.toFixed(0)}%` : 'cap 70')}
      </div>
      <div class="two">
        ${num('pen', 'Armor penetration %', C.pen, 0, 100, 1)}
        ${num('tAbs', 'Their absorption %', C.tAbs, 0, 100, 1, 'ward, conditioning')}
      </div>
      <div class="res">
        <div class="big"><span>${F(o.hit)}</span><i>${real ? 'per hit' : 'per 100 weapon damage'}</i></div>
        <div class="big alt"><span>${F(o.avg)}</span><i>average with crits (${o.critC.toFixed(0)}%)</i></div>
        <div class="big alt"><span>${F(o.crit)}</span><i>on a crit (&times;${o.critMul.toFixed(2)})</i></div>
      </div>
      <div class="gain">${o.gain >= 0 ? '+' : ''}${o.gain.toFixed(1)}% vs the same ability with no buffs or debuffs</div>
      <div class="tw"><table><tbody>
        ${real && wd ? `<tr><td>Weapon damage</td><td>${wd.over ? 'from your tooltip' : `GS ${C.gs}: ${fmt(wd.gsd)} &times; (1 + level ${wd.lvl.toFixed(2)} + attributes ${wd.am.toFixed(2)})`}</td><td class="r"><b>${fmt(wd.used)}</b></td></tr>` : ''}
        <tr><td>Ability</td><td>${esc(C.ability)}</td><td class="r">&times;${(o.abilPct / 100).toFixed(2)}</td></tr>
        <tr><td>Empower &minus; Weaken</td><td>${o.net >= 0 ? '+' : ''}${o.net}%</td><td class="r">&times;${o.fEmp.toFixed(3)}</td></tr>
        <tr><td>Damage perks + bane + behind${o.extraBase || o.extraBane ? ' + extras' : ''}</td><td>+${C.base + C.bane + C.behind + o.extraBase + o.extraBane}%</td><td class="r">&times;${o.fBase.toFixed(3)}</td></tr>
        ${o.fSet !== 1 ? `<tr><td>Set bonus damage</td><td>+${o.sf.dmg}%</td><td class="r">&times;${o.fSet.toFixed(3)}</td></tr>` : ''}
        <tr><td>Their mitigation after your Rend</td><td>${(o.tm * 100).toFixed(1)}%</td><td class="r">&times;${o.fMit.toFixed(3)}</td></tr>
        <tr><td>Their absorption</td><td>${C.tAbs + bossAbs()}%</td><td class="r">&times;${o.fAbs.toFixed(3)}</td></tr>
        ${o.fWkn !== 1 ? `<tr><td>Boss weakness to ${esc(w.type)}</td><td>+${bossWkn()}%</td><td class="r">&times;${o.fWkn.toFixed(3)}</td></tr>` : ''}
      </tbody></table></div>
    </section>

    <section class="panel">
      <h2>&#128737; Your defence</h2>
      <label class="in"><span>Armour weight<i>sets the starting mitigation</i></span>
        <select data-c="weight">${Object.keys(WEIGHTS)
          .map(key => `<option ${key === C.weight ? 'selected' : ''}>${key}</option>`)
          .join('')}</select></label>
      <div class="two">
        ${num('mit', 'Base mitigation %', C.mit, 0, 90, 1, 'rough: L25 M33 H42')}
        ${num('abs', 'Absorption %', C.abs, 0, 100, 1, 'ward, conditioning')}
      </div>
      <div class="two">
        ${num('fort', 'Fortify %', C.fort, 0, 200, 1, 'cap 200')}
        ${num('rend', 'Rend on you %', C.rend, 0, 70, 1, 'cap 70')}
      </div>
      <div class="two">
        ${num('enemyPen', 'Their armor penetration %', C.enemyPen, 0, 100, 1)}
        ${num('eWeak', 'Weaken you apply to them %', C.eWeak, 0, 50, 1, b && b.weakRes ? `boss resists: counts as ${d.weakEff.toFixed(0)}%` : 'cuts their damage')}
      </div>
      ${
        real
          ? `<div class="two">
        ${num('hpBonus', 'Max health bonus %', C.hpBonus, 0, 100, 1, 'amulet, perks')}
        ${num('hpOver', 'Max health from your sheet', C.hpOver || '', 0, 99999, 1, 'optional: overrides the estimate')}
      </div>
      ${num('eHit', 'Size of an enemy hit (before your defences)', C.eHit, 0, 999999, 100, 'to see what it does to you')}`
          : ''
      }
      <div class="res">
        ${
          real && d.H
            ? `<div class="big"><span>${fmt(d.H.hp)}</span><i>max health${d.H.over ? ' (yours)' : ''}</i></div>
          <div class="big alt"><span>${fmt(d.ehpReal)}</span><i>effective health</i></div>
          <div class="big alt"><span>${(d.m * 100).toFixed(1)}%</span><i>effective mitigation</i></div>`
            : `<div class="big"><span>${(d.m * 100).toFixed(1)}%</span><i>effective mitigation</i></div>
          <div class="big alt"><span>${d.taken.toFixed(1)}</span><i>damage taken per 100</i></div>
          <div class="big alt"><span>&times;${d.ehp.toFixed(2)}</span><i>effective health</i></div>`
        }
      </div>
      <div class="gain">${d.saved >= 0 ? '' : '&minus;'}${Math.abs(d.saved).toFixed(1)}% ${d.saved >= 0 ? 'less' : 'more'} damage than base mitigation alone${real && C.eHit ? ` &middot; a ${fmt(C.eHit)} hit does <b>${fmt(d.hitTaken)}</b> to you (${d.hits ? d.hits.toFixed(1) : '&infin;'} hits from full)` : ''}</div>
      ${real && d.H && !d.H.over ? `<p class="dimtx tiny">Health = level ${C.level} (${fmt(d.H.base)}) + ${attrVal('Con')} Constitution (${fmt(d.H.con)})${C.hpBonus ? ` + ${C.hpBonus}%` : ''}. If your character sheet says something different, type it in above.</p>` : ''}
      <div class="tw"><table><tbody>
        <tr><td>Mitigation after Fortify &minus; Rend</td><td>Fortify ${C.fort}% &middot; Rend ${d.rendYou}%</td><td class="r">${(d.m * 100).toFixed(1)}%</td></tr>
        <tr><td>Absorption</td><td>${C.abs}%${C.ward ? ' + ward 10%' : ''}${C.absorb ? ' + potion 15%' : ''}</td><td class="r">${d.absT}%</td></tr>
        ${d.weakEff ? `<tr><td>Weaken on them</td><td></td><td class="r">&minus;${d.weakEff.toFixed(1)}%</td></tr>` : ''}
        ${o.sf.taken ? `<tr><td>Set bonus downside</td><td></td><td class="r">+${o.sf.taken}% taken</td></tr>` : ''}
        <tr><td><b>Damage taken</b></td><td>per 100 incoming</td><td class="r"><b>${d.taken.toFixed(1)}</b></td></tr>
      </tbody></table></div>
      <div class="callout tip"><span class="ci">&#128161;</span><div><p>Fortify and Rend both act on your <b>armor rating</b>, not straight off the damage, so the first 50% Fortify is worth far more than the last 50%. Try 0 &rarr; 50 &rarr; 100 and watch the effective-health number flatten.</p></div></div>
    </section>
  </div>

  <div class="calcgrid">
    <section class="panel">
      <h2>&#129514; Consumables</h2>
      <p class="dimtx tiny">Tier 5 values from the game data. They add on top of the boxes above.</p>
      <div class="togs">
        ${tog('hone', 'Powerful Honing Stone', '+7% weapon damage')}
        ${tog('coat', `Infused ${b ? esc(b.family) : 'creature'} Coating`, '+15% vs that enemy type')}
        ${tog('ward', `Infused ${b ? esc(b.family) : 'creature'} Ward Potion`, '+10% absorption')}
        ${tog('absorb', 'Infused absorption potion', '+15% vs one element, 30 s')}
      </div>
      <label class="in"><span>Attribute food<i>tier 5: +${FOOD_PTS} points</i></span>
        <select data-c="food"><option value="">None</option>${ATTRS.map(([key, n]) => `<option value="${key}" ${C.food === key ? 'selected' : ''}>${n} +${FOOD_PTS}</option>`).join('')}</select></label>
    </section>
    <section class="panel">
      <h2>&#128305; Set bonus</h2>
      <label class="in"><span>Set</span><select data-c="set">${Object.entries(SETS)
        .map(([key, value]) => `<option value="${key}" ${C.set === key ? 'selected' : ''}>${esc(value.n)}</option>`)
        .join('')}</select></label>
      ${
        C.set
          ? `<div class="two">
        <label class="in"><span>Pieces worn<i>bonuses at ${gearSet.tiers.join(' / ')}</i></span><select data-c="pieces">${[1, 2, 3, 4, 5].map(entry => `<option ${C.pieces == entry ? 'selected' : ''}>${entry}</option>`).join('')}</select></label>
        ${gearSet.stacks ? num('stacks', 'Stacks', C.stacks, 0, 25, 1, 'how many you have up') : '<div></div>'}
      </div>
      ${gearSet.cond ? tog('cond', gearSet.cond) : ''}
      <p class="dimtx tiny">${esc(gearSet.note || '')}</p>
      ${o.sf.txt.length ? `<div class="gain">${o.sf.txt.map(esc).join(' &middot; ')}</div>` : `<p class="dimtx tiny">No bonus active with these settings.</p>`}
      <p class="tiny"><a class="wl" data-note="Set Pieces">See every piece and its fixed perks &rarr;</a></p>`
          : '<p class="dimtx tiny">Pick a set to add its bonus to the numbers.</p>'
      }
    </section>
  </div>

  <h2>Attribute planner</h2>
  <p class="lede">Points spent: <b>${total}</b>${C.food ? ` (+${FOOD_PTS} from food)` : ''}. Thresholds and their effects are the game's own tooltips.${real && wd && !wd.over ? ` Your attributes add <b>${(wd.am * 100).toFixed(0)}%</b> of the weapon's gear score damage (${wd.parts.map(part => `${part.k} ${part.v}`).join(', ')}).` : ''}</p>
  <div class="tw"><table><thead><tr><th>Attribute</th><th>Active now</th><th>Next threshold</th></tr></thead><tbody>${attrRows}</tbody></table></div>

  <h2>Save this build</h2>
  <div class="saverow">
    <input id="bname" placeholder="Name it, e.g. Juggernaut 300/200" value="">
    <button class="mini go" id="savebuild">Save</button>
    <button class="mini" id="cmpbuild">Hold for comparison</button>
    <button class="mini" id="resetcalc">Reset</button>
  </div>
  <div id="savedlist"></div>

  <div class="callout note"><span class="ci">&#8505;</span><div><p><b>How the real numbers are worked out.</b> Weapon damage = gear-score damage &times; (1 + level bonus + attribute bonus). Gear-score damage is the weapon's base damage compounded by 1.12% every 5 GS up to 500, then by two-thirds of that up to 800. The attribute bonus is the weapon's scaling &times; the game's own attribute curve (<code>AttributeDefinition</code>). Health is the level's base health plus the Constitution table. The level bonus (2.5% per level) and the gear-score formula are community figures, so if a number looks off, type the <b>weapon damage from your tooltip</b> and your <b>max health</b> from the character sheet, and everything else is worked out from those. Boss stats come from the game's <code>VitalsBaseData</code>.</p></div></div>`;
}
// List your saved calculator snapshots.
function renderSaved() {
  const element = document.getElementById('savedlist');
  if (!element) return;
  const list = LS.get('nw_builds', []);
  const F = (b, value) => (b.real ? fmt(value) : value.toFixed(1));
  element.innerHTML = list.length
    ? `<div class="tw"><table><thead><tr><th>Build</th><th>Weapon / ability</th><th>Hit</th><th>Average</th><th>Taken</th><th></th></tr></thead><tbody>` +
      list
        .map(
          (entry, index) => `<tr><td><b>${esc(entry.name)}</b></td><td>${esc(entry.weapon)} &middot; ${esc(entry.ability)}</td>
      <td>${F(entry, entry.hit)}</td><td>${F(entry, entry.avg)}</td><td>${entry.taken.toFixed(1)}</td>
      <td class="r"><button class="mini" data-load="${index}">Load</button> <button class="mini" data-del="${index}">&times;</button></td></tr>`
        )
        .join('') +
      `</tbody></table></div>`
    : `<p class="dimtx">No saved builds yet.</p>`;
}
// Save the current numbers under a name, to compare later.
function snapshot(name) {
  const o = offence(),
    d = defence();
  return {
    name: name || '(unnamed)',
    weapon: C.weapon,
    ability: C.ability,
    hit: o.hit,
    avg: o.avg,
    taken: d.taken,
    real: o.real,
    state: { ...C }
  };
}
// Wire up the calculator inputs.
function calcEvents() {
  const pattern = key => {
    saveC();
    openView('calc', false);
    if (key) {
      const innerElement = document.querySelector(`[data-c="${key}"]`);
      if (innerElement && innerElement.focus && innerElement.tagName !== 'SELECT') {
        innerElement.focus();
        innerElement.select && innerElement.select();
      }
    }
  };
  document.querySelectorAll('[data-craftword]').forEach(
    innerElement =>
      (innerElement.onclick = event => {
        event.preventDefault();
        craftSearch(innerElement.dataset.craftword);
      })
  );
  document.querySelectorAll('[data-c]').forEach(innerElement => {
    const key = innerElement.dataset.c;
    innerElement.onchange = innerElement.oninput = () => {
      if (innerElement.tagName === 'SELECT') C[key] = key === 'pieces' ? parseInt(innerElement.value) : innerElement.value;
      else C[key] = parseFloat(innerElement.value || 0) || 0;
      if (key === 'weapon') {
        const l = CALC.abilities[C.weapon] || [];
        C.ability = l[0] ? l[0].n : '';
        if (C.boss) applyBoss(C.boss);
      }
      if (key === 'weight') {
        C.mit = WEIGHTS[C.weight];
      }
      if (key === 'set') {
        const gearSet = SETS[C.set];
        if (gearSet && gearSet.tiers) C.pieces = gearSet.tiers[gearSet.tiers.length - 1];
        C.stacks = 0;
        C.cond = false;
      }
      pattern(innerElement.tagName === 'SELECT' ? null : key);
    };
  });
  document.querySelectorAll('[data-ct]').forEach(
    innerElement =>
      (innerElement.onchange = () => {
        C[innerElement.dataset.ct] = innerElement.checked;
        pattern();
      })
  );
  document.querySelectorAll('[data-real]').forEach(
    button =>
      (button.onclick = () => {
        if (button.disabled) return;
        C.real = button.dataset.real === '1';
        pattern();
      })
  );
  document.querySelectorAll('[data-boss]').forEach(
    button =>
      (button.onclick = () => {
        applyBoss(button.dataset.boss);
        openView('calc', false);
      })
  );
  const element = document.getElementById('doimp');
  if (element)
    element.onclick = () => {
      const value = document.getElementById('loimp').value;
      if (!value) return toast('Pick a loadout first');
      if (typeof loadoutToCalc !== 'function') return toast('The loadout builder is not loaded');
      if (value === 'cur') {
        loadoutToCalc(G);
        toast('Imported the loadout builder');
      } else {
        const x = MYLO[+value];
        if (!x) return;
        loadoutToCalc(x.g);
        toast('Imported “' + x.name + '”');
      }
      openView('calc', false);
    };
  document.querySelectorAll('[data-step]').forEach(
    button =>
      (button.onclick = () => {
        const key = button.dataset.step;
        C[key] = clamp((C[key] | 0) + parseInt(button.dataset.by), 0, 500);
        pattern();
      })
  );
  const element2 = document.getElementById('savebuild');
  if (element2)
    element2.onclick = () => {
      const n =
        (document.getElementById('bname').value || '').trim() ||
        'Build ' + (LS.get('nw_builds', []).length + 1);
      const list = LS.get('nw_builds', []);
      list.push(snapshot(n));
      LS.set('nw_builds', list);
      renderSaved();
      toast('Saved “' + n + '”');
    };
  const checkbox = document.getElementById('cmpbuild');
  if (checkbox)
    checkbox.onclick = () => {
      compareSnap = snapshot((document.getElementById('bname').value || 'current').trim());
      LS.set('nw_calc_cmp', compareSnap);
      openView('calc', false);
    };
  const element3 = document.getElementById('clearcmp');
  if (element3)
    element3.onclick = () => {
      compareSnap = null;
      LS.del('nw_calc_cmp');
      openView('calc', false);
    };
  const element4 = document.getElementById('resetcalc');
  if (element4)
    element4.onclick = () => {
      LS.del('nw_calc');
      location.reload();
    };
  document.querySelectorAll('[data-load]').forEach(
    button =>
      (button.onclick = () => {
        const b2 = LS.get('nw_builds', [])[+button.dataset.load];
        if (b2) {
          Object.assign(C, b2.state);
          if (!b2.state.v) {
            C.critD = Math.max(0, (C.critD || 0) - 30);
            C.v = 2;
          }
          saveC();
          openView('calc', false);
          toast('Loaded “' + b2.name + '”');
        }
      })
  );
  document.querySelectorAll('[data-del]').forEach(
    button =>
      (button.onclick = () => {
        const list = LS.get('nw_builds', []);
        list.splice(+button.dataset.del, 1);
        LS.set('nw_builds', list);
        renderSaved();
      })
  );
  renderSaved();
}

/* ================= item database ================= */

/* =====================================================================================================
   items.js - the Items page (search, filters, Season 10 / Pre-Nighthaven tags) and "Equip", which puts an
   item into the loadout builder with its own sockets and fixed perks. Data: items.json (ITEMDB) and the
   item picture sprite sheets (SPRITES).
   Last edited: 2026/12/12 03:03 - equipping a shield fills its own slot (gem, fixed perks, charm sockets from the item). Before that, 2026/12/03 13:57 - gems listed on an item show their stone and what they do when you point at them (gemTip); their pictures now show. Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - Era tag and filter, gem in an "any" socket on equip; equipping resets the fixed perk choice; quick filter buttons on the Items page; tidied and commented.
   ===================================================================================================== */

/* ---------------- DATA KEYS (the game data uses one-letter keys to keep files small) ----------------
   Items (ITEMS / items.json):
     n name     i id        s slot      w weight      t weapon type   r kind       g gear score
     p perks    e set       d description             x icon          src sources  k sockets
     kp charms already in the sockets    fx fixed perks    inf infix      gi gem takes an any-type socket
     gp gem already in place             ng no gem slot    pre pre-Nighthaven item
     rp number of rolled perks           pl / pc pool indexes into perk_pools.json
   Perks (PERKS):  n name  t type (Gem / OffensiveCharm / DefensiveCharm / SkillCharm / Generated)
                   s slots  w weapons  d description  f effects
   Local names in this file are full words; only these data keys stay short.
   -------------------------------------------------------------------------------------------------------- */

let ITEMDB = null,
  SPRITES = [];
const WT2LOAD = {
  Sword: 'Sword and Shield',
  'Round Shield': 'Sword and Shield',
  'Kite Shield': 'Sword and Shield',
  'Tower Shield': 'Sword and Shield'
};
// Find an item in items.json by its name (case-insensitive).
const itemByName = n => {
  if (!ITEMDB || !n) return null;
  const l = n.toLowerCase().trim();
  return ITEMDB.items.find(item => item.n.toLowerCase() === l) || null;
};
// Draw an item's picture from the sprite sheet at the given size.
function itemIcon(item, size = 24) {
  if (!ITEMDB || !item || item.x < 0 || !SPRITES.length)
    return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
  const T = ITEMDB.tile,
    C = ITEMDB.cols,
    sheet = Math.floor(item.x / ITEMDB.per),
    innerIndex = item.x % ITEMDB.per;
  const sc = size / T;
  return `<span class="iic${RARCLS[item.r] ? ' rar-' + RARCLS[item.r] : ''}" style="width:${size}px;height:${size}px;background-image:url(${SPRITES[sheet]});background-size:${C * T * sc}px auto;background-position:-${(innerIndex % C) * T * sc}px -${Math.floor(innerIndex / C) * T * sc}px" title="${esc(item.n)}"></span>`;
}
// An item's perks without empty slots and [bracketed] placeholders.
const cleanPerks = item => (item?.p || []).filter(entry => !/^Empty |^\[/.test(entry));
const RARCLS = { Artifact: 'art', Named: 'named', Set: 'set', PVP: 'pvp' };
let IQ = { q: '', slot: '', rar: '', wt: '', era: '', qf: '', page: 0 }; // qf = quick filter button (Admin > Site editor)
// "s10" for Nighthaven gear, "old" for pre-Nighthaven gear, "" if unknown.
const itemEra = index => (index.rp === undefined ? '' : index.pre ? 'old' : 's10');
const ERA = { s10: 'Season 10', old: 'Pre-Nighthaven' };
// The little Season 10 / Pre-Nighthaven tag shown next to an item.
const eraBadge = index => {
  const era = itemEra(index);
  return era
    ? `<span class="era era-${era}" title="${era === 's10' ? 'Nighthaven gear: fixed perks and charm sockets' : 'Older gear: perks rolled when it dropped, no charm sockets'}">${ERA[era]}</span>`
    : '';
};
// Draw the Items page (search box, filters, one row per item).
function viewItems() {
  if (!ITEMDB) return `<h1>Items</h1><p class="lede">items.json did not load.</p>`;
  const q = IQ.q.trim().toLowerCase();
  let list = ITEMDB.items.filter(
    item =>
      (!q ||
        item.n.toLowerCase().includes(q) ||
        item.p.some(entry => entry.toLowerCase().includes(q)) ||
        (item.src || []).some(entry => entry.toLowerCase().includes(q))) &&
      (!IQ.slot || item.s === IQ.slot) &&
      (!IQ.rar || item.r === IQ.rar) &&
      (!IQ.wt || item.t === IQ.wt) &&
      (!IQ.era || itemEra(item) === IQ.era) &&
      (!IQ.qf || !seFilterById(IQ.qf) || seMatch(item, seFilterById(IQ.qf)))
  );
  const pages = Math.max(1, Math.ceil(list.length / 10));
  IQ.page = Math.min(IQ.page, pages - 1);
  const shown = list.slice(IQ.page * 10, IQ.page * 10 + 10);
  const slots = [
    'Weapon',
    'Shield',
    'Helmet',
    'Chest',
    'Gloves',
    'Pants',
    'Boots',
    'Amulet',
    'Ring',
    'Earring'
  ];
  const rars = ['Artifact', 'Named', 'Set', 'PVP', 'Crafting', 'Loot'];
  const wts = [...new Set(ITEMDB.items.map(item => item.t).filter(Boolean))].sort();
  const pager = `<div class="ipager"><button class="mini" data-ipg="-1" ${IQ.page === 0 ? 'disabled' : ''}>&larr; Prev</button>
    <span>Page <b>${IQ.page + 1}</b> of ${pages} &middot; ${list.length} items</span>
    <button class="mini" data-ipg="1" ${IQ.page >= pages - 1 ? 'disabled' : ''}>Next &rarr;</button></div>`;
  return `<h1>Items</h1>
  <p class="lede">${ITEMDB.items.length.toLocaleString()} endgame items from your game's own item tables. Searches names, perks <i>and</i> where things drop, so "gorgon", "Refreshing" or "Chardis" all work.${ITEMDB.srcNote ? ` <span class="credit">Drop sources and pictures from <a href="https://nw-buddy.de" target="_blank" rel="noopener">NW Buddy</a>.</span>` : ''}</p>
  <div class="filters" data-h="Search items">
    <input id="iq" class="isearch" placeholder="Search items or perks, e.g. gorgon" value="${esc(IQ.q)}" autocomplete="off">
    <div class="frow"><span class="fl">Slot</span>${['', ...slots].map(entry => `<button class="chip ${IQ.slot === entry ? 'on' : ''}" data-is="${esc(entry)}">${esc(entry) || 'All'}</button>`).join('')}</div>
    <div class="frow"><span class="fl">Type</span>${['', ...rars].map(entry => `<button class="chip ${IQ.rar === entry ? 'on' : ''}" data-ir="${esc(entry)}">${esc(entry) || 'All'}</button>`).join('')}</div>
    <div class="frow"><span class="fl">Era</span>${[
      ['', 'All'],
      ['s10', 'Season 10 (charms)'],
      ['old', 'Pre-Nighthaven (no charms)']
    ]
      .map(([value, l]) => `<button class="chip ${IQ.era === value ? 'on' : ''}" data-iera="${value}">${l}</button>`)
      .join('')}</div>
    ${typeof seFilterList === 'function' && seFilterList('items').length ? `<div class="frow"><span class="fl">Quick</span>${seFilterList('items').map(entry => `<button class="chip ${IQ.qf === entry.id ? 'on' : ''}" data-iqf="${esc(entry.id)}">${esc(entry.label)}</button>`).join('')}</div>` : ''}
    <div class="frow"><span class="fl">Weapon</span><select id="iwt"><option value="">Any</option>${wts.map(entry => `<option ${IQ.wt === entry ? 'selected' : ''}>${esc(entry)}</option>`).join('')}</select></div>
  </div>
  ${pager}
  <div class="ilist">${
    shown
      .map(
        item => `<div class="irow">
     ${itemIcon(item, 40)}
     <div class="ibody"><div class="iname">${esc(item.n)} <span class="rb ${RARCLS[item.r] || ''}">${esc(item.r)}</span> ${eraBadge(item)}</div>
       <div class="imeta">${esc(item.s)}${item.t ? ' &middot; ' + esc(item.t) : ''}${item.w ? ' &middot; ' + esc(item.w) : ''} &middot; GS ${item.g}${item.e ? ' &middot; set: ' + esc(item.e) : ''}</div>
       ${
         item.gp || cleanPerks(item).length
           ? `<div class="iperks">${[item.gp, ...cleanPerks(item)].filter(Boolean)
               .map(
                 entry =>
                   `<span${typeof gemTip === 'function' && gemTip(entry) ? ` class="gci" title="${esc(gemTip(entry))}"` : ''}>${icoFor(entry) ? `<img class="ico" src="${icoFor(entry)}" alt="">` : ''}${esc(entry)}</span>`
               )
               .join('')}</div>`
           : ''
       }
       ${item.src ? `<div class="isrc">&#128205; ${item.src.map(esc).join(' &middot; ')}</div>` : ''}
       ${item.d ? `<div class="idesc">${esc(item.d)}</div>` : ''}</div>
     <div class="lobtns" style="flex-direction:column"><button class="mini go" data-equip="${esc(item.n)}">Equip</button>${typeof favBtn === 'function' ? favBtn('item', item.n) : ''}${item.r === 'Crafting' || /craft/i.test((item.src || []).join(' ')) ? `<button class="mini" data-craftit="${esc(item.n)}">&#9874;&#65039; Craft</button>` : ''}</div></div>`
      )
      .join('') || '<p class="empty">No items match.</p>'
  }</div>
  ${list.length > 10 ? pager : ''}`;
}
// Put an item into the loadout builder, keeping your charms where the socket type still fits.
function equipItem(perk, quiet) {
  if (!perk) return false;
  let kind, id;
  if (['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots'].includes(perk.s)) {
    kind = 'a';
    id = perk.s;
    if (perk.w) G.armor[perk.s].wt = perk.w;
  } else if (['Amulet', 'Ring', 'Earring'].includes(perk.s)) {
    kind = 'j';
    id = perk.s;
  } else if (perk.s === 'Shield') {
    // the shield is its own slot: its gem, fixed perks and charm sockets come from the shield item
    G.w1 = 'Sword and Shield';
    kind = 's';
    id = 1;
  } else {
    const weaponType = WT2LOAD[perk.t] || perk.t;
    id = G.w1 === weaponType ? 1 : G.w2 === weaponType ? 2 : 1;
    kind = 'w';
    G['w' + id] = weaponType;
  }
  const slot = slotRef(kind, id),
    o = slot.o,
    layout = itemLayout(perk, perk.n);
  if (slot.fp) slot.o[slot.fp] = ''; // a new item starts with its usual number of fixed perks
  o[slot.item] = perk.n;
  if (layout.known) {
    // charms: what the item comes with, otherwise keep yours where the socket type still fits
    slot.charms.forEach((charm, index) => {
      const socketType = layout.k[index];
      if (!socketType) {
        o[charm] = '';
        return;
      }
      if (layout.kp[index]) {
        o[charm] = layout.kp[index];
        return;
      }
      const ct = o[charm] ? charmType(o[charm]) : '';
      if (o[charm] && !(socketType === 'A' || ct === socketType)) o[charm] = '';
    });
    slot.perks.forEach((innerPerk, index) => {
      if (index >= layout.r) o[innerPerk] = '';
      else if (o[innerPerk] && charmType(o[innerPerk])) o[innerPerk] = '';
    });
    if (layout.ng) o[slot.gem] = '';
    else if (layout.gp) o[slot.gem] = layout.gp;
    if (layout.gi && o[slot.gem]) {
      const innerIndex = layout.k.lastIndexOf('A');
      if (innerIndex >= 0) o[slot.charms[innerIndex]] = '';
    } // the gem sits in an "any" socket: 5 slots max
  } else {
    const perks = cleanPerks(perk);
    slot.perks.forEach((innerPerk, index) => (o[innerPerk] = perks[index] || ''));
  }
  saveG();
  if (!quiet) toast('Equipped ' + perk.n);
  return true;
}
// Wire up the Items page search, filters, paging and Equip buttons.
function itemsEvents() {
  const element = document.getElementById('iq');
  if (element) {
    element.oninput = () => {
      IQ.q = element.value;
      IQ.page = 0;
      const pos = element.selectionStart;
      openView('items', false);
      const innerElement = document.getElementById('iq');
      innerElement.focus();
      innerElement.setSelectionRange(pos, pos);
    };
  }
  document.querySelectorAll('[data-is]').forEach(
    button =>
      (button.onclick = () => {
        IQ.slot = IQ.slot === button.dataset.is ? '' : button.dataset.is;
        IQ.page = 0;
        openView('items', false);
      })
  );
  document.querySelectorAll('[data-iqf]').forEach(
    button =>
      (button.onclick = () => {
        IQ.qf = IQ.qf === button.dataset.iqf ? '' : button.dataset.iqf;
        IQ.page = 0;
        openView('items', false);
      })
  );
  document.querySelectorAll('[data-iera]').forEach(
    button =>
      (button.onclick = () => {
        IQ.era = button.dataset.iera;
        IQ.page = 0;
        openView('items', false);
      })
  );
  document.querySelectorAll('[data-ir]').forEach(
    button =>
      (button.onclick = () => {
        IQ.rar = IQ.rar === button.dataset.ir ? '' : button.dataset.ir;
        IQ.page = 0;
        openView('items', false);
      })
  );
  const element2 = document.getElementById('iwt');
  if (element2)
    element2.onchange = () => {
      IQ.wt = element2.value;
      IQ.page = 0;
      openView('items', false);
    };
  document.querySelectorAll('[data-ipg]').forEach(
    button =>
      (button.onclick = () => {
        IQ.page += parseInt(button.dataset.ipg);
        openView('items', false);
        window.scrollTo(0, 0);
      })
  );
  document.querySelectorAll('[data-equip]').forEach(
    button =>
      (button.onclick = () => {
        equipItem(itemByName(button.dataset.equip));
      })
  );
  document
    .querySelectorAll('[data-craftit]')
    .forEach(button => (button.onclick = () => craftItemByName(button.dataset.craftit)));
}
/* best-in-slot table in a build note -> items */
function bisFromNote(name) {
  const notePath = NAMES[name];
  if (!notePath) return [];
  const body = META[notePath].body;
  const match = body.match(/## Best in slot[\s\S]*?(\n\|[\s\S]*?)(\n\n|\n##|$)/);
  if (!match) return [];
  return match[1]
    .split('\n')
    .filter(line => /^\|/.test(line) && !/^\|\s*-/.test(line) && !/\|\s*Slot\s*\|/.test(line))
    .map(line => {
      const c = splitRow(line);
      return { slot: (c[0] || '').trim(), item: (c[1] || '').replace(/\*/g, '').trim() };
    });
}
// Turn a "best in slot" text from a note into real items.
function resolveBis(txt) {
  if (!txt || /^crafted/i.test(txt)) return null;
  const cands = txt
    .split(/\s+or\s+|,\s*|\s+\(|\s+—\s+/)
    .map(part => part.replace(/\).*$/, '').trim())
    .filter(Boolean);
  for (const c of [txt, ...cands]) {
    const item = itemByName(c);
    if (item) return item;
  }
  return null;
}

/* ================= loadout builder ================= */

/* =====================================================================================================
   gear.js - the loadout builder and everything around it.
   Sections, top to bottom:
     1. skill trees ............ treePicksFromNote, skillTreeHTML, abilPanel (3 equipped abilities, no repeats)
     2. attributes ............. attrBps, attrRowsHTML
     3. perk lists ............. perksFor, perkByName, s10Fix (old perk names -> Season 10 names)
     4. Season 10 sockets ...... slotRef, itemLayout, sockHTML: draws each item's gem, fixed perks and charm
                                 sockets, enforces the 5-slot rule, no duplicates, and the per-item perk pools
                                 from perk_pools.json (poolLists / poolDLs)
     5. totals and warnings .... allChosen, totals, stackWarnings
     6. presets from notes ..... parseLoadout / applyLoadout read the "## Full loadout" tables in Builds notes
     7. the builder page ....... viewGear, gearEvents, the perk picker popup (pickerOpen ...)
     8. saved loadouts ......... loSync, saveCurrentLoadout, share links (encodeLo / decodeLo)
     9. picture cards .......... gearCard / treesCard draw the PNGs posted to Discord
    10. Discord login + admin .. dUser, renderAcct, checkOwner, the Admin tabs (bot, automod, status ...)
    11. My loadouts + webhooks . viewMyLo, hookApi, postToMyDiscord
   Data: G = the loadout being edited (saved to localStorage as nw_gear), PERKS = gear_perks.json,
         POOLS = perk_pools.json, ITEMDB = items.json, TREES = trees.json.
   Last edited: 2026/12/12 17:52 - Admin > Game data tab (itemsheet.js): every item in the game as an editable sheet. Before that, 2026/12/12 17:09 - PvP drop button gets its own red PvP tag.
//   Before that, 2026/12/12 17:05 - "PvP drop" plain-gear choice on every slot (PvP Rewards Track / PvP drops: 2 fixed perks from the
     game's PvP perk list, 2 charm sockets, a gem takes one; POOLS.genpvp), and PvP-only perks say "PvP only" in the perk
     lists (POOLS.pvp). Before that, 2026/12/12 03:33 - Admin > Alert banner tab (alert.js). Before that, 2026/12/12 03:18 - an item whose gem shares an any-type socket (crafted 730 gear, plain drops) shows 5 lines when
     both are empty, not 6: one shared line (the gem, or a charm via "Use it for a charm instead", SOCKFOR), on the card
     and in the popup. Before that, 2026/12/12 03:03 - the shield is its own slot (kind 's') with its own gem, fixed perks and charm sockets
     (G.shgem, shp1-4, shperk/shoff/shc3/shc4, shfp): its own card and popup next to Weapon 1 when it's Sword and Shield,
     shield gems and the shield perk lists from the game data, written to and read from the build note's Shield row,
     share codes, Clear and the export. Before, the perks shown under the shield were Weapon 1's (the sword's), so the
     two looked shared. Before that, 2026/12/11 20:24 - the map page opens from a link like the other tool pages. Before that, 2026/12/11 20:08 - Admin > Timers tab (timers.js): up to 4 countdown rings for the home page. Before that, 2026/12/11 18:44 - Admin > Map data tab (mapdata.js): the map's master list and your additions sheet. Before that, 2026/12/07 19:14 - "Suggest this as an update" in the builder (editors): writes the loadout back into the build note's Full loadout, Abilities, Skill trees and Attributes tables and opens the change form (noteWithLoadout, swapNoteTable; G.from remembers the build). Before that, 2026/12/07 18:58 - a build taken off the site no longer shows in the builder's preset list (gear_presets.json copy skipped). Before that, 2026/12/07 18:32 - the builder's Clear button puts attributes back to 5 (it set them to 0, which showed -25 / 500). Before that, 2026/12/07 18:26 - attributes never go below 5 each and the points total never shows below 0 (attrPts / fixAttrPts; old saves with 0s are fixed when loaded). Before that, 2026/12/03 20:49 - Admin > Discord bot > 3. Home page announcements: working or why not, recent posts with Publish / Remove / Undo, an "Only posts I publish" / "Every post except removed" switch, and Check now (annStatusHTML, loadAnnStatus; helper Version 27). Before that, 2026/12/03 16:30 - Admin > Discord bot: pick the announcements channel for the home page (saved with the other bot channels). Before that, 2026/12/03 13:55 - gems: the gem box in a slot shows the stone, effect and what it does (gemLine); slot cards show the stone with hover text; the picker shows each gem's stone and runeglass; gem pictures show (they were filed under the long game names). Before that, 2026/12/02 21:52 - a shield artifact counts as an armour artifact (not a weapon one). Before that, 2026/12/02 13:32 - skill trees: passives also open from an ability or child ability in the row above. Before that, 2026/12/02 13:28 - a primary ability opens from any pick in the row above (a passive counts); its child abilities still only open from their own line. Before that, 2026/12/02 13:09 - floating passives also open from an ability line that reaches their row (or lower). Before that, 2026/12/02 13:05 - two kinds of node: abilities open from ability lines, passives from passives, line nodes need their whole line. Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 2026/12/01 11:30 - gem names without the extra word, so every item's full gem list shows (jewellery had only Calming and Lucky). Before that, 2026/12/01 11:05 - restored the 30 Nov changes lost in a test-copy send (any-item search, Drop / Crafted tags, skill tree lines, quick filter, popup fixes) and kept your attribute edits (start at 5). Before that, 2026/11/30 16:55 - item search lists every item for the slot (plain drops and crafted gear too, e.g. Gorgon's Rapier); closing the popup no longer runs an item change twice; Drop / Crafted tag on the gear-score buttons; skill tree lines join the nearest earlier node in the chain (treeLineFrom); a quick filter unselects the gear-score buttons; the slot popup and option lists stay open while the Site editor edits them. Before that, 29 Nov 2026 - quick filter buttons in the item popup and Admin > Site editor tab (siteedit.js); skill tree lines from the game data (nodeReq); attributes in steps of 1; jewellery gems without runeglass; any skill charm on armour and jewellery; World drop 2 or 3 fixed perks; word search in the picker; simpler builder (tabs, slot cards, a popup under each card, plain items by gear score, 1-3 fixed perks on plain drops); 5-slot rule, Season 10 vs pre-Nighthaven gear, no duplicate perks, per-item perk lists (perk_pools.json); tidied and commented.
   ===================================================================================================== */

/* ---------------- DATA KEYS (the game data uses one-letter keys to keep files small) ----------------
   Items (ITEMS / items.json):
     n name     i id        s slot      w weight      t weapon type   r kind       g gear score
     p perks    e set       d description             x icon          src sources  k sockets
     kp charms already in the sockets    fx fixed perks    inf infix      gi gem takes an any-type socket
     gp gem already in place             ng no gem slot    pre pre-Nighthaven item
     rp number of rolled perks           pl / pc pool indexes into perk_pools.json
   Perks (PERKS):  n name  t type (Gem / OffensiveCharm / DefensiveCharm / SkillCharm / Generated)
                   s slots  w weapons  d description  f effects
   Skill tree nodes:  n name  r row  c column  k kind (A ability / P passive / U upgrade / X ultimate)
                      p parent  q required node  d description  i icon  e other
   perk_pools.json:   roll rolled perk lists   sock[{O,D,S,g}] socket lists (offensive, defensive, skill, gem)
                      gen defaults per type and slot   lab exclusive labels
   Local names in this file are full words; only these data keys stay short.
   -------------------------------------------------------------------------------------------------------- */

let PERKS = null,
  PRESETS = null,
  TREES = null,
  POOLS = null;
/* ---------- skill trees (layout + icons from the game data) ---------- */
function treePicksFromNote(name) {
  const notePath = NAMES[name];
  if (!notePath) return {};
  const body = META[notePath].body;
  const position = body.indexOf('### Skill trees');
  if (position < 0) return {};
  let sec = body.slice(position + 15);
  const e = sec.search(/\n##/);
  if (e >= 0) sec = sec.slice(0, e);
  const out = {};
  tableRows(sec)
    .slice(1)
    .forEach(entry => {
      const w = entry[0];
      if (!w) return;
      (out[w] = out[w] || []).push(...(entry[3] || '').split(/\s*,\s*/).filter(part => part && !/^[–—-]$/.test(part)));
    });
  return out;
}
// Weapon damage % text for an ability.
function abilWD(weaponType, a) {
  if (!TREES || !TREES[weaponType]) return '';
  for (const tree of TREES[weaponType]) {
    const n = tree.nodes.find(node => node.n === a);
    if (n) return n.wd || '';
  }
  return '';
}
// An ability and its upgrades, in the order you unlock them.
function treeChain(tree, node) {
  // ability -> upgrade 1 -> upgrade 2 ..., the line you follow in-game
  if (node.k !== 'U') return [];
  const c = [node.p].concat(
    tree.nodes
      .filter(innerNode => innerNode.k === 'U' && innerNode.p === node.p)
      .sort((first, second) => first.r - second.r)
      .map(innerNode => innerNode.n)
  );
  return c.slice(0, c.indexOf(node.n));
}
// The node that must be taken first: the game's own link ("q" in trees.json, from fix-tree-links.py), or for trees
// without game links (Greatsword) the previous step of the ability's upgrade line.
function nodeReq(tree, node) {
  if ('q' in node) return node.q;
  const c = treeChain(tree, node);
  return c.length ? c[c.length - 1] : '';
}
// Where a skill tree node's line comes from. All nodes that need the same ability form a chain: the ability, then its
// nodes from top to bottom (the upgrade under it before a side node on the same row). A node joins the nearest node
// earlier in that chain, so e.g. Spiky Reach joins Deadly Path next to it instead of a long line up to Ice Spikes.
// Which nodes are locked still follows the game data (nodeReq); this only changes the drawing.
function treeLineFrom(tree, node, at) {
  const root = node.q && at[node.q];
  if (!root) return null;
  const order = innerNode => (innerNode === root ? -1 : innerNode.r * 10 + (innerNode.k === 'P' ? 5 : 0) + Math.abs(innerNode.c - root.c) / 10);
  const before = [root, ...tree.nodes.filter(innerNode => innerNode !== node && innerNode.q === node.q && order(innerNode) < order(node))];
  let best = root,
    bd = Infinity;
  for (const x of before) {
    const d = Math.hypot(x.r - node.r, x.c - node.c) + (x.r === node.r ? 0.01 : 0); // a tie goes to the node above
    if (d < bd) {
      bd = d;
      best = x;
    }
  }
  return best;
}
// Skill tree rules (same as site-test/tools/tree_rules.py). Two kinds of node:
//   - active: a main ability (k 'A') and everything attached to its line (k 'U', or any node with a "q" link)
//   - floating: a passive with no line (k 'P', no "q")
// Below the first row:
//   1. a main (primary) ability needs any node picked in the row just above it - a passive counts
//   2. an attached node needs its line: the node it links to and every node above it on that line in its column
//   3. a floating passive needs any node picked in the row just above it (passive, ability or line node), OR an
//      ability line picked in its own row or any row below it
//   4. the ultimate needs any node in the row above, its line if it has one, and 10 other points in its tree
function nodeKind(node) {
  if (node.k === 'X') return 'ult';
  if (node.k === 'A') return 'ability';
  return node.k === 'U' || node.q ? 'attached' : 'floating';
}
// The names a node needs on its line (empty for main abilities and floating passives).
function lineNeeds(tree, node) {
  const need = new Set();
  const req = nodeReq(tree, node);
  if (req) need.add(req);
  if (nodeKind(node) === 'attached' && node.p) {
    need.add(node.p);
    tree.nodes.forEach(other => {
      if (other !== node && other.p === node.p && other.c === node.c && other.r < node.r && nodeKind(other) === 'attached') need.add(other.n);
    });
  }
  return [...need];
}
// The first node on its line that isn't picked yet, or '' when the line is complete.
function missingLine(tree, node, picks) {
  return lineNeeds(tree, node).find(name => !picks.has(name)) || '';
}
// Does the row above allow this node? (rules 1, 3 and 4)
function rowOpen(tree, node, picks) {
  if (node.r === 0) return true;
  const above = tree.nodes.filter(other => other.r === node.r - 1 && picks.has(other.n));
  const kind = nodeKind(node);
  if (kind === 'ability') return above.length > 0;
  if (kind === 'floating')
    return (
      above.length > 0 ||
      tree.nodes.some(other => other.r >= node.r && picks.has(other.n) && (nodeKind(other) === 'ability' || nodeKind(other) === 'attached'))
    );
  if (kind === 'ult') return above.length > 0;
  return true; // attached: its line decides
}
// Why a node is locked, in words for the toast and the tooltip.
function lockReason(tree, node, picks) {
  const missing = missingLine(tree, node, picks);
  if (missing) return `Take ${missing} first`;
  if (!rowOpen(tree, node, picks)) {
    const kind = nodeKind(node);
    if (kind === 'ability') return 'Take a node in the row above first';
    if (kind === 'floating') return 'Take a node in the row above, or an ability line that reaches this row, first';
    return 'Take a node in the row above first';
  }
  return 'The ultimate needs 10 points in this tree first';
}
// Is a skill tree node picked, available or locked?
function treeNodeState(tree, node, picks) {
  if (picks.has(node.n)) return 'on';
  if (missingLine(tree, node, picks)) return 'lock';
  if (!rowOpen(tree, node, picks)) return 'lock';
  if (node.k === 'X' && tree.nodes.filter(innerNode => picks.has(innerNode.n)).length < 10) return 'lock';
  return '';
}
// Drop picks whose prerequisite isn't picked any more.
function cleanTree(weaponType, list) {
  // drop anything whose prerequisite isn't picked (repeat until stable)
  if (!TREES || !TREES[weaponType]) return list || [];
  let list2 = (list || []).filter(entry => TREES[weaponType].some(innerEntry => innerEntry.nodes.some(node => node.n === entry))),
    charm = true;
  while (charm) {
    charm = false;
    const picks = new Set(list2);
    for (const tree of TREES[weaponType])
      for (const node of tree.nodes) {
        if (!picks.has(node.n)) continue;
        const bad =
          !!missingLine(tree, node, picks) ||
          !rowOpen(tree, node, picks) ||
          (node.k === 'X' && tree.nodes.filter(innerNode => picks.has(innerNode.n) && innerNode.k !== 'X').length < 10);
        if (bad) {
          list2 = list2.filter(entry => entry !== node.n);
          charm = true;
        }
      }
  }
  return list2;
}
/* abilities = the ability nodes taken in the tree; up to 3 equipped, never the same one twice */
function treeActives(weaponType, picks) {
  if (!TREES || !TREES[weaponType]) return [];
  const picks2 = new Set(picks || []),
    out = [];
  TREES[weaponType].forEach(entry =>
    entry.nodes.forEach(node => {
      if (node.k === 'A' && picks2.has(node.n)) out.push(node.n);
    })
  );
  return out;
}
// Keep the 3 equipped abilities in step with the skill tree (no repeats).
function syncAbil(n, prefer) {
  const weaponType = G['w' + n];
  if (!TREES || !TREES[weaponType]) return;
  const act = treeActives(weaponType, G.trees[n]),
    list = [];
  (prefer || G.abil[n] || []).forEach(entry => {
    if (act.includes(entry) && !list.includes(entry) && list.length < 3) list.push(entry);
  });
  act.forEach(entry => {
    if (list.length < 3 && !list.includes(entry)) list.push(entry);
  });
  G.abil[n] = list;
}
// The "Equipped abilities" box under a skill tree.
function abilPanel(n) {
  const weaponType = G['w' + n];
  if (!TREES || !TREES[weaponType]) return '';
  const act = treeActives(weaponType, G.trees[n]),
    eq = G.abil[n] || [];
  if (!act.length)
    return `<div class="abpanel"><div class="abhead"><b>Equipped abilities</b> <span class="dimtx small">none yet: take abilities in the ${esc(weaponType)} tree above (the round nodes each line starts from). You can equip 3.</span></div></div>`;
  return `<div class="abpanel"><div class="abhead"><b>Equipped abilities</b> <span class="dimtx small">${eq.length} of 3${act.length > 3 ? ` &middot; you've taken ${act.length} in the tree, so tap one to swap it in` : ''}</span></div><div class="abchips">${act
    .map(entry => {
      const on = eq.includes(entry),
        iconUrl = icoFor(entry, weaponType),
        wd = abilWD(weaponType, entry);
      return `<button type="button" class="abchip${on ? ' on' : ''}" data-abeq="${n}" data-a="${esc(entry)}" aria-pressed="${on}">${iconUrl ? `<img src="${iconUrl}" alt="">` : ''}<span>${esc(entry)}${wd ? `<i>${wd} weapon damage</i>` : ''}</span>${on ? `<b class="abslot" title="Ability slot">${eq.indexOf(entry) + 1}</b>` : ''}</button>`;
    })
    .join('')}</div></div>`;
}
// Draw a weapon's skill tree.
function skillTreeHTML(weaponType, picks, slotN) {
  if (!TREES || !TREES[weaponType]) return '';
  const picks2 = new Set(picks || []);
  const total = TREES[weaponType].reduce((innerTotal, value) => innerTotal + value.nodes.filter(node => picks2.has(node.n)).length, 0);
  const ult = TREES[weaponType].map(entry => entry.nodes.filter(node => picks2.has(node.n)).length);
  return (
    `<div class="stree"><div class="sthead"><b>${esc(weaponType)}</b> <span class="${total > 19 ? 'bad' : ''}">${total} / 19 points</span>${slotN ? ' <i>click a node to add or remove it &middot; dimmed with a lock = take the node above it first</i>' : ''}</div><div class="stpair">` +
    TREES[weaponType]
      .map((entry, index) => {
        const ultOn = entry.nodes.some(node => node.k === 'X' && picks2.has(node.n));
        const at = {};
        entry.nodes.forEach(node => (at[node.n] = node));
        const P = 50,
          C = 22;
        const lines = [];
        const line = (node, node2) =>
          lines.push(
            `<line x1="${node.c * P + C}" y1="${node.r * P + C}" x2="${node2.c * P + C}" y2="${node2.r * P + C}" class="${picks2.has(node.n) && picks2.has(node2.n) ? 'lit' : ''}"/>`
          );
        if (entry.nodes.some(node => 'q' in node))
          // the game's own links, drawn like the game: each node joins the nearest node before it in the same chain
          // (the ability it needs, or another node that needs the same ability), not straight back to the ability
          entry.nodes.forEach(node => {
            const from = treeLineFrom(entry, node, at);
            if (from) line(from, node);
          });
        else
        entry.nodes
          .filter(node => node.k === 'A')
          .forEach(node => {
            const charm = [node].concat(entry.nodes.filter(innerNode => innerNode.k === 'U' && innerNode.p === node.n).sort((first, second) => first.r - second.r));
            for (let innerIndex = 1; innerIndex < charm.length; innerIndex++) {
              const innerNode = charm[innerIndex - 1],
                node2 = charm[innerIndex];
              const lit = picks2.has(innerNode.n) && picks2.has(node2.n);
              lines.push(
                `<line x1="${innerNode.c * P + C}" y1="${innerNode.r * P + C}" x2="${node2.c * P + C}" y2="${node2.r * P + C}" class="${lit ? 'lit' : ''}"/>`
              );
            }
          });
        return (
          `<div class="stcol"><div class="stt">${esc(entry.t)} &middot; ${ult[index]}${ultOn && ult[index] < 10 ? ' <span class="bad">(ultimate needs 10)</span>' : ''}</div><div class="stgrid"><svg class="stlines" width="244" height="294" aria-hidden="true">${lines.join('')}</svg>` +
          entry.nodes
            .map(node => {
              const iconUrl = icoFor(node.n, weaponType);
              const state = treeNodeState(entry, node, picks2);
              const fixedPerks = (node.e || [])
                .map(innerEntry => `${STATLBL[innerEntry.s] || innerEntry.s} ${innerEntry.v}%${innerEntry.a ? '' : ' (when triggered)'}`)
                .join(', ');
              const tip = `${node.n}${node.wd ? ' · ' + node.wd + ' weapon damage' : ''}${node.d ? ' — ' + node.d : ''}${fixedPerks ? ' [' + fixedPerks + ']' : ''}${state === 'lock' ? ' 🔒 ' + lockReason(entry, node, picks2) + '.' : ''}`;
              return `<div class="stn k${node.k} ${state}" style="grid-row:${node.r + 1};grid-column:${node.c + 1}" title="${esc(tip)}" ${slotN ? `data-stn="${slotN}" data-n="${esc(node.n)}"` : ''}>${iconUrl ? `<img src="${iconUrl}" alt="">` : ''}</div>`;
            })
            .join('') +
          `</div></div>`
        );
      })
      .join('') +
    `</div>${treeBonusHTML(weaponType, picks)}</div>`
  );
}
const STATLBL = {
  dmg: 'Damage',
  emp: 'Empower',
  fort: 'Fortify',
  crit: 'Crit chance',
  critd: 'Crit damage',
  pen: 'Armor pen',
  armor: 'Armor',
  dr: 'Damage reduction',
  rend: 'Rend you apply',
  wkn: 'Weaken you apply',
  cdr: 'Cooldown cut',
  haste: 'Haste',
  heal: 'Healing'
};
// Passive bonuses from the picked tree nodes.
function treeBonuses(weaponType, picks) {
  const out = {};
  if (!TREES || !TREES[weaponType]) return out;
  const picks2 = new Set(picks || []);
  TREES[weaponType].forEach(entry =>
    entry.nodes.forEach(node => {
      if (!picks2.has(node.n)) return;
      (node.e || []).forEach(innerEntry => {
        const o = (out[innerEntry.s] = out[innerEntry.s] || { always: 0, trig: 0, from: [] });
        if (innerEntry.a) o.always += innerEntry.v;
        else o.trig += innerEntry.v;
        o.from.push(`${node.n} ${innerEntry.v}%${innerEntry.a ? '' : '*'}`);
      });
    })
  );
  return out;
}
// Draw those bonuses.
function treeBonusHTML(weaponType, picks) {
  const b = treeBonuses(weaponType, picks);
  const keys = Object.keys(STATLBL).filter(key => b[key]);
  if (!keys.length) return '';
  return (
    `<div class="tw stbon"><table><thead><tr><th>What the picked nodes add</th><th class="r">Always on</th><th class="r">When triggered</th><th>From</th></tr></thead><tbody>` +
    keys
      .map(
        key =>
          `<tr><td>${STATLBL[key]}</td><td class="r">${b[key].always ? '+' + +b[key].always.toFixed(1) + '%' : '&ndash;'}</td><td class="r">${b[key].trig ? 'up to +' + +b[key].trig.toFixed(1) + '%' : '&ndash;'}</td><td class="dimtx">${esc(b[key].from.join(', '))}</td></tr>`
      )
      .join('') +
    `</tbody></table><p class="dimtx tiny">Read from each node's tooltip. "When triggered" bonuses need their condition (on block, vs slowed targets, for 5s after a heavy&hellip;), so they won't all be up at once. * = triggered.</p></div>`
  );
}
// Show an SVG diagram from the vault inside a page.
function embedHTML(fname) {
  const match = fname.match(/^(.+) - (.+)\.svg$/);
  if (!match || !TREES || !TREES[match[2]]) return '';
  const picks = treePicksFromNote(match[1])[match[2]] || [];
  return skillTreeHTML(match[2], picks, 0);
}
const G = Object.assign(
  {
    w1: 'Sword and Shield',
    w2: 'War Hammer',
    w1gem: '',
    w2gem: '',
    w1perk: '',
    w2perk: '',
    w1off: '',
    w2off: '',
    w1item: '',
    w2item: '',
    shield: '',
    // the shield's own gem, fixed perks and charm sockets (slot kind 's')
    shgem: '',
    shp1: '',
    shp2: '',
    shp3: '',
    shp4: '',
    shperk: '',
    shoff: '',
    shc3: '',
    shc4: '',
    shfp: '',
    w1p1: '',
    w1p2: '',
    w1p3: '',
    w2p1: '',
    w2p2: '',
    w2p3: '',
    armor: {
      Helmet: { wt: 'Heavy', item: '', gem: '', p1: '', p2: '', p3: '' },
      Chest: { wt: 'Heavy', item: '', gem: '', p1: '', p2: '', p3: '' },
      Gloves: { wt: 'Heavy', item: '', gem: '', p1: '', p2: '', p3: '' },
      Pants: { wt: 'Heavy', item: '', gem: '', p1: '', p2: '', p3: '' },
      Boots: { wt: 'Heavy', item: '', gem: '', p1: '', p2: '', p3: '' }
    },
    jew: {
      Amulet: { item: '', gem: '', p1: '', p2: '' },
      Ring: { item: '', gem: '', p1: '', p2: '' },
      Earring: { item: '', gem: '', p1: '', p2: '' }
    },
    rune: 'Stoneform',
    runev: 'Stalwart',
    note: '',
    abil: { 1: [], 2: [] },
    attrs: { STR: 5, DEX: 5, INT: 5, FOC: 5, CON: 5 }, // all attrs start at 5
    trees: { 1: [], 2: [] }
  },
  LS.get('nw_gear', {})
);
['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots'].forEach(entry => {
  if (G.armor[entry].ch === undefined) G.armor[entry].ch = '';
});
['Amulet', 'Ring', 'Earring'].forEach(entry => {
  if (G.jew[entry].ch === undefined) G.jew[entry].ch = '';
});
if (!G.abil) G.abil = { 1: [], 2: [] };
if (!G.trees) G.trees = { 1: [], 2: [] };
// One attribute value, kept between 5 (where every attribute starts) and 500. Blank, 0 or negative becomes 5.
const attrPts = value => Math.min(500, Math.max(5, Math.round(+value) || 5));
// Every attribute through attrPts, so an old save with 0s (or a typo) can't push the total below 0.
const fixAttrPts = attrs => {
  const out = {};
  ['STR', 'DEX', 'INT', 'FOC', 'CON'].forEach(key => (out[key] = attrPts((attrs || {})[key])));
  return out;
};
G.attrs = fixAttrPts(G.attrs); // all attrs start at 5
// Save the loadout being edited.
const saveG = () => LS.set('nw_gear', G);
const RUNES = [
  'Stoneform',
  'Detonate',
  'Grasping Vines',
  'Dark Ascent',
  'Cannon Blast',
  'Fire Storm',
  'Bile Bomb',
  'Phantom Blades',
  'The Devourer',
  'Primal Fury'
];
const RVARIANTS = ['Minor', 'Cunning', 'Stalwart', 'Brutal'];
const ARMOR_SLOTS = ['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots'];
const JEW_SLOTS = ['Amulet', 'Ring', 'Earring'];
const STACKRULES = [
  [/^Refreshing$|^Refreshing II$/, 'Refreshing', 4, 'No more than 4 in total'],
  [/^Freedom/, 'Freedom', 5, 'Counts in stacks — run 3 or 5, never 1 or 2'],
  [/Punishing/, 'Punishing runeglass', 3, '1-3 only — it has an internal cooldown, so 5 is wasted'],
  [/Shirking Heals/, 'Shirking Heals', 5, 'Each piece adds a stack']
];
/* ---- attributes: a slider for each, with the breakpoints you've reached listed beside it ---- */
const ATTR_LIST = [
  ['STR', 'Strength', 'Str'],
  ['DEX', 'Dexterity', 'Dex'],
  ['INT', 'Intelligence', 'Int'],
  ['FOC', 'Focus', 'Foc'],
  ['CON', 'Constitution', 'Con']
];
// Points spent on attributes.
const negativeattrtot = (-25);
const attrTotal = () => Math.max(0, Object.values(G.attrs).reduce((total, value) => total + attrPts(value), 0) + negativeattrtot); // nagativeattrtot is the negative points you start with to ensure it all starts at 0
// Breakpoints for an attribute (what you get at 50, 100, 150 ...).
function attrBps(c) {
  const attrInfo = (CALC && CALC.attrs && CALC.attrs[c]) || {};
  return Object.keys(attrInfo)
    .map(Number)
    .sort((first, second) => first - second)
    .map(key => {
      const parts = String(attrInfo[key])
        .split('•')
        .map(part => part.trim())
        .filter(Boolean);
      return { n: key, fight: parts[0] || '', gather: parts.slice(1).join(' · ') };
    });
}
// Draw one attribute's breakpoint list.
function attrListHTML(c, value) {
  const bps = attrBps(c);
  if (!bps.length) return '';
  const got = bps.filter(entry => value >= entry.n),
    next = bps.find(entry => value < entry.n);
  return (
    (got.length
      ? got
          .map(
            entry =>
              `<li class="got"><b>${entry.n}</b><span>${esc(entry.fight)}${entry.gather ? `<i>${esc(entry.gather)}</i>` : ''}</span></li>`
          )
          .join('')
      : '<li class="none">No breakpoints reached yet</li>') +
    (next
      ? `<li class="next"><b>${next.n}</b><span>Next: ${esc(next.fight)} <i>(${next.n - value} more)</i></span></li>`
      : '')
  );
}
// Draw all five attribute rows.
function attrRowsHTML() {
  return ATTR_LIST.map(([key, l, c]) => {
    const value = attrPts(G.attrs[key]); //Attributes start at 5, not 0
    const marks = attrBps(c)
      .map(entry => `<span style="left:${entry.n / 5}%" class="${value >= entry.n ? 'on' : ''}" title="${entry.n}"></span>`)
      .join('');
      // below physically shows the slider at 5
    return `<div class="attrrow">
      <div class="attrctl"><div class="attrhd"><span>${l}</span><input type="number" class="attrnum" id="av-${key}" min="5" max="500" step="1" value="${value}" data-grn="${key}" aria-label="${l} points"></div>
        <div class="attrtrack"><input type="range" min="5" max="500" step="1" value="${value}" data-gr="${key}" aria-label="${l}"><div class="attrmarks">${marks}</div></div></div>
      <ul class="attrbp" id="ab-${key}">${attrListHTML(c, value)}</ul></div>`;
  }).join('');
}
// Wire up the attribute inputs.
function attrEvents() {
  document.querySelectorAll('[data-gr]').forEach(element => {
    const key = element.dataset.gr,
      c = ATTR_LIST.find(entry => entry[0] === key)[2]; // the short name (Str, Dex ...) the breakpoint list looks up
    element.oninput = () => {
      const others = attrTotal() - attrPts(G.attrs[key]);
      let value = Math.min(Math.max(5, Math.round(+element.value) || 5), Math.max(5, 500 - others)); // steps of 1 point, 5 is the minimum value
      if (+element.value !== value) element.value = value; // keep the slider from showing more points than you have left
      G.attrs[key] = value;
      document.getElementById('av-' + key).value = value;
      document.getElementById('ab-' + key).innerHTML = attrListHTML(c, value);
      element.parentElement
        .querySelectorAll('.attrmarks span')
        .forEach(select => select.classList.toggle('on', value >= +select.title));
      const target = document.getElementById('attrtot');
      if (target) {
        const tot = attrTotal();
        target.textContent = tot + ' / 500 points';
        target.classList.toggle('bad', tot > 500);
      }
    };
    element.onchange = () => {
      saveG();
      openView('gear', false);
    }; // totals and the summary card refresh when you let go
  });
  // the number box next to each slider: type an exact value (it moves the slider too)
  document.querySelectorAll('[data-grn]').forEach(box => {
    const slider = document.querySelector(`[data-gr="${box.dataset.grn}"]`);
    box.oninput = () => {
      if (box.value === '') return;
      slider.value = box.value;
      slider.oninput();
    };
    box.onchange = () => slider.onchange();
  });
}
/* ---- loadout builder: every heading folds. Open/closed is remembered (all open the first time) ---- */
function gearFold() {
  const col = document.querySelector('.gearwrap > div');
  if (!col) return;
  let st = {};
  try {
    st = JSON.parse(localStorage.getItem('nw_gearfold') || '{}');
  } catch (error) {}
  let body = null;
  for (const element of [...col.children]) {
    if (element.tagName === 'H2') {
      const key = element.textContent
        .replace(/[^A-Za-z ]/g, '')
        .trim()
        .split(' ')[0]
        .toLowerCase();
      const sec = document.createElement('section');
      sec.className = 'sec gsec';
      sec.dataset.gf = key;
      body = document.createElement('div');
      body.className = 'secb';
      element.before(sec);
      sec.append(element, body);
      element.classList.add('sech');
      element.tabIndex = 0;
      element.setAttribute('role', 'button');
      const open = st[key] !== false;
      if (open) {
        sec.classList.add('open');
        element.setAttribute('aria-expanded', 'true');
      } else {
        body.setAttribute('hidden', 'until-found');
        element.setAttribute('aria-expanded', 'false');
      }
      body.addEventListener('beforematch', () => openSec(sec, true));
      continue;
    }
    if (body) body.append(element);
  }
  if (col.querySelector('section.gsec') && !col.querySelector('.secbar')) {
    const bar = document.createElement('div');
    bar.className = 'secbar';
    const any = [...col.querySelectorAll('section.gsec')].some(select => !select.classList.contains('open'));
    bar.innerHTML = `<button class="mini" data-secall="1">${any ? 'Open all sections' : 'Close all sections'}</button>`;
    col.prepend(bar);
  }
}
// Perks that fit a slot, weapon or socket (filters gear_perks.json).
function perksFor(opt) {
  if (!PERKS) return [];
  return PERKS.filter(perk => {
    // jewellery takes the ward / calming / lucky gems (marked Amulet, Ring, Earring), never runeglass, which the game
    // only allows on weapons and armour
    if (opt.gem === 'Jewelry') return perk.t === 'Gem' && ['Amulet', 'Ring', 'Earring'].some(entry => perk.s.includes(entry));
    if (opt.gem) return perk.t === 'Gem' && perk.s.includes(opt.gem);
    if (opt.charmW) return perk.t === 'SkillCharm' && perk.w.includes(opt.charmW);
    if (opt.off) return perk.t === 'OffensiveCharm' || perk.t === 'DefensiveCharm';
    if (opt.slot)
      return (
        perk.t !== 'Gem' &&
        perk.t !== 'SkillCharm' &&
        (perk.s.includes(opt.slot) || perk.s.includes('Armor') || perk.s.includes('Jewelry'))
      );
    return false;
  });
}
/* Season 10 names: the official Nighthaven patch notes name these four charms differently from the game data, so the site
   uses the patch-note names everywhere and still understands the old ones in saved loadouts and share links. */
const S10NAMES = {
  'Empowering Burnout II': 'Fortifying Burnout II',
  'Fortifying Incinerate II': 'Empowering Incinerate II',
  'Fire Harnessing II': 'Flame Harnessing II',
  'Intangible Charge II': 'Refreshing Charge II'
};
const S10RX = new RegExp('\\b(' + Object.keys(S10NAMES).join('|') + ')', 'g');
function s10Names() {
  (PERKS || []).forEach(perk => {
    if (S10NAMES[perk.n]) perk.n = S10NAMES[perk.n];
    // gem names in gear_perks.json carry an extra word ("Elemental Ward IV   Imbued", "Penetrating II   Penetrating");
    // the game and every item's gem list call them just "Elemental Ward IV", so drop it. Without this, only Calming
    // and Lucky (which have no extra word) matched the item gem lists.
    if (perk.t === 'Gem' && perk.n.includes('   ')) perk.n = perk.n.split('   ')[0];
  });
}
const s10Fix = value =>
  typeof value === 'string'
    ? value.replace(S10RX, m => S10NAMES[m]).replace(/\b(I|II|III|IV) {3}[A-Za-z]+\b/g, '$1') // old long gem names

    : Array.isArray(value)
      ? value.map(s10Fix)
      : value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).map(([key, innerValue]) => [key, s10Fix(innerValue)]))
        : value;
// Find a perk in gear_perks.json by name. want = 'Gem' prefers the gem when a gem and a charm share a name
// (Empowered II is both).
const perkByName = (n, want) => {
  if (!n) return null;
  n = s10Fix(n);
  const perks = PERKS || [];
  return (want && perks.find(perk => perk.n === n && perk.t === want)) || perks.find(perk => perk.n === n) || perks.find(perk => perk.n.startsWith(n + '  ')) || null;
};
// A <datalist> of perks, used by the picker popup.
function dl(id, list) {
  return `<datalist id="${id}">${list
    .slice(0, 900)
    .map(entry => {
      const gem = entry.t === 'Gem' && typeof gemInfo === 'function' ? gemInfo(entry.n) : null;
      const pvp = typeof POOLS !== 'undefined' && POOLS && POOLS.pvp && POOLS.pvp.includes(entry.n); // PvP-only perks say so
      return `<option value="${esc(entry.n)}">${pvp ? 'PvP only · ' : ''}${gem && gem.stone ? esc(gem.stone) + ' · ' : ''}${esc(entry.d.slice(0, 170))}</option>`;
    })
    .join('')}</datalist>`;
}
// The "Item (optional)" box at the top of a slot.
function itemField(path, val, listId) {
  const item = itemByName(val);
  return `<div class="pkrow itm">${itemIcon(item, 28)}<input class="pk item" list="${listId}" data-gi="${path}" value="${esc(val || '')}" placeholder="Item (optional) — type to search">${val ? `<button type="button" class="pkx" data-clear="${path}" aria-label="Clear ${esc(val)}" title="Clear">&times;</button>` : ''}${val && item ? `<button class="crbtn" data-craftfind="${esc(val)}" title="How do I craft ${esc(val)}?">&#9874;&#65039;</button>` : ''}</div>`;
}
// The list of items (plus plain-gear choices) for a slot.
function itemDL(id, filt) {
  if (!ITEMDB) return '';
  const old = LS.get('nw_showold', false); // pre-Nighthaven items only when asked for
  // every item for the slot, named or not (plain drops and crafted gear like Gorgon's Rapier too); Season 10 first
  const kindOf = index => (index.r === 'Loot' ? 'Plain drop' : index.r === 'Crafting' ? 'Crafted' : index.r);
  const items = ITEMDB.items
    .filter(item => filt(item) && (old || !item.pre))
    .sort((first, second) => !!first.pre - !!second.pre || second.g - first.g || first.n.localeCompare(second.n))
    .slice(0, 1500);
  return `<datalist id="${id}">${items.map(item => `<option value="${esc(item.n)}">${item.rp === undefined ? '' : item.pre ? 'Pre-Nighthaven · ' : 'Season 10 · '}${esc(kindOf(item))} · GS ${item.g}${item.w ? ' · ' + item.w : ''}</option>`).join('')}</datalist>`;
}
// A gem or perk input with its picture and an x to clear it.
function pin2(path, val, listId, placeholder) {
  const iconUrl = icoFor(val);
  return `<div class="pkrow">${iconUrl ? `<img class="ico" src="${iconUrl}" alt="">` : '<span class="ico none"></span>'}<input class="pk" list="${listId}" data-g="${path}" value="${esc(val || '')}" placeholder="${placeholder}">${val ? `<button type="button" class="pkx" data-clear="${path}" aria-label="Clear ${esc(val)}" title="Clear">&times;</button>` : ''}</div>`;
}
/* ===== Season 10 sockets: every item has its own layout of charm sockets (offense / defense / skill / any), rolled perks,
   fixed perks, an infix and a gem slot. Items without known data (or no item picked) get the general crafted layout. ===== */
const SOCK_MAX = 4,
  ROLL_MAX = 4;
// Items where the gem shares an any-type socket: when both are empty, the shared line is the gem unless you choose a
// charm for it ("kind|id" -> true). Not saved: once a charm or gem is in, the line follows what's in it.
const SOCKFOR = {};
const SOCKNAME = { O: 'Offense', D: 'Defense', S: 'Skill', A: 'Any type' };
const CHARMT = { OffensiveCharm: 'O', DefensiveCharm: 'D', SkillCharm: 'S' };
// Where a slot's item, gem, perks and charms are stored in G, by slot kind (w / a / j).
function slotRef(kind, id, g = G) {
  // the shield (Sword and Shield only): its own gem, perks and charms, stored next to the weapons' in G
  if (kind === 's')
    return {
      o: g,
      item: 'shield',
      gem: 'shgem',
      perks: ['shp1', 'shp2', 'shp3', 'shp4'],
      charms: ['shperk', 'shoff', 'shc3', 'shc4'],
      fp: 'shfp',
      path: key => key,
      label: 'Shield'
    };
  if (kind === 'w')
    return {
      o: g,
      item: 'w' + id + 'item',
      gem: 'w' + id + 'gem',
      perks: ['p1', 'p2', 'p3', 'p4'].map(entry => 'w' + id + entry),
      charms: ['perk', 'off', 'c3', 'c4'].map(entry => 'w' + id + entry),
      fp: 'w' + id + 'fp', // fixed perks chosen for a plain drop (2 or 3 ...), '' = the item's usual number
      path: key => key,
      label: 'Weapon ' + id
    };
  const o = (kind === 'a' ? g.armor : g.jew)[id] || {},
    base = (kind === 'a' ? 'armor.' : 'jew.') + id + '.';
  return {
    o,
    item: 'item',
    gem: 'gem',
    perks: ['p1', 'p2', 'p3', 'p4'],
    charms: ['ch', 'ch2', 'ch3', 'ch4'],
    fp: 'fp',
    path: key => base + key,
    label: id
  };
}
// Every slot in the loadout: 2 weapons, 5 armour, 3 jewellery.
function allSlots(g = G) {
  return [['w', 1]]
    .concat(g.w1 === 'Sword and Shield' ? [['s', 1]] : [], [['w', 2]])
    .concat(
      ARMOR_SLOTS.map(slot => ['a', slot]),
      JEW_SLOTS.map(slot => ['j', slot])
    )
    .map(([key, index]) => Object.assign(slotRef(key, index, g), { kind: key, id: index }));
}
/* plain (non-named) gear: the three kinds from the Season 10 gearing guides */
const GENERIC_GEAR = [
  {
    n: 'PvP drop',
    k: 'AA',
    rp: 2,
    gi: 1,
    pvp: 1, // fixed perks from the PvP perk list (PerkBucket_PostCharmPVP), e.g. Sturdy Fortification II on shields
    d: 'PvP Rewards Track and PvP drops: an infix, 2 fixed perks from the PvP perk list and 2 sockets of any type. A gem takes one of those sockets'
  },
  {
    n: 'Crafted gear (730 GS)',
    k: 'AAA',
    rp: 2,
    gi: 1,
    d: '5 slots: 2 fixed perks (you lock one with a craft mod) and 3 sockets of any type. A gem takes one of those sockets'
  },
  {
    n: 'M3 mutation drop',
    k: 'AAAA',
    rp: 1,
    gi: 1,
    d: '5 slots: 1 fixed perk and 4 sockets of any type. A gem takes one of those sockets'
  },
  {
    n: 'World drop',
    k: 'AAA',
    rp: 3,
    gi: 1,
    flex: 1, // 2 fixed + 3 sockets, or 3 fixed + 2 sockets
    d: 'Up to 5 slots: 2 fixed perks and 3 sockets, or 3 fixed perks and 2 sockets (a gem takes a socket). Open-world drops vary'
  },
  {
    n: 'Pre-Nighthaven gear',
    k: '',
    rp: 3,
    pre: 1,
    d: 'Older gear from before Season 10: up to 3 rolled perks and a gem, no charm sockets'
  }
];
// Find a plain-gear choice (Crafted gear, M3 drop, World drop, Pre-Nighthaven).
const genericGear = n => GENERIC_GEAR.find(entry => entry.n === n);
const GENERIC_RAR = ['Loot', 'Crafting']; // plain drops and crafted items: picked by gear score, not by name
// Plain items for a slot, one per gear score, from the game's own item list (so their perks, gems and charms are exactly
// the game's). Crafted 730 gear is added when the game data has no crafted item for that slot.
function genericOptions(kind, id) {
  if (!ITEMDB) return [];
  const slot = kind === 'w' ? 'Weapon' : kind === 's' ? 'Shield' : id,
    type = kind === 'w' ? (G['w' + id] === 'Sword and Shield' ? 'Sword' : G['w' + id]) : '',
    weaponType = kind === 'a' ? G.armor[id].wt : '';
  const items = ITEMDB.items.filter(
    item => item.rp !== undefined && !item.pre && GENERIC_RAR.includes(item.r) && item.s === slot && (!type || item.t === type) && (!weaponType || !item.w || item.w === weaponType)
  );
  const byGs = {};
  items.forEach(item => (byGs[item.g] = byGs[item.g] || item));
  const out = Object.values(byGs).map(value => ({
    n: value.n,
    g: value.g,
    src: value.r === 'Crafting' ? 'Crafted' : 'Drop', // shown as a tag on the button
    d: `${value.inf ? 'infix ' + value.inf + ', ' : ''}${value.rp} fixed perk${value.rp === 1 ? '' : 's'}, ${(value.k || '').length} socket${(value.k || '').length === 1 ? '' : 's'}${value.gi ? ' (the gem takes one)' : ''}`
  }));
  if (!out.some(entry => entry.g === 730)) out.push({ n: 'Crafted gear (730 GS)', g: 730, src: 'Crafted', d: '2 fixed perks, 3 sockets (the gem takes one)' });
  out.sort((first, second) => second.g - first.g);
  // PvP Rewards Track / PvP drops: their fixed perks roll from the PvP perk list (only where the game data has one for the slot)
  const pvpKey = kind === 'w' ? { 'Sword and Shield': 'Sword' }[G['w' + id]] || G['w' + id] : kind === 's' ? 'Shield' : id;
  if (POOLS && POOLS.genpvp && POOLS.genpvp[pvpKey]) out.push({ n: 'PvP drop', g: 'PvP', src: 'PvP', d: '2 fixed perks from the PvP list, 2 sockets (the gem takes one)' });
  return out;
}
// The item part of a slot's popup: plain item by gear score, or search for a named item.
function itemPicker(kind, id, path, val, listId) {
  const opts = genericOptions(kind, id);
  return `<div class="ipick"><div class="ipl">Plain item by gear score</div><div class="gsbtns">${opts
    .map(option => `<button type="button" class="gsbtn ${val === option.n && !(SLOTEDIT && SLOTEDIT.qf) ? 'on' : ''}" data-gsitem="${esc(path)}|${esc(option.n)}" title="${esc(option.n)} (${option.src === 'Crafted' ? 'crafted' : 'dropped'}): ${esc(option.d)}"><span class="gstop"><b>${option.g}</b><em class="gssrc ${option.src === 'Crafted' ? 'craft' : option.src === 'PvP' ? 'pvp' : 'drop'}">${option.src}</em></span><span>${esc(option.d)}</span></button>`)
    .join('')}</div>
    ${typeof seQuickHTML === 'function' ? seQuickHTML(kind, id, path) : ''}
    ${(() => {
      const item = itemByName(val),
        charm = val ? fpChoices(item, val) : [];
      if (!charm.length) return '';
      const slot = slotRef(kind, id),
        cur = itemLayout(item, val, slot.o[slot.fp]).r;
      return `<div class="ipl">Fixed perks on this drop <span class="dimtx">(drops vary: the rest of its 5 lines are sockets, and the gem takes one)</span></div><div class="fpbtns">${charm.map(entry => `<button type="button" class="fpbtn ${cur === entry ? 'on' : ''}" data-fpset="${entry}">${entry} fixed &middot; ${5 - (itemLayout(item, val, entry).inf ? 1 : 0) - itemLayout(item, val, entry).fx.length - entry} socket${5 - (itemLayout(item, val, entry).inf ? 1 : 0) - itemLayout(item, val, entry).fx.length - entry === 1 ? '' : 's'}</button>`).join('')}</div>`;
    })()}
    <div class="ipl">Or search any item by name <span class="dimtx">(named, plain drops and crafted, e.g. Gorgon's Rapier)</span></div>${itemField(path, opts.some(option => option.n === val) || genericGear(val) ? '' : val, listId)}
    <label class="dimtx tiny oldtog"><input type="checkbox" data-showold ${LS.get('nw_showold', false) ? 'checked' : ''}> Also list older (pre-Nighthaven) items</label></div>`;
}
const SLOT_CAP = 5; // no item ever has more than 5 perk lines (gem, infix, fixed perks and charm sockets together)
// An item's socket layout: charm sockets (k), fixed perks, infix, gem, rolled perks.
function baseLayout(layout, name) {
  if (layout && layout.rp !== undefined)
    return {
      k: layout.k || '',
      kp: layout.kp || [],
      fx: layout.fx || [],
      inf: layout.inf || '',
      ng: !!layout.ng,
      gp: layout.gp || '',
      gi: !!layout.gi,
      pre: !!layout.pre,
      r: layout.rp,
      known: true
    };
  const g = !layout && name ? genericGear(name) : null;
  if (g)
    return {
      k: g.k,
      kp: [],
      fx: [],
      inf: '',
      ng: false,
      gp: '',
      gi: !!g.gi,
      pre: !!g.pre,
      r: g.rp,
      known: true,
      generic: g
    };
  return { k: 'AAAA', kp: [], fx: [], inf: '', ng: false, gp: '', gi: true, r: 3, known: false };
}
// The layout used by the builder. For plain drops and crafted gear the player can choose how many fixed perks the
// item rolled (fp): the rest of its 5 lines are any-type sockets, and the gem takes one of them. Named, set and
// artifact items always keep their own layout.
function itemLayout(item, name, fp) {
  const layout = baseLayout(item, name);
  const plain = (item && GENERIC_RAR.includes(item.r)) || (layout.generic && !layout.generic.pre && !layout.generic.flex);
  fp = +fp || 0;
  if (!fp || !layout.known || layout.pre || !plain) return layout;
  const lines = 5 - (layout.inf ? 1 : 0) - layout.fx.length,
    f = Math.max(1, Math.min(fp, lines - 1));
  return Object.assign({}, layout, { r: f, k: 'A'.repeat(lines - f), kp: [], gi: true, ng: false, fpOn: true });
}
// How many fixed perks a plain item can be chosen with (empty for items whose layout is fixed).
function fpChoices(item, name) {
  const layout = baseLayout(item, name);
  const plain = (item && GENERIC_RAR.includes(item.r)) || (layout.generic && !layout.generic.pre && !layout.generic.flex);
  if (!layout.known || layout.pre || !plain) return [];
  const lines = 5 - (layout.inf ? 1 : 0) - layout.fx.length;
  return [1, 2, 3].filter(entry => entry <= lines - 1);
}
/* how many of the item's 5 lines are open for the player, after the gem takes its socket */
const perkBase = n =>
  String(n || '')
    .trim()
    .toLowerCase()
    .replace(/\s+(i{1,3}|iv|v)$/, ''); // 'Keen II' and 'Keen' are the same perk
/* ===== per-item perk pools (perk_pools.json, from build-perk-pools.py): exactly what the game lets each item roll,
   which charms and gems fit it, and which perks shut each other out. Checked against NW Buddy's data. ===== */
function poolsReady() {
  if (!POOLS) return;
  const fixedPerks = n => (typeof s10Fix === 'function' ? s10Fix(n) : n);
  POOLS.roll = POOLS.roll.map(entry => entry.map(fixedPerks));
  POOLS.sock = POOLS.sock.map(entry => Object.fromEntries(Object.entries(entry).map(([key, value]) => [key, value.map(fixedPerks)])));
  const lab = {};
  Object.entries(POOLS.lab || {}).forEach(([key, value]) => (lab[fixedPerks(key)] = value));
  POOLS.lab = lab;
}
// A perk's exclusive label (perks with the same label can't share an item).
const labOf = n => (POOLS && POOLS.lab ? POOLS.lab[String(n || '').trim()] || '' : '');
function poolLists(kind, item, id, name) {
  if (!POOLS) return null;
  let poolList, poolIndex;
  if (item && item.pl !== undefined && item.pc !== undefined) {
    poolList = item.pl;
    poolIndex = item.pc;
  } else {
    const g = !item && name ? genericGear(name) : null; // plain Season 10 gear: the crafted-gear perk list for that weapon type or slot
    if (!g || g.pre || !POOLS.gen) return null;
    const key = kind === 'w' ? { 'Sword and Shield': 'Sword' }[G['w' + id]] || G['w' + id] : kind === 's' ? 'Shield' : id;
    const e = (g.pvp ? POOLS.genpvp || {} : POOLS.gen)[key];
    if (!e) return null;
    [poolList, poolIndex] = e;
  }
  const x = kind === 'w' ? '' : 'x';
  return {
    pool: true,
    pl: poolList,
    pc: poolIndex,
    gem: 'pg' + kind + poolIndex,
    roll: 'pr' + poolList,
    cO: 'pO' + poolIndex,
    cD: 'pD' + poolIndex,
    cS: 'pS' + poolIndex + x,
    cA: 'pA' + poolIndex + x
  };
}
function poolDLs(gemBase) {
  if (!POOLS) return '';
  const done = new Set();
  let h = '';
  const asP = names => names.map(name => perkByName(name) || { n: name, d: '' });
  const skills = new Set(
    PERKS.filter(perk => perk.t === 'SkillCharm' && [G.w1, G.w2].some(entry => perk.w.includes(entry))).map(perk => perk.n)
  );
  const add = (id, f) => {
    if (done.has(id)) return;
    done.add(id);
    h += f();
  };
  allSlots(G).forEach(slot => {
    const item = itemByName(slot.o[slot.item]);
    const pools = poolLists(slot.kind, item, slot.id, slot.o[slot.item]);
    if (!pools) return;
    const sp = POOLS.sock[pools.pc] || {},
      x = slot.kind !== 'w';
    add(pools.roll, () => dl(pools.roll, asP(POOLS.roll[pools.pl] || [])));
    add(pools.gem, () => {
      const base = gemBase[slot.kind] || [];
      const ok = new Set(sp.g || []);
      const l = base.filter(entry => ok.has(entry.n));
      return dl(pools.gem, l.length ? l : base);
    });
    add(pools.cO, () => dl(pools.cO, asP(sp.O || [])));
    add(pools.cD, () => dl(pools.cD, asP(sp.D || [])));
    const S2 = x ? (sp.S || []).filter(entry => skills.has(entry)).concat((sp.S || []).filter(entry => !skills.has(entry))) : sp.S || []; // armour / jewellery: any weapon, yours first
    add(pools.cS, () => dl(pools.cS, asP(S2)));
    add(pools.cA, () => dl(pools.cA, asP((sp.O || []).concat(sp.D || [], S2))));
  });
  return h;
}
// How many of an item's 5 lines the player can use.
function slotCap(layout) {
  const n = (layout.ng ? 0 : 1) + (layout.inf ? 1 : 0) + layout.fx.length + layout.r + layout.k.length - (layout.gi ? 1 : 0);
  return Math.min(SLOT_CAP, n);
}
// O / D / S for a charm name, "" for anything else.
function charmType(name) {
  const perk = perkByName(name);
  return perk ? CHARMT[perk.t] || '' : '';
}
// A fixed (rolled) perk input, with a red note if it doesn't fit.
function rollField(path, val, listId, placeholder, era) {
  const charmKind = val ? charmType(val) : '';
  const innerIndex = val && / II$/.test(val),
    known = val && perkByName(val);
  const allowed = rollField.allowed;
  const warn =
    !charmKind && val && allowed && !allowed.has(val)
      ? "This item can't roll that perk (it isn't in the item's perk list)"
      : charmKind
        ? era === 'old'
          ? `${SOCKNAME[charmKind]} charm: pre-Nighthaven gear can't take charms`
          : `${SOCKNAME[charmKind]} charm: put it in a charm socket. Fixed perks can't be swapped for charms`
        : known && era === 'old' && innerIndex
          ? 'Season 10 (II) perk: these only roll on Nighthaven gear'
          : known && era === 's10' && !innerIndex
            ? 'Old perk: Nighthaven gear rolls the II versions'
            : '';
  return (
    pin2(path, val, listId, placeholder).replace(
      '<div class="pkrow">',
      `<div class="pkrow${warn ? ' misfit' : ''}">`
    ) + (warn ? `<div class="misfitmsg">${esc(warn)}</div>` : '')
  );
}
// A charm socket input with its type badge, red note if the charm doesn't fit.
function charmField(path, val, socketType, listId, pre) {
  const ct = val ? charmType(val) : '',
    perk = val ? perkByName(val) : null;
  const warn = !val
    ? ''
    : !perk
      ? ''
      : !ct
        ? 'Not a charm: rolled perks go in the perk fields'
        : socketType !== 'A' && ct !== socketType
          ? `${SOCKNAME[ct]} charm, but this is ${socketType === 'O' ? 'an' : 'a'} ${SOCKNAME[socketType].toLowerCase()} socket`
          : '';
  const iconUrl = icoFor(val);
  return `<div class="pkrow sock${warn ? ' misfit' : ''}"><span class="skt skt-${socketType}" title="${SOCKNAME[socketType]} socket">${socketType === 'A' ? 'Any' : SOCKNAME[socketType]}</span>${iconUrl ? `<img class="ico" src="${iconUrl}" alt="">` : ''}<input class="pk" list="${listId}" data-g="${path}" value="${esc(val || '')}" placeholder="${socketType === 'A' ? 'Charm (any type)' : SOCKNAME[socketType] + ' charm'}${pre ? ' · comes with ' + esc(pre) : ''}">${val ? `<button type="button" class="pkx" data-clear="${path}" aria-label="Clear ${esc(val)}" title="Clear">&times;</button>` : ''}</div>${warn ? `<div class="misfitmsg">${esc(warn)}</div>` : ''}`;
}
// A filled field that doesn't fit the item any more, shown so it can be cleared.
function overField(path, val, listId, why) {
  return (
    pin2(path, val, listId, '').replace('<div class="pkrow">', '<div class="pkrow misfit">') +
    `<div class="misfitmsg">${esc(why)} &middot; clear it to remove</div>`
  );
}
// Draw one slot: fixed perks, gem, rolled perks, charm sockets and the "x of 5 slots" counter.
function sockHTML(kind, id, lists) {
  const slot = slotRef(kind, id),
    o = slot.o,
    item = itemByName(o[slot.item]),
    layout = itemLayout(item, o[slot.item], o[slot.fp]),
    itemName = item ? item.n : layout.generic ? layout.generic.n : '';
  const pools = poolLists(kind, item, id, o[slot.item]);
  if (pools) lists = pools;
  rollField.allowed = pools ? new Set(POOLS.roll[pools.pl] || []) : null;
  const sp = pools ? POOLS.sock[pools.pc] || {} : null;
  let h = '',
    used = 0,
    over = 0;
  const era = layout.known ? (layout.pre ? 'old' : item || layout.generic ? 's10' : '') : '';
  const rl = lists.pool
    ? lists.roll
    : era === 'old'
      ? lists.roll + 'o'
      : era === 's10'
        ? lists.roll + '2'
        : lists.roll;
  if (era === 'old')
    h += `<div class="eranote"><span class="era era-old">Pre-Nighthaven</span> No charm sockets: its perks rolled when it dropped and can't be changed.</div>`;
  else if (era === 's10' && item)
    h += `<div class="eranote"><span class="era era-s10">Season 10</span> Fixed perks plus charm sockets.</div>`;
  const ov = (path, val, list, why) => {
    over++;
    return overField(path, val, list, why);
  };
  const fixedN = (layout.inf ? 1 : 0) + layout.fx.length;
  used += fixedN;
  if (layout.known && fixedN)
    h += `<div class="fixedp">${layout.inf ? `<span class="fx inf" title="Infix: comes with the item">&#10022; ${esc(layout.inf)}</span>` : ''}${layout.fx.map(entry => `<span class="fx" title="Fixed perk: comes with the item and can't be changed">&#128274; ${esc(entry)}</span>`).join('')}</div>`;
  // sockets the player can fill. When the gem lives in an "any" socket (gi), gem and last "any" socket share one slot
  let parts = layout.k.split(''),
    charmsInSockets = layout.kp.slice();
  const lastA = parts.lastIndexOf('A');
  const gemOn = !layout.ng && !!o[slot.gem];
  // World drop: 2 fixed perks + 3 sockets or 3 fixed perks + 2 sockets, so it uses the open 5-slot layout below
  const flex = !!(layout.generic && layout.generic.flex);
  const shared = layout.gi && !layout.ng && lastA >= 0 && !flex;
  const lastAOn = shared && !!o[slot.charms[lastA]] && !charmsInSockets[lastA];
  let gemHidden = false;
  const charmPicked = shared && !gemOn && !lastAOn && SOCKFOR[kind + '|' + id]; // both empty, you chose a charm for it
  if (shared && gemOn) {
    parts[lastA] = '';
  } // the gem took the socket
  else if (shared && (lastAOn || charmPicked)) gemHidden = true; // a charm took it (or will), so no room for a gem
  else if (shared) parts[lastA] = ''; // both empty: one line for the two, the gem by default (5 lines, not 6)
  if (layout.ng) {
    h += `<div class="pkrow nosock"><span class="ico none"></span><span class="dimtx tiny">No gem slot on this item</span></div>`;
    if (o[slot.gem]) h += ov(slot.path(slot.gem), o[slot.gem], lists.gem, 'This item has no gem slot');
  } else if (gemHidden)
    h += lastAOn
      ? `<div class="pkrow nosock"><span class="ico none"></span><span class="dimtx tiny">Gem: no room. The gem shares a socket with charm ${lastA + 1}; clear that charm to add a gem.</span></div>`
      : `<div class="pkrow nosock"><span class="ico none"></span><span class="dimtx tiny">Charm ${lastA + 1} instead of a gem (they share a socket).</span><button type="button" class="mini" data-sockfor="${kind}|${id}|0">Use it for a gem</button></div>`;
  else {
    h += pin2(
      slot.path(slot.gem),
      o[slot.gem],
      lists.gem,
      layout.gp ? 'Gem · comes with ' + layout.gp : shared ? 'Gem · or a charm, they share socket ' + (lastA + 1) : 'Gem'
    );
    if (shared && !gemOn && !layout.gp) h += `<div class="sockfor"><button type="button" class="mini" data-sockfor="${kind}|${id}|1">Use it for a charm instead</button></div>`;
    if (o[slot.gem] && typeof gemLine === 'function') h += gemLine(o[slot.gem]); // stone, effect and what it does
    if (gemOn) used++;
  }
  if (layout.known && !flex) {
    slot.perks.forEach((perk, index) => {
      if (index < layout.r) {
        h += rollField(
          slot.path(perk),
          o[perk],
          rl,
          era === 'old' ? 'Rolled perk ' + (index + 1) : 'Fixed perk ' + (index + 1) + ' (rolled or crafted)',
          era
        );
        if (o[perk]) used++;
      } else if (o[perk])
        h += ov(slot.path(perk), o[perk], rl, `${itemName} has ${layout.r || 'no'} fixed perk${layout.r === 1 ? '' : 's'}`);
    });
    slot.charms.forEach((charm, index) => {
      const t = parts[index];
      if (t) {
        h += charmField(slot.path(charm), o[charm], t, lists['c' + t], charmsInSockets[index]);
        if (o[charm]) used++;
      } else if (o[charm])
        h += ov(
          slot.path(charm),
          o[charm],
          lists.cA,
          shared && gemOn && index === lastA
            ? 'The gem is using this socket'
            : era === 'old'
              ? 'Pre-Nighthaven gear has no charm sockets'
              : `${itemName} has ${layout.k.length || 'no'} charm socket${layout.k.length === 1 ? '' : 's'}`
        );
    });
  } else {
    // no item picked: 5 slots in all, and the gem counts as one of them
    let room = SLOT_CAP - used;
    const list = [],
      list2 = [];
    slot.perks.forEach((perk, index) => {
      if (o[perk] && index < (flex ? 3 : ROLL_MAX) && room > 0) {
        list.push(index);
        room--;
      }
    });
    slot.charms.forEach((charm, index) => {
      if (o[charm] && index < (flex ? 3 : SOCK_MAX) && room > 0) {
        list2.push(index);
        room--;
      }
    });
    const lastP = list.length ? Math.max(...list) : -1,
      lastC = list2.length ? Math.max(...list2) : -1;
    const openP = room > 0 && lastP + 1 < 3 ? lastP + 1 : -1; // offer one empty field of each while there is room
    const openC = room > 0 && lastC + 1 < (flex ? 3 : SOCK_MAX) ? lastC + 1 : -1;
    slot.perks.forEach((perk, index) => {
      if (list.includes(index) || index === openP) {
        h += rollField(slot.path(perk), o[perk], lists.roll, 'Fixed perk ' + (index + 1) + ' (rolled or crafted)');
        if (o[perk]) used++;
      } else if (o[perk]) h += ov(slot.path(perk), o[perk], lists.roll, 'Over the 5-slot limit');
    });
    slot.charms.forEach((charm, index) => {
      if (list2.includes(index) || index === openC) {
        h += charmField(slot.path(charm), o[charm], 'A', lists.cA, '');
        if (o[charm]) used++;
      } else if (o[charm]) h += ov(slot.path(charm), o[charm], lists.cA, 'Over the 5-slot limit');
    });
  }
  const cap = layout.known ? slotCap(layout) : SLOT_CAP;
  if (layout.known && !layout.k.length && !layout.r && !fixedN && era !== 'old')
    h += `<div class="dimtx tiny">This item takes no charms or extra perks.</div>`;
  const bits = [];
  if (fixedN) bits.push(fixedN + ' built in');
  if (layout.known && layout.r) bits.push(layout.r + ' fixed perk' + (layout.r === 1 ? '' : 's'));
  if (layout.known && layout.k.length)
    bits.push(layout.k.length + ' socket' + (layout.k.length === 1 ? '' : 's') + (shared ? ' (a gem takes one)' : ''));
  if (layout.known && !layout.ng && !shared) bits.push('gem');
  if (sp) {
    const bad = [];
    if (!layout.ng && o[slot.gem] && sp.g && !sp.g.includes(o[slot.gem]) && !layout.gp) bad.push(o[slot.gem] + ' (gem)');
    slot.charms.forEach(charm => {
      const value = o[charm];
      if (!value) return;
      const innerCharmType = charmType(value);
      if (innerCharmType && sp[innerCharmType] && !sp[innerCharmType].includes(value)) bad.push(value);
    });
    if (bad.length) {
      over += bad.length;
      h += `<div class="misfitmsg">${esc(bad.join(', '))}: doesn't fit this item in the game data (wrong weapon or item type).</div>`;
    }
  }
  if (!sp && kind === 'j' && !layout.ng && o[slot.gem] && !perksFor({ gem: 'Jewelry' }).some(perk => perk.n === o[slot.gem])) {
    over++;
    h += `<div class="misfitmsg">${esc(o[slot.gem])}: runeglass and weapon gems can't go on jewellery.</div>`;
  }
  rollField.allowed = null;
  // the same perk or charm can't sit on one item twice
  const seen = {},
    dups = [];
  const labs = {},
    clash = [];
  [layout.inf, ...layout.fx, ...slot.perks.map(perk => o[perk]), ...slot.charms.map(charm => o[charm])].filter(Boolean).forEach(entry => {
    const b = perkBase(entry);
    if (seen[b] && !dups.includes(entry)) dups.push(entry);
    seen[b] = 1;
    const label2 = labOf(entry);
    if (label2 && labs[label2] && perkBase(labs[label2]) !== b) clash.push(labs[label2] + ' and ' + entry);
    else if (label2) labs[label2] = entry;
  });
  if (dups.length) {
    over += dups.length;
    h += `<div class="misfitmsg">${esc(dups.join(', '))} ${dups.length === 1 ? 'is' : 'are'} on this item twice. An item can't hold the same perk or charm twice, so pick something else.</div>`;
  }
  if (clash.length) {
    over += clash.length;
    dups.push(...clash);
    h += `<div class="misfitmsg">${esc(clash.join('; '))} can't be on the same item: the game treats them as the same kind of perk.</div>`;
  }
  h += `<div class="tiny socknote ${over ? 'slotover' : 'dimtx'}"><b class="slotct">${used} of ${cap} slots</b>${flex ? ' &middot; World drop: 2 fixed perks and 3 sockets, or 3 fixed perks and 2 sockets (a gem takes a socket)' : layout.known ? (bits.length ? ' &middot; ' + bits.join(', ') : '') : ' &middot; No item picked: 5 slots in all (gem, fixed perks and charms). Charms can be swapped any time; fixed perks stay.'}${over && !dups.length ? ` &middot; ${over} perk${over === 1 ? '' : 's'} over the limit: clear ${over === 1 ? 'it' : 'them'}` : ''}</div>`;
  return `<div class="sockgrp" data-fx="${esc([layout.inf, ...layout.fx].filter(Boolean).join('|'))}">${h}</div>`;
}
// Every perk and charm chosen across the loadout.
function allChosen(g = G) {
  const out = [];
  const add = (name, where) => {
    if (!name) return;
    const perk = perkByName(name);
    out.push({ name, where, p: perk });
  };
  allSlots(g).forEach(slot => {
    const o = slot.o;
    add(o[slot.gem], slot.label + ' gem');
    slot.perks.forEach(perk => add(o[perk], slot.label));
    slot.charms.forEach((charm, index) => add(o[charm], slot.label + ' charm' + (index ? ' ' + (index + 1) : '')));
  });
  return out;
}
// Add up stats (fortify, empower, crit ...) from all chosen perks.
function totals(g = G) {
  const sums = { fort: 0, emp: 0, rend: 0, dmg: 0, crit: 0, critd: 0, ls: 0, abs: 0, wkn: 0 },
    contrib = [];
  allChosen(g).forEach(entry => {
    if (!entry.p || !entry.p.f) return;
    Object.keys(entry.p.f).forEach(key => {
      if (key in sums) {
        sums[key] += entry.p.f[key];
        contrib.push({ k: key, v: entry.p.f[key], n: entry.name, w: entry.where });
      }
    });
  });
  return { t: sums, contrib };
}
// Warnings for perks that don't stack and for wearing two artifacts of one kind.
function stackWarnings() {
  const names = allChosen().map(entry => entry.name);
  const out = [];
  STACKRULES.forEach(([pattern, label, max, advice]) => {
    const n = names.filter(name => pattern.test(name)).length;
    if (!n) return;
    const bad =
      label === 'Punishing runeglass' ? n > max : label === 'Freedom' ? ![0, 3, 5].includes(n) : n > max;
    out.push({ label, n, max, advice, bad });
  });
  // one weapon, one armour, one jewellery artifact. A shield artifact (The Wall, Michael, Gladiator) counts as ARMOUR,
  // so a Sword or Flail artifact can be worn with one (checked 2026/12/02: grindout.com, mein-mmo.de artifact guides)
  const isArt = n => {
    const item = itemByName(n);
    return item && item.r === 'Artifact';
  };
  const grp = {
    weapon: [G.w1item, G.w2item],
    armour: [G.shield, ...ARMOR_SLOTS.map(slot => G.armor[slot].item)],
    jewellery: JEW_SLOTS.map(slot => G.jew[slot].item)
  };
  Object.entries(grp).forEach(([key, value]) => {
    const a = value.filter(isArt);
    if (a.length)
      out.push({
        label: key + ' artifact',
        n: a.length,
        max: 1,
        bad: a.length > 1,
        advice: a.length > 1 ? `only one ${key} artifact can be worn at a time (${a.join(', ')})` : a[0]
      });
  });
  return out;
}
/* ---------- presets read from the build notes' "## Full loadout" tables ---------- */
function notePresets() {
  const out = [];
  Object.values(META).forEach(value => {
    if (!value.folder.startsWith(TOP_BUILDS) || !/\n## Full loadout/.test('\n' + value.body)) return;
    const sub = value.folder.split('/').slice(1).join('/') || 'Builds';
    out.push({ name: value.name, folder: label(sub), fromNote: true, modes: noteModes(value.body) });
  });
  (PRESETS || []).forEach(preset => {
    if (typeof REMOVED_PAGES !== 'undefined' && REMOVED_PAGES.has(preset.name)) return; // that build was taken off the site
    if (!out.find(entry => entry.name === preset.name)) out.push(preset);
  });
  return out;
}
// Rows of a markdown table as arrays of cells.
function tableRows(txt) {
  return txt
    .split('\n')
    .filter(line => /^\|/.test(line) && !/^\|\s*:?-/.test(line))
    .map(line => splitRow(line).map(entry => entry.replace(/\*\*/g, '').trim()));
}
// Read a build note's "## Full loadout" table into slots.
function parseLoadout(name) {
  const notePath = NAMES[name];
  if (!notePath) return null;
  const body = META[notePath].body;
  const position = body.indexOf('## Full loadout');
  if (position < 0) return null;
  let sec = body.slice(position + 15);
  const innerIndex = sec.search(/\n## /);
  if (innerIndex >= 0) sec = sec.slice(0, innerIndex);
  const part = h => {
    const innerPosition = sec.indexOf('### ' + h);
    if (innerPosition < 0) return '';
    let t = sec.slice(innerPosition);
    const e = t.slice(4).search(/\n### /);
    return e >= 0 ? t.slice(0, e + 4) : t;
  };
  const main = sec.split('\n### ')[0];
  const rows = tableRows(main);
  const head = rows.shift() || [];
  const col = n => head.findIndex(entry => entry.toLowerCase() === n);
  const index = {
    slot: 0,
    item: col('item'),
    type: col('type'),
    gem: col('gem'),
    p1: col('perk 1'),
    p2: col('perk 2'),
    p3: col('perk 3'),
    ch: col('charm')
  };
  const value = (r, key) => {
    const x = index[key] >= 0 ? r[index[key]] || '' : '';
    return /^[–—-]$/.test(x) ? '' : x;
  };
  const slots = {};
  rows.forEach(row => {
    slots[row[0]] = {
      item: value(row, 'item'),
      type: value(row, 'type'),
      gem: value(row, 'gem'),
      p: [value(row, 'p1'), value(row, 'p2'), value(row, 'p3')],
      ch: value(row, 'ch')
    };
  });
  const ab = tableRows(part('Abilities'))
    .slice(1)
    .map(entry => ({ w: entry[0], a: entry.slice(1).filter(innerEntry => innerEntry && !/^[–—-]$/.test(innerEntry)) }));
  const at = tableRows(part('Attributes'));
  const attrs = {};
  if (at.length > 1) {
    const keys = {
      strength: 'STR',
      dexterity: 'DEX',
      intelligence: 'INT',
      focus: 'FOC',
      constitution: 'CON'
    };
    at[0].forEach((entry, index2) => {
      const key = keys[entry.toLowerCase()];
      if (key) attrs[key] = attrPts(at[1][index2]);
    });
  }
  return { slots, abil: ab, attrs };
}
/* ---------- builder -> build note ----------
   "Suggest this as an update" writes the builder's loadout back into the build note's tables: Full loadout,
   Abilities, Skill trees and Attributes. Every other line of the note stays as it was, and so does any row the
   builder can't show (e.g. a shield's gem and perks) when that slot wasn't changed. parseLoadout reads it back. */
const mdCell = value => String(value == null || value === '' ? '–' : value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const mdRow = cells => '| ' + cells.map(mdCell).join(' | ') + ' |';
const mdTable = (head, rows) =>
  [mdRow(head), '|' + head.map(() => '---').join('|') + '|', ...rows.map(row => (typeof row === 'string' ? row : mdRow(row)))].join('\n');
// The builder's loadout, one entry per slot/table, as text that can be compared. Taken right after a build loads
// (G.fromSnap) and again when suggesting an update: anything unchanged is written back exactly as the note had it.
function loadoutSnap() {
  const pick = (o, keys) => JSON.stringify(keys.map(key => o[key] || ''));
  const gearKeys = ['item', 'wt', 'gem', 'p1', 'p2', 'p3', 'p4', 'ch', 'ch2', 'ch3', 'ch4'];
  const snap = {};
  [1, 2].forEach(n => {
    snap['Weapon ' + n] = pick(G, ['', 'item', 'gem', 'p1', 'p2', 'p3', 'p4', 'perk', 'off', 'c3', 'c4'].map(key => 'w' + n + key));
  });
  snap.Shield = pick(G, ['shield', 'shgem', 'shp1', 'shp2', 'shp3', 'shp4', 'shperk', 'shoff', 'shc3', 'shc4']);
  ARMOR_SLOTS.forEach(slot => (snap[slot] = pick(G.armor[slot], gearKeys)));
  JEW_SLOTS.forEach(slot => (snap[slot] = pick(G.jew[slot], gearKeys)));
  snap.Heartrune = (G.runev || '') + '|' + (G.rune || '');
  snap.abil = JSON.stringify([G.w1, G.w2, G.abil]);
  snap.trees = JSON.stringify([G.w1, G.w2, [...((G.trees || {})[1] || [])].sort(), [...((G.trees || {})[2] || [])].sort()]);
  snap.attrs = JSON.stringify(['STR', 'DEX', 'INT', 'FOC', 'CON'].map(key => attrPts(G.attrs[key])));
  return snap;
}
// One gear row: slot, item, type, gem, 3 perks, then extra perks and charms joined with " + ".
function gearRow(slot, item, type, gem, perkList, charmList) {
  const perks = perkList.filter(Boolean);
  return [slot, item || 'Crafted gear (730 GS)', type, gem, perks[0], perks[1], perks[2], [...perks.slice(3), ...charmList].filter(Boolean).join(' + ')];
}
// The Full loadout table from the builder. origLines: the note's own rows by slot name, kept for slots left as they were.
function loadoutTable(origLines, same) {
  const rows = [];
  const keepOr = (slot, row) => rows.push(same(slot) && origLines[slot] ? origLines[slot] : row); // unchanged slot: the note's own line
  [1, 2].forEach(n => {
    const k = 'w' + n;
    if (!G[k] && !G[k + 'item']) return;
    keepOr(
      'Weapon ' + n,
      gearRow('Weapon ' + n, G[k + 'item'], G[k], G[k + 'gem'], [G[k + 'p1'], G[k + 'p2'], G[k + 'p3'], G[k + 'p4']], [G[k + 'perk'], G[k + 'off'], G[k + 'c3'], G[k + 'c4']])
    );
  });
  if (G.shield && G.w1 === 'Sword and Shield')
    keepOr('Shield', gearRow('Shield', G.shield, '–', G.shgem, [G.shp1, G.shp2, G.shp3, G.shp4], [G.shperk, G.shoff, G.shc3, G.shc4]));
  ARMOR_SLOTS.forEach(slot => {
    const a = G.armor[slot];
    keepOr(slot, gearRow(slot, a.item, a.wt, a.gem, [a.p1, a.p2, a.p3, a.p4], [a.ch, a.ch2, a.ch3, a.ch4]));
  });
  JEW_SLOTS.forEach(slot => {
    const a = G.jew[slot];
    keepOr(slot, gearRow(slot, a.item, '–', a.gem, [a.p1, a.p2, a.p3, a.p4], [a.ch, a.ch2, a.ch3, a.ch4]));
  });
  if (G.rune) {
    const name = (G.runev ? G.runev + ' ' : '') + G.rune.replace(/^The /, '');
    const old = origLines.Heartrune;
    const oldName = old ? splitRow(old)[1].replace(/\*\*/g, '').trim() : '';
    rows.push(old && (same('Heartrune') || oldName === name || oldName.replace(/^The /, '') === G.rune.replace(/^The /, '')) ? old : ['Heartrune', name, '–', '–', '–', '–', '–', '–']);
  }
  // keep the note's own row order (some notes list the shield or Weapon 2 elsewhere); new slots go last
  const order = Object.keys(origLines);
  const slotOf = row => (typeof row === 'string' ? splitRow(row)[0].replace(/\*\*/g, '').trim() : row[0]);
  const rank = row => (order.includes(slotOf(row)) ? order.indexOf(slotOf(row)) : 1000);
  rows.sort((a, b) => rank(a) - rank(b)); // stable: slots not in the note keep the builder's order
  return mdTable(['Slot', 'Item', 'Type', 'Gem', 'Perk 1', 'Perk 2', 'Perk 3', 'Charm'], rows);
}
// Abilities, Skill trees and Attributes tables from the builder.
function abilitiesTable() {
  const rows = [1, 2]
    .filter(n => G['w' + n])
    .map(n => {
      const a = (G.abil && G.abil[n]) || [];
      return [G['w' + n], a[0], a[1], a[2]];
    });
  return mdTable(['Weapon', 'Ability 1', 'Ability 2', 'Ability 3'], rows);
}
function skillTreesTable() {
  const rows = [];
  [1, 2].forEach(n => {
    const w = G['w' + n],
      picks = (G.trees && G.trees[n]) || [];
    if (!w || !TREES || !TREES[w]) return;
    TREES[w].forEach(tree => {
      const names = tree.nodes.filter(node => picks.includes(node.n)).map(node => node.n);
      if (names.length) rows.push([w, tree.t, names.length, names.join(', ')]);
    });
  });
  return mdTable(['Weapon', 'Tree', 'Points', 'Nodes'], rows);
}
function attributesTable() {
  const keys = ['STR', 'DEX', 'INT', 'FOC', 'CON'];
  return mdTable(
    ['Strength', 'Dexterity', 'Intelligence', 'Focus', 'Constitution'],
    [keys.map(key => (attrPts(G.attrs[key]) > 5 ? attrPts(G.attrs[key]) : '–'))]
  );
}
// Replace the first table under a heading (up to the next heading of that level or higher; for "## Full loadout"
// the main table ends at its first ### sub-heading). Adds a missing sub-heading at the end of the Full loadout section.
function swapNoteTable(text, heading, table) {
  const lines = text.split('\n');
  const level = heading.match(/^#+/)[0].length;
  let start = lines.findIndex(line => line.trim() === heading);
  if (start < 0) {
    const fl = lines.findIndex(line => line.trim() === '## Full loadout');
    if (fl < 0) return text;
    let end = lines.findIndex((line, i) => i > fl && /^## /.test(line));
    if (end < 0) end = lines.length;
    lines.splice(end, 0, heading, '', table, '');
    return lines.join('\n');
  }
  let end = lines.findIndex((line, i) => i > start && /^#{2,6}\s/.test(line) && (level === 2 || line.match(/^#+/)[0].length <= level));
  if (end < 0) end = lines.length;
  const t0 = lines.findIndex((line, i) => i > start && i < end && /^\|/.test(line));
  if (t0 < 0) {
    lines.splice(start + 1, 0, '', table);
    return lines.join('\n');
  }
  let t1 = t0;
  while (t1 < end && /^\|/.test(lines[t1])) t1++;
  lines.splice(t0, t1 - t0, table);
  return lines.join('\n');
}
// The build note's text with the builder's loadout written into its tables (null if it has no Full loadout).
function noteWithLoadout(name) {
  const notePath = NAMES[name];
  if (!notePath) return null;
  const body = META[notePath].body;
  if (!/\n## Full loadout/.test('\n' + body)) return null;
  // the note's own gear rows by slot name, so rows the builder can't show stay as they were
  const origLines = {};
  let sec = body.slice(body.indexOf('## Full loadout'));
  const cut = sec.slice(3).search(/\n## /);
  if (cut >= 0) sec = sec.slice(0, cut + 3);
  sec
    .split('\n### ')[0]
    .split('\n')
    .filter(line => /^\|/.test(line) && !/^\|\s*:?-/.test(line))
    .forEach(line => (origLines[splitRow(line)[0].replace(/\*\*/g, '').trim()] = line));
  // compare with what the note gave when it was loaded; only changed slots and tables are rewritten
  const now = loadoutSnap(),
    was = G.from === name && G.fromSnap ? G.fromSnap : {};
  const same = key => was[key] != null && was[key] === now[key];
  let text = swapNoteTable(body, '## Full loadout', loadoutTable(origLines, same));
  if (!same('abil')) text = swapNoteTable(text, '### Abilities', abilitiesTable());
  if (!same('trees')) text = swapNoteTable(text, '### Skill trees', skillTreesTable());
  if (!same('attrs')) text = swapNoteTable(text, '### Attributes', attributesTable());
  return text;
}
// Put a slot's perks and charms where its item really has room: drop what the item already comes with, charms go
// into sockets of their type, other perks into the fixed-perk lines (used when a build or shared loadout is loaded).
function fitSlot(kind, id) {
  const slot = slotRef(kind, id),
    o = slot.o,
    item = itemByName(o[slot.item]),
    layout = itemLayout(item, o[slot.item], o[slot.fp]);
  if (!layout.known) return;
  const flex = !!(layout.generic && layout.generic.flex);
  const built = new Set([layout.inf, ...layout.fx, ...layout.kp].filter(Boolean).map(perkBase));
  const seen = new Set();
  const names = [...slot.perks.map(perk => o[perk]), ...slot.charms.map(charm => o[charm])]
    .filter(entry => entry && !built.has(perkBase(entry)))
    .filter(entry => !seen.has(perkBase(entry)) && seen.add(perkBase(entry)));
  const charms = names.filter(name => charmType(name)),
    perks = names.filter(name => !charmType(name));
  slot.perks.forEach(perk => (o[perk] = ''));
  slot.charms.forEach(charm => (o[charm] = ''));
  if (layout.ng) o[slot.gem] = '';
  else if (layout.gp) o[slot.gem] = layout.gp;
  if (flex) {
    // world drop: up to 3 fixed perks and 3 sockets, 5 lines in all with the gem
    perks.slice(0, 3).forEach((perk, index) => (o[slot.perks[index]] = perk));
    charms.slice(0, 3).forEach((charm, index) => (o[slot.charms[index]] = charm));
    return;
  }
  perks.slice(0, layout.r).forEach((perk, index) => (o[slot.perks[index]] = perk));
  const parts = layout.k.split('');
  if (layout.gi && o[slot.gem]) {
    const innerIndex = parts.lastIndexOf('A');
    if (innerIndex >= 0) parts[innerIndex] = ''; // the gem takes an any-type socket
  }
  parts.forEach((part, index) => {
    if (layout.kp[index]) o[slot.charms[index]] = layout.kp[index];
  });
  charms.forEach(charm => {
    const innerCharmType = charmType(charm);
    let position = parts.findIndex((part, index) => part === innerCharmType && !o[slot.charms[index]]);
    if (position < 0) position = parts.findIndex((part, index) => part === 'A' && !o[slot.charms[index]]);
    if (position >= 0) o[slot.charms[position]] = charm;
  });
}
// Fill the builder from a parsed build note.
function applyLoadout(name, loadout) {
  G.from = name; // the build note this came from (for "Suggest this as an update")
  const real = n => (!n || (/^crafted/i.test(n) && !genericGear(n)) ? '' : n); // plain-gear choices (Crafted gear (730 GS) ...) are kept
  const wlist = CALC ? Object.keys(CALC.abilities) : [];
  ['1', '2'].forEach(entry => {
    const r = loadout.slots['Weapon ' + entry];
    if (!r) return;
    if (wlist.includes(r.type)) G['w' + entry] = r.type;
    G['w' + entry + 'item'] = real(r.item);
    G['w' + entry + 'gem'] = r.gem;
    G['w' + entry + 'p1'] = r.p[0];
    G['w' + entry + 'p2'] = r.p[1];
    G['w' + entry + 'p3'] = r.p[2];
    const parts = r.ch.split(/\s*\+\s*/);
    ['perk', 'off', 'c3', 'c4'].forEach((innerEntry, index) => (G['w' + entry + innerEntry] = parts[index] || ''));
    G['w' + entry + 'p4'] = '';
  });
  G.shield = loadout.slots.Shield ? real(loadout.slots.Shield.item) : '';
  // the shield's own gem, fixed perks and charms from its row
  ['shgem', 'shp1', 'shp2', 'shp3', 'shp4', 'shperk', 'shoff', 'shc3', 'shc4', 'shfp'].forEach(key => (G[key] = ''));
  if (loadout.slots.Shield) {
    const r = loadout.slots.Shield,
      parts = (r.ch || '').split(/\s*\+\s*/);
    G.shgem = r.gem || '';
    ['shp1', 'shp2', 'shp3'].forEach((key, index) => (G[key] = (r.p || [])[index] || ''));
    ['shperk', 'shoff', 'shc3', 'shc4'].forEach((key, index) => (G[key] = parts[index] || ''));
  }
  ARMOR_SLOTS.forEach(slot => {
    const r = loadout.slots[slot];
    const armourSlot = G.armor[slot];
    Object.assign(armourSlot, {
      item: '',
      gem: '',
      p1: '',
      p2: '',
      p3: '',
      p4: '',
      ch: '',
      ch2: '',
      ch3: '',
      ch4: ''
    });
    if (!r) return;
    if (['Light', 'Medium', 'Heavy'].includes(r.type)) armourSlot.wt = r.type;
    const parts = r.ch.split(/\s*\+\s*/);
    Object.assign(armourSlot, {
      item: real(r.item),
      gem: r.gem,
      p1: r.p[0],
      p2: r.p[1],
      p3: r.p[2],
      ch: parts[0] || '',
      ch2: parts[1] || '',
      ch3: parts[2] || '',
      ch4: parts[3] || ''
    });
  });
  JEW_SLOTS.forEach(slot => {
    const r = loadout.slots[slot];
    const jewelSlot = G.jew[slot];
    Object.assign(jewelSlot, {
      item: '',
      gem: '',
      p1: '',
      p2: '',
      p3: '',
      p4: '',
      ch: '',
      ch2: '',
      ch3: '',
      ch4: ''
    });
    if (r) {
      const parts = r.ch.split(/\s*\+\s*/);
      Object.assign(jewelSlot, {
        item: real(r.item),
        gem: r.gem,
        p1: r.p[0],
        p2: r.p[1],
        p3: r.p[2],
        ch: parts[0] || '',
        ch2: parts[1] || '',
        ch3: parts[2] || '',
        ch4: parts[3] || ''
      });
    }
  });
  const hr = loadout.slots.Heartrune;
  if (hr && hr.item) {
    const parts = hr.item.split(' ');
    if (RVARIANTS.includes(parts[0])) {
      G.runev = parts.shift();
    }
    const rn = parts.join(' ');
    G.rune = RUNES.find(entry => entry.toLowerCase() === rn.toLowerCase() || entry === 'The ' + rn) || G.rune;
  }
  G.abil = { 1: [], 2: [] };
  loadout.abil.forEach(entry => {
    const w = WT2LOAD[entry.w] || entry.w;
    if (w === G.w1) G.abil[1] = entry.a.slice(0, 3);
    else if (w === G.w2) G.abil[2] = entry.a.slice(0, 3);
  });
  G.attrs = Object.assign({ STR: 5, DEX: 5, INT: 5, FOC: 5, CON: 5 }, loadout.attrs);
  const tp = treePicksFromNote(name);
  G.trees = { 1: tp[G.w1] || [], 2: tp[G.w2] || [] };
  [1, 2].forEach(entry => {
    const weaponType = G['w' + entry],
      want = G.abil[entry] || [];
    if (!TREES || !TREES[weaponType]) return;
    want.forEach(innerEntry => {
      const node = TREES[weaponType].some(entry2 => entry2.nodes.some(innerNode => innerNode.n === innerEntry && innerNode.k === 'A'));
      if (node && !G.trees[entry].includes(innerEntry) && G.trees[entry].length < 19) G.trees[entry].push(innerEntry);
    });
    syncAbil(entry, want);
  });
  SLOT_ORDER().forEach(([key, id]) => fitSlot(key, id)); // perks and charms go where each item really has room
  const named = [G.w1item, G.shield, G.w2item]
    .concat(
      ARMOR_SLOTS.map(slot => G.armor[slot].item),
      JEW_SLOTS.map(slot => G.jew[slot].item)
    )
    .filter(entry => entry && !genericGear(entry));
  const miss = named.filter(entry => !itemByName(entry));
  G.note =
    `Loaded “${name}” from its Full loadout table: every slot, gem, perk, charm, abilities and attributes. Named items: ${named.length ? named.join(', ') : 'none (all crafted)'}.` +
    (miss.length ? ` Not in the item list: ${miss.join(', ')}.` : '') +
    ' Edit the table in the note to change this preset.';
  G.fromSnap = loadoutSnap(); // what the note gave, to spot which slots and tables you changed afterwards
}
/* ---------- simpler builder: tabs (Gear / Skill trees / Attributes), slot cards and a slot editor popup ----------
   Like NW Buddy's gear sets: every slot is a card showing the item and its lines; clicking it opens one popup with
   that slot's item, gem, perks and charms. The popup reuses sockHTML, so all the rules (5 slots, no duplicates,
   per-item perk lists) still apply. */
let GTAB = LS.get('nw_gtab', 'gear'),
  SLOTEDIT = null; // {k: 'w' | 'a' | 'j', id} while the popup is open
const SLOT_ORDER = () =>
  [['w', 1]].concat(G.w1 === 'Sword and Shield' ? [['s', 1]] : [], [['w', 2]], ARMOR_SLOTS.map(slot => ['a', slot]), JEW_SLOTS.map(slot => ['j', slot]));
// The three tabs above the builder.
function gtabsHTML() {
  const pts = [1, 2].reduce((total, value) => total + ((G.trees && G.trees[value]) || []).length, 0);
  return `<div class="gtabs" role="tablist">${[
    ['gear', '&#9876; Gear'],
    ['trees', `&#127795; Skill trees <span class="dimtx">${pts}</span>`],
    ['attrs', `&#128202; Attributes <span class="dimtx">${attrTotal()}/500</span>`]
  ]
    .map(([key, l]) => `<button type="button" role="tab" class="gtab ${GTAB === key ? 'on' : ''}" aria-selected="${GTAB === key}" data-gtab="${key}">${l}</button>`)
    .join('')}</div>`;
}
// One slot card: item picture and name, then each line the item has (filled or empty), the slot count and any problems.
function gcard(kind, id, label, lists, sub) {
  const slot = slotRef(kind, id),
    o = slot.o,
    itemName = o[slot.item],
    item = itemByName(itemName),
    layout = itemLayout(item, itemName, o[slot.fp]),
    flex = !!(layout.generic && layout.generic.flex);
  // the gem shares the last any-type socket (gi): with a gem in, that socket is the gem's; with both empty, they're one line
  const lastA = layout.k.lastIndexOf('A');
  const sharedSock = layout.gi && !layout.ng && !flex && lastA >= 0 ? lastA : -1;
  const gemSock = sharedSock >= 0 && (o[slot.gem] || (!o[slot.charms[sharedSock]] && !SOCKFOR[kind + '|' + id])) ? sharedSock : -1;
  const html = sockHTML(kind, id, lists),
    cnt = html.match(/(\d+) of (\d+) slots/),
    bad = (html.match(/class="misfitmsg"/g) || []).length;
  const rows = [];
  const row = (value, placeholder, cls = '', tip = '', extra = '') =>
    rows.push(
      `<li class="${value ? '' : 'ph'} ${cls}"${tip ? ` title="${esc(tip)}"` : ''}>${value && icoFor(value) ? `<img class="ico" src="${icoFor(value)}" alt="">` : '<span class="ico none"></span>'}<span>${esc(value || placeholder)}${extra}</span></li>`
    );
  if (layout.known && layout.inf) row(layout.inf, '', 'fxr');
  if (layout.known) layout.fx.forEach(entry => row(entry, '', 'fxr'));
  if (!layout.ng && !(sharedSock >= 0 && !o[slot.gem] && (o[slot.charms[sharedSock]] || SOCKFOR[kind + '|' + id]))) {
    // gem row: "Opportunist IV · Emerald", hover for what it does (left out when a charm is using the gem's socket)
    const gem = o[slot.gem] && typeof gemInfo === 'function' ? gemInfo(o[slot.gem]) : null;
    row(o[slot.gem], 'Gem', 'gemr', gem ? gemTip(o[slot.gem]) : '', gem && gem.stone ? ` <small class="gstone">${esc(gem.stone)}${gem.rune ? ' + ' + esc(gem.rune) : ''}</small>` : '');
  }
  slot.perks.forEach((perk, index) => {
    if (o[perk] || (layout.known && !flex && index < layout.r)) row(o[perk], 'Fixed perk');
  });
  slot.charms.forEach((charm, index) => {
    const socketType = index === gemSock ? '' : layout.k[index];
    if (o[charm]) row(o[charm]);
    else if (socketType && layout.known && !flex) row('', `Empty ${socketType === 'A' ? 'any-type' : SOCKNAME[socketType].toLowerCase()} socket`);
  });
  const extra = ''; // (the shield has its own card now)
  const sel = SLOTEDIT && SLOTEDIT.k === kind && String(SLOTEDIT.id) === String(id);
  return `<button type="button" class="gcard${bad ? ' gbad' : ''}${itemName ? '' : ' gempty'}${sel ? ' gsel' : ''}" data-sloted="${kind}|${esc(String(id))}" aria-label="Edit ${esc(label)}">
    <div class="gch">${item ? itemIcon(item, 44) : '<span class="iic none" style="width:44px;height:44px"></span>'}<div class="gct"><div class="gcl">${esc(label)}${sub ? ` &middot; <span class="dimtx">${esc(sub)}</span>` : ''}</div><div class="gcn">${esc(itemName || 'Empty: click to choose')}</div></div>${cnt ? `<span class="gcc" title="Slots used">${cnt[1]}/${cnt[2]}</span>` : ''}</div>
    <ul class="gcr">${rows.join('')}${extra}</ul>${bad ? `<div class="gcbad">&#9888; ${bad} thing${bad > 1 ? 's' : ''} to fix</div>` : ''}</button>`;
}
// The popup for the slot being edited (empty string when none is open).
function slotEditorHTML(forms) {
  if (!SLOTEDIT || GTAB !== 'gear') return '';
  const { k: key, id } = SLOTEDIT,
    label = key === 'w' ? 'Weapon ' + id : key === 's' ? 'Shield' : id;
  return `<div class="gmodal" id="gmodal"><div class="gmbox" role="dialog" aria-label="${esc(label)}">
    <div class="gmhead"><b>${esc(label)}</b><span class="gmnav"><button type="button" class="mini" data-slotnav="-1" title="Previous slot">&lsaquo; Prev</button><button type="button" class="mini" data-slotnav="1" title="Next slot">Next &rsaquo;</button><button type="button" class="mini go" data-slotclose>Done</button></span></div>
    <div class="gmbody slots">${forms[key](key === 'w' || key === 's' ? +id : id)}</div></div></div>`;
}
// Wire up the tabs, the cards and the popup.
function gearUiEvents() {
  document.querySelectorAll('[data-gtab]').forEach(button => (button.onclick = () => {
    GTAB = button.dataset.gtab;
    LS.set('nw_gtab', GTAB);
    SLOTEDIT = null;
    openView('gear', false);
  }));
  document.querySelectorAll('[data-sloted]').forEach(button => (button.onclick = () => {
    const [key, id] = button.dataset.sloted.split('|');
    SLOTEDIT = { k: key, id: key === 'w' || key === 's' ? +id : id };
    openView('gear', false);
  }));
  const close = () => {
    SLOTEDIT = null;
    openView('gear', false);
  };
  document.querySelectorAll('[data-slotclose]').forEach(button => (button.onclick = close));
  document.querySelectorAll('[data-slotnav]').forEach(button => (button.onclick = () => {
    const L = SLOT_ORDER(),
      position = L.findIndex(([innerKey, id]) => innerKey === SLOTEDIT.k && String(id) === String(SLOTEDIT.id));
    const [key, id] = L[(position + +button.dataset.slotnav + L.length) % L.length];
    SLOTEDIT = { k: key, id };
    openView('gear', false);
  }));
  closeGModal(); // the previous render's popup
  const popup = document.getElementById('gmodal');
  if (popup) {
    document.body.appendChild(popup); // out of <main>, so it covers the whole page above the header
    pickerWire(popup); // the perk / gem / charm pickers inside it
    // sit just under the card that was clicked (or above it near the bottom of the screen), scrolling with the page
    const card = document.querySelector(`[data-sloted="${SLOTEDIT.k}|${CSS.escape(String(SLOTEDIT.id))}"]`);
    if (card) {
      const rect = card.getBoundingClientRect(),
        w = Math.min(460, innerWidth - 16);
      popup.style.width = w + 'px';
      popup.style.left = Math.max(8, Math.min(rect.left + scrollX, scrollX + innerWidth - w - 8)) + 'px';
      popup.style.top = rect.bottom + scrollY + 6 + 'px';
      const mh = popup.offsetHeight;
      if (rect.bottom + 6 + mh > innerHeight && rect.top - 6 - mh > 0) popup.style.top = rect.top + scrollY - 6 - mh + 'px';
    }
    popup.querySelectorAll('[data-gsitem]').forEach(button => (button.onclick = () => {
      const [path, name] = button.dataset.gsitem.split('|');
      const inp = popup.querySelector(`input[data-gi="${CSS.escape(path)}"]`);
      if (!inp) return;
      const slot = slotRef(SLOTEDIT.k, SLOTEDIT.id);
      slot.o[slot.fp] = ''; // a new item starts with its usual number of fixed perks
      SLOTEDIT.qf = ''; // picking by gear score switches the quick filter off
      inp.value = name;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }));
    // quick filter buttons (Admin > Site editor): switch one on to list its items, click an item to use it
    popup.querySelectorAll('[data-qf]').forEach(button => (button.onclick = () => {
      SLOTEDIT.qf = SLOTEDIT.qf === button.dataset.qf ? '' : button.dataset.qf;
      openView('gear', false);
    }));
    popup.querySelectorAll('[data-qfitem]').forEach(button => (button.onclick = () => {
      const value = button.dataset.qfitem, cut = value.indexOf('|');
      const inp = popup.querySelector(`input[data-gi="${CSS.escape(value.slice(0, cut))}"]`);
      if (!inp) return;
      const slot = slotRef(SLOTEDIT.k, SLOTEDIT.id);
      slot.o[slot.fp] = '';
      SLOTEDIT.qf = '';
      inp.value = value.slice(cut + 1);
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }));
    popup.querySelectorAll('[data-sockfor]').forEach(button => (button.onclick = () => {
      const [k, i, charm] = button.dataset.sockfor.split('|');
      SOCKFOR[k + '|' + i] = charm === '1';
      openView('gear', false);
    }));
    popup.querySelectorAll('[data-fpset]').forEach(button => (button.onclick = () => {
      const slot = slotRef(SLOTEDIT.k, SLOTEDIT.id);
      slot.o[slot.fp] = +button.dataset.fpset;
      fitSlot(SLOTEDIT.k, SLOTEDIT.id); // move perks and charms into the new split
      saveG();
      openView('gear', false);
    }));
    popup.querySelectorAll('[data-showold]').forEach(checkbox => (checkbox.onchange = () => {
      LS.set('nw_showold', checkbox.checked);
      openView('gear', false);
    }));
  }
  if (!window.__gmClick) {
    // a click anywhere outside the popup (and outside its option lists) closes it
    window.__gmClick = 1;
    document.addEventListener('mousedown', event => {
      if (!SLOTEDIT) return;
      const target = event.target;
      if (target.closest('#gmodal, .pkpop, #pickbox, [data-sloted]')) return;
      if (typeof SE !== 'undefined' && SE && (!SE.browse || target.closest('.se-ui'))) return; // Site editor: keep it open to edit it
      close();
    });
  }
  if (!window.__gmKey) {
    // Escape closes the popup (unless the perk picker is open, which Escape closes first)
    window.__gmKey = 1;
    document.addEventListener('keydown', event => {
      if (typeof SE !== 'undefined' && SE && !SE.browse) return; // Site editor uses Escape itself
      if (event.key === 'Escape' && SLOTEDIT && !(typeof PKPOP !== 'undefined' && PKPOP && PKPOP.inp)) close();
    });
  }
}
// Draw the loadout builder page.
function viewGear() {
  [1, 2].forEach(entry => {
    const c = cleanTree(G['w' + entry], G.trees[entry]);
    if (c.length !== (G.trees[entry] || []).length) {
      G.trees[entry] = c;
      saveG();
    }
    const before = JSON.stringify(G.abil[entry] || []);
    syncAbil(entry);
    if (JSON.stringify(G.abil[entry]) !== before) saveG();
  });
  if (!PERKS) return `<h1>Loadout builder</h1><p class="lede">gear_perks.json did not load.</p>`;
  const { t: sums, contrib } = totals();
  const warn = stackWarnings();
  const wlist = [
    ...new Set((CALC ? Object.keys(CALC.abilities) : []).concat(['Sword and Shield', 'War Hammer']))
  ].sort();
  const counts = {};
  ARMOR_SLOTS.forEach(slot => (counts[G.armor[slot].wt] = (counts[G.armor[slot].wt] || 0) + 1));
  const load = counts.Heavy >= 3 ? 'Heavy' : counts.Light >= 4 ? 'Light' : 'Medium';
  const gemW = dl('gem_w', perksFor({ gem: 'Weapon' }));
  const gemA = dl('gem_a', perksFor({ gem: 'Armor' }));
  const gemS = dl('gem_s', perksFor({ gem: 'Shield' })); // shield gems (their own list in the game data)
  const gemJ = dl('gem_j', perksFor({ gem: 'Jewelry' })); // jewellery gems (no runeglass)
  const charm1 = dl('ch1', perksFor({ charmW: G.w1 }));
  const charm2 = dl('ch2', perksFor({ charmW: G.w2 }));
  const offd = dl('offd', perksFor({ off: true }));
  const armd = dl('armd', perksFor({ slot: 'Armor' }));
  const jewd = dl('jewd', perksFor({ slot: 'Jewelry' }));
  const chA = dl(
    'chA',
    perksFor({ off: true }).concat(perksFor({ charmW: G.w1 }), perksFor({ charmW: G.w2 }))
  );
  const byT = type => PERKS.filter(perk => perk.t === type),
    skillFor = weapons => PERKS.filter(perk => perk.t === 'SkillCharm' && weapons.some(weapon => perk.w.includes(weapon))),
    // armour and jewellery take any weapon's skill charm: your two weapons' charms first, then the rest
    skillAll = () => skillFor([G.w1, G.w2]).concat(PERKS.filter(perk => perk.t === 'SkillCharm' && ![G.w1, G.w2].some(entry => perk.w.includes(entry))));
  const gen = f => PERKS.filter(perk => perk.t === 'Generated' && f(perk.s));
  const sockDL =
    dl('cO', byT('OffensiveCharm')) +
    dl('cD', byT('DefensiveCharm')) +
    dl('cS1', skillFor([G.w1])) +
    dl('cS2', skillFor([G.w2])) +
    dl('cSx', skillAll()) +
    dl('cA1', byT('OffensiveCharm').concat(byT('DefensiveCharm'), skillFor([G.w1]))) +
    dl('cA2', byT('OffensiveCharm').concat(byT('DefensiveCharm'), skillFor([G.w2]))) +
    dl('cAx', byT('OffensiveCharm').concat(byT('DefensiveCharm'), skillAll())) +
    dl(
      'rW',
      gen(slots => slots.includes('Weapon'))
    ) +
    dl(
      'rA',
      gen(slots => slots.some(slot => ['Armor', ...ARMOR_SLOTS].includes(slot)))
    ) +
    dl(
      'rJ',
      gen(slots => slots.some(slot => ['Jewelry', ...JEW_SLOTS].includes(slot)))
    ) +
    ['W', 'A', 'J']
      .map(entry => {
        const f =
          entry === 'W'
            ? slots => slots.includes('Weapon')
            : entry === 'A'
              ? slots => slots.some(slot => ['Armor', ...ARMOR_SLOTS].includes(slot))
              : slots => slots.some(slot => ['Jewelry', ...JEW_SLOTS].includes(slot));
        const all = gen(f);
        return (
          dl(
            'r' + entry + '2',
            all.filter(innerEntry => / II$/.test(innerEntry.n))
          ) +
          dl(
            'r' + entry + 'o',
            all.filter(innerEntry => !/ II$/.test(innerEntry.n))
          )
        );
      })
      .join('');
  const LW = n => ({ gem: 'gem_w', roll: 'rW', cO: 'cO', cD: 'cD', cS: 'cS' + n, cA: 'cA' + n }),
    LA = { gem: 'gem_a', roll: 'rA', cO: 'cO', cD: 'cD', cS: 'cSx', cA: 'cAx' },
    LJ = { gem: 'gem_j', roll: 'rJ', cO: 'cO', cD: 'cD', cS: 'cSx', cA: 'cAx' },
    LSH = { gem: 'gem_s', roll: 'rA', cO: 'cO', cD: 'cD', cS: 'cSx', cA: 'cAx' };
  const wType = w =>
    Object.keys(WT2LOAD)
      .filter(key => WT2LOAD[key] === w)
      .concat([w]);
  const itDL =
    itemDL('it_w1', index => index.s === 'Weapon' && wType(G.w1).includes(index.t)) +
    itemDL('it_w2', index => index.s === 'Weapon' && wType(G.w2).includes(index.t)) +
    itemDL('it_sh', index => index.s === 'Shield') +
    ARMOR_SLOTS.map(slot => itemDL('it_' + slot, index => index.s === slot)).join('') +
    JEW_SLOTS.map(slot => itemDL('it_' + slot, index => index.s === slot)).join('');
  const wrow = n => `<div class="slot"><div class="sh">Weapon ${n}</div>
    <select data-g="w${n}">${wlist.map(entry => `<option ${G['w' + n] === entry ? 'selected' : ''}>${esc(entry)}</option>`).join('')}</select>
    ${itemPicker('w', n, 'w' + n + 'item', G['w' + n + 'item'], 'it_w' + n)}
    ${sockHTML('w', n, LW(n))}
    ${n === 1 && G.w1 === 'Sword and Shield' ? `<div class="shnote">These are the sword's perks. The shield has its own gem, perks and charms: <button type="button" class="mini" data-sloted="s|1">Edit the shield${G.shield ? ' (' + esc(G.shield) + ')' : ''} &rsaquo;</button></div>` : ''}</div>`;
  const srow = () => `<div class="slot"><div class="sh">Shield</div>
    ${itemPicker('s', 1, 'shield', G.shield, 'it_sh')}
    ${sockHTML('s', 1, LSH)}</div>`;
  const arow = slot => `<div class="slot"><div class="sh">${slot}</div>
    ${itemPicker('a', slot, 'armor.' + slot + '.item', G.armor[slot].item, 'it_' + slot)}
    <select data-g="armor.${slot}.wt">${['Light', 'Medium', 'Heavy'].map(entry => `<option ${G.armor[slot].wt === entry ? 'selected' : ''}>${entry}</option>`).join('')}</select>
    ${sockHTML('a', slot, LA)}</div>`;
  const jrow = slot => `<div class="slot"><div class="sh">${slot}<i class="warnlite">no attributes in S10</i></div>
    ${itemPicker('j', slot, 'jew.' + slot + '.item', G.jew[slot].item, 'it_' + slot)}
    ${sockHTML('j', slot, LJ)}</div>`;
  const chosen = allChosen().filter(entry => entry.p);
  const byGroup = {};
  const allP = notePresets();
  const com = communityLos();
  const modeList = MODES.map(entry => entry[0]).filter(entry => allP.some(innerEntry => (innerEntry.modes || []).includes(entry)));
  const comTags = LO_TAGS.filter(entry => com.some(innerEntry => loTags(innerEntry.mode).includes(entry)));
  const isCom = /^community/.test(G.mode || ''),
    comTag = isCom ? G.mode.split(':')[1] || '' : '';
  if (G.mode && !isCom && !modeList.includes(G.mode)) G.mode = '';
  if (isCom) {
    com
      .filter(entry => !comTag || loTags(entry.mode).includes(comTag))
      .forEach(entry => {
        const key = comTag || 'Community';
        (byGroup[key] = byGroup[key] || []).push({
          name: entry.name + (entry.by ? ' · ' + entry.by : ''),
          value: 'c:' + entry.code,
          fromNote: true
        });
      });
  } else
    allP
      .filter(entry => !G.mode || (entry.modes || []).includes(G.mode))
      .forEach(entry => {
        const key = G.mode || entry.folder;
        (byGroup[key] = byGroup[key] || []).push(entry);
      });
  const pDL = poolDLs({
    w: perksFor({ gem: 'Weapon' }),
    a: perksFor({ gem: 'Armor' }),
    j: perksFor({ gem: 'Jewelry' }),
    s: perksFor({ gem: 'Shield' })
  });
  return (
    gemW +
    gemA +
    gemS +
    gemJ +
    charm1 +
    charm2 +
    offd +
    armd +
    jewd +
    chA +
    sockDL +
    pDL +
    itDL +
    `<h1>Loadout builder</h1>
  <p class="lede">Equip the slots, or load one of your own builds and tweak it. Perk, gem and charm lists are the real Season 10 ones from your game-data export &mdash; start typing in any field to filter.</p>
  <div class="slots lobar">
   <div class="slot lcard"><div class="sh">Start from a build</div>
    <label class="lof"><span>Mode</span><select id="modesel"><option value="">All vault builds</option><optgroup label="Vault builds by mode">${modeList.map(entry => `<option ${G.mode === entry ? 'selected' : ''}>${esc(entry)}</option>`).join('')}</optgroup>
      <optgroup label="Community (${com.length})"><option value="community" ${G.mode === 'community' ? 'selected' : ''}>Community: all</option>${comTags.map(innerComTag => `<option value="community:${esc(innerComTag)}" ${G.mode === 'community:' + innerComTag ? 'selected' : ''}>Community: ${esc(innerComTag)}</option>`).join('')}</optgroup></select></label>
    <label class="lof"><span>Build</span><select id="presetsel"><option value="">&mdash; pick one &mdash;</option>
      ${isCom && !Object.keys(byGroup).length ? '<option disabled>No community loadouts yet</option>' : ''}${Object.keys(
        byGroup
      )
        .sort()
        .map(
          key =>
            `<optgroup label="${esc(key)}">` +
            byGroup[key]
              .map(
                entry =>
                  `<option value="${esc(entry.value || entry.name)}">${esc(entry.name)}${entry.fromNote ? '' : ' (no loadout table)'}</option>`
              )
              .join('') +
            `</optgroup>`
        )
        .join('')}
</select></label>
    <div class="lbtns"><button class="mini go" id="loadpreset">Load</button><button class="mini" id="clearload">Empty everything</button></div>
    ${typeof edCanSuggestBuild === 'function' && edCanSuggestBuild(G.from) ? `<div class="lbtns"><button class="mini" id="sugbuild" title="Opens the change form with this loadout written into the build's tables. The owner approves it first.">&#9998; Suggest this as an update to “${esc(label(G.from))}”</button></div>` : ''}</div>
   <div class="slot lcard"><div class="sh">Save this loadout</div>
    <label class="lof"><span>Name</span><input id="loname" class="pk loname" placeholder="e.g. OPR point tank"></label>
    <label class="lof"><span>Made for</span>${loTagSelect('lomode')}</label>
    <div class="lbtns"><button class="mini go" id="losave">&#128190; Save</button><a class="losub" data-view="myloadouts">&#127760; Submit your loadouts here &rarr;</a></div></div>
  </div>
    ${G.note ? `<div class="loadnote">${esc(G.note)}</div>` : ''}
  <div class="gearwrap">
    <div>
      ${gtabsHTML()}
      ${GTAB === 'gear' ? `<p class="dimtx tiny gearhint">Click a slot to choose its item, gem, perks and charms. Each card lists the item's lines (5 at most) and turns red if something doesn't fit.</p>
      <h2>&#9876; Weapons</h2><div class="gcards">${gcard('w', 1, 'Weapon 1', LW(1), G.w1 === 'Sword and Shield' ? 'Sword' : G.w1)}${G.w1 === 'Sword and Shield' ? gcard('s', 1, 'Shield', LSH, '') : ''}${gcard('w', 2, 'Weapon 2', LW(2), G.w2)}</div>
      <h2>&#128737; Armour <span class="loadtag">${load} load</span></h2>
      <div class="gcards">${ARMOR_SLOTS.map(slot => gcard('a', slot, slot, LA, G.armor[slot].wt)).join('')}</div>
      <h2>&#128141; Jewellery</h2><div class="gcards">${JEW_SLOTS.map(slot => gcard('j', slot, slot, LJ)).join('')}</div>
      <h2>&#10024; Heartrune</h2>
      <div class="slot wide">
        ${icoFor(G.rune, 'Heartrune') ? `<img class="ico big" src="${icoFor(G.rune, 'Heartrune')}" alt="">` : ''}
        <select data-g="runev">${RVARIANTS.map(entry => `<option ${G.runev === entry ? 'selected' : ''}>${entry}</option>`).join('')}</select>
        <select data-g="rune">${RUNES.map(entry => `<option ${G.rune === entry ? 'selected' : ''}>${esc(entry)}</option>`).join('')}</select>
        <a class="wl" data-note="Heart Runes">What each one does &rarr;</a>
      </div>
` : ''}
      ${GTAB === 'trees' ? `      <h2>&#127795; Skill trees</h2>
      ${[1, 2].map(entry => skillTreeHTML(G['w' + entry], G.trees[entry], entry) + abilPanel(entry)).join('')}
` : ''}
      ${GTAB === 'attrs' ? `      <h2>&#128202; Attributes</h2>
      <div class="slot wide attrs">${attrRowsHTML()}
        <div class="attrfoot"><span class="attrtot ${attrTotal() > 500 ? 'bad' : ''}" id="attrtot">${attrTotal()} / 500 points</span>
        <a class="wl" data-note="Attribute Breakpoints">All breakpoints &rarr;</a></div>
      </div>
` : ''}
    </div>
    <aside class="sum">
      <h2>Totals</h2>
      <div class="tw"><table><tbody>
        ${[
          ['fort', 'Fortify', '%'],
          ['emp', 'Empower', '%'],
          ['rend', 'Rend you apply', '%'],
          ['wkn', 'Weaken you apply', '%'],
          ['dmg', 'Flat damage', '%'],
          ['crit', 'Crit chance', '%'],
          ['critd', 'Crit damage', '%'],
          ['ls', 'Lifesteal', '%'],
          ['abs', 'Absorption', '%']
        ]
          .map(
            ([key, l]) =>
              `<tr><td>${l}</td><td class="r">${sums[key] ? '+' + sums[key].toFixed(1) + '%' : '&ndash;'}</td></tr>`
          )
          .join('')}
      </tbody></table></div>
      <button class="mini go" id="tocalc">Send to the calculator &rarr;</button>
      <div class="callout note mini-co"><span class="ci">&#8505;</span><div><p>These are the numbers written on the perks, added up. Most only apply in a condition &mdash; on block, while exhausted, against a slowed target. Treat the total as "everything at once", which is your ceiling, not your average.</p></div></div>
      ${warn.length ? `<h3>Stack checks</h3>${warn.map(entry => `<div class="chk ${entry.bad ? 'bad' : 'ok'}">${entry.bad ? '&#9888;' : '&#10003;'} <b>${entry.n}&times; ${esc(entry.label)}</b> &mdash; ${esc(entry.advice)}</div>`).join('')}` : ''}
      <h3>Items</h3>${
        [
          ['Weapon 1', G.w1item],
          ['Shield', G.shield],
          ['Weapon 2', G.w2item]
        ]
          .concat(ARMOR_SLOTS.map(slot => [slot, G.armor[slot].item]))
          .concat(JEW_SLOTS.map(slot => [slot, G.jew[slot].item]))
          .filter(entry => entry[1])
          .map(
            ([s, n]) =>
              `<div class="eq">${itemIcon(itemByName(n), 22)}<b>${esc(n)}</b><i>${s}</i>${(itemByName(n) || {}).src ? `<div>&#128205; ${esc(itemByName(n).src.slice(0, 2).join(' · '))}</div>` : ''}</div>`
          )
          .join('') || '<p class="dimtx">No items picked &mdash; perks only.</p>'
      }
      <h3>Equipped perks (${chosen.length})</h3>
      ${chosen.length ? chosen.map(entry => `<div class="eq">${icoFor(entry.name) ? `<img class="ico" src="${icoFor(entry.name)}" alt="">` : ''}<b>${esc(entry.name)}</b><i>${esc(entry.where)}</i><div>${esc(entry.p.d.slice(0, 150))}</div></div>`).join('') : '<p class="dimtx">Nothing equipped yet.</p>'}
    </aside>
    ${slotEditorHTML({ w: wrow, a: arow, j: jrow, s: srow })}
  </div>`
  );
}
// Set a value in G by a path like "armor.Helmet.gem".
function setPath(path, val) {
  const bits = path.split('.');
  let o = G;
  while (bits.length > 1) o = o[bits.shift()];
  o[bits[0]] = val;
}
/* ===== readable picker: replaces the browser's plain suggestion list for the builder's fields ===== */
let PKPOP = null;
// Turn the perk inputs into the custom picker popup.
function pickerWire(root) {
  if (!root) return;
  root.querySelectorAll('input.pk[list]').forEach(inp => {
    inp.dataset.dl = inp.getAttribute('list');
    inp.removeAttribute('list');
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('role', 'combobox');
    inp.setAttribute('aria-autocomplete', 'list');
    inp.setAttribute('aria-expanded', 'false');
    inp.addEventListener('focus', () => pickerOpen(inp));
    inp.addEventListener('click', () => {
      if (!PKPOP || PKPOP.inp !== inp) pickerOpen(inp);
    });
    inp.addEventListener('input', () => pickerOpen(inp, true));
    inp.addEventListener('blur', () =>
      setTimeout(() => {
        if (PKPOP && PKPOP.inp === inp) pickerClose();
      }, 150)
    );
    inp.addEventListener('keydown', event => {
      if (!PKPOP || PKPOP.inp !== inp) {
        if (event.key === 'ArrowDown') {
          pickerOpen(inp);
          event.preventDefault();
        }
        return;
      }
      const n = PKPOP.rows.length;
      if (event.key === 'ArrowDown') {
        PKPOP.i = Math.min(n - 1, PKPOP.i + 1);
        pickerHi();
        event.preventDefault();
      } else if (event.key === 'ArrowUp') {
        PKPOP.i = Math.max(0, PKPOP.i - 1);
        pickerHi();
        event.preventDefault();
      } else if (event.key === 'Enter') {
        if (PKPOP.i >= 0 && PKPOP.rows[PKPOP.i]) {
          event.preventDefault();
          pickerPick(PKPOP.rows[PKPOP.i].v);
        }
      } else if (event.key === 'Escape') {
        pickerClose();
      }
    });
  });
}
// Open the picker for an input; hides what's already on that item.
function pickerOpen(inp, typed) {
  const dlEl = document.getElementById(inp.dataset.dl);
  if (!dlEl) return;
  const text = (typed ? inp.value : '').trim().toLowerCase();
  let all = [...dlEl.options].map(option => ({ v: option.value, d: option.textContent || '' }));
  const grp = inp.closest('.sockgrp');
  if (grp && inp.dataset.g && !/gem$/.test(inp.dataset.g)) {
    const taken = new Set(
      [...grp.querySelectorAll('input[data-g]')]
        .filter(element => element !== inp && !/gem$/.test(element.dataset.g))
        .map(element => perkBase(element.value))
        .filter(Boolean)
        .concat((grp.dataset.fx || '').split('|').map(perkBase).filter(Boolean))
    );
    const tl = new Set(
      [...grp.querySelectorAll('input[data-g]')]
        .filter(element => element !== inp && !/gem$/.test(element.dataset.g))
        .map(element => labOf(element.value))
        .concat((grp.dataset.fx || '').split('|').map(labOf))
        .filter(Boolean)
    );
    if (taken.size || tl.size)
      all = all.filter(entry => !taken.has(perkBase(entry.v)) && !(labOf(entry.v) && tl.has(labOf(entry.v))));
  }
  // a match is the typed text anywhere in the name or description, or every typed word starting a word of the name
  // (so "stopping power ii" finds "Stopping Powered II")
  const parts = text.split(/\s+/).filter(Boolean);
  const wordsHit = value => {
    const innerParts = value.toLowerCase().split(/[\s'-]+/);
    return parts.every(part => innerParts.some(innerPart => innerPart.startsWith(part)));
  };
  const hit = text
    ? all
        .filter(entry => entry.v.toLowerCase().includes(text) || entry.d.toLowerCase().includes(text) || wordsHit(entry.v))
        .sort((first, second) => (first.v.toLowerCase().startsWith(text) ? 0 : 1) - (second.v.toLowerCase().startsWith(text) ? 0 : 1))
    : all;
  const rows = hit.slice(0, 80);
  if (!PKPOP) {
    const element = document.createElement('div');
    element.className = 'pkpop';
    element.setAttribute('role', 'listbox');
    element.id = 'pkpop';
    document.body.appendChild(element);
    PKPOP = { el: element };
  }
  Object.assign(PKPOP, { inp, rows, i: -1 });
  inp.setAttribute('aria-expanded', 'true');
  inp.setAttribute('aria-controls', 'pkpop');
  const TN = {
    OffensiveCharm: ['Offense', 'O'],
    DefensiveCharm: ['Defense', 'D'],
    SkillCharm: ['Skill', 'S']
  };
  PKPOP.el.innerHTML = rows.length
    ? rows
        .map((row, index) => {
          const perk = perkByName(row.v),
            item = perk ? null : itemByName(row.v),
            icon2 = perk ? icoFor(row.v) : '',
            tn = perk && TN[perk.t];
          const icon = item
            ? itemIcon(item, 34)
            : icon2
              ? `<img src="${icon2}" alt="">`
              : '<span class="pkpi none"></span>';
          const desc = perk && perk.d ? perk.d : row.d;
          const gem = perk && perk.t === 'Gem' && typeof gemInfo === 'function' ? gemInfo(row.v) : null;
          const stoneTag = gem && gem.stone ? ` <span class="gstone">${esc(gem.stone)}${gem.rune ? ' + ' + esc(gem.rune) + ' runeglass' : ''}</span>` : '';
          return `<div class="pkopt" role="option" id="pko${index}" data-k="${index}">${icon}<div class="pkot"><b>${esc(row.v)}${tn ? ` <span class="skt skt-${tn[1]}">${tn[0]}</span>` : ''}${stoneTag}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</div></div>`;
        })
        .join('') +
      (hit.length > rows.length
        ? `<div class="pkmore">${hit.length - rows.length} more: keep typing to narrow it down</div>`
        : '')
    : '<div class="pkmore">Nothing matches. Clear the box to see everything.</div>';
  PKPOP.el.querySelectorAll('.pkopt').forEach(row => {
    row.onmousedown = event => {
      event.preventDefault();
      pickerPick(PKPOP.rows[+row.dataset.k].v);
    };
  });
  PKPOP.el.scrollTop = 0;
  pickerPlace();
}
// Position the picker under (or above) its input.
function pickerPlace() {
  if (!PKPOP || !PKPOP.inp) return;
  const rect = PKPOP.inp.getBoundingClientRect(),
    w = Math.min(innerWidth - 16, Math.max(rect.width, 380));
  const below = innerHeight - rect.bottom,
    up = below < 260 && rect.top > below;
  Object.assign(PKPOP.el.style, {
    left: Math.max(8, Math.min(rect.left, innerWidth - w - 8)) + 'px',
    width: w + 'px',
    top: up ? '' : rect.bottom + 4 + 'px',
    bottom: up ? innerHeight - rect.top + 4 + 'px' : '',
    maxHeight: Math.min(460, Math.max(180, (up ? rect.top : below) - 16)) + 'px',
    display: 'block'
  });
}
// Highlight the picker option chosen with the arrow keys.
function pickerHi() {
  PKPOP.el.querySelectorAll('.pkopt').forEach((row, index) => row.classList.toggle('hi', index === PKPOP.i));
  const element = PKPOP.el.querySelector('.pkopt.hi');
  if (element) {
    element.scrollIntoView({ block: 'nearest' });
    PKPOP.inp.setAttribute('aria-activedescendant', element.id);
  }
}
// Use the clicked option.
function pickerPick(value) {
  const inp = PKPOP.inp;
  pickerClose();
  inp.value = value;
  inp.dispatchEvent(new Event('change', { bubbles: true }));
}
// Close the picker.
function pickerClose(force) {
  if (!PKPOP) return;
  // Site editor: an open option list stays open while you edit it (Browse mode, or "Done", closes it again)
  if (!force && typeof SE !== 'undefined' && SE && (!SE.browse || (document.activeElement && document.activeElement.closest && document.activeElement.closest('.se-ui')))) return;
  PKPOP.el.style.display = 'none';
  if (PKPOP.inp) {
    PKPOP.inp.setAttribute('aria-expanded', 'false');
    PKPOP.inp.removeAttribute('aria-activedescendant');
  }
  PKPOP.inp = null;
}
addEventListener(
  'scroll',
  e => {
    if (PKPOP && PKPOP.inp && !PKPOP.el.contains(e.target)) pickerPlace();
  },
  { passive: true, capture: true }
);
addEventListener('resize', () => {
  if (PKPOP && PKPOP.inp) pickerPlace();
});
// Wire up the whole builder page.
function gearEvents() {
  gearUiEvents();
  pickerWire(document.getElementById('main'));
  document.querySelectorAll('[data-craftfind]').forEach(
    innerElement =>
      (innerElement.onclick = event => {
        event.preventDefault();
        craftItemByName(innerElement.dataset.craftfind);
      })
  );
  document.querySelectorAll('[data-gi]').forEach(innerElement => {
    innerElement.onchange = () => {
      if (GM_CLOSING) return; // a late "changed" from the popup being closed (see closeGModal)
      const item = itemByName(innerElement.value);
      if (item) {
        equipItem(item, true);
        toast('Equipped ' + item.n + (cleanPerks(item).length ? ' and its perks' : ''));
      } else {
        setPath(innerElement.dataset.gi, innerElement.value);
        saveG();
      }
      openView('gear', false);
    };
  });
  document.querySelectorAll('[data-g]').forEach(innerElement => {
    const h = () => {
      const match = innerElement.dataset.g.match(/^w([12])$/);
      if (match && G['w' + match[1]] !== innerElement.value) {
        G.trees[match[1]] = [];
        G.abil[match[1]] = [];
      }
      setPath(innerElement.dataset.g, innerElement.value);
      G.note = '';
      saveG();
      openView('gear', false);
    };
    if (innerElement.tagName === 'SELECT') innerElement.onchange = h;
    else innerElement.onchange = h;
  });
  document.querySelectorAll('[data-abeq]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        const n = innerElement.dataset.abeq,
          a = innerElement.dataset.a,
          eq = (G.abil[n] || []).slice();
        if (eq.includes(a)) {
          toast(
            treeActives(G['w' + n], G.trees[n]).length > 3
              ? "Tap an ability that isn't equipped to swap it in"
              : 'Equipped. Take another ability in the tree to have a choice'
          );
          return;
        }
        if (eq.length >= 3) eq.pop();
        eq.push(a);
        G.abil[n] = eq;
        saveG();
        openView('gear', false);
      })
  );
  document.querySelectorAll('[data-clear]').forEach(
    button =>
      (button.onclick = event => {
        event.preventDefault();
        setPath(button.dataset.clear, '');
        G.note = '';
        saveG();
        openView('gear', false);
      })
  );
  pickerize(document.getElementById('main'));
  document.querySelectorAll('[data-stn]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        const n = innerElement.dataset.stn,
          itemName = innerElement.dataset.n,
          weaponType = G['w' + n];
        const l = (G.trees[n] = G.trees[n] || []);
        const picks = new Set(l);
        const tree = TREES[weaponType].find(entry => entry.nodes.some(innerNode => innerNode.n === itemName));
        const node = tree.nodes.find(innerNode => innerNode.n === itemName);
        if (picks.has(itemName)) {
          // removing a node also removes everything that only stood on it: its upgrade line, rows below that are
          // left without a node above them, and the ultimate if the tree drops under 10 points (cleanTree repeats until stable)
          const left = cleanTree(weaponType, l.filter(entry => entry !== itemName));
          const drop = new Set([itemName, ...l.filter(entry => !left.includes(entry))]);
          G.trees[n] = left;
          if (drop.size > 1) toast('Also removed: ' + [...drop].filter(entry => entry !== itemName).join(', '));
        } else {
          const state = treeNodeState(tree, node, picks);
          if (state === 'lock') {
            toast(lockReason(tree, node, picks));
            return;
          }
          if (l.length >= 19) {
            toast('19 points used: remove one first');
            return;
          }
          l.push(itemName);
        }
        syncAbil(n);
        saveG();
        openView('gear', false);
      })
  );
  document.querySelectorAll('[data-gt]').forEach(
    innerElement =>
      (innerElement.onchange = () => {
        G.attrs[innerElement.dataset.gt] = attrPts(innerElement.value);
        saveG();
        openView('gear', false);
      })
  );
  attrEvents();
  gearFold();
  const lsv = document.getElementById('losave');
  if (lsv)
    lsv.onclick = () => {
      saveCurrentLoadout(document.getElementById('loname').value, document.getElementById('lomode').value);
    };
  const element = document.getElementById('modesel');
  if (element)
    element.onchange = () => {
      G.mode = element.value;
      saveG();
      openView('gear', false);
    };
  const element2 = document.getElementById('loadpreset');
  if (element2)
    element2.onclick = () => {
      const n = document.getElementById('presetsel').value;
      if (n.startsWith('c:')) {
        openSharedLo(n.slice(2));
        return;
      }
      const loadout = parseLoadout(n);
      if (loadout && Object.keys(loadout.slots).length) {
        applyLoadout(n, loadout);
        saveG();
        openView('gear', false);
        toast('Loaded ' + n + ': every slot filled');
        return;
      }
      const preset = (PRESETS || []).find(innerPreset => innerPreset.name === n);
      if (!preset) return;
      if (preset.weapons[0]) G.w1 = preset.weapons[0];
      if (preset.weapons[1]) G.w2 = preset.weapons[1];
      ARMOR_SLOTS.forEach(slot => {
        if (preset.weights[slot]) G.armor[slot].wt = preset.weights[slot];
      });
      // spread the named perks across armour slots, weapon charms first
      const named = [...preset.perks];
      // an "ability perk" names one of the chosen weapons' abilities, e.g. Fortifying Shield Rush
      const abil = w => (CALC?.abilities?.[w] || []).map(entry => entry.n.toLowerCase());
      const forW = w => named.find(entry => abil(w).some(innerEntry => entry.toLowerCase().includes(innerEntry)));
      const best = x => (x && perkByName(x + ' II') ? x + ' II' : x || '');
      const a1 = forW(G.w1),
        a2 = forW(G.w2);
      G.w1perk = best(a1);
      G.w2perk = best(a2);
      const used = new Set([a1, a2].filter(Boolean));
      const gems = named.filter(entry => {
        const perk = perkByName(entry);
        return perk && perk.t === 'Gem';
      });
      G.w1gem = gems[0] || '';
      G.w2gem = gems[1] || '';
      const armor = named.filter(entry => {
        const perk = perkByName(entry);
        return perk && perk.t !== 'Gem' && !used.has(entry);
      });
      let index = 0;
      ARMOR_SLOTS.forEach(slot => {
        ['p1', 'p2', 'p3'].forEach(entry => {
          G.armor[slot][entry] = armor[index++] || '';
        });
      });
      if (preset.rune) {
        const bits = preset.rune.split(' ');
        G.runev = bits.shift();
        G.rune = bits.join(' ').replace(/^Devourer$/, 'The Devourer');
      }
      // best-in-slot items from the note's table (fills their real perks)
      ['w1item', 'w2item', 'shield', ...['shgem', 'shp1', 'shp2', 'shp3', 'shp4', 'shperk', 'shoff', 'shc3', 'shc4', 'shfp']].forEach(entry => (G[entry] = ''));
      ARMOR_SLOTS.forEach(slot => (G.armor[slot].item = ''));
      JEW_SLOTS.forEach(slot => (G.jew[slot].item = ''));
      const got = [],
        miss = [];
      bisFromNote(preset.name).forEach(({ slot, item }) => {
        if (/heartrune/i.test(slot)) return;
        const perk = resolveBis(item);
        if (!perk) {
          if (!/^crafted/i.test(item)) miss.push(item.replace(/\s*\(.*$/, ''));
          return;
        }
        if (/^(sword|main weapon)$/i.test(slot) && perk.s === 'Weapon') {
          G.w1 = WT2LOAD[perk.t] || perk.t;
        }
        if (/^second weapon$/i.test(slot) && perk.s === 'Weapon') {
          G.w2 = WT2LOAD[perk.t] || perk.t;
          const perks = cleanPerks(perk);
          G.w2item = perk.n;
          G.w2p1 = perks[0] || '';
          G.w2p2 = perks[1] || '';
          G.w2p3 = perks[2] || '';
          got.push(perk.n);
          return;
        }
        equipItem(perk, true);
        got.push(perk.n);
      });
      G.note =
        `Loaded “${preset.name}” — ${preset.attrs || 'attributes in the note'}. Best-in-slot items equipped: ${got.length ? got.join(', ') : 'none named (crafted build)'}.` +
        (miss.length ? ` Not found in the item list: ${miss.join(', ')}.` : '') +
        ` Slots marked "crafted" are left for you to fill.`;
      saveG();
      openView('gear', false);
      toast('Loaded ' + preset.name);
    };
  // editors: send what's in the builder as a suggested update to the build note it was loaded from
  const sugBuild = document.getElementById('sugbuild');
  if (sugBuild)
    sugBuild.onclick = () => {
      const text = noteWithLoadout(G.from);
      if (!text) return toast('That build page has no Full loadout section to update');
      EDV.mode = 'edit';
      EDV.path = NAMES[G.from];
      EDV.prefill = text;
      edGo(true);
    };
  const element3 = document.getElementById('clearload');
  if (element3)
    element3.onclick = () => {
      ARMOR_SLOTS.forEach(slot =>
        Object.assign(G.armor[slot], {
          item: '',
          gem: '',
          p1: '',
          p2: '',
          p3: '',
          p4: '',
          ch: '',
          ch2: '',
          ch3: '',
          ch4: ''
        })
      );
      JEW_SLOTS.forEach(slot =>
        Object.assign(G.jew[slot], {
          item: '',
          gem: '',
          p1: '',
          p2: '',
          p3: '',
          p4: '',
          ch: '',
          ch2: '',
          ch3: '',
          ch4: ''
        })
      );
      Object.assign(G, {
        w1gem: '',
        w2gem: '',
        w1perk: '',
        w2perk: '',
        w1off: '',
        w2off: '',
        w1item: '',
        w2item: '',
        shield: '',
        shgem: '',
        shp1: '',
        shp2: '',
        shp3: '',
        shp4: '',
        shperk: '',
        shoff: '',
        shc3: '',
        shc4: '',
        shfp: '',
        w1p1: '',
        w1p2: '',
        w1p3: '',
        w1p4: '',
        w2p1: '',
        w2p2: '',
        w2p3: '',
        w2p4: '',
        w1c3: '',
        w1c4: '',
        w2c3: '',
        w2c4: '',
        note: '',
        abil: { 1: [], 2: [] },
        attrs: { STR: 5, DEX: 5, INT: 5, FOC: 5, CON: 5 }, // Clear puts attributes back to their starting 5, not 0
        from: '', // no longer a copy of a build note
        fromSnap: null,
        trees: { 1: [], 2: [] }
      });
      saveG();
      openView('gear', false);
    };
  const element4 = document.getElementById('tocalc');
  if (element4)
    element4.onclick = () => {
      loadoutToCalc(G);
      openView('calc');
      toast('Totals copied into the calculator');
    };
}
/* copy a loadout (the builder's current one, or a saved one) into the calculator */
function loadoutToCalc(g) {
  const { t: sums } = totals(g);
  C.emp = Math.min(50, Math.round(sums.emp));
  C.fort = Math.min(200, Math.round(sums.fort));
  C.tRend = Math.min(70, Math.round(sums.rend));
  const table = [treeBonuses(g.w1, (g.trees || {})[1] || [])]; // the calculator models weapon 1
  const tv = key => table.reduce((total, value) => total + ((value[key] && value[key].always) || 0), 0);
  C.critC = Math.min(100, Math.round(sums.crit + tv('crit')));
  C.critD = Math.round(sums.critd + tv('critd'));
  C.base = Math.round(sums.dmg + tv('dmg'));
  C.abs = Math.min(100, Math.round(sums.abs));
  const counts = {};
  ARMOR_SLOTS.forEach(slot => {
    const w = (g.armor && g.armor[slot] && g.armor[slot].wt) || 'Medium';
    counts[w] = (counts[w] || 0) + 1;
  });
  C.weight = counts.Heavy >= 3 ? 'Heavy' : counts.Light >= 4 ? 'Light' : 'Medium';
  C.mit = WEIGHTS[C.weight];
  if (CALC?.abilities?.[g.w1]) {
    C.weapon = g.w1;
    const ability = CALC.abilities[g.w1];
    if (ability[0]) C.ability = ability[0].n;
  }
  const a = g.attrs || {};
  if (Object.values(a).some(value => +value > 0))
    [
      ['STR', 'Str'],
      ['DEX', 'Dex'],
      ['INT', 'Int'],
      ['FOC', 'Foc'],
      ['CON', 'Con']
    ].forEach(([key, c]) => (C[c] = Math.max(0, Math.min(500, parseInt(a[key]) || 0))));
  saveC();
}

/* ================= your loadouts: saved in this browser, shared by link ================= */
const PUBLIC_SITE =
  (document.querySelector('meta[name="nw-site"]') || {}).content || 'https://azothvault.com/';
let MYLO = LS.get('nw_myloadouts', []);
/* saved loadouts follow your Discord login: kept in this browser, and copied to your account when you're logged in */
let LOUID = null,
  LOTIMER = null,
  LOSTATE = 'local';
// Save your loadouts locally.
const saveMYLO = () => {
  LS.set('nw_myloadouts', MYLO);
  loPush();
};
// Send a request to the worker's /los endpoint (loadouts saved to your Discord login).
async function loApi(body) {
  const response = await fetch(CFG.worker + '/los', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (!response.ok) throw Object.assign(new Error(d.error || 'error ' + response.status), { status: response.status });
  return d;
}
// Upload your loadouts (waits a moment so quick changes are sent together).
function loPush(now) {
  if (!LOUID || LOSTATE !== 'synced') return;
  clearTimeout(LOTIMER);
  const send = () =>
    loApi({ op: 'put', data: { los: MYLO } }).catch(e =>
      toast("Couldn't save your loadouts to Discord: " + e.message)
    );
  if (now) send();
  else LOTIMER = setTimeout(send, 1200);
}
// Merge loadouts saved on this device with the ones on your login.
function loSync() {
  const u = typeof CFG !== 'undefined' && CFG.worker && typeof dUser === 'function' ? dUser() : null;
  if (!u) {
    LOUID = null;
    LOSTATE = 'local';
    return;
  }
  if (u.id === LOUID) return;
  LOUID = u.id;
  LOSTATE = 'loading';
  loApi({ op: 'get' })
    .then(result => {
      if (LOUID !== u.id) return;
      const cloud = result.data && Array.isArray(result.data.los) ? result.data.los : [];
      const byId = {};
      cloud.forEach(entry => (byId[entry.id] = entry));
      let added = 0;
      MYLO.forEach(entry => {
        const c = byId[entry.id];
        if (!c) {
          byId[entry.id] = entry;
          added++;
        } else if ((entry.saved || '') > (c.saved || '')) byId[entry.id] = entry;
      });
      MYLO = Object.values(byId).sort((first, second) => (second.saved || '').localeCompare(first.saved || ''));
      LS.set('nw_myloadouts', MYLO);
      LOSTATE = 'synced';
      if (added || MYLO.length !== cloud.length) loPush(true);
      if (added && cloud.length)
        toast(`Added ${added} loadout${added > 1 ? 's' : ''} from this browser to your account`);
      topnav();
      if (current && current.kind === 'view' && current.v === 'myloadouts') openView('myloadouts', false);
    })
    .catch(e => {
      if (LOUID !== u.id) return;
      LOSTATE = e.status === 503 ? 'off' : 'error';
      if (e.status === 401) LOUID = null;
    });
}
window.addEventListener('pagehide', () => {
  if (LOTIMER && LOUID) {
    clearTimeout(LOTIMER);
    LOTIMER = null;
    try {
      navigator.sendBeacon &&
        navigator.sendBeacon(
          CFG.worker + '/los',
          new Blob([JSON.stringify({ pass: dPass(), op: 'put', data: { los: MYLO } })], {
            type: 'text/plain'
          })
        );
    } catch (error) {}
  }
});
// A copy of G that's safe to save.
function snapG() {
  const data = JSON.parse(JSON.stringify(G));
  delete data.note;
  delete data.mode;
  return data;
}
const LO_TAGS = [
  'Open-world PvE',
  'Open-world PvP',
  'Expeditions (normal)',
  'Mutations M1',
  'Mutations M2',
  'Mutations M3',
  'Raids',
  'Catacombs',
  'Outpost Rush',
  '3v3 Arenas',
  'Capture the Flag',
  'Duels',
  'FFA zone',
  'Wars',
  'Influence races'
];
// Tags (PvP, PvE ...) of a saved loadout.
const loTags = s =>
  (s || '')
    .split(/\s*[,·]\s*/)
    .map(part => part.trim())
    .filter(Boolean);
// The mode drop-down for a saved loadout.
function loTagSelect(id, val) {
  return `<select id="${id}" class="lomode" title="What is this loadout for?"><option value="">Made for&hellip; (pick one)</option>${LO_TAGS.map(entry => `<option ${val === entry ? 'selected' : ''}>${esc(entry)}</option>`).join('')}</select>`;
}
// Save the builder as a named loadout.
function saveCurrentLoadout(name, mode) {
  if (!mode) {
    toast('Pick what the loadout is for (open world, M3, OPR, war...) first');
    const select = document.querySelector('.lomode');
    if (select) select.focus();
    return null;
  }
  name = (name || '').trim() || `${G.w1} + ${G.w2}`;
  const ex = MYLO.find(entry => entry.name.toLowerCase() === name.toLowerCase());
  const rec = { id: ex ? ex.id : 'l' + Date.now(), name, mode, saved: new Date().toISOString(), g: snapG() };
  if (ex) Object.assign(ex, rec);
  else MYLO.unshift(rec);
  saveMYLO();
  topnav();
  toast(ex ? `Updated “${name}”` : `Saved “${name}” to Your loadouts`);
  return rec;
}
// a shared loadout comes from someone else's link: keep only the expected shapes and safe values
function cleanLo(g) {
  g = JSON.parse(JSON.stringify(g || {}));
  const str = value => (typeof value === 'string' ? value.slice(0, 120) : '');
  const out = {};
  const wl = CALC ? Object.keys(CALC.abilities) : [];
  ['w1', 'w2'].forEach(entry => (out[entry] = !wl.length || wl.includes(g[entry]) ? str(g[entry]) : wl[0]));
  [
    'w1gem',
    'w2gem',
    'w1perk',
    'w2perk',
    'w1off',
    'w2off',
    'w1c3',
    'w1c4',
    'w2c3',
    'w2c4',
    'w1item',
    'w2item',
    'shield',
    'shgem',
    'shp1',
    'shp2',
    'shp3',
    'shp4',
    'shperk',
    'shoff',
    'shc3',
    'shc4',
    'shfp',
    'w1p1',
    'w1p2',
    'w1p3',
    'w1p4',
    'w2p1',
    'w2p2',
    'w2p3',
    'w2p4',
    'rune',
    'runev'
  ].forEach(entry => (out[entry] = str(g[entry])));
  out.armor = {};
  ARMOR_SLOTS.forEach(slot => {
    const a = (g.armor || {})[slot] || {};
    out.armor[slot] = {
      wt: ['Light', 'Medium', 'Heavy'].includes(a.wt) ? a.wt : 'Heavy',
      item: str(a.item),
      gem: str(a.gem),
      p1: str(a.p1),
      p2: str(a.p2),
      p3: str(a.p3),
      p4: str(a.p4),
      ch: str(a.ch),
      ch2: str(a.ch2),
      ch3: str(a.ch3),
      ch4: str(a.ch4)
    };
  });
  out.jew = {};
  JEW_SLOTS.forEach(slot => {
    const a = (g.jew || {})[slot] || {};
    out.jew[slot] = {
      item: str(a.item),
      gem: str(a.gem),
      p1: str(a.p1),
      p2: str(a.p2),
      p3: str(a.p3),
      p4: str(a.p4),
      ch: str(a.ch),
      ch2: str(a.ch2),
      ch3: str(a.ch3),
      ch4: str(a.ch4)
    };
  });
  const arr = value =>
    Array.isArray(value)
      ? value
          .filter(entry => typeof entry === 'string')
          .map(entry => entry.slice(0, 80))
          .slice(0, 40)
      : [];
  out.abil = { 1: arr((g.abil || {})[1]).slice(0, 3), 2: arr((g.abil || {})[2]).slice(0, 3) };
  out.trees = { 1: arr((g.trees || {})[1]), 2: arr((g.trees || {})[2]) };
  out.attrs = {};
  ['STR', 'DEX', 'INT', 'FOC', 'CON'].forEach(entry => {
    out.attrs[entry] = attrPts((g.attrs || {})[entry]); // 5 to 500, never below 5
  });
  return out;
}
// Load a saved or shared loadout into the builder.
function applyLo(g, label) {
  g = s10Fix(g);
  LS.set('nw_gear_prev', snapG()); // keep what was in the builder, just in case
  const mode = G.mode;
  Object.keys(G).forEach(key => delete G[key]);
  Object.assign(G, cleanLo(g), { mode });
  ARMOR_SLOTS.forEach(slot => {
    if (G.armor[slot].ch === undefined) G.armor[slot].ch = '';
  });
  JEW_SLOTS.forEach(slot => {
    if (G.jew[slot].ch === undefined) G.jew[slot].ch = '';
  });
  if (!G.abil) G.abil = { 1: [], 2: [] };
  if (!G.trees) G.trees = { 1: [], 2: [] };
  G.attrs = fixAttrPts(G.attrs);
  G.note = `Loaded “${label}”.`;
  saveG();
}
// Pack a loadout into a short text for share links.
async function encodeLo(rec) {
  let bytes = new TextEncoder().encode(
      JSON.stringify({ v: 1, n: rec.name, by: rec.by || '', m: rec.mode || '', g: rec.g })
    ),
    tag = 'j';
  if (typeof CompressionStream !== 'undefined') {
    try {
      const computedStyle = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(computedStyle).arrayBuffer());
      tag = 'z';
    } catch (error) {}
  }
  let encoded = '';
  for (let index = 0; index < bytes.length; index++) encoded += String.fromCharCode(bytes[index]);
  return tag + btoa(encoded).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
// Unpack a share-link text into a loadout.
async function decodeLo(str) {
  const tag = str[0];
  let b = str.slice(1).replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  let bytes = Uint8Array.from(atob(b), c => c.charCodeAt(0));
  if (tag === 'z') {
    const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(ds).arrayBuffer());
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
// The site address used in share links.
function shareBase() {
  const h = location.hostname;
  return /^https?:$/.test(location.protocol) && h && !/github\.io$|^localhost$|^127\./.test(h)
    ? location.href.split('#')[0].split('?')[0]
    : PUBLIC_SITE;
}
// A link that opens this loadout.
async function shareLink(rec) {
  return shareBase() + '#lo=' + (await encodeLo(rec));
}
// Copy text to the clipboard.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
}
// Open a loadout from a share link.
async function openSharedLo(code) {
  try {
    const item = await decodeLo(code);
    applyLo(item.g, item.n + (item.by ? ' by ' + item.by : ''));
    G.note = `Shared loadout “${item.n}”${item.by ? ' by ' + item.by : ''}${item.m ? ' (' + item.m + ')' : ''}. Press 💾 Save to keep a copy in Your loadouts.`;
    saveG();
    openView('gear', false);
    toast('Opened a shared loadout');
  } catch (error) {
    toast('That loadout link is damaged or incomplete');
  }
}
let COMMUNITY = []; // community.json in the GitHub repo, written by the owner's Review page
// Community loadouts: site ones plus submitted ones.
function communityLos() {
  const out = COMMUNITY.map(loadout => ({ ...loadout, src: 'site' }));
  const notePath = NAMES['Community Loadouts'];
  if (notePath)
    tableRows(META[notePath].body)
      .slice(1)
      .forEach(entry => {
        const match = entry.join(' ').match(/#lo=([A-Za-z0-9_-]+)/);
        if (match && !out.some(innerEntry => innerEntry.code === match[1]))
          out.push({
            name: entry[0].replace(/\[|\]/g, ''),
            by: entry[1] || '',
            mode: entry[2] || '',
            code: match[1],
            src: 'note'
          });
      });
  return out;
}
/* ---------- GitHub: submissions are issues, the community list is community.json ---------- */
const GH = { owner: 'NoxieProxie', repo: 'azothvault' };
// Your GitHub token (owner only, stored only in this browser).
const ghToken = () => LS.get('nw_gh_token', '');
// Call the GitHub API with your token.
async function gh(path, opts = {}) {
  const h = { Accept: 'application/vnd.github+json' };
  const token = ghToken();
  if (token) h.Authorization = 'Bearer ' + token;
  if (opts.body) h['Content-Type'] = 'application/json';
  const response = await fetch('https://api.github.com/repos/' + GH.owner + '/' + GH.repo + path, {
    ...opts,
    headers: h,
    cache: 'no-store'
  });
  if (!response.ok) {
    let m = '';
    try {
      m = (await response.json()).message;
    } catch (error) {}
    throw new Error(response.status + ' ' + (m || response.statusText));
  }
  return response.status === 204 ? null : response.json();
}
// Base64 encode / decode that copes with any characters.
const b64e = text => btoa(unescape(encodeURIComponent(text))),
  b64d = text => decodeURIComponent(escape(atob(text.replace(/\n/g, ''))));
/* ---------- pictures of a loadout for Discord posts (drawn on a canvas, sent as PNG) ---------- */
const RARCOL = { Artifact: '#e8913a', Named: '#d9a84e', Set: '#5fbf6a', PVP: '#d65c5c', Faction: '#6fa8dc' };
const _imgC = {};
// Load a picture for drawing on a canvas.
function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!_imgC[src])
    _imgC[src] = new Promise(res => {
      const image = new Image();
      image.onload = () => res(image);
      image.onerror = () => res(null);
      image.src = src;
    });
  return _imgC[src];
}
// Draw an item picture on a canvas.
async function drawItemIcon(ctx, item, x, y, sz) {
  if (!ITEMDB || !item || item.x < 0 || !SPRITES.length) return false;
  const T = ITEMDB.tile,
    C = ITEMDB.cols,
    sheet = Math.floor(item.x / ITEMDB.per),
    innerIndex = item.x % ITEMDB.per;
  const image = await loadImg(SPRITES[sheet]);
  if (!image) return false;
  ctx.drawImage(image, (innerIndex % C) * T, Math.floor(innerIndex / C) * T, T, T, x, y, sz, sz);
  return true;
}
// Shorten text to fit a width on a canvas.
function fitText(ctx, text, w) {
  text = String(text || '');
  if (ctx.measureText(text).width <= w) return text;
  while (text.length > 1 && ctx.measureText(text + '…').width > w) text = text.slice(0, -1);
  return text + '…';
}
// Draw a rounded rectangle on a canvas.
function rrect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}
const FONT = '"Segoe UI",Roboto,Arial,sans-serif';
// Start a picture card: background, title, subtitle.
function cardBase(w, h, title, sub) {
  const element = document.createElement('canvas');
  element.width = w;
  element.height = h;
  const ctx = element.getContext('2d');
  const gr = ctx.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#1a1f2a');
  gr.addColorStop(1, '#10141c');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#d9a84e';
  ctx.fillRect(0, 0, w, 4);
  ctx.font = '700 26px ' + FONT;
  ctx.fillStyle = '#f0d9a8';
  ctx.textBaseline = 'top';
  ctx.fillText(fitText(ctx, title, w - 48), 24, 18);
  if (sub) {
    ctx.font = '15px ' + FONT;
    ctx.fillStyle = '#9aa3b2';
    ctx.fillText(fitText(ctx, sub, w - 48), 24, 52);
  }
  return { cv: element, cx: ctx };
}
// Draw the loadout picture card posted to Discord.
async function gearCard(rec) {
  const g = rec.g,
    rows = [];
  const perks = (...l) => l.filter(Boolean);
  rows.push({ h: 'Weapons' });
  rows.push({
    slot: 'Weapon 1 · ' + g.w1,
    item: g.w1item,
    gem: g.w1gem,
    perks: perks(g.w1p1, g.w1p2, g.w1p3, g.w1p4),
    ch: perks(g.w1perk, g.w1off, g.w1c3, g.w1c4).join(', ')
  });
  if (g.w1 === 'Sword and Shield')
    rows.push({ slot: 'Shield', item: g.shield, gem: g.shgem, perks: perks(g.shp1, g.shp2, g.shp3, g.shp4), ch: perks(g.shperk, g.shoff, g.shc3, g.shc4).join(', ') });
  rows.push({
    slot: 'Weapon 2 · ' + g.w2,
    item: g.w2item,
    gem: g.w2gem,
    perks: perks(g.w2p1, g.w2p2, g.w2p3, g.w2p4),
    ch: perks(g.w2perk, g.w2off, g.w2c3, g.w2c4).join(', ')
  });
  rows.push({ h: 'Armour' });
  ARMOR_SLOTS.forEach(slot => {
    const a = g.armor[slot] || {};
    rows.push({
      slot: slot + (a.wt ? ' · ' + a.wt : ''),
      item: a.item,
      gem: a.gem,
      perks: perks(a.p1, a.p2, a.p3, a.p4),
      ch: perks(a.ch, a.ch2, a.ch3, a.ch4).join(', ')
    });
  });
  rows.push({ h: 'Jewelry' });
  JEW_SLOTS.forEach(slot => {
    const a = g.jew[slot] || {};
    rows.push({
      slot: slot,
      item: a.item,
      gem: a.gem,
      perks: perks(a.p1, a.p2, a.p3, a.p4),
      ch: perks(a.ch, a.ch2, a.ch3, a.ch4).join(', ')
    });
  });
  const W = 1000,
    RH = 58,
    HH = 34;
  const H = 96 + rows.reduce((total, row) => total + (row.h ? HH : RH), 0) + 120;
  const { cv: canvas, cx: ctx } = cardBase(
    W,
    H,
    rec.name,
    [rec.mode, rec.by ? 'by ' + rec.by : ''].filter(Boolean).join('  ·  ')
  );
  let y = 88;
  for (const row of rows) {
    if (row.h) {
      ctx.font = '700 13px ' + FONT;
      ctx.fillStyle = '#d9a84e';
      ctx.fillText(row.h.toUpperCase(), 24, y + 12);
      ctx.fillStyle = '#2a3140';
      ctx.fillRect(
        24 + ctx.measureText(row.h.toUpperCase()).width + 10,
        y + 19,
        W - 60 - ctx.measureText(row.h.toUpperCase()).width,
        1
      );
      y += HH;
      continue;
    }
    ctx.fillStyle = '#161b25';
    rrect(ctx, 20, y + 3, W - 40, RH - 6, 8);
    ctx.fill();
    const item = row.item ? itemByName(row.item) : null;
    ctx.fillStyle = '#232a37';
    rrect(ctx, 28, y + 8, 42, 42, 6);
    ctx.fill();
    await drawItemIcon(ctx, item, 29, y + 9, 40);
    ctx.font = '12px ' + FONT;
    ctx.fillStyle = '#8a93a3';
    ctx.fillText(fitText(ctx, row.slot, 250), 82, y + 9);
    ctx.font = '600 16px ' + FONT;
    ctx.fillStyle = item ? RARCOL[item.r] || '#e8e4da' : row.item ? '#e8e4da' : '#6b7383';
    ctx.fillText(fitText(ctx, row.item || 'Any', 260), 82, y + 27);
    // gem + perks + charm with small icons
    let x = 360;
    const line = [];
    if (row.gem) line.push({ t: row.gem, gem: 1 });
    (row.perks || []).forEach(perk => line.push({ t: perk }));
    if (row.ch) line.push({ t: row.ch, ch: 1 });
    ctx.font = '13.5px ' + FONT;
    for (const p of line) {
      if (x > W - 60) break;
      const iconUrl = icoFor(p.t);
      const image = iconUrl ? await loadImg(iconUrl) : null;
      if (image) {
        ctx.drawImage(image, x, y + 19, 20, 20);
        x += 24;
      }
      ctx.fillStyle = p.gem ? '#7fc4e8' : p.ch ? '#c9a6ff' : '#d6d0c4';
      const fitted = fitText(ctx, p.t.replace(/\s{2,}.*/, ''), Math.min(210, W - 40 - x));
      ctx.fillText(fitted, x, y + 21);
      x += ctx.measureText(fitted).width + 18;
    }
    y += RH;
  }
  // attributes, rune and perk totals
  y += 8;
  ctx.fillStyle = '#161b25';
  rrect(ctx, 20, y, W - 40, 96, 8);
  ctx.fill();
  ctx.font = '700 13px ' + FONT;
  ctx.fillStyle = '#d9a84e';
  ctx.fillText('ATTRIBUTES', 36, y + 12);
  ctx.fillText('HEARTRUNE', 560, y + 12);
  const at = g.attrs || {};
  let ax = 36;
  ['STR', 'DEX', 'INT', 'FOC', 'CON'].forEach(entry => {
    ctx.font = '12px ' + FONT;
    ctx.fillStyle = '#8a93a3';
    ctx.fillText(entry, ax, y + 36);
    ctx.font = '700 20px ' + FONT;
    ctx.fillStyle = '#e8e4da';
    ctx.fillText(String(at[entry] || 0), ax, y + 52);
    ax += 96;
  });
  ctx.font = '600 16px ' + FONT;
  ctx.fillStyle = '#e8e4da';
  ctx.fillText(fitText(ctx, [g.runev, g.rune].filter(Boolean).join(' ') || '—', 400), 560, y + 36);
  const T = totals(g).t,
    label2 = {
      fort: 'Fortify',
      emp: 'Empower',
      rend: 'Rend',
      dmg: 'Damage',
      crit: 'Crit',
      critd: 'Crit dmg',
      ls: 'Lifesteal',
      abs: 'Absorb',
      wkn: 'Weaken'
    };
  const keys = Object.keys(label2)
    .filter(key => T[key])
    .map(key => label2[key] + ' ' + +T[key].toFixed(1) + '%');
  ctx.font = '13.5px ' + FONT;
  ctx.fillStyle = '#9aa3b2';
  ctx.fillText(fitText(ctx, keys.length ? 'From perks: ' + keys.join(' · ') : '', W - 600), 560, y + 62);
  return canvas;
}
// Draw the skill tree picture card.
async function treesCard(rec) {
  const g = rec.g,
    weapons = [1, 2].map(entry => ({
      n: entry,
      wt: g['w' + entry],
      picks: new Set((g.trees || {})[entry] || []),
      ab: (g.abil || {})[entry] || []
    }));
  const P = 50,
    C = 22,
    TW = 260,
    BW = 2 * TW + 20,
    W = 24 * 2 + BW * 2 + 30,
    H = 540;
  const { cv: canvas, cx: ctx } = cardBase(W, H, rec.name + '  ·  skill trees', weapons.map(weapon => weapon.wt).join('  +  '));
  for (const [key, value] of weapons.entries()) {
    const offsetX = 24 + key * (BW + 30),
      offsetY = 88,
      tr = (TREES || {})[value.wt] || [];
    const pts = tr.reduce((total, innerValue) => total + innerValue.nodes.filter(node => value.picks.has(node.n)).length, 0);
    ctx.font = '700 17px ' + FONT;
    ctx.fillStyle = '#f0d9a8';
    ctx.fillText(value.wt, offsetX, offsetY);
    const tw = ctx.measureText(value.wt).width;
    ctx.font = '14px ' + FONT;
    ctx.fillStyle = pts > 19 ? '#e06c6c' : '#9aa3b2';
    ctx.fillText(pts + ' / 19 points', offsetX + tw + 12, offsetY + 2);
    // chosen abilities
    let ax = offsetX;
    ctx.font = '13px ' + FONT;
    for (const a of value.ab) {
      const iconUrl = icoFor(a, value.wt),
        image = iconUrl ? await loadImg(iconUrl) : null;
      if (image) ctx.drawImage(image, ax, offsetY + 26, 22, 22);
      ctx.fillStyle = '#d6d0c4';
      const fitted = fitText(ctx, a, 140);
      ctx.fillText(fitted, ax + (image ? 26 : 0), offsetY + 30);
      ax += (image ? 26 : 0) + ctx.measureText(fitted).width + 16;
    }
    for (const [innerKey, innerValue] of tr.entries()) {
      const tx = offsetX + innerKey * (TW + 20),
        ty = offsetY + 62;
      ctx.fillStyle = '#161b25';
      rrect(ctx, tx, ty, TW, H - ty - 14, 10);
      ctx.fill();
      const n = innerValue.nodes.filter(node => value.picks.has(node.n)).length;
      ctx.font = '600 13px ' + FONT;
      ctx.fillStyle = '#d9a84e';
      ctx.fillText(fitText(ctx, innerValue.t + '  ·  ' + n, TW - 20), tx + 10, ty + 8);
      const gx = tx + 8,
        gy = ty + 34,
        at = {};
      innerValue.nodes.forEach(node => (at[node.n] = node));
      innerValue.nodes
        .filter(node => node.k === 'A')
        .forEach(node => {
          const charm = [node].concat(innerValue.nodes.filter(innerNode => innerNode.k === 'U' && innerNode.p === node.n).sort((first, second) => first.r - second.r));
          for (let index = 1; index < charm.length; index++) {
            const innerNode = charm[index - 1],
              node2 = charm[index],
              lit = value.picks.has(innerNode.n) && value.picks.has(node2.n);
            ctx.strokeStyle = lit ? '#d9a84e' : '#2c3443';
            ctx.lineWidth = lit ? 3 : 2;
            ctx.beginPath();
            ctx.moveTo(gx + innerNode.c * P + C, gy + innerNode.r * P + C);
            ctx.lineTo(gx + node2.c * P + C, gy + node2.r * P + C);
            ctx.stroke();
          }
        });
      for (const node of innerValue.nodes) {
        const on = value.picks.has(node.n),
          r = node.k === 'X' ? 21 : node.k === 'A' ? 19 : 15,
          x = gx + node.c * P + C,
          y = gy + node.r * P + C;
        ctx.save();
        ctx.globalAlpha = on ? 1 : 0.28;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fillStyle = '#0d1118';
        ctx.fill();
        const iconUrl = icoFor(node.n, value.wt),
          image = iconUrl ? await loadImg(iconUrl) : null;
        if (image) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, r - 2, 0, 7);
          ctx.clip();
          ctx.drawImage(image, x - r + 2, y - r + 2, (r - 2) * 2, (r - 2) * 2);
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.lineWidth = on ? 3 : 1.5;
        ctx.strokeStyle = on ? (node.k === 'X' ? '#ff9d4d' : '#d9a84e') : '#3a4252';
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  return canvas;
}
// A canvas as base64 PNG data.
const cvB64 = canvas => canvas.toDataURL('image/png').split(',')[1];
// Both picture cards for a loadout.
async function loPictures(rec) {
  return [
    { name: 'gear.png', data: cvB64(await gearCard(rec)) },
    { name: 'trees.png', data: cvB64(await treesCard(rec)) }
  ];
}
// Post a loadout to the site's Discord channel through the worker.
async function announceToDiscord(entry) {
  const rec = await decodeLo(entry.code);
  rec.name = entry.name || rec.n;
  rec.mode = entry.mode || rec.m || '';
  rec.by = entry.by || rec.by || '';
  const images = await loPictures(rec);
  return ownerApi('announce', {
    entry: {
      name: rec.name,
      by: rec.by,
      mode: rec.mode,
      code: entry.code,
      did: entry.did || '',
      weapons: rec.g.w1 + ' + ' + rec.g.w2,
      rune: [rec.g.runev, rec.g.rune].filter(Boolean).join(' '),
      site: shareBase()
    },
    images
  });
}
let CFG = { worker: '' }; // site-config.json: {"worker":"https://...workers.dev"} turns on Discord login
// Load community.json (shared loadouts).
async function loadCommunity() {
  try {
    const response = await fetch('community.json', { cache: 'no-cache' });
    if (response.ok) COMMUNITY = await response.json();
  } catch (error) {}
  try {
    const response = await fetch('site-config.json', { cache: 'no-cache' });
    if (response.ok) CFG = Object.assign(CFG, await response.json());
  } catch (error) {}
  CFG.worker = (CFG.worker || '').replace(/\/+$/, '');
  CFG.gateway = (CFG.gateway || '').replace(/\/+$/, '');
}
// Your login pass from Discord (stored in this browser).
const dPass = () => LS.get('nw_discord', '');
// The logged-in Discord user (name, id, avatar) or null.
function dUser() {
  const notePath = dPass();
  if (!notePath) return null;
  try {
    let base64 = notePath.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const data = JSON.parse(decodeURIComponent(escape(atob(base64))));
    if (data.exp < Date.now()) {
      LS.del('nw_discord');
      return null;
    }
    return data;
  } catch (error) {
    return null;
  }
}
// Discord avatar picture address.
function dAvatar(u) {
  if (u && u.av)
    return (
      'https://cdn.discordapp.com/avatars/' +
      encodeURIComponent(u.id) +
      '/' +
      encodeURIComponent(u.av) +
      '.png?size=64'
    );
  let n = 0;
  try {
    n = Number((BigInt(u.id) >> 22n) % 6n);
  } catch (error) {}
  return 'https://cdn.discordapp.com/embed/avatars/' + n + '.png';
}
// Address of the Discord login.
function loginHref() {
  return CFG.worker + '/login';
}
// Remember which page to come back to after logging in.
function rememberReturn() {
  LS.set('nw_after_login', (location.hash || '').replace('#', '') || 'myloadouts');
}
// Draw the account button (log in / your name) in the top bar.
function renderAcct() {
  const element = document.getElementById('acct');
  if (!element) return;
  if (!CFG.worker) {
    element.innerHTML = '';
    return;
  }
  const user = dUser();
  if (!user) {
    element.innerHTML = `<a class="acctin" id="acctlogin" href="${esc(loginHref())}" title="Log in with Discord"><span class="dlogo">&#9673;</span> Log in</a>`;
    document.getElementById('acctlogin').onclick = rememberReturn;
    return;
  }
  const own = !!(OWNER && OWNER.owner);
  const letter = esc((user.name || '?').trim().charAt(0).toUpperCase() || '?');
  element.innerHTML = `<div class="drop right acctd"><button class="nb acctnb" title="${esc(user.name)}"><span class="avw"><span class="avl">${letter}</span>${user.av ? `<img class="av" src="${esc(dAvatar(user))}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span><span class="acn">${esc(user.name)}</span>${own ? '<span class="ownb">owner</span>' : ''}<span class="car">&#9662;</span></button>
    <div class="menu"><div class="mh">Logged in with Discord</div><div class="mn"><b>${esc(user.name)}</b> <span class="dimtx">@${esc(user.user || '')}</span></div>
      ${user.av ? '' : `<div class="mn tiny">No profile picture in this login. ${OWNER && OWNER.owner ? 'Check the helper page says <b>Version 3</b>, then log out and back in.' : 'Log out and back in to load it.'}</div>`}
      <div class="mn tiny">Your Discord ID: <code>${esc(user.id)}</code> <button class="mini tiny" id="acctid">Copy</button></div>
      <a class="mi" data-view="myloadouts">&#128190; Your loadouts</a>
      ${own ? `<a class="mi" data-view="admin">&#128736; Admin</a><div class="mn tiny">You can edit this site: use <b>&#9998; Edit</b> on any page, <b>&#9881;</b> (top right) for the look, and drag tabs to reorder.</div>` : ''}
      <a class="mi" id="acctout">&#8617; Log out</a></div></div>`;
  document.getElementById('acctout').onclick = () => {
    LS.del('nw_discord');
    location.reload();
  };
  const element2 = document.getElementById('acctid');
  if (element2)
    element2.onclick = async event => {
      event.stopPropagation();
      try {
        await navigator.clipboard.writeText(user.id);
        toast('Copied your Discord ID');
      } catch (err) {
        toast('Your Discord ID is ' + user.id);
      }
    };
}
// Finish a Discord login when the worker sends you back.
function handleAuthHash(text) {
  if (text.startsWith('discord=')) {
    LS.set('nw_discord', text.slice(8));
    OWNER = null;
    const user = dUser();
    const after = LS.get('nw_after_login', '') || 'myloadouts';
    LS.del('nw_after_login');
    try {
      history.replaceState(null, '', '#' + after);
    } catch (error) {}
    if (
      [
        'builds',
        'bosses',
        'calc',
        'gear',
        'items',
        'myloadouts',
        'review',
        'admin',
        'craft',
        'weight',
        'trophyplanner',
        'favs',
        'feedback',
        'editor',
        'map'
      ].includes(after)
    )
      openView(after, false);
    else {
      const hit = Object.keys(NAMES).find(key => slug(key) === after);
      hit ? openNote(hit, false) : openView('myloadouts', false);
    }
    renderAcct();
    if (typeof renderPinMenu === 'function') renderPinMenu();
    toast(user ? 'Logged in as ' + user.name : 'Logged in');
    return true;
  }
  if (text.startsWith('error=login')) {
    try {
      history.replaceState(null, '', '#myloadouts');
    } catch (error) {}
    openView('myloadouts', false);
    const why = (text.match(/why=([a-z]+)/) || [])[1] || '';
    const WHY = {
      discord: 'you cancelled on Discord',
      nocode: 'Discord sent nothing back',
      nocookie: 'it took too long, or your browser blocked the login cookie',
      state: 'another login was started in a different tab',
      token: 'Discord refused the login code',
      user: 'Discord would not share your profile'
    };
    toast('Discord login did not finish' + (WHY[why] ? ': ' + WHY[why] : '') + '. Try again.');
    return true;
  }
  return false;
}
// Submit a loadout to the community list through the worker.
async function submitViaHelper(rec) {
  const user = dUser();
  if (!user) {
    toast('Log in with Discord first (top right)');
    return;
  }
  const code = await encodeLo(rec);
  const response = await fetch(CFG.worker + '/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pass: dPass(),
      name: rec.name,
      mode: rec.mode,
      code,
      weapons: rec.g.w1 + ' + ' + rec.g.w2
    })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (response.ok) toast('Submitted! The site owner will review it.');
  else {
    if (response.status === 401) LS.del('nw_discord');
    toast(d.error || 'Could not submit (' + response.status + ')');
    openView('myloadouts', false);
  }
}
/* Owner actions through the helper (Discord login, no GitHub token in the browser) */
let OWNER = null; // null = not checked yet, {owner:true/false,name}
// Owner-only requests to the worker (/own); the worker checks it's really you.
async function ownerApi(action, data = {}) {
  const response = await fetch(CFG.worker + '/owner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), action, ...data })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (response.status === 401) {
    LS.del('nw_discord');
    OWNER = null;
  }
  if (!response.ok) throw new Error(d.error || 'helper said ' + response.status);
  return d;
}
// True when owner actions can go through the worker.
const viaHelper = () => !!(CFG.worker && dUser() && OWNER && OWNER.owner);
// Ask the worker whether you're the owner, and load owner settings.
async function checkOwner() {
  if (!CFG.worker || !dUser()) {
    OWNER = null;
    return;
  }
  try {
    OWNER = await ownerApi('whoami');
  } catch (error) {
    OWNER = { owner: false, err: error.message };
  }
  renderAcct();
  if (OWNER && OWNER.owner && typeof topnav === 'function') topnav();
  if (current?.kind === 'view' && current.v === 'admin') {
    openView('admin', false);
  }
  if (current?.kind === 'view' && current.v === 'changelog') {
    openView('changelog', false);
  }
}
// Fallback: a GitHub issue link to submit a loadout.
async function submitIssueUrl(rec) {
  const link = await shareLink(rec);
  const body = `**Loadout:** ${rec.name}\n**Weapons:** ${rec.g.w1} + ${rec.g.w2}\n**Mode:** ${rec.mode || '(say which mode it is for)'}\n**By:** (your in-game name)\n\nOpen it: ${link}\n\n_Submitted from the Azoth Vault site. The site owner reviews it before it appears in Community loadouts._`;
  return `https://github.com/${GH.owner}/${GH.repo}/issues/new?title=${encodeURIComponent('[Loadout] ' + rec.name)}&body=${encodeURIComponent(body)}`;
}
// Owner: loadouts waiting for approval.
async function listSubmissions() {
  const l = viaHelper()
    ? (await ownerApi('submissions')).issues.map(issue => ({ ...issue, user: { login: issue.login } }))
    : await gh('/issues?state=open&per_page=50');
  return l
    .filter(index => !index.pull_request && /^\[Loadout\]/i.test(index.title))
    .map(index => {
      const match = (index.body || '').match(/#lo=([A-Za-z0-9_-]+)/);
      const by = ((index.body || '').match(/\*\*By:\*\*\s*(.+)/) || [, ''])[1].trim();
      const mode = ((index.body || '').match(/\*\*Mode:\*\*\s*(.+)/) || [, ''])[1].trim();
      const did = ((index.body || '').match(/\(id (\d{5,25})\)/) || [, ''])[1];
      return {
        num: index.number,
        did,
        title: index.title.replace(/^\[Loadout\]\s*/i, ''),
        user: index.user.login,
        by: /^\(your/.test(by) ? '' : by,
        mode: /^\(say/.test(mode) ? '' : mode,
        code: match ? match[1] : '',
        url: index.html_url,
        at: index.created_at
      };
    });
}
// Owner: change community.json in the repo.
async function writeCommunity(fn, msg) {
  let sha = null,
    list = [];
  try {
    const f = await gh('/contents/community.json');
    sha = f.sha;
    list = JSON.parse(b64d(f.content));
  } catch (error) {
    if (!/^404/.test(error.message)) throw error;
  }
  list = fn(list);
  await gh('/contents/community.json', {
    method: 'PUT',
    body: JSON.stringify({
      message: msg,
      content: b64e(JSON.stringify(list, null, 1)),
      ...(sha ? { sha } : {}),
      branch: 'main'
    })
  });
  COMMUNITY = list;
  topnav();
}
// Owner: approve a submitted loadout.
async function publishToCommunity(entry, issueNum) {
  if (viaHelper()) {
    const reply = await ownerApi('publish', { entry, issue: issueNum || 0 });
    COMMUNITY = reply.community;
    topnav();
    return;
  }
  await writeCommunity(l => {
    l = l.filter(innerEntry => innerEntry.code !== entry.code);
    l.unshift({
      name: entry.name,
      by: entry.by || '',
      mode: entry.mode || '',
      code: entry.code,
      added: new Date().toISOString().slice(0, 10)
    });
    return l;
  }, 'Community loadout: ' + entry.name);
  if (issueNum) {
    try {
      await gh('/issues/' + issueNum + '/comments', {
        method: 'POST',
        body: JSON.stringify({ body: 'Published to Community loadouts. Thanks!' })
      });
      await gh('/issues/' + issueNum, {
        method: 'PATCH',
        body: JSON.stringify({ state: 'closed', state_reason: 'completed' })
      });
    } catch (error) {}
  }
}
// Owner: remove a community loadout.
async function removeFromCommunity(code) {
  if (viaHelper()) {
    const reply = await ownerApi('remove', { code });
    COMMUNITY = reply.community;
    topnav();
    return;
  }
  await writeCommunity(l => l.filter(entry => entry.code !== code), 'Remove community loadout');
}
// Owner: reject a submitted loadout.
async function rejectSubmission(num) {
  if (viaHelper()) {
    await ownerApi('reject', { issue: num });
    return;
  }
  await gh('/issues/' + num + '/comments', {
    method: 'POST',
    body: JSON.stringify({
      body: "Thanks for sending this in. It wasn't added to Community loadouts this time."
    })
  });
  await gh('/issues/' + num, {
    method: 'PATCH',
    body: JSON.stringify({ state: 'closed', state_reason: 'not_planned' })
  });
}
let AMG = LS.get('nw_amguild', ''),
  AM = null,
  AMERR = '';
/* ---- shared: server info for the Advanced rules and Role menus tabs ---- */
let GI = null,
  GIERR = '',
  ADVRES = null,
  RMMSG = '';
// Random 6-character id.
const rid6 = () => Math.random().toString(36).slice(2, 8);
// "Bot not set up" message for the Discord tabs, or "" when ready.
function serverGate() {
  if (!viaHelper() || !OWNER.bot || !OWNER.bot.token)
    return '<p class="dimtx">Set up the Discord bot first (Discord bot tab).</p>';
  if (BOTCH === null)
    return BOTCHERR
      ? `<p class="bad">${esc(BOTCHERR)}</p>`
      : '<p class="dimtx">Loading your servers&hellip;</p>';
  if (!BOTCH.guilds.length)
    return '<p class="dimtx">The bot isn\'t in a server yet. Add it from the Discord bot tab.</p>';
  if (!AMG || !BOTCH.guilds.some(guild => guild.id === AMG)) AMG = BOTCH.guilds[0].id;
  if (GI === null || GI.guild !== AMG)
    return GIERR ? `<p class="bad">${esc(GIERR)}</p>` : '<p class="dimtx">Loading server details&hellip;</p>';
  return '';
}
// Drop-down to choose which Discord server.
function serverPick() {
  return BOTCH.guilds.length > 1
    ? `<label class="lof"><span>Server</span><select id="amguild">${BOTCH.guilds.map(guild => `<option value="${guild.id}" ${guild.id === AMG ? 'selected' : ''}>${esc(guild.name)}</option>`).join('')}</select></label>`
    : `<div class="dimtx">Server: <b>${esc(BOTCH.guilds[0].name)}</b></div>`;
}
// Load the Discord server's channels and roles.
async function loadGuildInfo() {
  GIERR = '';
  const g = AMG;
  try {
    const reply = await ownerApi('guildinfo', { guild: g });
    GI = { guild: g, ...reply };
  } catch (error) {
    GIERR = error.message;
    GI = null;
  }
  if (current?.kind === 'view' && current.v === 'admin' && ['advanced', 'roles', 'live'].includes(ADMTAB))
    openView('admin', false);
}
// <option>s for a drop-down.
const optsOf = (list, sel) =>
  list
    .map(
      entry =>
        `<option value="${entry.id}" ${(sel || []).includes(entry.id) ? 'selected' : ''}>${esc(entry.name)}${entry.cat ? ' (' + esc(entry.cat) + ')' : ''}</option>`
    )
    .join('');

/* ---- Live bot (always-online gateway worker) ---- */
let LIVECFG = null,
  LIVEERR = '',
  LIVEST = null,
  LIVESTERR = '';
// Address of the bot gateway (nw-vault-gateway).
const gwURL = () => (CFG.gateway || '').replace(/\/+$/, '');
// Load the bot's live status.
async function loadLive() {
  LIVEERR = '';
  try {
    LIVECFG = (await ownerApi('liveget')).live;
  } catch (error) {
    LIVEERR = error.message;
    LIVECFG = null;
  }
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'live') openView('admin', false);
}
// Load one live status page from the gateway.
async function loadLiveStatus(path) {
  LIVESTERR = '';
  if (!gwURL()) {
    LIVEST = null;
    LIVESTERR = 'not set up';
    return;
  }
  try {
    const response = await fetch(gwURL() + (path || '/status'), { cache: 'no-store' });
    LIVEST = await response.json();
  } catch (error) {
    LIVEST = null;
    LIVESTERR = error.message;
  }
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'live') openView('admin', false);
}
// Admin: the bot Live tab.
function liveView() {
  if (!viaHelper()) return '<p class="dimtx">Needs the Discord login.</p>';
  const gate = serverGate();
  if (gate) return gate;
  if (LIVECFG === null)
    return LIVEERR
      ? `<p class="bad">${esc(LIVEERR)}</p>`
      : '<p class="dimtx">Loading live bot settings&hellip;</p>';
  const L = LIVECFG,
    st = LIVEST;
  const dot = !gwURL()
    ? '&#9898; Not set up yet'
    : LIVESTERR
      ? "&#128308; Can't reach the live bot"
      : !st
        ? '&#9898; Checking&hellip;'
        : st.state === 'ready'
          ? '&#128994; Online'
          : st.stopped
            ? '&#128308; Stopped'
            : '&#128993; ' + esc(st.state);
  const on = (id, value, label) =>
    `<label class="amon"><input type="checkbox" id="${id}" ${value ? 'checked' : ''}> ${label}</label>`;
  const num = (id, value, label, min, max) =>
    `<label class="lof"><span>${label}</span><input type="number" class="pk" id="${id}" min="${min}" max="${max}" value="${value}"></label>`;
  const TO = [
    [0, 'No timeout'],
    [60, '1 minute'],
    [300, '5 minutes'],
    [600, '10 minutes'],
    [3600, '1 hour'],
    [21600, '6 hours'],
    [86400, '1 day'],
    [604800, '1 week']
  ];
  const to = (id, value, label) =>
    `<label class="lof"><span>${label || 'Time them out for'}</span><select id="${id}">${TO.map(([x, l]) => `<option value="${x}" ${+value === x ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const card = (title, inner, full) =>
    `<div class="slot lcard"${full ? ' style="grid-column:1/-1"' : ''}><div class="sh">${title}</div>${inner}</div>`;
  return `<p class="dimtx">The live bot stays connected to Discord all the time, so it shows as <b>Online</b> and can react to messages as they're sent. It runs as its own small Cloudflare worker (<code>nw-vault-gateway</code>) and picks up changes here within about 2 minutes.</p>
  <div class="slots lobar">
   ${card(
     'Status',
     `<div class="stline"><b>${dot}</b>${st && st.bot ? ` as <b>${esc(st.bot)}</b>` : ''}</div>
     ${st ? `<div class="dimtx tiny">Servers: ${esc((st.servers || []).join(', ') || 'none yet')} &middot; connected since ${st.connectedSince ? new Date(st.connectedSince).toLocaleString() : '—'} &middot; ${st.events || 0} events</div>` : ''}
     ${st && st.stopped ? `<p class="bad">${esc(st.stopped)}</p>` : ''}
     ${!gwURL() ? '<p class="dimtx">Run <b>Deploy bot.bat</b> in the nw-vault-gateway folder first, then publish the site.</p>' : `<div class="lbtns"><button class="mini" id="livechk">&#8635; Check</button><button class="mini" id="liverestart">Restart the connection</button></div>`}`,
     true
   )}
   ${card(
     '&#127918; Status text',
     `<div class="two"><label class="lof"><span>Shown as</span><select id="lv_pt">${[
       ['watching', 'Watching'],
       ['playing', 'Playing'],
       ['listening', 'Listening to'],
       ['competing', 'Competing in'],
       ['custom', 'Custom text']
     ]
       .map(([value, l]) => `<option value="${value}" ${L.presence.type === value ? 'selected' : ''}>${l}</option>`)
       .join('')}</select></label>
     <label class="lof"><span>Text</span><input class="pk" id="lv_ptext" maxlength="100" value="${esc(L.presence.text)}"></label></div>`
   )}
   ${card('&#9889; Message spam', on('lv_spam', L.spam.on, 'Catch members sending messages too fast') + `<div class="two">${num('lv_spamn', L.spam.msgs, 'Messages', 2, 50)}${num('lv_spams', L.spam.secs, 'Within (seconds)', 1, 60)}</div>` + to('lv_spamto', L.spam.timeout) + '<p class="dimtx tiny">Their burst of messages is deleted.</p>')}
   ${card('&#128257; Repeated messages', on('lv_dup', L.dupes.on, 'Catch the same message sent again and again') + `<div class="two">${num('lv_dupn', L.dupes.count, 'Times', 2, 20)}${num('lv_dups', L.dupes.secs, 'Within (seconds)', 5, 600)}</div>` + to('lv_dupto', L.dupes.timeout))}
   ${card(
     '&#128200; Violations',
     on('lv_vio', L.violations.on, 'Escalate when someone keeps breaking rules') +
       `<div class="two">${num('lv_vion', L.violations.count, 'Violations', 1, 50)}${num('lv_viom', L.violations.mins, 'Within (minutes)', 1, 1440)}</div>
     <div class="two"><label class="lof"><span>Then</span><select id="lv_vioa">${[
       ['timeout', 'Time out'],
       ['kick', 'Kick'],
       ['ban', 'Ban']
     ]
       .map(([value, l]) => `<option value="${value}" ${L.violations.action === value ? 'selected' : ''}>${l}</option>`)
       .join('')}</select></label>${to('lv_vioto', L.violations.timeout, 'Timeout length')}</div>
     <p class="dimtx tiny">Spam, repeats and anything Discord AutoMod blocks all count as violations.</p>`
   )}
   ${card('&#128118; New accounts', on('lv_new', L.newacc.on, 'Flag accounts that are very new') + `<div class="two">${num('lv_newd', L.newacc.days, 'Younger than (days)', 1, 365)}<label class="lof"><span>Then</span><select id="lv_newa"><option value="log" ${L.newacc.action === 'log' ? 'selected' : ''}>Warn in the log</option><option value="kick" ${L.newacc.action === 'kick' ? 'selected' : ''}>Kick them</option></select></label></div>`)}
   ${card(
     '&#128075; Welcome',
     on('lv_wel', L.welcome.on, 'Post a welcome card when someone joins') +
       `<label class="lof"><span>Channel</span><select id="lv_welc"><option value="">Pick a channel…</option>${optsOf(GI.channels, [L.welcome.channel])}</select></label>
     <label class="lof"><span>Message ({user}, {name}, {server}, {count})</span><textarea class="pk amta" id="lv_welt">${esc(L.welcome.text)}</textarea></label>`
   )}
   ${card('&#127991;&#65039; Auto-roles', `<label class="lof"><span>Give new members these roles (Ctrl+click for several)</span><select multiple size="5" class="amms" id="lv_ar">${optsOf(GI.roles, L.autoroles)}</select></label>`)}
   ${card('&#128221; Logs (to the mod log channel)', on('lv_lj', L.logs.joins, 'Members joining') + on('lv_ll', L.logs.leaves, 'Members leaving') + on('lv_le', L.logs.edits, 'Edited messages (before and after)') + on('lv_ld', L.logs.deletes, 'Deleted messages'))}
   ${card('&#128101; Skip', `<label class="lof"><span>Never act on these roles (staff with Manage Messages, Timeout Members or Admin are always skipped)</span><select multiple size="4" class="amms" id="lv_ig">${optsOf(GI.roles, L.ignoreRoles)}</select></label>`)}
  </div>
  <div class="lbtns" style="margin-top:12px"><button class="mini go" id="livesave">&#128190; Save</button><span id="livest" class="dimtx"></span></div>`;
}
/* ---- Advanced rules (YAGPDB-style rulesets) ---- */
const ADV_T = [
  ['words', 'Words or phrases'],
  ['links', 'Links (except approved sites)'],
  ['invites', 'Invites to other servers'],
  ['sites', 'Banned websites'],
  ['names', 'Usernames and nicknames']
];
const ADV_TO = [
  [0, 'No timeout'],
  [60, '1 minute'],
  [300, '5 minutes'],
  [600, '10 minutes'],
  [3600, '1 hour'],
  [21600, '6 hours'],
  [86400, '1 day'],
  [604800, '1 week']
];
// Admin: advanced bot settings.
function advView() {
  const gate = serverGate();
  if (gate) return gate;
  const A = GI.advanced,
    chOpts = sel =>
      `<optgroup label="Categories">${optsOf(GI.categories, sel)}</optgroup><optgroup label="Channels">${optsOf(GI.channels, sel)}</optgroup>`;
  const lines = value => esc((value || []).join('\n'));
  const rule = (r, index, key) => {
    const prefix = `${index}:${key}:`;
    const listLabel = {
      words: 'Words or phrases (one per line; *word* also matches inside other words)',
      sites: 'Websites (one per line)',
      names: 'Words not allowed in names (one per line)'
    }[r.type];
    return `<div class="advrule ${r.enabled ? '' : 'off'}">
      <div class="advhd"><input class="pk advname" data-adv="${prefix}name" value="${esc(r.name)}" placeholder="Rule name"><label class="amon"><input type="checkbox" data-adv="${prefix}enabled" ${r.enabled ? 'checked' : ''}> On</label><button class="mini" data-advdel="${index}:${key}">Delete rule</button></div>
      <div class="two"><label class="lof"><span>Trigger</span><select data-adv="${prefix}type" data-advre="1">${ADV_T.map(([value, l]) => `<option value="${value}" ${r.type === value ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${r.type === 'names' ? `<div class="dimtx tiny" style="align-self:end">Blocks members whose name contains these words from chatting until they change it.</div>` : `<label class="lof"><span>Then time them out for</span><select data-adv="${prefix}timeout">${ADV_TO.map(([value, l]) => `<option value="${value}" ${r.timeout === value ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`}</div>
      ${listLabel ? `<label class="lof"><span>${listLabel}</span><textarea class="pk amta" data-adv="${prefix}list">${lines(r.list)}</textarea></label>` : ''}
      ${['links', 'invites', 'words', 'names'].includes(r.type) ? `<label class="lof"><span>${r.type === 'links' ? 'Approved sites' : r.type === 'invites' ? 'Allowed invite codes' : 'Let these through anyway'} (one per line)</span><textarea class="pk amta" data-adv="${prefix}allow">${lines(r.allow)}</textarea></label>` : ''}
      ${r.type === 'words' || r.type === 'names' ? `<details class="tiny"><summary>Advanced: patterns (regex, up to 10)</summary><textarea class="pk amta" data-adv="${prefix}regex">${lines(r.regex)}</textarea></details>` : ''}
      <div class="two">${r.type !== 'names' ? `<label class="lof"><span>Message the member sees</span><input class="pk" data-adv="${prefix}message" maxlength="150" value="${esc(r.message)}" placeholder="Blocked by the server's rules."></label>` : '<span></span>'}
        <label class="amon" style="align-self:end"><input type="checkbox" data-adv="${prefix}alert" ${r.alert ? 'checked' : ''}> Send an alert to the log channel</label></div></div>`;
  };
  const rs = (x, index) => `<div class="slot lcard advrs" style="grid-column:1/-1">
     <div class="advhd"><span class="sh">Ruleset</span><input class="pk advname" data-adv="${index}::name" value="${esc(x.name)}" placeholder="Ruleset name"><label class="amon"><input type="checkbox" data-adv="${index}::enabled" ${x.enabled ? 'checked' : ''}> Enabled</label><button class="mini" data-advrsdel="${index}">Delete ruleset</button></div>
     <div class="dimtx tiny">Ruleset conditions apply to every rule below.</div>
     <div class="two"><label class="lof"><span>Ignore these roles</span><select multiple size="4" class="amms" data-adv="${index}::ignoreRoles">${optsOf(GI.roles, x.ignoreRoles)}</select></label>
       <label class="lof"><span>Only active in (leave empty for everywhere)</span><select multiple size="4" class="amms" data-adv="${index}::onlyIn">${chOpts(x.onlyIn)}</select></label></div>
     <label class="lof"><span>Alerts go to</span><select data-adv="${index}::alertChannel"><option value="">The mod log channel</option>${optsOf(GI.channels, [x.alertChannel])}</select></label>
     <div class="sh" style="margin-top:6px">Rules</div>
     ${x.rules.map((innerRule, innerIndex) => rule(innerRule, index, innerIndex)).join('') || '<p class="dimtx">No rules yet.</p>'}
     <div class="lbtns"><button class="mini" data-advadd="${index}">&#65291; Add rule</button></div></div>`;
  return `<p class="dimtx">Like YAGPDB's Advanced Automoderator: group rules into rulesets, give each ruleset conditions (roles to ignore, where it's active) and give each rule a trigger and effects. The rules run inside Discord's AutoMod, so they work 24/7. Bots and admins are always ignored.</p>
  <div class="slots lobar"><div class="slot lcard" style="grid-column:1/-1">${serverPick()}<p class="dimtx tiny">Discord allows 6 word/link rules per server in total (the AutoMod tab uses up to 4) and one username rule.</p></div>
  ${A.rulesets.map(rs).join('')}</div>
  <div class="lbtns" style="margin-top:12px"><button class="mini" id="advnewrs">&#65291; New ruleset</button><button class="mini go" id="advsave">&#128190; Save and apply to Discord</button><span id="advst" class="dimtx"></span></div>
  ${ADVRES ? `<div class="tw" style="margin-top:10px"><table><tbody>${ADVRES.map(entry => `<tr><td>${esc(entry.rule)}</td><td class="${/fail/.test(entry.status) ? 'bad' : ''}">${esc(entry.status)}</td></tr>`).join('') || '<tr><td>No rules switched on.</td></tr>'}</tbody></table></div>` : ''}`;
}
// Read the advanced settings form.
function advCollect() {
  document.querySelectorAll('[data-adv]').forEach(element => {
    const [index, key, f] = element.dataset.adv.split(':');
    const rs = GI.advanced.rulesets[+index];
    if (!rs) return;
    const tgt = key === '' ? rs : rs.rules[+key];
    if (!tgt) return;
    let value;
    if (element.type === 'checkbox') value = element.checked;
    else if (element.multiple) value = [...element.selectedOptions].map(selectedOption => selectedOption.value);
    else if (element.tagName === 'TEXTAREA')
      value = element.value
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);
    else value = element.value;
    if (f === 'timeout') value = +value;
    tgt[f] = value;
  });
}

/* ---- Role menus ---- */
function rmView() {
  const gate = serverGate();
  if (gate) return gate;
  const M = GI.rolemenus,
    top = GI.botTop;
  const roleRow = (r, index, key) => {
    const ro = GI.roles.find(role => role.id === r.id);
    const high = ro && ro.position >= top;
    return `<div class="rmrow"><select data-rm="${index}:${key}:id" data-rmre="1"><option value="">Pick a role…</option>${GI.roles.map(role => `<option value="${role.id}" ${role.id === r.id ? 'selected' : ''}>${esc(role.name)}</option>`).join('')}</select>
      <input class="pk" data-rm="${index}:${key}:emoji" value="${esc(r.emoji || '')}" placeholder="Emoji" maxlength="8" style="max-width:80px">
      <input class="pk" data-rm="${index}:${key}:label" value="${esc(r.label || '')}" placeholder="Label">
      <input class="pk" data-rm="${index}:${key}:desc" value="${esc(r.desc || '')}" placeholder="Description (menu only)">
      <button class="mini" data-rmrdel="${index}:${key}">&times;</button>${high ? '<div class="bad tiny" style="flex-basis:100%">This role is above the bot\'s role, so the bot can\'t give it. Drag the bot\'s role higher in Server Settings → Roles.</div>' : ''}</div>`;
  };
  const menu = (m, index) => `<div class="slot lcard" style="grid-column:1/-1">
    <div class="advhd"><span class="sh">Role menu</span>${m.message ? '<span class="tag">posted</span>' : '<span class="tag">not posted yet</span>'}<button class="mini" data-rmdel="${index}">Delete menu</button></div>
    <div class="two"><label class="lof"><span>Title</span><input class="pk" data-rm="${index}::title" value="${esc(m.title)}"></label>
      <label class="lof"><span>Post in channel</span><select data-rm="${index}::channel"><option value="">Pick a channel…</option>${optsOf(GI.channels, [m.channel])}</select></label></div>
    <label class="lof"><span>Text (Discord formatting works)</span><textarea class="pk amta" data-rm="${index}::text">${esc(m.text)}</textarea></label>
    <label class="lof"><span>Style</span><select data-rm="${index}::mode"><option value="menu" ${m.mode === 'menu' ? 'selected' : ''}>Dropdown menu (pick several)</option><option value="buttons" ${m.mode === 'buttons' ? 'selected' : ''}>Buttons (click to add or remove)</option></select></label>
    <div class="lof"><span>Roles (up to 25)</span></div>${m.roles.map((role, innerIndex) => roleRow(role, index, innerIndex)).join('')}
    <div class="lbtns"><button class="mini" data-rmradd="${index}">&#65291; Add role</button><button class="mini go" data-rmpost="${index}">${m.message ? 'Update in Discord' : 'Post to Discord'}</button><span class="dimtx" id="rmst${index}"></span></div></div>`;
  return `<p class="dimtx">Post a message where members pick their own roles (for example Tank / Healer / DPS, or PvP / PvE pings). The bot needs the <b>Manage Roles</b> permission, and its role must sit above the roles it hands out.</p>
  <div class="slots lobar"><div class="slot lcard" style="grid-column:1/-1">${serverPick()}</div>${M.map(menu).join('')}</div>
  <div class="lbtns" style="margin-top:12px"><button class="mini" id="rmnew">&#65291; New role menu</button><span class="dimtx">${esc(RMMSG)}</span></div>`;
}
// Read the reaction-role form.
function rmCollect() {
  document.querySelectorAll('[data-rm]').forEach(element => {
    const [index, key, f] = element.dataset.rm.split(':');
    const m = GI.rolemenus[+index];
    if (!m) return;
    const tgt = key === '' ? m : m.roles[+key];
    if (!tgt) return;
    tgt[f] = element.value;
  });
}
// Admin: AutoMod rules.
function automodView() {
  if (!viaHelper() || !OWNER.bot || !OWNER.bot.token)
    return '<p class="dimtx">Set up the Discord bot first (Discord bot tab).</p>';
  if (BOTCH === null)
    return BOTCHERR
      ? `<p class="bad">${esc(BOTCHERR)}</p>`
      : '<p class="dimtx">Loading your servers&hellip;</p>';
  if (!BOTCH.guilds.length)
    return '<p class="dimtx">The bot isn\'t in a server yet. Add it from the Discord bot tab.</p>';
  if (!AMG || !BOTCH.guilds.some(guild => guild.id === AMG)) AMG = BOTCH.guilds[0].id;
  const pick =
    BOTCH.guilds.length > 1
      ? `<label class="lof"><span>Server</span><select id="amguild">${BOTCH.guilds.map(guild => `<option value="${guild.id}" ${guild.id === AMG ? 'selected' : ''}>${esc(guild.name)}</option>`).join('')}</select></label>`
      : `<div class="dimtx">Server: <b>${esc(BOTCH.guilds[0].name)}</b></div>`;
  if (AM === null || AM.guild !== AMG)
    return `<div class="slots lobar"><div class="slot lcard" style="grid-column:1/-1">${pick}<p class="dimtx">${AMERR ? `<span class="bad">${esc(AMERR)}</span>` : 'Loading AutoMod settings&hellip;'}</p></div></div>`;
  const c = AM.cfg,
    w = AM.warn;
  const T = [
    [0, 'No timeout'],
    [60, '1 minute'],
    [300, '5 minutes'],
    [600, '10 minutes'],
    [3600, '1 hour'],
    [21600, '6 hours'],
    [86400, '1 day'],
    [604800, '1 week']
  ];
  const to = (id, value) =>
    `<label class="lof"><span>Then time them out for</span><select id="${id}">${T.map(([s, l]) => `<option value="${s}" ${+value === s ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const on = (id, value, label) =>
    `<label class="amon"><input type="checkbox" id="${id}" ${value ? 'checked' : ''}> ${label}</label>`;
  const textarea = (id, value, placeholder) =>
    `<textarea id="${id}" class="pk amta" rows="3" placeholder="${esc(placeholder)}">${esc((value || []).join('\n'))}</textarea>`;
  const ms = (id, list, sel) =>
    `<select id="${id}" multiple size="5" class="amms">${list.map(entry => `<option value="${entry.id}" ${sel.includes(entry.id) ? 'selected' : ''}>${esc(entry.name)}</option>`).join('')}</select>`;
  const card = (title, inner, full) =>
    `<div class="slot lcard"${full ? ' style="grid-column:1/-1"' : ''}><div class="sh">${title}</div>${inner}</div>`;
  const others = AM.rules.filter(rule => !rule.ours);
  return `<p class="dimtx">These rules run inside Discord itself (Discord AutoMod), so they work 24/7 even when nobody is online. Blocked messages never appear, the member sees a short note, and${OWNER.bot.log ? ' the mod log channel gets an alert' : ' (pick a mod log channel on the Discord bot tab to get alerts)'}.</p>
  <div class="slots lobar">
   ${card('Server', pick + (others.length ? `<p class="dimtx tiny">Other AutoMod rules already in this server: ${others.map(other => esc(other.name) + (other.enabled ? '' : ' (off)')).join(', ')}. The spam, mention and word-filter ones are shared with these settings.</p>` : ''), true)}
   ${card('&#128680; Spam', on('am_spam', c.spam.on, 'Block messages Discord thinks are spam') + '<p class="dimtx tiny">Discord\'s own spam detection (scam links, copy-paste raids). For "too many messages too fast", use <code>/slowmode</code> in that channel.</p>')}
   ${card('&#128226; Mass mentions', on('am_men', c.mentions.on, 'Block messages with lots of mentions') + `<div class="two"><label class="lof"><span>Mentions allowed per message</span><input type="number" id="am_menlim" class="pk" min="1" max="50" value="${c.mentions.limit}"></label>${to('am_mento', c.mentions.timeout)}</div>` + on('am_raid', c.mentions.raid, 'Also catch mention raids across many messages'))}
   ${card('&#128279; Server invites', on('am_inv', c.invites.on, 'Block invites to other Discord servers') + `<label class="lof"><span>Allowed invites (one per line, e.g. your own server's invite code)</span>${textarea('am_invallow', c.invites.allow, 'nwbuddies')}</label>` + to('am_invto', c.invites.timeout))}
   ${card('&#127760; Links', on('am_links', c.links.on, 'Block all links except approved sites') + `<label class="lof"><span>Approved sites (one per line)</span>${textarea('am_linkallow', c.links.allow, 'youtube.com')}</label>` + to('am_linkto', c.links.timeout))}
   ${card('&#9940; Banned websites', on('am_sites', c.sites.on, 'Block links to these websites') + `<label class="lof"><span>Websites (one per line)</span>${textarea('am_siteslist', c.sites.list, 'example-scam.com')}</label>` + to('am_sitesto', c.sites.timeout))}
   ${card('&#129324; Banned words', on('am_words', c.words.on, 'Block messages with these words') + `<label class="lof"><span>Words or phrases (one per line; *word* matches inside other words)</span>${textarea('am_wordslist', c.words.list, 'badword')}</label><details class="tiny"><summary>Advanced: patterns (regex)</summary>${textarea('am_wordsre', c.words.regex, '(?i)fr[e3]{2} n[i1]tro')}</details>` + to('am_wordsto', c.words.timeout))}
   ${card('&#128683; Built-in word lists', on('am_pre', c.presets.on, "Use Discord's word lists") + on('am_pre_sl', c.presets.slurs, 'Slurs') + on('am_pre_sx', c.presets.sexual, 'Sexual content') + on('am_pre_pr', c.presets.profanity, 'Swearing') + `<label class="lof"><span>Words to let through anyway</span>${textarea('am_preallow', c.presets.allow, 'one per line')}</label>`)}
   ${card('&#128101; Who the rules skip', `<div class="two"><label class="lof"><span>Roles (Ctrl+click for several)</span>${ms('am_xr', AM.roles, c.exemptRoles)}</label><label class="lof"><span>Channels</span>${ms('am_xc', AM.channels, c.exemptChannels)}</label></div><p class="dimtx tiny">Admins and anyone with Manage Server are always skipped by Discord.</p>` + on('am_alert', c.alert, 'Send an alert to the mod log channel when something is blocked'), true)}
   ${card(
     '&#9888;&#65039; Warnings: automatic punishments',
     `<p class="dimtx tiny">Counts <code>/warn</code> warnings. Set a number to 0 to turn that step off.</p>
     <div class="two"><label class="lof"><span>Time out at this many warnings</span><input type="number" id="w_to" class="pk" min="0" max="50" value="${w.timeoutAt}"></label><label class="lof"><span>Timeout length (minutes)</span><input type="number" id="w_tom" class="pk" min="1" max="40320" value="${w.timeoutMins}"></label></div>
     <div class="two"><label class="lof"><span>Kick at this many</span><input type="number" id="w_kick" class="pk" min="0" max="50" value="${w.kickAt}"></label><label class="lof"><span>Ban at this many</span><input type="number" id="w_ban" class="pk" min="0" max="50" value="${w.banAt}"></label></div>
     <label class="lof"><span>Warnings expire after (days, 0 = never)</span><input type="number" id="w_exp" class="pk" min="0" max="3650" value="${w.expireDays}"></label>
     <p class="dimtx tiny">Mods can use <code>/warnings</code> to see someone's warnings and <code>/clearwarnings</code> to wipe them.</p>`,
     true
   )}
  </div>
  <div class="lbtns" style="margin-top:12px"><button class="mini go" id="amsave">&#128190; Save and apply to Discord</button><span id="amst" class="dimtx"></span></div>
  ${AM.results ? `<div class="tw" style="margin-top:10px"><table><tbody>${AM.results.map(result => `<tr><td>${esc(result.rule)}</td><td class="${/fail/.test(result.status) ? 'bad' : ''}">${esc(result.status)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
}
// Load AutoMod rules from Discord through the worker.
async function loadAutomod() {
  AMERR = '';
  const g = AMG;
  try {
    const reply = await ownerApi('automodget', { guild: g });
    AM = { guild: g, ...reply };
  } catch (error) {
    AMERR = error.message;
    AM = { guild: '_' };
  }
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'automod') openView('admin', false);
}
let BOTCH = null,
  BOTCHERR = '',
  STAT = null,
  STATERR = '',
  STATALL = LS.get('nw_statall', false);
// Admin: status of the worker, bot and site.
function statusView() {
  if (!viaHelper())
    return '<p class="dimtx">Service status needs the Discord login (helper Version 6 or newer).</p>';
  const dot = index =>
    ({
      none: '&#128994;',
      minor: '&#128993;',
      major: '&#128992;',
      critical: '&#128308;',
      maintenance: '&#128309;'
    })[index] || '&#9898;';
  const list =
    STAT === null
      ? STATERR
        ? `<p class="bad">${esc(STATERR)}</p>`
        : '<p class="dimtx">Checking Cloudflare and GitHub&hellip;</p>'
      : STAT.map(
          sv => `<div class="slot lcard stcard"><div class="sh">${sv.icon} ${esc(sv.name)}</div>
      <div class="stline">${dot(sv.indicator)} <b>${esc(sv.description)}</b> <a class="wl tiny" href="${esc(sv.page)}" target="_blank" rel="noopener">status page &rarr;</a></div>
      ${
        sv.incidents.length
          ? sv.incidents
              .map(
                incident => `<div class="stinc"><div><a href="${esc(incident.link)}" target="_blank" rel="noopener"><b>${esc(incident.name)}</b></a> <span class="tag">${esc(incident.status)}</span> <span class="tag">${esc(incident.impact)} impact</span>${incident.relevant ? '' : ' <span class="dimtx tiny">(not something the site uses)</span>'}</div>
        ${incident.components.length ? `<div class="dimtx tiny">Affects: ${esc(incident.components.join(', '))}</div>` : ''}
        <ol class="stups">${incident.updates.map(update => `<li><b>${esc(update.status.replace(/_/g, ' '))}</b> <span class="dimtx tiny">${new Date(update.at).toLocaleString()}</span><div>${esc(update.body)}</div></li>`).join('')}</ol></div>`
              )
              .join('')
          : `<p class="dimtx">No open issues${STATALL ? '' : ' affecting the site or bot'}.${sv.hidden ? ` ${sv.hidden} other issue${sv.hidden > 1 ? 's' : ''} elsewhere.` : ''}</p>`
      }</div>`
        ).join('');
  return `<p class="dimtx">Cloudflare runs the helper and the Discord bot; GitHub runs the site. By default this only shows problems with the parts the site uses (Workers, dashboard, API &middot; Pages, Actions, Issues).</p>
  <div class="presetbar"><button class="mini" id="statref">&#8635; Refresh</button><label class="dimtx"><input type="checkbox" id="statall" ${STATALL ? 'checked' : ''}> Show every incident (lots of these are single data centres)</label></div>
  <div class="slots lobar">${list}</div>`;
}
// Load that status.
async function loadStatus() {
  STAT = null;
  STATERR = '';
  try {
    STAT = (await ownerApi('status', { all: STATALL })).services;
  } catch (error) {
    STATERR = error.message;
  }
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'status') openView('admin', false);
}
// One status card with ok / problem and how to fix it.
function botCard(b) {
  const row = (ok, txt, fix) =>
    `<tr><td>${ok ? '&#9989;' : '&#11036;'}</td><td>${txt}</td><td class="dimtx">${ok ? '' : fix}</td></tr>`;
  const ready = b.token && b.key;
  const opts = sel =>
    BOTCH
      ? BOTCH.guilds
          .map(
            guild =>
              `<optgroup label="${esc(guild.name)}">${guild.channels.map(channel => `<option value="${channel.id}" ${sel === channel.id ? 'selected' : ''}>#${esc(channel.name)}${channel.cat ? ' (' + esc(channel.cat) + ')' : ''}</option>`).join('')}</optgroup>`
          )
          .join('')
      : '';
  const chans = !b.token
    ? '<p class="dimtx">Add the bot token first.</p>'
    : BOTCH === null
      ? BOTCHERR
        ? `<p class="bad">${esc(BOTCHERR)}</p>`
        : '<p class="dimtx">Loading your server\'s channels&hellip;</p>'
      : !BOTCH.guilds.length
        ? `<p class="dimtx">The bot isn't in a server yet. Use <b>Add the bot to your server</b> below, then <a class="wl" id="botchre">reload the channel list</a>.</p>`
        : `<div class="two"><label class="lof"><span>Post published loadouts in</span><select id="botch"><option value="">Don't post with the bot (use the webhook)</option>${opts(b.channel)}</select></label>
       <label class="lof"><span>Moderation log</span><select id="botlog"><option value="">No log</option>${opts(b.log)}</select></label></div>
       <div class="two"><label class="lof"><span>Cloudflare &amp; GitHub status alerts</span><select id="botstatus"><option value="">Don't post status alerts</option>${opts(b.status)}</select></label>
       <label class="lof"><span>Which incidents</span><select id="botstatall"><option value="">Only ones affecting the site and bot</option><option value="1" ${b.statusAll ? 'selected' : ''}>Every incident (very chatty)</option></select></label></div>
       <div class="two"><label class="lof"><span>Announcements on the home page</span><select id="botannc"><option value="">Don't show announcements</option>${opts(b.announce)}</select></label>
       <p class="dimtx tiny">The latest posts from this channel show on the home page (refreshed every few minutes). The bot needs <b>View Channel</b> and <b>Read Message History</b> there, and <b>Message Content Intent</b> switched on: Developer Portal &rarr; your app &rarr; Bot &rarr; Privileged Gateway Intents. Needs helper Version 24.</p></div>
       <p class="dimtx tiny">Status alerts need a Cron Trigger on the helper: Cloudflare &rarr; nw-vault-helper &rarr; Settings &rarr; Trigger events &rarr; Add &rarr; Cron, schedule <code>*/5 * * * *</code>. <a class="wl" id="statnow">Check for updates now</a> <span id="statnowst"></span></p>
       <div class="lbtns"><button class="mini go" id="botchsave">Save channels</button><a class="wl tiny" id="botchre">Reload channel list</a><span id="botchst" class="dimtx"></span></div>`;
  return `<h2>Discord bot</h2>
  <div class="slots lobar">
   <div class="slot lcard" style="grid-column:1/-1"><div class="sh">1. Connect the bot</div>
    <div class="tw"><table><tbody>
      ${row(b.token, 'Bot token', 'Developer Portal &rarr; your app &rarr; <b>Bot</b> &rarr; Reset Token, then add <code>DISCORD_BOT_TOKEN</code> (Secret) to the helper')}
      ${row(b.key, 'Public key', 'Developer Portal &rarr; your app &rarr; <b>General Information</b> &rarr; Public Key, then add <code>DISCORD_PUBLIC_KEY</code> (Text) to the helper')}
    </tbody></table></div>
    <label class="lof"><span>Interactions Endpoint URL (paste into the Developer Portal &rarr; General Information)</span><input class="pk" readonly value="${esc(b.endpoint)}" onclick="this.select()"></label>
    <div class="lbtns"><button class="mini go" id="botsetup" ${ready ? '' : 'disabled'}>Register slash commands</button>
      ${b.invite ? `<a class="mini" href="${esc(b.invite)}" target="_blank" rel="noopener">&#10133; Add the bot to your server</a>` : ''}<span id="botstat" class="dimtx"></span></div></div>
   <div class="slot lcard" style="grid-column:1/-1"><div class="sh">2. Channels</div>${chans}</div>
   <div class="slot lcard" style="grid-column:1/-1"><div class="sh">3. Home page announcements</div>${annStatusHTML(b)}</div>
  </div>`;
}
/* ---- Admin > Discord bot > 3. Home page announcements ----
   Shows whether the announcements box is working, the recent posts in the channel, and lets you pick what the home
   page shows: Publish / Remove / Undo on each post, and a switch between "only posts I publish" and "every post
   except ones I remove". Check now makes the helper look at Discord straight away.
   Helper actions (owner-only, Version 27): annstatus (look) and annpick (publish / remove / reset one post, or mode).
   ANNST: null = not asked yet, { loading }, { data }, { data, saving } or { err }. ---- */
let ANNST = null;
// Discord's message type numbers, in words (for "Messages read")
const ANN_TYPES = { 0: 'posts', 19: 'replies', 20: 'posts made with a command', 23: 'posts made with an app', 6: 'pins', 7: 'member joins', 8: 'boosts', 9: 'boosts', 10: 'boosts', 11: 'boosts', 12: 'channel follows', 18: 'threads', 46: 'poll results' };
// Ask the helper. refresh = look at Discord now (not the 5-minute copy); pick = { id, op } or { mode } to save first.
async function loadAnnStatus(refresh, pick) {
  const keep = ANNST && ANNST.data; // keep the list on screen while a Publish / Remove is saved
  ANNST = keep && pick ? { data: keep, saving: true } : { loading: true, refresh };
  annRedraw();
  try {
    ANNST = { data: await ownerApi(pick ? 'annpick' : 'annstatus', { refresh: !!refresh, ...(pick || {}) }) };
    if ((pick || refresh) && typeof ANNC !== 'undefined') ANNC = null; // the home page asks again
  } catch (error) {
    ANNST = keep ? { data: keep, err: error.message } : { err: error.message };
  }
  annRedraw();
}
// Redraw the Admin page if the Discord bot tab is open.
function annRedraw() {
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'bot') openView('admin', false);
}
// "5 minutes ago" (positive) / "in 3 minutes" (negative)
function annAgo(ms) {
  const mins = Math.round(Math.abs(ms) / 60000);
  const hours = Math.round(mins / 60),
    days = Math.round(hours / 24);
  const words = mins < 1 ? 'less than a minute' : mins === 1 ? '1 minute' : mins < 60 ? mins + ' minutes' : hours < 24 ? (hours === 1 ? '1 hour' : hours + ' hours') : days === 1 ? '1 day' : days + ' days';
  return ms >= 0 ? words + ' ago' : 'in ' + words;
}
// The panel's contents.
function annStatusHTML(b) {
  if (!b.token) return '<p class="dimtx">Add the bot token first.</p>';
  if (!b.announce) return '<p class="dimtx">No channel picked yet: choose one under <b>2. Channels &rarr; Announcements on the home page</b>, then Save channels.</p>';
  if (ANNST === null) setTimeout(() => ANNST === null && loadAnnStatus(false), 0); // first visit: ask once
  if (!ANNST || ANNST.loading) return `<p class="dimtx">${ANNST && ANNST.refresh ? 'Asking Discord&hellip;' : 'Checking&hellip;'}</p>`;
  if (ANNST.err && !ANNST.data)
    return `<p class="bad">${esc(ANNST.err)}</p><p class="dimtx tiny">This panel needs helper Version 27: paste nw-vault-helper/worker.js into Cloudflare and Deploy.</p><div class="lbtns"><button class="mini" data-annnow>Try again</button></div>`;
  const d = ANNST.data;
  if (!d.channel) return '<p class="dimtx">The helper has no announcements channel saved yet. Pick one under 2. Channels and Save channels.</p>';
  const now = Date.now();
  const busy = ANNST.saving ? ' disabled' : '';
  const onHome = d.items.filter(item => item.onHome);
  const nextLook = d.checkedAt + d.refreshMinutes * 60000 - now;
  const problem = d.error || d.why;
  const read = Object.entries(d.types || {})
    .map(([type, count]) => `${count} ${ANN_TYPES[type] || 'type ' + type + ' messages'}`)
    .join(', ');
  const chanLink = d.guild ? `https://discord.com/channels/${d.guild}/${d.channel}` : '';
  const row = (k, v) => `<tr><td class="dimtx">${k}</td><td>${v}</td></tr>`;
  const TAG = { published: ['Published', 'pub'], removed: ['Removed', 'rem'], new: ['New', 'new'] };
  const posts = d.items
    .map(item => {
      const tag = TAG[item.status] || TAG.new;
      const btns = [
        item.status !== 'published' && !item.gone ? `<button class="mini go" data-annpick="${esc(item.id)}" data-op="publish"${busy}>Publish</button>` : '',
        item.status !== 'removed' ? `<button class="mini" data-annpick="${esc(item.id)}" data-op="remove"${busy}>${item.status === 'published' && d.mode === 'pick' ? 'Unpublish' : 'Remove'}</button>` : '',
        item.status !== 'new' ? `<button class="mini" data-annpick="${esc(item.id)}" data-op="reset"${busy} title="Back to New: neither published nor removed">Undo</button>` : ''
      ].join('');
      const link = item.link && /^https:\/\/discord\.com\//.test(item.link) ? ` <a class="wl tiny" href="${esc(item.link)}" target="_blank" rel="noopener">Open in Discord</a>` : '';
      return `<li class="annst-${tag[1]}"><div class="annst-body"><div class="annst-meta"><span class="annst-tag annst-tag-${tag[1]}">${tag[0]}</span>${item.onHome ? '<span class="annst-tag annst-tag-home">On the home page</span>' : ''}${item.gone ? '<span class="annst-tag">Saved copy</span>' : ''}<b>${esc(item.author)}</b> <span class="dimtx">${esc(annAgo(now - Date.parse(item.t)))}${item.edited ? ' (edited)' : ''}${item.pictures ? ' &middot; ' + item.pictures + ' picture' + (item.pictures > 1 ? 's' : '') : ''}</span>${link}</div><div class="annst-prev">${esc(item.preview || '(picture or embed only)')}</div></div><div class="annst-btns">${btns}</div></li>`;
    })
    .join('');
  const modeBox = `<div class="annst-mode" role="radiogroup" aria-label="What the home page shows">
      <label><input type="radio" name="annmode" value="pick" ${d.mode === 'pick' ? 'checked' : ''}${busy}> <b>Only posts I publish</b> <span class="dimtx">new posts wait here until you press Publish</span></label>
      <label><input type="radio" name="annmode" value="auto" ${d.mode !== 'pick' ? 'checked' : ''}${busy}> <b>Every post, except ones I remove</b> <span class="dimtx">new posts go on the home page straight away</span></label></div>`;
  return `${ANNST.err ? `<p class="bad">${esc(ANNST.err)}</p>` : ''}<div class="tw"><table class="annst"><tbody>
      ${row('Channel', chanLink ? `<a href="${esc(chanLink)}" target="_blank" rel="noopener">#${esc(d.name || d.channel)}</a>` : '#' + esc(d.name || d.channel))}
      ${row('Status', problem ? `<span class="bad">&#9888; Nothing on the home page: ${esc(problem)}</span>` : `<span class="good">&#9989; Working: ${onHome.length} post${onHome.length === 1 ? '' : 's'} on the home page (3 shown, up to 6 with Show more)</span>`)}
      ${row('Newest post in the channel', d.items.length ? esc(annAgo(now - Date.parse(d.items[0].t))) + ' by ' + esc(d.items[0].author) : '&ndash;')}
      ${row('Helper last looked at Discord', esc(annAgo(now - d.checkedAt)) + (d.fromCopy ? ' <span class="dimtx">(saved copy)</span>' : ''))}
      ${row('Next look', nextLook > 0 ? esc(annAgo(-nextLook)) + ` <span class="dimtx">(every ${d.refreshMinutes} minute${d.refreshMinutes > 1 ? 's' : ''}, when someone opens the home page)</span>` : 'the next time someone opens the home page')}
      ${row('Messages read', d.seen ? `last ${d.seen}: ${esc(read)}` : 'none')}
    </tbody></table></div>
    <div class="sh" style="margin-top:12px">What the home page shows</div>${modeBox}
    ${posts ? `<div class="sh" style="margin-top:12px">Recent posts in the channel${ANNST.saving ? ' <span class="dimtx">(saving&hellip;)</span>' : ''}</div><ol class="annst-list">${posts}</ol><p class="dimtx tiny">Remove only takes a post off the website; it stays in Discord. Published posts are kept by the helper, so they stay up after they drop out of the channel's latest 20 ("Saved copy").</p>` : ''}
    <div class="lbtns"><button class="mini go" data-annnow${busy}>Check now</button><a class="wl tiny" href="#" data-note="${esc(typeof SITE !== 'undefined' && SITE.start ? SITE.start : 'New World Home')}">Open the home page</a><span class="dimtx tiny">Check now looks at Discord straight away. Publish and Remove show on your home page at once, and for visitors within about 2 minutes.</span></div>`;
}
// Check now / Try again, and Publish / Remove / Undo.
document.addEventListener('click', event => {
  const now = event.target.closest('[data-annnow]');
  if (now && !now.disabled) {
    event.preventDefault();
    loadAnnStatus(true);
    return;
  }
  const pickBtn = event.target.closest('[data-annpick]');
  if (pickBtn && !pickBtn.disabled) {
    event.preventDefault();
    loadAnnStatus(false, { id: pickBtn.dataset.annpick, op: pickBtn.dataset.op });
  }
});
// The "What the home page shows" switch.
document.addEventListener('change', event => {
  if (event.target.name === 'annmode') loadAnnStatus(false, { mode: event.target.value });
});
// Load the channels the bot can post in.
async function loadBotChannels() {
  BOTCH = null;
  BOTCHERR = '';
  try {
    const reply = await ownerApi('botchannels');
    BOTCH = reply;
    if (OWNER && OWNER.bot) {
      OWNER.bot.channel = reply.channel;
      OWNER.bot.log = reply.log;
    }
  } catch (error) {
    BOTCHERR = error.message;
  }
  if (
    current?.kind === 'view' &&
    current.v === 'admin' &&
    ['bot', 'automod', 'advanced', 'roles', 'live'].includes(ADMTAB)
  )
    openView('admin', false);
}
let SUBS = null,
  SUBERR = '',
  ADMTAB = LS.get('nw_admtab', 'subs');
/* ---- admin tab bar: grouped, and the owner can rearrange it (saved in this browser) ---- */
const ADM_DEFAULT = [
  { name: 'Community', tabs: ['subs', 'published', 'comments', 'feedback'] },
  { name: 'Site content', tabs: ['updates', 'suggest', 'editors', 'siteedit', 'itemsheet', 'mapdata', 'timers', 'alert'] },
  { name: 'Discord', tabs: ['bot', 'live', 'automod', 'advanced', 'roles'] },
  { name: 'Running the site', tabs: ['status', 'helper', 'security'] }
];
let ADMEDIT = false,
  ADMLAY = null;
// Your Admin tab order (saved in this browser).
function admLayout(keys) {
  let L = LS.get('nw_admlayout', null);
  if (!L || !Array.isArray(L.groups)) L = { groups: JSON.parse(JSON.stringify(ADM_DEFAULT)), hidden: [] };
  L.hidden = Array.isArray(L.hidden) ? L.hidden : [];
  const seen = new Set([...L.groups.flatMap(group => group.tabs), ...L.hidden]);
  for (const key of keys)
    if (!seen.has(key)) {
      // a tab added after the layout was saved goes to its usual group
      const dg = ADM_DEFAULT.find(entry => entry.tabs.includes(key));
      let g = (dg && L.groups.find(group => group.name === dg.name)) || L.groups[L.groups.length - 1];
      if (!g) {
        g = { name: 'Other', tabs: [] };
        L.groups.push(g);
      }
      g.tabs.push(key);
    }
  return L;
}
// Draw the Admin tabs (drag to reorder).
function admTabsHTML(tabs) {
  const lab = Object.fromEntries(tabs.map(([key, text]) => [key, text.replace(/^&#\d+;\s*/, '')]));
  const L = (ADMLAY = admLayout(Object.keys(lab)));
  const chip = (key, extra = '') =>
    `<button class="chip ${ADMTAB === key ? 'on' : ''} ${extra}" data-admtab="${key}"${ADMEDIT ? ' draggable="true" aria-describedby="admhelp"' : ''}>${lab[key]}${ADMEDIT ? `<span class="admx" data-admhide="${key}" role="button" aria-label="Hide ${esc(lab[key].replace(/<[^>]+>/g, ''))}" title="Hide">&times;</span>` : ''}</button>`;
  const groups = L.groups
    .map((group, index) => {
      const innerTabs = group.tabs.filter(tab => lab[tab] && !L.hidden.includes(tab));
      if (!innerTabs.length && !ADMEDIT) return '';
      return `<div class="admgrp">${ADMEDIT ? `<input class="admgname" data-admgname="${index}" value="${esc(group.name)}" aria-label="Group name" maxlength="30">` : `<span class="admglab">${esc(group.name)}</span>`}
      <div class="admchips" data-admdrop="${index}">${innerTabs.map(innerTab => chip(innerTab)).join('')}${ADMEDIT && !innerTabs.length ? '<span class="dimtx tiny">Drag tabs here</span>' : ''}</div>
      ${ADMEDIT ? `<span class="admgbtns"><button class="mini" data-admgmove="${index}:-1" ${index ? '' : 'disabled'} aria-label="Move group up">&uarr;</button><button class="mini" data-admgmove="${index}:1" ${index < L.groups.length - 1 ? '' : 'disabled'} aria-label="Move group down">&darr;</button><button class="mini" data-admgdel="${index}">Remove</button></span>` : ''}</div>`;
    })
    .join('');
  const hid = L.hidden.filter(entry => lab[entry]);
  return `<div class="admbar ${ADMEDIT ? 'editing' : ''}">${groups}
    ${ADMEDIT ? `<div class="admgrp admhid"><span class="admglab">Hidden</span><div class="admchips" data-admdrop="hidden">${hid.map(entry => chip(entry, 'off')).join('') || '<span class="dimtx tiny">Drag a tab here, or click its &times;, to hide it</span>'}</div></div>` : ''}
    <div class="admtools">${
      ADMEDIT
        ? `<span class="dimtx tiny" id="admhelp">Drag tabs to reorder them or move them to another group. With the keyboard: focus a tab, then arrow keys move it.</span><span><button class="mini" id="admaddg">Add group</button> <button class="mini" id="admreset">Reset to default</button> <button class="mini go" id="admdone">Done</button></span>`
        : `${hid.length ? `<span class="dimtx tiny">${hid.length} hidden</span>` : ''}<button class="mini" id="admedit">Arrange tabs</button>`
    }</div></div>`;
}
// Wire up dragging the Admin tabs.
function admTabEvents() {
  const L = ADMLAY;
  if (!L) return;
  const on = (id, f) => {
    const element = document.getElementById(id);
    if (element) element.onclick = f;
  };
  const redraw = focusKey => {
    LS.set('nw_admlayout', L);
    openView('admin', false);
    if (focusKey) {
      const element = document.querySelector(`[data-admtab="${focusKey}"]`);
      if (element) element.focus();
    }
  };
  const rm = key => {
    L.groups.forEach(group => (group.tabs = group.tabs.filter(tab => tab !== key)));
    L.hidden = L.hidden.filter(entry => entry !== key);
  };
  const place = (key, dest, before) => {
    rm(key);
    const arr = dest === 'hidden' ? L.hidden : L.groups[+dest].tabs;
    const index = before ? arr.indexOf(before) : -1;
    index < 0 ? arr.push(key) : arr.splice(index, 0, key);
  };
  on('admedit', () => {
    ADMEDIT = true;
    openView('admin', false);
  });
  on('admdone', () => {
    ADMEDIT = false;
    L.groups = L.groups.filter(group => group.tabs.length || group.name.trim());
    redraw();
  });
  on('admreset', () => {
    LS.del('nw_admlayout');
    ADMLAY = null;
    openView('admin', false);
  });
  on('admaddg', () => {
    L.groups.push({ name: 'New group', tabs: [] });
    redraw();
  });
  document.querySelectorAll('[data-admgname]').forEach(
    element =>
      (element.onchange = () => {
        L.groups[+element.dataset.admgname].name = element.value.trim() || 'Group';
        LS.set('nw_admlayout', L);
      })
  );
  document.querySelectorAll('[data-admgmove]').forEach(
    element =>
      (element.onclick = () => {
        const [index, d] = element.dataset.admgmove.split(':').map(Number);
        const innerIndex = index + d;
        if (innerIndex < 0 || innerIndex >= L.groups.length) return;
        [L.groups[index], L.groups[innerIndex]] = [L.groups[innerIndex], L.groups[index]];
        redraw();
      })
  );
  document.querySelectorAll('[data-admgdel]').forEach(
    element =>
      (element.onclick = () => {
        const index = +element.dataset.admgdel,
          g = L.groups[index];
        L.groups.splice(index, 1);
        if (g.tabs.length) {
          if (!L.groups.length) L.groups.push({ name: 'Tabs', tabs: [] });
          L.groups[Math.max(0, index - 1)].tabs.push(...g.tabs);
        }
        redraw();
      })
  );
  document.querySelectorAll('[data-admhide]').forEach(
    element =>
      (element.onclick = event => {
        event.stopPropagation();
        const key = element.dataset.admhide;
        if (L.hidden.includes(key)) {
          place(key, '0');
        } else {
          rm(key);
          L.hidden.push(key);
        }
        redraw();
      })
  );
  if (!ADMEDIT) return;
  let drag = null;
  document.querySelectorAll('.admbar [draggable="true"]').forEach(element => {
    element.ondragstart = event => {
      drag = element.dataset.admtab;
      element.classList.add('dragging');
      event.dataTransfer.effectAllowed = 'move';
      try {
        event.dataTransfer.setData('text/plain', drag);
      } catch (error) {}
    };
    element.ondragend = () => {
      element.classList.remove('dragging');
      document.querySelectorAll('.admchips.over').forEach(innerElement => innerElement.classList.remove('over'));
    };
    element.onkeydown = event => {
      const key = element.dataset.admtab;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      let position = L.groups.findIndex(group => group.tabs.includes(key));
      if (position < 0) {
        if (event.key === 'ArrowUp') {
          place(key, String(L.groups.length - 1));
          redraw(key);
        }
        return;
      } // from Hidden, Up brings it back
      const arr = L.groups[position].tabs,
        position2 = arr.indexOf(key);
      if (event.key === 'ArrowLeft' && position2 > 0) {
        arr.splice(position2, 1);
        arr.splice(position2 - 1, 0, key);
      } else if (event.key === 'ArrowRight' && position2 < arr.length - 1) {
        arr.splice(position2, 1);
        arr.splice(position2 + 1, 0, key);
      } else if (event.key === 'ArrowUp' && position > 0) place(key, String(position - 1));
      else if (event.key === 'ArrowDown') {
        if (position < L.groups.length - 1) place(key, String(position + 1));
        else {
          rm(key);
          L.hidden.push(key);
        }
      } else return;
      redraw(key);
    };
  });
  document.querySelectorAll('.admbar [data-admdrop]').forEach(element => {
    element.ondragover = event => {
      if (!drag) return;
      event.preventDefault();
      element.classList.add('over');
    };
    element.ondragleave = event => {
      if (!element.contains(event.relatedTarget)) element.classList.remove('over');
    };
    element.ondrop = event => {
      event.preventDefault();
      if (!drag) return;
      const innerElement = event.target.closest('[data-admtab]');
      let before = null;
      if (innerElement && innerElement.dataset.admtab !== drag) {
        const rect = innerElement.getBoundingClientRect();
        before =
          event.clientX < rect.left + rect.width / 2
            ? innerElement.dataset.admtab
            : (innerElement.nextElementSibling && innerElement.nextElementSibling.dataset.admtab) || null;
      }
      place(drag, element.dataset.admdrop, before);
      const key = drag;
      drag = null;
      redraw(key);
    };
  });
}
// Draw the Admin page.
function viewReview() {
  const token = ghToken(),
    u = CFG.worker ? dUser() : null,
    helper = viaHelper();
  const tokenBox = `<div class="slot wide losave"><input id="ghtok" type="password" placeholder="Paste your GitHub token here" value=""><button class="mini go" id="ghtoksave">Save token</button>${token ? '<button class="mini" id="ghtokdel">Forget token</button>' : ''}</div>`;
  // only the owner (or someone with the GitHub token saved) ever sees this page; everyone else is sent home
  if (!helper && !token) {
    if (CFG.worker && u && OWNER === null) return '<p class="dimtx">Loading&hellip;</p>';
    setTimeout(() => {
      if (current?.kind === 'view' && current.v === 'admin')
        openNote(typeof SITE !== 'undefined' && NAMES[SITE.start] ? SITE.start : 'New World Home', false);
    }, 0);
    return '';
  }
  const rows =
    SUBS === null
      ? '<p class="dimtx">Loading submissions&hellip;</p>'
      : SUBERR
        ? `<p class="bad">Couldn't read submissions: ${esc(SUBERR)}</p>`
        : SUBS.length
          ? SUBS.map(
              (
                submission,
                index
              ) => `<div class="locard"><div><b>${esc(submission.title)}</b><div class="dimtx">from ${esc(submission.by || submission.user)}${submission.mode ? ' &middot; ' + esc(submission.mode) : ''} &middot; ${new Date(submission.at).toLocaleDateString()} &middot; <a href="${esc(submission.url)}" target="_blank" rel="noopener">issue #${submission.num}</a></div>${submission.code ? '' : '<div class="bad">No loadout link found in this submission</div>'}</div>
      <div class="lobtns">${submission.code ? `<button class="mini" data-subprev="${index}">Preview</button><button class="mini go" data-subpub="${index}">Publish</button>` : ''}<button class="mini" data-subrej="${index}">Reject</button></div></div>`
            ).join('')
          : '<p class="dimtx">No submissions waiting.</p>';
  const com = communityLos().filter(entry => entry.src === 'site');
  const tabs = [
    [
      'subs',
      '&#128229; Submissions' + (SUBS && SUBS.length ? ` <span class="admn">${SUBS.length}</span>` : '')
    ],
    ['published', '&#127760; Community (' + com.length + ')'],
    ['bot', '&#129302; Discord bot'],
    ['automod', '&#128737; AutoMod'],
    ['advanced', '&#129513; Advanced rules'],
    ['live', '&#128994; Live bot'],
    ['roles', '&#127917; Role menus'],
    [
      'status',
      '&#128225; Service status' +
        (STAT && STAT.some(entry => entry.incidents.length) ? ' <span class="admn">!</span>' : '')
    ],
    ['helper', '&#9881; Helper & links']
  ];
  if (helper && typeof fbAdminHTML === 'function')
    tabs.splice(1, 0, [
      'feedback',
      '&#128172; Ideas and problems' + (fbNewCount() ? ` <span class="admn">${fbNewCount()}</span>` : '')
    ]);
  if (helper && typeof edAdminHTML === 'function')
    tabs.splice(
      2,
      0,
      [
        'updates',
        '&#128221; Waiting updates' + (edWaiting() ? ` <span class="admn">${edWaiting()}</span>` : '')
      ],
      ['editors', '&#128101; Editors'],
      ['suggest', '&#9998; Suggest a change']
    );
  if (helper && typeof talkModHTML === 'function') tabs.push(['comments', '&#128488; Comments']);
  if (helper && typeof siteEditHTML === 'function') tabs.push(['siteedit', '&#128396; Site editor']);
  if (helper && typeof itemSheetHTML === 'function') tabs.push(['itemsheet', '&#128450; Game data']);
  if (helper && typeof mapDataHTML === 'function') tabs.push(['mapdata', '&#128506; Map data']);
  if (helper && typeof timersHTML === 'function') tabs.push(['timers', '&#9201; Timers']);
  if (helper && typeof alertAdminHTML === 'function') tabs.push(['alert', '&#128226; Alert banner']);
  if (helper && typeof secHTML === 'function')
    tabs.push([
      'security',
      '&#128274; Security' +
        (SECD && SECD.health && SECD.health.some(entry => entry.state === 'missing' || entry.state === 'warn')
          ? ' <span class="admn">!</span>'
          : '')
    ]);
  if (!tabs.some(tab => tab[0] === ADMTAB)) ADMTAB = 'subs';
  const head = `<h1>Admin</h1>
  <p class="lede">Only you can see this page. ${helper ? `Signed in as <b>${esc(OWNER.name || u.name)}</b> with Discord.` : 'Using a GitHub token in this browser.'}</p>
  ${admTabsHTML(tabs)}`;
  let body = '';
  if (ADMTAB === 'subs')
    body = `<p class="dimtx">Loadouts people have submitted. <b>Preview</b> opens one in the builder, <b>Publish</b> puts it in Community loadouts for everyone, <b>Reject</b> closes it with a polite note.</p>
  <div class="presetbar"><button class="mini" id="subrefresh">&#8635; Refresh</button>${helper ? (OWNER.discord ? `<label class="dimtx"><input type="checkbox" id="dpost" ${LS.get('nw_dpost', true) ? 'checked' : ''}> Also post to Discord when I publish</label>` : `<span class="dimtx tiny">Add DISCORD_WEBHOOK_URL or the bot settings to the helper to post published loadouts to Discord.</span>`) : ''}</div>
  ${rows}
  <h2>Add one from a link</h2>
  <div class="slots lobar"><div class="slot lcard"><div class="sh">Publish a share link</div>
    <label class="lof"><span>Share link</span><input id="addlink" class="pk" placeholder="Paste a share link someone sent you"></label>
    <div class="two"><label class="lof"><span>Name</span><input id="addname" class="pk" placeholder="Leave blank to use its own name"></label><label class="lof"><span>By</span><input id="addby" class="pk" placeholder="Who made it"></label></div>
    <label class="lof"><span>Made for</span>${loTagSelect('addmode')}</label>
    <div class="lbtns"><button class="mini go" id="addpub">Publish</button></div></div></div>`;
  if (ADMTAB === 'feedback') body = fbAdminHTML();
  if (ADMTAB === 'updates') body = edAdminHTML();
  if (ADMTAB === 'editors') body = edRolesHTML();
  if (ADMTAB === 'suggest') body = viewEditor(true);
  if (ADMTAB === 'published')
    body = `<p class="dimtx">Everything in Community loadouts. Changes go live after GitHub rebuilds the site (a minute or two).</p>
  ${com.length ? com.map((entry, index) => `<div class="locard"><div><b>${esc(entry.name)}</b><div class="dimtx">${esc(entry.by)}${entry.mode ? ' &middot; ' + esc(entry.mode) : ''}${entry.added ? ' &middot; added ' + esc(entry.added) : ''}${entry.img ? ' &middot; has pictures' : ''}</div></div><div class="lobtns"><button class="mini" data-colo2="${esc(entry.code)}">Open</button>${helper && OWNER.discord ? `<button class="mini" data-dpost="${esc(entry.code)}">&#128227; Post to Discord</button>` : ''}<button class="mini" data-comdel="${esc(entry.code)}">Remove</button></div></div>`).join('') : '<p class="dimtx">Nothing published yet.</p>'}`;
  if (ADMTAB === 'bot')
    body =
      helper && OWNER.bot
        ? botCard(OWNER.bot).replace('<h2>Discord bot</h2>', '')
        : `<p class="dimtx">The Discord bot settings need the Discord login (helper Version 5 or newer).</p>`;
  if (ADMTAB === 'status') body = statusView();
  if (ADMTAB === 'security') body = secHTML();
  if (ADMTAB === 'siteedit') body = siteEditHTML();
  if (ADMTAB === 'itemsheet') body = itemSheetHTML('owner');
  if (ADMTAB === 'mapdata') body = mapDataHTML();
  if (ADMTAB === 'timers') body = timersHTML();
  if (ADMTAB === 'alert') body = alertAdminHTML();
  if (ADMTAB === 'comments') body = talkModHTML();
  if (ADMTAB === 'automod') body = automodView();
  if (ADMTAB === 'advanced') body = advView();
  if (ADMTAB === 'live') body = liveView();
  if (ADMTAB === 'roles') body = rmView();
  if (ADMTAB === 'helper')
    body = `<div class="slots lobar">
    <div class="slot lcard"><div class="sh">Helper status</div><pre class="helperst" id="helperst">${CFG.worker ? 'Checking&hellip;' : 'No helper set in site-config.json'}</pre>
      <div class="lbtns"><button class="mini" id="helperchk">&#8635; Check again</button>${CFG.worker ? `<a class="mini" href="${esc(CFG.worker)}" target="_blank" rel="noopener">Open helper page</a>` : ''}</div></div>
    <div class="slot lcard"><div class="sh">Your account</div>
      ${
        helper
          ? `<div class="dlogin">&#9989; <b>${esc(OWNER.name || u.name)}</b> <span class="dimtx">owner, via Discord</span><button class="mini" id="revlogout">Log out</button></div>`
          : CFG.worker
            ? !u
              ? `<div class="dlogin"><a class="dbtn" id="revlogin" href="${esc(CFG.worker)}/login">Log in with Discord</a></div>`
              : `<div class="dlogin">Logged in as <b>${esc(u.name)}</b>, not the owner.<button class="mini" id="revlogout">Log out</button></div>`
            : ''
      }
      <details class="tiny dimtx"><summary>GitHub token (fallback)</summary>${tokenBox}</details></div>
    <div class="slot lcard" style="grid-column:1/-1"><div class="sh">Quick links</div><div class="tw"><table><tbody>
      <tr><td>Public site</td><td><a href="${esc(PUBLIC_SITE)}" target="_blank" rel="noopener">${esc(PUBLIC_SITE)}</a></td></tr>
      <tr><td>GitHub repo</td><td><a href="https://github.com/${GH.owner}/${GH.repo}" target="_blank" rel="noopener">${GH.owner}/${GH.repo}</a></td></tr>
      <tr><td>Submissions on GitHub</td><td><a href="https://github.com/${GH.owner}/${GH.repo}/issues" target="_blank" rel="noopener">Issues</a></td></tr>
      <tr><td>Site build progress</td><td><a href="https://github.com/${GH.owner}/${GH.repo}/actions" target="_blank" rel="noopener">GitHub Actions</a></td></tr>
      <tr><td>Cloudflare (helper settings)</td><td><a href="https://dash.cloudflare.com" target="_blank" rel="noopener">dash.cloudflare.com</a> &rarr; Workers &amp; Pages &rarr; nw-vault-helper</td></tr>
      <tr><td>Discord app (login + bot)</td><td><a href="https://discord.com/developers/applications" target="_blank" rel="noopener">Developer Portal</a></td></tr>
    </tbody></table></div></div></div>`;
  return (
    head +
    body +
    `<p class="dimtx tiny" style="margin-top:20px">Published loadouts go live on the site after GitHub rebuilds it (a minute or two).</p>`
  );
}
// Reload the submissions list.
async function refreshSubs() {
  SUBS = null;
  SUBERR = '';
  try {
    SUBS = await listSubmissions();
  } catch (error) {
    SUBS = [];
    SUBERR = error.message;
  }
  if (current?.kind === 'view' && current.v === 'admin') openView('admin', false);
}
// Wire up everything on the Admin page.
function reviewEvents() {
  const on = (id, f) => {
    const innerElement = document.getElementById(id);
    if (innerElement) innerElement.onclick = f;
  };
  on('ghtoksave', () => {
    const value = document.getElementById('ghtok').value.trim();
    if (!value) return;
    LS.set('nw_gh_token', value);
    toast('Token saved in this browser');
    refreshSubs();
    openView('admin', false);
  });
  on('ghtokdel', () => {
    LS.del('nw_gh_token');
    SUBS = null;
    openView('admin', false);
  });
  on('subrefresh', refreshSubs);
  if (ADMTAB === 'feedback' && typeof fbAdminEvents === 'function') fbAdminEvents();
  if (ADMTAB === 'security' && typeof secEvents === 'function') secEvents();
  if (ADMTAB === 'siteedit' && typeof siteEditEvents === 'function') siteEditEvents();
  if (ADMTAB === 'itemsheet' && typeof itemSheetEvents === 'function') itemSheetEvents();
  if (ADMTAB === 'mapdata' && typeof mapDataEvents === 'function') mapDataEvents();
  if (ADMTAB === 'timers' && typeof timersEvents === 'function') timersEvents();
  if (ADMTAB === 'alert' && typeof alertAdminEvents === 'function') alertAdminEvents();
  if (ADMTAB === 'comments' && typeof talkModEvents === 'function') talkModEvents();
  if ((ADMTAB === 'updates' || ADMTAB === 'editors') && typeof edAdminEvents === 'function') edAdminEvents();
  if (ADMTAB === 'suggest' && typeof editorEvents === 'function') editorEvents();
  document.querySelectorAll('[data-admtab]').forEach(
    innerElement =>
      (innerElement.onclick = event => {
        if (event.target.closest('[data-admhide]')) return;
        ADMTAB = innerElement.dataset.admtab;
        LS.set('nw_admtab', ADMTAB);
        openView('admin', false);
      })
  );
  admTabEvents();
  const element = document.getElementById('helperst');
  const chk = async () => {
    if (!element || !CFG.worker) return;
    element.textContent = 'Checking…';
    try {
      const response = await fetch(CFG.worker + '/', { cache: 'no-store' });
      element.textContent = (await response.text()).trim();
    } catch (error) {
      element.textContent = 'Could not reach the helper: ' + error.message;
    }
  };
  if (element) chk();
  on('helperchk', chk);
  on('revlogout', () => {
    LS.del('nw_discord');
    location.reload();
  });
  const element2 = document.getElementById('revlogin');
  if (element2) element2.addEventListener('click', () => LS.set('nw_after_login', 'admin'));
  const busy = async (innerElement, f, ok) => {
    innerElement.disabled = true;
    try {
      await f();
      toast(ok);
    } catch (error) {
      toast((viaHelper() ? '' : 'GitHub said: ') + error.message);
    }
    await refreshSubs();
  };
  document.querySelectorAll('[data-subprev]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        const submission = SUBS[+innerElement.dataset.subprev];
        openSharedLo(submission.code);
      })
  );
  const wantPost = () => viaHelper() && OWNER.discord && LS.get('nw_dpost', true);
  const postAfter = async e => {
    if (!wantPost()) return;
    try {
      toast('Posting to Discord…');
      await announceToDiscord(e);
      toast('Posted “' + e.name + '” to Discord');
    } catch (err) {
      toast('Published, but the Discord post failed: ' + err.message);
    }
  };
  on('botsetup', async () => {
    const innerElement = document.getElementById('botstat'),
      button = document.getElementById('botsetup');
    button.disabled = true;
    innerElement.textContent = 'Registering…';
    try {
      const reply = await ownerApi('botsetup');
      innerElement.textContent = `Done: ${reply.count} commands registered. They show up in Discord within a minute.`;
    } catch (error) {
      innerElement.textContent = 'Failed: ' + error.message;
    }
    button.disabled = false;
  });
  if (
    (ADMTAB === 'bot' || ADMTAB === 'automod') &&
    viaHelper() &&
    OWNER.bot &&
    OWNER.bot.token &&
    BOTCH === null &&
    !BOTCHERR
  )
    loadBotChannels();
  if (
    ADMTAB === 'automod' &&
    BOTCH &&
    BOTCH.guilds.length &&
    (AM === null || (AM.guild !== AMG && AM.guild !== '_'))
  )
    loadAutomod();
  const amg = document.getElementById('amguild');
  if (amg)
    amg.onchange = () => {
      AMG = amg.value;
      LS.set('nw_amguild', AMG);
      AM = null;
      GI = null;
      ADVRES = null;
      openView('admin', false);
    };
  if (
    (ADMTAB === 'advanced' || ADMTAB === 'roles') &&
    viaHelper() &&
    OWNER.bot &&
    OWNER.bot.token &&
    BOTCH === null &&
    !BOTCHERR
  )
    loadBotChannels();
  if (
    (ADMTAB === 'advanced' || ADMTAB === 'roles') &&
    BOTCH &&
    BOTCH.guilds.length &&
    (GI === null || GI.guild !== (AMG || BOTCH.guilds[0].id)) &&
    !GIERR
  ) {
    if (!AMG) AMG = BOTCH.guilds[0].id;
    loadGuildInfo();
  }
  if (ADMTAB === 'live') {
    if (viaHelper() && OWNER.bot && OWNER.bot.token && BOTCH === null && !BOTCHERR) loadBotChannels();
    if (BOTCH && BOTCH.guilds.length && (GI === null || GI.guild !== (AMG || BOTCH.guilds[0].id)) && !GIERR) {
      if (!AMG) AMG = BOTCH.guilds[0].id;
      loadGuildInfo();
    }
    if (LIVECFG === null && !LIVEERR) loadLive();
    if (LIVEST === null && !LIVESTERR && gwURL()) loadLiveStatus();
    on('livechk', () => {
      LIVEST = null;
      LIVESTERR = '';
      loadLiveStatus();
    });
    on('liverestart', () => {
      LIVEST = null;
      openView('admin', false);
      loadLiveStatus('/restart');
    });
    on('livesave', async () => {
      const value = id => document.getElementById(id),
        checkbox = id => !!value(id).checked,
        sel = id => [...value(id).selectedOptions].map(selectedOption => selectedOption.value);
      const live = {
        presence: { type: value('lv_pt').value, text: value('lv_ptext').value },
        spam: {
          on: checkbox('lv_spam'),
          msgs: +value('lv_spamn').value,
          secs: +value('lv_spams').value,
          timeout: +value('lv_spamto').value
        },
        dupes: {
          on: checkbox('lv_dup'),
          count: +value('lv_dupn').value,
          secs: +value('lv_dups').value,
          timeout: +value('lv_dupto').value
        },
        violations: {
          on: checkbox('lv_vio'),
          count: +value('lv_vion').value,
          mins: +value('lv_viom').value,
          action: value('lv_vioa').value,
          timeout: +value('lv_vioto').value
        },
        newacc: { on: checkbox('lv_new'), days: +value('lv_newd').value, action: value('lv_newa').value },
        welcome: { on: checkbox('lv_wel'), channel: value('lv_welc').value, text: value('lv_welt').value },
        autoroles: sel('lv_ar'),
        logs: { joins: checkbox('lv_lj'), leaves: checkbox('lv_ll'), edits: checkbox('lv_le'), deletes: checkbox('lv_ld') },
        ignoreRoles: sel('lv_ig')
      };
      const st = value('livest'),
        button = value('livesave');
      button.disabled = true;
      st.textContent = 'Saving…';
      try {
        LIVECFG = (await ownerApi('liveset', { live })).live;
        if (gwURL()) setTimeout(() => fetch(gwURL() + '/reload').catch(() => {}), 4000);
        st.textContent = 'Saved ✓ The live bot picks it up in a few seconds.';
        button.disabled = false;
        toast('Live bot settings saved');
      } catch (error) {
        st.textContent = 'Failed: ' + error.message;
        button.disabled = false;
      }
    });
  }
  if (ADMTAB === 'advanced' && GI) {
    const pattern = () => {
      advCollect();
      openView('admin', false);
    };
    document.querySelectorAll('[data-advre]').forEach(innerElement => (innerElement.onchange = pattern));
    on('advnewrs', () => {
      advCollect();
      GI.advanced.rulesets.push({
        id: rid6(),
        name: 'New ruleset',
        enabled: true,
        ignoreRoles: [],
        onlyIn: [],
        alertChannel: '',
        rules: [
          {
            id: rid6(),
            name: 'New rule',
            enabled: true,
            type: 'words',
            list: [],
            regex: [],
            allow: [],
            alert: true,
            timeout: 0,
            message: ''
          }
        ]
      });
      openView('admin', false);
    });
    document.querySelectorAll('[data-advadd]').forEach(
      innerElement =>
        (innerElement.onclick = () => {
          advCollect();
          GI.advanced.rulesets[+innerElement.dataset.advadd].rules.push({
            id: rid6(),
            name: 'New rule',
            enabled: true,
            type: 'words',
            list: [],
            regex: [],
            allow: [],
            alert: true,
            timeout: 0,
            message: ''
          });
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-advdel]').forEach(
      innerElement =>
        (innerElement.onclick = () => {
          advCollect();
          const [index, key] = innerElement.dataset.advdel.split(':');
          GI.advanced.rulesets[+index].rules.splice(+key, 1);
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-advrsdel]').forEach(
      innerElement =>
        (innerElement.onclick = () => {
          if (innerElement.dataset.sure !== '1') {
            innerElement.dataset.sure = '1';
            innerElement.textContent = 'Click again to delete';
            return;
          }
          advCollect();
          GI.advanced.rulesets.splice(+innerElement.dataset.advrsdel, 1);
          openView('admin', false);
        })
    );
    on('advsave', async () => {
      advCollect();
      const innerElement = document.getElementById('advst'),
        button = document.getElementById('advsave');
      button.disabled = true;
      innerElement.textContent = 'Applying to Discord…';
      try {
        const reply = await ownerApi('advset', { guild: AMG, advanced: GI.advanced });
        GI.advanced = reply.advanced;
        ADVRES = reply.results;
        toast('Advanced rules saved');
        openView('admin', false);
      } catch (error) {
        innerElement.textContent = 'Failed: ' + error.message;
        button.disabled = false;
      }
    });
  }
  if (ADMTAB === 'roles' && GI) {
    const pattern = () => {
      rmCollect();
      openView('admin', false);
    };
    document.querySelectorAll('[data-rmre]').forEach(
      innerElement =>
        (innerElement.onchange = () => {
          rmCollect();
          const [index, key] = innerElement.dataset.rm.split(':');
          const r = GI.rolemenus[+index].roles[+key];
          const ro = GI.roles.find(role => role.id === r.id);
          if (ro && !r.label) r.label = ro.name;
          openView('admin', false);
        })
    );
    on('rmnew', () => {
      rmCollect();
      GI.rolemenus.push({
        id: rid6(),
        channel: '',
        message: '',
        title: 'Pick your roles',
        text: '',
        mode: 'menu',
        roles: [{ id: '', label: '', desc: '', emoji: '' }]
      });
      openView('admin', false);
    });
    document.querySelectorAll('[data-rmradd]').forEach(
      innerElement =>
        (innerElement.onclick = () => {
          rmCollect();
          GI.rolemenus[+innerElement.dataset.rmradd].roles.push({ id: '', label: '', desc: '', emoji: '' });
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-rmrdel]').forEach(
      innerElement =>
        (innerElement.onclick = () => {
          rmCollect();
          const [index, key] = innerElement.dataset.rmrdel.split(':');
          GI.rolemenus[+index].roles.splice(+key, 1);
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-rmpost]').forEach(
      innerElement =>
        (innerElement.onclick = async () => {
          rmCollect();
          const index = +innerElement.dataset.rmpost,
            element5 = document.getElementById('rmst' + index);
          innerElement.disabled = true;
          element5.textContent = 'Posting…';
          const m = GI.rolemenus[index];
          m.roles = m.roles.filter(role => role.id);
          try {
            const reply = await ownerApi('rmpost', { guild: AMG, menu: m });
            GI.rolemenus = reply.rolemenus;
            RMMSG = 'Posted ✓';
            toast('Role menu posted');
            openView('admin', false);
          } catch (error) {
            element5.textContent = 'Failed: ' + error.message;
            innerElement.disabled = false;
          }
        })
    );
    document.querySelectorAll('[data-rmdel]').forEach(
      innerElement =>
        (innerElement.onclick = async () => {
          if (innerElement.dataset.sure !== '1') {
            innerElement.dataset.sure = '1';
            innerElement.textContent = 'Click again to delete';
            return;
          }
          rmCollect();
          const m = GI.rolemenus[+innerElement.dataset.rmdel];
          if (m.message) {
            try {
              const reply = await ownerApi('rmdelete', { guild: AMG, menu: m });
              GI.rolemenus = reply.rolemenus;
            } catch (error) {
              toast('Failed: ' + error.message);
              return;
            }
          } else GI.rolemenus.splice(+innerElement.dataset.rmdel, 1);
          RMMSG = 'Menu deleted';
          openView('admin', false);
        })
    );
  }
  on('amsave', async () => {
    const value = id => document.getElementById(id),
      checkbox = id => !!(value(id) && value(id).checked),
      lines = id =>
        (value(id) ? value(id).value : '')
          .split('\n')
          .map(line => line.trim())
          .filter(Boolean),
      sel = id => (value(id) ? [...value(id).selectedOptions].map(selectedOption => selectedOption.value) : []);
    const cfg = {
      spam: { on: checkbox('am_spam') },
      mentions: {
        on: checkbox('am_men'),
        limit: +value('am_menlim').value,
        raid: checkbox('am_raid'),
        timeout: +value('am_mento').value
      },
      presets: {
        on: checkbox('am_pre'),
        slurs: checkbox('am_pre_sl'),
        sexual: checkbox('am_pre_sx'),
        profanity: checkbox('am_pre_pr'),
        allow: lines('am_preallow')
      },
      words: {
        on: checkbox('am_words'),
        list: lines('am_wordslist'),
        regex: lines('am_wordsre'),
        timeout: +value('am_wordsto').value
      },
      invites: { on: checkbox('am_inv'), allow: lines('am_invallow'), timeout: +value('am_invto').value },
      links: { on: checkbox('am_links'), allow: lines('am_linkallow'), timeout: +value('am_linkto').value },
      sites: { on: checkbox('am_sites'), list: lines('am_siteslist'), timeout: +value('am_sitesto').value },
      exemptRoles: sel('am_xr'),
      exemptChannels: sel('am_xc'),
      alert: checkbox('am_alert')
    };
    const warn = {
      timeoutAt: +value('w_to').value,
      timeoutMins: +value('w_tom').value,
      kickAt: +value('w_kick').value,
      banAt: +value('w_ban').value,
      expireDays: +value('w_exp').value
    };
    const st = value('amst'),
      button = value('amsave');
    button.disabled = true;
    st.textContent = 'Applying to Discord…';
    try {
      const reply = await ownerApi('automodset', { guild: AMG, cfg, warn });
      AM = { ...AM, cfg, warn, results: reply.results };
      toast('AutoMod saved');
      openView('admin', false);
    } catch (error) {
      st.textContent = 'Failed: ' + error.message;
      button.disabled = false;
    }
  });
  on('statnow', async () => {
    const innerElement = document.getElementById('statnowst');
    innerElement.textContent = 'checking…';
    try {
      const reply = await ownerApi('statuscheck');
      innerElement.textContent = reply.skipped
        ? 'Save a status channel first'
        : `done, ${reply.posted} new update${reply.posted === 1 ? '' : 's'} posted`;
    } catch (error) {
      innerElement.textContent = 'failed: ' + error.message;
    }
  });
  if (ADMTAB === 'status' && viaHelper() && STAT === null && !STATERR) loadStatus();
  on('statref', loadStatus);
  const element3 = document.getElementById('statall');
  if (element3)
    element3.onchange = () => {
      STATALL = element3.checked;
      LS.set('nw_statall', STATALL);
      loadStatus();
    };
  on('botchre', () => {
    BOTCH = null;
    BOTCHERR = '';
    openView('admin', false);
  });
  on('botchsave', async () => {
    const innerElement = document.getElementById('botchst');
    innerElement.textContent = 'Saving…';
    try {
      const reply = await ownerApi('setbotconfig', {
        channel: document.getElementById('botch').value,
        log: document.getElementById('botlog').value,
        status: document.getElementById('botstatus').value,
        statusAll: !!document.getElementById('botstatall').value,
        announce: document.getElementById('botannc') ? document.getElementById('botannc').value : undefined
      });
      OWNER.bot.channel = reply.channel;
      OWNER.bot.log = reply.log;
      OWNER.bot.status = reply.status;
      OWNER.bot.statusAll = reply.statusAll;
      OWNER.bot.announce = reply.announce;
      if (typeof ANNC !== 'undefined') ANNC = null; // the home page asks again
      OWNER.discord = OWNER.discord || !!reply.channel;
      innerElement.textContent = 'Saved ✓';
    } catch (error) {
      innerElement.textContent = 'Failed: ' + error.message;
    }
  });
  const element4 = document.getElementById('dpost');
  if (element4) element4.onchange = () => LS.set('nw_dpost', element4.checked);
  document.querySelectorAll('[data-subpub]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        const submission = SUBS[+innerElement.dataset.subpub];
        const e = { name: submission.title, by: submission.by || submission.user, mode: submission.mode, code: submission.code, did: submission.did };
        busy(
          innerElement,
          async () => {
            await publishToCommunity(e, submission.num);
            await postAfter(e);
          },
          'Published “' + submission.title + '”'
        );
      })
  );
  document.querySelectorAll('[data-dpost]').forEach(
    innerElement =>
      (innerElement.onclick = async () => {
        const x = communityLos().find(entry => entry.code === innerElement.dataset.dpost);
        if (!x) return;
        innerElement.disabled = true;
        innerElement.textContent = 'Posting…';
        try {
          await announceToDiscord(x);
          toast('Posted “' + x.name + '” to Discord');
          innerElement.textContent = 'Posted ✓';
        } catch (err) {
          toast('Discord post failed: ' + err.message);
          innerElement.disabled = false;
          innerElement.textContent = '📣 Post to Discord';
        }
      })
  );
  document.querySelectorAll('[data-subrej]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        if (innerElement.dataset.sure !== '1') {
          innerElement.dataset.sure = '1';
          innerElement.textContent = 'Click again to reject';
          return;
        }
        const submission = SUBS[+innerElement.dataset.subrej];
        busy(innerElement, () => rejectSubmission(submission.num), 'Rejected');
      })
  );
  document.querySelectorAll('[data-comdel]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        if (innerElement.dataset.sure !== '1') {
          innerElement.dataset.sure = '1';
          innerElement.textContent = 'Click again to remove';
          return;
        }
        const c = innerElement.dataset.comdel;
        busy(innerElement, () => removeFromCommunity(c), 'Removed');
      })
  );
  document
    .querySelectorAll('[data-colo2]')
    .forEach(innerElement => (innerElement.onclick = () => openSharedLo(innerElement.dataset.colo2)));
  on('addpub', async () => {
    const match = document.getElementById('addlink').value.match(/#lo=([A-Za-z0-9_-]+)/);
    if (!match) {
      toast("That isn't a loadout share link");
      return;
    }
    let name = document.getElementById('addname').value.trim();
    try {
      if (!name) name = (await decodeLo(match[1])).n;
    } catch (error) {}
    let mode = document.getElementById('addmode').value;
    try {
      if (!mode) mode = (await decodeLo(match[1])).m || '';
    } catch (error) {}
    if (!mode) {
      toast('Pick what it is for (open world, M3, OPR...)');
      return;
    }
    const e = {
      name: name || 'Shared loadout',
      by: document.getElementById('addby').value.trim(),
      mode,
      code: match[1]
    };
    busy(
      document.getElementById('addpub'),
      async () => {
        await publishToCommunity(e);
        await postAfter(e);
      },
      'Published'
    );
  });
  if (CFG.worker && dUser() && OWNER === null) checkOwner();
  else if ((viaHelper() || ghToken()) && SUBS === null) refreshSubs();
}
// The "My loadouts" menu.
function myLoMenu() {
  if (typeof loSync === 'function') loSync();
  const com = communityLos();
  return (
    `<a class="mi hi" data-view="myloadouts">&#128190; Manage loadouts</a>` +
    (MYLO.length
      ? `<div class="mh">${LOSTATE === 'synced' ? 'Saved to your account' : 'Saved on this device'}</div>` +
        MYLO.slice(0, 15)
          .map(entry => `<a class="mi" data-lo="${esc(entry.id)}">${esc(entry.name)}</a>`)
          .join('')
      : `<div class="mn">Nothing saved yet. Build one in Loadout, then Save.</div>`) +
    (com.length
      ? `<div class="mh">Community</div>` +
        com
          .slice(0, 15)
          .map(
            (entry, index) =>
              `<a class="mi" data-colo="${index}">${esc(entry.name)}${entry.mode ? ` <i class="dimtx">${esc(entry.mode)}</i>` : ''}</a>`
          )
          .join('')
      : '')
  );
}
/* ---- "Post to my Discord": a webhook of your own, tied to your Discord login (kept by the helper, never shown again) ---- */
let MYHOOK; // undefined = not checked yet, 'loading', null = none, or {name, channel, guild, at}
// Send a request to the worker's /myhook endpoint (your own Discord webhook, stored encrypted).
async function hookApi(op, data = {}) {
  const response = await fetch(CFG.worker + '/myhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), op, ...data })
  });
  const d = await response.json().catch(() => ({}));
  if (!response.ok) {
    const e = new Error(d.error || 'The helper said ' + response.status);
    e.gone = !!d.gone;
    throw e;
  }
  return d;
}
// Check whether you've set up your own webhook.
function loadMyHook() {
  if (!CFG.worker || !dUser() || MYHOOK !== undefined) return;
  MYHOOK = 'loading';
  hookApi('get')
    .then(result => {
      MYHOOK = result.hook || null;
    })
    .catch(() => {
      MYHOOK = null;
    })
    .finally(() => {
      if (current && current.kind === 'view' && current.v === 'myloadouts') openView('myloadouts', false);
    });
}
// Post a loadout to your own Discord through your webhook.
async function postToMyDiscord({ code, name, mode }) {
  const rec = await decodeLo(code);
  rec.name = name || rec.n;
  rec.mode = mode || rec.m || '';
  const images = await loPictures(rec);
  return hookApi('post', {
    entry: {
      name: rec.name,
      mode: rec.mode,
      code,
      weapons: rec.g.w1 + ' + ' + rec.g.w2,
      rune: [rec.g.runev, rec.g.rune].filter(Boolean).join(' ')
    },
    images
  });
}
// True when your webhook is set up.
const hookOn = () => MYHOOK && MYHOOK !== 'loading';
// The "Post to my Discord" settings box.
function myHookHTML() {
  if (!CFG.worker || !dUser()) return '';
  const head = '<div class="sh">Post to your own Discord</div>';
  if (MYHOOK === undefined || MYHOOK === 'loading')
    return `<div class="slot lcard hookcard">${head}<p class="dimtx small">Checking&hellip;</p></div>`;
  if (MYHOOK)
    return `<div class="slot lcard hookcard">${head}
    <p class="hookon"><span class="hookdot" aria-hidden="true"></span>Connected to <b>${esc(MYHOOK.name)}</b><span class="dimtx"> &middot; since ${new Date(MYHOOK.at).toLocaleDateString()}</span></p>
    <p class="dimtx small">Use <b>&#128227; Post to my Discord</b> on any loadout below. Posts appear in the channel that webhook belongs to. The address is kept private and tied to your login.</p>
    <div class="lbtns"><button class="mini" id="hookdel">Disconnect</button></div></div>`;
  return `<div class="slot lcard hookcard">${head}
    <p class="dimtx small">Connect a webhook from your own server, then post any loadout there with one click. It's tied to your Discord login, and the site never shows the address again.</p>
    <details class="hookhow"><summary>How do I get a webhook?</summary><ol>
      <li>In Discord, open your server's <b>Server Settings &rarr; Integrations &rarr; Webhooks</b>. You need the <b>Manage Webhooks</b> permission.</li>
      <li>Click <b>New Webhook</b>, pick the channel it should post in, then <b>Copy Webhook URL</b>.</li>
      <li>Paste it below and click <b>Connect</b>.</li></ol>
      <p class="dimtx tiny">Treat the address like a password: anyone who has it can post in that channel.</p></details>
    <label class="lof"><span>Webhook address</span><input id="hookurl" type="password" autocomplete="off" spellcheck="false" placeholder="https://discord.com/api/webhooks/&hellip;"></label>
    <div class="lbtns"><button class="mini go" id="hookset">Connect</button></div></div>`;
}
// Wire up the webhook box.
function hookEvents() {
  const element = document.getElementById('hookset');
  if (element)
    element.onclick = async () => {
      const u = document.getElementById('hookurl').value.trim();
      if (!u) {
        toast('Paste your webhook address first');
        return;
      }
      element.disabled = true;
      element.textContent = 'Checking with Discord…';
      try {
        const d = await hookApi('set', { url: u });
        MYHOOK = d.hook;
        toast('Connected to ' + d.hook.name);
        openView('myloadouts', false);
      } catch (error) {
        toast(error.message);
        element.disabled = false;
        element.textContent = 'Connect';
      }
    };
  const element2 = document.getElementById('hookdel');
  if (element2)
    element2.onclick = async () => {
      if (element2.dataset.sure !== '1') {
        element2.dataset.sure = '1';
        element2.textContent = 'Click again to disconnect';
        return;
      }
      try {
        await hookApi('del');
        MYHOOK = null;
        toast('Disconnected');
        openView('myloadouts', false);
      } catch (error) {
        toast(error.message);
      }
    };
  const run = async (innerElement, item) => {
    innerElement.disabled = true;
    const text = innerElement.textContent;
    innerElement.textContent = 'Posting…';
    try {
      await postToMyDiscord(item);
      innerElement.textContent = 'Posted ✓';
      toast('Posted “' + item.name + '” to ' + MYHOOK.name);
    } catch (error) {
      toast(error.message);
      innerElement.disabled = false;
      innerElement.textContent = text;
      if (error.gone) {
        MYHOOK = null;
        openView('myloadouts', false);
      }
    }
  };
  document.querySelectorAll('[data-lohook]').forEach(
    innerElement =>
      (innerElement.onclick = async () => {
        const x = MYLO.find(entry => entry.id === innerElement.dataset.lohook);
        if (!x) return;
        run(innerElement, { code: await encodeLo(x), name: x.name, mode: x.mode });
      })
  );
  document.querySelectorAll('[data-cohook]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        const x = communityLos()[+innerElement.dataset.cohook];
        if (x) run(innerElement, { code: x.code, name: x.name, mode: x.mode });
      })
  );
}
// Draw the My loadouts page.
function viewMyLo() {
  loadMyHook();
  const com = communityLos();
  const card =
    x => `<div class="locard"><div><b>${esc(x.name)}</b><div class="dimtx">${x.mode ? `<span class="tag">${esc(x.mode)}</span> ` : ''}${esc(x.g.w1)} + ${esc(x.g.w2)} &middot; saved ${new Date(x.saved).toLocaleDateString()}</div></div>
    <div class="lobtns"><button class="mini go" data-lo="${esc(x.id)}">Load</button><button class="mini" data-loshare="${esc(x.id)}">&#128279; Share link</button><button class="mini" data-losub="${esc(x.id)}">&#127760; Submit to Community</button>${hookOn() ? `<button class="mini" data-lohook="${esc(x.id)}">&#128227; Post to my Discord</button>` : ''}<button class="mini" data-lodel="${esc(x.id)}">Delete</button></div>
    <input class="lolink" id="ll_${esc(x.id)}" readonly hidden></div>`;
  return `<h1>Your loadouts</h1>
  <p class="lede">Save what's in the loadout builder, come back to it later, or share it.</p>
  <div class="slots lobar"><div class="slot lcard"><div class="sh">Save what's in the builder</div>
    <label class="lof"><span>Name</span><input id="loname2" class="pk loname" placeholder="e.g. OPR point tank" value=""></label>
    <label class="lof"><span>Made for</span>${loTagSelect('lomode2')}</label>
    <div class="lbtns"><button class="mini go" id="losave2">&#128190; Save current loadout</button></div></div>${myHookHTML()}</div>
  <div class="tw"><table><thead><tr><th>You want to&hellip;</th><th>Do this</th><th>Who sees it</th></tr></thead><tbody>
    <tr><td>Keep it for yourself</td><td><b>Save</b></td><td>Only you. ${LOSTATE === 'synced' ? 'Saved to your Discord account, so it shows on every device you log in on' : CFG.worker ? 'In this browser, or on every device once you log in with Discord' : 'In this browser'}</td></tr>
    <tr><td>Send it to a friend</td><td><b>Share link</b>, then paste it to them</td><td>Whoever has the link</td></tr>
    ${CFG.worker ? `<tr><td>Post it in your own Discord server</td><td><b>Post to my Discord</b> (connect your webhook first)</td><td>Everyone in that channel</td></tr>` : ''}
    <tr><td>Put it on the site for everyone</td><td><b>Submit to Community</b> ${CFG.worker ? '(log in with Discord first)' : '(needs a free GitHub account)'}</td><td>Everyone, once the site owner approves it</td></tr>
  </tbody></table></div>
  ${CFG.worker && !dUser() ? `<div class="callout note mini-co"><span class="ci">&#128273;</span><div><p><b>Log in</b> with Discord (top right) to share your builds with everyone in Community loadouts. Logging in also saves your loadouts to your account, so they show on any device. Saving in this browser works without logging in.</p></div></div>` : ''}
  <h2>${LOSTATE === 'synced' ? 'Saved to your Discord account' : 'Saved on this device'} (${MYLO.length})</h2>${LOSTATE === 'synced' ? '<p class="dimtx small">These follow your Discord login to any device. Changes save automatically.</p>' : LOSTATE === 'error' ? '<p class="bad small">Couldn\'t reach your account just now, so these are only in this browser for the moment.</p>' : ''}
  ${MYLO.length ? MYLO.map(card).join('') : '<p class="dimtx">Nothing saved yet.</p>'}
  <h2>Community loadouts (${com.length})</h2>
  ${com.length ? com.map((entry, index) => `<div class="locard"><div><b>${esc(entry.name)}</b><div class="dimtx">${esc(entry.by)}${entry.mode ? ' &middot; ' + esc(entry.mode) : ''} ${typeof talkBadge === 'function' ? talkBadge('lo:' + h32(entry.code)) : ''}</div></div><div class="lobtns"><button class="mini go" data-colo="${index}">Open</button>${hookOn() ? `<button class="mini" data-cohook="${index}">&#128227; Post to my Discord</button>` : ''}${typeof talkSlot === 'function' && CFG.worker ? `<button class="mini" data-cotalk="${index}">&#128172; Ratings and comments</button>` : ''}</div></div><div class="cotalk" id="cotalk_${index}" hidden></div>`).join('') : '<p class="dimtx">None yet.</p>'}
  ${typeof OWNER !== 'undefined' && OWNER && OWNER.owner ? `<p class="dimtx tiny" style="margin-top:24px"><a class="wl" data-view="admin">&#128736; Admin &rarr;</a></p>` : ''}`;
}
// Wire up the My loadouts page.
function myLoEvents() {
  hookEvents();
  if (typeof talkSummary === 'function') talkSummary();
  document.querySelectorAll('[data-cotalk]').forEach(
    innerButton =>
      (innerButton.onclick = () => {
        const index = +innerButton.dataset.cotalk,
          x = communityLos()[index],
          box = document.getElementById('cotalk_' + index);
        if (!x || !box) return;
        if (!box.hidden) {
          box.hidden = true;
          return;
        }
        box.hidden = false;
        if (!box.innerHTML) box.innerHTML = talkSlot('lo:' + h32(x.code), x.name);
        talkMount(box);
      })
  );
  const button = document.getElementById('losave2');
  if (button)
    button.onclick = () => {
      if (
        saveCurrentLoadout(document.getElementById('loname2').value, document.getElementById('lomode2').value)
      )
        openView('myloadouts', false);
    };
  document.querySelectorAll('[data-lodel]').forEach(
    innerElement =>
      (innerElement.onclick = () => {
        const x = MYLO.find(entry => entry.id === innerElement.dataset.lodel);
        if (!x) return;
        if (innerElement.dataset.sure !== '1') {
          innerElement.dataset.sure = '1';
          innerElement.textContent = 'Click again to delete';
          return;
        }
        MYLO = MYLO.filter(entry => entry.id !== x.id);
        saveMYLO();
        topnav();
        openView('myloadouts', false);
        toast('Deleted “' + x.name + '”');
      })
  );
  document.querySelectorAll('[data-losub]').forEach(
    innerElement =>
      (innerElement.onclick = async () => {
        const x = MYLO.find(entry => entry.id === innerElement.dataset.losub);
        if (!x) return;
        if (!x.mode) {
          toast('Load it and save it again with "Made for…" picked, so people can find it');
          return;
        }
        if (CFG.worker) {
          innerElement.disabled = true;
          await submitViaHelper(x);
          innerElement.disabled = false;
          return;
        }
        window.open(await submitIssueUrl(x), '_blank', 'noopener');
        toast('GitHub opened in a new tab: press "Submit new issue" there');
      })
  );
  const element = document.getElementById('dlogout');
  if (element)
    element.onclick = () => {
      LS.del('nw_discord');
      location.reload();
    };
  const element2 = document.querySelector('.dlogin a.dbtn');
  if (element2 && !element2.id) element2.addEventListener('click', () => LS.set('nw_after_login', 'myloadouts'));
  document.querySelectorAll('[data-loshare]').forEach(
    innerElement =>
      (innerElement.onclick = async () => {
        const x = MYLO.find(entry => entry.id === innerElement.dataset.loshare);
        if (!x) return;
        const link = await shareLink(x);
        const box = document.getElementById('ll_' + x.id);
        box.hidden = false;
        box.value = link;
        box.select();
        toast((await copyText(link)) ? 'Share link copied' : 'Link shown below: press Ctrl+C to copy');
      })
  );
}
document.addEventListener('click', event => {
  const element = event.target.closest('[data-lo]');
  if (element) {
    event.preventDefault();
    document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    const x = MYLO.find(entry => entry.id === element.dataset.lo);
    if (x) {
      applyLo(x.g, x.name);
      openView('gear');
    }
    return;
  }
  const element2 = event.target.closest('[data-colo]');
  if (element2) {
    event.preventDefault();
    document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    const x = communityLos()[+element2.dataset.colo];
    if (x) openSharedLo(x.code);
  }
});

/* ================= build preview: the same pictures as the Discord posts, for any build with a Full loadout ================= */
function presetRec(name) {
  const loadout = parseLoadout(name);
  if (!loadout || !Object.keys(loadout.slots).length) return null;
  const keep = JSON.stringify(G);
  try {
    applyLoadout(name, loadout);
    return { name, mode: '', g: snapG() };
  } finally {
    const data = JSON.parse(keep);
    Object.keys(G).forEach(key => delete G[key]);
    Object.assign(G, data);
  }
}
// Close the build preview popup.
function closePeek() {
  const popup = document.getElementById('peek');
  if (popup) popup.remove();
  document.removeEventListener('keydown', peekKey);
}
// Close the build preview with Escape.
function peekKey(e) {
  if (e.key === 'Escape') closePeek();
}
// Show a quick preview of a build (gear and trees).
async function peekBuild(name, tab) {
  const rec = presetRec(name);
  if (!rec) return toast('This build has no Full loadout table yet');
  closePeek();
  const popup = document.createElement('div');
  popup.id = 'peek';
  popup.className = 'peekbg';
  popup.innerHTML = `<div class="peekbox" role="dialog" aria-modal="true" aria-label="${esc(name)} loadout">
    <div class="peekhead"><b>${esc(name)}</b>
      <span class="peektabs"><button class="chip ${tab !== 'trees' ? 'on' : ''}" data-pt="gear">Gear</button><button class="chip ${tab === 'trees' ? 'on' : ''}" data-pt="trees">Skill trees</button></span>
      <button class="mini go" data-pload="1">Open in loadout builder</button>
      <button class="mini" data-pnote="1">Read the guide</button>
      <button class="peekx" aria-label="Close">&times;</button></div>
    <div class="peekimg"><p class="dimtx">Drawing the loadout&hellip;</p></div></div>`;
  document.body.appendChild(popup);
  document.addEventListener('keydown', peekKey);
  popup.onclick = event => {
    if (event.target === popup || event.target.closest('.peekx')) closePeek();
  };
  popup.querySelectorAll('[data-pt]').forEach(button => (button.onclick = () => peekBuild(name, button.dataset.pt)));
  popup.querySelector('[data-pload]').onclick = () => {
    const loadout = parseLoadout(name);
    applyLoadout(name, loadout);
    saveG();
    closePeek();
    openView('gear');
    toast('Loaded ' + name + ' into the loadout builder');
  };
  popup.querySelector('[data-pnote]').onclick = () => {
    closePeek();
    openNote(name);
  };
  popup.querySelector('.peekx').focus();
  try {
    const canvas = tab === 'trees' ? await treesCard(rec) : await gearCard(rec);
    if (!document.body.contains(popup)) return;
    canvas.className = 'peekcv';
    const box = popup.querySelector('.peekimg');
    box.innerHTML = '';
    box.appendChild(canvas);
  } catch (error) {
    popup.querySelector('.peekimg').innerHTML =
      `<p class="dimtx">Couldn't draw this loadout: ${esc(error.message || String(error))}</p>`;
  }
}

/* ===== pick list: replaces the browser's small datalist pop-up with a readable one (icons, descriptions, charm type) ===== */
let PICK = null;
// Older picker used by a few forms outside the builder.
function pickerize(root) {
  if (!root) return;
  root.querySelectorAll('input[list]').forEach(inp => {
    inp.dataset.dl = inp.getAttribute('list');
    inp.removeAttribute('list');
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('role', 'combobox');
    inp.setAttribute('aria-autocomplete', 'list');
    inp.setAttribute('aria-expanded', 'false');
    inp.setAttribute('aria-controls', 'pickbox');
    inp.addEventListener('focus', () => pickOpen(inp, false));
    inp.addEventListener('click', () => {
      if (!PICK || PICK.inp !== inp) pickOpen(inp, false);
    });
    inp.addEventListener('input', () => pickOpen(inp, true));
    inp.addEventListener('keydown', event => pickKey(event, inp));
    inp.addEventListener('blur', () =>
      setTimeout(() => {
        if (PICK && PICK.inp === inp) pickClose();
      }, 160)
    );
  });
}
// Open that older picker.
function pickOpen(inp, typed) {
  const dlEl = document.getElementById(inp.dataset.dl);
  if (!dlEl) return;
  const all = [...dlEl.options].map(option => ({ v: option.value, d: (option.textContent || '').trim() }));
  const q = (typed ? inp.value : '').trim().toLowerCase();
  const rank = o => {
    const value = o.v.toLowerCase();
    return value.startsWith(q) ? 0 : value.includes(q) ? 1 : 2;
  };
  let l = q
    ? all
        .filter(entry => entry.v.toLowerCase().includes(q) || entry.d.toLowerCase().includes(q))
        .sort((first, second) => rank(first) - rank(second))
    : all;
  const more = l.length > 80;
  l = l.slice(0, 80);
  let box = document.getElementById('pickbox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'pickbox';
    box.setAttribute('role', 'listbox');
    document.body.appendChild(box);
  }
  const isItem = inp.classList.contains('item');
  box.innerHTML =
    (l.length
      ? l
          .map((entry, index) => {
            const charmKind = !isItem && typeof charmType === 'function' ? charmType(entry.v) : '';
            const icon = isItem
              ? itemIcon(itemByName(entry.v), 28)
              : icoFor(entry.v)
                ? `<img class="ico" src="${icoFor(entry.v)}" alt="">`
                : '<span class="ico none"></span>';
            return `<div class="pkopt" role="option" id="pko${index}" data-pk="${index}" aria-selected="false">${icon}<div class="pkt"><b>${esc(entry.v)}</b>${entry.d ? `<small>${esc(entry.d)}</small>` : ''}</div>${charmKind ? `<span class="skt skt-${charmKind}">${SOCKNAME[charmKind]}</span>` : ''}</div>`;
          })
          .join('')
      : '<div class="pkempty">No matches. Keep typing, or clear the box.</div>') +
    (more ? '<div class="pkempty">Showing the first 80: type to narrow it down.</div>' : '');
  const rect = inp.getBoundingClientRect(),
    w = Math.min(Math.max(rect.width, 320), innerWidth - 16);
  box.style.width = w + 'px';
  box.style.left = Math.max(8, Math.min(rect.left, innerWidth - w - 8)) + scrollX + 'px';
  const below = innerHeight - rect.bottom,
    up = below < 260 && rect.top > below;
  box.style.maxHeight = Math.max(180, Math.min(420, (up ? rect.top : below) - 16)) + 'px';
  box.style.top =
    (up
      ? rect.top + scrollY - Math.min(box.scrollHeight, parseInt(box.style.maxHeight)) - 6
      : rect.bottom + scrollY + 6) + 'px';
  box.hidden = false;
  inp.setAttribute('aria-expanded', 'true');
  PICK = { inp, l, i: -1, box };
  box.querySelectorAll('[data-pk]').forEach(element => {
    element.onmousedown = event => {
      event.preventDefault();
      pickChoose(+element.dataset.pk);
    };
  });
}
// Highlight an option in the older picker.
function pickMark(index) {
  if (!PICK) return;
  const els = PICK.box.querySelectorAll('.pkopt');
  if (!els.length) return;
  PICK.i = (index + els.length) % els.length;
  els.forEach((element, innerIndex) => {
    element.classList.toggle('act', innerIndex === PICK.i);
    element.setAttribute('aria-selected', innerIndex === PICK.i);
  });
  els[PICK.i].scrollIntoView({ block: 'nearest' });
  PICK.inp.setAttribute('aria-activedescendant', 'pko' + PICK.i);
}
// Arrow keys / Enter in the older picker.
function pickKey(event, inp) {
  if (!PICK || PICK.inp !== inp) {
    if (event.key === 'ArrowDown') {
      pickOpen(inp, false);
      event.preventDefault();
    }
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    pickMark(PICK.i + 1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    pickMark(PICK.i - 1);
  } else if (event.key === 'Enter' && PICK.i >= 0) {
    event.preventDefault();
    pickChoose(PICK.i);
  } else if (event.key === 'Escape') {
    pickClose();
  }
}
// Use an option in the older picker.
function pickChoose(key) {
  if (!PICK) return;
  const o = PICK.l[key],
    inp = PICK.inp;
  if (!o) return;
  inp.value = o.v;
  pickClose();
  inp.dispatchEvent(new Event('change', { bubbles: true }));
}
// Close the older picker.
function pickClose() {
  const button = document.getElementById('pickbox');
  if (button) button.hidden = true;
  if (PICK && PICK.inp) PICK.inp.setAttribute('aria-expanded', 'false');
  PICK = null;
}
addEventListener('resize', () => pickClose());

/* ================= owner content + customise panel ================= */

/* =====================================================================================================
   custom.js - owner-only site customising: colours and logo (applySite), page edits and addenda,
   drafts that you publish in one go, and where those edits are stored (database mode or GitHub mode).
   Visitors only ever read; writing needs the owner login.
   Last edited: 2026/12/11 16:19 - applySite re-applies the header settings (logo, subtitle) after redrawing the site name. Before that, 2026/12/07 19:11 - a renamed page (overrides/<old> with renamedTo) still opens from its old name (NAMES alias). Before that, 2026/12/07 18:58 - removed pages are listed in REMOVED_PAGES for the builder presets and favourites. Before that, 2026/12/07 18:55 - pages marked removed in custom.json (overrides/<page> with removed: true) are left out of the site (injectCustom). Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let CDB = null,
  CUSER = null,
  IS_OWNER = false,
  CMODE = 'loading'; // 'db' | 'local' | 'loading'
const DEFAULT_SITE = {
  brand: 'Azoth Vault',
  accent: '#cfa557',
  theme: 'dark',
  font: 'm',
  width: 'normal',
  hidden: [],
  order: [],
  start: 'New World Home',
  icons: true
};
let SITE = Object.assign({}, DEFAULT_SITE, LS.get('nw_site', {}));
if (
  SITE.brand === 'New World · S10 Nighthaven' ||
  SITE.brand === 'New World vault' ||
  SITE.brand === 'New World Vault'
)
  SITE.brand = DEFAULT_SITE.brand; // the old default title
let CPAGES = {},
  CADD = {},
  COVR = {};
/* ---- draft mode: the owner's changes wait in drafts/ (only the owner can read them) until "Publish to live" ---- */
let DRAFT_ON = LS.get('nw_draftmode', true),
  DRAFTS = {},
  LIVE = { pages: {}, overrides: {}, addenda: {}, site: null };
// Turn a path into a safe database key.
const dkey = notePath => notePath.replace(/\//g, '__');
let GHMODE = false; // GitHub Pages: page edits are saved to custom.json in the repo through the Discord helper
// True when owner edits go into drafts instead of going live.
const drafting = () => IS_OWNER && CMODE === 'db' && DRAFT_ON && !GHMODE;
// Save a page edit (as a draft when drafting).
async function dbSet(path, data) {
  if (drafting()) await CDB.doc('drafts/' + dkey(path)).set({ path, data, del: false, at: Date.now() });
  else await CDB.doc(path).set(data);
}
// Delete a page edit (as a draft when drafting).
async function dbDel(path) {
  if (drafting()) await CDB.doc('drafts/' + dkey(path)).set({ path, data: null, del: true, at: Date.now() });
  else await CDB.doc(path).delete();
}
// Live edits with your drafts laid on top.
function overlay(coll) {
  const o = Object.assign({}, LIVE[coll]);
  if (IS_OWNER)
    Object.values(DRAFTS).forEach(value => {
      if (value.path.startsWith(coll + '/')) {
        const id = value.path.slice(coll.length + 1);
        if (value.del) delete o[id];
        else o[id] = value.data;
      }
    });
  return o;
}
// Rebuild the page edits after something changed.
function recompute() {
  CPAGES = overlay('pages');
  COVR = overlay('overrides');
  CADD = overlay('addenda');
  let site = LIVE.site;
  const ds = IS_OWNER && DRAFTS[dkey('site/settings')];
  if (ds) site = ds.del ? null : ds.data;
  if (site) {
    SITE = Object.assign({}, DEFAULT_SITE, site);
    applySite();
  }
}
// How many drafts are waiting.
const draftCount = () => {
  const l = Object.values(DRAFTS);
  const value = l.filter(entry => /^vault(meta)?\//.test(entry.path)).length;
  return l.length - value + (value ? 1 : 0);
};
// The bar that says "N drafts: publish / discard".
function renderDraftBar() {
  let button = document.getElementById('draftbar');
  if (GHMODE) {
    if (!IS_OWNER || (!GHPENDING && !GHJUST)) {
      if (button) button.remove();
      return;
    }
    if (!button) {
      button = document.createElement('div');
      button.id = 'draftbar';
      document.body.appendChild(button);
    }
    button.className = 'has';
    button.innerHTML = GHPENDING
      ? `<span>&#9998; Saving your change&hellip;</span>`
      : `<span>&#9989; Saved. Everyone sees it after GitHub rebuilds the site (a minute or two).</span>`;
    return;
  }
  if (!(IS_OWNER && CMODE === 'db')) {
    if (button) button.remove();
    return;
  }
  if (!button) {
    button = document.createElement('div');
    button.id = 'draftbar';
    document.body.appendChild(button);
  }
  const n = draftCount();
  button.className = DRAFT_ON ? (n ? 'has' : '') : 'off';
  button.innerHTML = DRAFT_ON
    ? `<span>&#9998; <b>Draft mode</b> &middot; ${n ? `${n} unpublished change${n > 1 ? 's' : ''} &mdash; only you can see ${n > 1 ? 'them' : 'it'}` : 'your changes stay hidden until you publish'}</span>
       ${n ? `<button class="mini go" id="dpub">Publish to live</button><button class="mini" id="ddis">Discard</button>` : ''}
       <button class="mini" id="doff" title="Changes go live straight away">Turn off</button>`
    : `<span>Draft mode is off: your changes go live straight away.</span><button class="mini" id="don">Turn on</button>`;
  const on = (id, f) => {
    const element = document.getElementById(id);
    if (element) element.onclick = f;
  };
  on('dpub', publishDrafts);
  on('ddis', discardDrafts);
  on('doff', () => {
    if (draftCount()) {
      toast('Publish or discard your drafts first');
      return;
    }
    DRAFT_ON = false;
    LS.set('nw_draftmode', false);
    renderDraftBar();
  });
  on('don', () => {
    DRAFT_ON = true;
    LS.set('nw_draftmode', true);
    renderDraftBar();
  });
}
// Make all drafts live.
async function publishDrafts() {
  const l = Object.entries(DRAFTS);
  if (!l.length) return;
  const rank = path => (/^vaultmeta\//.test(path) ? 2 : /^vault\//.test(path) ? 0 : 1); // vault notes first, the vault's "current" marker last
  l.sort((first, second) => rank(first[1].path) - rank(second[1].path));
  toast(`Publishing ${draftCount()} change(s)…`);
  try {
    for (const r of [0, 1, 2]) {
      const part = l.filter(entry => rank(entry[1].path) === r);
      for (let index = 0; index < part.length; index += 8)
        await Promise.all(
          part
            .slice(index, index + 8)
            .map(([key, d]) => (d.del ? CDB.doc(d.path).delete() : CDB.doc(d.path).set(d.data)))
        );
    }
    for (let index = 0; index < l.length; index += 8)
      await Promise.all(l.slice(index, index + 8).map(([key]) => CDB.doc('drafts/' + key).delete()));
    toast('Published: everyone now sees the new version');
  } catch (error) {
    toast(
      'Publishing stopped part-way: ' + ((error && error.message) || 'error') + '. Press Publish again to finish.'
    );
  }
}
// Throw all drafts away.
async function discardDrafts() {
  const l = Object.keys(DRAFTS);
  if (!l.length) return;
  try {
    for (let index = 0; index < l.length; index += 8)
      await Promise.all(l.slice(index, index + 8).map(entry => CDB.doc('drafts/' + entry).delete()));
  } catch (error) {}
  LS.del('nw_vault');
  LS.del('nw_vault_at');
  location.reload();
}
let editing = false;
const LOCAL = Object.assign({ pages: {}, addenda: {}, overrides: {} }, LS.get('nw_custom', {}));
// Only the signed-in owner can change anything, and only through the page's own storage (db rules: owner writes).
function canWrite() {
  return IS_OWNER && CMODE === 'db';
}

/* ---- settings ---- */
function hex2rgb(text) {
  const m = text.replace('#', '').match(/.{2}/g) || ['d9', 'a8', '4e'];
  return m.map(entry => parseInt(entry, 16));
}
// A lighter version of a colour.
function lighten(h, f) {
  const [r, g, b] = hex2rgb(h);
  const L = value => Math.round(value + (255 - value) * f);
  return '#' + [L(r), L(g), L(b)].map(entry => entry.toString(16).padStart(2, '0')).join('');
}
// Apply the site colours, fonts and logo from the owner settings.
function applySite() {
  const R = document.documentElement.style;
  if (window.NWSEASON) {
    R.removeProperty('--gold');
    R.removeProperty('--gold2');
  } // a seasonal look brings its own colours
  else {
    R.setProperty('--gold', SITE.accent);
    R.setProperty('--gold2', lighten(SITE.accent, 0.35));
  }
  document.body.classList.remove('light', 'midnight');
  if (SITE.theme !== 'dark') document.body.classList.add(SITE.theme);
  document.body.classList.remove('fs-s', 'fs-l');
  if (SITE.font !== 'm') document.body.classList.add('fs-' + SITE.font);
  document.body.classList.remove('w-wide', 'w-full');
  if (SITE.width !== 'normal') document.body.classList.add('w-' + SITE.width);
  document.body.classList.toggle('noicons', !SITE.icons);
  const button = document.querySelector('.brand');
  if (button) {
    const t =
      (SITE.brand === 'New World · S10 Nighthaven' ||
      SITE.brand === 'New World vault' ||
      SITE.brand === 'New World Vault'
        ? ''
        : SITE.brand) || DEFAULT_SITE.brand;
    button.innerHTML =
      esc(t) +
      (t === DEFAULT_SITE.brand ? ' <small>Season 10 Nighthaven</small>' : '') +
      `<span class="sstag" id="sstag">${esc(window.NWSEASON ? NWSEASON.n : '')}</span>`;
  }
  if (typeof applyHeader === 'function') applyHeader(); // put the header logo / subtitle back after redrawing the name
}
// Save the owner site settings.
async function saveSite(next) {
  SITE = Object.assign({}, DEFAULT_SITE, next);
  LS.set('nw_site', SITE);
  applySite();
  if (CMODE === 'db' && IS_OWNER) {
    try {
      await dbSet('site/settings', SITE);
      return 'saved';
    } catch (error) {
      return 'local';
    }
  }
  return 'local';
}

/* ---- virtual notes for my pages ---- */
function h32(text) {
  let h = 5381;
  for (let index = 0; index < text.length; index++) h = ((h << 5) + h + text.charCodeAt(index)) | 0;
  return (h >>> 0).toString(36);
}
// The owner's replacement text for a page, if any.
function overrideFor(name) {
  const o = (CMODE === 'db' ? COVR : LOCAL.overrides)[slug(name)];
  return o && o.body != null ? o : null;
}
// Names of pages taken off the site (filled by injectCustom), so other lists (builder presets, favourites) can leave them out too.
var REMOVED_PAGES = new Set(); // var, not let: safe to check from any file at any time
// Put the owner's page edits into the site's page index.
function injectCustom() {
  REMOVED_PAGES = new Set();
  const renamed = []; // [old name, new name] for pages that were renamed
  Object.keys(META).forEach(key => {
    const note = META[key];
    if (note.custom) return;
    // a page taken off the site (an editor asked, the owner approved): gone from menus, search and the build browser
    const gone = (CMODE === 'db' ? COVR : LOCAL.overrides)[slug(note.name)];
    if (gone && gone.removed) {
      delete META[key];
      if (NAMES[note.name] === key) delete NAMES[note.name];
      REMOVED_PAGES.add(note.name);
      if (gone.renamedTo) renamed.push([note.name, gone.renamedTo]);
      return;
    }
    const o = overrideFor(note.name);
    if (o) {
      note.orig = note.body;
      note.body = o.body;
      note.edited = true;
      note.stale = o.base && o.base !== h32(note.orig);
    }
  });
  const pages = CMODE === 'db' ? CPAGES : LOCAL.pages;
  Object.entries(pages).forEach(([key, value]) => {
    if (!value || !value.title) return;
    let name = value.title.trim();
    if (NAMES[name] && !(META[NAMES[name]] || {}).custom) name += ' (mine)';
    const sec = (value.section || '').trim();
    // pages an editor added (approved by the owner) sit in their real folder; only editor areas are allowed
    // (the helper only saves these for folders inside an editor's area; here they just have to be a real folder of the site)
    const fol = String(value.folder || '').replace(/\/$/, '');
    const inArea =
      fol &&
      !fol.includes('..') &&
      !/^My Pages/i.test(fol) &&
      Object.keys(META).some(innerKey => !META[innerKey].custom && innerKey.startsWith(fol.split('/')[0] + '/'));
    const path = inArea
      ? fol + '/' + name + '.md'
      : 'My Pages/' + (sec ? sec.replace(/[\/]/g, '-') + '/' : '') + name + '.md';
    let body = value.body || '',
      tags = ['custom'];
    const match = body.match(/^---\n([\s\S]*?)\n---\n?/);
    if (match) {
      body = body.slice(match[0].length);
      const innerMatch = match[1].match(/tags:\s*\[(.*?)\]/);
      if (innerMatch)
        tags = tags.concat(
          innerMatch[1]
            .split(',')
            .map(part => part.trim())
            .filter(Boolean)
        );
    }
    META[path] = {
      name,
      folder: path.split('/').slice(0, -1).join('/'),
      tags,
      source: '',
      body: /^#\s/.test(body.trim()) ? body : '# ' + value.title + '\n\n' + body,
      path,
      custom: true,
      cid: key,
      by: value.by || ''
    };
    NAMES[name] = path;
  });
  // a renamed page answers to its old name too, so links and bookmarks to the old name still open it
  renamed.forEach(([from, to]) => {
    if (NAMES[to] && !NAMES[from]) NAMES[from] = NAMES[to];
  });
}
// The owner's extra text added under a page, if any.
function addendumFor(name) {
  const a = (CMODE === 'db' ? CADD : LOCAL.addenda)[slug(name)];
  return a && a.body ? a : null;
}
// Draw that extra text.
function addendumHTML(name) {
  const a = addendumFor(name);
  const edit = canWrite()
    ? `<button class="mini" data-addedit="${esc(name)}">${a ? '&#9998; Edit your notes' : '&#65291; Add your own notes to this page'}</button>`
    : '';
  if (!a) return edit ? `<div class="addbar">${edit}</div>` : '';
  return `<section class="mine"><div class="mh2">&#9998; Your notes ${edit}</div>${md(a.body)}</section>`;
}

/* ---- refresh after data changes ---- */
function customChanged() {
  if (editing) return;
  reindex();
  topnav();
  if (current?.kind === 'note') openNote(NAMES[current.name] ? current.name : 'New World Home', false);
}

/* ---- editors ---- */
const MDHELP = `<details class="mdhelp"><summary>Formatting help</summary>
<code># Heading</code> &middot; <code>## Section</code> &middot; <code>**bold**</code> &middot; <code>*italic*</code> &middot; <code>- list item</code> &middot;
<code>[[Immovable Juggernaut]]</code> links to any page &middot; <code>&gt; [!tip] text</code> makes a tip box (also note, warning, info) &middot;
tables: <code>| Slot | Item |</code> then <code>|---|---|</code> then rows</details>`;
// Owner: edit or create a custom page.
function openPageEditor(id) {
  editing = true;
  if (current) hist.push(current);
  current = { kind: 'edit' };
  const pages = CMODE === 'db' ? CPAGES : LOCAL.pages;
  const pg = id ? pages[id] || {} : { title: '', section: '', body: '' };
  const secs = [
    ...new Set(
      Object.values(pages)
        .map(value => value.section)
        .filter(Boolean)
    )
  ];
  document.getElementById('main').innerHTML = `<h1>${id ? 'Edit page' : 'New page'}</h1>
   <p class="lede">${CMODE === 'db' ? 'Saved to the page itself &mdash; only you can change it, and it shows on every device.' : "Saved in this browser only (the page's storage isn't available here)."}</p>
   <div class="edgrid">
     <div class="edl">
       <label class="in"><span>Title</span><input id="pgtitle" value="${esc(pg.title || '')}" placeholder="e.g. My Ennead M3 run notes"></label>
       <label class="in"><span>Group it under<i>optional &mdash; becomes a heading in the My Pages menu</i></span>
         <input id="pgsec" list="pgsecs" value="${esc(pg.section || '')}" placeholder="e.g. Raids, Gear plans"><datalist id="pgsecs">${secs.map(sec => `<option value="${esc(sec)}">`).join('')}</datalist></label>
       <label class="in"><span>Content</span><textarea id="pgbody" rows="20" placeholder="Write anything. Tables, lists and [[links]] work.">${esc(pg.body || '')}</textarea></label>
       ${MDHELP}
       <div class="saverow"><button class="mini go" id="pgsave">Save</button><button class="mini" id="pgcancel">Cancel</button>
         ${id ? `<button class="mini danger" id="pgdel">Delete page</button>` : ''}<span id="pgstat" class="dimtx"></span></div>
     </div>
     <div class="edr"><div class="dimtx">Preview</div><article id="pgprev"></article></div>
   </div>`;
  const prev = () => {
    document.getElementById('pgprev').innerHTML = md(
      '# ' +
        (document.getElementById('pgtitle').value || 'Untitled') +
        '\n\n' +
        document.getElementById('pgbody').value
    );
  };
  ['pgtitle', 'pgbody'].forEach(index => (document.getElementById(index).oninput = prev));
  prev();
  document.getElementById('pgcancel').onclick = () => {
    editing = false;
    const previousView = hist.pop();
    previousView && previousView.kind === 'note' ? openNote(previousView.name, false) : openNote('New World Home', false);
  };
  document.getElementById('pgsave').onclick = async () => {
    const data = {
      title: document.getElementById('pgtitle').value.trim(),
      section: document.getElementById('pgsec').value.trim(),
      body: document.getElementById('pgbody').value,
      updated: new Date().toISOString()
    };
    if (!data.title) {
      document.getElementById('pgstat').textContent = 'Give it a title first.';
      return;
    }
    const btn = document.getElementById('pgsave');
    btn.disabled = true;
    document.getElementById('pgstat').textContent = 'Saving…';
    let nid = id;
    try {
      if (CMODE === 'db') {
        nid = id || 'p' + Date.now();
        await dbSet('pages/' + nid, data);
        CPAGES[nid] = data;
      } else {
        nid = id || 'p' + Date.now();
        LOCAL.pages[nid] = data;
        LS.set('nw_custom', LOCAL);
      }
    } catch (error) {
      btn.disabled = false;
      document.getElementById('pgstat').textContent = 'Could not save: ' + (error.message || error.code || error);
      return;
    }
    editing = false;
    reindex();
    topnav();
    const itemName = Object.values(META).find(value => value.custom && value.cid === nid);
    toast('Saved “' + data.title + '”');
    openNote(itemName ? itemName.name : 'New World Home', false);
  };
  const del = document.getElementById('pgdel');
  if (del)
    del.onclick = async () => {
      if (del.dataset.sure !== '1') {
        del.dataset.sure = '1';
        del.textContent = 'Click again to delete';
        return;
      }
      try {
        if (CMODE === 'db') {
          await dbDel('pages/' + id);
          delete CPAGES[id];
        } else {
          delete LOCAL.pages[id];
          LS.set('nw_custom', LOCAL);
        }
      } catch (error) {}
      editing = false;
      reindex();
      topnav();
      toast('Page deleted');
      openNote('New World Home', false);
    };
}
// Owner: add text under an existing page.
function openAddendumEditor(name) {
  editing = true;
  if (current) hist.push(current);
  current = { kind: 'edit' };
  const a = addendumFor(name) || { body: '' };
  document.getElementById('main').innerHTML = `<h1>Your notes on &ldquo;${esc(name)}&rdquo;</h1>
   <p class="lede">These appear at the bottom of the page in a gold box. ${CMODE === 'db' ? 'Only you can change them.' : 'Saved in this browser only.'}</p>
   <div class="edgrid"><div class="edl">
     <textarea id="adbody" rows="16" placeholder="e.g. Tried this in M3 on Tuesday — swap Upheaval for Shield Bash on the second boss.">${esc(a.body)}</textarea>
     ${MDHELP}
     <div class="saverow"><button class="mini go" id="adsave">Save</button><button class="mini" id="adcancel">Cancel</button>
       ${a.body ? `<button class="mini danger" id="addel">Remove my notes</button>` : ''}<span id="adstat" class="dimtx"></span></div>
   </div><div class="edr"><div class="dimtx">Preview</div><article id="adprev"></article></div></div>`;
  const prev = () =>
    (document.getElementById('adprev').innerHTML = md(
      document.getElementById('adbody').value || '*Nothing yet*'
    ));
  document.getElementById('adbody').oninput = prev;
  prev();
  const back = () => {
    editing = false;
    hist.pop();
    openNote(name, false);
  };
  document.getElementById('adcancel').onclick = back;
  const write = async body => {
    const key = slug(name);
    if (CMODE === 'db') {
      if (body) {
        await dbSet('addenda/' + key, { note: name, body, updated: new Date().toISOString() });
        CADD[key] = { note: name, body };
      } else {
        await dbDel('addenda/' + key);
        delete CADD[key];
      }
    } else {
      if (body) LOCAL.addenda[key] = { note: name, body };
      else delete LOCAL.addenda[key];
      LS.set('nw_custom', LOCAL);
    }
  };
  document.getElementById('adsave').onclick = async () => {
    const button = document.getElementById('adsave');
    button.disabled = true;
    try {
      await write(document.getElementById('adbody').value.trim());
      toast('Notes saved');
      back();
    } catch (error) {
      button.disabled = false;
      document.getElementById('adstat').textContent = 'Could not save: ' + (error.message || error.code || error);
    }
  };
  const element = document.getElementById('addel');
  if (element)
    element.onclick = async () => {
      try {
        await write('');
      } catch (error) {}
      toast('Notes removed');
      back();
    };
}

// Owner: edit a vault page directly.
function openNoteEditor(name) {
  const notePath = NAMES[name];
  if (!notePath) return;
  const note = META[notePath];
  editing = true;
  if (current) hist.push(current);
  current = { kind: 'edit' };
  const orig = note.orig != null ? note.orig : note.body;
  document.getElementById('main').innerHTML = `<h1>Edit &ldquo;${esc(name)}&rdquo;</h1>
   <p class="lede">Change anything on this page &mdash; numbers, tables, the Best in slot list. ${CMODE === 'db' ? 'Only you can do this, and it shows on every device.' : 'Saved in this browser only.'} Your Obsidian note isn't touched: use <b>Copy</b> to paste the new version into it.</p>
   <div class="edgrid"><div class="edl">
     <textarea id="nebody" rows="26">${esc(note.body)}</textarea>
     ${MDHELP}
     <div class="saverow"><button class="mini go" id="nesave">Save</button><button class="mini" id="necancel">Cancel</button>
       <button class="mini" id="necopy">Copy</button>
       ${note.edited ? `<button class="mini danger" id="nerevert">Revert to the original</button>` : ''}<span id="nestat" class="dimtx"></span></div>
   </div><div class="edr"><div class="dimtx">Preview</div><article id="neprev"></article></div></div>`;
  const prev = () =>
    (document.getElementById('neprev').innerHTML = md(document.getElementById('nebody').value));
  document.getElementById('nebody').oninput = prev;
  prev();
  const back = () => {
    editing = false;
    hist.pop();
    reindex();
    topnav();
    openNote(name, false);
  };
  document.getElementById('necancel').onclick = () => {
    editing = false;
    hist.pop();
    openNote(name, false);
  };
  document.getElementById('necopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById('nebody').value);
      toast('Copied — paste it into the Obsidian note');
    } catch (error) {
      document.getElementById('nebody').select();
      toast('Select-all done: press Ctrl+C to copy');
    }
  };
  const write = async body => {
    const key = slug(name);
    if (CMODE === 'db') {
      if (body != null) {
        const d = { note: name, body, base: h32(orig), updated: new Date().toISOString() };
        await dbSet('overrides/' + key, d);
        COVR[key] = d;
      } else {
        await dbDel('overrides/' + key);
        delete COVR[key];
      }
    } else {
      if (body != null) LOCAL.overrides[key] = { note: name, body, base: h32(orig) };
      else delete LOCAL.overrides[key];
      LS.set('nw_custom', LOCAL);
    }
    note.body = orig;
    delete note.orig;
    note.edited = false;
  };
  document.getElementById('nesave').onclick = async () => {
    const button = document.getElementById('nesave');
    button.disabled = true;
    const body = document.getElementById('nebody').value;
    try {
      if (body === orig) await write(null);
      else await write(body);
      toast('Page saved');
      back();
    } catch (error) {
      button.disabled = false;
      document.getElementById('nestat').textContent = 'Could not save: ' + (error.message || error.code || error);
    }
  };
  const element = document.getElementById('nerevert');
  if (element)
    element.onclick = async () => {
      try {
        await write(null);
      } catch (error) {}
      toast('Back to the original');
      back();
    };
}
// "Edited on the site" note at the top of changed pages.
function editedBanner(name) {
  const note = META[NAMES[name]];
  if (!note || !note.edited) return '';
  return `<div class="edbanner">&#9998; You've edited this page.${note.stale ? ' <b>The original has been updated since</b> &mdash; check whether you still want your version.' : ''}
    <button class="mini" data-showorig="${esc(name)}">Show the original</button></div>`;
}

/* ---- customise panel ---- */
function openPanel() {
  const siteDraft = Object.assign({}, SITE);
  siteDraft.hidden = [...(SITE.hidden || [])];
  let order = navTabs().map(entry => entry.k);
  const sw = ['#d9a84e', '#6fa8dc', '#7fbf7f', '#d9705e', '#b48ce0', '#e08cc0', '#5ec4b6', '#c9c9c9'];
  const element = document.createElement('div');
  element.id = 'panel';
  element.innerHTML = `<div class="pbox"><div class="ph"><b>&#9881; Customise</b><button class="mini" id="pclose">&times;</button></div>
   <p class="dimtx">${CMODE === 'db' ? 'Changes are saved to the page, so they follow you to every device.' : 'Saved in this browser only.'}</p>
   <label class="in"><span>Title in the top bar</span><input id="pbrand" value="${esc(siteDraft.brand)}"></label>
   <div class="in"><span>Accent colour</span><div class="sw">${sw.map(entry => `<button class="swb ${siteDraft.accent === entry ? 'on' : ''}" data-sw="${entry}" style="background:${entry}"></button>`).join('')}
     <input type="color" id="pacc" value="${esc(/^#[0-9a-f]{6}$/i.test(siteDraft.accent || '') ? siteDraft.accent : DEFAULT_SITE.accent)}"></div></div>
   <div class="in"><span>Theme</span><div class="seg">${[
     ['dark', 'Dark'],
     ['midnight', 'Midnight'],
     ['light', 'Light']
   ]
     .map(([value, l]) => `<button class="${siteDraft.theme === value ? 'on' : ''}" data-th="${value}">${l}</button>`)
     .join('')}</div></div>
   <div class="in"><span>Text size</span><div class="seg">${[
     ['s', 'Small'],
     ['m', 'Normal'],
     ['l', 'Large']
   ]
     .map(([value, l]) => `<button class="${siteDraft.font === value ? 'on' : ''}" data-fs="${value}">${l}</button>`)
     .join('')}</div></div>
   <div class="in"><span>Page width</span><div class="seg">${[
     ['normal', 'Normal'],
     ['wide', 'Wide'],
     ['full', 'Full']
   ]
     .map(([value, l]) => `<button class="${siteDraft.width === value ? 'on' : ''}" data-wd="${value}">${l}</button>`)
     .join('')}</div></div>
   <label class="chkl"><input type="checkbox" id="picons" ${siteDraft.icons ? 'checked' : ''}> Show game icons</label>
   <div class="in"><span>Start page</span><select id="pstart">${Object.keys(NAMES)
     .sort()
     .map(key => `<option ${key === siteDraft.start ? 'selected' : ''}>${esc(key)}</option>`)
     .join('')}</select></div>
   <div class="in"><span>Top bar tabs<i>tick to show &middot; arrows or drag to reorder</i></span><div id="taborder"></div></div>
   <div class="saverow"><button class="mini go" id="psave">Save</button><button class="mini" id="preset">Reset to defaults</button><span id="pstat" class="dimtx"></span></div></div>`;
  document.body.appendChild(element);
  const live = () => {
    SITE = Object.assign({}, DEFAULT_SITE, siteDraft);
    applySite();
  };
  element.querySelector('#pbrand').oninput = event => {
    siteDraft.brand = event.target.value;
    live();
  };
  element.querySelectorAll('[data-sw]').forEach(
    button =>
      (button.onclick = () => {
        siteDraft.accent = button.dataset.sw;
        element.querySelector('#pacc').value = siteDraft.accent;
        element.querySelectorAll('.swb').forEach(innerElement => innerElement.classList.toggle('on', innerElement === button));
        live();
      })
  );
  element.querySelector('#pacc').oninput = event => {
    siteDraft.accent = event.target.value;
    live();
  };
  const seg = (attr, key) =>
    element.querySelectorAll(`[data-${attr}]`).forEach(
      button =>
        (button.onclick = () => {
          siteDraft[key] = button.dataset[attr];
          element.querySelectorAll(`[data-${attr}]`).forEach(innerElement => innerElement.classList.toggle('on', innerElement === button));
          live();
        })
    );
  seg('th', 'theme');
  seg('fs', 'font');
  seg('wd', 'width');
  element.querySelector('#picons').onchange = event => {
    siteDraft.icons = event.target.checked;
    live();
  };
  element.querySelector('#pstart').onchange = event => {
    siteDraft.start = event.target.value;
  };
  const drawOrder = () => {
    const box = element.querySelector('#taborder');
    box.innerHTML = order
      .map(
        (
          entry,
          index
        ) => `<div class="tord" draggable="true" data-ok="${esc(entry)}"><span class="grip">&#8942;&#8942;</span>
      <label class="chkl"><input type="checkbox" data-tab="${esc(entry)}" ${siteDraft.hidden.includes(entry) ? '' : 'checked'}> ${esc(entry)}</label>
      <button class="mini" data-up="${index}" ${index === 0 ? 'disabled' : ''}>&uarr;</button><button class="mini" data-dn="${index}" ${index === order.length - 1 ? 'disabled' : ''}>&darr;</button></div>`
      )
      .join('');
    const sync = () => {
      siteDraft.order = [...order];
      live();
      topnav();
    };
    box.querySelectorAll('[data-tab]').forEach(
      checkbox =>
        (checkbox.onchange = () => {
          const tabKey = checkbox.dataset.tab;
          siteDraft.hidden = siteDraft.hidden.filter(entry => entry !== tabKey);
          if (!checkbox.checked) siteDraft.hidden.push(tabKey);
          sync();
        })
    );
    box.querySelectorAll('[data-up]').forEach(
      button =>
        (button.onclick = () => {
          const index = +button.dataset.up;
          [order[index - 1], order[index]] = [order[index], order[index - 1]];
          drawOrder();
          sync();
        })
    );
    box.querySelectorAll('[data-dn]').forEach(
      button =>
        (button.onclick = () => {
          const index = +button.dataset.dn;
          [order[index + 1], order[index]] = [order[index], order[index + 1]];
          drawOrder();
          sync();
        })
    );
    let dk = null;
    box.querySelectorAll('.tord').forEach(row => {
      row.ondragstart = () => {
        dk = row.dataset.ok;
        row.classList.add('dragging');
      };
      row.ondragend = () => {
        row.classList.remove('dragging');
        dk = null;
      };
      row.ondragover = event => {
        event.preventDefault();
      };
      row.ondrop = event => {
        event.preventDefault();
        if (!dk || dk === row.dataset.ok) return;
        order = order.filter(entry => entry !== dk);
        order.splice(order.indexOf(row.dataset.ok), 0, dk);
        drawOrder();
        sync();
      };
    });
  };
  drawOrder();
  const close = () => {
    element.remove();
  };
  element.querySelector('#pclose').onclick = () => {
    SITE = Object.assign({}, DEFAULT_SITE, LS.get('nw_site', {}));
    applySite();
    topnav();
    close();
  };
  element.onclick = event => {
    if (event.target === element) element.querySelector('#pclose').click();
  };
  element.querySelector('#preset').onclick = async () => {
    await saveSite(DEFAULT_SITE);
    topnav();
    close();
    toast('Back to the defaults');
  };
  element.querySelector('#psave').onclick = async () => {
    const r = await saveSite(siteDraft);
    topnav();
    close();
    toast(r === 'saved' ? "Saved — it'll look like this on every device" : 'Saved in this browser');
  };
}

/* ---- GitHub Pages store: same shape as the claude.ai db, kept in custom.json ---- */
let GHPENDING = 0,
  GHJUST = null;
// GitHub mode: store edits as files in the repo.
function ghStore(docs, writable) {
  const subs = [];
  const snapDoc = notePath => ({ exists: docs[notePath] != null, id: notePath.split('/').pop(), data: () => docs[notePath] });
  const snapCol = c => ({
    docs: Object.keys(docs)
      .filter(key => key.startsWith(c + '/') && !key.slice(c.length + 1).includes('/'))
      .map(key => ({ id: key.slice(c.length + 1), data: () => docs[key] }))
  });
  const fire = () =>
    subs.forEach(sub => {
      try {
        sub.cb(sub.doc ? snapDoc(sub.key) : snapCol(sub.key));
      } catch (error) {}
    });
  let queue = [],
    waiters = [],
    timer = null;
  const flush = async () => {
    timer = null;
    const ops = queue,
      w = waiters;
    queue = [];
    waiters = [];
    try {
      await ownerApi('setdocs', { ops });
      w.forEach(entry => entry.res());
    } catch (error) {
      w.forEach(entry => entry.rej(error));
      toast('Not saved: ' + error.message);
    }
    GHPENDING = Math.max(0, GHPENDING - 1);
    clearTimeout(GHJUST);
    GHJUST = setTimeout(() => {
      GHJUST = null;
      renderDraftBar();
    }, 6000);
    renderDraftBar();
  };
  const write = (path, data) => {
    if (!writable) return Promise.reject(new Error('Only the site owner can save changes'));
    if (!/^(site|pages|overrides|addenda)\//.test(path))
      return Promise.reject(new Error("That can't be saved on this site"));
    data = data == null ? null : JSON.parse(JSON.stringify(data));
    if (data == null) delete docs[path];
    else docs[path] = data;
    queue = queue.filter(entry => entry.path !== path);
    queue.push({ path, data });
    fire();
    if (!timer) {
      GHPENDING++;
      renderDraftBar();
    }
    return new Promise((res, rej) => {
      waiters.push({ res, rej });
      clearTimeout(timer);
      timer = setTimeout(flush, 400);
    });
  };
  return {
    doc: path => ({
      set: d => write(path, d),
      delete: () => write(path, null),
      get: async () => snapDoc(path),
      onSnapshot: callback => {
        subs.push({ doc: true, key: path, cb: callback });
        callback(snapDoc(path));
        return () => {};
      }
    }),
    collection: c => ({
      get: async () => snapCol(c),
      onSnapshot: callback => {
        subs.push({ doc: false, key: c, cb: callback });
        callback(snapCol(c));
        return () => {};
      }
    })
  };
}
// Start GitHub mode.
async function initGitHubStore() {
  GHMODE = true;
  DRAFT_ON = false;
  let docs = null,
    own = false;
  if (dUser()) {
    await checkOwner();
    if (OWNER && OWNER.owner) {
      try {
        docs = (await ownerApi('getcustom')).docs || {};
        own = true;
      } catch (error) {
        toast("Couldn't load your saved edits: " + error.message);
      }
    }
  }
  if (!docs) {
    try {
      const response = await fetch('custom.json', { cache: 'no-cache' });
      docs = response.ok ? (await response.json()).docs || {} : {};
    } catch (error) {
      docs = {};
    }
  }
  CDB = ghStore(docs, own);
  IS_OWNER = own;
  renderAcct();
}

/* ---- start-up ---- */
/* ---------- vault kept in the page's own storage ---------- */
async function saveVaultToDb(obj, at) {
  try {
    const old = await CDB.collection('vault').get();
    const keep = new Set(),
      jobs = [];
    const liveBody = {};
    old.docs.forEach(doc => {
      const value = doc.data();
      liveBody[doc.id] = value && value.body;
    });
    for (const [path, body] of Object.entries(obj)) {
      const id = h32(path) + '_' + path.length;
      keep.add(id);
      if (drafting() && liveBody[id] === body && !DRAFTS[dkey('vault/' + id)]) continue; // unchanged note: no draft needed
      jobs.push(() => dbSet('vault/' + id, { path, body }));
    }
    old.docs.forEach(doc => {
      if (!keep.has(doc.id)) jobs.push(() => dbDel('vault/' + doc.id));
    });
    for (let index = 0; index < jobs.length; index += 8) await Promise.all(jobs.slice(index, index + 8).map(job => job()));
    if (jobs.length || !drafting())
      await dbSet('vaultmeta/current', { at: String(at), count: keep.size, saved: new Date().toISOString() });
    LS.set('nw_vault_at', String(at));
    return true;
  } catch (error) {
    return (error && error.message) || 'error';
  }
}
// Owner: remove the uploaded vault copy from the database.
async function clearVaultDb() {
  if (!(CMODE === 'db' && IS_OWNER)) return;
  try {
    await dbDel('vaultmeta/current');
    const q = await CDB.collection('vault').get();
    for (const doc of q.docs) await dbDel('vault/' + doc.id);
  } catch (error) {}
}
// Load the vault copy from the database, if there is one.
async function loadVaultFromDb() {
  try {
    const m = await CDB.doc('vaultmeta/current').get();
    let meta = m.exists ? m.data() : null;
    const dm = IS_OWNER && DRAFTS[dkey('vaultmeta/current')];
    if (dm) meta = dm.del ? null : dm.data; // the owner sees their draft vault
    if (!meta) return;
    const q = await CDB.collection('vault').get();
    const docs = {};
    q.docs.forEach(doc => {
      docs[doc.id] = doc.data();
    });
    if (IS_OWNER)
      Object.values(DRAFTS).forEach(value => {
        if (value.path.startsWith('vault/')) {
          const id = value.path.slice(6);
          if (value.del) delete docs[id];
          else docs[id] = value.data;
        }
      });
    const obj = {};
    Object.values(docs).forEach(value => {
      if (value && value.path) obj[value.path] = value.body || '';
    });
    if (!Object.keys(obj).length) return;
    if (IS_OWNER) {
      LS.set('nw_vault', obj);
      LS.set('nw_vault_at', meta.at);
    }
    if (SRC === 'saved' && SRC_AT === meta.at) return;
    applyData(obj, 'saved', meta.at, true);
    renderDataMenu();
  } catch (error) {}
}

// Start-up: apply site settings and load page edits.
async function initCustom() {
  applySite();
  try {
    CUSER = await claude.use('user');
  } catch (error) {
    CUSER = null;
  }
  try {
    CDB = await claude.use('db');
  } catch (error) {
    CDB = null;
  }
  IS_OWNER = CUSER ? ((await CUSER.isOwner()) ?? false) : false;
  if (!CDB && typeof CFG !== 'undefined' && CFG.worker) await initGitHubStore();
  // A visitor never keeps a private copy of the vault: everyone sees the owner's version.
  if (!IS_OWNER) {
    LS.del('nw_vault');
    LS.del('nw_vault_at');
    LS.del('nw_custom');
    LS.del('nw_site');
    if (SRC !== 'snapshot') {
      try {
        const snap = await (await fetch('vault.json')).json();
        applyData(snap, 'snapshot', BUILD_AT, true);
      } catch (error) {}
    }
  }
  if (!CDB) {
    CMODE = 'local';
    customChanged();
    return;
  } // no storage here: read-only for everyone
  CMODE = 'db';
  let first = true;
  const timer = setTimeout(() => {
    toast("Your saved pages and settings can't be reached yet");
  }, 10000);
  if (IS_OWNER) {
    let innerTimer = null,
      firstD = true;
    await new Promise(res => {
      CDB.collection('drafts').onSnapshot(
        q => {
          DRAFTS = {};
          q.docs.forEach(doc => (DRAFTS[doc.id] = doc.data()));
          recompute();
          renderDraftBar();
          clearTimeout(innerTimer);
          innerTimer = setTimeout(() => customChanged(), 300);
          if (firstD) {
            firstD = false;
            res();
          }
        },
        () => {
          firstD = false;
          res();
        }
      );
      setTimeout(res, 4000);
    });
  }
  CDB.doc('site/settings').onSnapshot(
    snapshot2 => {
      clearTimeout(timer);
      LIVE.site = snapshot2.exists ? snapshot2.data() : null;
      recompute();
      if (snapshot2.exists || (IS_OWNER && DRAFTS[dkey('site/settings')])) {
        LS.set('nw_site', SITE);
        if (!editing) topnav();
        if (
          first &&
          current?.kind === 'note' &&
          current.name === 'New World Home' &&
          !location.hash.replace('#', '') &&
          SITE.start &&
          NAMES[SITE.start] &&
          SITE.start !== 'New World Home'
        )
          openNote(SITE.start, false);
      }
      first = false;
    },
    () => {}
  );
  loadVaultFromDb();
  CDB.collection('pages').onSnapshot(
    q => {
      LIVE.pages = {};
      q.docs.forEach(doc => (LIVE.pages[doc.id] = doc.data()));
      recompute();
      customChanged();
    },
    () => {
      toast('Saved pages could not be loaded');
    }
  );
  CDB.collection('overrides').onSnapshot(
    q => {
      LIVE.overrides = {};
      q.docs.forEach(doc => (LIVE.overrides[doc.id] = doc.data()));
      recompute();
      customChanged();
    },
    () => {}
  );
  CDB.collection('addenda').onSnapshot(
    q => {
      LIVE.addenda = {};
      q.docs.forEach(doc => (LIVE.addenda[doc.id] = doc.data()));
      recompute();
      if (current?.kind === 'note' && !editing) openNote(current.name, false);
    },
    () => {}
  );
  customChanged();
  renderDraftBar();
}

/* ================= Crafting: every recipe from the game data ================= */

/* =====================================================================================================
   craft.js - the Crafting page: recipe search, the ingredient tree (crTree) and the "raw materials"
   shopping list (crRaw). Data: crafting.json (CR), loaded on first use.
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let CR = null,
  CRERR = '',
  CRLOAD = null,
  CRSHEETS = [];
let CQ = {
  q: '',
  ts: '',
  cat: '',
  all: false,
  page: 0,
  sel: LS.get('nw_craft_sel', ''),
  qty: 1,
  open: {},
  raw: LS.get('nw_craft_raw', 'raw')
};
const REFINE_TS = ['Smelting', 'Weaving', 'Leatherworking', 'Woodworking', 'Stonecutting'];
const EVENT_RX =
  /WinterConvergence|SummerMedleyfaire|NightveilHallow|SpringtideBloom|CraftingQuest|Rabbit|Turkey|Lunar|Anniversary/i;
// Load crafting.json the first time it's needed.
async function loadCrafting() {
  if (CR || CRLOAD) return CRLOAD;
  CRLOAD = (async () => {
    try {
      const data = await (await fetch('crafting.json')).json();
      for (let key = 0; key < data.sheets; key++) CRSHEETS.push('craft_' + key + '.webp?v=' + (data.ver || data.tile));
      data.byOut = {};
      data.byId = {};
      data.usedIn = {};
      data.recipes.forEach((recipe, index) => {
        recipe.ix = index;
        data.byId[recipe.id] = recipe;
        (data.byOut[recipe.o] = data.byOut[recipe.o] || []).push(recipe);
        recipe.ev =
          !recipe.ts ||
          EVENT_RX.test(recipe.cat + ' ' + recipe.grp + ' ' + recipe.id) ||
          /Seasons|SeasonalServers/.test(recipe.src) ||
          recipe.cat === 'Furniture' ||
          /Dye|Pattern|Faction/.test(recipe.cat);
        recipe.lc = recipe.n.toLowerCase();
        recipe.i.forEach(([id]) => {
          if (id[0] !== '$' && !id.startsWith('c:')) (data.usedIn[id] = data.usedIn[id] || []).push(index);
        });
      });
      const tsn = {};
      data.recipes.forEach(recipe => {
        if (recipe.ts) tsn[recipe.ts] = (tsn[recipe.ts] || 0) + 1;
      });
      data.tradeskills = Object.keys(tsn)
        .filter(key => tsn[key] >= 10)
        .sort();
      CR = data;
    } catch (error) {
      CRERR = String(error.message || error);
    }
    if (current?.kind === 'view' && (current.v === 'craft' || current.v === 'tslevel'))
      openView(current.v, false);
  })();
  return CRLOAD;
}
// Look up an item in the crafting data: [name, rarity, picture].
const crItem = id => CR.items[id] || [id, '', -1];
// Readable name for a crafting item or currency.
function crName(id) {
  if (id[0] === '$') return id.slice(1);
  if (id.startsWith('c:')) {
    const c = CR.cats[id.slice(2)];
    if (!c) return id.slice(2);
    const ex = c[1]
      .slice(0, 2)
      .map(entry => crItem(entry)[0])
      .join(', ');
    return 'Any ' + c[0] + (ex ? ' (e.g. ' + ex + ')' : '');
  }
  return crItem(id)[0];
}
// Picture for a crafting item or currency.
function crIcon(id, size = 32) {
  if (id[0] === '$') return `<span class="iic crcur" style="width:${size}px;height:${size}px">&#9883;</span>`;
  if (id.startsWith('c:')) {
    const m = (CR.cats[id.slice(2)] || [])[1] || [];
    const f = m.find(entry => crItem(entry)[2] >= 0);
    if (f) id = f;
    else return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
  }
  const item = crItem(id),
    x = item[2];
  if (x >= 0 && CRSHEETS.length) {
    const T = CR.tile,
      C = CR.cols,
      sheet = Math.floor(x / CR.per),
      innerIndex = x % CR.per,
      sc = size / T;
    return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(${CRSHEETS[sheet]});background-size:${C * T * sc}px auto;background-position:-${(innerIndex % C) * T * sc}px -${Math.floor(innerIndex / C) * T * sc}px" title="${esc(item[0])}"></span>`;
  }
  const big = typeof itemByName === 'function' ? itemByName(item[0]) : null;
  return big
    ? itemIcon(big, size)
    : `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
}
// refining reagents (flux, tannin, sandpaper, solvent, weave) are bought or gathered, not broken down
const crNoBreak = (id, r) =>
  /^(Flux|Tannin|Sandpaper|Solvent|Weave|Wireweave)T/i.test(id) ||
  (r && r.i.some(([x]) => /Converter/i.test(x)));
// the recipe used to make an ingredient (prefer a normal, non-random one)
function crRecipeFor(id) {
  const l = CR.byOut[id];
  if (!l) return null;
  return l.find(entry => !entry.proc && !entry.ev) || l.find(entry => !entry.proc) || l[0];
}
// Build the ingredient tree for a recipe (up to 6 levels deep).
function crTree(id, need, depth, path, key) {
  let r = depth < 6 && id[0] !== '$' && !id.startsWith('c:') && !path.includes(id) ? crRecipeFor(id) : null;
  if (r && crNoBreak(id, r)) r = null;
  const crafts = r ? Math.ceil(need / (r.q || 1)) : 0,
    open = CQ.open[key];
  const cat = id.startsWith('c:') ? CR.cats[id.slice(2)] : null;
  let h = `<div class="crrow" style="padding-left:${depth * 22}px">${r || cat ? `<button class="crtog" data-crtog="${esc(key)}">${open ? '&#9662;' : '&#9656;'}</button>` : '<span class="crtog sp"></span>'}
    ${crIcon(id, 28)}<span class="crq">${need.toLocaleString()}&times;</span><span class="crn">${esc(crName(id))}</span>
    ${r ? `<span class="dimtx tiny">${esc(r.ts || '')}${r.lv ? ' ' + r.lv : ''}${r.st ? ' &middot; ' + esc(r.st) : ''}${crafts && r.q > 1 ? ` &middot; ${crafts} craft${crafts > 1 ? 's' : ''} (makes ${r.q})` : ''}</span><button class="mini tiny" data-crsel="${esc(r.id)}">Open</button>` : ''}</div>`;
  if (open && r)
    h += r.i
      .map(([iid, q], index) => crTree(iid, q * crafts, depth + 1, path.concat(id), key + '/' + index))
      .join('');
  if (open && cat)
    h += `<div class="crrow crany" style="padding-left:${(depth + 1) * 22 + 26}px"><span class="dimtx tiny">Any one of: ${cat[1]
      .slice(0, 24)
      .map(entry => esc(crItem(entry)[0]))
      .join(', ')}${cat[1].length > 24 ? '…' : ''}</span></div>`;
  return h;
}
// everything you need to gather, refining things down to raw materials
function crRaw(id, need, depth, path, acc) {
  const r = depth < 6 && id[0] !== '$' && !id.startsWith('c:') && !path.includes(id) ? crRecipeFor(id) : null;
  if (r && CQ.raw === 'raw' && REFINE_TS.includes(r.ts) && !crNoBreak(id, r)) {
    const crafts = Math.ceil(need / (r.q || 1));
    r.i.forEach(([iid, q]) => crRaw(iid, q * crafts, depth + 1, path.concat(id), acc));
    return;
  }
  acc[id] = (acc[id] || 0) + need;
}
// Draw the Crafting page.
function viewCraft() {
  if (!CR) {
    loadCrafting();
    return `<h1>Crafting</h1>${CRERR ? `<p class="bad">Couldn't load the recipes: ${esc(CRERR)}</p>` : '<p class="dimtx">Loading every recipe from the game data&hellip;</p>'}`;
  }
  const q = CQ.q.trim().toLowerCase();
  const list = CR.recipes
    .filter(
      recipe =>
        (CQ.all || !recipe.ev) &&
        (!CQ.ts || recipe.ts === CQ.ts) &&
        (!CQ.cat || recipe.cat === CQ.cat) &&
        (!q || recipe.lc.includes(q) || crItem(recipe.o)[0].toLowerCase().includes(q))
    )
    .sort(
      (first, second) => (q ? second.lc.startsWith(q) - first.lc.startsWith(q) : 0) || second.gs - first.gs || first.n.localeCompare(second.n)
    );
  const per = 30,
    pages = Math.max(1, Math.ceil(list.length / per));
  if (CQ.page >= pages) CQ.page = 0;
  const shown = list.slice(CQ.page * per, CQ.page * per + per);
  const cats = [
    ...new Set(
      CR.recipes
        .filter(recipe => (CQ.all || !recipe.ev) && (!CQ.ts || recipe.ts === CQ.ts))
        .map(recipe => recipe.cat)
        .filter(Boolean)
    )
  ].sort();
  const sel = CQ.sel && CR.byId[CQ.sel];
  return `<h1>Crafting</h1>
  <p class="lede">${CR.recipes.length.toLocaleString()} recipes straight from the game's own data. Pick one to see what it needs, where to make it and the full list of materials to gather.${CR.where ? ` <span class="credit">Where to gather each material comes from <a href="https://nw-buddy.de" target="_blank" rel="noopener">NW Buddy</a>'s game data.</span>` : ''}</p>
  <div class="crwrap"><div class="crleft">
   <div class="filters" data-h="Find a recipe"><input id="crq" class="isearch" placeholder="Search, e.g. prismatic ingot, artisan, infused health" value="${esc(CQ.q)}" autocomplete="off">
    <div class="frow"><span class="fl">Skill</span>${['', ...CR.tradeskills].map(entry => `<button class="chip ${CQ.ts === entry ? 'on' : ''}" data-crts="${esc(entry)}">${esc(entry) || 'All'}</button>`).join('')}</div>
    <div class="frow"><span class="fl">Category</span><select id="crcat"><option value="">Any</option>${cats.map(cat => `<option ${CQ.cat === cat ? 'selected' : ''}>${esc(cat)}</option>`).join('')}</select>
     <label class="amon"><input type="checkbox" id="crall" ${CQ.all ? 'checked' : ''}> Include event, faction, cosmetic and quest recipes</label></div></div>
   <div class="pager"><button class="mini" data-crpg="-1" ${CQ.page ? '' : 'disabled'}>&larr; Prev</button><span>Page <b>${CQ.page + 1}</b> of ${pages} &middot; ${list.length.toLocaleString()} recipes</span><button class="mini" data-crpg="1" ${CQ.page >= pages - 1 ? 'disabled' : ''}>Next &rarr;</button></div>
   <div class="crlist">${shown.map(entry => `<div class="crli ${sel && sel.id === entry.id ? 'on' : ''}" data-crsel="${esc(entry.id)}">${crIcon(entry.o, 36)}<div><b>${esc(entry.n)}</b><div class="dimtx tiny">${esc(entry.ts || '—')}${entry.lv ? ' ' + entry.lv : ''}${entry.gs ? ' &middot; GS ' + entry.gs : ''}${entry.cat ? ' &middot; ' + esc(entry.cat) : ''}</div></div></div>`).join('') || '<p class="empty">No recipes match.</p>'}</div>
  </div>
  <div class="crright">${sel ? craftDetail(sel) : '<div class="slot lcard"><p class="dimtx">Pick a recipe on the left.</p></div>'}</div></div>`;
}
// Draw one recipe: ingredients, tree and raw materials for the chosen amount.
function craftDetail(r) {
  const n = Math.max(1, Math.min(9999, CQ.qty | 0)),
    raw = {};
  r.i.forEach(([id, q]) => crRaw(id, q * n, 0, [r.o], raw));
  const rawList = Object.entries(raw).sort((first, second) => second[1] - first[1]);
  const used = (CR.usedIn[r.o] || [])
    .map(index => CR.recipes[index])
    .filter(entry => CQ.all || !entry.ev)
    .slice(0, 12);
  const others = (CR.byOut[r.o] || []).filter(entry => entry.id !== r.id);
  return `<div class="slot lcard crdet">
    <div class="crhead">${crIcon(r.o, 56)}<div><h2 style="margin:0">${esc(r.n)}</h2>
      <div class="dimtx">${r.q > 1 ? 'Makes ' + r.q + ' &middot; ' : ''}${r.tier ? 'Tier ' + esc(r.tier) + ' &middot; ' : ''}${r.gs ? 'Gear score ' + r.gs + (r.proc ? ' (base, rolls higher with better materials)' : '') : ''}</div></div></div>
    <div class="tw"><table><tbody>
      <tr><td>Tradeskill</td><td><b>${esc(r.ts || '—')}</b>${r.lv ? ' level ' + r.lv : ''}</td></tr>
      <tr><td>Made at</td><td>${esc(r.st || '—')}</td></tr>
      ${r.cat ? `<tr><td>Category</td><td>${esc(r.cat)}${r.grp ? ' &middot; ' + esc(r.grp) : ''}</td></tr>` : ''}
      ${r.fee ? `<tr><td>Crafting fee</td><td>${r.fee} coin before town tax</td></tr>` : ''}
      <tr><td>Recipe</td><td>${r.known ? 'Known by default' : 'Has to be learned (schematic, quest or event)'}${r.proc ? ' &middot; perks and gear score are rolled' : ''}</td></tr>
    </tbody></table></div>
    <div class="advhd" style="margin-top:6px"><span class="sh">Ingredients</span><label class="lof" style="flex-direction:row;align-items:center;gap:8px"><span>How many to craft</span><input type="number" id="crqty" class="pk" min="1" max="9999" value="${n}" style="width:90px"></label>
      <button class="mini" id="crexp">Expand all</button><button class="mini" id="crcol">Collapse</button></div>
    <div class="crtree">${r.i.map(([id, q], index) => crTree(id, q * n, 0, [r.o], r.id + ':' + index)).join('')}</div>
    <div class="advhd" style="margin-top:10px"><span class="sh">Shopping list</span><select id="crraw" style="max-width:320px"><option value="raw" ${CQ.raw === 'raw' ? 'selected' : ''}>Break refined materials down to what you gather</option><option value="direct" ${CQ.raw === 'direct' ? 'selected' : ''}>Just the ingredients (buy refined materials)</option></select></div>
    <div class="crshop">${rawList.map(([id, q]) => `<div class="crrow">${crIcon(id, 24)}<span class="crq">${q.toLocaleString()}&times;</span><span class="crn">${esc(crName(id))}</span>${(CR.where || {})[id] ? `<div class="crw">&#128205; ${CR.where[id].map(esc).join('<br>&#128205; ')}</div>` : ''}</div>`).join('')}</div>
    <div class="lbtns">${typeof favBtn === 'function' ? favBtn('recipe', r.id) : ''}<button class="mini" id="crcopy">&#128203; Copy shopping list</button><button class="mini" id="crlink">&#128279; Copy link to this recipe</button></div>
    ${
      others.length
        ? `<div class="sh" style="margin-top:10px">Other ways to make it</div>${others
            .slice(0, 6)
            .map(
              other =>
                `<div class="crrow"><button class="mini tiny" data-crsel="${esc(other.id)}">Open</button> ${esc(other.n)} <span class="dimtx tiny">${esc(other.ts)} ${other.lv || ''} &middot; ${esc(other.cat)}</span></div>`
            )
            .join('')}`
        : ''
    }
    ${used.length ? `<div class="sh" style="margin-top:10px">Used to make</div>${used.map(entry => `<div class="crrow">${crIcon(entry.o, 22)}<a class="wl" data-crsel="${esc(entry.id)}">${esc(entry.n)}</a> <span class="dimtx tiny">${esc(entry.ts)} ${entry.lv || ''}</span></div>`).join('')}` : ''}
  </div>`;
}
// Wire up the Crafting page.
function craftEvents() {
  if (!CR) return;
  const pattern = () => openView('craft', false);
  const element = document.getElementById('crq');
  if (element) {
    let t;
    element.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        CQ.q = element.value;
        CQ.page = 0;
        const pos = element.selectionStart;
        pattern();
        const innerElement = document.getElementById('crq');
        innerElement.focus();
        innerElement.setSelectionRange(pos, pos);
      }, 250);
    };
  }
  document.querySelectorAll('[data-crts]').forEach(
    button =>
      (button.onclick = () => {
        CQ.ts = button.dataset.crts;
        CQ.cat = '';
        CQ.page = 0;
        pattern();
      })
  );
  const checkbox = document.getElementById('crcat');
  if (checkbox)
    checkbox.onchange = () => {
      CQ.cat = checkbox.value;
      CQ.page = 0;
      pattern();
    };
  const link = document.getElementById('crall');
  if (link)
    link.onchange = () => {
      CQ.all = link.checked;
      CQ.page = 0;
      pattern();
    };
  document.querySelectorAll('[data-crpg]').forEach(
    button =>
      (button.onclick = () => {
        CQ.page += +button.dataset.crpg;
        pattern();
      })
  );
  document.querySelectorAll('[data-crsel]').forEach(
    button =>
      (button.onclick = event => {
        event.preventDefault();
        CQ.sel = button.dataset.crsel;
        CQ.open = {};
        LS.set('nw_craft_sel', CQ.sel);
        try {
          history.replaceState(null, '', '#craft=' + encodeURIComponent(CQ.sel));
        } catch (error) {}
        pattern();
        try {
          history.replaceState(null, '', '#craft=' + encodeURIComponent(CQ.sel));
        } catch (error) {}
        const innerElement = document.querySelector('.crright');
        if (innerElement && window.innerWidth < 900) innerElement.scrollIntoView({ behavior: 'smooth' });
      })
  );
  document.querySelectorAll('[data-crtog]').forEach(
    button =>
      (button.onclick = () => {
        const key = button.dataset.crtog;
        CQ.open[key] = !CQ.open[key];
        pattern();
      })
  );
  const element2 = document.getElementById('crraw');
  if (element2)
    element2.onchange = () => {
      CQ.raw = element2.value;
      LS.set('nw_craft_raw', CQ.raw);
      pattern();
    };
  const qty = document.getElementById('crqty');
  if (qty)
    qty.onchange = () => {
      CQ.qty = Math.max(1, Math.min(9999, +qty.value || 1));
      pattern();
    };
  const r = CQ.sel && CR.byId[CQ.sel];
  const walk = (id, depth, path, key, set) => {
    let rr =
      depth < 6 && id[0] !== '$' && !path.includes(id)
        ? id.startsWith('c:')
          ? null
          : crRecipeFor(id)
        : null;
    if (rr && crNoBreak(id, rr)) rr = null;
    if (rr || id.startsWith('c:')) set[key] = true;
    if (rr) rr.i.forEach(([iid], index) => walk(iid, depth + 1, path.concat(id), key + '/' + index, set));
  };
  const element3 = document.getElementById('crexp');
  if (element3 && r)
    element3.onclick = () => {
      const s = {};
      r.i.forEach(([id], index) => walk(id, 0, [r.o], r.id + ':' + index, s));
      CQ.open = s;
      pattern();
    };
  const element4 = document.getElementById('crcol');
  if (element4)
    element4.onclick = () => {
      CQ.open = {};
      pattern();
    };
  const element5 = document.getElementById('crcopy');
  if (element5 && r)
    element5.onclick = async () => {
      const raw = {};
      r.i.forEach(([id, q]) => crRaw(id, q * Math.max(1, CQ.qty | 0), 0, [r.o], raw));
      const txt =
        `${r.n} x${Math.max(1, CQ.qty | 0)}\n` +
        Object.entries(raw)
          .sort((first, second) => second[1] - first[1])
          .map(([id, q]) => `- ${q} x ${crName(id)}`)
          .join('\n');
      try {
        await navigator.clipboard.writeText(txt);
        toast('Shopping list copied');
      } catch (error) {
        toast('Copy failed');
      }
    };
  const element6 = document.getElementById('crlink');
  if (element6 && r)
    element6.onclick = async () => {
      const u =
        (typeof shareBase === 'function' ? shareBase() : location.href.split('#')[0]) +
        '#craft=' +
        encodeURIComponent(r.id);
      try {
        await navigator.clipboard.writeText(u);
        toast('Link copied');
      } catch (error) {
        toast(u);
      }
    };
}
// open the crafting tab on the recipe for an item name (Items tab, Loadout builder)
async function craftItemByName(name) {
  name = String(name || '').trim();
  if (!name) return;
  if (!CR) {
    toast('Loading recipes…');
    await loadCrafting();
  }
  if (!CR) {
    toast("Couldn't load the recipes");
    return;
  }
  const lowerCase = name.toLowerCase();
  const r =
    CR.recipes.find(recipe => recipe.lc === lowerCase && !recipe.ev) ||
    CR.recipes.find(recipe => recipe.lc === lowerCase) ||
    CR.recipes.find(recipe => crItem(recipe.o)[0].toLowerCase() === lowerCase);
  if (!r) {
    toast(`There's no crafting recipe for ${name}. It has to drop.`);
    return;
  }
  CQ.sel = r.id;
  CQ.q = '';
  CQ.ts = '';
  CQ.cat = '';
  CQ.all = r.ev;
  CQ.open = {};
  CQ.page = 0;
  LS.set('nw_craft_sel', r.id);
  openView('craft');
  try {
    history.replaceState(null, '', '#craft=' + encodeURIComponent(r.id));
  } catch (error) {}
}
// open the crafting tab searching for a word (Calculator weapon)
function craftSearch(q) {
  CQ.q = q;
  CQ.ts = '';
  CQ.cat = '';
  CQ.all = false;
  CQ.page = 0;
  openView('craft');
}
const CRAFT_WORD = {
  'Sword and Shield': 'Longsword',
  'Great Axe': 'Great Axe',
  'War Hammer': 'War Hammer',
  Greatsword: 'Greatsword',
  Rapier: 'Rapier',
  Hatchet: 'Hatchet',
  Spear: 'Spear',
  Flail: 'Flail',
  Bow: 'Bow',
  Musket: 'Musket',
  Blunderbuss: 'Blunderbuss',
  'Fire Staff': 'Fire Staff',
  'Life Staff': 'Life Staff',
  'Ice Gauntlet': 'Ice Gauntlet',
  'Void Gauntlet': 'Void Gauntlet'
};

/* ================= weight (equip load) calculator ================= */

/* =====================================================================================================
   weight.js - the equip-load (weight) calculator: total weight, which load band you're in, and the
   lightest armour mix that keeps you in a band (bestMix). Data: calc.json weights.
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

const WSLOTS = [
  ['Head', 'Helmet'],
  ['Chest', 'Chest'],
  ['Hands', 'Gloves'],
  ['Legs', 'Pants'],
  ['Feet', 'Boots']
];
const WT = Object.assign(
  {
    Head: 'Light',
    Chest: 'Light',
    Hands: 'Light',
    Legs: 'Light',
    Feet: 'Light',
    shield: '',
    countW: false,
    w1: '',
    w2: ''
  },
  LS.get('nw_weight', {})
);
// Save the weight calculator settings.
const saveWT = () => LS.set('nw_weight', WT);
// Weight rounded to one decimal.
const wkg = n => (Math.round(n * 10) / 10).toFixed(1);
// Total equip load of the chosen gear.
function wTotal(st = WT) {
  const W = CALC.weights;
  let total = 0;
  const parts = [];
  WSLOTS.forEach(([key, l]) => {
    const value = (W[key] || {})[st[key]] || 0;
    total += value;
    parts.push({ l, v: value, c: st[key] });
  });
  if (st.shield) {
    const value = (CALC.shields || {})[st.shield] || 0;
    total += value;
    parts.push({ l: st.shield + ' shield', v: value });
  }
  if (st.countW)
    ['w1', 'w2'].forEach(entry => {
      if (st[entry]) {
        const value = (CALC.wweights || {})[st[entry]] || 0;
        total += value;
        parts.push({ l: st[entry], v: value });
      }
    });
  return { t: Math.round(total * 10) / 10, parts };
}
// Which load band a weight falls in (Light / Medium / Heavy / Overburdened).
function wBand(total) {
  const E = CALC.equipLoad;
  return total > E.max ? 'Overburdened' : total >= E.heavy ? 'Heavy' : total >= E.medium ? 'Medium' : 'Light';
}
/* the heaviest armour mix (most armour) that still stays in a band, found by trying every combination */
function bestMix(band, extra) {
  const E = CALC.equipLoad,
    W = CALC.weights,
    cls = ['Light', 'Medium', 'Heavy'],
    lim = band === 'Light' ? E.medium : E.heavy;
  let best = null;
  for (let index = 0; index < 243; index++) {
    let n = index,
      st = {},
      total = extra;
    WSLOTS.forEach(([key]) => {
      st[key] = cls[n % 3];
      n = Math.floor(n / 3);
      total += W[key][st[key]];
    });
    if (total < lim - 0.05 && (!best || total > best.t)) best = { st, t: total };
  }
  return best;
}
// Draw the weight calculator page.
function viewWeight() {
  if (!CALC || !CALC.weights || !CALC.equipLoad)
    return `<h1>Weight calculator</h1><p class="lede">This needs the new calc.json (run build-calc-data.py).</p>`;
  const E = CALC.equipLoad,
    W = CALC.weights,
    { t: total, parts } = wTotal(),
    band = wBand(total);
  const pct = x => Math.min(100, (x / E.max) * 100);
  const next = band === 'Light' ? E.medium : band === 'Medium' ? E.heavy : band === 'Heavy' ? E.max : null;
  const extra =
    (WT.shield ? CALC.shields[WT.shield] || 0 : 0) +
    (WT.countW ? ['w1', 'w2'].reduce((innerTotal, value) => innerTotal + (WT[value] ? CALC.wweights[WT[value]] || 0 : 0), 0) : 0);
  const preset = (id, label, st) =>
    st
      ? `<button class="chip" data-wpre="${id}">${label} <span class="dimtx">${wkg(st.t)}</span></button>`
      : '';
  const bl = bestMix('Light', extra),
    bm = bestMix('Medium', extra);
  window.__WPRE = {
    light: bl && bl.st,
    medium: bm && bm.st,
    heavy: { Head: 'Heavy', Chest: 'Heavy', Hands: 'Heavy', Legs: 'Heavy', Feet: 'Heavy' },
    allLight: { Head: 'Light', Chest: 'Light', Hands: 'Light', Legs: 'Light', Feet: 'Light' }
  };
  const rows = [
    [
      'Damage',
      `+${E.dmg.Light}%${E.meleeLight ? ` (+${E.meleeLight}% more on melee hits)` : ''}`,
      `${E.dmg.Medium}%`,
      `${E.dmg.Heavy}%`,
      'game data'
    ],
    ['Outgoing healing', `+${E.heal.Light}%`, `${E.heal.Medium}%`, `${E.heal.Heavy}%`, 'game data'],
    [
      'Critical damage you take',
      `−${E.critTaken.Light}%`,
      `−${E.critTaken.Medium}%`,
      `−${E.critTaken.Heavy}%`,
      'game data'
    ],
    ['Dodge', 'Long roll', 'Quick hop', 'Short sidestep', 'guides'],
    ['Armour rating', 'Lowest', 'Middle', 'Highest', 'from the pieces you wear'],
    ['Block stability', '−15%', '0', '+10% to +15%', 'guides'],
    ['Crowd control on you', 'Lasts longer', 'Normal', 'Lasts shorter', 'guides']
  ];
  const col = b => (band === b ? ' class="on"' : '');
  return `<h1>Weight calculator</h1>
  <p class="lede">Pick the armour weight for each slot and see which equip load you land in, how close you are to the next one, and what each load gives and costs. Weights come from your game's item data.</p>
  <div class="calcgrid">
    <section class="panel">
      <h2>Your gear</h2>
      ${WSLOTS.map(([key, l]) => `<div class="wrow"><span class="wl2">${l}</span>${['Light', 'Medium', 'Heavy'].map(entry => `<button class="chip ${WT[key] === entry ? 'on' : ''}" data-wset="${key}" data-v="${entry}">${entry} <span class="wkg">${wkg(W[key][entry])}</span></button>`).join('')}</div>`).join('')}
      <div class="wrow"><span class="wl2">Shield</span>${[
        ['', 'None'],
        ['Round', 'Round'],
        ['Kite', 'Kite'],
        ['Tower', 'Tower']
      ]
        .map(
          ([value, n]) =>
            `<button class="chip ${WT.shield === value ? 'on' : ''}" data-wset="shield" data-v="${value}">${n}${value ? ` <span class="wkg">${wkg(CALC.shields[value] || 0)}</span>` : ''}</button>`
        )
        .join('')}</div>
      <label class="tog ${WT.countW ? 'on' : ''}"><input type="checkbox" data-wtog="countW" ${WT.countW ? 'checked' : ''}> <span>Count weapons too <i>Guides disagree on whether weapons count. Most say armour and shield only</i></span></label>
      ${
        WT.countW
          ? `<div class="two">${['w1', 'w2']
              .map(
                (entry, index) =>
                  `<label class="in"><span>Weapon ${index + 1}</span><select data-wsel="${entry}"><option value="">None</option>${Object.keys(
                    CALC.wweights
                  )
                    .sort()
                    .map(
                      key =>
                        `<option ${WT[entry] === key ? 'selected' : ''} value="${esc(key)}">${esc(key)} (${wkg(CALC.wweights[key])})</option>`
                    )
                    .join('')}</select></label>`
              )
              .join('')}</div>`
          : ''
      }
      <div class="presetbar"><b>Quick picks:</b>
        ${preset('light', 'Most armour, still light', bl)}${preset('medium', 'Most armour, still medium', bm)}
        <button class="chip" data-wpre="allLight">All light</button><button class="chip" data-wpre="heavy">All heavy</button>
        ${typeof G !== 'undefined' ? '<button class="chip" data-wpre="builder">From loadout builder</button>' : ''}</div>
    </section>
    <section class="panel">
      <h2>Equip load</h2>
      <div class="wtotal"><span class="wbig">${wkg(total)}</span><span class="wband b-${band.toLowerCase()}">${band}</span></div>
      <div class="wbar" role="img" aria-label="${wkg(total)} out of ${E.max}">
        <span class="seg l" style="width:${pct(E.medium)}%"></span><span class="seg m" style="width:${pct(E.heavy) - pct(E.medium)}%"></span><span class="seg h" style="width:${100 - pct(E.heavy)}%"></span>
        <span class="mark" style="left:${pct(total)}%"></span></div>
      <div class="wscale"><span>0</span><span style="left:${pct(E.medium)}%">${E.medium}</span><span style="left:${pct(E.heavy)}%">${E.heavy}</span><span style="right:0">${E.max}</span></div>
      <p class="gain">${next != null ? `${wkg(next - total)} until ${band === 'Light' ? 'medium' : band === 'Medium' ? 'heavy' : 'overburdened'}` : 'Over the limit: drop some weight'}${
        band !== 'Light'
          ? (() => {
              const ov = total - (band === 'Medium' ? E.medium : band === 'Heavy' ? E.heavy : E.max);
              return ov < 0.05
                ? ` &middot; exactly on the line, so 0.1 less would drop you to ${band === 'Medium' ? 'light' : 'medium'}`
                : ` &middot; ${wkg(ov)} over ${band === 'Medium' ? 'light' : band === 'Heavy' ? 'medium' : 'the limit'}`;
            })()
          : ''
      }</p>
      <div class="tw"><table><tbody>${parts.map(part => `<tr><td>${esc(part.l)}</td><td>${part.c ? esc(part.c) : ''}</td><td class="r">${wkg(part.v)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td class="r"><b>${wkg(total)}</b></td></tr></tbody></table></div>
      <p class="dimtx tiny">Light is under ${E.medium}, medium is ${E.medium} to under ${E.heavy}, heavy is ${E.heavy} to ${E.max}. Landing exactly on ${E.medium} or ${E.heavy} most likely counts as the heavier load, so stay 0.1 under to be safe.</p>
    </section>
  </div>
  <h2>What each load gives and costs</h2>
  <div class="tw wtable"><table><thead><tr><th>Effect</th><th${col('Light')}>Light</th><th${col('Medium')}>Medium</th><th${col('Heavy')}>Heavy</th><th>Source</th></tr></thead><tbody>
    ${rows.map(row => `<tr><td>${row[0]}</td><td${col('Light')}>${row[1]}</td><td${col('Medium')}>${row[2]}</td><td${col('Heavy')}>${row[3]}</td><td class="small">${row[4]}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="calcgrid">
    <section class="panel"><h2>Who picks which</h2>
      <div class="tw"><table><tbody>
        <tr><td><b>Light</b></td><td>Healers, ranged DPS, mages and melee assassins. Most damage and healing, best dodge, takes the most damage.</td></tr>
        <tr><td><b>Medium</b></td><td>Bruisers and PvP fighters who want toughness without losing the dodge hop. The baseline: no damage or healing change.</td></tr>
        <tr><td><b>Heavy</b></td><td>Tanks and war frontliners. Highest armour and the biggest crit-damage cut, for 15% less damage and 30% less healing.</td></tr>
      </tbody></table></div>
      <p class="tiny"><a class="wl" data-note="Gear Basics">Gear for each role &rarr;</a></p></section>
    <section class="panel"><h2>Good to know</h2>
      <div class="tw"><table><tbody>
        <tr><td>Weightless items</td><td>The Featherweight artifact (light chest) weighs nothing, so you can keep a light load with heavier pieces elsewhere.</td></tr>
        <tr><td>Most armour per load</td><td>Use the quick picks: they try every mix and keep the heaviest one that stays in the band, which means the most armour.</td></tr>
        <tr><td>Calculator</td><td>The damage and healing changes above aren't in the <a class="wl" data-view="calc">Calculator</a> yet. Add them under "Flat damage perks" if you want them counted.</td></tr>
      </tbody></table></div></section>
  </div>
  <div class="callout note"><span class="ci">&#8505;</span><div><p>Load limits, damage, healing and crit numbers come from your game data (<code>EncumbranceLimits</code> and the equip-load abilities). The item weights are the most common tier 5 weight for each slot in <code>MasterItemDefinitions</code>; a few named items weigh more. Dodge, block stability and crowd-control rows are from community guides, because the export doesn't hold those numbers.</p></div></div>`;
}
// Wire up the weight calculator inputs.
function weightEvents() {
  document.querySelectorAll('[data-wset]').forEach(
    button =>
      (button.onclick = () => {
        WT[button.dataset.wset] = button.dataset.v;
        saveWT();
        openView('weight', false);
      })
  );
  document.querySelectorAll('[data-wtog]').forEach(
    checkbox =>
      (checkbox.onchange = () => {
        WT[checkbox.dataset.wtog] = checkbox.checked;
        saveWT();
        openView('weight', false);
      })
  );
  document.querySelectorAll('[data-wsel]').forEach(
    select =>
      (select.onchange = () => {
        WT[select.dataset.wsel] = select.value;
        saveWT();
        openView('weight', false);
      })
  );
  document.querySelectorAll('[data-wpre]').forEach(
    button =>
      (button.onclick = () => {
        const id = button.dataset.wpre;
        if (id === 'builder') {
          const map = { Helmet: 'Head', Chest: 'Chest', Gloves: 'Hands', Pants: 'Legs', Boots: 'Feet' };
          ARMOR_SLOTS.forEach(slot => {
            const w = G.armor[slot] && G.armor[slot].wt;
            if (map[slot] && w) WT[map[slot]] = w;
          });
          WT.shield = G.w1 === 'Sword and Shield' ? WT.shield || 'Kite' : '';
          WT.w1 = G.w1 || '';
          WT.w2 = G.w2 || '';
          toast('Took the armour weights from the loadout builder');
        } else if (window.__WPRE && window.__WPRE[id]) Object.assign(WT, window.__WPRE[id]);
        saveWT();
        openView('weight', false);
      })
  );
}

/* ================= trophy planner: up to 3 houses x 5 trophies ================= */

/* =====================================================================================================
   trophies.js - the housing trophy planner: what you own in each house, total bonuses, and the shopping
   list for the rest. Data: trophies.json (TROPH); your picks are saved as nw_trophies.
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let TROPH = null,
  TROPHLOAD = null;
const TP = Object.assign(
  {
    houses: 3,
    slots: [
      ['', '', '', '', ''],
      ['', '', '', '', ''],
      ['', '', '', '', '']
    ]
  },
  LS.get('nw_trophies', {})
);
// Save your trophy picks.
const saveTP = () => LS.set('nw_trophies', TP);
// Load trophies.json the first time the page opens.
async function loadTrophies() {
  if (TROPH || TROPHLOAD) return TROPHLOAD;
  TROPHLOAD = (async () => {
    try {
      TROPH = await (await fetch('trophies.json')).json();
      TROPH.byId = {};
      TROPH.trophies.forEach(trophy => (TROPH.byId[trophy.id] = trophy));
    } catch (error) {
      TROPH = { err: String(error) };
    }
    if (current && current.kind === 'view' && current.v === 'trophyplanner') openView('trophyplanner', false);
  })();
  return TROPHLOAD;
}
const tIco = (n, size = 22) => (typeof noteIcon === 'function' ? noteIcon(n, size) : '');
// Readable trophy bonus text (e.g. "+5% damage to Beasts").
function fmtFx(sum, kind) {
  const lbl = (TROPH.kinds[kind] || [kind])[0];
  return Object.entries(sum)
    .map(([key, value]) => {
      if (key === 'size')
        return `${['', 'Small', 'Medium', 'Large'][Math.min(3, value.max)] || ''} chance${value.n > 1 ? ` (${value.n} trophies)` : ''}`;
      if (key === '%') return `+${value.t}%`;
      return `+${value.t.toLocaleString('en-GB')} ${key}`;
    })
    .join(', ');
}
// Work out what each house has and the total bonuses.
function trophyState() {
  const houses = [];
  const totals = {};
  let clashes = 0;
  for (let h = 0; h < TP.houses; h++) {
    const seen = {};
    const slots = (TP.slots[h] || []).map((id, index) => {
      const trophy = id && TROPH.byId[id];
      if (!trophy) return { i: index, t: null };
      const clash = trophy.k.filter(entry => seen[entry] != null).map(entry => seen[entry]);
      if (clash.length) {
        clashes++;
        return { i: index, t: trophy, clash: [...new Set(clash)] };
      }
      trophy.k.forEach(entry => (seen[entry] = trophy.n));
      Object.entries(trophy.fx || {}).forEach(([key, [value, value2]]) => {
        const K = (totals[key] = totals[key] || {});
        const e = (K[value2] = K[value2] || { t: 0, max: 0, n: 0 });
        e.t += value;
        e.max = Math.max(e.max, value);
        e.n++;
      });
      return { i: index, t: trophy };
    });
    houses.push(slots);
  }
  return { houses, totals, clashes };
}
// Materials and coin still needed for the trophies you planned.
function shopping(state) {
  const raw = {},
    fees = { g: 0 },
    notCraft = [],
    lvl = { max: 0 };
  const add = (trophy, mult) => {
    if (!trophy.rec) {
      notCraft.push(trophy);
      return;
    }
    lvl.max = Math.max(lvl.max, trophy.rec.lvl);
    fees.g += trophy.rec.fee * mult;
    trophy.rec.ings.forEach(([n, q]) => (raw[n] = (raw[n] || 0) + q * mult));
    (trophy.rec.prev || []).forEach(id => {
      const innerTrophy = TROPH.byId[id];
      if (innerTrophy) add(innerTrophy, mult);
    });
  };
  state.houses.forEach(house =>
    house.forEach(entry => {
      if (entry.t && !entry.clash) add(entry.t, 1);
    })
  );
  return { raw, fees: fees.g, notCraft, lvl: lvl.max };
}
// Draw the Trophies page.
function viewTrophies() {
  if (!TROPH) {
    loadTrophies();
    return `<h1>Trophy planner</h1><p class="lede">Loading trophies&hellip;</p>`;
  }
  if (TROPH.err)
    return `<h1>Trophy planner</h1><p class="lede">trophies.json did not load (${esc(TROPH.err)}). Run build-housing.py.</p>`;
  const st = trophyState(),
    sh = shopping(st);
  const groups = {};
  TROPH.trophies.forEach(trophy => (groups[trophy.g] = groups[trophy.g] || []).push(trophy));
  const opts = sel =>
    `<option value="">Empty</option>` +
    Object.entries(groups)
      .map(
        ([key, value]) =>
          `<optgroup label="${esc(key)}">${value.map(entry => `<option value="${esc(entry.id)}" ${entry.id === sel ? 'selected' : ''}>${esc(entry.n)}</option>`).join('')}</optgroup>`
      )
      .join('');
  const house = (h, index) => `<section class="panel thouse"><h2>House ${index + 1}</h2>
    ${h
      .map(
        entry => `<div class="tslot ${entry.clash ? 'clash' : ''}">${entry.t ? tIco(entry.t.n, 30) : '<span class="iic none" style="width:30px;height:30px"></span>'}
      <div class="tsel"><select data-tslot="${index}:${entry.i}" aria-label="House ${index + 1}, trophy ${entry.i + 1}">${opts(entry.t ? entry.t.id : '')}</select>
      <div class="teff">${entry.t ? (entry.clash ? `Won't count: this house already has ${esc(entry.clash.join(', '))} for the same bonus` : esc(entry.t.eff)) : '&nbsp;'}</div></div></div>`
      )
      .join('')}
    </section>`;
  const order = Object.keys(TROPH.kinds);
  const tot = order.filter(entry => st.totals[entry]);
  const byCat = {};
  tot.forEach(entry => {
    const c = TROPH.kinds[entry][1];
    (byCat[c] = byCat[c] || []).push(entry);
  });
  const rawRows = Object.entries(sh.raw).sort((first, second) => second[1] - first[1]);
  return `<h1>Trophy planner</h1>
  <p class="lede">Put up to 5 trophies in each of your houses and see what they add up to, then get a shopping list for crafting them. Each house holds 5 trophies and only one of each kind counts per house, but the same kind in different houses stacks (so three Major Beast trophies in three houses give +15%).</p>
  <div class="presetbar"><b>Houses:</b>${[1, 2, 3].map(entry => `<button class="chip ${TP.houses === entry ? 'on' : ''}" data-thouses="${entry}">${entry}</button>`).join('')}
    <b style="margin-left:10px">Quick fill:</b>
    <button class="chip" data-tpre="ultcombat">Ultimate combat in every house</button>
    <button class="chip" data-tpre="majorcombat">Major combat (Beast, Lost, Angry Earth, Corrupted, Ancient)</button>
    <button class="chip" data-tpre="crafter">Crafter</button><button class="chip" data-tpre="gatherer">Gatherer</button>
    <button class="chip" data-tpre="clear">Clear</button></div>
  <div class="thouses">${st.houses.map(house).join('')}</div>
  <div class="calcgrid">
    <section class="panel"><h2>What it adds up to</h2>
      ${
        tot.length
          ? Object.entries(byCat)
              .map(
                ([key, value]) =>
                  `<h3>${esc(key)}</h3><div class="tw"><table><tbody>${value.map(entry => `<tr><td>${esc(TROPH.kinds[entry][0])}</td><td class="r"><b>${fmtFx(st.totals[entry], entry)}</b></td></tr>`).join('')}</tbody></table></div>`
              )
              .join('')
          : '<p class="dimtx">Pick some trophies to see the totals.</p>'
      }
      ${st.clashes ? `<p class="gain" style="color:var(--red)">${st.clashes} trophy${st.clashes > 1 ? " slots don't" : " doesn't"} count because ${st.clashes > 1 ? 'they clash' : 'it clashes'} with another in the same house.</p>` : ''}
    </section>
    <section class="panel"><h2>Shopping list</h2>
      ${
        rawRows.length
          ? `<p class="dimtx tiny">Everything needed to craft these from scratch, including the lower tiers each upgrade uses up. Furnishing level needed: <b>${sh.lvl}</b>. Crafting fees: about <b>${Math.round(sh.fees).toLocaleString('en-GB')} gold</b> before town tax.</p>
      <div class="tw"><table><thead><tr><th>Material</th><th class="r">Amount</th><th>Where to get it</th></tr></thead><tbody>
        ${rawRows.map(([n, q]) => `<tr><td>${tIco(n)}${esc(n)}</td><td class="r">${q.toLocaleString('en-GB')}</td><td class="small">${esc((TROPH.src || {})[n] || '')}</td></tr>`).join('')}</tbody></table></div>`
          : '<p class="dimtx">Nothing to craft yet.</p>'
      }
      ${sh.notCraft.length ? `<p class="dimtx tiny">Not craftable: ${sh.notCraft.map(entry => `${esc(entry.n)} (${esc(entry.how || 'found')})`).join(', ')}.</p>` : ''}
      <p class="tiny"><a class="wl" data-note="Trophies">Every trophy and its recipe &rarr;</a> &middot; <a class="wl" data-note="Housing">House tiers and costs &rarr;</a></p>
    </section>
  </div>`;
}
// Wire up the Trophies page.
function trophyEvents() {
  const pattern = () => {
    saveTP();
    openView('trophyplanner', false);
  };
  document.querySelectorAll('[data-tslot]').forEach(
    select =>
      (select.onchange = () => {
        const [h, index] = select.dataset.tslot.split(':').map(Number);
        TP.slots[h][index] = select.value;
        pattern();
      })
  );
  document.querySelectorAll('[data-thouses]').forEach(
    button =>
      (button.onclick = () => {
        TP.houses = +button.dataset.thouses;
        pattern();
      })
  );
  document.querySelectorAll('[data-tpre]').forEach(
    button =>
      (button.onclick = () => {
        const id = n => (TROPH.trophies.find(trophy => trophy.n === n) || {}).id || '';
        const fill = l => {
          for (let h = 0; h < 3; h++) TP.slots[h] = l.map(id).concat(['', '', '', '', '']).slice(0, 5);
        };
        const presetKey = button.dataset.tpre;
        if (presetKey === 'clear') fill([]);
        if (presetKey === 'ultcombat') fill(['Ultimate Combat Trophy', 'Major Loot Luck Trophy']);
        if (presetKey === 'majorcombat')
          fill([
            'Major Wildlife Combat Trophy',
            'Major Lost Combat Trophy',
            'Major Angry Earth Combat Trophy',
            'Major Corrupted Combat Trophy',
            'Major Ancients Combat Trophy'
          ]);
        if (presetKey === 'crafter')
          fill([
            'Major Arcana Crafting Trophy',
            'Major Armoring Crafting Trophy',
            'Major Weaponsmithing Crafting Trophy',
            'Major Engineering Crafting Trophy',
            'Major Cooking Crafting Trophy'
          ]);
        if (presetKey === 'gatherer')
          fill([
            'Major Mining Gathering Trophy',
            'Major Harvesting Gathering Trophy',
            'Major Logging Gathering Trophy',
            'Major Skinning Gathering Trophy',
            'Major Fishing Gathering Trophy'
          ]);
        pattern();
      })
  );
}

/* ================= favourites: your own folders of items, recipes, builds and pages =================
   Needs a Discord login. Saved to your Discord account through the helper worker (/favs), with a copy in
   this browser ('nw_favs_u_<discord id>') so the page shows them straight away.
   FAV = { folders:[ {id, name, desc, icon, made, items:[ {t:'item'|'recipe'|'note', id, note, at} ]} ] }
   icon is 'ui:<key>' (vault icons in ui/), 'item:<item name>' or 'rcp:<recipe id>'. */

/* =====================================================================================================
   favs.js - Favourites: folders of saved items, recipes, pages and builds, stored per Discord user on
   the helper worker (favApi). favBtn() draws the star button used on other pages.
   Last edited: 2026/12/11 22:55 - map routes in favourites (t:'route', with the stops n / pts / layers from mapRouteEntry):
     a Map routes section, cards that draw the run on the map pictures (mapRouteThumb), Open on the map and Download picture.
     Before that, 2026/12/07 18:58 - a saved page that was taken off the site says so. Before that, 2026/12/03 13:57 - gems listed on an item show their stone and what they do when you point at them (gemTip); their pictures now show. Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let FAV = { folders: [] },
  FAVUID = null,
  FAVSTATE = 'out',
  FAVERR = '',
  FAVTIMER = null;
let FAVSEL = '',
  FAVTYPE = '';
const FAV_UI = [
  'builds',
  'gear',
  'items',
  'calc',
  'recipe',
  'weight',
  'trophy',
  'buildbrowser',
  'bosses',
  'raids',
  'pvp',
  'war',
  'outpost',
  'craft',
  'grind',
  'refs',
  'loadouts',
  'tools',
  'home',
  'page',
  'admin',
  'mypages',
  'map'
];
const FAV_T = { item: 'Item', gear: 'Gear', abil: 'Abilities', recipe: 'Recipe', note: 'Page', route: 'Map route' };
/* gear goes in slots, one thing per slot (two for weapons); recipes and pages can hold as many as you like */
const FAV_SLOTS = [
  'Weapon 1',
  'Weapon 2',
  'Shield',
  'Helmet',
  'Chest',
  'Gloves',
  'Pants',
  'Boots',
  'Amulet',
  'Ring',
  'Earring',
  'Heartrune'
];
const FAV_SECT = [
  ['Weapons', x => ['Weapon 1', 'Weapon 2', 'Shield'].includes(x.s), ['Weapon 1', 'Weapon 2', 'Shield']],
  [
    'Armour',
    x => ['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots'].includes(x.s),
    ['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots']
  ],
  [
    'Jewellery and heart rune',
    x => ['Amulet', 'Ring', 'Earring', 'Heartrune'].includes(x.s),
    ['Amulet', 'Ring', 'Earring', 'Heartrune']
  ],
  ['Abilities', x => x.t === 'abil'],
  ['Recipes', x => x.t === 'recipe'],
  ['Builds and pages', x => x.t === 'note'],
  ['Map routes', x => x.t === 'route'],
  ['Other items', x => x.t === 'item' && !x.s]
];
// Readable slot name.
const favSlotName = slot => (slot === 'Heartrune' ? 'Heart rune' : slot);
// Are two favourites the same thing?
const favSame = (a, b) => a.t === b.t && a.id === b.id;
// Which gear slot an item goes in.
function favItemSlot(id) {
  const item = itemByName(id);
  if (!item) return '';
  return item.s === 'Weapon' ? 'Weapon' : FAV_SLOTS.includes(item.s) ? item.s : '';
}
/* a stand-in picture for "Crafted legendary" gear: the first real item of that weapon type or armour weight */
function favRepItem(e) {
  if (typeof ITEMDB === 'undefined' || !ITEMDB) return null;
  const slot = e.s.startsWith('Weapon') ? 'Weapon' : e.s;
  // the plain season 10 loot piece of that kind ("Hatchet", "Cloth Gloves", "Exemplary Ring") shows the basic picture
  const W = { Light: 'Light', Medium: 'Medium', Heavy: 'Heavy' }[e.wt];
  const plain = ITEMDB.items.find(
    item =>
      item.x >= 0 &&
      item.r === 'Loot' &&
      /^Infix_/.test(item.i || '') &&
      item.s === slot &&
      (slot === 'Weapon' ? item.t === e.wt : !W || item.w === W)
  );
  if (plain) return plain;
  return (
    ITEMDB.items.find(
      item =>
        item.x >= 0 &&
        item.s === slot &&
        (slot === 'Weapon'
          ? item.t === e.wt
          : !e.wt || !['Light', 'Medium', 'Heavy'].includes(e.wt) || item.w === e.wt)
    ) ||
    ITEMDB.items.find(item => item.x >= 0 && item.s === slot) ||
    null
  );
}
/* everything a build's Full loadout table holds, as favourites */
function favBuildEntries(name) {
  const loadout = typeof parseLoadout === 'function' ? parseLoadout(name) : null;
  if (!loadout) return [];
  const out = [];
  FAV_SLOTS.forEach(entry => {
    const r = loadout.slots[entry];
    if (!r || !(r.item || r.type)) return;
    out.push({
      t: 'gear',
      id: entry + '|' + name,
      s: entry,
      n: r.item,
      wt: r.type,
      gem: r.gem,
      p: (r.p || []).filter(Boolean),
      ch: r.ch,
      from: name
    });
  });
  (loadout.abil || []).forEach(entry => {
    if (entry.a.length)
      out.push({
        t: 'abil',
        id: 'abil|' + entry.w,
        s: 'Abilities: ' + entry.w,
        w: entry.w,
        a: entry.a.slice(0, 3),
        from: name
      });
  });
  return out;
}
/* ---------- how to get a piece: craft it, or where it drops ---------- */
const FAV_CRAFT_W = {
  'Fire Staff': 'Procedural_StaffFire_Sockets',
  'Life Staff': 'Procedural_StaffLife_Sockets',
  'Ice Gauntlet': 'Procedural_GauntletIce_Sockets',
  'Void Gauntlet': 'Procedural_GauntletVoid_Sockets',
  Flail: 'Procedural_1hFlail_Sockets',
  Spear: 'Procedural_Spear_Sockets',
  Hatchet: 'Procedural_Hatchet_Sockets',
  Sword: 'Procedural_Sockets_Longsword',
  'Sword and Shield': 'Procedural_Sockets_Longsword',
  Rapier: 'Procedural_Sockets_Rapier',
  'War Hammer': 'Procedural_Sockets_WarHammer',
  'Great Axe': 'Procedural_Sockets_2hGreatAxe',
  Greatsword: 'Procedural_Sockets_2hGreatSword',
  Bow: 'Procedural_Bow_Sockets',
  Musket: 'Procedural_Musket_Sockets',
  Blunderbuss: 'Procedural_Blunderbuss_Sockets',
  'Round Shield': 'Procedural_Sockets_ShieldRound',
  'Kite Shield': 'Procedural_Sockets_ShieldKite',
  'Tower Shield': 'Procedural_Sockets_ShieldTower'
};
const FAV_WEIGHT = { Light: 'Cloth', Medium: 'Leather', Heavy: 'Plate' },
  FAV_PART = { Helmet: 'Head', Chest: 'Chest', Gloves: 'Hands', Pants: 'Legs', Boots: 'Feet' };
const FAV_FROM = {
  Faction: 'Faction shop (spend faction tokens at an outpost)',
  Seasons: 'Season rewards (season pass or journey)',
  PVP: 'PvP reward track or PvP store',
  Quest: 'Quest reward',
  Artifact: 'Artifact: its own quest chain or a specific drop',
  Set: 'Part of a gear set: drops in the content the set belongs to',
  ConquerorsItems: 'Conqueror reward',
  Named: 'World drop (the game data lists no single source)',
  Loot: 'World drop (the game data lists no single source)',
  Common: 'World drop or vendor'
};
// Find a recipe by name.
function favRecipeByName(n) {
  if (typeof CR === 'undefined' || !CR || !n) return null;
  const lowerCase = n.toLowerCase();
  return (
    CR.recipes.find(recipe => recipe.lc === lowerCase && !recipe.ev) ||
    CR.recipes.find(recipe => recipe.lc === lowerCase) ||
    CR.recipes.find(recipe => crItem(recipe.o)[0].toLowerCase() === lowerCase) ||
    null
  );
}
// A typical recipe for plain gear of a slot.
function favGenericRecipe(x) {
  const text = x.s || '';
  let id = '';
  if (text.startsWith('Weapon') || text === 'Shield')
    id = FAV_CRAFT_W[x.wt] || (text === 'Shield' ? FAV_CRAFT_W['Kite Shield'] : '');
  else if (FAV_PART[text]) id = `Procedural_${FAV_WEIGHT[x.wt] || 'Plate'}${FAV_PART[text]}_Sockets`;
  else if (['Amulet', 'Ring', 'Earring'].includes(text)) id = `Procedural_${text}_Sockets`;
  return id;
}
// Where a favourite item comes from (drop, craft ...).
function favSource(x) {
  if (x.t !== 'item' && x.t !== 'gear') return null;
  const itemName = x.t === 'item' ? x.id : x.n;
  const generic = x.t === 'gear' && (!itemName || /^crafted/i.test(itemName));
  if (generic) {
    const id = favGenericRecipe(x);
    return id ? { craft: { id, label: 'Crafted, top-tier recipe (gear score 730)' }, found: null } : null;
  }
  const item = itemByName(itemName),
    r = favRecipeByName(itemName);
  const src = ((item && item.src) || []).filter(entry => !/^craftable$/i.test(entry));
  const craftable =
    !!r ||
    (typeof CR !== 'undefined' &&
      !CR &&
      item &&
      (item.r === 'Crafting' || (item.src || []).some(entry => /^craftable$/i.test(entry))));
  const found = src.length ? src : !craftable && item ? [FAV_FROM[item.r] || 'Found in the world'] : [];
  return {
    craft: craftable ? { id: r ? r.id : '', name: itemName, label: 'Craftable' } : null,
    found: found.length ? { list: found, it: item } : null,
    it: item
  };
}
// "How to get it" text for a favourite.
function favGetHTML(x, key) {
  const S = favSource(x);
  if (!S || (!S.craft && !S.found)) return '';
  return `<div class="favget">
    ${S.craft ? `<div class="favgetrow"><span class="favbadge craft">&#9874; ${esc(S.craft.label)}</span><button class="mini go" data-favcraft="${esc(key)}">Craft it</button></div>` : ''}
    ${S.found ? `<div class="favgetrow"><span class="favbadge found">&#128205; ${esc(S.found.list.slice(0, 2).join(' · '))}${S.found.list.length > 2 ? ` +${S.found.list.length - 2} more` : ''}</span>${S.found.it ? `<button class="mini" data-favfind="${esc(key)}">Where to find it</button>` : ''}</div>` : ''}</div>`;
}
/* item details: description, perks and every place it comes from */
function favItemPop(item) {
  const S = favSource({ t: 'item', id: item.n });
  const r = S && S.craft;
  const all = (item.src || []).filter(entry => !/^craftable$/i.test(entry));
  const where = all.length ? all : S && S.found ? S.found.list : [];
  const popup = favPop(
    item.n,
    `<div class="favwhat">${itemIcon(item, 56)}<div><b>${esc(item.n)}</b> <span class="rb ${RARCLS[item.r] || ''}">${esc(item.r)}</span>
      <div class="dimtx tiny">${esc([item.s, item.t, item.w, item.g ? 'GS ' + item.g : '', item.e ? 'set: ' + item.e : ''].filter(Boolean).join(' · '))}</div></div></div>
    ${
      cleanPerks(item).length
        ? `<div class="sh">Perks</div><div class="iperks">${cleanPerks(item)
            .map(
              entry => `<span>${icoFor(entry) ? `<img class="ico" src="${icoFor(entry)}" alt="">` : ''}${esc(entry)}</span>`
            )
            .join('')}</div>`
        : ''
    }
    ${item.d ? `<p class="idesc">${esc(item.d)}</p>` : ''}
    <div class="sh">Where to get it</div>
    <ul class="favwhere">${r ? '<li>&#9874; <b>Craftable</b>' + (r.id && CR.byId[r.id] ? ' &middot; ' + esc(CR.byId[r.id].ts || '') + (CR.byId[r.id].lv ? ' ' + CR.byId[r.id].lv : '') + ' at ' + esc(CR.byId[r.id].st || 'a crafting station') : '') + '</li>' : ''}
      ${where.map(entry => `<li>&#128205; ${esc(entry)}</li>`).join('') || (!r ? '<li>No source listed in the game data</li>' : '')}</ul>
    <div class="lbtns">${r ? `<button class="mini go" data-pc="1">Craft it</button>` : ''}<button class="mini" data-pi="1">Open in the item list</button></div>`
  );
  const checkbox = popup.querySelector('[data-pc]');
  if (checkbox)
    checkbox.onclick = () => {
      favClose();
      r.id ? favOpenRecipe(r.id) : craftItemByName(item.n);
    };
  popup.querySelector('[data-pi]').onclick = () => {
    favClose();
    IQ.q = item.n;
    IQ.slot = '';
    IQ.rar = '';
    IQ.wt = '';
    IQ.page = 0;
    openView('items');
  };
}
// Does this page have a "## Full loadout" table?
const favHasLoadout = n => !!(NAMES[n] && /\n## Full loadout/.test('\n' + META[NAMES[n]].body));

// pages pinned with the old Pin button move into a folder once
(function () {
  if (LS.get('nw_favs_mig', 0)) return;
  const old = LS.get('nw_pins', []),
    pre = LS.get('nw_favs', null) || { folders: [] };
  if (old.length && !pre.folders.length)
    pre.folders.push({
      id: favId(),
      name: 'Pinned pages',
      desc: 'Pages you pinned before folders existed.',
      icon: 'ui:page',
      made: Date.now(),
      items: old.map(entry => ({ t: 'note', id: entry, note: '', at: Date.now() }))
    });
  if (pre.folders.length) LS.set('nw_favs', pre);
  LS.set('nw_favs_mig', 1);
})();

// Random short id for a new folder.
function favId() {
  return Math.random().toString(36).slice(2, 9);
}
/* ---------- your account ---------- */
const favUser = () =>
  typeof dUser === 'function' && typeof CFG !== 'undefined' && CFG.worker ? dUser() : null;
// Send a request to the worker's /favs endpoint.
async function favApi(body) {
  const response = await fetch(CFG.worker + '/favs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (response.status === 401) {
    LS.del('nw_discord');
    FAVUID = null;
    FAVSTATE = 'out';
    if (typeof renderAcct === 'function') renderAcct();
  }
  if (!response.ok) throw Object.assign(new Error(d.error || 'error ' + response.status), { status: response.status });
  return d;
}
// Load your favourites once you're logged in.
function favEnsure() {
  const u = favUser();
  if (!u) {
    if (FAVSTATE !== 'out') {
      FAV = { folders: [] };
      FAVUID = null;
      FAVSTATE = 'out';
    }
    return;
  }
  if (u.id === FAVUID) return;
  FAVUID = u.id;
  FAV = LS.get('nw_favs_u_' + u.id, null) || { folders: [] };
  FAVSTATE = 'loading';
  favApi({ op: 'get' })
    .then(async result => {
      if (FAVUID !== u.id) return;
      const pre = LS.get('nw_favs', null); // favourites made in this browser before logging in
      FAV = result.data && Array.isArray(result.data.folders) ? { folders: result.data.folders } : FAV;
      if (pre && pre.folders && pre.folders.length) {
        pre.folders.forEach(folder => {
          const same = FAV.folders.find(innerFolder => innerFolder.name.toLowerCase() === folder.name.toLowerCase());
          if (!same) FAV.folders.push(folder);
          else
            folder.items.forEach(item => {
              if (!same.items.some(innerItem => innerItem.t === item.t && innerItem.id === item.id)) same.items.push(item);
            });
        });
        LS.del('nw_favs');
        favSave(true);
        toast('Moved the favourites from this browser into your account');
      }
      LS.set('nw_favs_u_' + u.id, FAV);
      FAVSTATE = 'ready';
      favRerender();
    })
    .catch(e => {
      if (FAVUID !== u.id) return;
      FAVSTATE = e.status === 401 ? 'out' : 'error';
      FAVERR =
        e.status === 503
          ? "Favourites aren't switched on for this site yet."
          : "Couldn't load your favourites (" + e.message + ').';
      favRerender();
    });
}
// Redraw after favourites changed.
function favRerender() {
  favRefreshButtons();
  if (current && current.kind === 'view' && current.v === 'favs') openView('favs', false);
}
// Save favourites to the worker (waits a moment so quick changes are sent together).
function favSave(now) {
  if (!FAVUID) return;
  LS.set('nw_favs_u_' + FAVUID, FAV);
  clearTimeout(FAVTIMER);
  const send = () =>
    favApi({ op: 'put', data: FAV }).catch(e =>
      toast("Couldn't save your favourites to Discord: " + e.message)
    );
  if (now) send();
  else FAVTIMER = setTimeout(send, 1500); // a burst of changes goes up as one save
}
window.addEventListener('pagehide', () => {
  if (FAVTIMER && FAVUID) {
    clearTimeout(FAVTIMER);
    FAVTIMER = null;
    try {
      navigator.sendBeacon &&
        navigator.sendBeacon(
          CFG.worker + '/favs',
          new Blob([JSON.stringify({ pass: dPass(), op: 'put', data: FAV })], { type: 'text/plain' })
        );
    } catch (error) {}
  }
});
// "Log in with Discord to use favourites" box.
function favLoginBox(why) {
  return `<div class="favlogin"><p>${why} Favourites are saved to your Discord account, so they follow you to any device. Only you can see them.</p>
    <a class="dbtn" href="${esc(loginHref())}" data-favlogin="1">Log in with Discord</a></div>`;
}
document.addEventListener(
  'click',
  event => {
    if (event.target.closest('[data-favlogin]') && typeof rememberReturn === 'function') rememberReturn();
  },
  true
);
// Find a folder by id.
function favFolder(id) {
  return FAV.folders.find(folder => folder.id === id);
}
// Folders that already contain something.
function favHas(type, id) {
  return FAV.folders.filter(folder => folder.items.some(item => item.t === type && item.id === id));
}

/* ---------- what a favourite is ---------- */
function favLookup(perk) {
  if (perk.t === 'item') {
    const item = itemByName(perk.id);
    return item
      ? {
          name: item.n,
          icon: size => itemIcon(item, size),
          meta: [item.s, item.t, item.g ? 'GS ' + item.g : '', item.r].filter(Boolean).join(' · '),
          open: () => {
            IQ.q = item.n;
            IQ.slot = '';
            IQ.rar = '';
            IQ.wt = '';
            IQ.page = 0;
            openView('items');
          }
        }
      : {
          name: perk.id,
          icon: size => favIcon('ui:items', size),
          meta: "Item (not in this season's item list)",
          open: () => {}
        };
  }
  if (perk.t === 'gear') {
    const real = perk.n && !/^crafted/i.test(perk.n) ? itemByName(perk.n) : null;
    const rep = real || favRepItem(perk);
    const itemName = real
      ? real.n
      : perk.n && !/^crafted/i.test(perk.n)
        ? perk.n
        : `${perk.n || 'Crafted'} ${perk.wt && perk.wt !== '–' ? perk.wt + ' ' : ''}${perk.s.startsWith('Weapon') ? '' : favSlotName(perk.s).toLowerCase()}`.trim();
    return {
      name: itemName,
      icon: size => (rep ? itemIcon(rep, size) : favIcon('ui:gear', size)),
      meta: [favSlotName(perk.s), perk.wt].filter(Boolean).join(' · '),
      open: () => {
        if (real) {
          IQ.q = real.n;
          IQ.slot = '';
          IQ.rar = '';
          IQ.wt = '';
          IQ.page = 0;
          openView('items');
        } else if (perk.from && NAMES[perk.from]) openNote(perk.from);
      }
    };
  }
  if (perk.t === 'route') {
    const r = perk.pts ? perk : { ...perk, ...(typeof mapRouteEntry === 'function' ? mapRouteEntry(perk.id) : {}) };
    return {
      name: r.n || 'Map route',
      icon: size => favIcon('ui:map', size),
      meta: r.pts ? `${r.pts.length} stops` + (typeof mrtLen === 'function' ? ' · ' + mrtLen(r.pts) : '') : '',
      open: () => typeof mapOpenRoute === 'function' && mapOpenRoute(r)
    };
  }
  if (perk.t === 'abil')
    return {
      name: perk.w + ' abilities',
      icon: size => {
        const u = typeof icoFor === 'function' && perk.a[0] ? icoFor(perk.a[0], perk.w) : '';
        return u ? `<img class="fi" src="${u}" alt="" width="${size}" height="${size}">` : favIcon('ui:calc', size);
      },
      meta: perk.a.join(' · '),
      open: () => {
        if (perk.from && NAMES[perk.from]) openNote(perk.from);
      }
    };
  if (perk.t === 'recipe') {
    if (typeof CR === 'undefined' || !CR)
      return {
        name: perk.label || perk.id,
        icon: size => `<span class="iic none" style="width:${size}px;height:${size}px"></span>`,
        meta: 'Recipe',
        open: () => favOpenRecipe(perk.id),
        wait: true
      };
    const r = CR.byId[perk.id];
    return r
      ? {
          name: r.n,
          icon: size => crIcon(r.o, size),
          meta: [r.ts && r.ts + (r.lv ? ' ' + r.lv : ''), r.cat, r.gs ? 'GS ' + r.gs : '']
            .filter(Boolean)
            .join(' · '),
          open: () => favOpenRecipe(perk.id)
        }
      : {
          name: perk.label || perk.id,
          icon: size => favIcon('ui:recipe', size),
          meta: 'Recipe (no longer in the game data)',
          open: () => {}
        };
  }
  const notePath = NAMES[perk.id];
  return {
    name: label(perk.id),
    icon: size =>
      (typeof noteIcon === 'function' && noteIcon(perk.id, size)) ||
      favIcon(notePath && /build/i.test(notePath) ? 'ui:builds' : 'ui:page', size),
    meta: notePath
      ? sectionOf(notePath) +
        (META[notePath].folder.includes('/') ? ' › ' + label(META[notePath].folder.split('/').slice(1).join(' / ')) : '')
      : typeof REMOVED_PAGES !== 'undefined' && REMOVED_PAGES.has(perk.id)
        ? 'Page (removed from the site)'
        : 'Page (not found)',
    open: () => {
      if (notePath) openNote(perk.id);
    }
  };
}
// Open a recipe on the Crafting page.
function favOpenRecipe(id) {
  CQ.sel = id;
  LS.set('nw_craft_sel', id);
  openView('craft');
}
// Picture for a favourite or folder.
function favIcon(spec, size) {
  const [key, ...r] = String(spec || 'ui:page').split(':');
  const value = r.join(':');
  if (key === 'item') {
    const item = itemByName(value);
    if (item) return itemIcon(item, size);
  }
  if (key === 'rcp' && typeof CR !== 'undefined' && CR && CR.byId[value]) return crIcon(CR.byId[value].o, size);
  return `<img class="fi" src="ui/${esc(FAV_UI.includes(value) ? value : 'page')}.webp" alt="" width="${size}" height="${size}">`;
}
// Default picture for a new favourite.
const favDefaultIcon = (type, id) => (type === 'item' ? 'item:' + id : type === 'recipe' ? 'rcp:' + id : 'ui:page');

/* ---------- the button on items, recipes, build cards and pages ---------- */
function favBtn(type, id, cls) {
  favEnsure();
  const on = favHas(type, id).length;
  if (cls === 'card')
    return `<button class="peekbtn favc ${on ? 'on' : ''}" data-fav="${type}" data-id="${esc(id)}" title="${on ? 'In your favourites' : 'Add to favourites'}" aria-label="${on ? 'In your favourites' : 'Add to favourites'}">${on ? '&#9733;' : '&#9734;'}</button>`;
  return `<button class="${cls || 'mini'} favb ${on ? 'on' : ''}" data-fav="${type}" data-id="${esc(id)}">${on ? '&#9733; Saved' : '&#9734; Favourite'}</button>`;
}
// Update every star button on the page (filled or empty).
function favRefreshButtons() {
  document.querySelectorAll('[data-fav]').forEach(button => {
    const on = favHas(button.dataset.fav, button.dataset.id).length;
    button.classList.toggle('on', !!on);
    if (button.classList.contains('favc')) {
      button.innerHTML = on ? '&#9733;' : '&#9734;';
      button.title = on ? 'In your favourites' : 'Add to favourites';
      button.setAttribute('aria-label', button.title);
    } else button.innerHTML = on ? '&#9733; Saved' : '&#9734; Favourite';
  });
  renderPinMenu();
}
document.addEventListener(
  'click',
  event => {
    const element = event.target.closest('[data-fav]');
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    favEnsure();
    if (FAVSTATE === 'out') {
      favPop('Favourites need a Discord login', favLoginBox('Log in with Discord to save this to a folder.'));
      return;
    }
    if (FAVSTATE === 'error') {
      toast(FAVERR);
      return;
    }
    favPick(element.dataset.fav, element.dataset.id, element.dataset.label || '');
  },
  true
);

/* ---------- pop-up: choose folders, or make a new one ---------- */
function favClose() {
  const popup = document.getElementById('favpop');
  if (popup) popup.remove();
  document.removeEventListener('keydown', favKey);
  favRefreshButtons();
  if (current && current.kind === 'view' && current.v === 'favs') openView('favs', false);
}
// Close the favourites popup with Escape.
function favKey(e) {
  if (e.key === 'Escape') favClose();
}
// Open the favourites popup.
function favPop(title, inner) {
  const old = document.getElementById('favpop');
  if (old) old.remove();
  const popup = document.createElement('div');
  popup.id = 'favpop';
  popup.className = 'peekbg';
  popup.innerHTML = `<div class="peekbox favbox" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="peekhead"><b>${esc(title)}</b><button class="peekx" aria-label="Close">&times;</button></div><div class="favin">${inner}</div></div>`;
  document.body.appendChild(popup);
  document.addEventListener('keydown', favKey);
  popup.onclick = event => {
    if (event.target === popup || event.target.closest('.peekx')) favClose();
  };
  return popup;
}
/* add entries to a folder; anything that would take an occupied slot asks first */
function favAdd(f, entries, done) {
  const add = [],
    ask = [];
  for (const entry of entries) {
    const e = { ...entry, note: entry.note || '', at: Date.now() };
    if (f.items.some(item => favSame(item, e))) continue;
    if (e.s === 'Weapon') {
      // a weapon from the item list: the first free weapon slot, or ask which to swap
      const w1 = f.items.find(item => item.s === 'Weapon 1'),
        w2 = f.items.find(item => item.s === 'Weapon 2');
      if (!w1) {
        e.s = 'Weapon 1';
        add.push(e);
      } else if (!w2) {
        e.s = 'Weapon 2';
        add.push(e);
      } else ask.push({ e, opts: [w1, w2] });
      continue;
    }
    const old = e.s ? f.items.find(item => item.s === e.s && !favSame(item, e)) : null;
    old ? ask.push({ e, opts: [old] }) : add.push(e);
  }
  const apply = swaps => {
    add.forEach(e => f.items.push(e));
    swaps.forEach(({ e: swap, old }) => {
      if (old) {
        swap.s = old.s;
        f.items = f.items.filter(item => item !== old);
        f.items.push(swap);
      }
    });
    favSave();
    done(add.length + swaps.filter(swap => swap.old).length);
  };
  if (!ask.length) return apply([]);
  const box = document.querySelector('#favpop .favin');
  box.innerHTML = `<div class="favask"><div class="sh">“${esc(f.name)}” already has ${ask.length === 1 ? 'something in this slot' : 'things in these slots'}</div>
    <p class="dimtx tiny">Tick what to replace with the new pick. Anything left unticked stays as it is.${add.length ? ` ${add.length} other thing${add.length === 1 ? '' : 's'} will be added either way.` : ''}</p>
    ${ask
      .map((entry, index) => {
        const N = favLookup(entry.e);
        return `<div class="favswap"><div class="favswapnew">${N.icon(36)}<div><b>${esc(N.name)}</b><div class="dimtx tiny">New${entry.e.from ? ' · from ' + esc(entry.e.from) : ''}</div></div></div>
        ${entry.opts
          .map((option, innerIndex) => {
            const O = favLookup(option);
            return `<label class="favswapold"><input type="${entry.opts.length > 1 ? 'radio' : 'checkbox'}" name="fsw${index}" data-sw="${index}" data-k="${innerIndex}" ${innerIndex === 0 ? 'checked' : ''}>
          <span class="favslot">${esc(favSlotName(option.s || ''))}</span>${O.icon(28)}<span>Replace <b>${esc(O.name)}</b></span></label>`;
          })
          .join('')}
        ${entry.opts.length > 1 ? `<label class="favswapold"><input type="radio" name="fsw${index}" data-sw="${index}" data-k="-1"><span>Keep both weapons, skip this one</span></label>` : ''}</div>`;
      })
      .join('')}
    <div class="lbtns"><button class="mini go" data-swgo>Save</button><button class="mini" data-swno>Cancel</button></div></div>`;
  box.querySelector('[data-swgo]').onclick = () => {
    const swaps = ask.map((entry, index) => {
      const checkbox = box.querySelector(`[data-sw="${index}"]:checked`);
      const key = checkbox ? +checkbox.dataset.k : -1;
      return { e: entry.e, old: key >= 0 ? entry.opts[key] : null };
    });
    apply(swaps);
  };
  box.querySelector('[data-swno]').onclick = () => {
    done(-1);
  };
}
// Ask which folder to add something to.
function favPick(type, id) {
  if (type === 'recipe' && typeof CR !== 'undefined' && !CR && typeof loadCrafting === 'function')
    loadCrafting();
  const L = favLookup({ t: type, id });
  const isBuild = type === 'note' && favHasLoadout(id);
  const main = () => ({ t: type, id, s: type === 'item' ? favItemSlot(id) : '', ...(type === 'route' && typeof mapRouteEntry === 'function' ? mapRouteEntry(id) : {}) });
  let withGear = isBuild;
  const entries = () => [main(), ...(withGear ? favBuildEntries(id) : [])];
  const list = () =>
    FAV.folders
      .map(folder => {
        const has = folder.items.some(item => item.t === type && item.id === id);
        return `<label class="favrow ${has ? 'on' : ''}"><input type="checkbox" data-ff="${folder.id}" ${has ? 'checked' : ''}>${favIcon(folder.icon, 30)}<span><b>${esc(folder.name)}</b><small>${folder.items.length} saved</small></span></label>`;
      })
      .join('');
  const slot = type === 'item' ? favItemSlot(id) : '';
  const body = () => `
    <div class="favwhat">${L.icon(40)}<div><b>${esc(L.name)}</b><div class="dimtx tiny">${esc(FAV_T[type])}${slot ? ' · ' + esc(slot === 'Weapon' ? 'weapon slot' : favSlotName(slot) + ' slot') : ''}${L.meta ? ' · ' + esc(L.meta) : ''}</div></div></div>
    ${isBuild ? `<label class="favopt"><input type="checkbox" id="favgear" ${withGear ? 'checked' : ''}> Also add the build's weapons, armour, jewellery and abilities, each in its own slot</label>` : ''}
    ${slot ? `<p class="dimtx tiny favrule">Each folder holds one ${slot === 'Weapon' ? 'pair of weapons' : favSlotName(slot).toLowerCase()}. If the folder already has one, you'll be asked whether to replace it.</p>` : ''}
    <div class="favlist">${list() || '<p class="dimtx">You have no folders yet. Make your first one below.</p>'}</div>
    <div class="favnew"><div class="sh">New folder</div>${favForm({ name: '', desc: '', icon: favDefaultIcon(type, id) }, 'Create folder and add')}</div>`;
  const popup = favPop('Add to favourites', body());
  const wire = () => {
    const element = popup.querySelector('#favgear');
    if (element)
      element.onchange = () => {
        withGear = element.checked;
      };
    popup.querySelectorAll('[data-ff]').forEach(
      checkbox =>
        (checkbox.onchange = () => {
          const f = favFolder(checkbox.dataset.ff);
          if (!f) return;
          if (checkbox.checked) {
            favAdd(f, entries(), n => {
              if (n < 0) {
                popup.querySelector('.favin').innerHTML = body();
                wire();
                return;
              }
              toast(n ? `Added to ${f.name}` : `Already in ${f.name}`);
              popup.querySelector('.favin').innerHTML = body();
              wire();
            });
          } else {
            f.items = f.items.filter(item => !(item.t === type && item.id === id) && !(isBuild && item.from === id));
            favSave();
            toast(isBuild ? `Removed the build and its gear from ${f.name}` : `Removed from ${f.name}`);
            popup.querySelector('.favin').innerHTML = body();
            wire();
          }
        })
    );
    favFormEvents(popup, value => {
      const f = { id: favId(), name: value.name, desc: value.desc, icon: value.icon, made: Date.now(), items: [] };
      FAV.folders.push(f);
      favAdd(f, entries(), () => {
        toast(`Made “${f.name}” and added ${L.name}`);
        favClose();
      });
    });
  };
  wire();
}

/* folder form: name, description, icon picker */
function favForm(f, go) {
  return `<div class="favform" data-icon="${esc(f.icon)}">
    <div class="favfrow"><button type="button" class="favicobtn" title="Choose an icon">${favIcon(f.icon, 44)}<span>Icon</span></button>
      <div class="favfields"><input class="pk" data-fn maxlength="40" placeholder="Folder name, e.g. Healer" value="${esc(f.name)}">
      <textarea class="pk" data-fd maxlength="300" rows="2" placeholder="What it's for (optional), e.g. Life Staff gear and potions for raids">${esc(f.desc)}</textarea></div></div>
    <div class="favpick" hidden><input class="pk" data-fq placeholder="Search item and recipe icons, e.g. life staff, health potion" autocomplete="off"><div class="favgrid"></div></div>
    <div class="lbtns"><button class="mini go" data-fgo>${go}</button></div></div>`;
}
// Pictures to choose from for a folder, filtered by search.
function favIconChoices(text) {
  text = text.trim().toLowerCase();
  const out = [];
  if (!text) {
    FAV_UI.forEach(entry => out.push(['ui:' + entry, entry]));
  } else {
    if (typeof ITEMDB !== 'undefined' && ITEMDB)
      for (const item of ITEMDB.items) {
        if (item.x >= 0 && item.n.toLowerCase().includes(text)) {
          out.push(['item:' + item.n, item.n]);
          if (out.length >= 36) break;
        }
      }
    if (typeof CR !== 'undefined' && CR) {
      const seen = new Set();
      for (const recipe of CR.recipes) {
        if (out.length >= 60) break;
        if (recipe.n.toLowerCase().includes(text) && !seen.has(recipe.o) && crItem(recipe.o)[2] >= 0) {
          seen.add(recipe.o);
          out.push(['rcp:' + recipe.id, recipe.n]);
        }
      }
    }
  }
  return out;
}
// Wire up the folder form.
function favFormEvents(root, done) {
  const form = root.querySelector('.favform'),
    pick = form.querySelector('.favpick'),
    grid = form.querySelector('.favgrid'),
    element = form.querySelector('[data-fq]');
  const draw = () => {
    const charm = favIconChoices(element.value);
    grid.innerHTML =
      charm
        .map(
          ([s, n]) =>
            `<button type="button" class="favgi ${form.dataset.icon === s ? 'on' : ''}" data-fi="${esc(s)}" title="${esc(n)}">${favIcon(s, 40)}</button>`
        )
        .join('') || '<p class="dimtx tiny">No icons match that.</p>';
  };
  form.querySelector('.favicobtn').onclick = () => {
    pick.hidden = !pick.hidden;
    if (!pick.hidden) {
      if (typeof CR !== 'undefined' && !CR && typeof loadCrafting === 'function') loadCrafting().then(draw);
      draw();
      element.focus();
    }
  };
  let timer;
  element.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(draw, 120);
  };
  grid.onclick = event => {
    const innerElement = event.target.closest('[data-fi]');
    if (!innerElement) return;
    form.dataset.icon = innerElement.dataset.fi;
    form.querySelector('.favicobtn').innerHTML = favIcon(innerElement.dataset.fi, 44) + '<span>Icon</span>';
    grid.querySelectorAll('.favgi').forEach(element2 => element2.classList.toggle('on', element2 === innerElement));
  };
  form.querySelector('[data-fgo]').onclick = () => {
    const name = form.querySelector('[data-fn]').value.trim();
    if (!name) {
      form.querySelector('[data-fn]').focus();
      return toast('Give the folder a name');
    }
    done({ name, desc: form.querySelector('[data-fd]').value.trim(), icon: form.dataset.icon });
  };
}

/* ---------- the Favourites tab menu ---------- */
function favMenu() {
  favEnsure();
  if (FAVSTATE === 'out')
    return `<div class="mn">Favourites need a Discord login. Log in to make folders of items, recipes, builds and pages.</div><a class="mi hi" href="${esc(loginHref())}" data-favlogin="1">${ui('loadouts')}Log in with Discord</a>`;
  if (FAVSTATE === 'error') return `<div class="mn">${esc(FAVERR)}</div>`;
  const fs = FAV.folders;
  return (
    (fs.length
      ? fs
          .map(
            entry =>
              `<a class="mi favmi" data-favopen="${entry.id}">${favIcon(entry.icon, 22)}<span>${esc(entry.name)}</span><span class="cnt">${entry.items.length}</span></a>`
          )
          .join('')
      : `<div class="mn">Press &#9734; Favourite on an item, recipe, build or page to start a folder.</div>`) +
    `<a class="mi hi" data-view="favs">${ui('loadouts')}All folders</a>`
  );
}
// The pinned-favourites menu in the top bar.
function renderPinMenu() {
  if (typeof favMenu !== 'function') return;
  const popup = document.getElementById('favmenu');
  if (popup) popup.innerHTML = favMenu();
  const checkbox = document.getElementById('favcount');
  if (checkbox) {
    const n = FAV.folders.reduce((total, folder) => total + folder.items.length, 0);
    checkbox.textContent = n ? n : '';
  }
}
document.addEventListener(
  'click',
  event => {
    if (event.target.closest('[data-view="favs"]')) FAVSEL = ''; // "All folders" in the menu
    const element = event.target.closest('[data-favopen]');
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    document.querySelectorAll('.drop').forEach(innerElement => innerElement.classList.remove('open'));
    FAVSEL = element.dataset.favopen;
    FAVTYPE = '';
    openView('favs');
  },
  true
);

/* ---------- the Favourites page ---------- */
function viewFavs() {
  favEnsure();
  if (FAVSTATE === 'out')
    return `<div id="favview"><h1>Favourites</h1><p class="lede">Make your own folders of items, recipes, builds and pages, each with a name, a description and an icon you choose.</p>${favLoginBox('You need to be logged in with Discord to use favourites.')}</div>`;
  if (FAVSTATE === 'error')
    return `<div id="favview"><h1>Favourites</h1><p class="bad">${esc(FAVERR)}</p></div>`;
  if (FAVSTATE === 'loading' && !FAV.folders.length)
    return `<div id="favview"><h1>Favourites</h1><p class="dimtx">Loading your favourites&hellip;</p></div>`;
  const f = FAVSEL && favFolder(FAVSEL);
  if (!f) {
    FAVSEL = '';
    return `<div id="favview"><h1>Favourites</h1>
    <p class="lede">Your own folders of items, recipes, builds and pages. They're saved to your Discord account${favUser() ? ' (' + esc(favUser().name) + ')' : ''}, so they follow you to any device, and only you can see them.</p>
    <div class="lbtns"><button class="mini go" id="favnew">&#65291; New folder</button></div>
    <div id="favnewbox" hidden class="slot lcard favnewbox">${favForm({ name: '', desc: '', icon: 'ui:builds' }, 'Create folder')}</div>
    <div class="count">${FAV.folders.length} folder${FAV.folders.length === 1 ? '' : 's'}</div>
    <div class="cards">${
      FAV.folders
        .map(
          folder => `<div class="card favcard" data-favopen="${folder.id}">
        <div class="favch">${favIcon(folder.icon, 48)}<div><div class="ct">${esc(folder.name)}</div><div class="dimtx tiny">${folder.items.length} saved</div></div></div>
        ${folder.desc ? `<div class="cs">${esc(folder.desc)}</div>` : ''}
        <div class="favstrip">${folder.items
          .slice(0, 8)
          .map(item => favLookup(item).icon(26))
          .join('')}</div></div>`
        )
        .join('') ||
      '<p class="empty">No folders yet. Make one here, or press &#9734; Favourite on an item, recipe, build card or page.</p>'
    }</div>
    <div class="favfoot"><button class="mini" id="favwipe">Delete all my favourites</button><span class="dimtx tiny">Removes every folder from your Discord account. <a href="privacy.html">Privacy Policy</a></span></div></div>`;
  }
  if (
    f.items.some(item => ['recipe', 'item', 'gear'].includes(item.t)) &&
    typeof CR !== 'undefined' &&
    !CR &&
    typeof loadCrafting === 'function'
  )
    loadCrafting().then(() => {
      if (current && current.v === 'favs') openView('favs', false);
    });
  const others = FAV.folders.filter(folder => folder.id !== f.id);
  const card = x => {
    const L = favLookup(x),
      key = x.t + '|' + x.id;
    const extra =
      x.t === 'gear'
        ? `${
            x.gem || x.p.length
              ? `<div class="iperks">${[x.gem, ...x.p]
                  .filter(Boolean)
                  .map(
                    entry =>
                      `<span${typeof gemTip === 'function' && gemTip(entry) ? ` class="gci" title="${esc(gemTip(entry))}"` : ''}>${typeof icoFor === 'function' && icoFor(entry) ? `<img class="ico" src="${icoFor(entry)}" alt="">` : ''}${esc(entry)}</span>`
                  )
                  .join('')}</div>`
              : ''
          }${x.ch ? `<div class="dimtx tiny">Charm: ${esc(x.ch)}</div>` : ''}`
        : x.t === 'route'
          ? `<canvas class="favrt" width="320" height="180" data-favrt="${esc(key)}" aria-label="Picture of the route"></canvas><div class="lbtns"><button class="mini" data-favrtpic="${esc(key)}">Download picture</button></div>`
        : x.t === 'abil'
          ? `<div class="iperks">${x.a.map(entry => `<span>${typeof icoFor === 'function' && icoFor(entry, x.w) ? `<img class="ico" src="${icoFor(entry, x.w)}" alt="">` : ''}${esc(entry)}</span>`).join('')}</div>`
          : '';
    return `<div class="card favitem" data-favgo="${esc(key)}">
      <div class="favch">${L.icon(44)}<div>${x.s && x.t !== 'abil' ? `<span class="favslot">${esc(favSlotName(x.s))}</span>` : ''}<div class="ct">${esc(L.name)}</div><div class="dimtx tiny">${esc(x.t === 'gear' || x.t === 'abil' ? (x.from ? 'From ' + x.from : FAV_T[x.t]) : FAV_T[x.t] + (L.meta ? ' · ' + L.meta : ''))}</div></div></div>
      ${extra}
      ${favGetHTML(x, key)}
      ${x.note ? `<div class="cs favnote">${esc(x.note)}</div>` : ''}
      <div class="favact">
        <button class="mini" data-favnote="${esc(key)}">&#9998; ${x.note ? 'Edit note' : 'Add a note'}</button>
        ${others.length ? `<select class="mini" data-favmove="${esc(key)}" aria-label="Move to another folder"><option value="">Move to&hellip;</option>${others.map(other => `<option value="${other.id}">${esc(other.name)}</option>`).join('')}</select>` : ''}
        <button class="mini" data-favrm="${esc(key)}">Remove</button></div></div>`;
  };
  const secs = FAV_SECT.map(([h, test, slots]) => {
    const items = f.items.filter(test);
    if (!items.length) return '';
    if (slots) items.sort((first, second) => slots.indexOf(first.s) - slots.indexOf(second.s));
    const empty = slots
      ? slots.filter(slot => !items.some(item => item.s === slot) && slot !== 'Shield' && slot !== 'Heartrune')
      : [];
    return `<section class="favsec"><h2>${esc(h)} <span class="seccnt">${items.length}</span></h2><div class="cards">${items.map(card).join('')}
      ${empty.map(entry => `<div class="card favempty"><span class="favslot">${esc(favSlotName(entry))}</span><span class="dimtx tiny">Empty. Favourite ${/^[AEIOU]/.test(entry) ? 'an' : 'a'} ${esc(entry.startsWith('Weapon') ? 'weapon' : favSlotName(entry).toLowerCase())} to fill it.</span></div>`).join('')}</div></section>`;
  }).join('');
  return `<div id="favview"><div class="crumb"><a href="#" class="wl" data-favall="1">&larr; All folders</a></div>
  <div class="favhead">${favIcon(f.icon, 64)}<div><h1>${esc(f.name)}</h1>${f.desc ? `<p class="lede">${esc(f.desc)}</p>` : ''}</div>
    <div class="lbtns"><button class="mini" id="favedit">&#9998; Edit folder</button><button class="mini" id="favdel">Delete folder</button></div></div>
  <div id="faveditbox" hidden class="slot lcard favnewbox">${favForm(f, 'Save changes')}</div>
  ${secs || `<p class="empty">Nothing here yet. Press &#9734; Favourite on an item, recipe, build card or page and tick “${esc(f.name)}”.</p>`}</div>`;
}
// Wire up the Favourites page.
function favsEvents() {
  const main = document.getElementById('favview');
  if (!main) return;
  const element = document.getElementById('favnew');
  if (element) {
    const box = document.getElementById('favnewbox');
    element.onclick = () => {
      box.hidden = !box.hidden;
      if (!box.hidden) box.querySelector('[data-fn]').focus();
    };
    favFormEvents(box, value => {
      const f = { id: favId(), ...value, made: Date.now(), items: [] };
      FAV.folders.push(f);
      favSave();
      renderPinMenu();
      FAVSEL = f.id;
      openView('favs', false);
      toast(`Made “${f.name}”`);
    });
  }
  const wipe = document.getElementById('favwipe');
  if (wipe)
    wipe.onclick = async () => {
      if (!wipe.dataset.sure) {
        wipe.dataset.sure = 1;
        wipe.classList.add('danger');
        wipe.textContent = 'Click again to delete all ' + FAV.folders.length + ' folders for good';
        return;
      }
      wipe.disabled = true;
      clearTimeout(FAVTIMER);
      try {
        await favApi({ op: 'del' });
        FAV = { folders: [] };
        LS.set('nw_favs_u_' + FAVUID, FAV);
        LS.del('nw_favs');
        renderPinMenu();
        openView('favs', false);
        toast('All your favourites are deleted');
      } catch (error) {
        wipe.disabled = false;
        toast("Couldn't delete them: " + error.message);
      }
    };
  const f = FAVSEL && favFolder(FAVSEL);
  if (!f) return;
  const find = key => f.items.find(item => item.t + '|' + item.id === key);
  // map route cards: draw each run on the map pictures (maproute.js)
  if (typeof mapRouteThumb === 'function')
    main.querySelectorAll('[data-favrt]').forEach(cv => {
      const x = find(cv.dataset.favrt);
      if (x && x.pts) mapRouteThumb(cv, x.pts);
    });
  const element2 = document.getElementById('faveditbox');
  document.getElementById('favedit').onclick = () => {
    element2.hidden = !element2.hidden;
  };
  favFormEvents(element2, value => {
    Object.assign(f, value);
    favSave();
    renderPinMenu();
    openView('favs', false);
    toast('Folder saved');
  });
  const del = document.getElementById('favdel');
  del.onclick = () => {
    if (del.dataset.sure) {
      FAV.folders = FAV.folders.filter(folder => folder !== f);
      favSave();
      renderPinMenu();
      FAVSEL = '';
      openView('favs', false);
      toast(`Deleted “${f.name}”`);
      return;
    }
    del.dataset.sure = 1;
    del.textContent = `Delete “${f.name}” and its ${f.items.length} favourites?`;
    del.classList.add('danger');
  };
  main.onclick = event => {
    const innerElement = event.target.closest('[data-favall]');
    if (innerElement) {
      event.preventDefault();
      event.stopPropagation();
      FAVSEL = '';
      openView('favs', false);
      return;
    }
    const element3 = event.target.closest('[data-favrm]');
    if (element3) {
      event.stopPropagation();
      const x = find(element3.dataset.favrm);
      f.items = f.items.filter(item => item !== x);
      favSave();
      renderPinMenu();
      openView('favs', false);
      toast('Removed');
      return;
    }
    const element4 = event.target.closest('[data-favcraft]');
    if (element4) {
      event.stopPropagation();
      const x = find(element4.dataset.favcraft);
      const S = x && favSource(x);
      if (!S || !S.craft) return;
      if (S.craft.id && CR && CR.byId[S.craft.id]) favOpenRecipe(S.craft.id);
      else craftItemByName(S.craft.name || '');
      return;
    }
    const rtpic = event.target.closest('[data-favrtpic]');
    if (rtpic) {
      // a saved map route: open it on the map and download its picture
      event.stopPropagation();
      const x = find(rtpic.dataset.favrtpic);
      if (x && typeof mapOpenRoute === 'function') mapOpenRoute(x, { picture: true });
      return;
    }
    const element5 = event.target.closest('[data-favfind]');
    if (element5) {
      event.stopPropagation();
      const x = find(element5.dataset.favfind);
      const S = x && favSource(x);
      if (S && S.it) favItemPop(S.it);
      return;
    }
    const element6 = event.target.closest('[data-favnote]');
    if (element6) {
      event.stopPropagation();
      const x = find(element6.dataset.favnote);
      const card = element6.closest('.card');
      if (card.querySelector('.favnoteed')) return;
      card
        .querySelector('.favact')
        .insertAdjacentHTML(
          'beforebegin',
          `<div class="favnoteed"><textarea class="pk" rows="3" maxlength="400" placeholder="Why it's here, e.g. craft with Refreshing + Sacred">${esc(x.note || '')}</textarea><div class="lbtns"><button class="mini go">Save note</button></div></div>`
        );
      const element8 = card.querySelector('.favnoteed');
      element8.onclick = innerEvent => innerEvent.stopPropagation();
      element8.querySelector('textarea').focus();
      element8.querySelector('button').onclick = () => {
        x.note = element8.querySelector('textarea').value.trim();
        favSave();
        openView('favs', false);
      };
      return;
    }
    if (event.target.closest('select,textarea,input,.favnoteed')) {
      event.stopPropagation();
      return;
    }
    const element7 = event.target.closest('[data-favgo]');
    if (element7) {
      const x = find(element7.dataset.favgo);
      if (x) favLookup(x).open();
    }
  };
  main.querySelectorAll('[data-favmove]').forEach(
    select =>
      (select.onchange = () => {
        const x = find(select.dataset.favmove),
          to = favFolder(select.value);
        if (!x || !to) return;
        const go = () => {
          favPop('Move to ' + to.name, '<p class="dimtx">Checking the folder&hellip;</p>');
          favAdd(to, [{ ...x, s: x.t === 'item' && x.s && x.s.startsWith('Weapon') ? 'Weapon' : x.s }], n => {
            if (n >= 0) {
              f.items = f.items.filter(item => item !== x);
              favSave();
              toast(`Moved to ${to.name}`);
            }
            favClose();
            renderPinMenu();
            openView('favs', false);
          });
        };
        go();
      })
  );
}

/* ================= ideas and problem reports =================
   Anyone logged in with Discord can send one. The helper (/feedback) posts it to a Discord channel webhook
   and keeps it for the owner, who sees and sorts them on the Admin page. */

/* =====================================================================================================
   feedback.js - the "Ideas and problems" form, the owner's feedback inbox in Admin, and the changelog.
   Messages go to the helper worker (/feedback).
   Screenshots: up to 3 per message, pasted (Ctrl+V), dragged in or chosen from a folder. Each one is redrawn in the browser
   (fbShrink) to at most 1600px and about 600 KB, which also removes hidden photo data such as location. Only the owner
   can see them (Admin > Ideas and problems > Show screenshots); the helper keeps them for 90 days.
   Last edited: 2026/12/12 19:41 - an 'Ideas & bugs' button in the header next to Log in (fbHeadButton) opens the form from any page. Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 30 Nov 2026 - screenshots on ideas and problem reports (paste, drag or choose files).
   ===================================================================================================== */

let FB = { kind: 'idea', page: '', sent: false, imgs: [] }; // imgs: screenshots waiting to be sent (data: URLs)
const FB_MAXIMG = 3,
  FB_IMGBYTES = 600e3; // the helper refuses pictures over 900 KB; this leaves room
let FBLIST = null,
  FBERR = '',
  FBFILT = { kind: '', status: 'open' };
const FB_STATUS = { new: 'New', planned: 'Planned', done: 'Done', closed: 'Closed' };

// Send a request to the worker's /feedback endpoint.
async function fbApi(body) {
  const response = await fetch(CFG.worker + '/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (response.status === 401) {
    LS.del('nw_discord');
    if (typeof renderAcct === 'function') renderAcct();
  }
  if (!response.ok) throw new Error(d.error || 'error ' + response.status);
  return d;
}
/* open the form, remembering which page you came from */
function openFeedback(kind) {
  FB.kind = kind === 'problem' ? 'problem' : 'idea';
  FB.sent = false;
  FB.imgs = [];
  FB.page =
    current && current.kind === 'note'
      ? location.href.split('?')[0]
      : current && current.kind === 'view' && current.v !== 'feedback'
        ? location.href.split('?')[0]
        : FB.page;
  document.querySelectorAll('.drop').forEach(element => element.classList.remove('open'));
  openView('feedback');
}
document.addEventListener(
  'click',
  event => {
    const element = event.target.closest('[data-fbopen]');
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    openFeedback(element.dataset.fbopen);
  },
  true
);

// A "Feedback" button in the header, next to Log in, on every page (opens the Ideas and problems form).
function fbHeadButton() {
  const acct = document.getElementById('acct');
  if (!acct || document.getElementById('fbhead')) return;
  const b = document.createElement('button');
  b.id = 'fbhead';
  b.className = 'fbhead';
  b.type = 'button';
  b.dataset.fbopen = 'idea';
  b.title = 'Send an idea or report a problem';
  b.setAttribute('aria-label', 'Send an idea or report a problem');
  b.innerHTML = '<span aria-hidden="true">&#128161;</span><span class="fbhl"> Ideas &amp; bugs</span>';
  acct.parentNode.insertBefore(b, acct);
}
fbHeadButton();
document.addEventListener('DOMContentLoaded', fbHeadButton);

// Draw the Ideas and problems page.
function viewFeedback() {
  const u = typeof dUser === 'function' && CFG.worker ? dUser() : null;
  const head = `<h1>Ideas and problems</h1>
    <p class="lede">Got an idea for the vault, or spotted something wrong? Send it here and it goes straight to the site owner.</p>`;
  if (!CFG.worker) return head + `<p class="bad">Sending isn't set up on this copy of the site.</p>`;
  if (!u)
    return (
      head +
      `<div class="favlogin"><p>You need to be logged in with Discord to send ideas and reports. It shows the owner who sent it, so they can reply, and it keeps spam out.</p>
    <a class="dbtn" href="${esc(loginHref())}" data-fblogin="1">Log in with Discord</a></div>`
    );
  if (FB.sent)
    return (
      head +
      `<div class="slot lcard fbdone"><h2>Thanks, ${esc(u.name)}!</h2><p>Your ${FB.kind === 'problem' ? 'report' : 'idea'} has been sent to the site owner.</p>
    <div class="lbtns"><button class="mini go" data-fbopen="idea">Send another idea</button><button class="mini" data-fbopen="problem">Report a problem</button></div></div>`
    );
  return (
    head +
    `<div class="slot lcard fbform">
    <div class="fbkinds" role="radiogroup" aria-label="What are you sending?">
      <button class="fbkind ${FB.kind === 'idea' ? 'on' : ''}" data-fbk="idea" role="radio" aria-checked="${FB.kind === 'idea'}"><b>&#128161; An idea</b><span>Something to add or improve</span></button>
      <button class="fbkind ${FB.kind === 'problem' ? 'on' : ''}" data-fbk="problem" role="radio" aria-checked="${FB.kind === 'problem'}"><b>&#128030; A problem</b><span>Something broken, wrong or out of date</span></button></div>
    <label class="lof"><span>Title</span><input id="fbt" class="pk" maxlength="100" placeholder="${FB.kind === 'problem' ? 'e.g. The Hive of Gorgons boss table shows the wrong weakness' : 'e.g. Add a timer for respawning bosses'}"></label>
    <label class="lof"><span>Details</span><textarea id="fbb" class="pk" rows="6" maxlength="2000" placeholder="${FB.kind === 'problem' ? 'What happened, and what did you expect? Which item, build or page?' : 'What would it do, and how would you use it?'}"></textarea></label>
    <div class="fbshots" id="fbshots">
      <div class="fbdrop">&#128206; <b>Screenshots</b> <span>paste one (Ctrl+V), drag them here, or</span> <button type="button" class="mini" id="fbpick">choose files</button>
        <span class="dimtx tiny">Up to ${FB_MAXIMG}. Only the site owner sees them.</span></div>
      <input type="file" id="fbfile" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden>
      <div class="fbthumbs" id="fbthumbs">${fbThumbsHTML()}</div></div>
    ${FB.page ? `<label class="amon"><input type="checkbox" id="fbp" checked> Include the page I was on <span class="dimtx tiny">${esc(decodeURIComponent(FB.page.replace(/^https?:\/\/[^/]+\/?/, '')).slice(0, 80) || 'home')}</span></label>` : ''}
    <div class="lbtns"><button class="mini go" id="fbsend">Send to the site owner</button><span class="dimtx tiny">Sent as ${esc(u.name)}. See the <a href="privacy.html">Privacy Policy</a>.</span></div></div>`
  );
}
// The screenshots waiting to be sent, each with a remove button.
function fbThumbsHTML() {
  return FB.imgs
    .map((img, index) => `<figure class="fbthumb"><img src="${img}" alt="Screenshot ${index + 1}"><button type="button" class="mini" data-fbrm="${index}" aria-label="Remove screenshot ${index + 1}">&times;</button></figure>`)
    .join('');
}
// Redraw the thumbnails only (so whatever you've typed stays put).
function fbThumbsDraw() {
  const target = document.getElementById('fbthumbs');
  if (!target) return;
  target.innerHTML = fbThumbsHTML();
  target.querySelectorAll('[data-fbrm]').forEach(
    button =>
      (button.onclick = () => {
        FB.imgs.splice(+button.dataset.fbrm, 1);
        fbThumbsDraw();
      })
  );
}
// Load a picture file so it can be redrawn.
function fbLoadImg(file) {
  return new Promise((ok, bad) => {
    const u = URL.createObjectURL(file),
      image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(u);
      ok(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(u);
      bad(new Error("that file isn't a picture this browser can read"));
    };
    image.src = u;
  });
}
// Make a screenshot small enough to send: at most 1600px on its longest side, about 600 KB, WebP (JPEG if the browser
// can't make WebP). Redrawing it also drops hidden photo data (camera, location).
async function fbShrink(file) {
  if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) throw new Error('only PNG, JPEG, WebP or GIF pictures');
  if (file.size > 20e6) throw new Error('that picture is over 20 MB');
  const image = await fbLoadImg(file);
  let max = 1600,
    q = 0.85,
    out = '';
  for (let key = 0; key < 7; key++) {
    const scale = Math.min(1, max / Math.max(image.naturalWidth, image.naturalHeight)),
      checkbox = document.createElement('canvas');
    checkbox.width = Math.max(1, Math.round(image.naturalWidth * scale));
    checkbox.height = Math.max(1, Math.round(image.naturalHeight * scale));
    checkbox.getContext('2d').drawImage(image, 0, 0, checkbox.width, checkbox.height);
    out = checkbox.toDataURL('image/webp', q);
    if (!out.startsWith('data:image/webp')) out = checkbox.toDataURL('image/jpeg', q);
    if (out.length * 0.75 <= FB_IMGBYTES) return out;
    q = Math.max(0.5, q - 0.1);
    max = Math.round(max * 0.82);
  }
  return out;
}
// Add pictures from a paste, a drop or the file picker (up to the limit).
async function fbAddFiles(files) {
  const list = [...files].filter(file => file && /^image\//.test(file.type));
  if (!list.length) return;
  for (const entry of list) {
    if (FB.imgs.length >= FB_MAXIMG) {
      toast(`Up to ${FB_MAXIMG} screenshots`);
      break;
    }
    try {
      FB.imgs.push(await fbShrink(entry));
    } catch (error) {
      toast("Couldn't add " + (entry.name || 'that picture') + ': ' + error.message);
    }
  }
  fbThumbsDraw();
}
// Pasting a picture anywhere on the Ideas and problems page adds it (text pastes work as normal).
document.addEventListener('paste', event => {
  if (!(current && current.kind === 'view' && current.v === 'feedback') || !document.getElementById('fbshots')) return;
  const files = [...((event.clipboardData && event.clipboardData.items) || [])]
    .filter(index => index.kind === 'file' && /^image\//.test(index.type))
    .map(index => index.getAsFile());
  if (!files.length) return;
  event.preventDefault();
  fbAddFiles(files);
});
// Wire up the feedback form.
function feedbackEvents() {
  const popup = document.getElementById('main');
  popup.querySelectorAll('[data-fbk]').forEach(
    button =>
      (button.onclick = () => {
        const title = document.getElementById('fbt').value,
          d = document.getElementById('fbb').value;
        FB.kind = button.dataset.fbk;
        openView('feedback', false);
        document.getElementById('fbt').value = title;
        document.getElementById('fbb').value = d;
      })
  );
  // screenshots: choose files, drag and drop
  const pick = document.getElementById('fbpick'),
    file = document.getElementById('fbfile'),
    zone = document.getElementById('fbshots');
  if (pick && file) {
    pick.onclick = () => file.click();
    file.onchange = () => {
      fbAddFiles(file.files);
      file.value = '';
    };
  }
  if (zone) {
    zone.ondragover = event => {
      event.preventDefault();
      zone.classList.add('drag');
    };
    zone.ondragleave = () => zone.classList.remove('drag');
    zone.ondrop = event => {
      event.preventDefault();
      zone.classList.remove('drag');
      fbAddFiles(event.dataTransfer.files);
    };
  }
  fbThumbsDraw();
  const element = popup.querySelector('[data-fblogin]');
  if (element) element.addEventListener('click', () => LS.set('nw_after_login', 'feedback'));
  const select = document.getElementById('fbsend');
  if (!select) return;
  select.onclick = async () => {
    const title = document.getElementById('fbt').value.trim(),
      body = document.getElementById('fbb').value.trim(),
      innerElement = document.getElementById('fbp');
    if (title.length < 3) {
      document.getElementById('fbt').focus();
      return toast('Give it a short title');
    }
    select.disabled = true;
    select.textContent = 'Sending…';
    try {
      await fbApi({ op: 'send', kind: FB.kind, title, body, page: innerElement && innerElement.checked ? FB.page : '', imgs: FB.imgs });
      FB.sent = true;
      FB.imgs = [];
      openView('feedback', false);
    } catch (error) {
      select.disabled = false;
      select.textContent = 'Send to the site owner';
      toast("Couldn't send it: " + error.message);
    }
  };
}

/* ---------- Admin page tab ---------- */
async function fbLoad() {
  FBERR = '';
  try {
    FBLIST = (await fbApi({ op: 'list' })).items || [];
  } catch (error) {
    FBERR = error.message;
    FBLIST = [];
  }
  if (current && current.v === 'admin' && ADMTAB === 'feedback') openView('admin', false);
}
// How many feedback messages are still new (for the Admin badge).
const fbNewCount = () => (FBLIST ? FBLIST.filter(report => report.status === 'new').length : 0);
// Owner: the feedback inbox.
function fbAdminHTML() {
  if (FBLIST === null) {
    fbLoad();
    return '<p class="dimtx">Loading ideas and reports&hellip;</p>';
  }
  if (FBERR)
    return `<p class="bad">Couldn't load them: ${esc(FBERR)}</p><button class="mini" id="fbref">&#8635; Try again</button>`;
  const open = x => x.status === 'new' || x.status === 'planned';
  const list = FBLIST.filter(
    report =>
      (!FBFILT.kind || report.kind === FBFILT.kind) &&
      (FBFILT.status === 'all' || (FBFILT.status === 'open' ? open(report) : report.status === FBFILT.status))
  );
  const chip = (key, value, l) =>
    `<button class="chip ${FBFILT[key] === value ? 'on' : ''}" data-fbf="${key}" data-v="${value}">${l}</button>`;
  return `<p class="dimtx">Ideas and problem reports people sent from the site. Each one was also posted to your Discord feedback channel.</p>
  <div class="filters" data-h="Show"><div class="frow"><span class="fl">Type</span>${chip('kind', '', 'All')}${chip('kind', 'idea', '&#128161; Ideas')}${chip('kind', 'problem', '&#128030; Problems')}</div>
    <div class="frow"><span class="fl">Status</span>${chip('status', 'open', 'Open')}${chip('status', 'new', 'New')}${chip('status', 'planned', 'Planned')}${chip('status', 'done', 'Done')}${chip('status', 'closed', 'Closed')}${chip('status', 'all', 'All')}</div></div>
  <div class="presetbar"><button class="mini" id="fbref">&#8635; Refresh</button><span class="count">${list.length} of ${FBLIST.length}</span></div>
  ${
    list
      .map(
        entry => `<div class="locard fbitem ${entry.kind}"><div class="fbmain">
      <div class="fbtop"><span class="fbtag ${entry.kind}">${entry.kind === 'problem' ? '&#128030; Problem' : '&#128161; Idea'}</span><b>${esc(entry.title)}</b></div>
      ${entry.body ? `<div class="fbbody">${esc(entry.body)}</div>` : ''}
      ${entry.imgs ? `<div class="fbimgs" data-fbimgs="${esc(entry.id)}">${FBIMG[entry.id] ? FBIMG[entry.id].map((innerEntry, index) => `<button type="button" class="fbimgbtn" data-fbbig="${esc(entry.id)}:${index}" aria-label="Open screenshot ${index + 1}"><img src="${innerEntry}" alt=""></button>`).join('') : `<button class="mini" data-fbshow="${esc(entry.id)}" data-n="${entry.imgs}">&#128206; Show ${entry.imgs} screenshot${entry.imgs === 1 ? '' : 's'}</button>`}</div>` : ''}
      <div class="dimtx tiny">From ${esc((entry.by && entry.by.name) || 'someone')} (@${esc((entry.by && entry.by.user) || '')}) &middot; ${new Date(entry.at).toLocaleString()}${entry.page ? ` &middot; <a href="${esc(entry.page)}">the page they were on</a>` : ''}</div></div>
    <div class="lobtns"><select class="mini" data-fbst="${esc(entry.id)}" aria-label="Status">${Object.entries(
      FB_STATUS
    )
      .map(([key, value]) => `<option value="${key}" ${entry.status === key ? 'selected' : ''}>${value}</option>`)
      .join('')}</select>
      <button class="mini" data-fbdel="${esc(entry.id)}">Delete</button></div></div>`
      )
      .join('') || '<p class="empty">Nothing here.</p>'
  }`;
}
const FBIMG = {}; // screenshots loaded in the inbox, by report id
// Owner: a screenshot full size, over the page (click or Escape closes it).
function fbBig(src) {
  const option = document.createElement('div');
  option.className = 'fbbig';
  option.setAttribute('role', 'dialog');
  option.setAttribute('aria-label', 'Screenshot');
  option.innerHTML = `<img src="${src}" alt="Screenshot"><button class="mini" aria-label="Close">&times;</button>`;
  const close = () => {
    option.remove();
    removeEventListener('keydown', key);
  };
  const key = e => e.key === 'Escape' && close();
  option.onclick = close;
  addEventListener('keydown', key);
  document.body.appendChild(option);
}
// Owner: buttons in the feedback inbox (mark done, delete, reply).
function fbAdminEvents() {
  const popup = document.getElementById('main');
  popup.querySelectorAll('[data-fbshow]').forEach(
    button =>
      (button.onclick = async () => {
        const id = button.dataset.fbshow,
          n = +button.dataset.n;
        button.disabled = true;
        button.textContent = 'Loading…';
        try {
          const out = [];
          for (let index = 0; index < n; index++) {
            const reply = await fbApi({ op: 'img', id, n: index });
            if (reply.data) out.push(reply.data);
          }
          FBIMG[id] = out;
          if (!out.length) toast('Those screenshots have expired (they are kept for 90 days)');
        } catch (error) {
          toast("Couldn't load them: " + error.message);
        }
        openView('admin', false);
      })
  );
  popup.querySelectorAll('[data-fbbig]').forEach(
    button =>
      (button.onclick = () => {
        const [id, index] = button.dataset.fbbig.split(':');
        fbBig(FBIMG[id][+index]);
      })
  );
  const row = document.getElementById('fbref');
  if (row)
    row.onclick = () => {
      FBLIST = null;
      openView('admin', false);
    };
  popup.querySelectorAll('[data-fbf]').forEach(
    button =>
      (button.onclick = () => {
        FBFILT[button.dataset.fbf] = button.dataset.v;
        openView('admin', false);
      })
  );
  popup.querySelectorAll('[data-fbst]').forEach(
    select =>
      (select.onchange = async () => {
        const x = FBLIST.find(report => report.id === select.dataset.fbst);
        try {
          await fbApi({ op: 'status', id: x.id, status: select.value });
          x.status = select.value;
          toast('Marked ' + FB_STATUS[select.value].toLowerCase());
          openView('admin', false);
        } catch (error) {
          toast("Couldn't change it: " + error.message);
        }
      })
  );
  popup.querySelectorAll('[data-fbdel]').forEach(
    button =>
      (button.onclick = async () => {
        if (!button.dataset.sure) {
          button.dataset.sure = 1;
          button.textContent = 'Delete for good?';
          button.classList.add('danger');
          return;
        }
        try {
          await fbApi({ op: 'del', id: button.dataset.fbdel });
          FBLIST = FBLIST.filter(report => report.id !== button.dataset.fbdel);
          toast('Deleted');
          openView('admin', false);
        } catch (error) {
          toast("Couldn't delete it: " + error.message);
        }
      })
  );
}

/* ---------- Changelog: every website update that went live (kept by the helper, admins only) ---------- */
let CLTXT = null,
  CLERR = '';
/* admins = the site owner, plus anyone with an editor role */
function clAdmin() {
  return !!(
    (typeof OWNER !== 'undefined' && OWNER && OWNER.owner) ||
    (typeof ED !== 'undefined' && ED.roles && ED.roles.length)
  );
}
// Draw the changelog page.
function viewChangelog() {
  if (
    !clAdmin() &&
    typeof dUser === 'function' &&
    dUser() &&
    (typeof OWNER === 'undefined' || OWNER === null || (typeof ED !== 'undefined' && ED.loading))
  )
    return '<h1>Changelog</h1><p class="dimtx">Checking your access&hellip;</p>';
  if (!clAdmin())
    return '<h1>Changelog</h1><p class="lede">The changelog is only for the site\'s admins. Log in with Discord on an admin or editor account to see it.</p>';
  if (CLTXT === null) {
    edApi({ op: 'changelog' })
      .then(result => {
        CLTXT = result.text || '';
      })
      .catch(e => {
        CLTXT = '';
        CLERR = e.message;
      })
      .finally(() => {
        if (current && current.v === 'changelog') openView('changelog', false);
      });
    return '<h1>Changelog</h1><p class="dimtx">Loading&hellip;</p>';
  }
  const body = CLTXT.replace(/^(?:New World|Azoth) Vault changelog\n=+\n[^\n]*\n+/, '').trim();
  const blocks = body
    ? body
        .split(/\n\s*\n/)
        .map(line => line.split('\n'))
        .filter(line => line[0].trim())
    : [];
  return `<h1>Changelog</h1>
  <p class="lede">Every update to the website that went live, newest first: edits by the site owner and approved updates from editors. Only admins and editors can see this page.</p>
  ${CLERR ? `<p class="bad">Couldn't load the changelog: ${esc(CLERR)}</p>` : ''}
  ${
    blocks.length
      ? `<div class="cl">${blocks
          .map(block => {
            const match = block[0].match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC\s+(.*)$/);
            const when = match ? new Date(match[1] + 'T' + match[2] + ':00Z') : null;
            return `<div class="clrow"><div class="clwhen">${when ? `${esc(when.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }))}<span>${esc(when.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }))}</span>` : ''}</div>
        <div class="clwhat"><b>${esc(match ? match[3] : block[0])}</b>${block
          .slice(1)
          .map(
            entry =>
              `<div class="${/^\s*\+\d+ \/ -\d+ lines/.test(entry) ? 'clstat' : 'dimtx'}">${esc(entry.trim())}</div>`
          )
          .join('')}</div></div>`;
          })
          .join('')}</div>`
      : '<p class="empty">Nothing yet. Updates appear here as soon as they go live.</p>'
  }`;
}

/* ================= editors: people with a role suggest updates in their own area =================
   Roles and areas live in the helper (ROLE_AREAS). Suggestions wait on the owner's Admin page; once approved
   they're saved into custom.json like the owner's own edits. Every suggestion is checked here as you type,
   then again by the helper when it's sent, and again when it's approved. */

/* =====================================================================================================
   editor.js - the in-site note editor for trusted editors. Edits are sent to the helper worker as
   proposals, checked (edCheck), shown as a diff (edDiff) and approved or rejected by the owner in Admin.
   Editor roles and which folders each role may edit are managed in edRolesHTML.
   Last edited: 2026/12/12 17:52 - editors with the Game data area get the item sheet (EDV.mode 'data'); Game data/ is offered as a role area; 'data' updates show their changes and approve as 'Approve and save'. Before that, 2026/12/07 19:22 - pages editors send can be up to 200,000 characters (was 60,000). Before that, 2026/12/07 19:18 - the safety check allows the site's own invisible guide watermark (GUIDE_WM), so the 102 guides that carry it can be edited. Before that, 2026/12/07 19:12 - Rename (new name waits for the owner; old name keeps working; Undo the rename), Suggest a change on pages editors added too, and the edit form can open with text from the loadout builder (EDV.prefill, edCanSuggestBuild). Before that, 2026/12/07 19:04 - Suggest a change and Ask to remove sit together on the right of each page row (.edbtns). Before that, 2026/12/07 18:55 - editors can ask to remove a page in their area (Ask to remove, with a reason); it waits on Admin like other updates, Approve and remove hides it, Restore the page puts it back (edPageRow, edKindLabel; needs helper Version 29). Before that, 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

const ED_AREAS_ALL = {
  builds: ['Builds/'],
  crafting: ['6 Crafting/', '1 References/Game Data/', '1 References/Housing/']
};
const ED_NAMES = { builds: 'Builds', crafting: 'Crafting & materials' };
let ED = { roles: [], areas: {}, names: {}, uid: null, loading: false };
let EDDEFS = null,
  EDDEFS_DIRTY = false;
// Readable name for an editor role.
const edRoleName = r =>
  (EDDEFS && EDDEFS[r] && EDDEFS[r].name) || (ED.names && ED.names[r]) || ED_NAMES[r] || r;
/* the owner sees the editors' page inside their own Admin page (tab "Suggest a change"); editors get it as their Admin page */
function edGo(push) {
  if (edIsOwner()) {
    ADMTAB = 'suggest';
    LS.set('nw_admtab', 'suggest');
    openView('admin', push);
  } else openView('editor', push);
}
// The page currently open, if the editor can work on it.
const edHere = () =>
  current &&
  current.kind === 'view' &&
  (current.v === 'editor' || (current.v === 'admin' && ADMTAB === 'suggest'));
let EDV = { mode: 'home', path: '', mine: null, q: '' };
let EDP = null,
  EDPERR = '',
  EDPF = 'pending',
  EDROLES = null;

/* ---------- who you are ---------- */
async function edApi(body) {
  const response = await fetch(CFG.worker + '/editor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (!response.ok) throw Object.assign(new Error(d.error || 'error ' + response.status), { status: response.status, bad: d.bad });
  return d;
}
// Load the editor's roles and areas once you're logged in.
function edEnsure() {
  const u = typeof dUser === 'function' && CFG.worker ? dUser() : null;
  if (!u) {
    ED = { roles: [], areas: {}, names: {}, uid: null, loading: false };
    return;
  }
  if (ED.uid === u.id || ED.loading) return;
  ED.loading = true;
  const c = LS.get('nw_ed_' + u.id, null);
  if (c) {
    ED.roles = c.roles || [];
    ED.areas = c.areas || {};
    ED.names = c.names || {};
  }
  edApi({ op: 'me' })
    .then(result => {
      ED = { roles: result.roles || [], areas: result.areas || {}, names: result.names || {}, uid: u.id, loading: false };
      LS.set('nw_ed_' + u.id, { roles: ED.roles, areas: ED.areas, names: ED.names });
      topnav();
      if (current && current.kind === 'view' && current.v === 'editor')
        openView(ED.roles.length ? 'editor' : 'admin', false);
      else if (edHere()) openView('admin', false);
      else if (current && current.kind === 'view' && current.v === 'changelog') openView('changelog', false);
    })
    .catch(() => {
      ED.loading = false;
      ED.uid = u.id;
      if (edHere()) openView(current.v, false);
    });
}
// True for the site owner.
const edIsOwner = () => !!(typeof OWNER !== 'undefined' && OWNER && OWNER.owner);
// Which editor role covers a page path.
const edAreaOf = path => ED.roles.find(role => (ED.areas[role] || []).some(entry => path.startsWith(entry)));
// Can the logged-in user edit this page?
const edCanEdit = name => {
  const notePath = NAMES[name];
  // vault pages, and pages editors added (custom pages with an author); not the owner's own "My Pages"
  return !!(notePath && (!META[notePath].custom || META[notePath].by) && ED.roles.length && !edIsOwner() && edAreaOf(notePath));
};
// Can the logged-in editor (or the owner) suggest the builder's loadout as an update to this build note?
const edCanSuggestBuild = name => {
  const notePath = name && NAMES[name];
  return !!(notePath && (!META[notePath].custom || META[notePath].by) && ED.roles.length && edAreaOf(notePath));
};

/* the same safety check the helper runs, so problems show while you type */
const ED_OK_TAGS = ['br', 'sub', 'sup', 'b', 'i', 'u', 'kbd', 'mark', 'small'];
const ED_SITES = [
  'azothvault.com',
  'nwdb.info',
  'newworld.com',
  'youtube.com',
  'youtu.be',
  'twitch.tv',
  'discord.com',
  'discord.gg',
  'github.com',
  'reddit.com',
  'icy-veins.com',
  'aoeah.com',
  'iggm.com',
  'gamesfuze.com',
  'mein-mmo.de',
  'nw-buddy.de',
  'gaming.tools',
  'pages.dev'
];
// Safety checks on a proposed edit (links, secrets, size ...). Returns a list of problems.
// The invisible watermark the site puts in every guide's text (zero-width characters, see find-marker.py).
const GUIDE_WM = '\u2060' + '\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200b\u200c\u200c\u200c\u200c\u200c\u200c\u200b\u200b\u200c' + '\u2060';
function edCheck(body, title, orig) {
  const bad = [],
    warn = [];
  if (!body.trim()) bad.push('The page is empty');
  // longest page an editor can send (the helper checks the same number: PAGE_MAX in worker.js)
  if (body.length > 200000) bad.push('The page is too long (over 200,000 characters)');
  if (title != null && !/^[A-Za-z0-9 '’&()+,.:!?-]{3,80}$/.test(title))
    bad.push('The title can only use letters, numbers, spaces and simple punctuation (3 to 80 characters)');
  // the site's own invisible guide watermark (see find-marker.py) is allowed; any other hidden character is not
  if (/[\u202A-\u202E\u2066-\u2069\u200B-\u200F\u2028\u2029\uFEFF]/.test(body.split(GUIDE_WM).join('') + (title || '')))
    bad.push('It contains hidden or direction-changing characters');
  if (/(javascript|vbscript|livescript)\s*:|data\s*:\s*text\/html/i.test(body))
    bad.push('It contains a script link');
  if (/<[^>]*\son[a-z]+\s*=/i.test(body)) bad.push('It contains HTML event code');
  const tags = [...body.matchAll(/<\s*\/?\s*([a-zA-Z][\w-]*)/g)]
    .map(entry => entry[1].toLowerCase())
    .filter(entry => !ED_OK_TAGS.includes(entry));
  if (tags.length)
    bad.push(
      `It contains HTML that isn't allowed (${[...new Set(tags)]
        .slice(0, 5)
        .map(entry => '<' + entry + '>')
        .join(', ')}). Use Markdown instead.`
    );
  const hosts = [...body.matchAll(/https?:\/\/([^\s/)\]>"']+)/gi)].map(entry =>
    entry[1].toLowerCase().replace(/^www\./, '')
  );
  const odd = [...new Set(hosts.filter(host => !ED_SITES.some(entry => host === entry || host.endsWith('.' + entry))))];
  if (odd.length)
    warn.push(
      'Links to sites not on the usual list: ' + odd.slice(0, 6).join(', ') + '. The owner will check these.'
    );
  if (orig && body.length < orig.length * 0.4) warn.push('This removes more than half of the page.');
  return { bad, warn };
}

/* ---------- line-by-line differences, for the owner's review ---------- */
function edDiff(a, b) {
  const parts = a.split('\n'),
    parts2 = b.split('\n'),
    n = parts.length,
    m = parts2.length;
  if (n * m > 4e6)
    return [
      { t: '-', s: '(too big to compare line by line)' },
      { t: '+', s: '(see Preview)' }
    ];
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let index2 = n - 1; index2 >= 0; index2--)
    for (let innerInnerIndex = m - 1; innerInnerIndex >= 0; innerInnerIndex--)
      L[index2][innerInnerIndex] = parts[index2] === parts2[innerInnerIndex] ? L[index2 + 1][innerInnerIndex + 1] + 1 : Math.max(L[index2 + 1][innerInnerIndex], L[index2][innerInnerIndex + 1]);
  const out = [];
  let index = 0,
    innerIndex = 0;
  while (index < n && innerIndex < m) {
    if (parts[index] === parts2[innerIndex]) {
      out.push({ t: ' ', s: parts[index] });
      index++;
      innerIndex++;
    } else if (L[index + 1][innerIndex] >= L[index][innerIndex + 1]) out.push({ t: '-', s: parts[index++] });
    else out.push({ t: '+', s: parts2[innerIndex++] });
  }
  while (index < n) out.push({ t: '-', s: parts[index++] });
  while (innerIndex < m) out.push({ t: '+', s: parts2[innerIndex++] });
  return out;
}
// Show the differences between the old and new text, coloured.
function edDiffHTML(a, b) {
  const d = edDiff(a, b),
    keep = new Set();
  d.forEach((entry, index) => {
    if (entry.t !== ' ') for (let z = index - 2; z <= index + 2; z++) keep.add(z);
  });
  let html = '',
    skip = 0;
  const flush = () => {
    if (skip) {
      html += `<div class="dl dsk">&hellip; ${skip} unchanged line${skip === 1 ? '' : 's'}</div>`;
      skip = 0;
    }
  };
  d.forEach((entry, index) => {
    if (entry.t === ' ' && !keep.has(index)) {
      skip++;
      return;
    }
    flush();
    html += `<div class="dl ${entry.t === '+' ? 'dadd' : entry.t === '-' ? 'ddel' : ''}"><span>${entry.t === '+' ? '+' : entry.t === '-' ? '&minus;' : ''}</span>${esc(entry.s) || '&nbsp;'}</div>`;
  });
  flush();
  const adds = d.filter(entry => entry.t === '+').length,
    dels = d.filter(entry => entry.t === '-').length;
  return { html: `<div class="ddiff">${html || '<div class="dl dsk">No changes</div>'}</div>`, adds, dels };
}

/* ---------- instructions to paste into Claude (or another assistant) ---------- */
function edAIPrompt(isNew, path, title, body) {
  const isBuild = path.startsWith('Builds');
  const names = Object.keys(META)
    .filter(key => !META[key].custom && (edAreaOf(key) || /^1 References\//.test(key)))
    .map(key => META[key].name)
    .sort();
  return `I'm editing a page for the Azoth Vault, a fan website for New World: Aeternum (Season 10). ${isNew ? `Write a new page called "${title || '(page name)'}" for the folder "${path}".` : 'Rewrite the page below with my changes.'} Give me back ONLY the finished page, in one markdown code block, ready to paste.

My changes: [DESCRIBE WHAT YOU WANT ADDED OR CHANGED HERE]

The website rejects anything that breaks these rules, so follow them exactly:
- Markdown only, with no HTML. The only tags allowed are <br>, <sub>, <sup>, <b>, <i>, <u>, <kbd>, <mark> and <small>. No scripts, iframes, images or styles.
- Link to other vault pages as [[Page Name]], or [[Page Name|shown text]], using only names from the list at the end. Link to websites as [text](https://...), https only.
- One "# Title" line at the top, "##" for sections and "###" for sub-sections.
- Tables use pipes, with a header row and a |---| row under it.
- Tips and warnings use Obsidian callouts: "> [!info]", "> [!tip]" or "> [!warning]" on the first line.
- UK spelling. Write item, perk, gem, ability and set names exactly as they are in the game. Don't make up numbers: if you're not sure of a value, say so.
- Keep everything I didn't ask to change.${
    isBuild
      ? `
- Keep the "## Quick reference" table (columns: Item | Detail) with rows called Role, Modes, Armor and Attributes. The site's Build browser reads them.
- A "## Full loadout" section has a table with exactly these columns: Slot | Item | Type | Gem | Perk 1 | Perk 2 | Perk 3 | Charm. Slots are named Weapon 1, Weapon 2, Shield (only if used), Helmet, Chest, Gloves, Pants, Boots, Amulet, Ring, Earring, Heartrune. Write "Crafted legendary" as the Item for crafted gear and "–" for an empty cell. Type is the weapon (e.g. Hatchet) or the armour weight (Light, Medium, Heavy).
- Under it: "### Abilities" (Weapon | Ability 1 | Ability 2 | Ability 3), "### Attributes" (Strength | Dexterity | Intelligence | Focus | Constitution, then one row of numbers) and "### Skill trees" (Weapon | Tree | Points | Nodes, with nodes separated by commas). The site builds the loadout and draws the skill trees from these tables.`
      : ''
  }${
    isNew && isBuild
      ? `
- Start the page with this front matter, filled in:
---
tags: [new-world, builds, <mode, e.g. pve or pvp or open-world>, <weapon 1>, <weapon 2>]
---`
      : ''
  }

Vault pages you can link to: ${names.join(', ')}

${isNew ? 'Here is my rough draft (it may be empty):' : 'Here is the page as it is now:'}
\`\`\`markdown
${body}
\`\`\``;
}

/* ---------- the Editor page ---------- */
function edFolders() {
  const out = new Set();
  ED.roles.forEach(role =>
    (ED.areas[role] || []).forEach(entry => {
      out.add(entry.replace(/\/$/, ''));
      Object.keys(META).forEach(key => {
        if (key.startsWith(entry) && !META[key].custom) {
          const f = key.split('/').slice(0, -1).join('/');
          if (f) out.add(f);
        }
      });
    })
  );
  return [...out].sort();
}
// The Admin heading and tabs used by the editor pages.
const edHead = lede =>
  `<h1>Admin</h1><p class="lede">${lede}</p><div class="admtabs"><button class="chip on">&#128221; Suggest a change</button></div>`;
// Draw the editor page (or embed it in Admin).
function viewEditor(embedded) {
  edEnsure();
  if (ED.loading && !ED.roles.length) return '<p class="dimtx">Loading&hellip;</p>';
  const u = typeof dUser === 'function' && CFG.worker ? dUser() : null;
  if (!u)
    return `<h1>Admin</h1>${typeof favLoginBox === 'function' ? favLoginBox('Log in with Discord to suggest updates.') : ''}`;
  if (!ED.roles.length)
    return `<h1>Admin</h1><p class="lede">You don't have an editor role yet. Ask the site owner to add you, and send them your Discord ID: <code>${esc(u.id)}</code></p>`;
  const roleTags = ED.roles.map(role => `<span class="edrole ${esc(role)}">${esc(edRoleName(role))}</span>`).join(' ');
  if (EDV.mode === 'edit' || EDV.mode === 'new') return edEditorHTML(u);
  if (EDV.mode === 'data' && edCanData())
    return edHead('Item names and the perks each item can roll. What you change waits for the owner.') +
      '<div class="lbtns"><button class="mini" id="edback">&lsaquo; Back to your pages</button></div>' + itemSheetHTML('editor');
  if (EDV.mine === null) {
    edApi({ op: 'mine' })
      .then(result => {
        EDV.mine = result.items || [];
        if (edHere()) edGo(false);
      })
      .catch(() => {
        EDV.mine = [];
      });
  }
  const q = EDV.q.trim().toLowerCase();
  const pages = Object.keys(META)
    // vault pages in your area, plus pages editors added there (those can only be removed, not edited here)
    .filter(key => (!META[key].custom || META[key].by) && edAreaOf(key) && (!q || META[key].name.toLowerCase().includes(q)))
    .sort();
  const groups = {};
  pages.forEach(page => {
    const f = page.split('/').slice(0, -1).join(' / ');
    (groups[f] = groups[f] || []).push(page);
  });
  const st = {
    pending: ['Waiting for the owner', 'wait'],
    approved: ['Approved and live', 'ok'],
    rejected: ['Not approved', 'no'],
    restored: ['Put back by the owner', 'no']
  };
  return `${embedded ? `<p class="dimtx">This is exactly what your editors see on their Admin page. As the owner you have every role, so you can try it on any area. What you send here waits under Waiting updates like theirs.</p>` : edHead(`Signed in as <b>${esc(u.name)}</b>. Suggest changes to pages in your area: everything you send waits for the site owner, who approves it before anyone else sees it. Your role: ${roleTags}`)}
  <div class="lbtns"><button class="mini go" id="ednew">&#65291; New page</button></div>
  <p class="dimtx tiny">Next to each page below: <b>Suggest a change</b> edits it, <b>Rename</b> gives it a new name (links to the old name keep working) and <b>Ask to remove</b> takes it off the site. To change a build's gear, load it in the loadout builder and press <b>Suggest this as an update</b>. Every request waits for the owner.</p>
  <h2>Your updates</h2>
  ${
    EDV.mine === null
      ? '<p class="dimtx">Loading&hellip;</p>'
      : EDV.mine.length
        ? `<div class="edmine">${EDV.mine
            .map(
              entry => `<div class="locard"><div><b>${esc(edKindLabel(entry.kind))}${esc(edPropName(entry))}</b>
      <div class="dimtx tiny">${new Date(entry.at).toLocaleString()}${entry.summary ? ' &middot; ' + esc(entry.summary) : ''}</div>${entry.note ? `<div class="ednote">Owner: ${esc(entry.note)}</div>` : ''}</div>
      <div class="lobtns"><span class="edst ${st[entry.status][1]}">${st[entry.status][0]}</span>${entry.status === 'pending' ? `<button class="mini" data-edwd="${esc(entry.id)}">Withdraw</button>` : ''}</div></div>`
            )
            .join('')}</div>`
        : '<p class="dimtx">Nothing sent yet.</p>'
  }
  ${!embedded && edCanData() && typeof itemSheetHTML === 'function' ? `<h2>Game data</h2><p class="dimtx">Every item in the game: names and, for gear, the perks it can roll. Your changes wait for the owner.</p><div class="lbtns"><button class="mini go" id="edgd">Open the game data sheet</button></div>` : ''}
  <h2>Pages you can update</h2>
  <input id="edq" class="isearch" placeholder="Find a page" value="${esc(EDV.q)}" autocomplete="off">
  ${
    Object.entries(groups)
      .map(
        ([key, value]) =>
          `<div class="edgrp"><div class="sh">${esc(label(key))}</div>${value.map(entry => edPageRow(entry)).join('')}</div>`
      )
      .join('') || '<p class="empty">No pages match.</p>'
  }`;
}
// "New page: ", "Remove page: ", "Rename: " or nothing, in front of an update's name.
const edKindLabel = kind => (kind === 'new' ? 'New page: ' : kind === 'remove' ? 'Remove page: ' : kind === 'rename' ? 'Rename: ' : kind === 'data' ? 'Game data: ' : '');
// An update's name for lists: a rename shows "Old name → New name".
const edPropName = entry => entry.name + (entry.kind === 'rename' && entry.title ? ' → ' + entry.title : '');
// One page in "Pages you can update": Suggest a change, Rename and Ask to remove (each waits for the owner).
// Rename turns the row into a new-name box (EDV.rn); Ask to remove into a reason box (EDV.rm).
// After Ask to remove, the row turns into a reason box with Send / Cancel (EDV.rm is the page being asked about).
function edPageRow(path) {
  const m = META[path];
  if (EDV.rn === path)
    return `<div class="edrow edrmrow"><span>New name for <b>${esc(label(m.name))}</b>:</span>
      <input class="pk" id="edrnto" maxlength="80" value="${esc(m.name)}" aria-label="New name">
      <input class="pk" id="edrnwhy" maxlength="300" placeholder="Why? (the owner sees this)">
      <button class="mini go" data-edrensend="${esc(path)}">Send rename request</button><button class="mini" data-edrenno="1">Cancel</button></div>`;
  if (EDV.rm === path)
    return `<div class="edrow edrmrow"><span>Remove <b>${esc(label(m.name))}</b> from the site?</span>
      <input class="pk" id="edrmwhy" maxlength="300" placeholder="Why? (the owner sees this)">
      <button class="mini go" data-edrmsend="${esc(path)}">Send removal request</button><button class="mini" data-edrmno="1">Cancel</button></div>`;
  return `<div class="edrow"><span>${esc(label(m.name))}${m.custom ? ' <span class="dimtx tiny">(added by an editor)</span>' : ''}</span>
    <span class="edbtns"><button class="mini" data-edgo="${esc(path)}">&#9998; Suggest a change</button><button class="mini" data-edren="${esc(path)}">&#9998; Rename</button><button class="mini" data-edrm="${esc(path)}">&#128465; Ask to remove</button></span></div>`;
}
// The edit form itself.
function edEditorHTML(u) {
  const isNew = EDV.mode === 'new';
  const m = isNew ? null : META[EDV.path];
  const folders = edFolders();
  const tpl = isNew
    ? EDV.folder && EDV.folder.startsWith('Builds')
      ? `---\ntags: [new-world, builds]\n---\n# Build name\n\nOne or two lines on what it does and who it's for.\n\n| | |\n|---|---|\n| **Role** | |\n| **Modes** | |\n| **Armor** | |\n| **Attributes** | |\n\n## How to play it\n\n`
      : '# Page title\n\n'
    : '';
  return `<div class="crumb"><a href="#" class="wl" id="edback">&larr; Admin</a></div>
  <h1>${isNew ? 'New page' : 'Suggest a change to “' + esc(label(m.name)) + '”'}</h1>
  <p class="lede">The owner sees exactly what you changed and approves it before it goes on the site.</p>
  <div class="edgrid"><div class="edl">
    ${
      isNew
        ? `<div class="two"><label class="lof"><span>Folder</span><select id="edf" class="pk">${folders.map(folder => `<option ${EDV.folder === folder ? 'selected' : ''}>${esc(folder)}</option>`).join('')}</select></label>
      <label class="lof"><span>Page name</span><input id="edt" class="pk" maxlength="80" placeholder="e.g. Void Gauntlet Healer" value="${esc(EDV.title || '')}"></label></div>`
        : ''
    }
    <label class="lof"><span>What did you change? (for the owner)</span><input id="eds" class="pk" maxlength="300" placeholder="e.g. Updated the Season 10 perks on the chest piece"></label>
    <div class="edai"><button class="mini" id="edai">&#128203; Copy instructions for Claude</button><span class="dimtx tiny">Paste them into Claude or another assistant, describe your change where it says, then paste its answer back in the box below. It's checked the same way.</span></div>
    ${!isNew && EDV.prefill != null ? `<div class="callout note mini-co"><span class="ci">&#8505;</span><div><p>The <b>Full loadout</b>, <b>Abilities</b>, <b>Skill trees</b> and <b>Attributes</b> tables below were written from the loadout builder. Check the Preview, say what you changed, then send it.</p></div></div>` : ''}
    <textarea id="edb" rows="24">${esc(isNew ? EDV.body || tpl : EDV.prefill != null ? EDV.prefill : m.body)}</textarea>
    ${typeof MDHELP !== 'undefined' ? MDHELP : ''}
    <div id="edchk" class="edchk"></div>
    <div class="saverow"><button class="mini go" id="edsend">Send for review</button><button class="mini" id="edcancel">Cancel</button><span class="dimtx tiny">Sending as ${esc(u.name)}</span></div>
  </div><div class="edr"><div class="dimtx">Preview</div><article id="edprev"></article></div></div>`;
}
// Wire up the edit form (preview, save, propose, AI prompt).
function editorEvents() {
  const on = (id, f) => {
    const innerElement = document.getElementById(id);
    if (innerElement) innerElement.onclick = f;
  };
  if (EDV.mode === 'data') {
    on('edback', () => {
      EDV.mode = 'home';
      edGo(false);
    });
    if (typeof itemSheetEvents === 'function') itemSheetEvents();
    return;
  }
  if (EDV.mode === 'home') {
    on('edgd', () => {
      EDV.mode = 'data';
      edGo(false);
    });
    on('ednew', () => {
      EDV = { ...EDV, mode: 'new', folder: edFolders()[0] || '', title: '', body: '' };
      edGo(false);
    });
    const innerElement = document.getElementById('edq');
    if (innerElement) {
      let innerTimer;
      innerElement.oninput = () => {
        clearTimeout(innerTimer);
        innerTimer = setTimeout(() => {
          EDV.q = innerElement.value;
          edGo(false);
          const element4 = document.getElementById('edq');
          element4.focus();
          element4.setSelectionRange(element4.value.length, element4.value.length);
        }, 200);
      };
    }
    document.querySelectorAll('[data-edgo]').forEach(
      button =>
        (button.onclick = () => {
          EDV.mode = 'edit';
          EDV.path = button.dataset.edgo;
          edGo(false);
        })
    );
    // Rename: show the new-name box, send it, or cancel
    document.querySelectorAll('[data-edren]').forEach(
      button =>
        (button.onclick = () => {
          EDV.rn = button.dataset.edren;
          EDV.rm = null;
          edGo(false);
          const to = document.getElementById('edrnto');
          if (to) to.select();
        })
    );
    document.querySelectorAll('[data-edrenno]').forEach(
      button =>
        (button.onclick = () => {
          EDV.rn = null;
          edGo(false);
        })
    );
    document.querySelectorAll('[data-edrensend]').forEach(
      button =>
        (button.onclick = async () => {
          const to = ((document.getElementById('edrnto') || {}).value || '').trim();
          if (to && NAMES[to] && NAMES[to] !== button.dataset.edrensend) return toast("There's already a page called " + to);
          button.disabled = true;
          try {
            await edApi({
              op: 'submit',
              kind: 'rename',
              path: button.dataset.edrensend,
              title: to,
              summary: (document.getElementById('edrnwhy') || {}).value || ''
            });
            EDV.rn = null;
            EDV.mine = null;
            toast('Sent. The owner will review it');
            edGo(false);
          } catch (error) {
            button.disabled = false;
            toast(error.message);
          }
        })
    );
    // Ask to remove: show the reason box, send it, or cancel
    document.querySelectorAll('[data-edrm]').forEach(
      button =>
        (button.onclick = () => {
          EDV.rm = button.dataset.edrm;
          EDV.rn = null;
          edGo(false);
          const why = document.getElementById('edrmwhy');
          if (why) why.focus();
        })
    );
    document.querySelectorAll('[data-edrmno]').forEach(
      button =>
        (button.onclick = () => {
          EDV.rm = null;
          edGo(false);
        })
    );
    document.querySelectorAll('[data-edrmsend]').forEach(
      button =>
        (button.onclick = async () => {
          button.disabled = true;
          try {
            await edApi({
              op: 'submit',
              kind: 'remove',
              path: button.dataset.edrmsend,
              summary: (document.getElementById('edrmwhy') || {}).value || ''
            });
            EDV.rm = null;
            EDV.mine = null;
            toast('Sent. The owner will review it');
            edGo(false);
          } catch (error) {
            button.disabled = false;
            toast(error.message);
          }
        })
    );
    document.querySelectorAll('[data-edwd]').forEach(
      button =>
        (button.onclick = async () => {
          try {
            await edApi({ op: 'withdraw', id: button.dataset.edwd });
            EDV.mine = null;
            toast('Withdrawn');
            edGo(false);
          } catch (error) {
            toast(error.message);
          }
        })
    );
    return;
  }
  const isNew = EDV.mode === 'new',
    m = isNew ? null : META[EDV.path],
    orig = m ? (m.orig != null ? m.orig : m.body) : '';
  const element = document.getElementById('edb'),
    element2 = document.getElementById('edprev'),
    element3 = document.getElementById('edchk'),
    send = document.getElementById('edsend');
  const run = () => {
    element2.innerHTML = md(element.value.replace(/^---\n[\s\S]*?\n---\n?/, ''));
    const r = edCheck(element.value, isNew ? document.getElementById('edt').value.trim() : null, orig);
    if (!isNew && element.value === m.body) r.bad.unshift('Nothing has changed yet');
    if (isNew) {
      const editorText = document.getElementById('edt').value.trim();
      if (editorText && NAMES[editorText]) r.bad.push("There's already a page called " + editorText);
    }
    element3.innerHTML =
      r.bad.map(entry => `<div class="edbad">&#10006; ${esc(entry)}</div>`).join('') +
        r.warn.map(entry => `<div class="edwarn">&#9888; ${esc(entry)}</div>`).join('') ||
      '<div class="edgood">&#10004; Passes the safety check</div>';
    send.disabled = !!r.bad.length;
  };
  let timer;
  element.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(run, 200);
  };
  if (isNew) {
    document.getElementById('edt').oninput = element.oninput;
    document.getElementById('edf').onchange = () => {
      EDV.folder = document.getElementById('edf').value;
    };
  }
  run();
  const back = () => {
    EDV.prefill = null; // the builder's text is only used once
    EDV.mode = 'home';
    EDV.mine = null;
    edGo(false);
  };
  on('edback', event => {
    if (event) event.preventDefault();
    back();
  });
  on('edcancel', back);
  on('edai', async () => {
    const txt = edAIPrompt(
      isNew,
      isNew ? document.getElementById('edf').value : EDV.path,
      isNew ? document.getElementById('edt').value.trim() : '',
      element.value.replace(/^\s+|\s+$/g, '')
    );
    try {
      await navigator.clipboard.writeText(txt);
      toast('Copied. Paste it into Claude, then fill in “My changes”');
    } catch (error) {
      favPop(
        'Instructions for Claude',
        `<p class="dimtx">Copy everything in the box.</p><textarea class="pk" rows="16" style="width:100%">${esc(txt)}</textarea>`
      );
    }
  });
  // whatever comes back, take just the page out of a pasted code block
  element.addEventListener('paste', () =>
    setTimeout(() => {
      const match = element.value.match(/^\s*```(?:markdown|md)?\n([\s\S]*?)\n```\s*$/);
      if (match) {
        element.value = match[1];
        run();
        toast('Took the page out of the code block');
      }
    }, 0)
  );
  send.onclick = async () => {
    send.disabled = true;
    send.textContent = 'Sending…';
    try {
      const d = isNew
        ? await edApi({
            op: 'submit',
            kind: 'new',
            folder: document.getElementById('edf').value,
            title: document.getElementById('edt').value.trim(),
            body: element.value,
            summary: document.getElementById('eds').value
          })
        : await edApi({
            op: 'submit',
            kind: 'edit',
            path: EDV.path,
            body: element.value,
            base: h32(orig),
            summary: document.getElementById('eds').value
          });
      toast('Sent. The owner will review it' + (d.warn && d.warn.length ? ' (with a note about links)' : ''));
      back();
    } catch (error) {
      send.disabled = false;
      send.textContent = 'Send for review';
      element3.innerHTML = `<div class="edbad">&#10006; ${esc(error.message)}</div>`;
    }
  };
}
/* "Suggest a change" on a page in your area */
document.addEventListener(
  'click',
  event => {
    const element = event.target.closest('[data-edsug]');
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    const notePath = NAMES[element.dataset.edsug];
    if (!notePath) return;
    EDV.mode = 'edit';
    EDV.path = notePath;
    edGo(true);
  },
  true
);

/* ---------- Admin: waiting updates and editors ---------- */
async function edLoadProps() {
  EDPERR = '';
  try {
    EDP = (await ownerApi('props_list')).items || [];
  } catch (error) {
    EDPERR = error.message;
    EDP = [];
  }
  if (current && current.v === 'admin') openView('admin', false);
}
// Can this person edit Admin > Game data? (the owner, or a role with the "Game data/" area)
const edCanData = () => (typeof edIsOwner === 'function' && edIsOwner()) || Object.values(ED.areas || {}).some(list => (list || []).includes('Game data/'));
// How many proposals are waiting for review.
const edWaiting = () => (EDP ? EDP.filter(entry => entry.status === 'pending').length : 0);
// Owner: the list of proposals to review.
function edAdminHTML() {
  if (EDP === null) {
    edLoadProps();
    return '<p class="dimtx">Loading updates&hellip;</p>';
  }
  if (EDPERR)
    return `<p class="bad">Couldn't load them: ${esc(EDPERR)}</p><button class="mini" id="edpref">&#8635; Try again</button>`;
  const list = EDP.filter(entry => EDPF === 'all' || entry.status === EDPF);
  const chip = (value, l) => `<button class="chip ${EDPF === value ? 'on' : ''}" data-edpf="${value}">${l}</button>`;
  return `<p class="dimtx">Updates your editors sent. Each one passed the safety check when it was sent, and is checked again when you approve it. Approved updates go live after the site rebuilds (a minute or two).</p>
  <div class="presetbar">${chip('pending', 'Waiting')}${chip('approved', 'Approved')}${chip('rejected', 'Not approved')}${chip('all', 'All')}<button class="mini" id="edpref">&#8635; Refresh</button></div>
  ${
    list
      .map(entry => {
        const D = entry.kind === 'edit' && entry.orig ? edDiffHTML(entry.orig, entry.body) : entry.kind === 'data' ? { html: `<pre class="ishdiff">${esc(entry.body)}</pre>`, adds: (entry.body.match(/^\+/gm) || []).length, dels: (entry.body.match(/^-/gm) || []).length } : null;
        return `<div class="slot lcard edprop">
      <div class="edph"><span class="edrole ${esc(entry.role)}">${esc(edRoleName(entry.role))}</span><b>${esc(edKindLabel(entry.kind))}${esc(edPropName(entry))}</b>
        <span class="dimtx tiny">${esc(entry.path)}</span></div>
      <div class="dimtx tiny">From <b>${esc(entry.by.name)}</b> (@${esc(entry.by.user || '')}) &middot; ${new Date(entry.at).toLocaleString()}${D ? ` &middot; <span class="dadd">+${D.adds}</span> <span class="ddel">&minus;${D.dels}</span> lines` : ''}</div>
      ${entry.summary ? `<p class="edsum">${esc(entry.summary)}</p>` : ''}
      ${entry.warn && entry.warn.length ? entry.warn.map(innerEntry => `<div class="edwarn">&#9888; ${esc(innerEntry)}</div>`).join('') : '<div class="edgood">&#10004; Passed the safety check with nothing to flag</div>'}
      ${entry.status === 'pending' && entry.kind === 'rename' ? `<p class="dimtx">Approving gives this page the new name everywhere on the site. Links and bookmarks that use the old name still open it. Your vault note keeps its name, and <b>Undo the rename</b> puts it back.</p>` : ''}
      ${entry.status === 'pending' && entry.kind !== 'rename' ? (entry.kind === 'remove' ? `<p class="dimtx">Approving takes this page off the site for everyone (menus, search and the build browser). Nothing is deleted from your vault, and you can put it back here with <b>Restore</b>.</p>` : D ? D.html : `<details class="edsrc"><summary>Show the Markdown</summary><pre>${esc(entry.body)}</pre></details>`) : ''}
      ${entry.note ? `<div class="ednote">Your note: ${esc(entry.note)}</div>` : ''}
      <div class="lbtns">${
        entry.status === 'pending'
          ? `<button class="mini go" data-edok="${esc(entry.id)}">${entry.kind === 'remove' ? 'Approve and remove' : entry.kind === 'rename' ? 'Approve the new name' : entry.kind === 'data' ? 'Approve and save' : 'Approve and publish'}</button>${entry.kind === 'remove' || entry.kind === 'rename' || entry.kind === 'data' ? '' : `<button class="mini" data-edpv="${esc(entry.id)}">Preview</button>`}
        <input class="pk edrej" data-edrn="${esc(entry.id)}" maxlength="300" placeholder="Reason if you say no (they'll see it)"><button class="mini" data-edno="${esc(entry.id)}">Not approved</button>`
          : `<span class="edst ${entry.status === 'approved' ? 'ok' : 'no'}">${entry.status === 'approved' ? (entry.kind === 'remove' ? 'Removed from the site' : entry.kind === 'rename' ? 'Renamed' : 'Approved') : entry.status === 'restored' ? (entry.kind === 'rename' ? 'Rename undone' : 'Put back') : 'Not approved'}</span>${(entry.kind === 'remove' || entry.kind === 'rename') && entry.status === 'approved' ? `<button class="mini" data-edrst="${esc(entry.id)}">&#8634; ${entry.kind === 'rename' ? 'Undo the rename' : 'Restore the page'}</button>` : ''}<button class="mini" data-eddel="${esc(entry.id)}">Remove from list</button>`
      }</div></div>`;
      })
      .join('') || '<p class="empty">Nothing here.</p>'
  }`;
}
// Folders and sub-folders of the site, for picking editor areas.
function edFolderTree() {
  // top-level folders and the folders inside them, from the site's own pages
  const set = new Set();
  Object.keys(META).forEach(key => {
    if (META[key].custom) return;
    const parts = key.split('/');
    if (parts.length < 2 || /^My Pages$/i.test(parts[0])) return;
    set.add(parts[0] + '/');
    if (parts.length > 2) set.add(parts[0] + '/' + parts[1] + '/');
  });
  const tops = [...set].filter(entry => entry.split('/').length === 2).sort();
  // "Game data/" isn't a folder of pages: it lets a role edit Admin > Game data (the item sheet)
  return [{ path: 'Game data/', subs: [] }, ...tops.map(top => ({ path: top, subs: [...set].filter(entry => entry !== top && entry.startsWith(top)).sort() }))];
}
// Owner: manage editor roles and who has them.
function edRolesHTML() {
  if (EDROLES === null) {
    ownerApi('roles_get')
      .then(result => {
        EDROLES = result.roles || {};
        EDDEFS = result.defs || {};
        EDDEFS_DIRTY = false;
        if (current && current.v === 'admin') openView('admin', false);
      })
      .catch(e => {
        EDROLES = {};
        EDDEFS = {};
        toast(e.message);
      });
    return '<p class="dimtx">Loading&hellip;</p>';
  }
  const roleIds = Object.keys(EDDEFS),
    rows = Object.entries(EDROLES),
    tree = edFolderTree();
  const covered = (areas, notePath) => areas.some(area => area !== notePath && notePath.startsWith(area));
  const roleCard = id => {
    const r = EDDEFS[id];
    return `<div class="slot lcard edrolecard"><div class="edrchead"><input class="pk" data-rdn="${esc(id)}" maxlength="40" value="${esc(r.name)}" aria-label="Role name">
        <span class="dimtx tiny">${r.areas.length} area${r.areas.length === 1 ? '' : 's'}</span><button class="mini" data-rddel="${esc(id)}">Delete role</button></div>
      <div class="sh">Can suggest updates to</div>
      <div class="edtree">${tree
        .map(
          entry => `<div class="edtn"><label class="amon"><input type="checkbox" data-rda="${esc(id)}" data-p="${esc(entry.path)}" ${r.areas.includes(entry.path) ? 'checked' : ''}> <b>${esc(label(entry.path.slice(0, -1)))}</b></label>
        ${
          entry.subs.length
            ? `<div class="edtsubs">${entry.subs
                .map(sub => {
                  const inc = covered(r.areas, sub);
                  return `<label class="amon ${inc ? 'inc' : ''}"><input type="checkbox" data-rda="${esc(id)}" data-p="${esc(sub)}" ${r.areas.includes(sub) || inc ? 'checked' : ''} ${inc ? 'disabled' : ''}> ${esc(label(sub.split('/')[1]))}</label>`;
                })
                .join('')}</div>`
            : ''
        }</div>`
        )
        .join('')}</div></div>`;
  };
  return `<h2>People</h2>
  <p class="dimtx">People you trust to suggest updates. Everything they send waits for you under Waiting updates.</p>
  <div class="tw"><table><thead><tr><th>Person</th><th>Discord ID</th>${roleIds.map(roleId => `<th>${esc(edRoleName(roleId))}</th>`).join('')}<th></th></tr></thead><tbody>
  ${rows.map(([id, x]) => `<tr><td>${esc(x.name)}</td><td><code>${esc(id)}</code></td>${roleIds.map(roleId => `<td><input type="checkbox" data-edr="${esc(id)}" data-role="${esc(roleId)}" ${x.roles.includes(roleId) ? 'checked' : ''} aria-label="${esc(edRoleName(roleId))} for ${esc(x.name)}"></td>`).join('')}<td><button class="mini" data-edrm="${esc(id)}">Remove</button></td></tr>`).join('') || `<tr><td colspan="${roleIds.length + 3}" class="dimtx">No editors yet.</td></tr>`}
  </tbody></table></div>
  <div class="slot lcard edadd"><div class="sh">Add an editor</div>
    <div class="two"><label class="lof"><span>Name (for you)</span><input id="edan" class="pk" maxlength="40" placeholder="e.g. Sam"></label>
    <label class="lof"><span>Discord ID</span><input id="edai" class="pk" inputmode="numeric" placeholder="17 to 20 digits"></label></div>
    <div class="frow">${roleIds.map(roleId => `<label class="amon"><input type="checkbox" data-edar="${esc(roleId)}"> ${esc(edRoleName(roleId))}</label>`).join('')}</div>
    <div class="lbtns"><button class="mini go" id="edaadd">Add</button></div>
    <p class="dimtx tiny">They can find their ID in the account menu (top right) once they log in on the site, or in Discord with Developer Mode on: right-click their name, then Copy User ID.</p></div>
  <h2>Roles and what they can update</h2>
  <p class="dimtx">Tick the parts of the site each role can suggest updates to. Ticking a folder includes everything inside it. Changes apply as soon as you save.</p>
  <div class="edroles">${roleIds.map(roleCard).join('')}</div>
  <div class="slot lcard edadd"><div class="sh">Add a role</div><div class="two"><label class="lof"><span>Role name</span><input id="ednr" class="pk" maxlength="40" placeholder="e.g. Bosses and raids"></label></div>
    <div class="lbtns"><button class="mini" id="ednradd">Add role</button></div></div>
  <div class="edsavebar ${EDDEFS_DIRTY ? 'on' : ''}"><span>${EDDEFS_DIRTY ? 'You have unsaved role changes.' : 'Roles are saved.'}</span><button class="mini go" id="edrsave" ${EDDEFS_DIRTY ? '' : 'disabled'}>Save roles</button></div>`;
}
// Owner: approve / reject buttons and role editing.
function edAdminEvents() {
  const main = document.getElementById('main');
  const row = document.getElementById('edpref');
  if (row)
    row.onclick = () => {
      EDP = null;
      openView('admin', false);
    };
  main.querySelectorAll('[data-edpf]').forEach(
    button =>
      (button.onclick = () => {
        EDPF = button.dataset.edpf;
        openView('admin', false);
      })
  );
  const busy = async (btn, f, ok) => {
    btn.disabled = true;
    try {
      await f();
      toast(ok);
      EDP = null;
      openView('admin', false);
    } catch (error) {
      btn.disabled = false;
      toast(error.message);
    }
  };
  main
    .querySelectorAll('[data-edok]')
    .forEach(
      button =>
        (button.onclick = () =>
          busy(
            button,
            () => ownerApi('prop_approve', { id: button.dataset.edok }),
            'Approved. It goes live after the site rebuilds'
          ))
    );
  main
    .querySelectorAll('[data-edrst]')
    .forEach(
      button =>
        (button.onclick = () =>
          busy(button, () => ownerApi('prop_restore', { id: button.dataset.edrst }), 'Restored. It comes back after the site rebuilds'))
    );
  main.querySelectorAll('[data-edno]').forEach(
    button =>
      (button.onclick = () => {
        const innerElement = main.querySelector(`[data-edrn="${button.dataset.edno}"]`);
        busy(
          button,
          () => ownerApi('prop_reject', { id: button.dataset.edno, note: innerElement ? innerElement.value : '' }),
          'Marked as not approved'
        );
      })
  );
  main
    .querySelectorAll('[data-eddel]')
    .forEach(
      button => (button.onclick = () => busy(button, () => ownerApi('prop_delete', { id: button.dataset.eddel }), 'Removed'))
    );
  main.querySelectorAll('[data-edpv]').forEach(
    button =>
      (button.onclick = () => {
        const x = EDP.find(entry => entry.id === button.dataset.edpv);
        if (!x) return;
        if (typeof favPop === 'function')
          favPop(
            'Preview: ' + x.name,
            `<article class="edpvart">${md(x.body.replace(/^---\n[\s\S]*?\n---\n?/, ''))}</article>`
          );
      })
  );
  // roles and areas
  const dirty = () => {
    EDDEFS_DIRTY = true;
    openView('admin', false);
  };
  main.querySelectorAll('[data-rda]').forEach(
    checkbox =>
      (checkbox.onchange = () => {
        const r = EDDEFS[checkbox.dataset.rda],
          path = checkbox.dataset.p;
        r.areas = checkbox.checked ? [...r.areas.filter(area => !area.startsWith(path)), path] : r.areas.filter(area => area !== path);
        dirty();
      })
  );
  main.querySelectorAll('[data-rdn]').forEach(
    input =>
      (input.onchange = () => {
        EDDEFS[input.dataset.rdn].name = input.value.trim() || input.dataset.rdn;
        EDDEFS_DIRTY = true;
        const select = document.getElementById('edrsave');
        if (select) {
          select.disabled = false;
          select.parentElement.classList.add('on');
          select.previousElementSibling.textContent = 'You have unsaved role changes.';
        }
      })
  );
  main.querySelectorAll('[data-rddel]').forEach(
    button =>
      (button.onclick = () => {
        const id = button.dataset.rddel;
        if (!button.dataset.sure) {
          button.dataset.sure = 1;
          button.textContent = 'Delete “' + EDDEFS[id].name + '”? Click again';
          button.classList.add('danger');
          return;
        }
        if (Object.keys(EDDEFS).length < 2) return toast('Keep at least one role');
        delete EDDEFS[id];
        dirty();
      })
  );
  const element = document.getElementById('ednradd');
  if (element)
    element.onclick = () => {
      const n = document.getElementById('ednr').value.trim();
      if (n.length < 2) return toast('Give the role a name');
      let id =
        n
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 30) || 'role';
      while (EDDEFS[id]) id += '-2';
      if (id.length < 2) id = 'role-' + id;
      if (Object.keys(EDDEFS).length >= 12) return toast('You can have up to 12 roles');
      EDDEFS[id] = { name: n, areas: [] };
      dirty();
    };
  const element2 = document.getElementById('edrsave');
  if (element2)
    element2.onclick = async () => {
      element2.disabled = true;
      try {
        const reply = await ownerApi('roledefs_set', { defs: EDDEFS });
        EDDEFS = reply.defs;
        EDROLES = reply.roles || EDROLES;
        EDDEFS_DIRTY = false;
        LS.del('nw_ed_' + (dUser() || {}).id);
        ED.uid = null;
        toast('Roles saved');
        openView('admin', false);
      } catch (error) {
        element2.disabled = false;
        toast('Not saved: ' + error.message);
      }
    };
  // editors
  const setRoles = async (id, name, roles) => {
    const reply = await ownerApi('roles_set', { id, name, roles });
    EDROLES = reply.roles || {};
    openView('admin', false);
  };
  main.querySelectorAll('[data-edr]').forEach(
    checkbox =>
      (checkbox.onchange = async () => {
        const id = checkbox.dataset.edr,
          x = EDROLES[id];
        const roles = [...main.querySelectorAll(`[data-edr="${id}"]`)]
          .filter(innerElement => innerElement.checked)
          .map(innerElement => innerElement.dataset.role);
        try {
          await setRoles(id, x.name, roles);
          toast(roles.length ? 'Roles updated' : 'Removed ' + x.name);
        } catch (error) {
          toast(error.message);
        }
      })
  );
  main.querySelectorAll('[data-edrm]').forEach(
    button =>
      (button.onclick = async () => {
        const id = button.dataset.edrm;
        if (!button.dataset.sure) {
          button.dataset.sure = 1;
          button.textContent = 'Remove for good?';
          button.classList.add('danger');
          return;
        }
        try {
          await setRoles(id, EDROLES[id].name, []);
          toast('Removed');
        } catch (error) {
          toast(error.message);
        }
      })
  );
  const add = document.getElementById('edaadd');
  if (add)
    add.onclick = async () => {
      const id = document.getElementById('edai').value.trim(),
        name = document.getElementById('edan').value.trim();
      const roles = [...main.querySelectorAll('[data-edar]')].filter(checkbox => checkbox.checked).map(checkbox => checkbox.dataset.edar);
      if (!/^\d{15,22}$/.test(id)) return toast('A Discord ID is 17 to 20 digits');
      if (!roles.length) return toast('Tick at least one role');
      try {
        await setRoles(id, name, roles);
        toast('Added ' + (name || id));
      } catch (error) {
        toast(error.message);
      }
    };
}

/* ================= Tradeskill levelling: cheapest and fastest ways to level every crafting, refining and gathering skill ================= */

/* =====================================================================================================
   tradeskill.js - the trade skill levelling planner: XP curves, the cheapest recipes per level band
   (tsPlan) and gathering plans. Data: tradeskills.json (TSD) plus crafting.json (CR).
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let TSD = null,
  TSERR = '',
  TSLOAD = null;
let TQ = {
  sk: LS.get('nw_ts_sk', 'Weaponsmithing'),
  from: LS.get('nw_ts_from', 0),
  to: LS.get('nw_ts_to', 250),
  mode: LS.get('nw_ts_mode', 'cheap'),
  research: LS.get('nw_ts_res', true),
  all: false
};
const TS_GROUPS = [
  ['Crafting', 'craft'],
  ['Refining', 'refine'],
  ['Gathering', 'gather']
];
// Load tradeskills.json the first time it's needed.
async function loadTS() {
  if (TSD || TSLOAD) return TSLOAD;
  TSLOAD = (async () => {
    try {
      TSD = await (await fetch('tradeskills.json')).json();
      TSD.sheet = 'ts_0.webp?v=' + TSD.tile;
    } catch (error) {
      TSERR = String(error.message || error);
    }
    if (current?.kind === 'view' && current.v === 'tslevel') openView('tslevel', false);
  })();
  return TSLOAD;
}
// Picture for a trade skill item.
function tsPic(index, size = 32, title = '') {
  if (!TSD || index == null) return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
  const T = TSD.tile,
    C = TSD.cols,
    sc = size / T;
  return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(${TSD.sheet});background-size:${C * T * sc}px auto;background-position:-${(index % C) * T * sc}px -${Math.floor(index / C) * T * sc}px" title="${esc(title)}"></span>`;
}
// Whole number with thousands separators.
const tsFmt = n => Math.round(n).toLocaleString();
// XP needed to go from one level to another.
function tsXp(skill, from, to) {
  const c = TSD.skills[skill].curve;
  let sum = 0;
  for (let l = from + 1; l <= to; l++) sum += c[l] || 0;
  return sum;
}
/* raw materials for one craft of a recipe (refined materials broken down to what you gather) */
const TSRAW = {};
/* "Any Tier 2 Metals" and the like: count it as its plainest member (something you can gather, or the basic refined version) */
const TSREP = {};
// Typical rep value for a category (cached).
function tsRep(cat) {
  if (cat in TSREP) return TSREP[cat];
  const c = CR.cats[cat];
  const m = (c && c[1]) || [];
  const W = CR.where || {};
  const ok = m.filter(id => !/coin|converter|token/i.test(crName(id)));
  const refined = id => {
    const r = crRecipeFor(id);
    return r && REFINE_TS.includes(r.ts) && !r.ev && !r.proc;
  };
  const pick = ok.find(refined) || ok.find(id => W[id]) || ok[0] || m[0] || null;
  return (TSREP[cat] = pick);
}
// Raw materials for one ingredient (works down the recipe tree).
function tsRawOf(id, q, depth, path, acc) {
  if (id.startsWith('c:')) {
    const rep = tsRep(id.slice(2));
    if (rep && depth < 8) {
      tsRawOf(rep, q, depth + 1, path, acc);
      return;
    }
  }
  const r = depth < 8 && id[0] !== '$' && !id.startsWith('c:') && !path.includes(id) ? crRecipeFor(id) : null;
  if (r && REFINE_TS.includes(r.ts)) {
    const key = q / (r.q || 1);
    r.i.forEach(([iid, qq]) => tsRawOf(iid, qq * key, depth + 1, path.concat(id), acc));
    return;
  }
  acc[id] = (acc[id] || 0) + q;
}
// Raw materials for a whole recipe (cached).
function tsRaw(r) {
  if (TSRAW[r.id]) return TSRAW[r.id];
  const acc = {};
  r.i.forEach(([iid, q]) => tsRawOf(iid, q, 0, [r.o], acc));
  Object.keys(acc).forEach(key => (acc[key] = Math.round(acc[key] * 100) / 100));
  const n = Object.entries(acc)
    .filter(([key]) => !key.startsWith('$'))
    .reduce((total, [, key]) => total + key, 0);
  return (TSRAW[r.id] = { acc, n: Math.max(1, n) });
}
/* research projects turn salvage scraps (and spare schematics) into tradeskill XP */
const tsIsResearch = r =>
  /Research/i.test(r.n) || r.i.some(([id]) => /Scrap|Pattern|Schematic/i.test(id + ' ' + crName(id)));
// Every recipe that gives XP in a trade skill.
function tsRecipes(skill) {
  return CR.recipes.filter(
    recipe =>
      recipe.ts === skill &&
      recipe.xp > 1 &&
      recipe.known &&
      !recipe.ev &&
      recipe.lv != null &&
      (TQ.research || !tsIsResearch(recipe)) &&
      !recipe.i.some(([id]) => /coin|token/i.test(crName(id)))
  );
}
/* best option at each level, grouped into stretches where the best choice doesn't change */
function tsPlan(opts, from, to, score) {
  const out = [];
  let cur = null;
  for (let l = from; l < to; l++) {
    const options = opts.filter(option => (option.lv || 0) <= l);
    if (!options.length) {
      if (cur && cur.o === null) {
        cur.to = l + 1;
      } else {
        cur = { o: null, from: l, to: l + 1 };
        out.push(cur);
      }
      continue;
    }
    let best = options[0],
      bs = score(best);
    for (const option of options) {
      const innerScore = score(option);
      if (innerScore > bs) {
        best = option;
        bs = innerScore;
      }
    }
    if (cur && cur.o === best) cur.to = l + 1;
    else {
      cur = { o: best, from: l, to: l + 1 };
      out.push(cur);
    }
  }
  return out;
}
// Draw the trade skill planner.
function viewTS() {
  if (!TSD) {
    loadTS();
    return `<h1>Tradeskill levelling</h1>${TSERR ? `<p class="bad">Couldn't load the tradeskill data: ${esc(TSERR)}</p>` : '<p class="dimtx">Loading&hellip;</p>'}`;
  }
  const skill = TSD.skills[TQ.sk] ? TQ.sk : 'Weaponsmithing',
    S = TSD.skills[skill],
    cap = TSD.cap;
  if (S.kind !== 'gather' && !CR) {
    loadCrafting();
  }
  const from = Math.max(0, Math.min(cap - 1, +TQ.from || 0)),
    to = Math.max(from + 1, Math.min(cap, +TQ.to || cap));
  const need = tsXp(skill, from, to),
    total = tsXp(skill, 0, cap);
  const pick = TS_GROUPS.map(
    ([g, key]) =>
      `<div class="tsgrp"><span class="fl">${g}</span><div class="tspick">${Object.entries(TSD.skills)
        .filter(([, value]) => value.kind === key)
        .map(
          ([n, value]) =>
            `<button type="button" class="tsbtn" data-tssk="${esc(n)}" aria-pressed="${n === skill}">${tsPic(value.icon, 30, n)}<span>${esc(n)}</span></button>`
        )
        .join('')}</div></div>`
  ).join('');
  let body = '';
  if (S.kind === 'gather') body = tsGatherHTML(skill, from, to);
  else
    body = CR
      ? tsCraftHTML(skill, from, to)
      : CRERR
        ? `<p class="bad">Couldn't load the recipes: ${esc(CRERR)}</p>`
        : '<p class="dimtx">Loading recipes&hellip;</p>';
  return `<h1>Tradeskill levelling</h1>
  <p class="lede">Pick a tradeskill and the levels you're going between. The planner finds the cheapest or fastest thing to do at every level and how many you'll need. <span class="credit">XP values from the game data via <a href="https://nw-buddy.de" target="_blank" rel="noopener">NW Buddy</a>.</span></p>
  <div class="filters tsfilters">${pick}</div>
  <div class="tshead slot">
    <div class="tsname">${tsPic(S.icon, 56, skill)}<div><h2>${esc(skill)}</h2><div class="tstool">${tsPic(S.toolIcon, 26, S.tool)} ${S.kind === 'gather' ? 'Tool' : 'Station'}: <b>${esc(S.tool)}</b></div></div></div>
    <div class="tslv">
      <label><span>Current level</span><input type="number" min="0" max="${cap - 1}" value="${from}" data-tsl="from"></label>
      <span class="tsarrow">&rarr;</span>
      <label><span>Target level</span><input type="number" min="1" max="${cap}" value="${to}" data-tsl="to"></label>
      <div class="tsquick">${[
        [0, 50],
        [50, 100],
        [100, 150],
        [150, 200],
        [200, 250],
        [0, 250]
      ]
        .map(([a, b]) => `<button class="chip" data-tsq="${a}-${b}">${a}&ndash;${b}</button>`)
        .join('')}</div>
    </div>
    <div class="tsxp"><b>${tsFmt(need)}</b> XP needed<span>${((need / total) * 100).toFixed(1)}% of the whole 0&ndash;${cap} journey (${tsFmt(total)} XP)</span></div>
  </div>
  ${body}`;
}
// The crafting plan for a level range.
function tsCraftHTML(skill, from, to) {
  const all = tsRecipes(skill).map(entry => {
    const raw = tsRaw(entry);
    return { r: entry, lv: entry.lv || 0, xp: entry.xp, raw: raw.n, per: entry.xp / raw.n };
  });
  if (!all.length) return '<p class="dimtx">No recipes found for this tradeskill.</p>';
  const score = TQ.mode === 'fast' ? o => o.xp + o.per * 1e-6 : o => o.per + o.xp * 1e-9;
  const plan = tsPlan(all, from, to, score);
  let crafts = 0,
    mats = {};
  const rows = plan
    .map(entry => {
      const xp = tsXp(skill, entry.from, entry.to);
      if (!entry.o)
        return `<tr><td>${entry.from}&ndash;${entry.to}</td><td colspan="5" class="dimtx">Nothing to craft yet at this level</td></tr>`;
      const n = Math.ceil(xp / entry.o.xp);
      crafts += n;
      const raw = tsRaw(entry.o.r);
      Object.entries(raw.acc).forEach(([key, value]) => (mats[key] = (mats[key] || 0) + value * n));
      const top = Object.entries(raw.acc)
        .sort((first, second) => second[1] - first[1])
        .slice(0, 3)
        .map(([id, q]) => `${+q.toFixed(1)}&times; ${esc(crName(id))}`)
        .join(', ');
      return `<tr><td class="tsband">${entry.from}&ndash;${entry.to}</td><td><a href="#" class="tsrec" data-crgo="${esc(entry.o.r.id)}">${crIcon(entry.o.r.o, 26)}${esc(entry.o.r.n)}</a><div class="dimtx tiny">Needs level ${entry.o.lv}${entry.o.r.st ? ' &middot; ' + esc(entry.o.r.st) : ''}</div></td>
      <td>${tsFmt(entry.o.xp)}</td><td><b>${tsFmt(n)}</b></td><td>${tsFmt(entry.o.raw)}</td><td class="small">${top}</td></tr>`;
    })
    .join('');
  const shop = Object.entries(mats)
    .sort((first, second) => second[1] - first[1])
    .slice(0, 12);
  const elig = all.filter(entry => entry.lv <= to).sort((first, second) => (TQ.mode === 'fast' ? second.xp - first.xp : second.per - first.per));
  return `<div class="tsmode"><span class="fl">Plan for</span>
      <button class="chip ${TQ.mode === 'cheap' ? 'on' : ''}" data-tsm="cheap">&#128176; Cheapest: fewest materials per XP</button>
      <button class="chip ${TQ.mode === 'fast' ? 'on' : ''}" data-tsm="fast">&#9889; Fastest: most XP per craft</button>
      <label class="tsres"><input type="checkbox" data-tsres ${TQ.research ? 'checked' : ''}> Use research projects (they turn salvage scraps into XP)</label></div>
    ${TQ.research && all.some(entry => tsIsResearch(entry.r)) ? '<div class="callout tip"><span class="ci">&#128161;</span><div><p>Research projects are usually the cheapest way up: salvage gear of that type for its <b>scraps</b> and turn them in at the station. Untick the box above to plan with normal crafts instead.</p></div></div>' : ''}
    <h2>Your plan</h2>
    <div class="tw"><table><thead><tr><th>Levels</th><th>Craft</th><th>XP each</th><th>How many</th><th>Raw materials each</th><th>Main materials (each)</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="tssum slot"><div><b>${tsFmt(crafts)}</b> crafts in total</div>
      <div class="tsshop"><span class="fl">Everything to gather (or buy)</span>${shop.map(([id, q]) => `<div class="crrow">${crIcon(id, 22)}<span class="crq">${tsFmt(q)}&times;</span><span class="crn">${esc(crName(id))}</span></div>`).join('')}</div></div>
    <p class="dimtx small">Cheapest counts every raw material each craft needs, with refined materials broken down to what you gather. It doesn't know Trading Post prices, so check those for anything you'd buy. Fastest picks the most XP per craft, which means fewer crafts but usually pricier materials. Only recipes you know without a schematic are used.</p>
    <h2>Every recipe up to level ${to}</h2>
    <div class="tw"><table><thead><tr><th>Recipe</th><th>Level</th><th>XP each</th><th>Raw materials</th><th>XP per material</th></tr></thead><tbody>
    ${elig
      .slice(0, TQ.all ? elig.length : 40)
      .map(
        entry =>
          `<tr><td><a href="#" class="tsrec" data-crgo="${esc(entry.r.id)}">${crIcon(entry.r.o, 22)}${esc(entry.r.n)}</a></td><td>${entry.lv}</td><td>${tsFmt(entry.xp)}</td><td>${tsFmt(entry.raw)}</td><td>${entry.per.toFixed(1)}</td></tr>`
      )
      .join('')}
    </tbody></table></div>${elig.length > 40 && !TQ.all ? `<button class="mini" data-tsall="1">Show all ${elig.length}</button>` : ''}`;
}
// The gathering plan for a level range.
function tsGatherHTML(skill, from, to) {
  if (skill === 'Fishing') {
    const xp = tsXp(skill, from, to),
      f = TSD.fish;
    const best = f.reduce((innerTotal, value) => (value.xp > innerTotal.xp ? value : innerTotal), f[0]),
      low = f.reduce((innerTotal, value) => (value.xp < innerTotal.xp ? value : innerTotal), f[0]);
    return `<h2>Your plan</h2>
    <div class="tssum slot"><div>Catching small tier 1 fish (${low.xp} XP): about <b>${tsFmt(xp / low.xp)}</b> catches</div><div>Catching large tier ${best.tier} fish (${best.xp} XP): about <b>${tsFmt(xp / best.xp)}</b> catches</div></div>
    <p class="dimtx small">Hooking a fish also gives a little XP of its own. Fishing hotspots (the bubbling water) roll bigger, higher-tier fish, which is the quickest way up.</p>
    <h2>XP per catch</h2><div class="tw"><table><thead><tr><th>Fish size</th><th>Tier</th><th>XP per catch</th></tr></thead><tbody>
    ${f.map(entry => `<tr><td>${entry.size}</td><td>${entry.tier}</td><td>${entry.xp}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const all = TSD.nodes.filter(node => node.ts === skill).map(node => Object.assign({}, node));
  const score =
    TQ.mode === 'fast'
      ? o => o.xp + Math.min(o.spots, 5e4) * 1e-6
      : o => Math.log10(1 + o.spots) * 1000 + o.xp * 1e-3;
  const plan = tsPlan(
    all.filter(entry => TQ.mode === 'fast' || entry.spots > 0),
    from,
    to,
    score
  );
  let total = 0;
  const rows = plan
    .map(entry => {
      const xp = tsXp(skill, entry.from, entry.to);
      if (!entry.o)
        return `<tr><td>${entry.from}&ndash;${entry.to}</td><td colspan="4" class="dimtx">Nothing to gather yet at this level</td></tr>`;
      const n = Math.ceil(xp / entry.o.xp);
      total += n;
      return `<tr><td class="tsband">${entry.from}&ndash;${entry.to}</td><td><span class="tsnode">${tsPic(entry.o.icon ?? TSD.skills[skill].toolIcon, 26, entry.o.n)}${esc(entry.o.n)}</span><div class="dimtx tiny">Needs level ${entry.o.lv}</div></td><td>${tsFmt(entry.o.xp)}</td><td><b>${tsFmt(n)}</b></td><td>${entry.o.spots ? tsFmt(entry.o.spots) : '&ndash;'}</td></tr>`;
    })
    .join('');
  const elig = all.filter(entry => entry.lv <= to).sort((first, second) => second.xp - first.xp || second.spots - first.spots);
  return `<div class="tsmode"><span class="fl">Plan for</span>
      <button class="chip ${TQ.mode === 'cheap' ? 'on' : ''}" data-tsm="cheap">&#127795; Easiest: the most common nodes</button>
      <button class="chip ${TQ.mode === 'fast' ? 'on' : ''}" data-tsm="fast">&#9889; Fastest: most XP per node</button></div>
    <h2>Your plan</h2>
    <div class="tw"><table><thead><tr><th>Levels</th><th>Gather</th><th>XP each</th><th>How many</th><th>Spots in the world</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="tssum slot"><div><b>${tsFmt(total)}</b> gathers in total</div><div class="dimtx small">Where each one is: the <a class="wl" data-note="Where to gather">Where to gather</a> page.</div></div>
    <p class="dimtx small">Easiest sticks to nodes with lots of spots around the map, so you spend less time looking. Fastest picks the most XP per node, which are usually rarer. Gathering gear, food and the trophies in your house add more XP on top.</p>
    <h2>Everything you can gather up to level ${to}</h2>
    <div class="tw"><table><thead><tr><th>Node</th><th>Level</th><th>XP each</th><th>Spots in the world</th><th>Respawn (about)</th></tr></thead><tbody>
    ${elig
      .slice(0, TQ.all ? elig.length : 40)
      .map(
        entry =>
          `<tr><td><span class="tsnode">${tsPic(entry.icon ?? TSD.skills[skill].toolIcon, 22, entry.n)}${esc(entry.n)}</span></td><td>${entry.lv}</td><td>${tsFmt(entry.xp)}</td><td>${entry.spots ? tsFmt(entry.spots) : '&ndash;'}</td><td>${entry.respawn ? entry.respawn + ' min' : '&ndash;'}</td></tr>`
      )
      .join('')}
    </tbody></table></div>${elig.length > 40 && !TQ.all ? `<button class="mini" data-tsall="1">Show all ${elig.length}</button>` : ''}`;
}
// Wire up the trade skill planner.
function tsEvents() {
  const pattern = () => openView('tslevel', false);
  document.querySelectorAll('[data-tssk]').forEach(
    button =>
      (button.onclick = () => {
        TQ.sk = button.dataset.tssk;
        TQ.all = false;
        LS.set('nw_ts_sk', TQ.sk);
        pattern();
      })
  );
  document.querySelectorAll('[data-tsm]').forEach(
    button =>
      (button.onclick = () => {
        TQ.mode = button.dataset.tsm;
        LS.set('nw_ts_mode', TQ.mode);
        pattern();
      })
  );
  document.querySelectorAll('[data-tsl]').forEach(
    input =>
      (input.onchange = () => {
        const value = Math.max(0, Math.min(250, parseInt(input.value) || 0));
        TQ[input.dataset.tsl] = value;
        if (TQ.to <= TQ.from) TQ.to = Math.min(250, TQ.from + 1);
        LS.set('nw_ts_from', TQ.from);
        LS.set('nw_ts_to', TQ.to);
        pattern();
      })
  );
  document.querySelectorAll('[data-tsq]').forEach(
    button =>
      (button.onclick = () => {
        const [a, c] = button.dataset.tsq.split('-').map(Number);
        TQ.from = a;
        TQ.to = c;
        LS.set('nw_ts_from', a);
        LS.set('nw_ts_to', c);
        pattern();
      })
  );
  document.querySelectorAll('[data-tsres]').forEach(
    checkbox =>
      (checkbox.onchange = () => {
        TQ.research = checkbox.checked;
        LS.set('nw_ts_res', TQ.research);
        pattern();
      })
  );
  document.querySelectorAll('[data-tsall]').forEach(
    button =>
      (button.onclick = () => {
        TQ.all = true;
        pattern();
      })
  );
  document.querySelectorAll('[data-crgo]').forEach(
    link =>
      (link.onclick = event => {
        event.preventDefault();
        CQ.sel = link.dataset.crgo;
        CQ.all = true;
        LS.set('nw_craft_sel', CQ.sel);
        openView('craft');
      })
  );
}

/* ================= Admin → Security (owner only): settings check, activity log, access list, block list, sign everyone out ================= */

/* =====================================================================================================
   security.js - the owner's Security tab in Admin: login log, blocked users, copy watch (sites that
   reused the code), and the helper worker's version. Reads and writes through the worker (/own).
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let SECD = null,
  SECERR = '',
  SECLOAD = false,
  SECQ = { log: '', all: false };
// Load the security data (logins, blocks, copy watch) from the worker.
async function secLoad(force) {
  if (SECLOAD || (SECD && !force)) return;
  SECLOAD = true;
  SECERR = '';
  try {
    SECD = await ownerApi('sec_get');
  } catch (error) {
    SECERR = error.message;
  }
  SECLOAD = false;
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'security') openView('admin', false);
}
// Readable date and time.
const secWhen = time => {
  const date = new Date(time);
  return (
    date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) +
    ' ' +
    date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  );
};
const SECWHAT = {
  login: 'Logged in',
  'owner: roles_set': "Changed an editor's roles",
  'owner: roledefs_set': 'Changed what editor roles can edit',
  'owner: prop_approve': 'Approved a suggested change',
  'owner: prop_reject': 'Turned down a suggested change',
  'owner: prop_delete': 'Deleted a suggested change',
  'owner: publish': 'Published a loadout',
  'owner: reject': 'Turned down a loadout',
  'owner: remove': 'Removed a community loadout',
  'owner: setdocs': 'Edited site pages',
  'owner: setbotconfig': 'Changed bot settings',
  'owner: botsetup': 'Set up the Discord bot',
  'owner: automodset': 'Changed AutoMod',
  'owner: advset': 'Changed advanced rules',
  'owner: liveset': 'Changed live bot settings',
  'owner: rmpost': 'Posted a role menu',
  'owner: rmdelete': 'Deleted a role menu',
  'owner: announce': 'Sent an announcement',
  'owner: sec_block': 'Blocked an account',
  'owner: sec_unblock': 'Unblocked an account',
  'owner: sec_revoke': "Removed someone's access",
  'owner: sec_signout': 'Signed everyone out',
  'owner: sec_clearlog': 'Cleared the activity log',
  'owner: sec_clearcopies': 'Cleared the list of copies',
  'editor: suggested a change': 'Suggested a change',
  'editor: withdrew a suggestion': 'Withdrew a suggestion'
};
// Readable name for a logged action.
const secWhat = w => SECWHAT[w] || w.replace(/^owner: /, '');
const SECBADGE = {
  ok: ['&#10003;', 'ok', 'Good'],
  warn: ['!', 'warn', 'Check this'],
  missing: ['&#10007;', 'bad', 'Missing'],
  optional: ['&ndash;', 'opt', 'Optional']
};
// Draw the Security tab.
function secHTML() {
  if (!SECD) {
    secLoad();
    return SECERR
      ? `<p class="bad">${esc(SECERR)}${/Unknown request|helper said 400/.test(SECERR) ? ' Paste the Version 13 helper (worker.js) into Cloudflare and deploy it to turn this tab on.' : ''}</p>`
      : '<p class="dimtx">Checking your settings&hellip;</p>';
  }
  const H = SECD.health || [],
    bad = H.filter(entry => entry.state === 'missing').length,
    warn = H.filter(entry => entry.state === 'warn').length;
  const ed = Object.entries(SECD.editors || {}),
    bl = Object.entries(SECD.blocked || {});
  const q = SECQ.log.trim().toLowerCase();
  const log = (SECD.audit || []).filter(
    entry =>
      !q ||
      (entry.name + ' ' + entry.id + ' ' + entry.what + ' ' + secWhat(entry.what) + ' ' + entry.detail).toLowerCase().includes(q)
  );
  const logins = (SECD.audit || []).filter(entry => entry.what === 'login');
  const people = {};
  logins.forEach(login => {
    if (!people[login.id]) people[login.id] = { name: login.name, last: login.at, n: 0 };
    people[login.id].n++;
  });
  return `<div class="secgrid">
  <section class="slot secbox"><h3>&#129658; Settings check <span class="secsum ${bad ? 'bad' : warn ? 'warn' : 'ok'}">${bad ? bad + ' missing' : warn ? warn + ' to check' : 'All good'}</span></h3>
    <p class="dimtx small">What the helper (Version ${SECD.version}) can see in its Cloudflare settings. It shows set or missing only, never the secret values themselves.</p>
    <div class="tw"><table><tbody>${H.map(entry => {
      const [icon, cl, tx] = SECBADGE[entry.state] || SECBADGE.optional;
      return `<tr><td><span class="secst ${cl}" title="${tx}">${icon}</span></td><td><b>${esc(entry.label)}</b><div class="dimtx tiny">${esc(entry.note || '')}</div></td></tr>`;
    }).join('')}</tbody></table></div>
    <button class="mini" data-sec="refresh">&#8635; Check again</button></section>

  <section class="slot secbox"><h3>&#128101; Who has access</h3>
    <div class="tw"><table><thead><tr><th>Account</th><th>Access</th><th></th></tr></thead><tbody>
      ${(SECD.owners || []).map(owner => `<tr><td>${esc((people[owner] || {}).name || 'Site owner')}<div class="dimtx tiny">${esc(owner)}</div></td><td><span class="role-o">Owner</span></td><td class="dimtx tiny">Set in Cloudflare (OWNER_DISCORD_ID)</td></tr>`).join('')}
      ${ed.map(([id, value]) => `<tr><td>${esc(value.name || id)}<div class="dimtx tiny">${esc(id)}</div></td><td>Editor: ${esc((value.roles || []).join(', '))}</td><td><button class="mini danger" data-sec="revoke" data-id="${esc(id)}" data-name="${esc(value.name || id)}">Remove access</button></td></tr>`).join('')}
      ${ed.length ? '' : '<tr><td colspan="3" class="dimtx">No editors yet. Add them on the Editors tab.</td></tr>'}
    </tbody></table></div></section>

  <section class="slot secbox"><h3>&#128683; Blocked accounts</h3>
    <p class="dimtx small">A blocked Discord account can still read the site, but can't send ideas or problems, suggest changes, submit loadouts or save favourites.</p>
    <div class="secform"><input id="secbid" placeholder="Discord ID (17–20 digits)" inputmode="numeric"><input id="secbname" placeholder="Name (for your reference)"><input id="secbwhy" placeholder="Reason (optional)"><button class="mini go" data-sec="block">Block</button></div>
    <div class="tw"><table><tbody>${bl.length ? bl.map(([id, value]) => `<tr><td><b>${esc(value.name || id)}</b><div class="dimtx tiny">${esc(id)} &middot; blocked ${secWhen(value.at)}${value.why ? ' &middot; ' + esc(value.why) : ''}</div></td><td><button class="mini" data-sec="unblock" data-id="${esc(id)}">Unblock</button></td></tr>`).join('') : '<tr><td class="dimtx">Nobody is blocked.</td></tr>'}</tbody></table></div></section>

  <section class="slot secbox"><h3>&#128682; Sign everyone out</h3>
    <p class="small">Use this if you think someone's login was misused or a secret leaked. Every account, yours too, is logged out at once and has to log in with Discord again. Nothing else is lost: favourites, roles and suggestions stay.</p>
    ${SECD.epoch ? `<p class="dimtx tiny">Last used ${secWhen(SECD.epoch)}.</p>` : ''}
    <button class="mini danger" data-sec="signout">Sign everyone out</button>
    <h3 style="margin-top:16px">&#9201; Limits on each account</h3>
    <div class="tw"><table><tbody>${Object.entries(SECD.limits || {})
      .map(
        ([key, [value, value2]]) =>
          `<tr><td>${{ favs: 'Saving favourites', feedback: 'Ideas and problems', editor: 'Suggested changes', submit: 'Loadout submissions' }[key] || key}</td><td>${value} every ${value2 >= 3600 ? value2 / 3600 + ' hour' + (value2 > 3600 ? 's' : '') : value2 / 60 + ' minutes'}</td></tr>`
      )
      .join('')}</tbody></table></div></section>
  </div>

  <section class="slot secbox"><h3>&#128269; Copies of your site <span class="secsum ${Object.keys(SECD.copies || {}).length ? 'warn' : 'ok'}">${Object.keys(SECD.copies || {}).length ? Object.keys(SECD.copies).length + ' found' : 'None found'}</span></h3>
    <p class="dimtx small">The site's code checks which address it's running on. If someone copies it and puts it up somewhere else, visitors there see a note pointing to azothvault.com, and that address is listed here (at most once an hour). Every copy also carries your marker <code>azv-2ue53jgfm6</code>: search for it on GitHub or Google to find copies that turned the check off.</p>
    <div class="tw"><table><thead><tr><th>Address</th><th>First seen</th><th>Last seen</th><th>Hours seen</th></tr></thead><tbody>
    ${
      Object.entries(SECD.copies || {})
        .map(
          ([key, value]) =>
            `<tr><td><b>${esc(key)}</b>${value.page ? `<div class="dimtx tiny">${esc(value.page)}</div>` : ''}</td><td class="nowrap">${secWhen(value.first)}</td><td class="nowrap">${secWhen(value.last)}</td><td>${value.hours || 1}</td></tr>`
        )
        .join('') || '<tr><td colspan="4" class="dimtx">No copies seen.</td></tr>'
    }
    </tbody></table></div>${Object.keys(SECD.copies || {}).length ? '<button class="mini" data-sec="clearcopies">Clear this list</button>' : ''}</section>

  <section class="slot secbox"><h3>&#128220; Activity log <span class="dimtx small">(latest ${(SECD.audit || []).length} of up to 500)</span></h3>
    <p class="dimtx small">Logins, everything you change on the Admin page, and editors' suggestions. ${Object.keys(people).length} different accounts have logged in since the log started.</p>
    <div class="secform"><input id="seclogq" placeholder="Filter by name, Discord ID or action" value="${esc(SECQ.log)}"><button class="mini" data-sec="clearlog">Clear the log</button></div>
    <div class="tw"><table><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead><tbody>
    ${
      log
        .slice(0, SECQ.all ? log.length : 60)
        .map(
          entry =>
            `<tr><td class="nowrap">${secWhen(entry.at)}</td><td>${esc(entry.name)}<div class="dimtx tiny">${esc(entry.id)}</div></td><td>${esc(secWhat(entry.what))}</td><td class="small">${esc(entry.detail || '')}</td></tr>`
        )
        .join('') || '<tr><td colspan="4" class="dimtx">Nothing logged yet.</td></tr>'
    }
    </tbody></table></div>${log.length > 60 && !SECQ.all ? `<button class="mini" data-sec="logall">Show all ${log.length}</button>` : ''}</section>`;
}
// Wire up the Security tab buttons (block, unblock, clear ...).
function secEvents() {
  const busy = async (fn, okMsg) => {
    try {
      await fn();
      if (okMsg) toast(okMsg);
      await secLoad(true);
    } catch (error) {
      toast(error.message);
    }
  };
  document.querySelectorAll('[data-sec]').forEach(
    button =>
      (button.onclick = () => {
        const a = button.dataset.sec;
        if (a === 'refresh') busy(async () => {}, 'Checked');
        if (a === 'block') {
          const id = document.getElementById('secbid').value.trim();
          if (!/^\d{15,22}$/.test(id)) {
            toast('Enter their Discord ID (17 to 20 digits)');
            return;
          }
          busy(
            () =>
              ownerApi('sec_block', {
                id,
                name: document.getElementById('secbname').value,
                why: document.getElementById('secbwhy').value
              }),
            'Blocked'
          );
        }
        if (a === 'unblock') busy(() => ownerApi('sec_unblock', { id: button.dataset.id }), 'Unblocked');
        if (a === 'revoke') {
          if (!confirmInline(button, `Remove ${button.dataset.name}'s editor access?`)) return;
          busy(() => ownerApi('sec_revoke', { id: button.dataset.id }), 'Access removed');
        }
        if (a === 'signout') {
          if (!confirmInline(button, 'Really sign everyone out, you included?')) return;
          ownerApi('sec_signout')
            .then(() => {
              toast('Everyone has been signed out. Log in again with Discord.');
              LS.del('nw_discord');
              setTimeout(() => location.reload(), 1500);
            })
            .catch(e => toast(e.message));
        }
        if (a === 'clearlog') {
          if (!confirmInline(button, 'Clear the whole activity log?')) return;
          busy(() => ownerApi('sec_clearlog'), 'Log cleared');
        }
        if (a === 'clearcopies') {
          if (!confirmInline(button, 'Clear the list of copies?')) return;
          busy(() => ownerApi('sec_clearcopies'), 'List cleared');
        }
        if (a === 'logall') {
          SECQ.all = true;
          openView('admin', false);
        }
      })
  );
  const element = document.getElementById('seclogq');
  if (element)
    element.oninput = () => {
      SECQ.log = element.value;
      const pos = element.selectionStart;
      openView('admin', false);
      const innerElement = document.getElementById('seclogq');
      if (innerElement) {
        innerElement.focus();
        innerElement.setSelectionRange(pos, pos);
      }
    };
}
/* two-click confirm on the button itself (no pop-up dialogs) */
function confirmInline(btn, msg) {
  if (btn.dataset.armed === '1') return true;
  btn.dataset.armed = '1';
  const old = btn.textContent;
  btn.textContent = msg + ' Click again';
  btn.classList.add('armed');
  setTimeout(() => {
    if (btn.isConnected) {
      btn.dataset.armed = '';
      btn.textContent = old;
      btn.classList.remove('armed');
    }
  }, 5000);
  return false;
}

/* ================= Comments and star ratings (builds and community loadouts), stored by the helper in its D1 database ================= */

/* =====================================================================================================
   talk.js - comments and star ratings under builds and pages (talkSlot / talkMount), plus the owner's
   moderation list. Stored on the helper worker (/talk).
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let TALKSUM = null,
  TALKSUMAT = 0;
const TALK = {}; // target -> loaded data
// Send a request to the helper worker's /talk endpoint (comments and ratings).
async function talkApi(body) {
  const response = await fetch(CFG.worker + '/talk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: (typeof dPass === 'function' && dPass()) || undefined, ...body })
  });
  let d = {};
  try {
    d = await response.json();
  } catch (error) {}
  if (!response.ok) throw Object.assign(new Error(d.error || 'error ' + response.status), { status: response.status });
  return d;
}
// True when the site has a helper worker, so comments can be shown.
const talkOn = () => typeof CFG !== 'undefined' && !!CFG.worker;
/* star averages for the build browser (refreshed every few minutes) */
function talkSummary() {
  if (!talkOn() || (TALKSUM && Date.now() - TALKSUMAT < 180000)) return;
  TALKSUMAT = Date.now();
  talkApi({ op: 'summary' })
    .then(result => {
      TALKSUM = result.items || {};
      if (current && current.kind === 'view' && current.v === 'builds') openView('builds', false);
    })
    .catch(() => {
      TALKSUM = {};
    });
}
// Small star / comment count badge for a build card.
function talkBadge(target) {
  const summary = TALKSUM && TALKSUM[target];
  if (!summary || (!summary.n && !summary.c)) return '';
  return `<span class="talkbadge">${summary.n ? `<span class="stars-s" title="${summary.avg} out of 5 from ${summary.n} rating${summary.n > 1 ? 's' : ''}">&#9733; ${(+summary.avg).toFixed(1)} <i>(${summary.n})</i></span>` : ''}${summary.c ? `<span title="${summary.c} comment${summary.c > 1 ? 's' : ''}">&#128172; ${summary.c}</span>` : ''}</span>`;
}
/* the widget: a placeholder that fills itself in */
function talkSlot(target, title) {
  return talkOn()
    ? `<section class="talk" data-talk="${esc(target)}" data-talktitle="${esc(title || '')}"><p class="dimtx small">Loading ratings and comments&hellip;</p></section>`
    : '';
}
// Find every comments box on the page and load its comments.
function talkMount(root) {
  (root || document).querySelectorAll('section.talk[data-talk]').forEach(element => {
    const talkKey = element.dataset.talk;
    if (element.dataset.mounted === talkKey) return;
    element.dataset.mounted = talkKey;
    talkApi({ op: 'get', target: talkKey })
      .then(result => {
        TALK[talkKey] = result;
        talkRender(element);
      })
      .catch(e => {
        element.innerHTML =
          e.status === 503 ? '' : `<p class="dimtx small">Couldn't load comments (${esc(e.message)}).</p>`;
      });
  });
}
// "5 min ago" style time text.
function talkAgo(time) {
  const seconds = (Date.now() - time) / 1000;
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + ' min ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + ' h ago';
  if (seconds < 86400 * 30) return Math.floor(seconds / 86400) + ' d ago';
  return new Date(time).toLocaleDateString();
}
// Discord avatar picture for a comment.
function talkAv(c) {
  return c.av
    ? `<img class="talkav" src="https://cdn.discordapp.com/avatars/${esc(c.uid)}/${esc(c.av)}.png?size=64" alt="" loading="lazy">`
    : `<span class="talkav none">${esc((c.name || '?')[0].toUpperCase())}</span>`;
}
// Draw the comments and rating box for one page or build.
function talkRender(element) {
  const talkKey = element.dataset.talk,
    d = TALK[talkKey];
  if (!d) return;
  const u = typeof dUser === 'function' ? dUser() : null;
  const stars = n =>
    [1, 2, 3, 4, 5]
      .map(
        index =>
          `<button type="button" class="star ${index <= n ? 'on' : ''}" data-talkrate="${index}" aria-label="${index} star${index > 1 ? 's' : ''}" title="${u ? (d.mine === index ? 'Click again to remove your rating' : 'Rate ' + index + ' out of 5') : 'Log in with Discord to rate'}">&#9733;</button>`
      )
      .join('');
  const avg = d.n
    ? `<span class="stars-big" aria-label="${d.avg} out of 5">${[1, 2, 3, 4, 5].map(index => `<span class="${index <= Math.round(d.avg) ? 'on' : ''}">&#9733;</span>`).join('')}</span> <b>${(+d.avg).toFixed(1)}</b> <span class="dimtx">from ${d.n} rating${d.n > 1 ? 's' : ''}</span>`
    : '<span class="dimtx">No ratings yet</span>';
  element.innerHTML = `<h2>Ratings and comments</h2>
    <div class="talkrate"><div>${avg}</div><div class="talkmine"><span class="fl">${u ? (d.mine ? 'Your rating' : 'Rate it') : 'Rate it'}</span><span class="starrow">${stars(d.mine || 0)}</span></div></div>
    ${
      u
        ? `<div class="talkform"><textarea maxlength="1000" rows="3" placeholder="Share how it plays, what you changed, or a tip for others…" data-talkbox></textarea>
        <div class="talkfoot"><span class="dimtx tiny" data-talkcount>0 / 1000</span><button class="mini go" data-talkpost>Post comment</button></div></div>`
        : `<div class="talkform guest"><p>Log in with Discord to rate this and join the conversation.</p><a class="dbtn" href="${esc(loginHref())}" data-favlogin="1">Log in with Discord</a></div>`
    }
    <div class="talklist">${
      d.comments.length
        ? d.comments
            .map(
              comment => `<div class="talkc" data-cid="${comment.id}">${talkAv(comment)}<div class="talkb">
        <div class="talkh"><b>${esc(comment.name)}</b><span class="dimtx tiny">${talkAgo(comment.at)}</span>
          <span class="talkact">${u && (comment.uid === u.id || d.owner) ? `<button class="linkbtn" data-talkdel="${comment.id}">Delete</button>` : ''}${u && comment.uid !== u.id ? `<button class="linkbtn" data-talkrep="${comment.id}">Report</button>` : ''}</span></div>
        <div class="talktext">${esc(comment.body).replace(/\n/g, '<br>')}</div></div></div>`
            )
            .join('')
        : '<p class="dimtx">No comments yet. Be the first.</p>'
    }</div>
    <p class="dimtx tiny">Comments are public and show your Discord display name and picture. Be kind: the site owner removes anything abusive.</p>`;
  talkEvents(element);
}
// Wire up posting, rating, editing and deleting comments.
function talkEvents(element) {
  const talkKey = element.dataset.talk,
    d = TALK[talkKey];
  const box = element.querySelector('[data-talkbox]'),
    cnt = element.querySelector('[data-talkcount]');
  if (box)
    box.oninput = () => {
      cnt.textContent = box.value.length + ' / 1000';
    };
  const post = element.querySelector('[data-talkpost]');
  if (post)
    post.onclick = () => {
      const value = box.value.trim();
      if (value.length < 2) {
        toast('Write a little more first');
        return;
      }
      post.disabled = true;
      talkApi({ op: 'add', target: talkKey, body: value })
        .then(result => {
          d.comments.unshift(result.comment);
          talkRender(element);
          toast('Comment posted');
          TALKSUMAT = 0;
        })
        .catch(e => {
          toast(e.message);
          post.disabled = false;
        });
    };
  element.querySelectorAll('[data-talkrate]').forEach(
    button =>
      (button.onclick = () => {
        if (!(typeof dUser === 'function' && dUser())) {
          toast('Log in with Discord to rate');
          return;
        }
        const n = +button.dataset.talkrate,
          st = d.mine === n ? 0 : n;
        talkApi({ op: 'rate', target: talkKey, stars: st })
          .then(result => {
            Object.assign(d, { avg: result.avg, n: result.n, mine: result.mine });
            talkRender(element);
            toast(st ? `Rated ${st} out of 5` : 'Rating removed');
            TALKSUMAT = 0;
          })
          .catch(e => toast(e.message));
      })
  );
  element.querySelectorAll('[data-talkdel]').forEach(
    button =>
      (button.onclick = () => {
        if (button.dataset.armed !== '1') {
          button.dataset.armed = '1';
          button.textContent = 'Click again to delete';
          return;
        }
        talkApi({ op: 'del', id: +button.dataset.talkdel })
          .then(() => {
            d.comments = d.comments.filter(comment => comment.id !== +button.dataset.talkdel);
            talkRender(element);
            toast('Comment deleted');
            TALKSUMAT = 0;
          })
          .catch(e => toast(e.message));
      })
  );
  element.querySelectorAll('[data-talkrep]').forEach(
    button =>
      (button.onclick = () => {
        if (button.dataset.armed !== '1') {
          button.dataset.armed = '1';
          button.textContent = 'Report to the site owner?';
          return;
        }
        talkApi({ op: 'report', id: +button.dataset.talkrep })
          .then(() => {
            button.replaceWith(
              Object.assign(document.createElement('span'), {
                className: 'dimtx tiny',
                textContent: 'Reported, thanks'
              })
            );
          })
          .catch(e => toast(e.message));
      })
  );
}
/* Admin tab: newest and reported comments */
let TALKMOD = null,
  TALKMODERR = '';
// Owner: list of recent comments to moderate.
function talkModHTML() {
  if (!TALKMOD) {
    talkApi({ op: 'mod' })
      .then(result => {
        TALKMOD = result.comments || [];
      })
      .catch(e => {
        TALKMOD = [];
        TALKMODERR = e.message;
      })
      .finally(() => {
        if (current?.kind === 'view' && current.v === 'admin') openView('admin', false);
      });
    return '<p class="dimtx">Loading comments&hellip;</p>';
  }
  if (TALKMODERR)
    return `<p class="bad">${esc(TALKMODERR)}${/switched on/.test(TALKMODERR) ? ' Add the D1 database binding (DB → nw-vault-talk) to the helper in Cloudflare.' : ''}</p>`;
  const where = text =>
    text.startsWith('note:')
      ? `<a class="wl" data-note="${esc(text.slice(5))}">${esc(text.slice(5))}</a>`
      : `Community loadout ${esc(text.slice(3))}`;
  return `<p class="dimtx small">Newest comments first, with anything people reported at the top. Deleting removes it for everyone.</p>
  <div class="tw"><table><thead><tr><th>When</th><th>Who</th><th>Where</th><th>Comment</th><th></th></tr></thead><tbody>
  ${
    TALKMOD.map(
      entry => `<tr class="${entry.reports ? 'talkreported' : ''}"><td class="nowrap">${talkAgo(entry.at)}</td><td>${esc(entry.name)}<div class="dimtx tiny">${esc(entry.uid)}</div></td><td class="small">${where(entry.target)}</td>
    <td class="small">${entry.reports ? `<b class="bad">${entry.reports} report${entry.reports > 1 ? 's' : ''}</b> ` : ''}${esc(entry.body)}</td><td><button class="mini danger" data-moddel="${entry.id}">Delete</button></td></tr>`
    ).join('') || '<tr><td colspan="5" class="dimtx">No comments yet.</td></tr>'
  }
  </tbody></table></div>`;
}
// Owner: delete buttons in the moderation list.
function talkModEvents() {
  document.querySelectorAll('[data-moddel]').forEach(
    button =>
      (button.onclick = () => {
        if (button.dataset.armed !== '1') {
          button.dataset.armed = '1';
          button.textContent = 'Click again';
          return;
        }
        talkApi({ op: 'del', id: +button.dataset.moddel })
          .then(() => {
            TALKMOD = TALKMOD.filter(entry => entry.id !== +button.dataset.moddel);
            openView('admin', false);
            toast('Comment deleted');
          })
          .catch(e => toast(e.message));
      })
  );
}

/* =====================================================================================================================
   siteedit.js - the Site editor (owner only) and the saved site changes everyone sees
   ---------------------------------------------------------------------------------------------------------------------
   What it does
   - Every visitor: loads the owner's saved changes from the helper (GET /siteconfig) and applies them:
       styles   -> CSS rules (size, spacing, colours, hide, nudge) written into one <style> tag
       texts    -> replacement text for headings, labels and buttons (always plain text, never HTML)
       filters  -> "quick filter" buttons on the Items page and in the builder's item popup (e.g. Mutations),
                   each one a set of rules run against the item database (items.json)
   - The owner: Admin > Site editor > "Start editing" turns on an editing mode on the live site. Click anything to select
     it, then resize it (corner handle), nudge it (move handle or arrow keys), or change it in the small popup under it.
     "Save to site" sends the changes to the helper, which checks them (cleanSiteCfg in worker.js) and stores them.
   - Safety: only the owner can save (the helper checks OWNER_DISCORD_ID on every call). The helper only keeps simple CSS
     properties and values, and text is put on the page with textContent, so saved changes can't add scripts or links.
   Main names
   - SITECFG       the saved changes (what visitors see)
   - SE            the editor's state while editing (draft copy, selection, undo list), null otherwise
   - applySiteCfg  writes the styles and texts onto the page; runs again after every page change (MutationObserver)
   - seFilterList / seMatch   the quick filter buttons and their rules
   - siteEditHTML / siteEditEvents   the Admin > Site editor tab
   Last edited: 2026/12/01 12:00 - short local names (p, s, t, v, k ...) renamed to plain words, plus a data-keys guide; same program otherwise (test copy only). Before that, 2026/11/30 17:15 - popups can be edited: the builder's slot popup and option lists stay open while editing, clicks
     in Select mode no longer close them, and text changes apply inside popups too. (Before: 29 Nov 2026, new Site editor.)
   ===================================================================================================================== */

/* ---------------- DATA KEYS ----------------
   Saved changes are plain objects: sel (CSS selector of the element), page, props (style changes), note, text. When this file reads game data it uses the
   one-letter keys explained at the top of items.js and gear.js (n name, t type, s slot ...).
   -------------------------------------------- */

let SITECFG = { styles: [], texts: [], filters: [] },
  SE = null, // editor state while editing, null otherwise
  SE_SAVES = 0; // how many earlier saves the helper keeps (for "Undo last save")

// Properties the editor can change (the helper accepts the same list).
const SE_PROPS = [
  ['width', 'Width', 'e.g. 320px or 50%'],
  ['height', 'Height', 'e.g. 200px or auto'],
  ['padding', 'Inner space', 'e.g. 12px or 8px 16px'],
  ['margin', 'Outer space', 'e.g. 0 0 12px'],
  ['gap', 'Gap between items', 'e.g. 10px'],
  ['font-size', 'Text size', 'e.g. 16px'],
  ['border-radius', 'Corner rounding', 'e.g. 8px'],
  ['order', 'Order in its row', 'e.g. -1 to go first']
];
// Item fields a quick filter can test, as shown in Admin.
const SE_FIELDS = {
  src: 'Where it drops',
  n: 'Name',
  t: 'Weapon type',
  s: 'Slot',
  r: 'Kind (Named, Set, Loot ...)',
  w: 'Armour weight',
  g: 'Gear score',
  era: 'Era (s10 or old)',
  p: 'Perks'
};
const SE_OPS = { has: 'contains', not: "doesn't contain", is: 'is exactly', min: 'at least', max: 'at most' };
const SE_SLOTS = ['', 'Weapon', 'Shield', 'Helmet', 'Chest', 'Gloves', 'Pants', 'Boots', 'Amulet', 'Ring', 'Earring'];
// Classes that only show a state (selected, open ...), left out of selectors so a rule keeps matching.
const SE_STATE = new Set(['on', 'open', 'active', 'sel', 'selected', 'hover', 'focus', 'editing', 'misfit', 'bad', 'err',
  'show', 'hide', 'off', 'done', 'cur', 'go', 'home', 'closed', 'dragging']);
// Attributes that name a thing on the site (more stable than class names), used in selectors when present.
// Class names that change with the season, rarity or era, also left out (e.g. the banner's bn-harvest).
const seSkipCls = c => SE_STATE.has(c) || c.startsWith('se-') || /^(bn|rar|era)-/.test(c);
const SE_ATTRS = ['data-sloted', 'data-h', 'data-view', 'data-is', 'data-ir', 'data-admtab', 'id'];

/* ---------- loading and applying ---------- */

// Clean up whatever came back from the helper so the rest of the code can trust its shape.
function seNorm(c) {
  c = c && typeof c === 'object' ? c : {};
  return {
    styles: Array.isArray(c.styles) ? c.styles : [],
    texts: Array.isArray(c.texts) ? c.texts : [],
    filters: Array.isArray(c.filters) ? c.filters : [],
    updated: c.updated || '',
    by: c.by || ''
  };
}
// Load the saved changes (called once at start-up) and keep them applied as pages change.
async function loadSiteCfg() {
  if (CFG.worker)
    try {
      const response = await fetch(CFG.worker + '/siteconfig', { cache: 'no-cache' });
      if (response.ok) SITECFG = seNorm(await response.json());
    } catch (error) {}
  const main = document.getElementById('main');
  if (main && !main.__seObs) {
    let queued = false;
    main.__seObs = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        applySiteCfg();
      });
    });
    main.__seObs.observe(main, { childList: true, subtree: true });
    // popups (the builder's slot popup, option lists) live outside the main area: watch those too
    new MutationObserver(ms => {
      if (queued || ms.every(entry => entry.target.closest && entry.target.closest('.se-ui'))) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        applySiteCfg();
      });
    }).observe(document.body, { childList: true, subtree: false });
  }
  applySiteCfg();
  if (SITECFG.filters.length && current?.kind === 'view' && ['items', 'gear'].includes(current.v)) openView(current.v, false);
}
// Which page is showing: a view name (gear, items ...), "home" or "note".
function sePage() {
  if (document.getElementById('main')?.classList.contains('home')) return 'home';
  return current?.kind === 'view' ? current.v : 'note';
}
// A selector scoped to one page, or to every page when page is "".
const seScope = (sel, page) => (page ? `html[data-azpage="${page}"] ${sel}` : sel);
// Write the styles into the page and put the replacement texts in place.
function applySiteCfg(cfg) {
  cfg = cfg || (SE ? SE.draft : SITECFG);
  document.documentElement.dataset.azpage = sePage();
  let tag = document.getElementById('sitecfg-css');
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'sitecfg-css';
    document.head.appendChild(tag);
  }
  const css = cfg.styles
    .map(style => {
      const body = Object.entries(style.props || {})
        .map(([key, value]) => `${key}:${value} !important;`)
        .join('');
      return body ? `${seScope(style.sel, style.page)}{${body}}` : '';
    })
    .join('\n');
  if (tag.textContent !== css) tag.textContent = css;
  const page = sePage();
  for (const text of cfg.texts) {
    if (text.page && text.page !== page) continue;
    let els = [];
    try {
      els = document.querySelectorAll(text.sel);
    } catch (error) {}
    els.forEach(element => {
      if (element.isContentEditable) return; // being edited right now
      if (element.textContent !== text.text) element.textContent = text.text;
    });
  }
  if (SE) seDrawBox();
}

/* ---------- quick filter buttons (Items page and the builder) ---------- */

// The filter buttons for one place ("items" or "builder"), optionally only those for one slot.
function seFilterList(where, slot) {
  return SITECFG.filters.filter(
    filter => (filter.where === 'both' || filter.where === where) && (!slot || !filter.slot || filter.slot === slot || (filter.slot === 'Weapon' && slot === 'Shield'))
  );
}
// The value of one item field as text (lists joined), for testing a rule.
function seField(item, f) {
  if (f === 'era') return itemEra(item);
  if (f === 'src') return (item.src || []).join(' | ');
  if (f === 'p') return (item.p || []).join(' | ');
  return item[f] == null ? '' : String(item[f]);
}
// Does an item pass every rule of a filter? "contains" accepts several words separated by | (any of them).
function seMatch(item, f) {
  if (f.slot && item.s !== f.slot) return false;
  return (f.rules || []).every(rule => {
    const value = seField(item, rule.f).toLowerCase(),
      want = String(rule.v || '').toLowerCase();
    const any = want.split('|').map(part => part.trim()).filter(Boolean);
    if (rule.op === 'has') return !any.length || any.some(entry => value.includes(entry));
    if (rule.op === 'not') return !any.some(entry => value.includes(entry));
    if (rule.op === 'is') return any.some(entry => value === entry);
    if (rule.op === 'min') return parseFloat(value) >= parseFloat(want);
    if (rule.op === 'max') return parseFloat(value) <= parseFloat(want);
    return true;
  });
}
const seFilterById = id => SITECFG.filters.find(filter => filter.id === id);
// Ready-made example offered in Admin when there are no filters yet.
const SE_EXAMPLE = {
  id: 'mutations',
  label: 'Mutations',
  where: 'both',
  slot: 'Weapon',
  rules: [{ f: 'src', op: 'has', v: 'Mutat|(M1+)|(M2+)|(M3+)' }]
};

/* ---------- editing mode ---------- */

// Turn on editing (owner only; saving is checked again by the helper).
function seStart() {
  if (!(OWNER && OWNER.owner)) return toast('Log in with Discord as the site owner first');
  SE = { draft: JSON.parse(JSON.stringify(SITECFG)), el: null, browse: false, undo: [], dirty: 0, one: false, here: true };
  document.body.classList.add('se-on');
  document.addEventListener('mousemove', seHover, true);
  document.addEventListener('click', seClick, true);
  window.addEventListener('mousedown', seDown, true);
  window.addEventListener('pointerdown', seDown, true);
  document.addEventListener('keydown', seKey, true);
  window.addEventListener('scroll', seDrawBox, true);
  window.addEventListener('resize', seDrawBox);
  seToolbar();
  openNote(typeof SITE !== 'undefined' && NAMES[SITE.start] ? SITE.start : 'New World Home', true);
  toast('Editing on: click anything to select it');
}
// Turn editing off (unsaved changes are thrown away, the toolbar asks first).
function seStop() {
  document.body.classList.remove('se-on');
  document.removeEventListener('mousemove', seHover, true);
  document.removeEventListener('click', seClick, true);
  window.removeEventListener('mousedown', seDown, true);
  window.removeEventListener('pointerdown', seDown, true);
  document.removeEventListener('keydown', seKey, true);
  if (typeof pickerClose === 'function') pickerClose(true);
  window.removeEventListener('scroll', seDrawBox, true);
  window.removeEventListener('resize', seDrawBox);
  document.querySelectorAll('.se-ui').forEach(element => element.remove());
  document.querySelectorAll('[contenteditable].se-text').forEach(element => {
    element.contentEditable = 'false';
    element.classList.remove('se-text');
  });
  SE = null;
  applySiteCfg();
}
// Is this element part of the editor itself (toolbar, popup, outlines)?
const seIsUI = element => !!(element && element.closest && element.closest('.se-ui'));
// Remember the draft before a change, so Undo can step back.
function sePush() {
  SE.undo.push(JSON.stringify(SE.draft));
  if (SE.undo.length > 60) SE.undo.shift();
  SE.dirty++;
  seToolbar();
}
// The toolbar at the bottom of the screen.
function seToolbar() {
  let target = document.getElementById('setool');
  if (!target) {
    target = document.createElement('div');
    target.id = 'setool';
    target.className = 'se-ui';
    target.setAttribute('role', 'toolbar');
    target.setAttribute('aria-label', 'Site editor');
    document.body.appendChild(target);
  }
  target.innerHTML = `<b>Site editor</b>
    <span class="seseg"><button class="${SE.browse ? '' : 'on'}" data-se="select">Select</button><button class="${SE.browse ? 'on' : ''}" data-se="browse">Browse</button></span>
    <span class="dimtx tiny">${SE.browse ? 'Clicks work normally: open another page, or open a popup, then switch back to Select to edit it' : 'Click anything to change it (popups too). Arrow keys nudge it'}</span>
    <span class="setoolr"><span class="dimtx tiny">${SE.dirty ? SE.dirty + ' unsaved change' + (SE.dirty === 1 ? '' : 's') : 'No unsaved changes'}</span>
    <button data-se="undo" ${SE.undo.length ? '' : 'disabled'}>Undo</button>
    <button data-se="discard" ${SE.dirty ? '' : 'disabled'}>Discard</button>
    <button class="go" data-se="save" ${SE.dirty ? '' : 'disabled'}>Save to site</button>
    <button data-se="done">${SE.dirty ? 'Exit without saving' : 'Done'}</button></span>`;
  target.querySelectorAll('[data-se]').forEach(button => (button.onclick = () => seTool(button.dataset.se, button)));
}
// Toolbar buttons.
async function seTool(a, btn) {
  if (a === 'select' || a === 'browse') {
    SE.browse = a === 'browse';
    if (SE.browse) seSelect(null);
    document.getElementById('sehov')?.remove();
    return seToolbar();
  }
  if (a === 'undo' && SE.undo.length) {
    SE.draft = JSON.parse(SE.undo.pop());
    SE.dirty = Math.max(0, SE.dirty - 1);
    applySiteCfg();
    seToolbar();
    return SE.el && sePopup();
  }
  if (a === 'discard') {
    SE.draft = JSON.parse(JSON.stringify(SITECFG));
    SE.undo = [];
    SE.dirty = 0;
    seSelect(null);
    applySiteCfg();
    return seToolbar();
  }
  if (a === 'done') {
    if (SE.dirty && btn.dataset.sure !== '1') {
      btn.dataset.sure = '1';
      btn.textContent = 'Click again to throw away ' + SE.dirty + ' change' + (SE.dirty === 1 ? '' : 's');
      return;
    }
    seStop();
    return openView('admin', false);
  }
  if (a === 'save') {
    btn.disabled = true;
    btn.textContent = 'Saving...';
    try {
      const reply = await ownerApi('siteconfig_set', { cfg: SE.draft });
      SITECFG = seNorm(reply.cfg);
      SE_SAVES = reply.saves || 0;
      SE.draft = JSON.parse(JSON.stringify(SITECFG));
      SE.dirty = 0;
      SE.undo = [];
      toast('Saved: everyone sees it within a minute');
    } catch (error) {
      toast('Could not save: ' + error.message);
    }
    applySiteCfg();
    seToolbar();
  }
}
// Outline whatever the mouse is over (Select mode).
function seHover(e) {
  if (!SE || SE.browse || seIsUI(e.target)) return;
  const element = e.target;
  if (!element || element === document.body || element === document.documentElement) return;
  let element2 = document.getElementById('sehov');
  if (!element2) {
    element2 = document.createElement('div');
    element2.id = 'sehov';
    element2.className = 'se-ui';
    document.body.appendChild(element2);
  }
  const rect = element.getBoundingClientRect();
  Object.assign(element2.style, { left: rect.left + scrollX + 'px', top: rect.top + scrollY + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  element2.dataset.lab = seLabel(element);
}
// A short name for an element, shown on the outline.
function seLabel(element) {
  const c = [...element.classList].filter(entry => !seSkipCls(entry))[0];
  return element.tagName.toLowerCase() + (c ? '.' + c : '');
}
// In Select mode, pressing on the page doesn't reach the site at all: no focus change, nothing closes, so popups and option
// lists stay open while you select things inside them.
function seDown(event) {
  if (!SE || SE.browse || seIsUI(event.target) || event.target.isContentEditable) return;
  event.preventDefault();
  event.stopPropagation();
}
// Clicks in Select mode pick an element instead of doing what they normally do.
function seClick(event) {
  if (!SE || SE.browse || seIsUI(event.target)) return;
  if (event.target.isContentEditable) return; // typing new text
  event.preventDefault();
  event.stopPropagation();
  seSelect(event.target);
}
// Arrow keys nudge the selected element (Shift = 10px); Escape clears the selection.
function seKey(event) {
  if (!SE || !SE.el || SE.browse) return;
  if (event.target.closest && (event.target.closest('input, select, textarea') || event.target.isContentEditable)) return;
  if (event.key === 'Escape') return seSelect(null);
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!d) return;
  event.preventDefault();
  const step = event.shiftKey ? 10 : 1;
  const rule = seRule(true);
  if (!event.repeat) sePush();
  rule.props.position = 'relative';
  rule.props.left = (parseFloat(rule.props.left) || 0) + d[0] * step + 'px';
  rule.props.top = (parseFloat(rule.props.top) || 0) + d[1] * step + 'px';
  applySiteCfg();
  sePopup();
}
// Select an element (or nothing).
function seSelect(element) {
  SE.el = element;
  document.getElementById('sepop')?.remove();
  document.getElementById('sebox')?.remove();
  if (!element) return;
  seDrawBox();
  sePopup();
}

/* ---------- selectors: how a change finds its element again after the page is redrawn ---------- */

// One step of a selector: tag, a naming attribute if it has one, up to two lasting class names, and (for "just this
// one") its position among same-tag siblings.
function seStep(element, one) {
  let selector = element.tagName.toLowerCase();
  if (element.id && /^[a-z][\w-]*$/i.test(element.id)) return { s: '#' + element.id, stop: true };
  for (const a of SE_ATTRS) {
    const value = a === 'id' ? '' : element.getAttribute(a);
    // a naming attribute singles out one thing (e.g. the Chest card), so it's only used for "just this one"
    if (one && value && /^[\w|\- .]{1,60}$/.test(value)) return { s: `${selector}[${a}="${value}"]`, stop: false };
  }
  const cls = [...element.classList].filter(entry => /^[a-z][\w-]*$/i.test(entry) && !seSkipCls(entry)).slice(0, 2);
  if (cls.length) selector += '.' + cls.join('.');
  if (one && element.parentElement) {
    const sib = [...element.parentElement.children].filter(entry => entry.tagName === element.tagName);
    if (sib.length > 1) selector += `:nth-of-type(${sib.indexOf(element) + 1})`;
  }
  return { s: selector, stop: false };
}
// A selector for an element, from the page's main area down (at most 5 steps).
function seSelector(element, one) {
  const parts = [];
  let e = element;
  for (let index = 0; e && e !== document.body && index < 5; index++) {
    if (e.id === 'main') {
      parts.unshift('#main');
      break;
    }
    const st = seStep(e, one);
    parts.unshift(st.s);
    if (st.stop) break;
    e = e.parentElement;
  }
  return parts.join(' > ');
}
// How many elements a selector matches on this page.
function seCount(sel) {
  try {
    return document.querySelectorAll(sel).length;
  } catch (error) {
    return 0;
  }
}
// The selector and page the popup's changes go to, for the selected element.
function seTarget() {
  return { sel: seSelector(SE.el, SE.one), page: SE.here ? sePage() : '' };
}
// The draft rule for the selected element (made if missing when make is true).
function seRule(make) {
  const target = seTarget();
  let r = SE.draft.styles.find(style => style.sel === target.sel && style.page === target.page);
  if (!r && make) {
    r = { sel: target.sel, page: target.page, props: {}, note: seLabel(SE.el) };
    SE.draft.styles.push(r);
  }
  return r;
}
// Set (or clear, with an empty value) one property on the selected element.
function seSet(key, value, push = true) {
  if (push) sePush();
  const rule = seRule(true);
  if (value === '' || value == null) delete rule.props[key];
  else rule.props[key] = String(value);
  if (!Object.keys(rule.props).length) SE.draft.styles = SE.draft.styles.filter(style => style !== rule);
  applySiteCfg();
}

/* ---------- the outline with handles, and the popup under the selected element ---------- */

// Draw the selection outline with its resize (corner) and move (top-left) handles.
function seDrawBox() {
  if (!SE || !SE.el) return;
  if (!document.body.contains(SE.el)) {
    // the page was redrawn: find the same element again
    const found = SE.lastSel && document.querySelector(SE.lastSel);
    if (!found) return seSelect(null);
    SE.el = found;
  }
  SE.lastSel = seSelector(SE.el, true);
  let button = document.getElementById('sebox');
  if (!button) {
    button = document.createElement('div');
    button.id = 'sebox';
    button.className = 'se-ui';
    button.innerHTML =
      '<span class="semove" title="Drag to move (or use the arrow keys)" aria-label="Move">&#10021;</span><span class="sesize" title="Drag to resize" aria-label="Resize"></span>';
    document.body.appendChild(button);
    seDrag(button.querySelector('.semove'), 'move');
    seDrag(button.querySelector('.sesize'), 'size');
  }
  const rect = SE.el.getBoundingClientRect();
  Object.assign(button.style, { left: rect.left + scrollX + 'px', top: rect.top + scrollY + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  const element = document.getElementById('sepop');
  if (element) sePlace(element);
}
// Dragging a handle: "move" nudges the element (left/top), "size" sets its width and height.
function seDrag(h, mode) {
  h.onpointerdown = event => {
    event.preventDefault();
    event.stopPropagation();
    h.setPointerCapture(event.pointerId);
    sePush();
    const rect = SE.el.getBoundingClientRect(),
      rule = seRule(true),
      l0 = parseFloat(rule.props.left) || 0,
      t0 = parseFloat(rule.props.top) || 0,
      startX = event.clientX,
      startY = event.clientY;
    h.onpointermove = innerEvent => {
      const deltaX = Math.round(innerEvent.clientX - startX),
        deltaY = Math.round(innerEvent.clientY - startY);
      if (mode === 'move') {
        rule.props.position = 'relative';
        rule.props.left = l0 + deltaX + 'px';
        rule.props.top = t0 + deltaY + 'px';
      } else {
        rule.props.width = Math.max(20, Math.round(rect.width + deltaX)) + 'px';
        rule.props.height = Math.max(10, Math.round(rect.height + deltaY)) + 'px';
      }
      applySiteCfg();
    };
    h.onpointerup = () => {
      h.onpointermove = h.onpointerup = null;
      sePopup();
    };
  };
}
// Put the popup under the selected element (or above it if there's no room below).
function sePlace(popup) {
  const rect = SE.el.getBoundingClientRect(),
    w = Math.min(380, innerWidth - 16),
    below = innerHeight - rect.bottom > 300 || rect.top < 300;
  popup.style.width = w + 'px';
  popup.style.left = Math.max(8, Math.min(rect.left + scrollX, scrollX + innerWidth - w - 8)) + 'px';
  popup.style.top = (below ? rect.bottom + scrollY + 8 : Math.max(scrollY + 8, rect.top + scrollY - popup.offsetHeight - 8)) + 'px';
}
// Turn a colour the page uses (rgb(...)) into #rrggbb for the colour pickers.
function seHex(c) {
  const match = String(c).match(/\d+/g);
  return match && match.length >= 3 ? '#' + match.slice(0, 3).map(entry => (+entry).toString(16).padStart(2, '0')).join('') : '#000000';
}
// The popup with everything you can change on the selected element.
function sePopup() {
  if (!SE || !SE.el) return;
  const element = SE.el,
    target = seTarget(),
    rule = seRule(false),
    pr = (rule && rule.props) || {},
    computedStyle = getComputedStyle(element),
    leaf = !element.children.length && element.textContent.trim().length > 0 && element.textContent.length < 300,
    txt = SE.draft.texts.find(text => text.sel === target.sel && text.page === target.page);
  let element2 = document.getElementById('sepop');
  if (!element2) {
    element2 = document.createElement('div');
    element2.id = 'sepop';
    element2.className = 'se-ui gmbox sepop'; // not .gmodal, so closing the builder's popup leaves this one alone
    element2.setAttribute('role', 'dialog');
    element2.setAttribute('aria-label', 'Change this element');
    document.body.appendChild(element2);
  }
  const all = seCount(seSelector(element, false));
  element2.innerHTML = `<div class="sephead"><b>${esc(seLabel(element))}</b>
      <span><button class="mini" data-sep="parent" title="Select the box around it">&uarr; Bigger box</button> <button class="mini" data-sep="close" aria-label="Close">&times;</button></span></div>
    <div class="seopts">
      <label><input type="radio" name="seone" value="0" ${SE.one ? '' : 'checked'}> All ${all} like this</label>
      <label><input type="radio" name="seone" value="1" ${SE.one ? 'checked' : ''}> Just this one</label>
      <label><input type="checkbox" data-sep="here" ${SE.here ? 'checked' : ''}> Only on this page (${esc(sePage())})</label>
    </div>
    <div class="segrid">${SE_PROPS.map(
      ([key, lab, placeholder]) =>
        `<label><span>${lab}</span><input data-seprop="${key}" value="${esc(pr[key] || '')}" placeholder="${esc(key === 'width' || key === 'height' ? Math.round(parseFloat(computedStyle[key])) + 'px now' : placeholder)}" spellcheck="false"></label>`
    ).join('')}
      <label><span>Text colour</span><span class="secol"><input type="color" data-secol="color" value="${seHex(pr.color || computedStyle.color)}"><button class="mini" data-seclear="color" ${pr.color ? '' : 'disabled'}>Reset</button></span></label>
      <label><span>Background</span><span class="secol"><input type="color" data-secol="background" value="${seHex(pr.background || computedStyle.backgroundColor)}"><button class="mini" data-seclear="background" ${pr.background ? '' : 'disabled'}>Reset</button></span></label>
      <label><span>Text weight</span><select data-seprop="font-weight">${['', '400', '500', '600', '700'].map(entry => `<option value="${entry}" ${String(pr['font-weight'] || '') === entry ? 'selected' : ''}>${entry || 'As it was'}</option>`).join('')}</select></label>
      <label><span>Align text</span><select data-seprop="text-align">${['', 'left', 'center', 'right'].map(entry => `<option value="${entry}" ${(pr['text-align'] || '') === entry ? 'selected' : ''}>${entry || 'As it was'}</option>`).join('')}</select></label>
      <label class="sewide"><span>See-through</span><input type="range" min="0.1" max="1" step="0.05" data-seprop="opacity" value="${pr.opacity || 1}"></label>
    </div>
    ${leaf ? `<div class="setext"><button class="mini" data-sep="text">&#9998; Change the text</button>${txt ? ' <button class="mini" data-sep="untext">Put the old text back</button>' : ''}</div>` : ''}
    <div class="sebtns"><button class="mini" data-sep="hide">${pr.display === 'none' ? 'Show it again' : 'Hide it'}</button>
      ${pr.left || pr.top ? '<button class="mini" data-sep="unmove">Undo moving</button>' : ''}
      <button class="mini" data-sep="reset">Reset this</button></div>
    <div class="dimtx tiny sesel" title="${esc(target.sel)}">Matches ${seCount(target.sel)} on this page</div>`;
  sePlace(element2);
  element2.querySelectorAll('[data-seprop]').forEach(input => {
    const key = input.dataset.seprop;
    input.onfocus = () => sePush();
    input.oninput = () => seSet(key, input.value.trim(), false); // no redraw here: it would swallow a click on another button
  });
  element2.querySelectorAll('[data-secol]').forEach(input => {
    input.onfocus = () => sePush();
    input.oninput = () => seSet(input.dataset.secol, input.value, false);
  });
  element2.querySelectorAll('[data-seclear]').forEach(button => (button.onclick = () => (seSet(button.dataset.seclear, ''), sePopup())));
  element2.querySelectorAll('input[name="seone"]').forEach(input => (input.onchange = () => ((SE.one = input.value === '1'), sePopup())));
  element2.querySelectorAll('[data-sep]').forEach(button => {
    const a = button.dataset.sep;
    if (a === 'here') return (button.onchange = () => ((SE.here = button.checked), sePopup()));
    button.onclick = () => {
      if (a === 'close') return seSelect(null);
      if (a === 'parent') {
        const up = element.parentElement;
        return up && up.id !== 'main' && up !== document.body ? seSelect(up) : toast('That is the whole page area');
      }
      if (a === 'hide') return (seSet('display', pr.display === 'none' ? '' : 'none'), sePopup());
      if (a === 'unmove') {
        sePush();
        ['left', 'top', 'position'].forEach(entry => seSet(entry, '', false));
        return sePopup();
      }
      if (a === 'reset') {
        sePush();
        SE.draft.styles = SE.draft.styles.filter(style => !(style.sel === target.sel && style.page === target.page));
        SE.draft.texts = SE.draft.texts.filter(text => !(text.sel === target.sel && text.page === target.page));
        applySiteCfg();
        return sePopup();
      }
      if (a === 'untext') {
        sePush();
        SE.draft.texts = SE.draft.texts.filter(text => text !== txt);
        toast('The old text comes back when the page is next drawn');
        return sePopup();
      }
      if (a === 'text') {
        element.contentEditable = 'true';
        element.classList.add('se-text');
        element.focus();
        const before = element.textContent;
        element.onkeydown = event => {
          if (event.key === 'Enter') {
            event.preventDefault();
            element.blur();
          }
        };
        element.onblur = () => {
          element.contentEditable = 'false';
          element.classList.remove('se-text');
          element.onblur = element.onkeydown = null;
          const now = element.textContent.replace(/\s+/g, ' ').trim().slice(0, 300);
          if (now === before.trim()) return;
          sePush();
          SE.draft.texts = SE.draft.texts.filter(text => !(text.sel === target.sel && text.page === target.page));
          SE.draft.texts.push({ sel: target.sel, page: target.page, text: now });
          applySiteCfg();
          sePopup();
        };
      }
    };
  });
}

/* ---------- Admin > Site editor ---------- */

let SEADM = { filters: null, msg: '' }; // the filter-button form while you edit it in Admin

// Load what's saved (and how many earlier saves can be undone) when the tab opens.
async function seAdminLoad() {
  try {
    const reply = await ownerApi('siteconfig_get');
    SITECFG = seNorm(reply.cfg);
    SE_SAVES = reply.saves || 0;
  } catch (error) {
    SEADM.msg = 'Could not reach the helper: ' + error.message + ' (it needs Version 22).';
  }
  SEADM.filters = JSON.parse(JSON.stringify(SITECFG.filters));
  SEADM.loaded = true;
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'siteedit') openView('admin', false);
}
// How many items a filter finds (Season 10 and older), shown under each filter in Admin.
function seCountItems(f) {
  if (!ITEMDB) return '';
  const hit = ITEMDB.items.filter(item => seMatch(item, f));
  const s10 = hit.filter(index => itemEra(index) !== 'old').length;
  return `${hit.length} items match: ${s10} Season 10, ${hit.length - s10} pre-Nighthaven`;
}
// The Admin tab.
function siteEditHTML() {
  if (!SEADM.loaded) {
    seAdminLoad();
    return '<p class="dimtx">Loading the saved site changes&hellip;</p>';
  }
  const F = SEADM.filters;
  const desc = r =>
    Object.entries(r.props)
      .map(([key, value]) => (key === 'display' && value === 'none' ? 'hidden' : key === 'position' ? '' : `${key} ${value}`))
      .filter(Boolean)
      .join(', ');
  const rows = [
    ...SITECFG.styles.map((style, index) => `<tr><td>${esc(style.page || 'every page')}</td><td title="${esc(style.sel)}">${esc(style.note || style.sel.split(' > ').pop())}</td><td>${esc(desc(style))}</td><td><button class="mini" data-sedel="s${index}">Remove</button></td></tr>`),
    ...SITECFG.texts.map((text, index) => `<tr><td>${esc(text.page || 'every page')}</td><td title="${esc(text.sel)}">${esc(text.sel.split(' > ').pop())}</td><td>Text: "${esc(text.text)}"</td><td><button class="mini" data-sedel="t${index}">Remove</button></td></tr>`)
  ];
  return `${SEADM.msg ? `<p class="misfitmsg">${esc(SEADM.msg)}</p>` : ''}
  <p class="dimtx">Change the live site without code. Your changes are saved in the helper and everyone sees them within a minute; nothing needs publishing.</p>
  <div class="slots lobar"><div class="slot lcard"><div class="sh">Layout and text</div>
    <p class="dimtx tiny">Start editing, then click anything on the site: drag the corner to resize, drag the &#10021; to move, or use the popup for spacing, colours, text size, hiding and new wording. Use <b>Browse</b> on the toolbar to go to another page.</p>
    <div class="lbtns"><button class="mini go" id="sestart">&#128396; Start editing the site</button>
    <button class="mini" id="seundo" ${SE_SAVES ? '' : 'disabled'}>Undo last save${SE_SAVES ? ` (${SE_SAVES} kept)` : ''}</button>
    <button class="mini" id="seexport">Copy as JSON (backup)</button></div>
    ${SITECFG.updated ? `<p class="dimtx tiny">Last saved ${esc(new Date(SITECFG.updated).toLocaleString())}${SITECFG.by ? ' by ' + esc(SITECFG.by) : ''}</p>` : ''}</div></div>
  <h2>Saved changes</h2>
  ${rows.length ? `<table class="setab"><thead><tr><th>Page</th><th>What</th><th>Change</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table>` : '<p class="dimtx">None yet.</p>'}
  <h2>Quick filter buttons</h2>
  <p class="dimtx">Buttons that pick items from the item database by rules. They show on the Items page, in the builder's item popup, or both. "Contains" accepts several words with | between them (any of them counts).</p>
  ${F.map(
    (entry, index) => `<div class="slot lcard sefilt">
    <div class="two"><label class="lof"><span>Button label</span><input class="pk" data-sef="${index}:label" value="${esc(entry.label)}" maxlength="30"></label>
    <label class="lof"><span>Shows on</span><select class="pk" data-sef="${index}:where">${[['both', 'Items page and builder'], ['items', 'Items page'], ['builder', 'Builder']].map(([value, l]) => `<option value="${value}" ${entry.where === value ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <label class="lof"><span>Only for slot</span><select class="pk" data-sef="${index}:slot">${SE_SLOTS.map(innerEntry => `<option value="${innerEntry}" ${entry.slot === innerEntry ? 'selected' : ''}>${innerEntry || 'Any slot'}</option>`).join('')}</select></label>
    ${entry.rules.map(
      (rule, innerIndex) => `<div class="serule"><select data-ser="${index}:${innerIndex}:f">${Object.entries(SE_FIELDS).map(([key, value]) => `<option value="${key}" ${rule.f === key ? 'selected' : ''}>${value}</option>`).join('')}</select>
      <select data-ser="${index}:${innerIndex}:op">${Object.entries(SE_OPS).map(([key, value]) => `<option value="${key}" ${rule.op === key ? 'selected' : ''}>${value}</option>`).join('')}</select>
      <input data-ser="${index}:${innerIndex}:v" value="${esc(rule.v)}" maxlength="120"><button class="mini" data-serdel="${index}:${innerIndex}" aria-label="Remove rule">&times;</button></div>`
    ).join('')}
    <div class="lbtns"><button class="mini" data-seradd="${index}">Add a rule</button><button class="mini" data-sefdel="${index}">Remove this button</button><span class="dimtx tiny" data-secnt="${index}">${seCountItems(entry)}</span></div></div>`
  ).join('')}
  <div class="lbtns"><button class="mini" id="sefadd">Add a filter button</button>${F.some(entry => entry.id === 'mutations') ? '' : '<button class="mini" id="sefex">Add the Mutations example</button>'}
  <button class="mini go" id="sefsave">Save filter buttons</button></div>`;
}
// Save the whole config (used by Remove and the filter form).
async function seSaveCfg(cfg, msg) {
  try {
    const reply = await ownerApi('siteconfig_set', { cfg });
    SITECFG = seNorm(reply.cfg);
    SE_SAVES = reply.saves || 0;
    SEADM.filters = JSON.parse(JSON.stringify(SITECFG.filters));
    toast(msg);
  } catch (error) {
    toast('Could not save: ' + error.message);
  }
  applySiteCfg();
  openView('admin', false);
}
// Wire up the Admin tab.
function siteEditEvents() {
  const on = (id, f) => {
    const element = document.getElementById(id);
    if (element) element.onclick = f;
  };
  const F = SEADM.filters || [];
  on('sestart', seStart);
  on('seundo', async () => {
    try {
      const reply = await ownerApi('siteconfig_undo');
      SITECFG = seNorm(reply.cfg);
      SE_SAVES = reply.saves || 0;
      SEADM.filters = JSON.parse(JSON.stringify(SITECFG.filters));
      toast('Went back to the save before');
    } catch (error) {
      toast(error.message);
    }
    applySiteCfg();
    openView('admin', false);
  });
  on('seexport', () => {
    const json = JSON.stringify(SITECFG, null, 2);
    (navigator.clipboard ? navigator.clipboard.writeText(json) : Promise.reject()).then(
      () => toast('Copied. Paste it into a note to keep a backup'),
      () => toast('Could not copy here')
    );
  });
  document.querySelectorAll('[data-sedel]').forEach(
    button =>
      (button.onclick = () => {
        if (button.dataset.sure !== '1') {
          button.dataset.sure = '1';
          button.textContent = 'Sure?';
          return;
        }
        const cfg = JSON.parse(JSON.stringify(SITECFG)),
          key = button.dataset.sedel,
          index = +key.slice(1);
        (key[0] === 's' ? cfg.styles : cfg.texts).splice(index, 1);
        seSaveCfg(cfg, 'Removed');
      })
  );
  const recount = index => {
    const checkbox = document.querySelector(`[data-secnt="${index}"]`);
    if (checkbox) checkbox.textContent = seCountItems(F[index]);
  };
  document.querySelectorAll('[data-sef]').forEach(element => {
    element.oninput = element.onchange = () => {
      const [index, key] = element.dataset.sef.split(':');
      F[+index][key] = element.value;
      recount(+index);
    };
  });
  document.querySelectorAll('[data-ser]').forEach(element => {
    element.oninput = element.onchange = () => {
      const [index, innerIndex, key] = element.dataset.ser.split(':');
      F[+index].rules[+innerIndex][key] = element.value;
      recount(+index);
    };
  });
  document.querySelectorAll('[data-seradd]').forEach(
    button => (button.onclick = () => (F[+button.dataset.seradd].rules.push({ f: 'n', op: 'has', v: '' }), openView('admin', false)))
  );
  document.querySelectorAll('[data-serdel]').forEach(
    button =>
      (button.onclick = () => {
        const [index, innerIndex] = button.dataset.serdel.split(':').map(Number);
        F[index].rules.splice(innerIndex, 1);
        openView('admin', false);
      })
  );
  document.querySelectorAll('[data-sefdel]').forEach(button => (button.onclick = () => (F.splice(+button.dataset.sefdel, 1), openView('admin', false))));
  on('sefadd', () => {
    F.push({ id: 'f' + Date.now().toString(36), label: 'New button', where: 'both', slot: '', rules: [{ f: 'n', op: 'has', v: '' }] });
    openView('admin', false);
  });
  on('sefex', () => {
    F.push(JSON.parse(JSON.stringify(SE_EXAMPLE)));
    openView('admin', false);
  });
  on('sefsave', () => {
    const cfg = JSON.parse(JSON.stringify(SITECFG));
    cfg.filters = F.map(entry => ({ ...entry, id: String(entry.id || 'f' + Date.now().toString(36)).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30) || 'f1' }));
    seSaveCfg(cfg, 'Filter buttons saved');
  });
}

/* ---------- quick filter buttons in the builder's item popup ---------- */

// Does an item fit the slot being edited (weapon type, armour slot and weight, jewellery slot)?
function seSlotFits(kind, id, item) {
  if (kind === 'w') {
    const weaponType = G['w' + id];
    return item.s === 'Weapon' && (!weaponType || (WT2LOAD[item.t] || item.t) === weaponType);
  }
  if (item.s !== id) return false;
  const w = kind === 'a' && G.armor[id] && G.armor[id].wt;
  return !w || !item.w || item.w === w;
}
// The quick filter buttons for the slot in the popup, and the list of items for the one that's switched on.
function seQuickHTML(kind, id, path) {
  const slot = kind === 'w' ? 'Weapon' : id,
    fs = seFilterList('builder', slot);
  if (!fs.length || !ITEMDB) return '';
  const open = (SLOTEDIT && SLOTEDIT.qf) || '',
    f = open && seFilterById(open);
  let list = '';
  if (f) {
    const old = LS.get('nw_showold', false);
    let hits = ITEMDB.items.filter(item => seSlotFits(kind, id, item) && seMatch(item, f));
    const nOld = hits.filter(hit => hit.pre).length;
    if (!old) hits = hits.filter(hit => !hit.pre);
    hits.sort((first, second) => second.g - first.g || first.n.localeCompare(second.n));
    list = `<div class="qflist">${
      hits
        .slice(0, 60)
        .map(hit => `<button type="button" class="qfitem" data-qfitem="${esc(path)}|${esc(hit.n)}">${itemIcon(hit, 28)}<span>${esc(hit.n)}</span><span class="dimtx tiny">GS ${hit.g}${hit.pre ? ' &middot; older' : ''}</span></button>`)
        .join('') || `<span class="dimtx tiny">No ${old ? '' : 'Season 10 '}items for this slot match.</span>`
    }</div>${!old && nOld ? `<p class="dimtx tiny">${nOld} older (pre-Nighthaven) item${nOld === 1 ? '' : 's'} also match: tick "Also list older items" below to see ${nOld === 1 ? 'it' : 'them'}.</p>` : ''}${hits.length > 60 ? `<p class="dimtx tiny">Showing 60 of ${hits.length}. Type in the search box to narrow it down.</p>` : ''}`;
  }
  return `<div class="ipl">Quick filters</div><div class="qfbtns">${fs.map(entry => `<button type="button" class="chip ${open === entry.id ? 'on' : ''}" data-qf="${esc(entry.id)}">${esc(entry.label)}</button>`).join('')}</div>${list}`;
}

/* =====================================================================================================
   mapdata.js - Admin > Map data (owner only): the map's master list and your additions sheet.
   - Master list: every named monster, point of interest, glyph, lore page, ore and chest with its coordinates,
     made from the game data by build-map-places.py (map/layers.json and map/layers/*.json, one file per marker group).
     Read-only here: search, filter, download.
   - Your additions: rows you add on top. Action "add" puts something new on the map (a quest-only named, an Azoth
     change ...), "fix" changes an entry from the master list, "hide" leaves one off. Fix and hide match a Place key
     (Game ID@x,y = one exact place) or a plain Game ID (every place with that ID, e.g. all spawns of one named).
     Saved with the site's other owner edits (custom.json, key site/mapadd) through the helper's setdocs action,
     which only the owner can call. Everything shown is escaped (esc), and rows are checked before saving.
   Coordinates are metres: x = east, y = north, 0 to 14,336 (the game's own system).
   Main names: MAPD (state), mapDataHTML / mapDataEvents (the tab), mapAddCheck (row checks), mapCSV (downloads).
   Last edited: 2026/12/11 21:11 - the master list is read from the map's group files (map/layers.json + map/layers/*.json, about
     223,000 places in 39 groups) instead of the old places.json; Type = the group name. Before that, 2026/12/11 18:44 - new.
   ===================================================================================================== */
const MAP_SIZE = 14336;
const MAP_TYPES = ['Named monster', 'NPC', 'Point of interest', 'Lore page', 'Fishing spot', 'Glyph', 'Ore', 'Chest', 'Monster camp', 'Other'];
const MAP_ACTIONS = { add: 'Add new', fix: 'Fix an entry', hide: 'Hide an entry' };
const MAP_PAGE = 50;
let MAPD = { rows: null, made: '', err: '', q: '', type: '', terr: '', page: 0, add: null, addErr: '', saving: false, dirty: false };

// Load the master list (map/places.json) and your saved additions (owner only).
async function mapDataLoad() {
  MAPD.err = '';
  try {
    const index = await (await fetch('map/layers.json', { cache: 'no-cache' })).json();
    const groups = await Promise.all(
      index.layers.map(l =>
        fetch('map/layers/' + l.k + '.json', { cache: 'no-cache' })
          .then(r => r.json())
          .then(d => d.rows.map(([name, details, territory, x, y, id]) => ({ type: l.n, name, details, territory, x, y, id, source: l.section, key: id + '@' + x + ',' + y })))
      )
    );
    MAPD.rows = groups.flat();
    MAPD.made = index.made || '';
  } catch (error) {
    MAPD.rows = [];
    MAPD.err = "Couldn't load the map's group files (map/layers.json). Run build-map-places.py in the new-world-tools folder.";
  }
  try {
    const docs = (await ownerApi('getcustom')).docs || {};
    MAPD.add = ((docs['site/mapadd'] || {}).rows || []).map(r => ({ ...r }));
  } catch (error) {
    MAPD.add = [];
    MAPD.addErr = "Couldn't load your additions: " + error.message;
  }
  if (current && current.v === 'admin' && ADMTAB === 'mapdata') openView('admin', false);
}
// Rows of the master list that match the search, type and territory.
function mapFiltered() {
  const q = MAPD.q.trim().toLowerCase();
  return (MAPD.rows || []).filter(
    r =>
      (!MAPD.type || r.type === MAPD.type) &&
      (!MAPD.terr || r.territory === MAPD.terr) &&
      (!q || (r.name + ' ' + r.details + ' ' + r.id + ' ' + r.territory).toLowerCase().includes(q))
  );
}
// Check one additions row. Returns a list of problems (empty = fine).
function mapAddCheck(r, ids) {
  const bad = [];
  if (!MAP_ACTIONS[r.a]) bad.push('pick an action');
  const num = v => v !== '' && v != null && isFinite(+v) && +v >= 0 && +v <= MAP_SIZE;
  if (r.a === 'add') {
    if (!MAP_TYPES.includes(r.type)) bad.push('pick a type');
    if (!String(r.name || '').trim()) bad.push('needs a name');
    if (!num(r.x) || !num(r.y)) bad.push('x and y must be numbers from 0 to ' + MAP_SIZE);
  } else if (r.a === 'fix' || r.a === 'hide') {
    if (!String(r.id || '').trim()) bad.push('needs a Place key or Game ID');
    else if (ids && !ids.has(r.id)) bad.push('no place with that key or Game ID in the master list');
    if (r.a === 'fix' && (r.x !== '' || r.y !== '') && (!num(r.x) || !num(r.y))) bad.push('x and y must be numbers from 0 to ' + MAP_SIZE);
  }
  if (String(r.name || '').length > 80 || String(r.details || '').length > 120 || String(r.note || '').length > 200) bad.push('text too long');
  return bad;
}
// A CSV file the user can open in Excel (quotes doubled, every cell quoted).
function mapCSV(head, rows, file) {
  const cell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const text = '﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = file;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 500);
}
// The tab.
function mapDataHTML() {
  if (MAPD.rows === null) {
    mapDataLoad();
    return '<p class="dimtx">Loading the map data&hellip;</p>';
  }
  const all = MAPD.rows,
    list = mapFiltered(),
    pages = Math.max(1, Math.ceil(list.length / MAP_PAGE));
  MAPD.page = Math.min(MAPD.page, pages - 1);
  const shown = list.slice(MAPD.page * MAP_PAGE, (MAPD.page + 1) * MAP_PAGE);
  const counts = {};
  all.forEach(r => (counts[r.type] = (counts[r.type] || 0) + 1));
  const terrs = [...new Set(all.map(r => r.territory).filter(Boolean))].sort();
  const chip = (v, l) => `<button class="chip ${MAPD.type === v ? 'on' : ''}" data-mdtype="${esc(v)}">${l}</button>`;
  const ids = new Set(all.flatMap(r => [r.id, r.key])); // fix/hide may name one place (key) or every place with a Game ID
  const add = MAPD.add || [];
  const sum = { add: 0, fix: 0, hide: 0 };
  add.forEach(r => sum[r.a] != null && sum[r.a]++);
  const opt = (list2, v) => list2.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('');
  return `<p class="dimtx">The map's master list is made from the game data (${esc(MAPD.made || 'date unknown')}), so it's never edited here: anything you add, fix or hide goes in <b>Your additions</b> below, which is applied on top. Coordinates are metres, x = east and y = north, 0 to ${MAP_SIZE.toLocaleString('en')}.</p>
  ${MAPD.err ? `<p class="bad">${esc(MAPD.err)}</p>` : ''}
  <h2>Master list <span class="dimtx">${all.length.toLocaleString('en')} places</span></h2>
  <div class="presetbar">${chip('', 'All')}${Object.keys(counts).sort().map(k => chip(k, esc(k) + ' <span class="dimtx">' + counts[k].toLocaleString('en') + '</span>')).join('')}</div>
  <div class="mdbar"><input id="mdq" class="isearch" placeholder="Search names, details, Game IDs" value="${esc(MAPD.q)}" autocomplete="off">
    <select id="mdterr" class="pk"><option value="">Every territory</option>${terrs.map(t => `<option ${t === MAPD.terr ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
    <button class="mini" id="mdcsv">&#11015; Download these ${list.length.toLocaleString('en')} as CSV</button></div>
  <div class="tw"><table class="mdtable"><thead><tr><th>Type</th><th>Name</th><th>Details</th><th>Territory</th><th class="r">X</th><th class="r">Y</th><th>Game ID</th><th></th></tr></thead><tbody>
  ${shown.map(r => `<tr><td>${esc(r.type)}</td><td>${esc(r.name)}</td><td class="dimtx">${esc(r.details)}</td><td>${esc(r.territory || '-')}</td><td class="r">${r.x}</td><td class="r">${r.y}</td><td class="dimtx tiny">${esc(r.id)}</td>
    <td class="nowrap"><button class="mini" data-mdfix="${esc(r.key)}" title="Add a row below to change this entry">Fix</button><button class="mini" data-mdhide="${esc(r.key)}" title="Add a row below to leave this entry off the map">Hide</button></td></tr>`).join('') || '<tr><td colspan="8" class="dimtx">Nothing matches.</td></tr>'}
  </tbody></table></div>
  <div class="presetbar"><button class="mini" data-mdpage="-1" ${MAPD.page ? '' : 'disabled'}>&larr; Previous</button><span class="dimtx">Page ${MAPD.page + 1} of ${pages}</span><button class="mini" data-mdpage="1" ${MAPD.page + 1 < pages ? '' : 'disabled'}>Next &rarr;</button></div>
  <h2>Your additions <span class="dimtx">${sum.add} new, ${sum.fix} fixed, ${sum.hide} hidden</span></h2>
  <p class="dimtx">Add what the game data misses, fix an entry (fill in only what changes; blank keeps the game's value) or hide one. <b>Fix</b> and <b>Hide</b> in the list fill in that exact place's key; type a plain Game ID instead to change every place with that ID. Press <b>Save</b> to keep your changes; they're checked first.</p>
  ${MAPD.addErr ? `<p class="bad">${esc(MAPD.addErr)}</p>` : ''}
  <div class="tw"><table class="mdtable mdadd"><thead><tr><th>Action</th><th>Type</th><th>Name</th><th>Details</th><th>Territory</th><th>X</th><th>Y</th><th>Place key or Game ID</th><th>Note</th><th></th></tr></thead><tbody>
  ${add.map((r, i) => {
    const bad = mapAddCheck(r, ids);
    return `<tr class="${bad.length ? 'mdbad' : ''}"><td><select class="pk" data-mdf="a" data-mdi="${i}">${opt(Object.entries(MAP_ACTIONS), r.a)}</select></td>
      <td><select class="pk" data-mdf="type" data-mdi="${i}"><option value=""></option>${opt(MAP_TYPES.map(t => [t, t]), r.type)}</select></td>
      ${['name', 'details', 'territory'].map(f => `<td><input class="pk" data-mdf="${f}" data-mdi="${i}" value="${esc(r[f] || '')}" maxlength="${f === 'details' ? 120 : 80}"></td>`).join('')}
      ${['x', 'y'].map(f => `<td><input class="pk mdnum" data-mdf="${f}" data-mdi="${i}" value="${esc(r[f] == null ? '' : r[f])}" inputmode="decimal"></td>`).join('')}
      <td><input class="pk" data-mdf="id" data-mdi="${i}" value="${esc(r.id || '')}" maxlength="120"></td>
      <td><input class="pk" data-mdf="note" data-mdi="${i}" value="${esc(r.note || '')}" maxlength="200" placeholder="Why"></td>
      <td><button class="mini" data-mddel="${i}" title="Remove this row">&times;</button></td></tr>
      ${bad.length ? `<tr class="mdbadmsg"><td colspan="10">&#9888; Row ${i + 1}: ${esc(bad.join('; '))}</td></tr>` : ''}`;
  }).join('') || '<tr><td colspan="10" class="dimtx">No additions yet.</td></tr>'}
  </tbody></table></div>
  <div class="lbtns"><button class="mini" id="mdnew">&#65291; Add a row</button><button class="mini go" id="mdsave" ${MAPD.saving ? 'disabled' : ''}>${MAPD.saving ? 'Saving&hellip;' : MAPD.dirty ? 'Save (unsaved changes)' : 'Save'}</button><button class="mini" id="mdaddcsv">&#11015; Download additions as CSV</button></div>`;
}
// Wire up the tab.
function mapDataEvents() {
  const main = document.getElementById('main');
  const redraw = () => openView('admin', false);
  main.querySelectorAll('[data-mdtype]').forEach(b => (b.onclick = () => ((MAPD.type = b.dataset.mdtype), (MAPD.page = 0), redraw())));
  main.querySelectorAll('[data-mdpage]').forEach(b => (b.onclick = () => ((MAPD.page += +b.dataset.mdpage), redraw())));
  const q = document.getElementById('mdq');
  if (q) {
    let timer;
    q.oninput = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        MAPD.q = q.value;
        MAPD.page = 0;
        redraw();
        const again = document.getElementById('mdq');
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }, 250);
    };
  }
  const terr = document.getElementById('mdterr');
  if (terr) terr.onchange = () => ((MAPD.terr = terr.value), (MAPD.page = 0), redraw());
  const csv = document.getElementById('mdcsv');
  if (csv)
    csv.onclick = () =>
      mapCSV(['Type', 'Name', 'Details', 'Territory', 'X', 'Y', 'Game ID', 'Source', 'Place key'], mapFiltered().map(r => [r.type, r.name, r.details, r.territory, r.x, r.y, r.id, r.source, r.key]), 'azoth-map-places.csv');
  // Fix / Hide from the master list: a new additions row with the entry's details filled in
  const fromMaster = (id, a) => {
    const r = (MAPD.rows || []).find(entry => entry.key === id);
    if (!r) return;
    MAPD.add.push(a === 'hide' ? { a, type: r.type, name: r.name, details: '', territory: '', x: '', y: '', id, note: '' } : { a, type: r.type, name: r.name, details: r.details, territory: r.territory, x: r.x, y: r.y, id, note: '' });
    MAPD.dirty = true;
    redraw();
    toast(a === 'hide' ? 'Added a Hide row at the bottom. Save to keep it.' : 'Added a Fix row at the bottom: change what you need, then Save.');
  };
  main.querySelectorAll('[data-mdfix]').forEach(b => (b.onclick = () => fromMaster(b.dataset.mdfix, 'fix')));
  main.querySelectorAll('[data-mdhide]').forEach(b => (b.onclick = () => fromMaster(b.dataset.mdhide, 'hide')));
  // editing the additions: keep typing smooth (no redraw per key); redraw when a dropdown changes
  main.querySelectorAll('[data-mdf]').forEach(el => {
    const set = () => {
      const r = MAPD.add[+el.dataset.mdi];
      if (!r) return;
      r[el.dataset.mdf] = el.value;
      MAPD.dirty = true;
    };
    el.oninput = set;
    el.onchange = () => (set(), el.tagName === 'SELECT' && redraw());
  });
  main.querySelectorAll('[data-mddel]').forEach(b => (b.onclick = () => (MAPD.add.splice(+b.dataset.mddel, 1), (MAPD.dirty = true), redraw())));
  const nw = document.getElementById('mdnew');
  if (nw) nw.onclick = () => (MAPD.add.push({ a: 'add', type: '', name: '', details: '', territory: '', x: '', y: '', id: '', note: '' }), (MAPD.dirty = true), redraw());
  const ac = document.getElementById('mdaddcsv');
  if (ac)
    ac.onclick = () =>
      mapCSV(['Action', 'Type', 'Name', 'Details', 'Territory', 'X', 'Y', 'Place key or Game ID', 'Note'], MAPD.add.map(r => [r.a, r.type, r.name, r.details, r.territory, r.x, r.y, r.id, r.note]), 'azoth-map-additions.csv');
  const sv = document.getElementById('mdsave');
  if (sv)
    sv.onclick = async () => {
      const ids = new Set((MAPD.rows || []).flatMap(r => [r.id, r.key]));
      const wrong = MAPD.add.map((r, i) => [i, mapAddCheck(r, ids)]).filter(([, bad]) => bad.length);
      if (wrong.length) {
        redraw();
        return toast('Not saved: ' + wrong.length + ' row' + (wrong.length > 1 ? 's need' : ' needs') + ' fixing (shown in red)');
      }
      if (MAPD.add.length > 2000) return toast('Not saved: keep it under 2,000 rows');
      const clean = MAPD.add.map(r => ({
        a: r.a,
        type: r.type || '',
        name: String(r.name || '').trim().slice(0, 80),
        details: String(r.details || '').trim().slice(0, 120),
        territory: String(r.territory || '').trim().slice(0, 80),
        x: r.x === '' || r.x == null ? '' : Math.round(+r.x),
        y: r.y === '' || r.y == null ? '' : Math.round(+r.y),
        id: String(r.id || '').trim().slice(0, 120),
        note: String(r.note || '').trim().slice(0, 200)
      }));
      MAPD.saving = true;
      redraw();
      try {
        await ownerApi('setdocs', { ops: [{ path: 'site/mapadd', data: { rows: clean, updated: new Date().toISOString() } }] });
        MAPD.add = clean;
        MAPD.dirty = false;
        toast('Saved ' + clean.length + ' row' + (clean.length === 1 ? '' : 's'));
      } catch (error) {
        toast('Not saved: ' + error.message);
      }
      MAPD.saving = false;
      redraw();
    };
}

/* =====================================================================================================
   timers.js - countdown rings on the home banner, set up in Admin > Timers (owner only). No code edits needed.
   - Up to 4 timer slots. Each one has a start, an end (or a length: start + length = end), and the words under it.
   - Before the start: the ring counts down to the start ("Until Playtest 3 / Goes Live").
     While it's on:    the ring counts down to the end ("Until Playtest 3 / Ends").
     After the end:    the ring is gone from the site by itself.
   - One size setting for every ring (the circles' width in pixels on a big screen; laptops and phones get smaller).
   - Saved with the site's other owner edits (custom.json, key site/timers) through the helper's setdocs action,
     which only the owner can call. Visitors read it from custom.json. Words are escaped (esc) before showing.
   - The rings update themselves every 20 seconds, so a timer that starts or ends switches over without a reload.
   Times: the Admin boxes are in your own computer's time; they're saved as exact moments (milliseconds, UTC),
   so every visitor sees the same countdown, with dates written in their own time.
   Main names: TIMERS (saved settings), timerRingsHTML (the rings), timerLines (the lines under the home title),
   timersHTML / timersEvents (the Admin tab), timerCheck (checks before saving).
   Last edited: 2026/12/11 20:13 - each timer has its own colours (before it starts / while it's on), and turns red in its last 24 hours (tick box, on by default). Before that, 2026/12/11 20:08 - new: replaces the two rings that were written into app2.js (Playtest 2, Azoth Servers).
   ===================================================================================================== */
const TIMER_SLOTS = 4;
const TIMER_MIN_SIZE = 60, TIMER_MAX_SIZE = 180;
const MIN_MS = 60 * 1000;
const TIMER_GOLD = '#d8b25a', TIMER_GREEN = '#6fd3a6', TIMER_RED = '#e5484d'; // starting colours, and the last-24-hours red
const timerColour = (c, fallback) => (/^#[0-9a-f]{6}$/i.test(String(c || '')) ? c : fallback);

// Until you save something in Admin > Timers, the site uses these (the two rings the code used to have).
const TIMERS_DEFAULT = {
  size: 112,
  slots: [
    { on: true, name: 'Playtest 2', start: Date.UTC(2026, 11, 4, 14), end: Date.UTC(2026, 11, 9, 14), from: Date.UTC(2026, 11, 1), before: 'Until Playtest\nGoes Live', during: 'Until Playtest\nEnds', line: true, colour: TIMER_GOLD, colourLive: TIMER_GREEN, red24: true },
    { on: true, name: 'Azoth Servers', start: Date.UTC(2027, 1, 1), end: Date.UTC(2027, 1, 8), from: Date.UTC(2026, 11, 1), before: 'Until Azoth Servers\nGo Live', during: 'Azoth Servers\nAre Live', line: true, colour: TIMER_GOLD, colourLive: TIMER_GREEN, red24: true }
  ]
};
let TIMERS = null; // the saved settings, once loaded (null = not loaded yet, the defaults are used)
let TIMERS_EDIT = null; // Admin > Timers: the copy being edited
let TIMERS_SAVING = false, TIMERS_DIRTY = false;

// A blank slot.
const timerBlank = () => ({ on: false, name: '', start: null, end: null, from: null, before: 'Until {name}\nStarts', during: 'Until {name}\nEnds', line: true, colour: TIMER_GOLD, colourLive: TIMER_GREEN, red24: true });
// The settings in use, always with 4 slots.
function timerSettings() {
  const t = TIMERS || TIMERS_DEFAULT;
  const slots = (t.slots || []).slice(0, TIMER_SLOTS);
  while (slots.length < TIMER_SLOTS) slots.push(timerBlank());
  return { size: Math.min(TIMER_MAX_SIZE, Math.max(TIMER_MIN_SIZE, +t.size || 112)), slots };
}

// Load the saved timers (everyone reads custom.json; the newest copy, not the browser's old one).
async function loadTimers() {
  try {
    const response = await fetch('custom.json', { cache: 'no-cache' });
    if (!response.ok) return;
    const saved = ((await response.json()).docs || {})['site/timers'];
    if (saved && Array.isArray(saved.slots)) TIMERS = saved;
  } catch (error) {}
  timerRefresh();
}

// Where a timer is right now: 'off', 'soon' (before the start), 'live' (between start and end) or 'over'.
function timerState(slot, time = Date.now()) {
  if (!slot || !slot.on || !slot.start || !slot.end || slot.end <= slot.start) return 'off';
  if (time >= slot.end) return 'over';
  return time >= slot.start ? 'live' : 'soon';
}
// "52d 4h", "7h 12m" or "12m" left.
function timerLeft(ms) {
  ms = Math.max(0, ms);
  const days = Math.floor(ms / DAY_MS), hours = Math.floor((ms % DAY_MS) / HOUR_MS), mins = Math.floor((ms % HOUR_MS) / MIN_MS);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}
// "3 days" / "5 hours" / "20 minutes", for the lines under the home title.
function timerWords(ms) {
  if (ms > DAY_MS) { const d = Math.ceil(ms / DAY_MS); return `${d} day${d === 1 ? '' : 's'}`; }
  if (ms > HOUR_MS) { const h = Math.ceil(ms / HOUR_MS); return `${h} hour${h === 1 ? '' : 's'}`; }
  const m = Math.max(1, Math.ceil(ms / MIN_MS)); return `${m} minute${m === 1 ? '' : 's'}`;
}
// The words under a ring: {name} becomes the timer's name, a new line stays a new line. Escaped first.
const timerCaption = (text, name) => esc(String(text || '').replace(/\{name\}/g, name || '')).replace(/\n/g, '<br>');

// One ring. The ring is full at its "from" moment and empty at the moment it counts down to.
function timerRing(slot, index, time) {
  const state = timerState(slot, time);
  if (state === 'off' || state === 'over') return '';
  const target = state === 'live' ? slot.end : slot.start;
  // before the start the ring empties from the "from" moment (when the timer was set up); during, from the start
  const from = state === 'live' ? slot.start : Math.min(slot.from || slot.start - 7 * DAY_MS, slot.start - MIN_MS);
  const frac = Math.min(1, Math.max(0, (target - time) / (target - from)));
  const r = 33, c = 2 * Math.PI * r;
  const title = `${slot.name || 'Event'}: ${formatLocalDateTime(slot.start)} to ${formatLocalDateTime(slot.end)}`;
  // its own colour (one before the start, one while it's on); red in the last 24 hours of either countdown
  const urgent = slot.red24 !== false && target - time < DAY_MS;
  const colour = urgent ? TIMER_RED : state === 'live' ? timerColour(slot.colourLive, TIMER_GREEN) : timerColour(slot.colour, TIMER_GOLD);
  return `<div class="evring ev-${state}${urgent ? ' ev-urgent' : ''}" data-timer="${index}" title="${esc(title)}" style="--ev-c:${colour}"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${r}" class="ev-bg"/><circle cx="36" cy="36" r="${r}" class="ev-fg" stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 36 36)"/></svg><div class="ev-txt"><b>${timerLeft(target - time)}</b></div><div class="ev-cap">${timerCaption(state === 'live' ? slot.during : slot.before, slot.name)}</div></div>`;
}
// Every ring that's showing right now, side by side (slot 1 on the left). Empty when none are.
function timerRingsHTML() {
  const t = timerSettings(), time = Date.now();
  const rings = t.slots.map((slot, i) => timerRing(slot, i, time)).join('');
  return rings ? `<div class="evrings" style="--ring-base:${t.size}px">${rings}</div>` : '';
}
// The lines under the home title, one per showing timer that has "line" ticked.
function timerLines() {
  const time = Date.now();
  return timerSettings()
    .slots.filter(slot => slot.line)
    .map(slot => {
      const state = timerState(slot, time), name = esc(slot.name || 'The event');
      if (state === 'soon') return `<p class="end">${name} starts ${esc(formatLocalDateTime(slot.start))}, in ${timerWords(slot.start - time)}.</p>`;
      if (state === 'live') return `<p class="end">${name} is on now, until ${esc(formatLocalDateTime(slot.end))} (${timerWords(slot.end - time)} left).</p>`;
      return '';
    })
    .join('');
}
// Redraw the rings in place (home page only): called every 20 s and after loading or saving.
function timerRefresh() {
  const banner = document.querySelector('.banner');
  if (!banner) return;
  const old = banner.querySelector('.evrings');
  const html = timerRingsHTML();
  if (old) {
    if (html) old.outerHTML = html;
    else old.remove();
  } else if (html) banner.insertAdjacentHTML('afterbegin', html);
  banner.classList.toggle('hasrings', !!html);
}
setInterval(timerRefresh, 20000);

/* ---------- Admin > Timers ---------- */
// <input type="datetime-local"> wants "2026-12-04T14:00" in your own time; empty when not set.
function timerLocal(ms) {
  if (!ms) return '';
  const d = new Date(ms), pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const timerFromLocal = text => (text ? new Date(text).getTime() || null : null);
// Problems with one slot (empty list = fine). A slot that's switched off isn't checked.
function timerCheck(slot) {
  if (!slot.on) return [];
  const bad = [];
  if (!String(slot.name || '').trim()) bad.push('needs a name');
  if (!slot.start) bad.push('needs a start');
  if (!slot.end) bad.push('needs an end or a length');
  if (slot.start && slot.end && slot.end <= slot.start) bad.push('the end must be after the start');
  return bad;
}
// The tab.
let TIMERS_ADMIN_LOADED = false;
function timersHTML() {
  if (!TIMERS_ADMIN_LOADED) {
    TIMERS_ADMIN_LOADED = true;
    timersAdminLoad();
  }
  if (!TIMERS_EDIT) {
    const t = timerSettings();
    TIMERS_EDIT = { size: t.size, slots: t.slots.map(slot => ({ ...slot })) };
  }
  const t = TIMERS_EDIT, time = Date.now();
  const stateText = { off: 'Off', soon: 'Counting down to the start', live: 'On now: counting down to the end', over: 'Finished: not shown' };
  const slotHTML = (slot, i) => {
    const len = slot.start && slot.end && slot.end > slot.start ? slot.end - slot.start : 0;
    const days = Math.floor(len / DAY_MS), hours = Math.floor((len % DAY_MS) / HOUR_MS), mins = Math.round((len % HOUR_MS) / MIN_MS);
    const bad = timerCheck(slot), state = timerState(slot, time);
    return `<div class="tmslot ${bad.length ? 'tmbad' : ''}">
      <div class="tmhead"><label class="tmon"><input type="checkbox" data-tmf="on" data-tmi="${i}" ${slot.on ? 'checked' : ''}> <b>Timer ${i + 1}</b></label><span class="tmstate tm-${state}">${stateText[state]}</span></div>
      <label>Name <input class="pk" data-tmf="name" data-tmi="${i}" value="${esc(slot.name || '')}" maxlength="40" placeholder="e.g. Playtest 3"></label>
      <div class="tmrow">
        <label>Starts <input type="datetime-local" class="pk" data-tmf="start" data-tmi="${i}" value="${timerLocal(slot.start)}"></label>
        <label>Lasts <span class="tmlen"><input type="number" min="0" max="999" class="pk tmnum" data-tmlen="d" data-tmi="${i}" value="${len ? days : ''}"> days <input type="number" min="0" max="23" class="pk tmnum" data-tmlen="h" data-tmi="${i}" value="${len ? hours : ''}"> h <input type="number" min="0" max="59" class="pk tmnum" data-tmlen="m" data-tmi="${i}" value="${len ? mins : ''}"> min</span></label>
        <label>Ends <input type="datetime-local" class="pk" data-tmf="end" data-tmi="${i}" value="${timerLocal(slot.end)}"></label>
      </div>
      <div class="tmrow">
        <label>Words before it starts <textarea class="pk" rows="2" data-tmf="before" data-tmi="${i}" maxlength="60">${esc(slot.before || '')}</textarea></label>
        <label>Words while it's on <textarea class="pk" rows="2" data-tmf="during" data-tmi="${i}" maxlength="60">${esc(slot.during || '')}</textarea></label>
      </div>
      <div class="tmrow tmcols">
        <label class="tmon">Colour before it starts <input type="color" data-tmf="colour" data-tmi="${i}" value="${timerColour(slot.colour, TIMER_GOLD)}"></label>
        <label class="tmon">Colour while it's on <input type="color" data-tmf="colourLive" data-tmi="${i}" value="${timerColour(slot.colourLive, TIMER_GREEN)}"></label>
        <button class="mini" data-tmcolreset="${i}" title="Back to gold and green">Reset colours</button>
      </div>
      <label class="tmon"><input type="checkbox" data-tmf="red24" data-tmi="${i}" ${slot.red24 !== false ? 'checked' : ''}> Turn red in the last 24 hours (before it starts, and before it ends)</label>
      <label class="tmon"><input type="checkbox" data-tmf="line" data-tmi="${i}" ${slot.line ? 'checked' : ''}> Also a line under the home page title ("${esc(slot.name || 'Name')} starts &hellip; in 3 days")</label>
      <div class="tmprev">${slot.start && slot.end && slot.end > slot.start
        ? [['Before', slot.start - 3 * DAY_MS], ['On', slot.start + 1], ['Last 24 h', slot.end - 5 * HOUR_MS]]
            .map(([what, at]) => `<div class="tmpv"><span class="dimtx small">${what}</span>${timerRing({ ...slot, on: true, from: Math.min(slot.from || at - DAY_MS, at - DAY_MS) }, i, at)}</div>`)
            .join('')
        : '<span class="dimtx">The preview shows once it has a start and an end.</span>'}</div>
      ${bad.length ? `<p class="bad">&#9888; ${esc(bad.join('; '))}</p>` : state === 'over' ? '<p class="dimtx small">This one has finished, so it isn\'t on the site. Clear it or give it new dates to use the slot again.</p>' : ''}
      <button class="mini" data-tmclear="${i}">Clear this timer</button>
    </div>`;
  };
  return `<h2>Timers <span class="dimtx">countdown rings on the home page</span></h2>
  <p class="dimtx">Up to ${TIMER_SLOTS} rings, side by side, Timer 1 on the left. Each counts down to its start, then to its end, then disappears by itself. Set a start and either a length or an end: change one and the other follows. Times are in your computer's time (${esc(Intl.DateTimeFormat().resolvedOptions().timeZone || 'local')}); visitors see dates in theirs. In the words, a new line is a new line and <b>{name}</b> becomes the timer's name.</p>
  <div class="tmsize"><label>Ring size <input type="range" min="${TIMER_MIN_SIZE}" max="${TIMER_MAX_SIZE}" step="2" data-tmsize value="${t.size}"> <b id="tmsizev">${t.size} px</b></label><span class="dimtx">on a big screen; laptops get 85% of this and phones 70%.</span></div>
  <div class="tmgrid" style="--ring-base:${t.size}px">${t.slots.map(slotHTML).join('')}</div>
  <div class="lbtns"><button class="mini go" id="tmsave" ${TIMERS_SAVING ? 'disabled' : ''}>${TIMERS_SAVING ? 'Saving&hellip;' : TIMERS_DIRTY ? 'Save (unsaved changes)' : 'Save'}</button><button class="mini" id="tmundo" ${TIMERS_DIRTY ? '' : 'disabled'}>Undo my changes</button></div>
  <p class="dimtx small">Saving puts it on the live site within a minute or two (the site file is rebuilt). No Send or Publish needed.</p>`;
}
// Wire up the tab.
function timersEvents() {
  const main = document.getElementById('main');
  const redraw = () => {
    const y = window.scrollY;
    openView('admin', false);
    window.scrollTo(0, y);
  };
  const changed = () => (TIMERS_DIRTY = true);
  // name, words, ticks: no redraw while typing; dates and ticks redraw (the length, preview and checks follow)
  main.querySelectorAll('[data-tmf]').forEach(el => {
    const slot = TIMERS_EDIT.slots[+el.dataset.tmi], field = el.dataset.tmf;
    const set = () => {
      if (el.type === 'checkbox') slot[field] = el.checked;
      else if (field === 'start' || field === 'end') {
        const len = slot.start && slot.end ? slot.end - slot.start : 0;
        slot[field] = timerFromLocal(el.value);
        // moving the start keeps the length the same (the end moves with it)
        if (field === 'start' && slot.start && len > 0) slot.end = slot.start + len;
        if (!slot.from || slot.from >= (slot.start || Infinity)) slot.from = Math.min(Date.now(), (slot.start || Date.now()) - MIN_MS);
      } else slot[field] = el.value;
      changed();
    };
    el.oninput = () => el.type !== 'datetime-local' && el.type !== 'checkbox' && set();
    el.onchange = () => (set(), (el.type === 'checkbox' || el.type === 'datetime-local' || el.type === 'color') && redraw());
  });
  // the length boxes: start + length = end
  main.querySelectorAll('[data-tmlen]').forEach(el => {
    el.onchange = () => {
      const i = +el.dataset.tmi, slot = TIMERS_EDIT.slots[i];
      const val = k => Math.max(0, +(main.querySelector(`[data-tmlen="${k}"][data-tmi="${i}"]`) || {}).value || 0);
      const len = val('d') * DAY_MS + val('h') * HOUR_MS + val('m') * MIN_MS;
      if (!slot.start) return toast('Set the start first, then the length');
      slot.end = len > 0 ? slot.start + len : null;
      changed();
      redraw();
    };
  });
  main.querySelectorAll('[data-tmcolreset]').forEach(
    b => (b.onclick = () => {
      const slot = TIMERS_EDIT.slots[+b.dataset.tmcolreset];
      slot.colour = TIMER_GOLD;
      slot.colourLive = TIMER_GREEN;
      changed();
      redraw();
    })
  );
  main.querySelectorAll('[data-tmclear]').forEach(b => (b.onclick = () => ((TIMERS_EDIT.slots[+b.dataset.tmclear] = timerBlank()), changed(), redraw())));
  const size = main.querySelector('[data-tmsize]');
  if (size) {
    size.oninput = () => {
      TIMERS_EDIT.size = +size.value;
      document.getElementById('tmsizev').textContent = size.value + ' px';
      main.querySelector('.tmgrid').style.setProperty('--ring-base', size.value + 'px');
      changed();
    };
    size.onchange = redraw;
  }
  const undo = document.getElementById('tmundo');
  if (undo) undo.onclick = () => ((TIMERS_EDIT = null), (TIMERS_DIRTY = false), redraw());
  const save = document.getElementById('tmsave');
  if (save)
    save.onclick = async () => {
      const wrong = TIMERS_EDIT.slots.filter(slot => timerCheck(slot).length);
      if (wrong.length) {
        redraw();
        return toast('Not saved: ' + wrong.length + ' timer' + (wrong.length > 1 ? 's need' : ' needs') + ' fixing (shown in red)');
      }
      const num = v => (v && isFinite(+v) ? Math.round(+v) : null);
      const clean = {
        size: Math.min(TIMER_MAX_SIZE, Math.max(TIMER_MIN_SIZE, Math.round(+TIMERS_EDIT.size) || 112)),
        slots: TIMERS_EDIT.slots.map(slot => ({
          on: !!slot.on,
          name: String(slot.name || '').trim().slice(0, 40),
          start: num(slot.start),
          end: num(slot.end),
          from: num(slot.from),
          before: String(slot.before || '').slice(0, 60),
          during: String(slot.during || '').slice(0, 60),
          line: !!slot.line,
          colour: timerColour(slot.colour, TIMER_GOLD),
          colourLive: timerColour(slot.colourLive, TIMER_GREEN),
          red24: slot.red24 !== false
        })),
        updated: new Date().toISOString()
      };
      TIMERS_SAVING = true;
      redraw();
      try {
        await ownerApi('setdocs', { ops: [{ path: 'site/timers', data: clean }] });
        TIMERS = clean;
        TIMERS_EDIT = null;
        TIMERS_DIRTY = false;
        toast('Timers saved');
      } catch (error) {
        toast('Not saved: ' + error.message);
      }
      TIMERS_SAVING = false;
      redraw();
    };
}
// When the Admin tab opens, start from the owner's newest saved copy (not a cached custom.json).
async function timersAdminLoad() {
  try {
    const saved = ((await ownerApi('getcustom')).docs || {})['site/timers'];
    if (saved && Array.isArray(saved.slots) && !TIMERS_DIRTY) {
      TIMERS = saved;
      TIMERS_EDIT = null;
      if (current && current.v === 'admin' && ADMTAB === 'timers') openView('admin', false);
    }
  } catch (error) {}
}
loadTimers();

/* =====================================================================================================
   alert.js - the alert banner across the top of the header, set up in Admin > Alert banner (owner only).
   - What it says (bold), its colour (presets or any colour), text colour (automatic black or white, or your own),
     how strong the background is (opacity), an icon, and an optional link ("Read more").
   - How it moves: left to right, right to left, back and forth, still in the middle, or still with a slow glow. Speed
     and text size are yours to set. Moving text needs room, so when it's short it's repeated with a dot between.
   - Optional: visitors may close it (it stays closed for them until you change the message), and a start / end time
     (it shows only between them).
   - Visitors who switched the site's moving effects off (Data menu, body.nofx) see it still, in the middle.
   - Saved with the site's other owner edits (custom.json, key site/alert) through the helper's setdocs action, which only
     the owner can call; visitors read it from custom.json. The text is escaped (esc) and the link must be https://.
   Main names: ALERT (saved settings), alertHTML (the banner), alertShow (puts it in the header), alertAdminHTML /
   alertAdminEvents (the Admin tab).
   Last edited: 2026/12/12 03:58 - automatic text colour: white while its contrast is 3:1 or better, else near-black
     (white on gold was hard to read). Before that, 2026/12/12 03:55 - background opacity (alpha, 15% to 100%): the colour fades into the header behind it,
     and the automatic text colour is worked out on the faded colour. Before that, 2026/12/12 03:50 - scrolling is a seamless loop (the message repeated to fill the strip twice, moved by
     half), so the strip is never empty. Before that, 2026/12/12 03:45 - new.
   ===================================================================================================== */
const ALERT_COLOURS = [
  ['Orange', '#e8590c'],
  ['Red', '#c92a2a'],
  ['Gold', '#d9a84e'],
  ['Green', '#2b8a3e'],
  ['Blue', '#1c7ed6'],
  ['Purple', '#7048e8']
];
const ALERT_MOTION = {
  ltr: 'Moves left to right',
  rtl: 'Moves right to left',
  bounce: 'Back and forth',
  still: 'Still, in the middle',
  glow: 'Still, with a slow glow'
};
const ALERT_ICONS = { '': 'No icon', warn: '⚠️', info: 'ℹ️', news: '📣', event: '🎉', war: '⚔️', fix: '🔧' };
const ALERT_SIZES = { small: 'Small', normal: 'Normal', large: 'Large' };
const ALERT_HEADER_BG = '#10161e'; // roughly the header's own colour, under a faded banner
const alertAlpha = a => Math.max(0.15, Math.min(1, isFinite(+a) && a !== '' && a != null ? +a : 1));
const ALERT_BLANK = { on: false, text: '', bg: '#e8590c', alpha: 1, fg: '', icon: 'warn', motion: 'ltr', speed: 20, size: 'normal', link: '', linkText: 'Read more', close: true, start: null, end: null };
let ALERT = null; // the saved banner (null = none saved)
let ALERT_EDIT = null, ALERT_SAVING = false, ALERT_DIRTY = false, ALERT_ADMIN_LOADED = false;

// "#e8590c" + 0.6 -> "rgba(232,89,12,0.6)"
function alertRgba(hex, alpha) {
  const n = parseInt(String(hex).slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alertAlpha(alpha)})`;
}
// Black or white text, whichever reads better on the colour (with opacity: on the colour as it looks over the header).
function alertAutoText(bg, alpha = 1) {
  const m = /^#?([0-9a-f]{6})$/i.exec(bg || '');
  if (!m) return '#ffffff';
  const k = alertAlpha(alpha), h = parseInt(ALERT_HEADER_BG.slice(1), 16), n0 = parseInt(m[1], 16);
  const mix = (c, under) => Math.round(c * k + under * (1 - k));
  const r = mix((n0 >> 16) & 255, (h >> 16) & 255), g = mix((n0 >> 8) & 255, (h >> 8) & 255), b = mix(n0 & 255, h & 255);
  const lum = c => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  // white while it reads clearly (contrast 3:1 or more, the guideline for big bold text), else near-black
  const L = 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
  return 1.05 / (L + 0.05) >= 3 ? '#ffffff' : '#111111';
}
const alertColour = (c, fallback) => (/^#[0-9a-f]{6}$/i.test(String(c || '')) ? c : fallback);
const alertLink = u => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
// A short fingerprint of the message, so a closed banner comes back when you change it.
function alertKey(a) {
  let h = 0;
  for (const ch of (a.text || '') + '|' + (a.updated || '')) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return 'nw_alert_closed_' + (h >>> 0).toString(36);
}
// Should it show now (on, has text, inside its start / end, not closed by this visitor)?
function alertLive(a, preview) {
  if (!a || !a.on || !String(a.text || '').trim()) return false;
  if (preview) return true;
  const now = Date.now();
  if (a.start && now < a.start) return false;
  if (a.end && now >= a.end) return false;
  try {
    if (a.close && localStorage.getItem(alertKey(a))) return false;
  } catch (error) {}
  return true;
}

// The banner. preview = the copy shown in Admin (no close button action, always shown).
function alertHTML(a, preview) {
  const bg = alertColour(a.bg, '#e8590c'), alpha = alertAlpha(a.alpha), fg = alertColour(a.fg, alertAutoText(bg, alpha));
  const icon = ALERT_ICONS[a.icon] && a.icon ? `<span class="ab-ic" aria-hidden="true">${ALERT_ICONS[a.icon]}</span>` : '';
  const link = alertLink(a.link) ? ` <a class="ab-link" href="${esc(alertLink(a.link))}" target="_blank" rel="noopener">${esc(a.linkText || 'Read more')}</a>` : '';
  const msg = `${icon}<b>${esc(String(a.text).trim())}</b>${link}`;
  const motion = ALERT_MOTION[a.motion] ? a.motion : 'ltr';
  const moving = motion === 'ltr' || motion === 'rtl' || motion === 'bounce';
  // moving text: one copy here; alertFit repeats it to fill the strip twice over, for a seamless loop
  const track = moving && motion !== 'bounce' ? `<span class="ab-msg ab-unit">${msg}<i class="ab-dot" aria-hidden="true">•</i></span>` : `<span class="ab-msg">${msg}</span>`;
  const speed = Math.max(5, Math.min(60, +a.speed || 20));
  return `<div class="alertbar ab-${motion} ab-${ALERT_SIZES[a.size] ? a.size : 'normal'}${preview ? ' ab-preview' : ''}" role="${preview ? 'presentation' : 'status'}" style="--ab-bg:${alpha < 1 ? alertRgba(bg, alpha) : bg};--ab-fg:${fg};--ab-speed:${speed}s">
    <div class="ab-view"><div class="ab-track">${track}</div></div>
    ${a.close ? `<button type="button" class="ab-x" ${preview ? 'tabindex="-1"' : 'data-abclose'} aria-label="Close this message" title="Close">&times;</button>` : ''}</div>`;
}
// Fit the movement to the strip: back and forth needs to know how far the text can travel; scrolling text is repeated
// enough to fill the strip, then that run is doubled so moving it by half its length loops with no gap. The speed you
// pick is the time to cross the strip, so the loop's time grows with the length of the run.
function alertFit(bar) {
  if (!bar) return;
  const view = bar.querySelector('.ab-view'), track = bar.querySelector('.ab-track');
  if (!view || !track) return;
  if (bar.classList.contains('ab-bounce')) return bar.style.setProperty('--ab-free', Math.max(0, view.clientWidth - track.scrollWidth) + 'px');
  if (!bar.classList.contains('ab-ltr') && !bar.classList.contains('ab-rtl')) return;
  const unit = track.querySelector('.ab-unit');
  if (!unit) return;
  [...track.querySelectorAll('.ab-copy')].forEach(c => c.remove());
  const uw = unit.getBoundingClientRect().width || 1, vw = view.clientWidth || 1;
  const n = Math.max(1, Math.ceil(vw / uw)); // copies in one run (at least the strip's width)
  for (let i = 1; i < n * 2; i++) {
    const c = unit.cloneNode(true);
    c.classList.add('ab-copy');
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
    track.appendChild(c);
  }
  const speed = parseFloat(getComputedStyle(bar).getPropertyValue('--ab-speed')) || 20;
  bar.style.setProperty('--ab-dur', ((speed * n * uw) / vw).toFixed(2) + 's');
}
// Put the banner at the top of the header (or take it away).
function alertShow() {
  const header = document.querySelector('header');
  if (!header) return;
  const old = document.getElementById('alertbar');
  if (old) old.remove();
  if (!alertLive(ALERT)) return;
  header.insertAdjacentHTML('afterbegin', alertHTML(ALERT).replace('<div class="alertbar', '<div id="alertbar" class="alertbar'));
  const bar = document.getElementById('alertbar');
  alertFit(bar);
  const x = bar.querySelector('[data-abclose]');
  if (x)
    x.onclick = () => {
      try {
        localStorage.setItem(alertKey(ALERT), '1');
      } catch (error) {}
      bar.remove();
    };
}
// Load the saved banner (everyone reads custom.json; the newest copy).
async function loadAlert() {
  try {
    const response = await fetch('custom.json', { cache: 'no-cache' });
    if (response.ok) ALERT = ((await response.json()).docs || {})['site/alert'] || null;
  } catch (error) {}
  alertShow();
}
let ALERT_RESIZE = 0;
window.addEventListener('resize', () => {
  clearTimeout(ALERT_RESIZE);
  ALERT_RESIZE = setTimeout(() => alertFit(document.getElementById('alertbar')), 150);
});
// a start or end time passing shows or hides it without a reload (only redrawn when that changes, so it doesn't jump)
setInterval(() => alertLive(ALERT) !== !!document.getElementById('alertbar') && alertShow(), 60000);
loadAlert();

/* ---------- Admin > Alert banner ---------- */
const alertLocal = ms => (typeof timerLocal === 'function' ? timerLocal(ms) : '');
const alertFromLocal = text => (text ? new Date(text).getTime() || null : null);
function alertCheck(a) {
  const bad = [];
  if (a.on && !String(a.text || '').trim()) bad.push('write what it should say');
  if (a.link && !alertLink(a.link)) bad.push('the link must start with https://');
  if (a.start && a.end && a.end <= a.start) bad.push('the end must be after the start');
  return bad;
}
function alertAdminHTML() {
  if (!ALERT_ADMIN_LOADED) {
    ALERT_ADMIN_LOADED = true;
    alertAdminLoad();
  }
  if (!ALERT_EDIT) ALERT_EDIT = { ...ALERT_BLANK, ...(ALERT || {}) };
  const a = ALERT_EDIT, bad = alertCheck(a);
  const opt = (obj, cur) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(v)}</option>`).join('');
  const state = !a.on ? 'Off' : a.start && Date.now() < a.start ? 'Waiting for its start time' : a.end && Date.now() >= a.end ? 'Finished (past its end time)' : 'Showing on the site';
  return `<h2>Alert banner <span class="dimtx">a strip across the top of every page</span></h2>
  <p class="dimtx">For server news, maintenance, events or warnings. The text is always bold. Saving puts it on the live site within a minute or two.</p>
  <div class="abadmin">
    <label class="tmon"><input type="checkbox" data-abf="on" ${a.on ? 'checked' : ''}> <b>Show the banner</b> <span class="tmstate ${a.on ? 'tm-live' : 'tm-off'}">${state}</span></label>
    <label>What it says <textarea class="pk" rows="2" maxlength="300" data-abf="text" placeholder="e.g. Servers are down for maintenance until 14:00">${esc(a.text || '')}</textarea></label>
    <div class="abrow"><span class="ablab">Colour</span>
      ${ALERT_COLOURS.map(([n, c]) => `<button type="button" class="abswatch ${a.bg.toLowerCase() === c ? 'on' : ''}" data-abbg="${c}" style="background:${c}" title="${n}" aria-label="${n}"></button>`).join('')}
      <label class="tmon">Any colour <input type="color" data-abf="bg" value="${alertColour(a.bg, '#e8590c')}"></label>
    </div>
    <div class="abrow"><span class="ablab">Opacity</span>
      <span class="abspeed abalpha"><input type="range" min="15" max="100" step="5" data-abf="alpha" value="${Math.round(alertAlpha(a.alpha) * 100)}"><small id="abalphav">${Math.round(alertAlpha(a.alpha) * 100)}%</small></span>
      <span class="dimtx small">100% = solid colour; lower lets the header show through</span>
    </div>
    <div class="abrow"><span class="ablab">Text colour</span>
      <label class="tmon"><input type="checkbox" data-abauto ${a.fg ? '' : 'checked'}> Automatic (black or white, whichever reads better)</label>
      ${a.fg ? `<input type="color" data-abf="fg" value="${alertColour(a.fg, '#ffffff')}">` : ''}
    </div>
    <div class="abgrid">
      <label>Movement <select class="pk" data-abf="motion">${opt(ALERT_MOTION, a.motion)}</select></label>
      <label>Speed <span class="abspeed"><input type="range" min="5" max="60" step="1" data-abf="speed" value="${Math.max(5, Math.min(60, +a.speed || 20))}"><small id="abspeedv">${+a.speed || 20} s across</small></span></label>
      <label>Text size <select class="pk" data-abf="size">${opt(ALERT_SIZES, a.size)}</select></label>
      <label>Icon <select class="pk" data-abf="icon">${opt(ALERT_ICONS, a.icon)}</select></label>
    </div>
    <div class="abgrid">
      <label>Link (optional) <input class="pk" data-abf="link" maxlength="300" placeholder="https://..." value="${esc(a.link || '')}"></label>
      <label>Link words <input class="pk" data-abf="linkText" maxlength="40" value="${esc(a.linkText || 'Read more')}"></label>
    </div>
    <div class="abgrid">
      <label>Show from (optional) <input type="datetime-local" class="pk" data-abf="start" value="${alertLocal(a.start)}"></label>
      <label>Until (optional) <input type="datetime-local" class="pk" data-abf="end" value="${alertLocal(a.end)}"></label>
    </div>
    <label class="tmon"><input type="checkbox" data-abf="close" ${a.close ? 'checked' : ''}> Visitors can close it (it comes back for them if you change the message)</label>
    <div class="abprevlab dimtx small">Preview</div>
    <div class="abprev" id="abprev">${String(a.text || '').trim() ? alertHTML({ ...a, on: true }, true) : '<div class="dimtx small">Write a message to see it here.</div>'}</div>
    ${bad.length ? `<p class="bad">&#9888; ${esc(bad.join('; '))}</p>` : ''}
    <div class="lbtns"><button class="mini go" id="absave" ${ALERT_SAVING ? 'disabled' : ''}>${ALERT_SAVING ? 'Saving&hellip;' : ALERT_DIRTY ? 'Save (unsaved changes)' : 'Save'}</button><button class="mini" id="abundo" ${ALERT_DIRTY ? '' : 'disabled'}>Undo my changes</button></div>
    <p class="dimtx small">Times are in your computer's time. Visitors who switched off moving effects see it still.</p>
  </div>`;
}
function alertAdminEvents() {
  const main = document.getElementById('main');
  const redraw = () => {
    const y = window.scrollY;
    openView('admin', false);
    window.scrollTo(0, y);
  };
  // the preview follows typing without redrawing the whole tab
  const preview = () => {
    const box = document.getElementById('abprev');
    if (!box) return;
    box.innerHTML = String(ALERT_EDIT.text || '').trim() ? alertHTML({ ...ALERT_EDIT, on: true }, true) : '<div class="dimtx small">Write a message to see it here.</div>';
    alertFit(box.querySelector('.alertbar'));
  };
  const changed = () => ((ALERT_DIRTY = true), preview());
  main.querySelectorAll('[data-abf]').forEach(el => {
    const f = el.dataset.abf;
    const set = () => {
      if (el.type === 'checkbox') ALERT_EDIT[f] = el.checked;
      else if (f === 'start' || f === 'end') ALERT_EDIT[f] = alertFromLocal(el.value);
      else if (f === 'speed') {
        ALERT_EDIT.speed = +el.value;
        const v = document.getElementById('abspeedv');
        if (v) v.textContent = el.value + ' s across';
      } else if (f === 'alpha') {
        ALERT_EDIT.alpha = +el.value / 100;
        const v = document.getElementById('abalphav');
        if (v) v.textContent = el.value + '%';
      } else ALERT_EDIT[f] = el.value;
      changed();
    };
    el.oninput = set;
    el.onchange = () => (set(), (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'color' || el.type === 'datetime-local') && redraw());
  });
  main.querySelectorAll('[data-abbg]').forEach(b => (b.onclick = () => ((ALERT_EDIT.bg = b.dataset.abbg), changed(), redraw())));
  const auto = main.querySelector('[data-abauto]');
  if (auto) auto.onchange = () => ((ALERT_EDIT.fg = auto.checked ? '' : alertAutoText(ALERT_EDIT.bg, ALERT_EDIT.alpha)), changed(), redraw());
  const undo = document.getElementById('abundo');
  if (undo) undo.onclick = () => ((ALERT_EDIT = null), (ALERT_DIRTY = false), redraw());
  const save = document.getElementById('absave');
  if (save)
    save.onclick = async () => {
      const bad = alertCheck(ALERT_EDIT);
      if (bad.length) {
        redraw();
        return toast('Not saved: ' + bad.join('; '));
      }
      const a = ALERT_EDIT;
      const clean = {
        on: !!a.on,
        text: String(a.text || '').trim().slice(0, 300),
        bg: alertColour(a.bg, '#e8590c'),
        alpha: Math.round(alertAlpha(a.alpha) * 100) / 100,
        fg: a.fg ? alertColour(a.fg, '') : '',
        icon: ALERT_ICONS[a.icon] !== undefined ? a.icon : '',
        motion: ALERT_MOTION[a.motion] ? a.motion : 'ltr',
        speed: Math.max(5, Math.min(60, Math.round(+a.speed) || 20)),
        size: ALERT_SIZES[a.size] ? a.size : 'normal',
        link: alertLink(a.link),
        linkText: String(a.linkText || 'Read more').trim().slice(0, 40),
        close: !!a.close,
        start: a.start ? Math.round(+a.start) : null,
        end: a.end ? Math.round(+a.end) : null,
        updated: new Date().toISOString()
      };
      ALERT_SAVING = true;
      redraw();
      try {
        await ownerApi('setdocs', { ops: [{ path: 'site/alert', data: clean }] });
        ALERT = clean;
        ALERT_EDIT = null;
        ALERT_DIRTY = false;
        alertShow();
        toast(clean.on ? 'Banner saved: it shows on the site within a minute or two' : 'Banner saved (switched off)');
      } catch (error) {
        toast('Not saved: ' + error.message);
      }
      ALERT_SAVING = false;
      redraw();
    };
  alertFit(main.querySelector('#abprev .alertbar'));
}
// When the Admin tab opens, start from the owner's newest saved copy (not a cached custom.json).
async function alertAdminLoad() {
  try {
    const saved = ((await ownerApi('getcustom')).docs || {})['site/alert'];
    if (saved && !ALERT_DIRTY) {
      ALERT = saved;
      ALERT_EDIT = null;
      if (current && current.v === 'admin' && ADMTAB === 'alert') openView('admin', false);
    }
  } catch (error) {}
}

/* =====================================================================================================
   map.js - Tools > Map: the game's own world map with every resource node, chest, creature and place, a search
   that finds any name and lists its spots with coordinates, and territory borders.
   - Pictures: map/tiles/{level}/{x}_{y}.webp, made from the game's map tiles by build-map-tiles.py. Level 1 is the
     most detailed (256 m per tile), each level up covers twice as far; the page picks the level that fits the zoom
     and keeps level 5 (the whole world, 12 tiles) underneath so there's never a blank gap while tiles load.
   - Places: map/layers.json lists the marker groups (39, in sections: Creatures, Places, Chests, Mining, Logging,
     Harvesting, Fishing); each group is its own file, map/layers/<key>.json, downloaded only when it's ticked.
     map/search.json has every name with its group and count, so the search covers groups that aren't loaded.
     All of these are made by build-map-places.py from the game data.
   - The owner's additions from Admin > Map data (custom.json, site/mapadd) are applied on top: "hide" and "fix"
     when the group they belong to loads, "add" rows in their own group, "Added by the site".
   - Coordinates are the game's own: metres, x = east, y = north, 0 to 14,336. On screen north is up.
   - Markers are drawn on one canvas in batches (one path per group), so 100,000 dots stay smooth.
   - Mouse: drag to move, wheel to zoom (at the pointer), double-click to zoom in. Touch: drag, pinch. Keys: arrows, + -.
   Everything shown from the data is escaped (esc) before it goes into the page.
   Main names: MAPV (state), viewMap / mapEvents (the page), mapDraw (redraw), mapLayerLoad (download a group),
   mapShowName (show every spot of one name), mapFocus (centre on one place).
   Last edited: 2026/12/11 22:55 - the game's own icons on the markers and in the panel (map/icons.webp + icons.json from
     build-map-icons.py: boss skull, expedition and trial badges, each animal, POI kinds, item icons for resources), drawn
     on a small round backing in the group's colour; dots still used for big groups seen from far away. Hooks for the
     route tool (maproute.js): a "Draw a route" button, clicks add stops while drawing, the route drawn over the markers.
     Before that, 2026/12/11 21:39 - Fishing section (broad, rare and secret hotspots from the level files). Before that, 2026/12/11 21:15 - rebuilt for 39 marker groups and 223,000 places: groups download when ticked,
     sections with All / None, search across every name (click = every spot, with coordinates, and the map zooms to
     fit them), batched drawing, small dots on big groups. Before that, 2026/12/11 20:30 - new.
   ===================================================================================================== */
const MAP_WORLD = 14336;
const MAP_MAX_SCALE = 4; // most zoomed in: 4 screen pixels per metre
const MAP_SECTIONS = ['Creatures', 'Places', 'Chests', 'Mining', 'Logging', 'Harvesting', 'Fishing'];
// marker shapes by section: squares for creatures, diamonds for places, rounded for the rest
const MAP_SHAPE = { Creatures: 'square', Places: 'diamond' };
let MAPV = {
  ready: false, err: '', layers: [], byKey: {}, rows: {}, loading: {}, search: [], adds: [], terr: [], tiles: null,
  s: 0, cx: 7168, cy: 6000, // zoom (screen px per metre) and the world point in the middle of the map
  on: null, q: '', sel: null, only: null, borders: true, names: true, open: null,
  drawn: [], // markers on screen last draw: [screenX, screenY, row, radius], for hover and click
  icons: null // the icon sheet: {size, cols, keys, badge:Set, img, ready}
};

// Load the picture list, marker groups, search list, borders and the owner's additions (once).
async function mapLoad() {
  try {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : Promise.reject(new Error(u + ' ' + r.status))));
    const [tiles, layers, search, terr] = await Promise.all([get('map/tiles.json'), get('map/layers.json'), get('map/search.json'), get('map/territories.json')]);
    MAPV.tiles = tiles;
    MAPV.tiles.set = {};
    Object.entries(tiles.have).forEach(([level, list]) => (MAPV.tiles.set[level] = new Set(list)));
    MAPV.layers = layers.layers;
    MAPV.cols = layers.cols;
    MAPV.made = layers.made;
    MAPV.search = search;
    MAPV.terr = terr;
    // the game's icons for the markers (optional: without them the map uses coloured shapes)
    try {
      const icons = await get('map/icons.json');
      icons.badge = new Set(icons.badge || []);
      icons.img = new Image();
      icons.img.onload = () => ((icons.ready = true), mapDraw());
      icons.img.src = 'map/icons.webp';
      MAPV.icons = icons;
    } catch (error) {}
    // the owner's additions sheet (Admin > Map data)
    try {
      const custom = await (await fetch('custom.json', { cache: 'no-cache' })).json();
      MAPV.adds = ((custom.docs || {})['site/mapadd'] || {}).rows || [];
    } catch (error) {}
    const added = MAPV.adds.filter(a => a.a === 'add' && a.name);
    if (added.length) {
      MAPV.layers.push({ k: 'added', n: 'Added by the site', section: 'Places', type: 'Place', c: '#ffffff', on: true, count: added.length });
      MAPV.rows.added = added.map(a => mapRow({ k: 'added', type: 'Place' }, [a.name, [a.type, a.details].filter(Boolean).join(' - '), a.territory || '', +a.x, +a.y, 'added'], true));
      added.forEach(a => MAPV.search.push([a.name, 'added', 1]));
    }
    MAPV.byKey = Object.fromEntries(MAPV.layers.map(l => [l.k, l]));
    MAPV.ready = true;
    // download the groups that are ticked
    Object.entries(mapLayerOn()).forEach(([k, on]) => on && mapLayerLoad(k));
  } catch (error) {
    MAPV.err = "The map couldn't load (" + error.message + ').';
  }
  if (current && current.v === 'map') openView('map', false);
}
// One place as the page uses it.
function mapRow(layer, r, added = false) {
  const [name, details, territory, x, y, id] = r;
  return { layer: layer.k, type: layer.type, name, label: name, details: details || '', territory: territory || '', x, y, id, key: id + '@' + x + ',' + y, added, ic: mapIconFor(layer.k, name) };
}
// Which picture in the icon sheet a place uses: its own (an animal, a POI kind, a resource), else its group's, else -1.
function mapIconFor(k, name) {
  const keys = MAPV.icons && MAPV.icons.keys;
  if (!keys) return -1;
  const n = keys['N:' + k + ':' + name];
  return n != null ? n : keys['L:' + k] != null ? keys['L:' + k] : -1;
}
// A picture from the icon sheet as a small inline element (for the side panel and lists).
function mapIconHTML(idx, size, fallback) {
  const ic = MAPV.icons;
  if (!ic || idx < 0) return fallback;
  const scale = size / ic.size;
  return `<i class="mpic" style="width:${size}px;height:${size}px;background-image:url(map/icons.webp);background-size:${ic.cols * size}px auto;background-position:-${(idx % ic.cols) * size}px -${Math.floor(idx / ic.cols) * size}px" aria-hidden="true"></i>`;
}
const mapLayerIcon = (l, size = 18) => mapIconHTML(MAPV.icons && MAPV.icons.keys['L:' + l.k] != null ? MAPV.icons.keys['L:' + l.k] : -1, size, `<i style="background:${l.c}" class="sh-${MAP_SHAPE[l.section] || 'dot'}"></i>`);
// Download one group (once) and apply the owner's hide / fix rows to it.
async function mapLayerLoad(k) {
  if (MAPV.rows[k] || MAPV.loading[k] || !MAPV.byKey[k]) return MAPV.loading[k];
  MAPV.loading[k] = (async () => {
    try {
      const d = await (await fetch('map/layers/' + k + '.json', { cache: 'no-cache' })).json(); // newest copy after a rebuild (unchanged = not re-downloaded)
      let rows = d.rows.map(r => mapRow(MAPV.byKey[k], r));
      const match = (r, id) => r.key === id || r.id === id;
      MAPV.adds.forEach(a => {
        if (a.a === 'hide') rows = rows.filter(r => !match(r, a.id));
        else if (a.a === 'fix')
          rows.forEach(r => {
            if (!match(r, a.id)) return;
            if (a.name) r.name = r.label = a.name;
            if (a.details) r.details = a.details;
            if (a.territory) r.territory = a.territory;
            if (a.x !== '' && a.x != null) r.x = +a.x;
            if (a.y !== '' && a.y != null) r.y = +a.y;
            r.fixed = true;
          });
      });
      MAPV.rows[k] = rows;
    } catch (error) {
      toast("Couldn't load " + (MAPV.byKey[k] || {}).n);
    }
    delete MAPV.loading[k];
    mapPanelCounts();
    mapDraw();
  })();
  return MAPV.loading[k];
}
// Which groups are ticked (remembered in this browser).
function mapLayerOn() {
  if (!MAPV.on) {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('nw_maplayers2') || 'null');
    } catch (error) {}
    MAPV.on = Object.fromEntries(MAPV.layers.map(l => [l.k, saved && l.k in saved ? !!saved[l.k] : !!l.on]));
  }
  return MAPV.on;
}
function mapSaveLayers() {
  try {
    localStorage.setItem('nw_maplayers2', JSON.stringify(MAPV.on));
  } catch (error) {}
}
function mapSetLayer(k, on) {
  MAPV.on[k] = on;
  if (on) mapLayerLoad(k);
  mapSaveLayers();
}
const mapCoords = r => `${Math.round(r.x).toLocaleString('en')}, ${Math.round(r.y).toLocaleString('en')}`;
const mapNum = n => n.toLocaleString('en');

// The page.
function viewMap() {
  if (!MAPV.ready && !MAPV.err) {
    if (!MAPV.started) {
      MAPV.started = true;
      mapLoad();
    }
    return `<h1>Map</h1><p class="dimtx">Loading the map&hellip;</p>`;
  }
  if (MAPV.err) return `<h1>Map</h1><p class="bad">${esc(MAPV.err)}</p>`;
  const on = mapLayerOn();
  if (!MAPV.open) MAPV.open = Object.fromEntries(MAP_SECTIONS.map(s => [s, s === 'Creatures' || s === 'Places' || MAPV.layers.some(l => l.section === s && on[l.k])]));
  const section = s => {
    const list = MAPV.layers.filter(l => l.section === s);
    if (!list.length) return '';
    const ticked = list.filter(l => on[l.k]).length;
    return `<details class="mpsec" data-mpsec="${s}" ${MAPV.open[s] ? 'open' : ''}><summary><b>${s}</b><span class="dimtx small">${ticked ? ticked + ' of ' + list.length + ' on' : list.length + ' groups'}</span><button class="mini" data-mpall="${s}" data-on="1">All</button><button class="mini" data-mpall="${s}" data-on="0">None</button></summary>
      ${list.map(l => `<label class="mplayer"><input type="checkbox" data-mpl="${l.k}" ${on[l.k] ? 'checked' : ''}>${mapLayerIcon(l)}${esc(l.n)}<span class="dimtx" data-mpcount="${l.k}">${MAPV.loading[l.k] ? 'loading&hellip;' : mapNum(l.count)}</span></label>`).join('')}
    </details>`;
  };
  return `<div class="mpwrap">
    <aside class="mpside">
      <h1>Map</h1>
      <input id="mpq" class="isearch" placeholder="Search: Earthspine, Iron, a named, a town&hellip;" value="${esc(MAPV.q)}" autocomplete="off">
      <div id="mpres"></div>
      <div id="mproutes"></div>
      ${MAP_SECTIONS.map(section).join('')}
      <div class="mpgroup"><label class="mplayer"><input type="checkbox" id="mpborders" ${MAPV.borders ? 'checked' : ''}>Territory borders</label><label class="mplayer"><input type="checkbox" id="mpnames" ${MAPV.names ? 'checked' : ''}>Names when zoomed in</label></div>
      <p class="dimtx small">${mapNum(MAPV.layers.reduce((a, l) => a + l.count, 0))} places from the game's own data${MAPV.made ? ' (' + esc(MAPV.made) + ')' : ''}. Coordinates are metres, x east and y north, as the game writes them.</p>
    </aside>
    <div class="mpbox" id="mpbox" tabindex="0" aria-label="World map. Drag to move, scroll or pinch to zoom.">
      <div id="mptiles"></div>
      <canvas id="mpcv"></canvas>
      <div class="mptip" id="mptip" hidden></div>
      <div class="mpcard" id="mpcard" hidden></div>
      <div class="mpzoom"><button class="mini" data-mpz="1" title="Zoom in">+</button><button class="mini" data-mpz="-1" title="Zoom out">&minus;</button><button class="mini" data-mpz="0" title="Whole map">&#8634;</button></div>
      <div class="mpxy" id="mpxy"></div>
      <div class="mponly" id="mponly" hidden></div>
      <div class="mptools"><button class="mini" id="mprtgo" title="Draw your own route, stop by stop">&#9998; Draw a route</button></div>
      <div class="mprtbar" id="mprtbar" hidden></div>
    </div>
  </div>`;
}
// Update the counts in the panel without redrawing it (after a group finishes loading).
function mapPanelCounts() {
  document.querySelectorAll('[data-mpcount]').forEach(el => {
    const k = el.dataset.mpcount;
    el.innerHTML = MAPV.loading[k] ? 'loading&hellip;' : mapNum(MAPV.rows[k] ? MAPV.rows[k].length : MAPV.byKey[k].count);
  });
  document.querySelectorAll('[data-mpsec]').forEach(sec => {
    const list = MAPV.layers.filter(l => l.section === sec.dataset.mpsec), ticked = list.filter(l => MAPV.on[l.k]).length;
    sec.querySelector('summary .dimtx').textContent = ticked ? ticked + ' of ' + list.length + ' on' : list.length + ' groups';
  });
}

/* ---------- drawing ---------- */
function mapBox() {
  const box = document.getElementById('mpbox');
  return box ? { box, w: box.clientWidth, h: box.clientHeight } : null;
}
// Whole map in view (the land, not the empty sea around it).
function mapFit() {
  const b = mapBox();
  if (!b) return;
  MAPV.s = Math.min(b.w / 13000, b.h / 11000);
  MAPV.cx = 8000;
  MAPV.cy = 5600;
}
const mapMinScale = () => {
  const b = mapBox();
  return b ? Math.min(b.w, b.h) / MAP_WORLD / 1.4 : 0.02;
};
// screen <-> world
const mapToScreen = (x, y, b) => [(x - MAPV.cx) * MAPV.s + b.w / 2, (MAPV.cy - y) * MAPV.s + b.h / 2];
const mapToWorld = (sx, sy, b) => [MAPV.cx + (sx - b.w / 2) / MAPV.s, MAPV.cy - (sy - b.h / 2) / MAPV.s];

let MAP_RAF = 0;
const mapDraw = () => MAP_RAF || (MAP_RAF = requestAnimationFrame(() => ((MAP_RAF = 0), mapDrawNow())));
function mapDrawNow() {
  const b = mapBox();
  if (!b || !MAPV.ready) return;
  mapTiles(b);
  mapCanvas(b);
}
// Tiles: level 5 underneath, plus the level that fits this zoom on top.
function mapTiles(b) {
  const holder = document.getElementById('mptiles');
  const dpr = window.devicePixelRatio || 1;
  // a level-L picture has 2^(2-L) pixels per metre (L1: 2, L2: 1 ... L5: 1/8): use the coarsest one that's sharp enough
  const need = MAPV.s * dpr * 0.9;
  let level = 1;
  for (let L = 5; L >= 1; L--)
    if (2 ** (2 - L) >= need) {
      level = L;
      break;
    }
  const want = new Map();
  const [left, top] = mapToWorld(0, 0, b), [right, bottom] = mapToWorld(b.w, b.h, b);
  for (const L of level === 5 ? [5] : [5, level]) {
    const T = 256 * 2 ** (L - 1);
    const have = MAPV.tiles.set[L];
    for (let x = Math.max(0, Math.floor(left / T)); x <= Math.floor(right / T); x++)
      for (let y = Math.max(0, Math.floor(bottom / T)); y <= Math.floor(top / T); y++) {
        if (!have.has(x + '_' + y)) continue;
        const [sx, sy] = mapToScreen(x * T, (y + 1) * T, b);
        want.set(`${L}/${x}_${y}`, [sx, sy, T * MAPV.s, L]);
      }
  }
  // reuse the <img>s already there, add new ones, drop the rest
  const old = new Map([...holder.children].map(img => [img.dataset.k, img]));
  want.forEach(([sx, sy, size, L], k) => {
    let img = old.get(k);
    if (!img) {
      img = new Image();
      img.dataset.k = k;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.className = 'mpt l' + L;
      img.src = 'map/tiles/' + k + '.webp';
      holder.appendChild(img);
    }
    old.delete(k);
    // +1 px overlap hides hairline seams between tiles
    img.style.cssText = `left:${Math.floor(sx)}px;top:${Math.floor(sy)}px;width:${Math.ceil(size) + 1}px;height:${Math.ceil(size) + 1}px`;
  });
  old.forEach(img => img.remove());
}
// Borders, names and markers.
function mapCanvas(b) {
  const cv = document.getElementById('mpcv');
  const dpr = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(b.w * dpr) || cv.height !== Math.round(b.h * dpr)) {
    cv.width = Math.round(b.w * dpr);
    cv.height = Math.round(b.h * dpr);
    cv.style.width = b.w + 'px';
    cv.style.height = b.h + 'px';
  }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, b.w, b.h);
  // territory borders and names
  if (MAPV.borders) {
    g.lineWidth = 1.5;
    g.strokeStyle = 'rgba(255,240,210,0.45)';
    g.setLineDash([6, 4]);
    g.beginPath();
    MAPV.terr.forEach(t =>
      t.rings.forEach(ring => {
        ring.forEach(([x, y], i) => {
          const [sx, sy] = mapToScreen(x, y, b);
          i ? g.lineTo(sx, sy) : g.moveTo(sx, sy);
        });
        g.closePath();
      })
    );
    g.stroke();
    g.setLineDash([]);
    if (MAPV.s < 0.35) {
      g.font = `600 ${Math.max(11, Math.min(18, MAPV.s * 60))}px Georgia, serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 3;
      MAPV.terr.forEach(t => {
        const [sx, sy] = mapToScreen(t.label[0], t.label[1], b);
        g.strokeStyle = 'rgba(0,0,0,0.7)';
        g.strokeText(t.name, sx, sy);
        g.fillStyle = '#f6ecd2';
        g.fillText(t.name, sx, sy);
      });
    }
  }
  // markers: only those on screen. "only" = one name picked in the search: just its spots, drawn bigger.
  const on = mapLayerOn(), only = MAPV.only;
  const drawn = [];
  const layers = only ? [MAPV.byKey[only.k]].filter(Boolean) : MAPV.layers.filter(l => on[l.k] && MAPV.rows[l.k]);
  const ic = MAPV.icons && MAPV.icons.ready ? MAPV.icons : null;
  layers.forEach(l => {
    const rows = (MAPV.rows[l.k] || []).filter(r => !only || r.name === only.name);
    // big groups seen from far away: small plain dots (fast and readable); otherwise the game's icon (or a shape)
    const dense = !only && rows.length > 3000 && MAPV.s < 0.25;
    if (!dense && ic) return mapDrawIcons(g, b, l, rows, drawn, only);
    const r0 = only ? 6 : dense ? 1.6 : Math.max(2.4, Math.min(6, 2.2 + MAPV.s * 2.2));
    const shape = dense ? 'dot' : MAP_SHAPE[l.section] || 'dot';
    g.beginPath();
    for (const row of rows) {
      const [sx, sy] = mapToScreen(row.x, row.y, b);
      if (sx < -10 || sy < -10 || sx > b.w + 10 || sy > b.h + 10) continue;
      if (shape === 'square') g.rect(sx - r0, sy - r0, r0 * 2, r0 * 2);
      else if (shape === 'diamond') (g.moveTo(sx, sy - r0 * 1.3), g.lineTo(sx + r0 * 1.1, sy), g.lineTo(sx, sy + r0 * 1.3), g.lineTo(sx - r0 * 1.1, sy), g.closePath());
      else if (dense) g.rect(sx - r0, sy - r0, r0 * 2, r0 * 2);
      else (g.moveTo(sx + r0, sy), g.arc(sx, sy, r0, 0, Math.PI * 2));
      drawn.push([sx, sy, row, r0 + 3]);
    }
    g.fillStyle = l.c;
    g.fill();
    if (!dense) {
      g.strokeStyle = 'rgba(0,0,0,0.75)';
      g.lineWidth = only ? 2 : 1.1;
      g.stroke();
    }
  });
  // names next to named monsters and places (or the searched name) when zoomed in close
  if (MAPV.names && (MAPV.s >= 0.9 || (only && MAPV.s >= 0.3))) {
    g.font = '600 12px system-ui, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineWidth = 3;
    drawn.forEach(([sx, sy, row, rad]) => {
      if (!only && row.layer !== 'named' && row.layer !== 'poi' && row.layer !== 'added' && row.layer !== 'expedition' && row.layer !== 'npc') return;
      g.strokeStyle = 'rgba(0,0,0,0.75)';
      g.strokeText(row.label, sx + (rad || 9) + 2, sy);
      g.fillStyle = '#fff';
      g.fillText(row.label, sx + (rad || 9) + 2, sy);
    });
  }
  // the picked place: a ring around it
  const sel = MAPV.sel;
  if (sel) {
    const [sx, sy] = mapToScreen(sel.x, sel.y, b);
    g.lineWidth = 3;
    g.strokeStyle = '#fff';
    g.beginPath();
    g.arc(sx, sy, 11, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#e5484d';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(sx, sy, 15, 0, Math.PI * 2);
    g.stroke();
  }
  // your route, if you're drawing one or showing a saved one (maproute.js)
  if (typeof mapRouteDraw === 'function') mapRouteDraw(g, b);
  MAPV.drawn = drawn;
  mapCard();
}
// One group with the game's icons: a round backing in the group's colour (one path for the whole group), then the
// pictures. Game map badges (boss skull, expedition, trial) have their own frame and are drawn without a backing.
function mapDrawIcons(g, b, l, rows, drawn, only) {
  const ic = MAPV.icons;
  const size = only ? 30 : Math.max(18, Math.min(32, 14 + MAPV.s * 14));
  const half = size / 2;
  const list = [];
  for (const row of rows) {
    const [sx, sy] = mapToScreen(row.x, row.y, b);
    if (sx < -half || sy < -half || sx > b.w + half || sy > b.h + half) continue;
    list.push([sx, sy, row]);
  }
  g.beginPath();
  for (const [sx, sy, row] of list) if (row.ic < 0 || !ic.badge.has(row.ic)) (g.moveTo(sx + half, sy), g.arc(sx, sy, half, 0, Math.PI * 2));
  g.fillStyle = 'rgba(12,18,26,0.82)';
  g.fill();
  g.strokeStyle = l.c;
  g.lineWidth = only ? 2.5 : 1.8;
  g.stroke();
  for (const [sx, sy, row] of list) {
    if (row.ic >= 0) {
      const badge = ic.badge.has(row.ic), d = badge ? size * 1.25 : size * 0.78;
      g.drawImage(ic.img, (row.ic % ic.cols) * ic.size, Math.floor(row.ic / ic.cols) * ic.size, ic.size, ic.size, sx - d / 2, sy - d / 2, d, d);
    } else {
      g.fillStyle = l.c;
      g.fillRect(sx - 3, sy - 3, 6, 6);
    }
    drawn.push([sx, sy, row, half]);
  }
}
// The card for the picked place, next to it.
function mapCard() {
  const card = document.getElementById('mpcard'), b = mapBox();
  if (!card || !b) return;
  const r = MAPV.sel;
  if (!r) return (card.hidden = true);
  const [sx, sy] = mapToScreen(r.x, r.y, b);
  if (card.dataset.k !== r.key) {
    const layer = MAPV.byKey[r.layer] || {};
    card.innerHTML = `<button class="mpx" id="mpclose" title="Close">&times;</button><b>${esc(r.label)}</b>
      <div class="dimtx small mpcardt">${mapIconHTML(r.ic, 20, `<i class="mpdot" style="background:${layer.c}"></i>`)}${esc(layer.n || r.type)}${r.details ? ' &middot; ' + esc(r.details) : ''}</div>
      ${r.territory ? `<div class="small">${esc(r.territory)}</div>` : ''}
      <div class="mpcoord">${mapCoords(r)} <button class="mini" id="mpcopy" title="Copy the coordinates">Copy</button></div>
      ${r.added ? '<div class="dimtx small">Added by the site</div>' : r.fixed ? '<div class="dimtx small">Corrected by the site</div>' : ''}
      ${!MAPV.only || MAPV.only.name !== r.name ? `<button class="mini" id="mpall" title="Show only this, everywhere">Show every ${esc(r.name)}</button>` : ''}`;
    card.dataset.k = r.key;
    document.getElementById('mpclose').onclick = () => ((MAPV.sel = null), mapDraw());
    document.getElementById('mpcopy').onclick = () => {
      try {
        navigator.clipboard.writeText(`${Math.round(r.x)}, ${Math.round(r.y)}`);
        toast('Copied ' + mapCoords(r));
      } catch (error) {}
    };
    const all = document.getElementById('mpall');
    if (all) all.onclick = () => mapShowName(r.layer, r.name);
  }
  card.hidden = sx < -20 || sy < -20 || sx > b.w + 20 || sy > b.h + 20;
  const left = Math.min(b.w - card.offsetWidth - 8, Math.max(8, sx + 18));
  const top = Math.min(b.h - card.offsetHeight - 8, Math.max(8, sy - card.offsetHeight / 2));
  card.style.left = left + 'px';
  card.style.top = top + 'px';
}
// Centre on a place and pick it.
function mapFocus(r, zoom = 1.2) {
  MAPV.sel = r;
  MAPV.s = Math.max(MAPV.s, zoom);
  MAPV.cx = r.x;
  MAPV.cy = r.y;
  mapDraw();
}
// Show every spot of one name (e.g. all Earthspine): only those on the map, listed with coordinates, zoomed to fit.
async function mapShowName(k, name) {
  await mapLayerLoad(k);
  const rows = (MAPV.rows[k] || []).filter(r => r.name === name);
  if (!rows.length) return toast('Nothing to show');
  MAPV.only = { k, name };
  MAPV.sel = rows.length === 1 ? rows[0] : null;
  const b = mapBox();
  const xs = rows.map(r => r.x), ys = rows.map(r => r.y);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  MAPV.cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  MAPV.cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  MAPV.s = Math.min(1.2, Math.max(mapMinScale(), Math.min(b.w / (w * 1.25 + 300), b.h / (h * 1.25 + 300))));
  const bar = document.getElementById('mponly');
  const layer = MAPV.byKey[k];
  bar.innerHTML = `${mapIconHTML(mapIconFor(k, name), 20, `<i class="mpdot" style="background:${layer.c}"></i>`)}<b>${esc(name)}</b> <span>${mapNum(rows.length)} place${rows.length === 1 ? '' : 's'}</span><button class="mini" id="mponlyx">Show everything again</button>`;
  bar.hidden = false;
  document.getElementById('mponlyx').onclick = mapClearOnly;
  mapOnlyList(rows);
  mapDraw();
}
function mapClearOnly() {
  MAPV.only = null;
  document.getElementById('mponly').hidden = true;
  mapResults();
  mapDraw();
}
// The list of spots for the picked name, in the side panel.
function mapOnlyList(rows) {
  const out = document.getElementById('mpres');
  if (!out) return;
  // by territory, places outside the named territories last
  const list = rows.slice().sort((a, c) => !a.territory - !c.territory || a.territory.localeCompare(c.territory) || a.x - c.x).slice(0, 300);
  MAPV.onlyRows = list;
  out.innerHTML = `<div class="mpresh"><button class="mini" id="mpback">&larr; Back to results</button><span class="dimtx small">${mapNum(rows.length)} place${rows.length === 1 ? '' : 's'}${rows.length > 300 ? ', first 300 listed' : ''}</span></div>
    <div class="mplist">${list.map((r, i) => `<button class="mphit" data-mpo="${i}"><span><b>${esc(r.territory || 'Outside the territories')}</b><small>${esc(r.details || (MAPV.byKey[r.layer] || {}).n || '')}</small></span><code>${mapCoords(r)}</code></button>`).join('')}</div>`;
  out.querySelectorAll('[data-mpo]').forEach(btn => (btn.onclick = () => mapFocus(MAPV.onlyRows[+btn.dataset.mpo], 0.8)));
  document.getElementById('mpback').onclick = mapClearOnly;
}
// Zoom by a factor, keeping the world point under (sx, sy) where it is.
function mapZoomAt(factor, sx, sy) {
  const b = mapBox();
  if (!b) return;
  const [wx, wy] = mapToWorld(sx, sy, b);
  MAPV.s = Math.min(MAP_MAX_SCALE, Math.max(mapMinScale(), MAPV.s * factor));
  MAPV.cx = wx - (sx - b.w / 2) / MAPV.s;
  MAPV.cy = wy + (sy - b.h / 2) / MAPV.s;
  mapDraw();
}
// The nearest marker within 9 px of a screen point.
function mapHit(sx, sy) {
  let best = null, bestD = Infinity;
  for (const [x, y, row, rad] of MAPV.drawn) {
    const d = (x - sx) ** 2 + (y - sy) ** 2;
    if (d < Math.max(81, (rad || 0) ** 2) && d < bestD) (bestD = d), (best = row);
  }
  return best;
}
// Search: names in every group (map/search.json), plus whole groups by their name ("iron", "herbs").
function mapResults() {
  const out = document.getElementById('mpres');
  if (!out || MAPV.only) return;
  const q = MAPV.q.trim().toLowerCase();
  if (q.length < 2) return (out.innerHTML = '');
  const words = q.split(/\s+/);
  const has = text => words.every(w => text.includes(w));
  const groups = MAPV.layers.filter(l => has((l.n + ' ' + l.section).toLowerCase()));
  const hits = MAPV.search.filter(([name, k]) => MAPV.byKey[k] && has(name.toLowerCase()));
  // single places (named monsters, towns) and closer matches first
  const rank = ([name, k, n]) => (name.toLowerCase().startsWith(q) ? 0 : 2) + (k === 'named' || k === 'poi' ? 0 : 1);
  hits.sort((a, c) => rank(a) - rank(c) || a[0].localeCompare(c[0]));
  MAPV.hits = hits.slice(0, 80);
  out.innerHTML =
    (groups.length
      ? `<div class="mpgroups">${groups.map(l => `<button class="mini" data-mpg="${l.k}"><i class="mpdot" style="background:${l.c}"></i>${MAPV.on[l.k] ? 'Hide' : 'Show'} all ${esc(l.n)} (${mapNum(l.count)})</button>`).join('')}</div>`
      : '') +
    (hits.length
      ? `<div class="dimtx small">${mapNum(hits.length)} name${hits.length === 1 ? '' : 's'} found${hits.length > 80 ? ', first 80 shown' : ''}</div><div class="mplist">${MAPV.hits
          .map(([name, k, n], i) => `<button class="mphit" data-mph="${i}">${mapIconHTML(mapIconFor(k, name), 22, `<i class="mpdot" style="background:${MAPV.byKey[k].c}"></i>`)}<span><b>${esc(name)}</b><small>${esc(MAPV.byKey[k].n)}</small></span><code>${n === 1 ? '1 place' : mapNum(n) + ' places'}</code></button>`)
          .join('')}</div>`
      : groups.length ? '' : '<div class="dimtx small">Nothing found.</div>');
  out.querySelectorAll('[data-mph]').forEach(btn => (btn.onclick = () => mapShowName(MAPV.hits[+btn.dataset.mph][1], MAPV.hits[+btn.dataset.mph][0])));
  out.querySelectorAll('[data-mpg]').forEach(
    btn =>
      (btn.onclick = () => {
        const k = btn.dataset.mpg;
        mapSetLayer(k, !MAPV.on[k]);
        const box = document.querySelector(`[data-mpl="${k}"]`);
        if (box) box.checked = MAPV.on[k];
        mapPanelCounts();
        mapResults();
        mapDraw();
      })
  );
}

/* ---------- events ---------- */
function mapEvents() {
  const b = mapBox();
  if (!b) return;
  const { box } = b;
  if (!MAPV.s) mapFit();
  mapDraw();
  if (MAPV.only) {
    const k = MAPV.only.k, name = MAPV.only.name;
    MAPV.only = null;
    mapShowName(k, name);
  } else mapResults();
  const tip = document.getElementById('mptip'), xy = document.getElementById('mpxy');
  const local = e => {
    const rect = box.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  };
  // dragging (mouse and touch) and pinching
  const pts = new Map();
  let moved = false, pinch = 0;
  box.onpointerdown = e => {
    if (e.target.closest('.mpcard,.mpzoom,.mponly,.mptools,.mprtbar')) return;
    box.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, local(e));
    moved = false;
    if (pts.size === 2) {
      const [a, c] = [...pts.values()];
      pinch = Math.hypot(a[0] - c[0], a[1] - c[1]);
    }
  };
  box.onpointermove = e => {
    const [sx, sy] = local(e);
    const [wx, wy] = mapToWorld(sx, sy, mapBox());
    xy.textContent = wx >= 0 && wy >= 0 && wx <= MAP_WORLD && wy <= MAP_WORLD ? `${Math.round(wx).toLocaleString('en')}, ${Math.round(wy).toLocaleString('en')}` : '';
    if (pts.has(e.pointerId)) {
      const [px, py] = pts.get(e.pointerId);
      pts.set(e.pointerId, [sx, sy]);
      if (pts.size === 2) {
        const [a, c] = [...pts.values()];
        const d = Math.hypot(a[0] - c[0], a[1] - c[1]);
        if (pinch) mapZoomAt(d / pinch, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2);
        pinch = d;
        moved = true;
      } else {
        if (Math.abs(sx - px) + Math.abs(sy - py) > 2) moved = true;
        MAPV.cx -= (sx - px) / MAPV.s;
        MAPV.cy += (sy - py) / MAPV.s;
        mapDraw();
      }
      tip.hidden = true;
      return;
    }
    // hover: the name under the pointer
    const hit = mapHit(sx, sy);
    box.style.cursor = hit ? 'pointer' : 'grab';
    if (hit) {
      tip.innerHTML = `<b>${esc(hit.label)}</b>${hit.details ? ' <span class="dimtx">' + esc(hit.details) + '</span>' : ''} <span class="dimtx">${mapCoords(hit)}</span>`;
      tip.style.left = Math.min(sx + 14, box.clientWidth - 240) + 'px';
      tip.style.top = sy + 14 + 'px';
      tip.hidden = false;
    } else tip.hidden = true;
  };
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    pinch = 0;
    if (!moved && e.type === 'pointerup') {
      const [sx, sy] = local(e);
      // drawing a route: a click adds a stop (on the marker under it, if there is one)
      if (typeof MRT !== 'undefined' && MRT.drawing) return mapRouteClick(sx, sy);
      MAPV.sel = mapHit(sx, sy) || null;
      mapDraw();
    }
  };
  box.onpointerup = up;
  box.onpointercancel = up;
  box.onpointerleave = () => (tip.hidden = true);
  box.onwheel = e => {
    e.preventDefault();
    const [sx, sy] = local(e);
    mapZoomAt(Math.pow(1.0018, -e.deltaY), sx, sy);
  };
  box.ondblclick = e => {
    const [sx, sy] = local(e);
    mapZoomAt(2, sx, sy);
  };
  // keyboard: arrows move, + and - zoom
  box.onkeydown = e => {
    const step = 120 / MAPV.s, k = e.key;
    if (k === 'ArrowLeft') MAPV.cx -= step;
    else if (k === 'ArrowRight') MAPV.cx += step;
    else if (k === 'ArrowUp') MAPV.cy += step;
    else if (k === 'ArrowDown') MAPV.cy -= step;
    else if (k === '+' || k === '=') return mapZoomAt(1.5, box.clientWidth / 2, box.clientHeight / 2);
    else if (k === '-') return mapZoomAt(1 / 1.5, box.clientWidth / 2, box.clientHeight / 2);
    else return;
    e.preventDefault();
    mapDraw();
  };
  document.querySelectorAll('[data-mpz]').forEach(btn => (btn.onclick = () => (+btn.dataset.mpz ? mapZoomAt(+btn.dataset.mpz > 0 ? 1.6 : 1 / 1.6, box.clientWidth / 2, box.clientHeight / 2) : (mapFit(), mapDraw()))));
  // side panel: group ticks, All / None per section, remember which sections are open
  document.querySelectorAll('[data-mpl]').forEach(c => (c.onchange = () => (mapSetLayer(c.dataset.mpl, c.checked), mapPanelCounts(), mapDraw())));
  document.querySelectorAll('[data-mpall]').forEach(
    btn =>
      (btn.onclick = e => {
        e.preventDefault(); // (the buttons sit in the section heading: don't open / close it)
        const on = btn.dataset.on === '1';
        MAPV.layers.filter(l => l.section === btn.dataset.mpall).forEach(l => mapSetLayer(l.k, on));
        document.querySelectorAll('[data-mpl]').forEach(c => (c.checked = !!MAPV.on[c.dataset.mpl]));
        mapPanelCounts();
        mapDraw();
      })
  );
  document.querySelectorAll('[data-mpsec]').forEach(d => (d.ontoggle = () => (MAPV.open[d.dataset.mpsec] = d.open)));
  const borders = document.getElementById('mpborders'), names = document.getElementById('mpnames');
  borders.onchange = () => ((MAPV.borders = borders.checked), mapDraw());
  names.onchange = () => ((MAPV.names = names.checked), mapDraw());
  const q = document.getElementById('mpq');
  let timer;
  q.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      MAPV.q = q.value;
      if (MAPV.only) mapClearOnly();
      else mapResults();
    }, 180);
  };
  q.onkeydown = e => e.key === 'Enter' && MAPV.hits && MAPV.hits[0] && mapShowName(MAPV.hits[0][1], MAPV.hits[0][0]);
  if (!MAPV.resizeHooked) {
    MAPV.resizeHooked = true;
    window.addEventListener('resize', () => current && current.v === 'map' && mapDraw());
  }
  // the route tool (maproute.js)
  if (typeof mapRouteEvents === 'function') mapRouteEvents();
}

/* =====================================================================================================
   maproute.js - Tools > Map: draw your own route stop by stop (a mining run, a herb loop ...), save it, put it in your
   favourites and download a picture of it.
   - "Draw a route" (top left of the map): each click adds a stop. A click on a marker uses that marker's exact spot, so
     a run snaps to the real ore veins. Dragging still moves the map. Undo (or Backspace) takes the last stop back.
   - Done: name it and Save. Saved routes are kept in this browser (localStorage 'nw_maproutes', up to 50 routes of up to
     400 stops) and listed under "Your routes" in the side panel. A route remembers which marker groups were on, so
     opening it later shows the same nodes.
   - Save to favourites: the normal favourites folder picker (needs a Discord login). The favourite holds the stops, not
     a picture (favourites have a 200 KB limit); its card draws the run on the map pictures when it's shown.
   - Download picture: the map zooms to fit the route, waits for the map pictures, then saves a PNG of the map, markers
     and route with the route's name and length along the bottom.
   Distances are straight lines between stops, in the game's metres.
   Main names: MRT (state), mapRouteDraw (draws the route on the map canvas), mapRouteClick (adds a stop),
   mapRouteEvents (side panel and bar), mapOpenRoute (show a saved or favourite route), mapRouteThumb (small picture
   for a favourites card), mapRoutePicture (the PNG), mapRouteEntry (the favourite's data).
   Last edited: 2026/12/11 22:55 - new.
   ===================================================================================================== */
const MRT_MAX_STOPS = 400, MRT_MAX_ROUTES = 50;
let MRT = { drawing: false, pts: [], cur: null, routes: null, naming: false, fitNext: false };

// Saved routes (this browser).
function mrtRoutes() {
  if (!MRT.routes) {
    try {
      MRT.routes = JSON.parse(localStorage.getItem('nw_maproutes') || '[]');
    } catch (error) {
      MRT.routes = [];
    }
  }
  return MRT.routes;
}
function mrtSaveAll() {
  try {
    localStorage.setItem('nw_maproutes', JSON.stringify(mrtRoutes()));
  } catch (error) {
    toast("Couldn't save in this browser (storage full?)");
  }
}
const mrtId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Length of a route in metres (straight lines between stops).
function mrtLength(pts) {
  let m = 0;
  for (let i = 1; i < pts.length; i++) m += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return m;
}
const mrtLen = pts => {
  const m = mrtLength(pts);
  return m >= 1000 ? (m / 1000).toFixed(m >= 10000 ? 0 : 1) + ' km' : Math.round(m) + ' m';
};
const mrtStops = pts => pts.length + ' stop' + (pts.length === 1 ? '' : 's');
// The route on screen: the one being drawn, else the one opened.
const mrtShown = () => (MRT.drawing || MRT.naming ? { pts: MRT.pts, n: '' } : MRT.cur);

/* ---------- drawing on the map canvas (called by mapCanvas in map.js) ---------- */
function mapRouteDraw(g, b, scaleTo, route) {
  const r = route || mrtShown();
  if (!r || !r.pts.length) return;
  const at = scaleTo || (p => mapToScreen(p[0], p[1], b));
  const pts = r.pts.map(at);
  // the line: dark outline, then gold
  if (pts.length > 1) {
    g.lineJoin = g.lineCap = 'round';
    for (const [w, c] of [[7, 'rgba(0,0,0,0.65)'], [3.5, '#ffd34d']]) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke();
    }
    // a small arrow halfway along each longer leg, pointing the way the route goes
    g.fillStyle = '#ffd34d';
    g.strokeStyle = 'rgba(0,0,0,0.65)';
    g.lineWidth = 1.5;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      if (Math.hypot(x2 - x1, y2 - y1) < 46) continue;
      const a = Math.atan2(y2 - y1, x2 - x1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      g.beginPath();
      g.moveTo(mx + Math.cos(a) * 7, my + Math.sin(a) * 7);
      g.lineTo(mx + Math.cos(a + 2.5) * 7, my + Math.sin(a + 2.5) * 7);
      g.lineTo(mx + Math.cos(a - 2.5) * 7, my + Math.sin(a - 2.5) * 7);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }
  // the stops: numbered while there aren't too many; first green, last red
  const many = pts.length > 60;
  g.font = '700 10px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  pts.forEach(([x, y], i) => {
    const first = i === 0, last = i === pts.length - 1 && pts.length > 1;
    const rad = many && !first && !last ? 3.5 : 8;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = first ? '#4ade80' : last ? '#f87171' : '#ffd34d';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(0,0,0,0.8)';
    g.stroke();
    if (rad > 4) {
      g.fillStyle = '#111';
      g.fillText(String(i + 1), x, y + 0.5);
    }
  });
}

/* ---------- drawing a route ---------- */
// A click while drawing: a stop on the marker under the pointer, or right where you clicked.
function mapRouteClick(sx, sy) {
  if (MRT.pts.length >= MRT_MAX_STOPS) return toast('A route can have up to ' + MRT_MAX_STOPS + ' stops');
  const hit = mapHit(sx, sy);
  const [wx, wy] = hit ? [hit.x, hit.y] : mapToWorld(sx, sy, mapBox());
  if (wx < 0 || wy < 0 || wx > MAP_WORLD || wy > MAP_WORLD) return;
  MRT.pts.push([Math.round(wx), Math.round(wy)]);
  mrtBar();
  mapDraw();
}
function mrtStart() {
  MRT.drawing = true;
  MRT.naming = false;
  MRT.cur = null;
  MRT.pts = [];
  MAPV.sel = null;
  mrtBar();
  mrtPanel();
  mapDraw();
  const box = document.getElementById('mpbox');
  if (box) box.focus();
}
function mrtUndo() {
  MRT.pts.pop();
  mrtBar();
  mapDraw();
}
function mrtStop() {
  MRT.drawing = false;
  MRT.naming = false;
  MRT.pts = [];
  mrtBar();
  mrtPanel();
  mapDraw();
}
// Fit the map to a set of stops.
function mrtFit(pts) {
  const b = mapBox();
  if (!b || !pts.length) return;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  MAPV.cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  MAPV.cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  MAPV.s = Math.min(1.5, Math.max(mapMinScale(), Math.min(b.w / (w * 1.25 + 160), (b.h - 60) / (h * 1.25 + 160))));
}

/* ---------- the bar over the map ---------- */
function mrtBar() {
  const bar = document.getElementById('mprtbar'), go = document.getElementById('mprtgo');
  if (!bar) return;
  if (go) go.hidden = MRT.drawing || MRT.naming;
  if (MRT.drawing) {
    bar.innerHTML = `<b>Drawing a route</b><span>${mrtStops(MRT.pts)}${MRT.pts.length > 1 ? ' &middot; ' + mrtLen(MRT.pts) : ''}</span>
      <button class="mini" id="mrtundo" ${MRT.pts.length ? '' : 'disabled'} title="Take back the last stop (Backspace)">Undo</button>
      <button class="mini" id="mrtclear" ${MRT.pts.length ? '' : 'disabled'}>Clear</button>
      <button class="mini go" id="mrtdone" ${MRT.pts.length > 1 ? '' : 'disabled'}>Done</button>
      <button class="mini" id="mrtcancel">Cancel</button>
      <small>Click the map to add stops; a click on a marker uses its exact spot. Drag to move the map.</small>`;
  } else if (MRT.cur) {
    bar.innerHTML = `<b>${esc(MRT.cur.n || 'Route')}</b><span>${mrtStops(MRT.cur.pts)} &middot; ${mrtLen(MRT.cur.pts)}</span>
      <button class="mini" id="mrtpic">Download picture</button><button class="mini" id="mrtclose">Close</button>`;
  } else if (MRT.naming) {
    bar.innerHTML = `<b>New route</b><span>${mrtStops(MRT.pts)} &middot; ${mrtLen(MRT.pts)}</span><small>Name it in the panel on the left.</small>`;
  }
  bar.hidden = !(MRT.drawing || MRT.cur || MRT.naming);
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('mrtundo', mrtUndo);
  on('mrtclear', () => ((MRT.pts = []), mrtBar(), mapDraw()));
  on('mrtcancel', mrtStop);
  on('mrtdone', () => {
    MRT.drawing = false;
    MRT.naming = true;
    mrtBar();
    mrtPanel();
    const name = document.getElementById('mrtname');
    if (name) name.focus();
  });
  on('mrtpic', () => mapRoutePicture(MRT.cur));
  on('mrtclose', () => ((MRT.cur = null), mrtBar(), mrtPanel(), mapDraw()));
}

/* ---------- the side panel: naming a new route, and your saved routes ---------- */
function mrtPanel() {
  const out = document.getElementById('mproutes');
  if (!out) return;
  const routes = mrtRoutes();
  const naming = MRT.naming
    ? `<div class="mrtnew"><b>Save this route</b><input id="mrtname" class="pk" maxlength="60" placeholder="Name, e.g. Orichalcum run, Reekwater" value="${esc(MRT.newName || '')}">
        <div class="lbtns"><button class="mini go" id="mrtsave">Save</button><button class="mini" id="mrtsavefav">Save to favourites</button><button class="mini" id="mrtnewpic">Download picture</button><button class="mini" id="mrtback">Keep drawing</button><button class="mini" id="mrtdiscard">Discard</button></div>
        <small class="dimtx">Saved routes stay in this browser. Favourites follow your Discord login to any device.</small></div>`
    : '';
  const list = routes.length
    ? `<details class="mpsec mrtlist" ${MRT.listOpen ? 'open' : ''}><summary><b>Your routes</b><span class="dimtx small">${routes.length}</span></summary>
        ${routes
          .map(
            (r, i) => `<div class="mrtrow"><button class="mphit" data-mrtshow="${i}"><span><b>${esc(r.n)}</b><small>${mrtStops(r.pts)} &middot; ${mrtLen(r.pts)}</small></span></button>
            <button class="mini" data-mrtfav="${i}" title="Save to favourites">&#9733;</button><button class="mini" data-mrtpic="${i}" title="Download a picture">&#128247;</button><button class="mini" data-mrtdel="${i}" title="Delete">&times;</button></div>`
          )
          .join('')}
      </details>`
    : '';
  out.innerHTML = naming + list;
  const name = document.getElementById('mrtname');
  if (name) name.oninput = () => (MRT.newName = name.value);
  const newRoute = () => {
    const n = (name ? name.value : '').trim() || 'Route ' + (routes.length + 1);
    return { id: mrtId(), n: n.slice(0, 60), pts: MRT.pts.slice(), layers: Object.keys(MAPV.on || {}).filter(k => MAPV.on[k]), at: Date.now() };
  };
  const keep = r => {
    if (routes.length >= MRT_MAX_ROUTES) {
      toast('You have ' + MRT_MAX_ROUTES + ' saved routes: delete one first');
      return false;
    }
    routes.unshift(r);
    mrtSaveAll();
    MRT.naming = false;
    MRT.newName = '';
    MRT.pts = [];
    MRT.cur = r;
    MRT.listOpen = true;
    mrtBar();
    mrtPanel();
    mapDraw();
    return true;
  };
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('mrtsave', () => keep(newRoute()) && toast('Route saved'));
  on('mrtsavefav', () => {
    const r = newRoute();
    if (keep(r)) mrtToFavs(r);
  });
  on('mrtnewpic', () => mapRoutePicture({ n: (name ? name.value : '').trim() || 'My route', pts: MRT.pts.slice() }));
  on('mrtback', () => ((MRT.naming = false), (MRT.drawing = true), mrtBar(), mrtPanel(), mapDraw()));
  on('mrtdiscard', () => {
    if (MRT.pts.length > 2 && !confirmInline()) return;
    mrtStop();
  });
  out.querySelectorAll('[data-mrtshow]').forEach(btn => (btn.onclick = () => mapOpenRoute(routes[+btn.dataset.mrtshow])));
  out.querySelectorAll('[data-mrtfav]').forEach(btn => (btn.onclick = () => mrtToFavs(routes[+btn.dataset.mrtfav])));
  out.querySelectorAll('[data-mrtpic]').forEach(btn => (btn.onclick = () => mapRoutePicture(routes[+btn.dataset.mrtpic])));
  out.querySelectorAll('[data-mrtdel]').forEach(
    btn =>
      (btn.onclick = () => {
        const i = +btn.dataset.mrtdel;
        if (btn.dataset.sure !== '1') {
          btn.dataset.sure = '1';
          btn.textContent = 'Delete?';
          return;
        }
        const r = routes.splice(i, 1)[0];
        if (MRT.cur && r && MRT.cur.id === r.id) MRT.cur = null;
        mrtSaveAll();
        mrtBar();
        mrtPanel();
        mapDraw();
      })
  );
  const det = out.querySelector('.mrtlist');
  if (det) det.ontoggle = () => (MRT.listOpen = det.open);
}
// (discarding a longer unsaved route asks once: the Discard button turns into "Discard? click again")
function confirmInline() {
  const btn = document.getElementById('mrtdiscard');
  if (btn && btn.dataset.sure === '1') return true;
  if (btn) {
    btn.dataset.sure = '1';
    btn.textContent = 'Discard? Click again';
  }
  return false;
}

/* ---------- opening a route (from the panel or from favourites) ---------- */
function mapOpenRoute(r, opts = {}) {
  if (!r || !Array.isArray(r.pts) || !r.pts.length) return toast('This route has no stops');
  MRT.drawing = MRT.naming = false;
  MRT.cur = { id: r.id, n: r.n, pts: r.pts, layers: r.layers || [] };
  MRT.fitNext = true;
  MRT.picNext = !!opts.picture;
  // show the same marker groups it was drawn with
  if (MAPV.ready && Array.isArray(r.layers)) r.layers.forEach(k => MAPV.byKey[k] && !MAPV.on[k] && mapSetLayer(k, true));
  else MRT.layersNext = r.layers || [];
  if (current && current.v === 'map') {
    mrtApplyPending();
    openView('map', false);
  } else openView('map');
}
function mrtApplyPending() {
  if (!MAPV.ready) return;
  if (MRT.layersNext) {
    mapLayerOn();
    MRT.layersNext.forEach(k => MAPV.byKey[k] && !MAPV.on[k] && mapSetLayer(k, true));
    MRT.layersNext = null;
  }
}
// The favourite's data for a route (favs.js stores whatever this returns with the entry).
function mapRouteEntry(id) {
  const r = mrtRoutes().find(route => route.id === id);
  return r ? { n: r.n, pts: r.pts, layers: r.layers } : {};
}
function mrtToFavs(r) {
  if (typeof favPick !== 'function') return toast('Favourites are not available here');
  favPick('route', r.id);
}

/* ---------- pictures ---------- */
// Wait until the map pictures on screen have loaded (or 6 seconds, whichever is first).
function mrtTilesLoaded() {
  const imgs = [...document.querySelectorAll('#mptiles img')];
  return Promise.race([
    Promise.all(imgs.map(img => (img.complete ? null : new Promise(res => ((img.onload = res), (img.onerror = res)))))),
    new Promise(res => setTimeout(res, 6000))
  ]);
}
// Download a PNG of the map, markers and route, zoomed to fit the route, with its name and length at the bottom.
async function mapRoutePicture(r) {
  if (!r || !r.pts || !r.pts.length) return;
  const box = document.getElementById('mpbox');
  if (!box) return mapOpenRoute(r, { picture: true });
  const shownBefore = MRT.cur;
  if (!MRT.drawing && !MRT.naming) MRT.cur = { ...r };
  mrtFit(r.pts);
  mapDrawNow();
  toast('Making the picture…');
  await mrtTilesLoaded();
  mapDrawNow();
  const b = mapBox(), dpr = Math.min(2, window.devicePixelRatio || 1), foot = 34;
  const cv = document.createElement('canvas');
  cv.width = Math.round(b.w * dpr);
  cv.height = Math.round((b.h + foot) * dpr);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  g.fillStyle = '#132838';
  g.fillRect(0, 0, b.w, b.h);
  // the map pictures, where they sit on screen, then the markers and route canvas
  document.querySelectorAll('#mptiles img').forEach(img => {
    if (!img.complete || !img.naturalWidth) return;
    g.drawImage(img, parseFloat(img.style.left), parseFloat(img.style.top), parseFloat(img.style.width), parseFloat(img.style.height));
  });
  g.drawImage(document.getElementById('mpcv'), 0, 0, b.w, b.h);
  // the strip along the bottom
  g.fillStyle = '#0c1219';
  g.fillRect(0, b.h, b.w, foot);
  g.fillStyle = '#f4efe2';
  g.font = '600 15px Georgia, serif';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillText(`${r.n || 'Route'}  ·  ${mrtStops(r.pts)}  ·  ${mrtLen(r.pts)}`, 12, b.h + foot / 2);
  g.textAlign = 'right';
  g.font = '13px system-ui, sans-serif';
  g.fillStyle = 'rgba(244,239,226,0.7)';
  g.fillText('azothvault.com', b.w - 12, b.h + foot / 2);
  cv.toBlob(blob => {
    if (!blob) return toast("Couldn't make the picture");
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'azoth-route-' + String(r.n || 'route').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').toLowerCase() + '.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 1000);
    toast('Picture saved to your downloads');
  }, 'image/png');
  if (shownBefore !== MRT.cur && !MRT.drawing && !MRT.naming) {
    MRT.cur = shownBefore || MRT.cur;
    mrtBar();
  }
}
// A small picture of a route for a favourites card: the map pictures around it and the line, drawn on the given canvas.
const MRT_TILE_CACHE = {};
let MRT_TILES = null;
async function mapRouteThumb(cv, pts) {
  if (!cv || !pts || !pts.length) return;
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.fillStyle = '#132838';
  g.fillRect(0, 0, W, H);
  try {
    if (!MRT_TILES) MRT_TILES = MAPV.tiles || (await (await fetch('map/tiles.json')).json());
  } catch (error) {
    MRT_TILES = { have: {} };
  }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const pad = 120, x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const s = Math.min(W / (x1 - x0), H / (y1 - y0)); // canvas px per metre
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const at = p => [(p[0] - cx) * s + W / 2, (cy - p[1]) * s + H / 2];
  let level = 1;
  for (let L = 5; L >= 1; L--)
    if (2 ** (2 - L) >= s * 1.2) {
      level = L;
      break;
    }
  const T = 256 * 2 ** (level - 1), have = new Set((MRT_TILES.have || {})[level] || []);
  const left = cx - W / 2 / s, right = cx + W / 2 / s, bottom = cy - H / 2 / s, top = cy + H / 2 / s;
  const jobs = [];
  for (let x = Math.max(0, Math.floor(left / T)); x <= Math.floor(right / T); x++)
    for (let y = Math.max(0, Math.floor(bottom / T)); y <= Math.floor(top / T); y++) {
      if (!have.has(x + '_' + y)) continue;
      const k = `${level}/${x}_${y}`;
      if (!MRT_TILE_CACHE[k])
        MRT_TILE_CACHE[k] = new Promise(res => {
          const img = new Image();
          img.onload = () => res(img);
          img.onerror = () => res(null);
          img.src = 'map/tiles/' + k + '.webp';
        });
      jobs.push(MRT_TILE_CACHE[k].then(img => img && g.drawImage(img, ...at([x * T, (y + 1) * T]), T * s + 1, T * s + 1)));
    }
  await Promise.all(jobs);
  mapRouteDraw(g, null, at, { pts });
}

/* ---------- wiring (called at the end of mapEvents in map.js) ---------- */
function mapRouteEvents() {
  mrtApplyPending();
  const go = document.getElementById('mprtgo');
  if (go) go.onclick = mrtStart;
  if (MRT.cur && MRT.fitNext && MAPV.ready) {
    MRT.fitNext = false;
    mrtFit(MRT.cur.pts);
    mapDraw();
    if (MRT.picNext) {
      MRT.picNext = false;
      setTimeout(() => mapRoutePicture(MRT.cur), 300);
    }
  }
  mrtBar();
  mrtPanel();
  const box = document.getElementById('mpbox');
  if (box)
    box.addEventListener('keydown', e => {
      if (!MRT.drawing) return;
      if (e.key === 'Backspace' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) (e.preventDefault(), mrtUndo());
      else if (e.key === 'Escape') mrtStop();
      else if (e.key === 'Enter' && MRT.pts.length > 1) document.getElementById('mrtdone').click();
    });
}

/* =====================================================================================================
   itemsheet.js - Admin > Game data: every item in the game as one editable sheet (about 45,500 rows).
   - The rows come from the game data (sheets/items.json, made by build-items-sheet.py after each rebuild).
   - What can be changed: an item's name, a note, and for weapons, shields, armour and jewellery that are in the
     loadout builder, the list of perks it can roll (remove with x, add from the dropdown).
   - Changes are stored apart from the game data (custom.json, key site/itemedits), so a rebuild after a game update
     keeps them. On the site they're applied on top of the game data (itemEditsApply): the builder's perk lists and
     item names use them.
   - The owner saves straight away (helper action setdocs, owner only). Editors whose role includes the area
     "Game data/" send their changes for approval (helper /editor op datasubmit); they wait under Waiting updates.
   - CSV: download what's shown (or everything), edit it in Excel / Google Sheets / LibreOffice, upload it back: only
     the Name and Allowed perks columns are read, and every change is listed before anything is saved.
   Everything shown is escaped (esc); names and perks are checked here and again by the helper.
   Main names: ISH (state), itemSheetHTML / itemSheetEvents (the sheet), itemEditsApply (applies saved changes),
   ishPerks / ishName (an item's current perks and name), ishCSV / ishReadCSV (download / upload).
   Last edited: 2026/12/12 19:30 - New perks: a New perk form in Perks (name, type, numbers, description formula using those numbers, when it works, exclusive label, which items it fits / never fits, and where it shows up: items you add it to, the world-drop roll or every builder item it fits). Saved in site/newperks; the site adds them to the perk list, perk dropdowns and gem / charm choices (newPerksSync, itemEditsApply, perkEditsApply). Before that, 2026/12/12 19:13 - Perks > Advanced: every field behind a perk (perk row, abilities, status effects, affixes from sheets/perks.json), editable, with the description worked out from the numbers (perkAutoText); saved as adv in site/perkedits and applied on the site; Advanced changes column in the perks CSV. Before that, 2026/12/12 18:39 - sub-tabs Items / Perks / World-drop roll: change what a perk says and its numbers (site/perkedits, applied by perkEditsApply), and which perks are in the world-drop roll (site/bucketedits, applied to every item that rolls from it); award items mark their world-drop perks as unconfirmed (?); CSV for both new sheets. Before that, 2026/12/12 18:16 - fixed perks (named, faction, artifact gear showed 0 perks): shown with a lock, editable (fadd/fdel), in the CSV (Fixed perks column) and applied to the builder; filter 'Builder gear with no perks'. Before that, 2026/12/12 17:55 - new.
   ===================================================================================================== */
const ISH_PAGE = 50;
const ISH_DOC = 'site/itemedits'; // item changes
const ISH_BDOC = 'site/bucketedits'; // world-drop roll changes: { v, global: { add, del } }
const ISH_PDOC = 'site/perkedits'; // perk changes: { v, perks: { name: { d, f } } }
const ISH_NDOC = 'site/newperks'; // perks made on the site: { v, perks: { name: { t, d, f, fit, not, trig, label, scope } } }
const ISH_CHECK = { ok: 'Matches the game', rule: 'Expected substitute', t5: 'Game has a placeholder', near: 'Slightly different', diff: 'Wrong picture?', none_game: 'No game picture', missing: 'No picture' };
let ISH = { nedits: null, pendN: {}, tab: 'items', bedits: null, pendB: undefined, pedits: null, pendP: {}, perks: null, pq: '', ptype: '', pglob: '', pedited: false, ppage: 0, popen: '', pwork: null, pools: null, data: null, err: '', loading: false, where: 'owner', q: '', type: '', b: '', chk: '', edited: false, page: 0, open: '', edits: null, pending: {}, msg: '', busy: false, csvNote: '' };

// The row for column name k (rows are arrays; sheets/items.json says the column order).
const ishGet = (row, k) => row[ISH.data.ci[k]];
// Every perk any item can roll, for the "Add a perk" dropdown.
let ISH_ALLPERKS = null;
function ishAllPerks() {
  if (!ISH_ALLPERKS && ISH.pools) {
    const s = new Set();
    (ISH.pools.roll || []).forEach(list => list.forEach(n => s.add(n)));
    Object.entries(ishNewPerks()).forEach(([n, np]) => np.t === 'Generated' && s.add(n)); // new rolled perks
    if (ISH.data) ISH.data.rows.forEach(row => (ishGet(row, 'fx') || []).forEach(n => s.add(n))); // fixed perks of named, faction, artifact gear
    ISH_ALLPERKS = [...s].sort((a, b) => a.localeCompare(b));
  }
  return ISH_ALLPERKS || [];
}
// Saved + not-yet-saved change for an item (null = none).
function ishEdit(id) {
  // the row being edited shows its working copy (ISH.work.edit) until "Keep these changes"
  if (ISH.work && ISH.work.id === id && 'edit' in ISH.work) return ISH.work.edit;
  if (Object.prototype.hasOwnProperty.call(ISH.pending, id)) return ISH.pending[id];
  return ((ISH.edits || {}).items || {})[id] || null;
}
/* ---- the world-drop roll (shared by the sheet and the site) ---- */
// Does a perk fit an item class? alts = [[classes, excluded classes], ...] (perk_pools.json fit / gfit)
function ishFits(alts, ic) {
  const s = new Set(ic || []);
  return (alts || []).some(([c, x]) => (!c.length || c.some(t => s.has(t))) && !x.some(t => s.has(t)));
}
// The world-drop roll's perks after changes (bdoc = site/bucketedits)
function worldDropList(pools, bdoc) {
  const g = (bdoc && bdoc.global) || {},
    base = pools.global || [],
    del = new Set(g.del || []);
  const extra = (pools.extraGlobal || []).filter(n => !base.includes(n) && !(g.add || []).includes(n)); // new perks put in the roll
  return [...base.filter(n => !del.has(n)), ...(g.add || []).filter(n => !base.includes(n)), ...extra].sort((a, b) => a.localeCompare(b));
}
const worldDropChanged = (bdoc, pools) => !!((bdoc && bdoc.global && ((bdoc.global.add || []).length || (bdoc.global.del || []).length)) || (pools && (pools.extraGlobal || []).length));
// An item's rolled perks with the world-drop roll as changed: its own perks (ng) plus every world-drop perk that fits it (ic)
function worldDropPerks(pools, ng, ic, bdoc) {
  const out = new Set(pools.roll[ng] || []),
    cls = pools.ics[ic] || [];
  for (const n of worldDropList(pools, bdoc)) if (ishFits((pools.global || []).includes(n) ? pools.gfit[n] : pools.fit[n], cls)) out.add(n);
  return [...out].sort((a, b) => a.localeCompare(b));
}
/* ---- perks made on the site (New perk) ---- */
const ISH_NTYPES = { Generated: 'Rolled perk', Gem: 'Gem', OffensiveCharm: 'Offense charm', DefensiveCharm: 'Defense charm', SkillCharm: 'Skill charm' };
const ISH_SOCK = { OffensiveCharm: 'O', DefensiveCharm: 'D', SkillCharm: 'S', Gem: 'g' };
const ISH_CLASSES = [
  ['Weapons', [['weapon', 'Any weapon'], ['melee', 'Any melee'], ['ranged', 'Any ranged'], ['magic', 'Any magic'], ['sword', 'Sword'], ['rapier', 'Rapier'], ['hatchet', 'Hatchet'], ['spear', 'Spear'], ['2haxe', 'Great Axe'], ['2hhammer', 'War Hammer'], ['flail', 'Flail'], ['greatsword', 'Greatsword'], ['dagger', 'Dagger'], ['bow', 'Bow'], ['musket', 'Musket'], ['blunderbuss', 'Blunderbuss'], ['firestaff', 'Fire Staff'], ['lifestaff', 'Life Staff'], ['icemagic', 'Ice Gauntlet'], ['voidgauntlet', 'Void Gauntlet']]],
  ['Shields', [['shield', 'Any shield'], ['kiteshield', 'Kite'], ['roundshield', 'Round'], ['towershield', 'Tower']]],
  ['Armour', [['armor', 'Any armour'], ['equippablehead', 'Head'], ['equippablechest', 'Chest'], ['equippablehands', 'Hands'], ['equippablelegs', 'Legs'], ['equippablefeet', 'Feet'], ['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']]],
  ['Jewellery', [['jewelry', 'Any jewellery'], ['equippableamulet', 'Amulet'], ['equippablering', 'Ring'], ['equippabletoken', 'Earring']]]
];
const ISH_CLASSNAME = Object.fromEntries(ISH_CLASSES.flatMap(g => g[1]));
const ISH_TRIGGERS = ['Passive (always on)', 'On hit', 'On critical hit', 'On kill', 'On heal', 'On dodge', 'On block', 'On being hit', 'On ability use', 'On light attack', 'On heavy attack', 'On weapon swap', 'Below 50% health', 'Other'];
// A new perk's description: its formula with {[ ... ]} worked out from its own numbers (e.g. {[crit]} -> 2)
const newPerkText = np => String(np.d || '').replace(/\{\[(.*?)\]\}/g, (all, e) => {
  const v = perkCalc(e, np.f);
  return v === null ? all : perkFmt(v);
});
// A new perk as a row of the site's perk list (PERKS)
function newPerkEntry(n, np) {
  const names = t => (np.fit || []).filter(x => t.some(([k]) => k === x)).map(x => ISH_CLASSNAME[x]);
  return { n, t: np.t, s: names(ISH_CLASSES[2][1].concat(ISH_CLASSES[3][1], ISH_CLASSES[1][1])), w: names(ISH_CLASSES[0][1]), d: newPerkText(np), f: { ...(np.f || {}) }, custom: true, trig: np.trig || '', label: np.label || '' };
}
// Put new perks' "where they fit" into a perk-list file's fit table, and list the ones in the world-drop roll (extraGlobal)
// and the ones on every builder item they fit (newAll). Works on the sheet's copy (ISH.pools) and the site's (POOLS).
function newPerksSync(pools, map) {
  for (const n of pools.newFits || []) delete pools.fit[n];
  for (const n of pools.newLabs || []) if (pools.lab) delete pools.lab[n];
  pools.newFits = [];
  pools.newLabs = [];
  pools.extraGlobal = [];
  pools.newAll = [];
  pools.newSock = [];
  for (const [n, np] of Object.entries(map || {})) {
    if (!np) continue;
    // exclusive label: the builder won't put two perks with the same label on one item
    if (np.label && pools.lab && !pools.lab[n]) {
      pools.lab[n] = np.label.toLowerCase();
      pools.newLabs.push(n);
    }
    if (np.t === 'Generated') {
      if (!pools.fit[n]) {
        pools.fit[n] = [[np.fit || [], np.not || []]];
        pools.newFits.push(n);
      }
      if (np.scope === 'world') pools.extraGlobal.push(n);
      if (np.scope === 'all') pools.newAll.push(n);
    } else if (ISH_SOCK[np.t]) pools.newSock.push([n, ISH_SOCK[np.t], [[np.fit || [], np.not || []]]]);
  }
}
// Saved + not-yet-saved new perks (deleted ones left out)
function ishNewPerks() {
  const out = { ...((ISH.nedits || {}).perks || {}) };
  for (const [n, np] of Object.entries(ISH.pendN)) {
    if (np) out[n] = np;
    else delete out[n];
  }
  return out;
}
function ishSyncNew() {
  newPerksSync(ISH.pools, ishNewPerks());
  ISH_ALLPERKS = null;
}
// The world-drop changes the sheet shows: not-yet-saved ones if there are any, else the saved ones
const ishBucketDoc = () => (ISH.pendB !== undefined ? ISH.pendB : ISH.bedits);

// The game's own perk list for a row, with the world-drop roll as changed (null = not a builder item).
function ishBasePerks(row) {
  const pl = ishGet(row, 'pl');
  if (!(pl >= 0 && ISH.pools && ISH.pools.roll[pl])) return null;
  const ng = ishGet(row, 'ng');
  let list = ng >= 0 && worldDropChanged(ishBucketDoc(), ISH.pools) ? worldDropPerks(ISH.pools, ng, ishGet(row, 'ic'), ishBucketDoc()) : ISH.pools.roll[pl];
  // new rolled perks set to "every builder item it fits"
  const all = (ISH.pools.newAll || []).filter(n => list.length && !list.includes(n) && ishFits(ISH.pools.fit[n], ISH.pools.ics[ishGet(row, 'ic')]));
  if (all.length) list = [...list, ...all].sort((a, b) => a.localeCompare(b));
  return list;
}
// The perks an item can roll now: the game's list, minus removed, plus added.
function ishPerks(row) {
  const base = ishBasePerks(row);
  if (!base) return null;
  const e = ishEdit(ishGet(row, 'id'));
  if (!e) return base.slice();
  const del = new Set(e.del || []);
  return [...base.filter(n => !del.has(n)), ...(e.add || []).filter(n => !base.includes(n))].sort((a, b) => a.localeCompare(b));
}
// The perks that always come on the item (named, faction, artifact ...): the game's list, minus removed, plus added.
function ishFixed(row) {
  const base = ishGet(row, 'fx') || [];
  const e = ishEdit(ishGet(row, 'id'));
  if (!e) return base.slice();
  const del = new Set(e.fdel || []);
  return [...base.filter(n => !del.has(n)), ...(e.fadd || []).filter(n => !base.includes(n))];
}
// "3 fixed", "31", "2 fixed + 12" or "-" for the Perks column
function ishPerkCount(row) {
  const f = ishGet(row, 'b') ? ishFixed(row).length : 0,
    r = (ishPerks(row) || []).length;
  return f && r ? `${f} fixed + ${r}` : f ? `${f} fixed` : r ? String(r) : '';
}
const ishName = row => {
  const e = ishEdit(ishGet(row, 'id'));
  return (e && e.n) || ishGet(row, 'n');
};
// Make a change from a wanted name / perk list; null when it equals the game data.
function ishMakeEdit(row, name, perks, note, fixedList) {
  const e = {};
  const fbase = ishGet(row, 'fx') || [];
  if (ishGet(row, 'b') && fixedList) {
    const fadd = fixedList.filter(n => !fbase.includes(n)),
      fdel = fbase.filter(n => !fixedList.includes(n));
    if (fadd.length) e.fadd = fadd;
    if (fdel.length) e.fdel = fdel;
  }
  name = String(name || '').replace(/[<>]/g, '').trim().slice(0, 80);
  if (name && name !== ishGet(row, 'n')) e.n = name;
  const base = ishBasePerks(row);
  if (base && perks) {
    const add = perks.filter(n => !base.includes(n)),
      del = base.filter(n => !perks.includes(n));
    if (add.length) e.add = add;
    if (del.length) e.del = del;
  }
  note = String(note || '').replace(/[<>]/g, '').trim().slice(0, 300);
  if (note) e.note = note;
  return Object.keys(e).length ? e : null;
}

// Load the rows, the perk lists and the saved changes.
async function ishLoad() {
  if (ISH.loading) return;
  ISH.loading = true;
  ISH.err = '';
  try {
    const d = await (await fetch('sheets/items.json', { cache: 'no-cache' })).json();
    d.ci = Object.fromEntries(d.cols.map((c, i) => [c, i]));
    // its own fresh copy of the perk lists: the sheet's perk list numbers must match this exact file
    ISH.pools = await (await fetch('perk_pools.json', { cache: 'no-cache' })).json();
    ISH.perks = await (await fetch('gear_perks.json', { cache: 'no-cache' })).json();
    const docs = await ishLoadDocs();
    ISH.edits = docs[ISH_DOC] && docs[ISH_DOC].items ? docs[ISH_DOC] : { v: 1, items: {} };
    ISH.bedits = docs[ISH_BDOC] && docs[ISH_BDOC].global ? docs[ISH_BDOC] : { v: 1, global: { add: [], del: [] } };
    ISH.pedits = docs[ISH_PDOC] && docs[ISH_PDOC].perks ? docs[ISH_PDOC] : { v: 1, perks: {} };
    ISH.nedits = docs[ISH_NDOC] && docs[ISH_NDOC].perks ? docs[ISH_NDOC] : { v: 1, perks: {} };
    newPerksSync(ISH.pools, ISH.nedits.perks);
    // perks with Advanced changes show their worked-out description: that needs the perk detail data
    if (Object.values(ISH.pedits.perks).some(e => e && e.adv)) ISH.pdet = await ishPerkDetails().catch(() => null);
    ISH.data = d;
  } catch (e) {
    ISH.err = e.message || 'Could not load the item sheet';
  }
  ISH.loading = false;
  ishRedraw();
}
// The owner reads the newest copy through the helper; editors read the published custom.json.
async function ishLoadDocs() {
  if (ISH.where === 'owner') return (await ownerApi('getcustom')).docs || {};
  return (await (await fetch('custom.json', { cache: 'no-cache' })).json()).docs || {};
}
function ishRedraw() {
  if (ISH.where === 'editor') {
    if (typeof edGo === 'function' && current && current.v === 'editor') edGo(false);
  } else if (current && current.v === 'admin' && ADMTAB === 'itemsheet') openView('admin', false);
}

function ishRows() {
  const d = ISH.data,
    q = ISH.q.trim().toLowerCase();
  return d.rows.filter(row => {
    if (ISH.type && ishGet(row, 'type') !== ISH.type) return false;
    if (ISH.b === 'b' && !ishGet(row, 'b')) return false;
    if (ISH.b === 'o' && ishGet(row, 'b')) return false;
    if (ISH.chk === 'check' && !/diff|missing|mixed/.test(ishGet(row, 'chk'))) return false;
    if (ISH.edited && !ishEdit(ishGet(row, 'id'))) return false;
    if (ISH.b === 'none' && !(ishGet(row, 'b') && !ishFixed(row).length && !(ishPerks(row) || []).length)) return false;
    if (q && !(ishName(row).toLowerCase().includes(q) || ishGet(row, 'id').toLowerCase().includes(q) || String(ishGet(row, 'kind')).toLowerCase().includes(q))) return false;
    return true;
  });
}
// An item's picture from the items sheet ("i123") or the recipe sheet ("c45").
function ishPic(row, size = 32) {
  const p = ishGet(row, 'pic');
  if (p && p[0] === 'i' && typeof itemIcon === 'function') return itemIcon({ x: +p.slice(1), n: ishName(row) }, size);
  const g = ISH.data.craft;
  if (p && p[0] === 'c' && g) {
    const x = +p.slice(1),
      sheet = Math.floor(x / g.per),
      k = x % g.per,
      sc = size / g.tile;
    return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(craft_${sheet}.webp?v=${esc(String(g.ver || ''))});background-size:${g.cols * g.tile * sc}px auto;background-position:-${(k % g.cols) * g.tile * sc}px -${Math.floor(k / g.cols) * g.tile * sc}px"></span>`;
  }
  return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
}

function itemSheetHTML(where) {
  ISH.where = where || 'owner';
  if (!ISH.data) {
    if (!ISH.loading && !ISH.err) ishLoad();
    return ISH.err
      ? `<p class="bad">Couldn't load the item sheet: ${esc(ISH.err)}</p><button class="mini" id="ishretry">&#8635; Try again</button>`
      : '<p class="dimtx">Loading every item in the game&hellip;</p>';
  }
  const tabs = `<div class="presetbar ishtabs">${[['items', 'Items'], ['perks', 'Perks'], ['global', 'World-drop roll']].map(([k, l]) => `<button class="chip ${ISH.tab === k ? 'on' : ''}" data-ishtab="${k}">${l}</button>`).join('')}</div>`;
  const bar = ishSaveBarHTML();
  if (ISH.tab === 'perks') return tabs + bar + ishPerksHTML();
  if (ISH.tab === 'global') return tabs + bar + ishGlobalHTML();
  const d = ISH.data,
    rows = ishRows(),
    pages = Math.max(1, Math.ceil(rows.length / ISH_PAGE));
  ISH.page = Math.min(ISH.page, pages - 1);
  const shown = rows.slice(ISH.page * ISH_PAGE, (ISH.page + 1) * ISH_PAGE);
  const types = [...new Set(d.rows.map(row => ishGet(row, 'type')).filter(Boolean))].sort();
  const nSaved = Object.keys((ISH.edits || {}).items || {}).length;
  const owner = ISH.where === 'owner';
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`;
  return `${tabs}${bar}<p class="dimtx">Every item in the game (${d.rows.length.toLocaleString()}), from the game data of ${esc(d.made)}. Click an item to change its name or, for gear in the loadout builder, the perks it can roll. Changes are kept apart from the game data, so rebuilds after a game update keep them. ${owner ? 'Your changes go live when you save.' : 'Your changes wait for the owner to approve them.'}</p>
  <div class="presetbar ishbar">
    <input id="ishq" class="isearch" placeholder="Find an item (name, ID or type)" value="${esc(ISH.q)}" autocomplete="off">
    <select id="ishtype" class="pk" aria-label="Item type">${opt('', 'All item types', ISH.type)}${types.map(t => opt(t, t, ISH.type)).join('')}</select>
    <select id="ishb" class="pk" aria-label="Loadout builder">${opt('', 'All items', ISH.b)}${opt('b', 'In the loadout builder', ISH.b)}${opt('o', 'Not in the builder', ISH.b)}${opt('none', 'Builder gear with no perks', ISH.b)}</select>
    <select id="ishchk" class="pk" aria-label="Picture check">${opt('', 'Any picture', ISH.chk)}${opt('check', 'Pictures to check', ISH.chk)}</select>
    <label class="amon"><input type="checkbox" id="ished" ${ISH.edited ? 'checked' : ''}> Changed only (${nSaved} saved)</label>
  </div>
  <div class="presetbar">
    <button class="mini" id="ishcsv">&#8681; Download CSV (${rows.length.toLocaleString()} shown)</button>
    <button class="mini" id="ishcsvall">&#8681; Download CSV (all)</button>
    <label class="mini ishup">&#8679; Upload CSV<input type="file" id="ishup" accept=".csv,text/csv" hidden></label>
    <span class="dimtx tiny">Only the Name and Allowed perks columns are read back (perks separated by ; ). Matched by Item ID.</span>
  </div>
  ${ISH.csvNote ? `<div class="slot lcard ishnote">${ISH.csvNote}</div>` : ''}
  <div class="tw ishtw"><table class="ishtab"><thead><tr><th></th><th>Name</th><th>Item ID</th><th>Type</th><th>Slot / kind</th><th>Tier</th><th>Gear score</th><th>Perks</th><th>Picture</th><th>From</th></tr></thead><tbody>
  ${shown.map(row => ishRowHTML(row)).join('') || '<tr><td colspan="10" class="empty">No items match.</td></tr>'}
  </tbody></table></div>
  <div class="presetbar"><button class="mini" id="ishprev" ${ISH.page ? '' : 'disabled'}>&lsaquo; Previous</button>
    <span class="dimtx">Page ${ISH.page + 1} of ${pages} &middot; ${rows.length.toLocaleString()} items</span>
    <button class="mini" id="ishnext" ${ISH.page < pages - 1 ? '' : 'disabled'}>Next &rsaquo;</button></div>`;
}

// One save bar for all three sheets: what's not saved yet, Save / Send for approval, Discard.
function ishSaveBarHTML() {
  const owner = ISH.where === 'owner';
  const nI = Object.keys(ISH.pending).length,
    nP = Object.keys(ISH.pendP).length,
    nB = ISH.pendB !== undefined ? 1 : 0,
    nN = Object.keys(ISH.pendN).length;
  const parts = [nI ? `${nI} item${nI === 1 ? '' : 's'}` : '', nP ? `${nP} perk${nP === 1 ? '' : 's'}` : '', nN ? `${nN} new perk${nN === 1 ? '' : 's'}` : '', nB ? 'the world-drop roll' : ''].filter(Boolean);
  return (parts.length
    ? `<div class="edsavebar on"><span>Not ${owner ? 'saved' : 'sent'} yet: ${parts.join(', ')}</span>
      ${owner ? '' : '<input id="ishsum" class="pk" maxlength="300" placeholder="What you changed and why (the owner sees this)">'}
      <button class="mini go" id="ishsave" ${ISH.busy ? 'disabled' : ''}>${owner ? 'Save changes' : 'Send for approval'}</button><button class="mini" id="ishdrop">Discard</button></div>`
    : '') + (ISH.msg ? `<p class="dimtx">${esc(ISH.msg)}</p>` : '');
}

function ishRowHTML(row) {
  const id = ishGet(row, 'id'),
    e = ishEdit(id),
    perks = ishPerks(row),
    chk = String(ishGet(row, 'chk') || '');
  const chkKey = chk.split('+')[0];
  const bad = /diff|missing/.test(chk) || chk.includes('mixed');
  const tr = `<tr class="ishrow ${ISH.open === id ? 'on' : ''}" data-ishid="${esc(id)}" tabindex="0">
    <td>${ishPic(row, 28)}</td><td><b>${esc(ishName(row))}</b>${e ? ' <span class="ishmark" title="Changed">&#9998;</span>' : ''}${Object.prototype.hasOwnProperty.call(ISH.pending, id) ? ' <span class="ishmark pend">not saved</span>' : ''}</td>
    <td class="tiny"><code>${esc(id)}</code></td><td>${esc(ishGet(row, 'type'))}</td><td>${esc(ishGet(row, 'kind'))}</td>
    <td>${esc(ishGet(row, 'tier'))}</td><td>${esc(ishGet(row, 'gs'))}</td>
    <td>${ishPerkCount(row) || '<span class="dimtx">&ndash;</span>'}</td>
    <td class="tiny ${bad ? 'bad' : 'dimtx'}">${esc(ISH_CHECK[chkKey] || '')}${chk.includes('mixed') ? ' &middot; shared with another kind' : ''}</td>
    <td class="tiny dimtx">${esc(ISH.data.srcs[ishGet(row, 'src')] || '')}</td></tr>`;
  return tr + (ISH.open === id ? `<tr class="ishedit"><td colspan="10">${ishEditorHTML(row)}</td></tr>` : '');
}

// The editor under an opened row: name, note, perk chips with x, and an "Add a perk" dropdown.
function ishEditorHTML(row) {
  const id = ishGet(row, 'id'),
    e = ishEdit(id) || {},
    perks = ishPerks(row),
    base = ishBasePerks(row) || [];
  const pvp = new Set((ISH.pools && ISH.pools.pvp) || []);
  // award items: perks that come only from the world-drop roll are unconfirmed
  const own = ishGet(row, 'aw') && ishGet(row, 'ng') >= 0 ? new Set(ISH.pools.roll[ishGet(row, 'ng')] || []) : null;
  const unc = n => own && base.includes(n) && !own.has(n);
  const chip = n =>
    `<span class="ishchip ${base.includes(n) ? '' : 'add'} ${unc(n) ? 'unc' : ''}"${unc(n) ? ' title="From the award world-drop roll (unconfirmed)"' : ''}>${pvp.has(n) ? '<em class="gssrc pvp">PvP</em> ' : ''}${esc(n)}${unc(n) ? ' ?' : ''}<button class="ishx" data-ishdel="${esc(n)}" aria-label="Remove ${esc(n)}" title="Remove">&times;</button></span>`;
  const left = perks ? ishAllPerks().filter(n => !perks.includes(n)) : [];
  const fixed = ishGet(row, 'b') ? ishFixed(row) : null,
    fbase = ishGet(row, 'fx') || [];
  const fchip = n =>
    `<span class="ishchip ${fbase.includes(n) ? '' : 'add'}">&#128274; ${esc(n)}<button class="ishx" data-ishfdel="${esc(n)}" aria-label="Remove ${esc(n)}" title="Remove">&times;</button></span>`;
  const fixedHTML = fixed
    ? `<div class="sh">Fixed perks: always on this item (${fixed.length})</div>
    <div class="ishchips">${fixed.map(fchip).join('') || '<span class="dimtx">None</span>'}</div>
    <div class="frow"><select id="ishfadd" class="pk" aria-label="Add a fixed perk"><option value="">Add a fixed perk&hellip;</option>${ishAllPerks().filter(n => !fixed.includes(n)).map(n => `<option value="${esc(n)}">${pvp.has(n) ? 'PvP only · ' : ''}${esc(n)}</option>`).join('')}</select>
    <button class="mini" id="ishfaddgo">Add</button></div>`
    : '';
  const removed = base.filter(n => perks && !perks.includes(n));
  return `<div class="ished" data-ishfor="${esc(id)}">
    <div class="two"><label class="lof"><span>Name (game: ${esc(ishGet(row, 'n'))})</span><input id="ishn" class="pk" maxlength="80" value="${esc(e.n || ishGet(row, 'n'))}"></label>
    <label class="lof"><span>Note (why it changed)</span><input id="ishnote" class="pk" maxlength="300" value="${esc(e.note || '')}"></label></div>
    ${fixedHTML}
    ${
      perks && (perks.length || !fixed || !fixed.length)
        ? `<div class="sh">Perks it can roll (${perks.length})</div>
    <div class="ishchips" id="ishchips">${perks.map(chip).join('') || '<span class="dimtx">None</span>'}</div>
    <div class="frow"><select id="ishadd" class="pk" aria-label="Add a perk"><option value="">Add a perk&hellip;</option>${left.map(n => `<option value="${esc(n)}">${pvp.has(n) ? 'PvP only · ' : ''}${esc(n)}</option>`).join('')}</select>
    <button class="mini" id="ishaddgo">Add</button></div>
    ${removed.length ? `<p class="dimtx tiny">Removed from the game's list: ${removed.map(esc).join(', ')}</p>` : ''}
    <p class="dimtx tiny">Green perks were added here; the rest come from the game data.${own ? ' Perks marked <b>?</b> come from the award world-drop roll (the faction award tables give this item an extra world-drop roll; not confirmed in game).' : ''}</p>`
        : `<p class="dimtx tiny">${ishGet(row, 'b') ? (fixed && fixed.length ? "No random perks: this item always comes with the fixed perks above." : 'This item has no perk list.') : "Not in the loadout builder, so there's no perk list to edit (name and note only)."}</p>`
    }
    <div class="lbtns"><button class="mini go" id="ishkeep">Keep these changes</button><button class="mini" id="ishreset">Back to the game data</button><button class="mini" id="ishclose">Close</button></div>
  </div>`;
}

function itemSheetEvents() {
  const main = document.getElementById('main');
  if (!main) return;
  const on = (id, f) => {
    const el = document.getElementById(id);
    if (el) el.onclick = f;
  };
  on('ishretry', () => {
    ISH.err = '';
    ishLoad();
  });
  if (!ISH.data) return;
  main.querySelectorAll('[data-ishtab]').forEach(b => {
    b.onclick = () => {
      ISH.tab = b.dataset.ishtab;
      ishRedraw();
    };
  });
  on('ishdrop', () => {
    ISH.pending = {};
    ISH.pendP = {};
    ISH.pendN = {};
    ishSyncNew();
    ISH.pendB = undefined;
    ISH.msg = 'Changes discarded.';
    ishRedraw();
  });
  on('ishsave', ishSave);
  if (ISH.tab === 'perks') return ishPerksEvents(main, on);
  if (ISH.tab === 'global') return ishGlobalEvents(main, on);
  const q = document.getElementById('ishq');
  if (q) {
    let t;
    q.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        ISH.q = q.value;
        ISH.page = 0;
        ishRedraw();
        const again = document.getElementById('ishq');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      }, 250);
    };
  }
  [['ishtype', 'type'], ['ishb', 'b'], ['ishchk', 'chk']].forEach(([id, k]) => {
    const el = document.getElementById(id);
    if (el)
      el.onchange = () => {
        ISH[k] = el.value;
        ISH.page = 0;
        ishRedraw();
      };
  });
  const ed = document.getElementById('ished');
  if (ed)
    ed.onchange = () => {
      ISH.edited = ed.checked;
      ISH.page = 0;
      ishRedraw();
    };
  on('ishprev', () => {
    ISH.page--;
    ishRedraw();
  });
  on('ishnext', () => {
    ISH.page++;
    ishRedraw();
  });
  main.querySelectorAll('[data-ishid]').forEach(tr => {
    const open = () => {
      ISH.open = ISH.open === tr.dataset.ishid ? '' : tr.dataset.ishid;
      ishRedraw();
    };
    tr.onclick = open;
    tr.onkeydown = ev => {
      if (ev.key === 'Enter') open();
    };
  });
  // the opened row's editor: perks are changed in a working copy (ISH.work) until "Keep these changes"
  const box = main.querySelector('[data-ishfor]');
  if (box) {
    const id = box.dataset.ishfor,
      row = ISH.data.rows.find(r => ishGet(r, 'id') === id);
    if (!ISH.work || ISH.work.id !== id) ISH.work = { id, perks: ishPerks(row), fixed: ishGet(row, 'b') ? ishFixed(row) : null };
    const keepTyped = () => {
      ISH.work.n = document.getElementById('ishn').value;
      ISH.work.note = document.getElementById('ishnote').value;
    };
    const show = () => {
      keepTyped();
      ISH.work.edit = ishMakeEdit(row, ISH.work.n, ISH.work.perks, ISH.work.note, ISH.work.fixed);
      ishRedraw();
    };
    if (ISH.work.n !== undefined) {
      document.getElementById('ishn').value = ISH.work.n;
      document.getElementById('ishnote').value = ISH.work.note;
    }
    box.querySelectorAll('[data-ishdel]').forEach(b => {
      b.onclick = ev => {
        ev.stopPropagation();
        ISH.work.perks = ISH.work.perks.filter(n => n !== b.dataset.ishdel);
        show();
      };
    });
    box.querySelectorAll('[data-ishfdel]').forEach(b => {
      b.onclick = ev => {
        ev.stopPropagation();
        ISH.work.fixed = ISH.work.fixed.filter(n => n !== b.dataset.ishfdel);
        show();
      };
    });
    on('ishfaddgo', () => {
      const v = document.getElementById('ishfadd').value;
      if (!v || !ishAllPerks().includes(v)) return;
      if (ISH.work.fixed.length >= 12) return toast('12 fixed perks is the most one item can have here.');
      ISH.work.fixed = [...ISH.work.fixed, v];
      show();
    });
    on('ishaddgo', () => {
      const v = document.getElementById('ishadd').value;
      if (!v || !ishAllPerks().includes(v)) return;
      if (ISH.work.perks.length >= 80) return toast('That is a lot of perks: 80 is the most one item can list.');
      ISH.work.perks = [...ISH.work.perks, v].sort((a, b) => a.localeCompare(b));
      show();
    });
    on('ishkeep', () => {
      keepTyped();
      const edit = ishMakeEdit(row, ISH.work.n, ISH.work.perks, ISH.work.note, ISH.work.fixed);
      ISH.work = null;
      const saved = ((ISH.edits || {}).items || {})[id] || null;
      if (JSON.stringify(edit) === JSON.stringify(saved)) delete ISH.pending[id];
      else ISH.pending[id] = edit; // null = back to the game data
      ISH.work = null;
      ISH.open = '';
      ishRedraw();
    });
    on('ishreset', () => {
      const saved = ((ISH.edits || {}).items || {})[id];
      if (saved) ISH.pending[id] = null;
      else delete ISH.pending[id];
      ISH.work = null;
      ISH.open = '';
      ishRedraw();
    });
    on('ishclose', () => {
      ISH.work = null;
      ISH.open = '';
      ishRedraw();
    });
  }
  on('ishcsv', () => ishCSV(ishRows(), 'azoth-vault-items-shown.csv'));
  on('ishcsvall', () => ishCSV(ISH.data.rows, 'azoth-vault-items-all.csv'));
  const up = document.getElementById('ishup');
  if (up)
    up.onchange = async () => {
      const f = up.files && up.files[0];
      if (!f) return;
      if (f.size > 30e6) return toast('That file is too big (over 30 MB).');
      ishReadCSV(await f.text());
      ishRedraw();
    };
}

// Save (owner) or send for approval (editor).
async function ishSave() {
  const changes = ISH.pending,
    perks = ISH.pendP,
    news = ISH.pendN,
    bucket = ISH.pendB;
  if (!Object.keys(changes).length && !Object.keys(perks).length && !Object.keys(news).length && bucket === undefined) return;
  const sum = (document.getElementById('ishsum') || {}).value || ''; // read before the page redraws
  ISH.busy = true;
  ishRedraw();
  try {
    const stamp = { at: new Date().toISOString(), by: (typeof dUser === 'function' && dUser() && dUser().name) || 'owner' };
    if (ISH.where === 'owner') {
      const docs = await ishLoadDocs(); // start from the newest saved copies
      const ops = [];
      if (Object.keys(changes).length) {
        const fresh = docs[ISH_DOC] && docs[ISH_DOC].items ? docs[ISH_DOC] : { v: 1, items: {} };
        for (const [id, e] of Object.entries(changes)) {
          if (e) fresh.items[id] = { ...e, ...stamp };
          else delete fresh.items[id];
        }
        ops.push({ path: ISH_DOC, data: fresh });
        ISH.edits = fresh;
      }
      if (Object.keys(perks).length) {
        const fresh = docs[ISH_PDOC] && docs[ISH_PDOC].perks ? docs[ISH_PDOC] : { v: 1, perks: {} };
        for (const [n, e] of Object.entries(perks)) {
          if (e) fresh.perks[n] = { ...e, ...stamp };
          else delete fresh.perks[n];
        }
        ops.push({ path: ISH_PDOC, data: fresh });
        ISH.pedits = fresh;
      }
      if (Object.keys(news).length) {
        const fresh = docs[ISH_NDOC] && docs[ISH_NDOC].perks ? docs[ISH_NDOC] : { v: 1, perks: {} };
        for (const [n, np] of Object.entries(news)) {
          if (np) fresh.perks[n] = { ...np, ...stamp };
          else delete fresh.perks[n];
        }
        ops.push({ path: ISH_NDOC, data: fresh });
        ISH.nedits = fresh;
      }
      if (bucket !== undefined) {
        const fresh = { v: 1, global: { add: (bucket.global || {}).add || [], del: (bucket.global || {}).del || [] }, ...stamp };
        ops.push({ path: ISH_BDOC, data: fresh });
        ISH.bedits = fresh;
      }
      await ownerApi('setdocs', { ops });
      await perkEditsApply(ISH.pedits, ISH.nedits);
      await itemEditsApply(ISH.edits, ISH.bedits, ISH.nedits);
      ISH.msg = 'Saved. The site shows the changes after it rebuilds (a minute or two).';
    } else {
      await edApi({
        op: 'datasubmit',
        changes: Object.keys(changes).length ? changes : undefined,
        perks: Object.keys(perks).length ? perks : undefined,
        buckets: bucket !== undefined ? { global: bucket.global } : undefined,
        newperks: Object.keys(news).length ? news : undefined,
        summary: sum
      });
      ISH.msg = "Sent for approval. You'll see it under Your updates.";
      if (typeof EDV === 'object') EDV.mine = null;
    }
    ISH.pending = {};
    ISH.pendP = {};
    ISH.pendN = {};
    ISH.pendB = undefined;
    ishSyncNew();
  } catch (e) {
    ISH.msg = "Not saved: " + (e.message || e);
  }
  ISH.busy = false;
  ishRedraw();
}

/* ---- CSV ---- */
const ISH_CSV_HEAD = ['Item ID', 'Name', 'Item type', 'Slot or kind', 'Tier', 'Gear score', 'From', 'In loadout builder', 'Fixed perks', 'Allowed perks', 'Picture check', 'Changed', 'Note'];
function ishCSV(rows, file) {
  const cell = v => {
    const s = String(v == null ? '' : v);
    return /[",\n\r;]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [ISH_CSV_HEAD.join(',')];
  for (const row of rows) {
    const id = ishGet(row, 'id'),
      e = ishEdit(id),
      perks = ishPerks(row);
    lines.push(
      [id, ishName(row), ishGet(row, 'type'), ishGet(row, 'kind'), ishGet(row, 'tier'), ishGet(row, 'gs'), ISH.data.srcs[ishGet(row, 'src')] || '',
        ishGet(row, 'b') ? 'yes' : 'no', ishGet(row, 'b') ? ishFixed(row).join('; ') : '', perks ? perks.join('; ') : '', ISH_CHECK[String(ishGet(row, 'chk') || '').split('+')[0]] || '', e ? 'yes' : '', (e && e.note) || '']
        .map(cell)
        .join(',')
    );
  }
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}
// Parse CSV text (quotes, commas and line breaks inside quotes).
function ishParseCSV(text) {
  const rows = [];
  let row = [],
    cell = '',
    q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(r => r.some(c => c.trim()));
}
// Read an uploaded CSV: Name and Allowed perks become changes (not saved until you press Save / Send).
function ishReadCSV(text) {
  const rows = ishParseCSV(text);
  const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
  const col = name => head.indexOf(name.toLowerCase());
  const ci = col('Item ID'),
    cn = col('Name'),
    cp = col('Allowed perks'),
    cf = col('Fixed perks'),
    cnote = col('Note');
  if (ci < 0) {
    ISH.csvNote = "<b>Nothing read:</b> the file needs an <code>Item ID</code> column (download a CSV here to get the right columns).";
    return;
  }
  const byId = new Map(ISH.data.rows.map(r => [ishGet(r, 'id').toLowerCase(), r]));
  const all = new Set(ishAllPerks());
  let changed = 0,
    same = 0;
  const unknown = [],
    badPerks = new Set(),
    names = [];
  for (const r of rows.slice(0, 60000)) {
    const id = String(r[ci] || '').trim();
    const row = byId.get(id.toLowerCase());
    if (!row) {
      if (id) unknown.push(id);
      continue;
    }
    const realId = ishGet(row, 'id');
    const name = cn >= 0 ? String(r[cn] || '').replace(/^'/, '').trim() : ishName(row);
    let perks = ishPerks(row);
    if (cp >= 0 && perks) {
      const want = String(r[cp] || '')
        .split(';')
        .map(s => s.trim())
        .filter(Boolean);
      const ok = want.filter(n => all.has(n));
      want.filter(n => !all.has(n)).forEach(n => badPerks.add(n));
      // an empty cell leaves the perks as they are (so a CSV with the column cleared can't wipe every perk)
      if (ok.length) perks = [...new Set(ok)].sort((a, b) => a.localeCompare(b));
    }
    let fixedList = ishGet(row, 'b') ? ishFixed(row) : null;
    if (cf >= 0 && fixedList) {
      const want = String(r[cf] || '')
        .split(';')
        .map(s => s.trim())
        .filter(Boolean);
      want.filter(n => !all.has(n)).forEach(n => badPerks.add(n));
      const ok = want.filter(n => all.has(n));
      if (ok.length) fixedList = [...new Set(ok)]; // an empty cell changes nothing
    }
    const note = cnote >= 0 ? String(r[cnote] || '').trim() : (ishEdit(realId) || {}).note || '';
    const edit = ishMakeEdit(row, name, perks, note, fixedList);
    const cur = ishEdit(realId);
    if (JSON.stringify(edit) === JSON.stringify(cur)) {
      same++;
      continue;
    }
    ISH.pending[realId] = edit;
    changed++;
    if (names.length < 8) names.push(ishName(row));
  }
  ISH.csvNote =
    `<b>CSV read:</b> ${changed} change${changed === 1 ? '' : 's'} added below (not saved yet${changed ? ': ' + names.map(esc).join(', ') + (changed > names.length ? '&hellip;' : '') : ''}), ${same} rows unchanged.` +
    (unknown.length ? `<br>${unknown.length} Item IDs aren't in the game data and were skipped: ${unknown.slice(0, 6).map(esc).join(', ')}${unknown.length > 6 ? '&hellip;' : ''}` : '') +
    (badPerks.size ? `<br><span class="bad">${badPerks.size} perk names weren't recognised and were left out:</span> ${[...badPerks].slice(0, 8).map(esc).join(', ')}${badPerks.size > 8 ? '&hellip;' : ''} (check the spelling against the dropdown).` : '');
  ISH.edited = changed > 0;
  ISH.page = 0;
}

/* ---- apply saved changes on the site (builder perk lists and item names) ---- */
// Called after items.json and perk_pools.json load (app2.js), and again after the owner saves.
// custom.json's docs, read once per page load (no-cache: the newest copy)
let ISH_SITEDOCS = null;
function ishSiteDocs() {
  if (!ISH_SITEDOCS)
    ISH_SITEDOCS = fetch('custom.json', { cache: 'no-cache' })
      .then(r => r.json())
      .then(j => j.docs || {})
      .catch(() => ({}));
  return ISH_SITEDOCS;
}
async function itemEditsApply(doc, bdoc, ndoc) {
  if (!ITEMDB || !POOLS) return;
  if (!doc || bdoc === undefined || ndoc === undefined) {
    const docs = await ishSiteDocs();
    if (!doc) doc = docs[ISH_DOC] || null;
    if (bdoc === undefined) bdoc = docs[ISH_BDOC] || null;
    if (ndoc === undefined) ndoc = docs[ISH_NDOC] || null;
  }
  if (POOLS.fit) newPerksSync(POOLS, (ndoc && ndoc.perks) || {});
  const edits = (doc && doc.items) || {};
  const wd = worldDropChanged(bdoc, POOLS) && POOLS.global,
    wdMemo = {},
    allMemo = {},
    sockMemo = {};
  if (POOLS.sock0 === undefined) POOLS.sock0 = POOLS.sock.length; // the game's charm / gem lists end here
  for (const e of ITEMDB.items) {
    // remember the game data the first time, so edits can be taken back
    if (e.n0 === undefined) {
      e.n0 = e.n;
      e.pl0 = e.pl;
    }
    const ed = edits[e.i];
    if (e.fx0 === undefined) {
      e.fx0 = e.fx ? e.fx.slice() : null;
      e.p0 = e.p ? e.p.slice() : null;
    }
    e.n = (ed && ed.n) || e.n0;
    e.pl = e.pl0;
    // fixed perks: the item card (p) and the builder's fixed lines (fx)
    if (e.fx0) e.fx = e.fx0.slice();
    else delete e.fx;
    if (e.p0) e.p = e.p0.slice();
    if (ed && (ed.fadd || ed.fdel)) {
      const del = new Set(ed.fdel || []);
      const base = e.fx0 || (e.p0 || []).filter(n => !/^Empty |^\[/.test(n));
      e.fx = [...base.filter(n => !del.has(n)), ...(ed.fadd || []).filter(n => !base.includes(n))];
      e.p = [...(e.p0 || []).filter(n => !del.has(n)), ...(ed.fadd || []).filter(n => !(e.p0 || []).includes(n))];
    }
    // the world-drop roll as changed (items that roll from it)
    let baseIdx = e.pl0;
    if (wd && e.gb && e.ng != null) {
      const k = e.ng + '|' + e.ic;
      if (wdMemo[k] === undefined) {
        POOLS.roll.push(worldDropPerks(POOLS, e.ng, e.ic, bdoc));
        wdMemo[k] = POOLS.roll.length - 1;
      }
      baseIdx = e.pl = wdMemo[k];
    }
    // new rolled perks on every builder item they fit (items that roll random perks)
    if ((POOLS.newAll || []).length && e.ic != null && baseIdx != null && (POOLS.roll[baseIdx] || []).length) {
      const k = baseIdx + '|' + e.ic;
      if (allMemo[k] === undefined) {
        const add = POOLS.newAll.filter(n => !POOLS.roll[baseIdx].includes(n) && ishFits(POOLS.fit[n], POOLS.ics[e.ic]));
        if (add.length) {
          POOLS.roll.push([...POOLS.roll[baseIdx], ...add].sort((a, b) => a.localeCompare(b)));
          allMemo[k] = POOLS.roll.length - 1;
        } else allMemo[k] = baseIdx;
      }
      baseIdx = e.pl = allMemo[k];
    }
    // new gems and charms: added to the charm / gem lists of the items they fit
    if (e.pc0 === undefined) e.pc0 = e.pc;
    e.pc = e.pc0;
    if ((POOLS.newSock || []).length && e.pc0 != null && e.ic != null && POOLS.sock[e.pc0]) {
      const k = e.pc0 + '|' + e.ic;
      if (sockMemo[k] === undefined) {
        const base = POOLS.sock[e.pc0],
          copy = { ...base };
        let changed = false;
        for (const [n, key, alts] of POOLS.newSock)
          if (ishFits(alts, POOLS.ics[e.ic]) && !(copy[key] || []).includes(n)) {
            copy[key] = [...(copy[key] || []), n];
            changed = true;
          }
        if (changed) {
          POOLS.sock.push(copy);
          sockMemo[k] = POOLS.sock.length - 1;
        } else sockMemo[k] = e.pc0;
      }
      e.pc = sockMemo[k];
    }
    if (ed && (ed.add || ed.del) && baseIdx != null && POOLS.roll[baseIdx]) {
      const base = POOLS.roll[baseIdx],
        del = new Set(ed.del || []);
      const list = [...base.filter(n => !del.has(n)), ...(ed.add || []).filter(n => !base.includes(n))].sort((a, b) => a.localeCompare(b));
      POOLS.roll.push(list);
      e.pl = POOLS.roll.length - 1;
    }
  }
}

// Perk changes from Admin > Game data > Perks (description d, values f) on the site's perk list (PERKS: tooltips,
// the builder and the damage calculator's numbers). Called after gear_perks.json loads, and after the owner saves.
async function perkEditsApply(doc, ndoc) {
  if (typeof PERKS === 'undefined' || !Array.isArray(PERKS)) return;
  if (!doc) doc = (await ishSiteDocs())[ISH_PDOC] || null;
  if (ndoc === undefined) ndoc = (await ishSiteDocs())[ISH_NDOC] || null;
  // perks made on the site: take the old copies out, put the current ones in
  PERKS = PERKS.filter(p => !p.custom);
  for (const [n, np] of Object.entries((ndoc && ndoc.perks) || {})) if (np && !PERKS.some(p => p.n === n)) PERKS.push(newPerkEntry(n, np));
  const edits = (doc && doc.perks) || {};
  // advanced number changes need the perk detail data (loaded only when some perk has them)
  const det = Object.values(edits).some(e => e && e.adv) ? await ishPerkDetails().catch(() => null) : null;
  for (const p of PERKS) {
    if (p.custom) continue;
    if (p.d0 === undefined) {
      p.d0 = p.d;
      p.f0 = p.f ? { ...p.f } : p.f;
    }
    const e = edits[p.n];
    const auto = e && e.adv && det ? perkAutoText(det, p.n, e.adv) : null;
    p.d = e && e.d !== undefined ? e.d : auto || p.d0;
    p.f = e && e.f !== undefined ? { ...e.f } : p.f0 ? { ...p.f0 } : p.f0;
  }
}

/* ---- Advanced: every number behind a perk (sheets/perks.json, made by build-perk-details.py) ---- */
let ISH_PDET = null;
// Perk detail data by name: [{ id, n, src, parts: [[kind, rowId, table, fields]] }] (one entry per perk ID)
function ishPerkDetails() {
  if (!ISH_PDET)
    ISH_PDET = fetch('sheets/perks.json', { cache: 'no-cache' })
      .then(r => r.json())
      .then(d => {
        const by = {};
        for (const p of d.perks) (by[p.n] = by[p.n] || []).push(p);
        // the main ID first (not a deprecated copy)
        for (const k in by) by[k].sort((a, b) => (/Deprecated/.test(a.src) ? 1 : 0) - (/Deprecated/.test(b.src) ? 1 : 0));
        return { made: d.made, by };
      });
  return ISH_PDET;
}
const ISH_NUM = /^-?\d+(?:\.\d+)?$/;
// Work out a {[ ... ]} expression: numbers, + - * / ( ) and {perkMultiplier} (taken as 1: full strength). null if it can't.
function perkCalc(expr, vars) {
  // a new perk's formula can use its own numbers by name, e.g. {[crit]} or {[dmg * 100]}
  const src = String(expr)
    .replace(/\{perkmultiplier\}/gi, '1')
    .replace(/[A-Za-z_]\w*/g, m => (vars && typeof vars[m] === 'number' ? '(' + vars[m] + ')' : m));
  if (!/^[\d\s.+\-*/()]+$/.test(src)) return null;
  const t = src.match(/\d+(?:\.\d+)?|[+\-*/()]/g) || [];
  let i = 0;
  const num = () => {
    const x = t[i++];
    if (x === '(') {
      const v = add();
      i++;
      return v;
    }
    if (x === '-') return -num();
    if (x === '+') return num();
    return parseFloat(x);
  };
  const mul = () => {
    let v = num();
    while (t[i] === '*' || t[i] === '/') v = t[i++] === '*' ? v * num() : v / num();
    return v;
  };
  const add = () => {
    let v = mul();
    while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul();
    return v;
  };
  try {
    const v = add();
    return i === t.length && isFinite(v) ? v : null;
  } catch (e) {
    return null;
  }
}
const perkFmt = v => String(Math.round(v * 100) / 100);
// The description a perk would show with changed numbers: the formula (or your edited formula), with each changed
// field's old number swapped for the new one inside {[ ]}, then worked out. null when there's no formula.
function perkAutoText(det, name, adv) {
  const entry = ((det && det.by[name]) || [])[0];
  if (!entry) return null;
  const perkRow = entry.parts[0];
  let formula = (adv || {})['perk|' + perkRow[1] + '|Description'] || perkRow[3].Description || '';
  if (!formula) return null;
  const swaps = [];
  for (const [k, v] of Object.entries(adv || {})) {
    const [kind, row, field] = k.split('|');
    const part = entry.parts.find(x => x[0] === kind && x[1] === row);
    const old = part && part[3][field];
    if (old !== undefined && ISH_NUM.test(old) && ISH_NUM.test(String(v)) && +old !== +v) swaps.push([+old, String(v)]);
  }
  return formula.replace(/\{\[(.*?)\]\}/g, (all, expr) => {
    let e = expr;
    for (const [old, now] of swaps) e = e.replace(/-?\d+(?:\.\d+)?/g, m => (Math.abs(+m - old) < 1e-9 ? now : m));
    const v = perkCalc(e);
    return v === null ? all : perkFmt(v);
  });
}
const ISH_PART = { perk: 'Perk row', ability: 'Ability (what triggers it and what it does)', effect: 'Status effect', affix: 'Affix (flat stats)' };
const ISH_READONLY = new Set(['PerkID', 'DisplayName', 'IconPath']);
// The Advanced panel: every field of every row behind the perk, game value next to yours.
function ishAdvHTML(p) {
  if (!ISH.pdet) {
    ishPerkDetails().then(d => {
      ISH.pdet = d;
      ishRedraw();
    });
    return '<p class="dimtx">Loading the perk details&hellip;</p>';
  }
  const entries = ISH.pdet.by[p.n] || [];
  if (!entries.length) return '<p class="dimtx">No game rows found for this perk.</p>';
  const adv = (ISH.pwork && ISH.pwork.n === p.n && ISH.pwork.adv) || (ishPerkEdit(p.n) || {}).adv || {};
  return `<p class="dimtx tiny">Every number the game uses for this perk. Change a number and the description below works itself out (with the perk at full strength). Fields are the game's own names. Only the site changes: the game itself isn't touched.</p>
    <div class="ishprev"><b>Description with these numbers:</b> <span id="ishadvprev">${esc(perkAutoText(ISH.pdet, p.n, adv) || '(no formula)')}</span></div>
    ${entries
      .map(
        (en, ei) => `${entries.length > 1 ? `<div class="sh">Perk ID ${esc(en.id)} <span class="dimtx tiny">(${esc(en.src)})${ei ? ' &middot; the description uses the first ID' : ''}</span></div>` : ''}
    ${en.parts
      .map(
        ([kind, row, table, fields]) => `<details class="ishpart" ${kind === 'perk' || kind === 'ability' ? 'open' : ''}><summary><b>${esc(ISH_PART[kind] || kind)}</b> <code>${esc(row)}</code> <span class="dimtx tiny">${esc(table)}</span></summary>
      <table class="ishadv"><thead><tr><th>Field</th><th>Game value</th><th>Your value</th></tr></thead><tbody>
      ${Object.entries(fields)
        .map(([f, v]) => {
          const k = kind + '|' + row + '|' + f,
            mine = adv[k];
          return `<tr class="${mine !== undefined ? 'chg' : ''}"><td><code>${esc(f)}</code></td><td class="tiny">${esc(v)}</td><td>${ISH_READONLY.has(f) ? '<span class="dimtx tiny">fixed</span>' : f === 'Description' ? `<textarea class="pk ishadvin" rows="3" data-advk="${esc(k)}" data-advg="${esc(v)}" maxlength="600" aria-label="Description formula">${esc(mine !== undefined ? mine : v)}</textarea>` : `<input class="pk ishadvin" data-advk="${esc(k)}" data-advg="${esc(v)}" maxlength="300" value="${esc(mine !== undefined ? mine : v)}" aria-label="${esc(f)}">`}</td></tr>`;
        })
        .join('')}</tbody></table></details>`
      )
      .join('')}`
      )
      .join('')}`;
}
// What's typed in the Advanced panel that differs from the game.
function ishAdvRead() {
  const out = {};
  document.querySelectorAll('.ishadvin').forEach(i => {
    const v = i.value.replace(/[<>]/g, '').trim();
    if (v !== i.dataset.advg) out[i.dataset.advk] = v;
  });
  return out;
}

/* ---- Perks sheet: what each perk does and its numbers ---- */
const ISH_PPAGE = 50;
const ishPerkEdit = n => (Object.prototype.hasOwnProperty.call(ISH.pendP, n) ? ISH.pendP[n] : ((ISH.pedits || {}).perks || {})[n] || null);
const ishPerkD = p => {
  if (p.custom) return p.d;
  const e = ishPerkEdit(p.n);
  if (e && e.d !== undefined) return e.d;
  const auto = e && e.adv && ISH.pdet ? perkAutoText(ISH.pdet, p.n, e.adv) : null;
  return auto || p.d;
};
const ishPerkF = p => {
  const e = ishPerkEdit(p.n);
  return e && e.f !== undefined ? e.f : p.f || {};
};
const ishFText = f => Object.entries(f || {}).map(([k, v]) => `${k} = ${v}`).join('; ');
// "crit = 1.5; dmg = 10" -> { crit: 1.5, dmg: 10 }; null if something can't be read
function ishParseF(text) {
  const out = {};
  for (const part of String(text || '').split(';').map(s => s.trim()).filter(Boolean)) {
    const m = part.match(/^([A-Za-z0-9_]{1,30})\s*=\s*(-?\d+(?:\.\d+)?)$/);
    if (!m) return null;
    out[m[1]] = +m[2];
  }
  return Object.keys(out).length > 20 ? null : out;
}
const ishInWorld = n => worldDropList(ISH.pools, ishBucketDoc()).includes(n);
// The game's perks plus the perks made on the site (marked custom)
function ishPerkList() {
  const news = ishNewPerks();
  return [...Object.entries(news).map(([n, np]) => newPerkEntry(n, np)), ...(ISH.perks || []).filter(p => !news[p.n])];
}
function ishPerkRows() {
  const q = ISH.pq.trim().toLowerCase();
  return ishPerkList().filter(p => {
    if (ISH.ptype === 'new') return p.custom && (!q || p.n.toLowerCase().includes(q));
    if (ISH.ptype && p.t !== ISH.ptype) return false;
    if (ISH.pglob === 'in' && !ishInWorld(p.n)) return false;
    if (ISH.pglob === 'out' && ishInWorld(p.n)) return false;
    if (ISH.pedited && !ishPerkEdit(p.n)) return false;
    if (q && !(p.n.toLowerCase().includes(q) || String(ishPerkD(p)).toLowerCase().includes(q))) return false;
    return true;
  });
}
function ishPerksHTML() {
  const rows = ishPerkRows(),
    pages = Math.max(1, Math.ceil(rows.length / ISH_PPAGE));
  ISH.ppage = Math.min(ISH.ppage, pages - 1);
  const shown = rows.slice(ISH.ppage * ISH_PPAGE, (ISH.ppage + 1) * ISH_PPAGE);
  const types = [...new Set((ISH.perks || []).map(p => p.t))].sort();
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`;
  const nSaved = Object.keys((ISH.pedits || {}).perks || {}).length;
  return `<p class="dimtx">Every perk, gem and charm the site knows (${(ISH.perks || []).length}). Change what a perk says or its numbers (the values the damage calculator uses), and whether it's in the world-drop roll. Kept apart from the game data, so rebuilds keep your changes.</p>
  <div class="presetbar ishbar">
    <input id="ishpq" class="isearch" placeholder="Find a perk (name or what it does)" value="${esc(ISH.pq)}" autocomplete="off">
    <select id="ishptype" class="pk" aria-label="Perk type">${opt('', 'All types', ISH.ptype)}${opt('new', 'Made on the site', ISH.ptype)}${types.map(t => opt(t, t, ISH.ptype)).join('')}</select>
    <select id="ishpglob" class="pk" aria-label="World-drop roll">${opt('', 'Any', ISH.pglob)}${opt('in', 'In the world-drop roll', ISH.pglob)}${opt('out', 'Not in it', ISH.pglob)}</select>
    <label class="amon"><input type="checkbox" id="ishped" ${ISH.pedited ? 'checked' : ''}> Changed only (${nSaved} saved)</label>
  </div>
  <div class="presetbar">
    <button class="mini go" id="ishpnew">&#65291; New perk</button>
    <button class="mini" id="ishpcsv">&#8681; Download CSV (${rows.length} shown)</button>
    <label class="mini ishup">&#8679; Upload CSV<input type="file" id="ishpup" accept=".csv,text/csv" hidden></label>
    <span class="dimtx tiny">Read back: Description, Values (name = number; ...), In world-drop roll (yes / no) and Advanced changes (table|row|field = value ;; ...). Matched by Perk.</span>
  </div>
  ${ISH.csvNote ? `<div class="slot lcard ishnote">${ISH.csvNote}</div>` : ''}
  ${ISH.popen === '\u0000new' ? `<div class="slot lcard">${ishNewFormHTML('')}</div>` : ''}
  <div class="tw ishtw"><table class="ishtab"><thead><tr><th>Perk</th><th>Type</th><th>Where</th><th>What it does</th><th>Values</th><th>World-drop</th></tr></thead><tbody>
  ${shown.map(p => ishPerkRowHTML(p)).join('') || '<tr><td colspan="6" class="empty">No perks match.</td></tr>'}
  </tbody></table></div>
  <div class="presetbar"><button class="mini" id="ishpprev" ${ISH.ppage ? '' : 'disabled'}>&lsaquo; Previous</button>
    <span class="dimtx">Page ${ISH.ppage + 1} of ${pages} &middot; ${rows.length} perks</span>
    <button class="mini" id="ishpnext" ${ISH.ppage < pages - 1 ? '' : 'disabled'}>Next &rsaquo;</button></div>`;
}
function ishPerkRowHTML(p) {
  const e = ishPerkEdit(p.n),
    where = [...(p.s || []), ...(p.w || [])].join(', ');
  const tr = `<tr class="ishrow ${ISH.popen === p.n ? 'on' : ''}" data-ishpn="${esc(p.n)}" tabindex="0">
    <td><b>${esc(p.n)}</b>${p.custom ? ' <span class="ishmark new">new</span>' : ''}${e ? ' <span class="ishmark" title="Changed">&#9998;</span>' : ''}${Object.prototype.hasOwnProperty.call(ISH.pendP, p.n) ? ' <span class="ishmark pend">not saved</span>' : ''}</td>
    <td class="tiny">${esc(p.t)}</td><td class="tiny">${esc(where)}</td><td class="tiny">${esc(ishPerkD(p))}</td><td class="tiny">${ishFText(ishPerkF(p)) ? `<code>${esc(ishFText(ishPerkF(p)))}</code>` : ''}</td>
    <td>${ishInWorld(p.n) ? '&#10004;' : ''}</td></tr>`;
  return tr + (ISH.popen === p.n ? `<tr class="ishedit"><td colspan="6">${p.custom ? ishNewFormHTML(p.n) : ishPerkEditorHTML(p)}</td></tr>` : '');
}
function ishPerkEditorHTML(p) {
  const w = ISH.pwork && ISH.pwork.n === p.n ? ISH.pwork : null;
  const canWorld = p.t === 'Generated' && ISH.pools.fit && ISH.pools.fit[p.n];
  return `<div class="ished" data-ishpfor="${esc(p.n)}">
    <label class="lof"><span>What it does (game: ${esc(p.d)})</span><textarea id="ishpd" class="pk" rows="3" maxlength="600">${esc(w ? w.d : ishPerkD(p))}</textarea></label>
    <label class="lof"><span>Values the calculator uses (name = number; separated by ;) &middot; game: <code>${esc(ishFText(p.f) || 'none')}</code></span><input id="ishpf" class="pk" maxlength="400" value="${esc(w ? w.f : ishFText(ishPerkF(p)))}"></label>
    ${canWorld ? `<label class="amon"><input type="checkbox" id="ishpw" ${(w ? w.world : ishInWorld(p.n)) ? 'checked' : ''}> In the world-drop roll (world drops and award items can roll it, where it fits the item)</label>` : ''}
    <details class="ishadvbox" id="ishadvbox" ${ISH.advOpen ? 'open' : ''}><summary><b>Advanced:</b> every number behind this perk (chances, cooldowns, triggers, durations, stacks, stats)</summary>${ISH.advOpen ? ishAdvHTML(p) : ''}</details>
    <div class="lbtns"><button class="mini go" id="ishpkeep">Keep these changes</button><button class="mini" id="ishpreset">Back to the game data</button><button class="mini" id="ishpclose">Close</button></div>
  </div>`;
}
// A perk change from wanted text and values; null when both equal the game data.
function ishMakePerkEdit(p, d, f, adv, autoD) {
  const e = {};
  d = String(d || '').replace(/[<>]/g, '').trim().slice(0, 600);
  // the description box: only a real change counts (not the game text, not the text worked out from the numbers)
  if (d && d !== p.d && d !== autoD) e.d = d;
  if (f && JSON.stringify(f) !== JSON.stringify(p.f || {})) e.f = f;
  if (adv && Object.keys(adv).length) e.adv = adv;
  return Object.keys(e).length ? e : null;
}
// Put a perk into / take it out of the world-drop roll (as a not-yet-saved change)
function ishSetWorld(n, on) {
  const cur = ishBucketDoc() || { global: { add: [], del: [] } };
  const base = ISH.pools.global || [];
  let add = [...((cur.global || {}).add || [])],
    del = [...((cur.global || {}).del || [])];
  add = add.filter(x => x !== n);
  del = del.filter(x => x !== n);
  if (on && !base.includes(n)) add.push(n);
  if (!on && base.includes(n)) del.push(n);
  const next = { v: 1, global: { add: add.sort(), del: del.sort() } };
  const saved = (ISH.bedits || {}).global || {};
  ISH.pendB = JSON.stringify(next.global) === JSON.stringify({ add: [...(saved.add || [])].sort(), del: [...(saved.del || [])].sort() }) ? undefined : next;
}
function ishPerksEvents(main, on) {
  const q = document.getElementById('ishpq');
  if (q) {
    let t;
    q.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        ISH.pq = q.value;
        ISH.ppage = 0;
        ishRedraw();
        const again = document.getElementById('ishpq');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      }, 250);
    };
  }
  [['ishptype', 'ptype'], ['ishpglob', 'pglob']].forEach(([id, k]) => {
    const el = document.getElementById(id);
    if (el)
      el.onchange = () => {
        ISH[k] = el.value;
        ISH.ppage = 0;
        ishRedraw();
      };
  });
  const ed = document.getElementById('ishped');
  if (ed)
    ed.onchange = () => {
      ISH.pedited = ed.checked;
      ISH.ppage = 0;
      ishRedraw();
    };
  on('ishpprev', () => {
    ISH.ppage--;
    ishRedraw();
  });
  on('ishpnext', () => {
    ISH.ppage++;
    ishRedraw();
  });
  main.querySelectorAll('[data-ishpn]').forEach(tr => {
    const open = () => {
      ISH.popen = ISH.popen === tr.dataset.ishpn ? '' : tr.dataset.ishpn;
      ISH.pwork = null;
      ishRedraw();
    };
    tr.onclick = open;
    tr.onkeydown = ev => {
      if (ev.key === 'Enter') open();
    };
  });
  on('ishpnew', () => {
    ISH.popen = '\u0000new';
    ishRedraw();
  });
  if (main.querySelector('[data-ishnfor]')) ishNewFormEvents(main, on);
  const box = main.querySelector('[data-ishpfor]');
  if (box) {
    const p = ISH.perks.find(x => x.n === box.dataset.ishpfor);
    const close = () => {
      ISH.pwork = null;
      ISH.popen = '';
      ishRedraw();
    };
    // Advanced panel: open / close it (keeping what's typed), and a live description as numbers change
    const advBox = document.getElementById('ishadvbox');
    if (advBox)
      advBox.ontoggle = () => {
        if (advBox.open === !!ISH.advOpen) return;
        ISH.pwork = { n: p.n, d: document.getElementById('ishpd').value, f: document.getElementById('ishpf').value, world: (document.getElementById('ishpw') || {}).checked, adv: ISH.advOpen ? ishAdvRead() : (ishPerkEdit(p.n) || {}).adv };
        ISH.advOpen = advBox.open;
        ishRedraw();
      };
    const prev = document.getElementById('ishadvprev');
    if (prev)
      main.querySelectorAll('.ishadvin').forEach(i => {
        i.oninput = () => {
          prev.textContent = perkAutoText(ISH.pdet, p.n, ishAdvRead()) || '(no formula)';
          i.closest('tr').classList.toggle('chg', i.value.trim() !== i.dataset.advg);
        };
      });
    on('ishpkeep', () => {
      const f = ishParseF(document.getElementById('ishpf').value);
      if (!f) return toast('Values must look like: crit = 1.5; dmg = 10 (up to 20 of them)');
      const adv = ISH.advOpen && ISH.pdet ? ishAdvRead() : (ISH.pwork && ISH.pwork.n === p.n ? ISH.pwork.adv : (ishPerkEdit(p.n) || {}).adv);
      if (adv && Object.keys(adv).length > 300) return toast('300 changed fields is the most one perk can have.');
      const autoOld = (ishPerkEdit(p.n) || {}).adv && ISH.pdet ? perkAutoText(ISH.pdet, p.n, ishPerkEdit(p.n).adv) : null;
      const edit = ishMakePerkEdit(p, document.getElementById('ishpd').value, f, adv, autoOld);
      const saved = ((ISH.pedits || {}).perks || {})[p.n] || null;
      const plain = x => (x ? JSON.stringify({ d: x.d, f: x.f, adv: x.adv }) : 'null');
      if (plain(edit) === plain(saved)) delete ISH.pendP[p.n];
      else ISH.pendP[p.n] = edit;
      const w = document.getElementById('ishpw');
      if (w) ishSetWorld(p.n, w.checked);
      close();
    });
    on('ishpreset', () => {
      if (((ISH.pedits || {}).perks || {})[p.n]) ISH.pendP[p.n] = null;
      else delete ISH.pendP[p.n];
      if (ISH.pools.fit && ISH.pools.fit[p.n]) ishSetWorld(p.n, (ISH.pools.global || []).includes(p.n));
      close();
    });
    on('ishpclose', close);
  }
  on('ishpcsv', () => ishPerkCSV(ishPerkRows(), 'azoth-vault-perks.csv'));
  const up = document.getElementById('ishpup');
  if (up)
    up.onchange = async () => {
      const f = up.files && up.files[0];
      if (!f) return;
      if (f.size > 10e6) return toast('That file is too big (over 10 MB).');
      ishReadPerkCSV(await f.text());
      ishRedraw();
    };
}
function ishDownload(lines, file) {
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}
const ishCell = v => {
  const s = String(v == null ? '' : v);
  return /[",\n\r;]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"' : s;
};
function ishPerkCSV(rows, file) {
  const lines = [['Perk', 'Type', 'Where', 'Description', 'Values', 'In world-drop roll', 'Changed', 'Advanced changes'].join(',')];
  for (const p of rows)
    lines.push([p.n, p.t, [...(p.s || []), ...(p.w || [])].join(' / '), ishPerkD(p), ishFText(ishPerkF(p)), ishInWorld(p.n) ? 'yes' : 'no', ishPerkEdit(p.n) ? 'yes' : '',
      Object.entries((ishPerkEdit(p.n) || {}).adv || {}).map(([k, v]) => `${k} = ${v}`).join(' ;; ')].map(ishCell).join(','));
  ishDownload(lines, file);
}
function ishReadPerkCSV(text) {
  const rows = ishParseCSV(text);
  const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
  const col = n => head.indexOf(n.toLowerCase());
  const cn = col('Perk'),
    cd = col('Description'),
    cf = col('Values'),
    cw = col('In world-drop roll'),
    ca = col('Advanced changes');
  if (cn < 0) {
    ISH.csvNote = '<b>Nothing read:</b> the file needs a <code>Perk</code> column (download a CSV here to get the right columns).';
    return;
  }
  const byName = new Map((ISH.perks || []).map(p => [p.n.toLowerCase(), p]));
  let changed = 0,
    world = 0;
  const unknown = [],
    badVals = [];
  for (const r of rows.slice(0, 5000)) {
    const p = byName.get(String(r[cn] || '').trim().toLowerCase());
    if (!p) {
      if (String(r[cn] || '').trim()) unknown.push(String(r[cn]).trim());
      continue;
    }
    const d = cd >= 0 && String(r[cd] || '').trim() ? String(r[cd]).replace(/^'/, '') : ishPerkD(p);
    let f = ishPerkF(p);
    if (cf >= 0) {
      const parsed = ishParseF(r[cf]);
      if (parsed) f = parsed;
      else badVals.push(p.n);
    }
    // Advanced changes: "ability|Row|Field = value ;; ..." (an empty cell keeps what's there)
    let adv = (ishPerkEdit(p.n) || {}).adv;
    if (ca >= 0 && String(r[ca] || '').trim()) {
      adv = {};
      for (const part of String(r[ca]).split(';;').map(x => x.trim()).filter(Boolean)) {
        const m = part.match(/^((?:perk|ability|effect|affix)\|[A-Za-z0-9_.\-]{1,120}\|[A-Za-z0-9_]{1,80})\s*=\s*(.*)$/);
        if (m) adv[m[1]] = m[2].replace(/[<>]/g, '').trim().slice(0, 600);
        else badVals.push(p.n);
      }
    }
    const edit = ishMakePerkEdit(p, d, f, adv, ishPerkD(p)),
      cur = ishPerkEdit(p.n);
    const plain = x => (x ? JSON.stringify({ d: x.d, f: x.f, adv: x.adv }) : 'null');
    if (plain(edit) !== plain(cur)) {
      ISH.pendP[p.n] = edit;
      changed++;
    }
    if (cw >= 0 && ISH.pools.fit && ISH.pools.fit[p.n]) {
      const want = /^(yes|y|true|1)$/i.test(String(r[cw] || '').trim());
      if (want !== ishInWorld(p.n)) {
        ishSetWorld(p.n, want);
        world++;
      }
    }
  }
  ISH.csvNote =
    `<b>CSV read:</b> ${changed} perk change${changed === 1 ? '' : 's'} and ${world} world-drop roll change${world === 1 ? '' : 's'} added (not saved yet).` +
    (unknown.length ? `<br>${unknown.length} perks aren't on the site and were skipped: ${unknown.slice(0, 6).map(esc).join(', ')}${unknown.length > 6 ? '&hellip;' : ''}` : '') +
    (badVals.length ? `<br><span class="bad">${badVals.length} Values cells couldn't be read and were left as they were:</span> ${badVals.slice(0, 6).map(esc).join(', ')}` : '');
}

/* ---- World-drop roll sheet: the perks world drops (and award items) can roll ---- */
function ishGlobalHTML() {
  const list = worldDropList(ISH.pools, ishBucketDoc()),
    base = ISH.pools.global || [];
  const removed = base.filter(n => !list.includes(n));
  const items = ISH.data.rows.filter(r => ishGet(r, 'ng') >= 0),
    awards = items.filter(r => ishGet(r, 'aw')).length;
  const pvp = new Set(ISH.pools.pvp || []);
  const left = Object.keys(ISH.pools.fit || {}).filter(n => !list.includes(n)).sort((a, b) => a.localeCompare(b));
  return `<p class="dimtx">The world-drop roll (<code>PerkBucket_GlobalBucket</code>): ${list.length} perks that world-drop gear can roll, each only on items it fits. In the builder it's used by ${items.length} items, ${awards} of them faction award items (Ancient, Primeval, Defiled, Forsaken) where the extra roll comes from the award loot tables and isn't confirmed in game. Removing a perk here takes it off those items unless they also get it from another of their perk lists; adding one gives it to every one of them it fits.</p>
  <div class="presetbar">
    <button class="mini" id="ishgcsv">&#8681; Download CSV</button>
    <label class="mini ishup">&#8679; Upload CSV<input type="file" id="ishgup" accept=".csv,text/csv" hidden></label>
    <span class="dimtx tiny">Columns Perk and In world-drop roll (yes / no) are read back.</span>
  </div>
  ${ISH.csvNote ? `<div class="slot lcard ishnote">${ISH.csvNote}</div>` : ''}
  <div class="ished">
    <div class="ishchips">${list.map(n => `<span class="ishchip ${base.includes(n) ? '' : 'add'}">${pvp.has(n) ? '<em class="gssrc pvp">PvP</em> ' : ''}${esc(n)}<button class="ishx" data-ishgdel="${esc(n)}" aria-label="Remove ${esc(n)}" title="Remove">&times;</button></span>`).join('')}</div>
    <div class="frow"><select id="ishgadd" class="pk" aria-label="Add a perk to the world-drop roll"><option value="">Add a perk&hellip;</option>${left.map(n => `<option value="${esc(n)}">${pvp.has(n) ? 'PvP only · ' : ''}${esc(n)}</option>`).join('')}</select>
    <button class="mini" id="ishgaddgo">Add</button></div>
    ${removed.length ? `<p class="dimtx tiny">Taken out of the game's list: ${removed.map(n => `${esc(n)} <button class="mini" data-ishgback="${esc(n)}">Put back</button>`).join(' ')}</p>` : ''}
    <p class="dimtx tiny">Green perks were added here.</p>
  </div>`;
}
function ishGlobalEvents(main, on) {
  main.querySelectorAll('[data-ishgdel]').forEach(b => {
    b.onclick = () => {
      ishSetWorld(b.dataset.ishgdel, false);
      ishRedraw();
    };
  });
  main.querySelectorAll('[data-ishgback]').forEach(b => {
    b.onclick = () => {
      ishSetWorld(b.dataset.ishgback, true);
      ishRedraw();
    };
  });
  on('ishgaddgo', () => {
    const v = document.getElementById('ishgadd').value;
    if (!v || !(ISH.pools.fit || {})[v]) return;
    ishSetWorld(v, true);
    ishRedraw();
  });
  on('ishgcsv', () => {
    const list = worldDropList(ISH.pools, ishBucketDoc());
    const lines = [['Perk', 'In world-drop roll', 'In the game\'s list'].join(',')];
    for (const n of Object.keys(ISH.pools.fit || {}).sort((a, b) => a.localeCompare(b)))
      lines.push([n, list.includes(n) ? 'yes' : 'no', (ISH.pools.global || []).includes(n) ? 'yes' : 'no'].map(ishCell).join(','));
    ishDownload(lines, 'azoth-vault-world-drop-roll.csv');
  });
  const up = document.getElementById('ishgup');
  if (up)
    up.onchange = async () => {
      const f = up.files && up.files[0];
      if (!f) return;
      const rows = ishParseCSV(await f.text());
      const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
      const cn = head.indexOf('perk'),
        cw = head.indexOf('in world-drop roll');
      if (cn < 0 || cw < 0) {
        ISH.csvNote = '<b>Nothing read:</b> the file needs <code>Perk</code> and <code>In world-drop roll</code> columns.';
        return ishRedraw();
      }
      let n = 0;
      const unknown = [];
      for (const r of rows) {
        const name = String(r[cn] || '').trim();
        if (!(ISH.pools.fit || {})[name]) {
          if (name) unknown.push(name);
          continue;
        }
        const want = /^(yes|y|true|1)$/i.test(String(r[cw] || '').trim());
        if (want !== ishInWorld(name)) {
          ishSetWorld(name, want);
          n++;
        }
      }
      ISH.csvNote = `<b>CSV read:</b> ${n} change${n === 1 ? '' : 's'} to the world-drop roll (not saved yet).` + (unknown.length ? `<br>${unknown.length} names aren't perks that can roll and were skipped: ${unknown.slice(0, 6).map(esc).join(', ')}` : '');
      ishRedraw();
    };
}

/* ---- New perk form ---- */
function ishNewFormHTML(name) {
  const np = name ? ishNewPerks()[name] || {} : { t: 'Generated', d: '', f: {}, fit: [], not: [], trig: ISH_TRIGGERS[0], label: '', scope: 'none' };
  const typeOpts = Object.entries(ISH_NTYPES).map(([k, l]) => `<option value="${k}" ${np.t === k ? 'selected' : ''}>${l}</option>`).join('');
  const classRows = ISH_CLASSES.map(
    ([g, list]) => `<div class="ishcls"><div class="sh">${g}</div>${list
      .map(([k, l]) => `<span class="ishclsi"><label class="amon"><input type="checkbox" data-nfit="${k}" ${(np.fit || []).includes(k) ? 'checked' : ''}> ${l}</label><label class="amon tiny dimtx" title="Never on this"><input type="checkbox" data-nnot="${k}" ${(np.not || []).includes(k) ? 'checked' : ''}> not</label></span>`)
      .join('')}</div>`
  ).join('');
  const sc = (v, l) => `<label class="amon"><input type="radio" name="ishnsc" value="${v}" ${np.scope === v ? 'checked' : ''}> ${l}</label>`;
  return `<div class="ished ishnew" data-ishnfor="${esc(name)}">
    <div class="sh">${name ? 'Perk made on the site' : 'New perk'}</div>
    <div class="two"><label class="lof"><span>Name</span><input id="ishnn" class="pk" maxlength="60" value="${esc(name)}" ${name ? 'disabled' : ''} placeholder="e.g. Vengeful Strikes"></label>
    <label class="lof"><span>Type</span><select id="ishnt" class="pk">${typeOpts}</select></label></div>
    <label class="lof"><span>Numbers (name = number; separated by ;). The damage calculator uses them, and the description can show them</span><input id="ishnf" class="pk" maxlength="400" value="${esc(ishFText(np.f))}" placeholder="e.g. dmg = 10; chance = 25; cd = 5"></label>
    <label class="lof"><span>Description. Write a number's name in {[ ]} to show it, sums work too: {[dmg]} or {[dmg * 2]}</span><textarea id="ishnd" class="pk" rows="3" maxlength="600" placeholder="e.g. Deal {[dmg]}% more damage for 3s after a dodge ({[cd]}s cooldown).">${esc(np.d || '')}</textarea></label>
    <div class="ishprev"><b>Shows as:</b> <span id="ishnprev">${esc(newPerkText(np) || '')}</span></div>
    <div class="two"><label class="lof"><span>When it works (for the description and filters)</span><select id="ishntr" class="pk">${ISH_TRIGGERS.map(t => `<option ${np.trig === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label class="lof"><span>Exclusive label (optional: two perks with the same label can't sit on one item)</span><input id="ishnl" class="pk" maxlength="40" value="${esc(np.label || '')}"></label></div>
    <div class="sh">Which items it can go on</div>${classRows}
    <div class="sh">Where it shows up</div>
    <div class="frow">${sc('none', 'Only on items I add it to (Items tab)')}${sc('world', 'In the world-drop roll')}${sc('all', 'On every builder item it fits')}</div>
    <p class="dimtx tiny">Gems and charms go into the gem / charm choices of every item they fit. A rolled perk goes where you choose above. Changes only affect the site, not the game.</p>
    <div class="lbtns"><button class="mini go" id="ishnkeep">${name ? 'Keep these changes' : 'Make this perk'}</button>${name ? '<button class="mini" id="ishndel">Delete this perk</button>' : ''}<button class="mini" id="ishnclose">Close</button></div>
  </div>`;
}
function ishNewFormEvents(main, on) {
  const box = main.querySelector('[data-ishnfor]'),
    name = box.dataset.ishnfor;
  const read = () => {
    const f = ishParseF(document.getElementById('ishnf').value);
    return {
      t: document.getElementById('ishnt').value,
      d: document.getElementById('ishnd').value.replace(/[<>]/g, '').trim().slice(0, 600),
      f: f || {},
      fBad: !f,
      fit: [...box.querySelectorAll('[data-nfit]:checked')].map(i => i.dataset.nfit),
      not: [...box.querySelectorAll('[data-nnot]:checked')].map(i => i.dataset.nnot),
      trig: document.getElementById('ishntr').value,
      label: document.getElementById('ishnl').value.replace(/[<>]/g, '').trim().slice(0, 40),
      scope: (box.querySelector('[name="ishnsc"]:checked') || {}).value || 'none'
    };
  };
  const prev = document.getElementById('ishnprev');
  ['ishnd', 'ishnf'].forEach(id => {
    document.getElementById(id).oninput = () => {
      const np = read();
      prev.textContent = np.fBad ? 'Numbers must look like: dmg = 10; cd = 5' : newPerkText(np);
    };
  });
  const close = () => {
    ISH.popen = '';
    ishRedraw();
  };
  on('ishnclose', close);
  on('ishndel', () => {
    if (((ISH.nedits || {}).perks || {})[name]) ISH.pendN[name] = null;
    else delete ISH.pendN[name];
    ishSyncNew();
    close();
  });
  on('ishnkeep', () => {
    const np = read();
    const n = name || document.getElementById('ishnn').value.replace(/\s+/g, ' ').trim();
    if (!/^[\p{L}\p{N} '’\-:.,()&!/]{2,60}$/u.test(n)) return toast('Give it a name: 2 to 60 letters, numbers, spaces and simple punctuation.');
    if (!name && (ishPerkList().some(p => p.n.toLowerCase() === n.toLowerCase()))) return toast('There is already a perk called ' + n + '.');
    if (np.fBad) return toast('Numbers must look like: dmg = 10; cd = 5 (up to 20 of them).');
    if (!np.d) return toast('Write what the perk does.');
    if (!np.fit.length) return toast('Tick at least one kind of item it can go on.');
    delete np.fBad;
    ISH.pendN[n] = np;
    ishSyncNew();
    ISH.popen = '';
    ISH.ptype = 'new';
    ISH.msg = (name ? 'Changed ' : 'Made ') + n + '. Save to put it on the site.';
    ishRedraw();
  });
}

/* ---------- boot ---------- */
(async function () {
  const saved = LS.get('nw_vault', null),
    savedAt = LS.get('nw_vault_at', '');
  if (saved && Object.keys(saved).length) {
    DATA = saved;
    SRC = 'folder';
    SRC_AT = savedAt || 'earlier';
  } else {
    try {
      DATA = await (await fetch('vault.json', { cache: 'no-cache' })).json();
      SRC = 'snapshot';
      SRC_AT = BUILD_AT;
    } catch (err) {
      document.getElementById('main').innerHTML =
        '<h1>Could not load the data</h1><p class="lede">' + err + '</p>';
      return;
    }
  }
  try {
    CALC = await (await fetch('calc.json')).json();
  } catch (error) {
    CALC = null;
  }
  try {
    PERKS = await (await fetch('gear_perks.json')).json();
    if (typeof s10Names === 'function') s10Names();
    // perk changes saved in Admin > Game data > Perks (what it says, its numbers)
    if (typeof perkEditsApply === 'function') await perkEditsApply();
  } catch (error) {
    PERKS = null;
  }
  try {
    POOLS = await (await fetch('perk_pools.json')).json();
    if (typeof poolsReady === 'function') poolsReady();
  } catch (error) {
    POOLS = null;
  }
  try {
    ICO = await (await fetch('icons.json')).json();
    ICO.img = await sliceSprite('icons_0.webp', ICO);
  } catch (error) {
    ICO = null;
  }
  try {
    ITEMDB = await (await fetch('items.json')).json();
    for (let key = 0; key < ITEMDB.sheets; key++)
      SPRITES.push('items_' + key + '.webp?v=' + (ITEMDB.ver || ITEMDB.tile));
    // changes saved in Admin > Game data (names, allowed perks) go on top of the game data
    if (typeof itemEditsApply === 'function') await itemEditsApply();
  } catch (error) {
    ITEMDB = null;
  }
  try {
    PRESETS = await (await fetch('gear_presets.json')).json();
  } catch (error) {
    PRESETS = null;
  }
  try {
    NOTEICO = await (await fetch('noteicons.json')).json();
    NOTEICO.urls = [];
    for (let key = 0; key < NOTEICO.sheets; key++) NOTEICO.urls.push('noteicons_' + key + '.webp?v=' + NOTEICO.tile);
    gemAugment(); // pictures and hover text for every gem name, runeglass included
  } catch (error) {
    NOTEICO = null;
  }
  try {
    if (typeof loadTS === 'function') await loadTS();
  } catch (error) {}
  if (typeof loadCommunity === 'function') await loadCommunity();
  try {
    TREES = await (await fetch('trees.json')).json();
  } catch (error) {
    TREES = null;
  }
  reindex();
  topnav();
  if (typeof renderAcct === 'function') renderAcct();
  const text = (location.hash || '').replace('#', '');
  if (typeof handleAuthHash === 'function' && handleAuthHash(text)) {
  } else if (text.startsWith('lo=') && typeof openSharedLo === 'function') {
    openView('gear', false);
    openSharedLo(text.slice(3));
  } else if (text.startsWith('c=') && typeof openSharedLo === 'function') {
    const x = (typeof COMMUNITY !== 'undefined' ? COMMUNITY : []).find(entry => h32(entry.code) === text.slice(2));
    openView('gear', false);
    if (x) openSharedLo(x.code);
    else toast('That loadout was only just published. Give it a minute and reload.');
  } else if (text.startsWith('craft=')) {
    CQ.sel = decodeURIComponent(text.slice(6));
    CQ.all = true;
    openView('craft', false);
  } else if (
    [
      'builds',
      'bosses',
      'calc',
      'gear',
      'items',
      'myloadouts',
      'review',
      'admin',
      'craft',
      'weight',
      'trophyplanner',
      'favs',
      'feedback',
      'editor',
      'changelog',
      'tslevel',
      'map'
    ].includes(text)
  )
    openView(text, false);
  else {
    const hit = Object.keys(NAMES).find(key => slug(key) === text);
    openNote(
      hit || (typeof SITE !== 'undefined' && NAMES[SITE.start] ? SITE.start : 'New World Home'),
      false
    );
  }
  initCustom();
  if (typeof loadSiteCfg === 'function') loadSiteCfg(); // the owner's saved layout/text/filter changes (siteedit.js)
  // a copy with env.json {"env":"staging"} is the test copy: say so loudly
  try {
    const env = await (await fetch('env.json', { cache: 'no-store' })).json();
    if (env && env.env === 'staging') {
      document.body.classList.add('staging');
      const select = document.createElement('div');
      select.id = 'stagebar';
      select.textContent = 'STAGING COPY: for testing new features. Nothing here is live.';
      document.body.prepend(select);
    }
  } catch (error) {}
})();
