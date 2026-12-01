/* ============ Azoth Vault browser v2 ============
   Azoth Vault (https://azothvault.com) · © 2026 NoxieProxie. All rights reserved.
   Copying or re-hosting this code, design or the written guides is not allowed without permission. azv-2ue53jgfm6
   Last edited: 2026/11/30 17:00 - closeGModal: closing the slot popup no longer runs an item change twice. Before that, 29 Nov 2026 - Seasonal home banner (detailed scenes, own pictures, countdown ring, welcome fade), boss strips, build card role colours and weapon pictures; loads perk_pools.json; tidied and commented.
   ================================================== */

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

const BUILD_AT = '2026-12-01 11:11';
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
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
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
function walias(t) {
  t = stripTags(t || '')
    .replace(/\*/g, '')
    .trim();
  for (const [re, w] of WALIAS) if (re.test(t)) return w;
  return '';
}
// icons ship as one WebP sprite sheet; cut it into small images once at load
async function sliceSprite(url, meta) {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob);
  const T = meta.tile,
    C = meta.cols,
    cv = document.createElement('canvas');
  cv.width = T;
  cv.height = T;
  const cx = cv.getContext('2d'),
    out = {};
  for (const k in meta.idx) {
    const i = meta.idx[k];
    cx.clearRect(0, 0, T, T);
    cx.drawImage(bmp, (i % C) * T, Math.floor(i / C) * T, T, T, 0, 0, T, T);
    out[k] = cv.toDataURL('image/webp');
  }
  return out;
}
// Picture for a perk, gem or charm name ("" if none).
function icoFor(n, w) {
  if (!ICO || !n) return '';
  n = stripTags(n)
    .replace(/&amp;/g, '&')
    .trim()
    .replace(/\s+II$/, '');
  const k = (w && ICO.ab[w + '|' + n]) || ICO.perk[n] || ICO.perk[n + ' II'] || ICO.ab[n];
  return k && ICO.img[k] ? ICO.img[k] : '';
}
// An <img> tag for a small picture.
const IMG = (src, n) => `<img class="ico" src="${src}" alt="" title="${esc(n)}">`;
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
    j = x % NOTEICO.per,
    sc = size / T;
  return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(${NOTEICO.urls[sheet]});background-size:${C * T * sc}px auto;background-position:-${(j % C) * T * sc}px -${Math.floor(j / C) * T * sc}px" title="${esc(n)}"></span>`;
}
// Picture for an item name written in a note.
function itemIco(n) {
  n = stripTags(n).replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
  if (n.length < 3 || n.length > 60) return '';
  const ni = noteIcon(n);
  if (ni) return ni;
  if (typeof ITEMDB !== 'undefined' && ITEMDB) {
    if (!ITEMDB.byLc) {
      ITEMDB.byLc = {};
      ITEMDB.items.forEach(i => {
        const k = i.n.toLowerCase();
        if (!ITEMDB.byLc[k]) ITEMDB.byLc[k] = i;
      });
    }
    const it = ITEMDB.byLc[n.toLowerCase()];
    if (it && it.x >= 0) return itemIcon(it, 22);
  }
  if (typeof CR !== 'undefined' && CR && CRSHEETS.length) {
    if (!CR.byName) {
      CR.byName = {};
      for (const [id, v] of Object.entries(CR.items))
        if (v[2] >= 0) {
          const k = v[0].toLowerCase();
          if (!CR.byName[k]) CR.byName[k] = id;
        }
    }
    const id = CR.byName[n.toLowerCase()];
    if (id) return crIcon(id, 22);
  }
  return '';
}
/* gem perks ("Cruel IV") and charms ("Gravity Well" skill charm, "Slash Harnessing") get their gem/charm picture, with hover text saying which gem or charm it is */
let GCRX = null;
// Picture for a gem or charm (with hover text).
function gcIcon(k) {
  const g = NOTEICO.gc[k];
  if (!g) return '';
  const T = NOTEICO.tile,
    C = NOTEICO.cols,
    sheet = Math.floor(g[0] / NOTEICO.per),
    j = g[0] % NOTEICO.per,
    size = 22,
    sc = size / T;
  return `<span class="iic gci" style="width:${size}px;height:${size}px;background-image:url(${NOTEICO.urls[sheet]});background-size:${C * T * sc}px auto;background-position:-${(j % C) * T * sc}px -${Math.floor(j / C) * T * sc}px" title="${esc(g[1])}" aria-label="${esc(g[1].split('\n')[0])}"></span>`;
}
// Picture for a trade skill material name.
function tsNameIcon(k) {
  const g = TSD.names[k];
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
    const q = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ks = Object.keys(NOTEICO.gc).sort((a, b) => b.length - a.length);
    GCRX = {
      gem: new RegExp(
        '\\b(' +
          ks
            .filter(k => NOTEICO.gc[k][2] === 'gem')
            .map(q)
            .join('|') +
          ')\\b',
        'gi'
      ),
      charm: new RegExp(
        '\\b(' +
          ks
            .filter(k => NOTEICO.gc[k][2] === 'charm')
            .map(q)
            .join('|') +
          ')\\b',
        'gi'
      )
    };
  }
  if (typeof TSD !== 'undefined' && TSD && TSD.names && !GCRX.ts) {
    const q = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    GCRX.ts = new RegExp(
      '\\b(' +
        Object.keys(TSD.names)
          .sort((a, b) => b.length - a.length)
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
    .map(p => {
      if (p.startsWith('<')) {
        prevIco = /class="(ico|iic)/.test(p) || (prevIco && /^<\/span>$/.test(p));
        return p;
      }
      if (!p) return p;
      let out = p.replace(GCRX.gem, (m, _, off) => (off === 0 && prevIco ? m : gcIcon(m.toLowerCase()) + m));
      if (charm) {
        out = out.replace(/\b(\w+)(?= or \w+ Harnessing\b)/g, m =>
          NOTEICO.gc[(m + ' harnessing').toLowerCase()] ? gcIcon((m + ' harnessing').toLowerCase()) + m : m
        );
        out = out
          .split(/(<[^>]+>)/)
          .map(q =>
            q.startsWith('<')
              ? q
              : q.replace(GCRX.charm, (m, _, off) => (off === 0 && prevIco ? m : gcIcon(m.toLowerCase()) + m))
          )
          .join('');
      }
      if (GCRX.ts) {
        const seen = new Set();
        out = out
          .split(/(<[^>]+>)/)
          .map(q =>
            q.startsWith('<')
              ? q
              : q.replace(GCRX.ts, (m, _, off) => {
                  const k = m.toLowerCase();
                  if (seen.has(k) || (off === 0 && prevIco)) return m;
                  seen.add(k);
                  return tsNameIcon(k) + m;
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
    const s = icoFor(n, w);
    if (s) {
      done = true;
      return IMG(s, n) + m;
    }
    const ii = itemIco(n);
    if (ii) {
      done = true;
      return ii + m;
    }
    return m;
  });
  if (done || /<[^>]+>/.test(html)) return html;
  const t = html.trim();
  if (!t) return html;
  const s = icoFor(t, w);
  if (s) return IMG(s, t) + html;
  const ii = itemIco(t);
  if (ii) return ii + html;
  if (t.includes(', '))
    return t
      .split(', ')
      .map(x => {
        const s2 = icoFor(x.replace(/\s*\(.*\)$/, ''), w);
        return s2 ? IMG(s2, x) + x : x;
      })
      .join(', ');
  return html;
}

/* ---------- markdown ---------- */
const esc = s =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
// remove HTML tags completely (repeats until nothing is left, then drops any stray < or >)
const unesc = s =>
  String(s)
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
// Remove HTML tags from a text.
function stripTags(s) {
  s = String(s == null ? '' : s);
  let p;
  do {
    p = s;
    s = s.replace(/<[^<>]*>/g, '');
  } while (s !== p);
  return s.replace(/[<>]/g, '');
}
// Remove HTML comments from a text.
function stripComments(s) {
  s = String(s == null ? '' : s);
  let p;
  do {
    p = s;
    s = s.replace(/<!--[\s\S]*?-->/g, '');
  } while (s !== p);
  return s.replace(/<!--|-->/g, '');
}
// Turn a name into a safe id (lower case, dashes).
const slug = s =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
// Markdown for one line: bold, italics, links, [[wiki links]], code.
function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, (m, a) => `<code>${a}</code>`);
  s = s.replace(/\[\[([^\]]+?)\]\]/g, (m, inner) => {
    let [tgt, alias] = inner.split(/\\?\|/);
    tgt = unesc((tgt || '').trim());
    alias = (alias || esc(tgt.startsWith('#') ? tgt.slice(1) : tgt)).trim();
    if (tgt.startsWith('#')) return `<a class="wl" href="#" data-anchor="${esc(tgt.slice(1))}">${alias}</a>`;
    const base = tgt.split('#')[0].trim();
    if (NAMES[base]) return `<a class="wl" href="#" data-note="${esc(base)}">${alias}</a>`;
    return `<span class="wl dead" title="no page called ${esc(base)}">${alias}</span>`;
  });
  s = s.replace(
    /\[([^\]]+)\]\((https?:[^)]+)\)/g,
    (m, a, b) => `<a href="${esc(unesc(b))}" target="_blank" rel="noopener">${a} &#8599;</a>`
  );
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return s.replace(/\\\|/g, '|');
}
// Split a markdown table row into cells (ignoring | inside links and code).
function splitRow(line) {
  const out = [];
  let cur = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '\\' && line[i + 1] === '|') {
      cur += '\\|';
      i++;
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
  return out.map(c => c.trim());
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
  const L = src.split('\n');
  const out = [];
  let i = 0,
    para = [],
    ctxW = '';
  const flush = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`);
      para = [];
    }
  };
  while (i < L.length) {
    const ln = L[i];
    if (!ln.trim()) {
      flush();
      i++;
      continue;
    }
    const emb = ln.trim().match(/^!\[\[(.+?)\]\]$/);
    if (emb) {
      flush();
      out.push(typeof embedHTML === 'function' ? embedHTML(emb[1]) : '');
      i++;
      continue;
    }
    if (/^\s*\|/.test(ln) && i + 1 < L.length && /^\s*\|[\s:|-]+\|?\s*$/.test(L[i + 1])) {
      flush();
      const head = splitRow(ln);
      i += 2;
      const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) {
        rows.push(splitRow(L[i]));
        i++;
      }
      const wIdx = head.findIndex(h => /^weapon$/i.test(h.replace(/\*/g, '').trim()));
      // icons only where a column names things (items, perks, abilities, gems...): never in label or description columns
      const noIco = head.map(h => NOICO_HEAD.test(stripTags(inline(h)).replace(/\*/g, '').trim()));
      out.push(
        `<div class="tw"><table><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>` +
          rows
            .map(r => {
              const w = (wIdx >= 0 && walias(r[wIdx])) || ctxW;
              const seen = new Set(); // the same name twice in a row gets one icon
              return `<tr>${r
                .map((c, ci) => {
                  const h = inline(c),
                    k = stripTags(h).trim().toLowerCase();
                  if (ci === wIdx || noIco[ci] || isTypeWord(h) || seen.has(k)) return `<td>${h}</td>`;
                  const d = gcDeco(deco(h, w));
                  if (d !== h) seen.add(k);
                  return `<td>${d}</td>`;
                })
                .join('')}</tr>`;
            })
            .join('') +
          `</tbody></table></div>`
      );
      continue;
    }
    const co = ln.match(/^>\s*\[!(\w+)\]\s*(.*)$/i);
    if (co) {
      flush();
      const [ic, cls] = CALLOUT[co[1].toLowerCase()] || ['&#8505;', 'note'];
      const txt = [co[2]];
      i++;
      while (i < L.length && /^>/.test(L[i])) {
        txt.push(L[i].replace(/^>\s?/, ''));
        i++;
      }
      const lines = txt
        .join('\n')
        .split('\n')
        .filter(x => x.trim());
      const lis = lines.filter(x => /^\s*[-*]\s/.test(x));
      const lead = lines.filter(x => !/^\s*[-*]\s/.test(x)).join(' ');
      const body =
        (lead ? `<p>${inline(lead)}</p>` : '') +
        (lis.length
          ? '<ul>' + lis.map(x => `<li>${inline(x.replace(/^\s*[-*]\s/, ''))}</li>`).join('') + '</ul>'
          : '');
      out.push(`<div class="callout ${cls}"><span class="ci">${ic}</span><div>${body}</div></div>`);
      continue;
    }
    if (/^>/.test(ln)) {
      flush();
      const t = [];
      while (i < L.length && /^>/.test(L[i])) {
        t.push(L[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${inline(t.join(' '))}</blockquote>`);
      continue;
    }
    const h = ln.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flush();
      const tx = h[2].replace(/^-#\s*/, '');
      const wa = walias(tx.replace(/^\d+\.\s*/, ''));
      if (h[1].length <= 2) ctxW = wa || '';
      else if (wa) ctxW = wa;
      out.push(`<h${h[1].length} id="${slug(tx)}">${inline(tx)}</h${h[1].length}>`);
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(ln)) {
      flush();
      out.push('<hr>');
      i++;
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(ln)) {
      flush();
      const ord = /^\s*\d+\./.test(ln);
      const items = [];
      while (i < L.length && /^\s*([-*]|\d+\.)\s+/.test(L[i])) {
        items.push(L[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        i++;
      }
      out.push(
        `<${ord ? 'ol' : 'ul'}>${items.map(x => `<li>${deco(inline(x), ctxW)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`
      );
      continue;
    }
    para.push(ln.replace(/^-#\s*/, ''));
    i++;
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
const ui = (k, c = 'ui') =>
  `<img class="${c}" src="ui/${k}.webp" alt="" width="64" height="64" decoding="async">`;
// Folder name without its "1 " number prefix.
const label = t => t.replace(/^\d+[\s._-]+/, '');
let TOPS = [],
  TOP_BUILDS = 'Builds',
  TOP_BOSSES = 'Bosses';
// Rebuild the page index (META, NAMES, menu) from the vault data.
function reindex() {
  META = {};
  NAMES = {};
  for (const p in DATA) {
    // anything wrapped in <!-- web-hide --> ... <!-- /web-hide --> stays in Obsidian only; other HTML comments are dropped too
    const raw = stripComments(
      String(DATA[p]).replace(/<!--\s*web-hide[\s\S]*?<!--\s*\/web-hide\s*-->\n?/g, '')
    );
    let body = raw,
      tags = [],
      source = '';
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n?/);
    if (fm) {
      body = raw.slice(fm[0].length);
      const t = fm[1].match(/tags:\s*\[(.*?)\]/);
      if (t)
        tags = t[1]
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
      const s = fm[1].match(/source:\s*(.*)/);
      if (s) source = s[1].trim();
    }
    const parts = p.split('/');
    const name = parts[parts.length - 1].replace(/\.md$/, '');
    META[p] = { name, folder: parts.slice(0, -1).join('/'), tags, source, body, path: p };
    NAMES[name] = p;
  }
  if (typeof injectCustom === 'function') injectCustom();
  TOPS = [
    ...new Set(
      Object.keys(META)
        .filter(p => p.includes('/'))
        .map(p => p.split('/')[0])
    )
  ].sort();
  TOP_BUILDS = TOPS.find(t => /build/i.test(t)) || 'Builds';
  TOP_BOSSES = TOPS.find(t => /boss/i.test(t)) || 'Bosses';
}
// Top-level section a page belongs to.
const sectionOf = p => (p.includes('/') ? label(p.split('/')[0]) : 'Home');
// Menu picture for a section.
const iconOf = t => ui((ICONS.find(([re]) => re.test(t)) || [, 'page'])[1]);

/* ---------- top nav ---------- */
function navTabs() {
  const hid = (typeof SITE !== 'undefined' && SITE.hidden) || [];
  const T = [];
  T.push({
    k: 'Home',
    h: `<button class="nb" data-note="${esc(typeof SITE !== 'undefined' && NAMES[SITE.start] ? SITE.start : 'New World Home')}">${ui('home')}Home</button>`
  });
  const tool = (v, n, d, i) =>
    `<a class="mi tl2" data-view="${v}">${ui(i)}<div><b>${n}</b><span>${d}</span></div></a>`;
  T.push({
    k: 'Tools',
    h: `<div class="drop"><button class="nb">${ui('tools')}Tools <span class="car">&#9662;</span></button><div class="menu">
    ${tool('items', 'Items', 'Search every weapon, armour piece and perk', 'items')}
    ${tool('gear', 'Loadout builder', 'Plan gear, perks and attributes, then share it', 'gear')}
    ${tool('calc', 'Calculator', 'Real damage and health, against raid bosses too', 'calc')}
    ${tool('craft', 'Recipe finder', 'Every recipe, with a shopping list', 'recipe')}
    ${tool('weight', 'Weight calculator', 'Equip load, and what light, medium and heavy give and cost', 'weight')}
    ${tool('tslevel', 'Tradeskill levelling', 'Cheapest and fastest way to level any crafting or gathering skill', 'recipe')}
    ${tool('trophyplanner', 'Trophy planner', 'Plan trophies for your houses, see the totals and what to craft', 'trophy')}
    ${tool('builds', 'Build browser', 'Filter every build by role, mode and weapon', 'buildbrowser')}
    ${tool('bosses', 'Boss browser', 'Filter bosses by expedition and weakness', 'bosses')}</div></div>`
  });
  if (typeof myLoMenu === 'function')
    T.push({
      k: 'Your loadouts',
      h: `<div class="drop"><button class="nb">${ui('loadouts')}Your loadouts <span class="car">&#9662;</span></button><div class="menu">${myLoMenu()}</div></div>`
    });
  if (typeof favMenu === 'function')
    T.push({
      k: 'Favourites',
      h: `<div class="drop"><button class="nb">&#9733; Favourites <span id="favcount" class="favn"></span><span class="car">&#9662;</span></button><div class="menu" id="favmenu">${favMenu()}</div></div>`
    });
  if (typeof openFeedback === 'function')
    T.push({
      k: 'Ideas & problems',
      h: `<button class="nb" data-fbopen="idea">Ideas &amp; problems</button>`
    });
  if (typeof edEnsure === 'function') {
    edEnsure();
    if (ED.roles.length && !edIsOwner())
      T.push({ k: 'Admin', h: `<button class="nb calcnb admnb" data-view="admin">Admin</button>` });
  }
  if (typeof OWNER !== 'undefined' && OWNER && OWNER.owner)
    T.push({
      k: 'Admin',
      h: `<button class="nb calcnb admnb" data-view="admin">${ui('admin')}Admin</button>`
    });
  if (typeof canWrite === 'function' && canWrite() && !TOPS.includes('My Pages'))
    T.push({
      k: 'My Pages',
      h: `<div class="drop"><button class="nb">${ui('mypages')}My Pages <span class="car">&#9662;</span></button><div class="menu"><a class="mi hi" data-newpage="1">&#65291; New page</a><div class="mn">Pages you write yourself show up here.</div></div></div>`
    });
  for (const t of TOPS) {
    const paths = Object.keys(META)
      .filter(p => p.startsWith(t + '/'))
      .sort();
    const groups = {};
    paths.forEach(p => {
      const rel = p.slice(t.length + 1);
      const sub = rel.includes('/') ? rel.split('/')[0] : '';
      (groups[sub] = groups[sub] || []).push(p);
    });
    const extra = /build/i.test(t)
      ? `<a class="mi hi" data-view="builds">${ui('buildbrowser')}Build browser (filterable)</a>`
      : /boss/i.test(t)
        ? `<a class="mi hi" data-view="bosses">${ui('bosses')}Boss browser (filterable)</a>`
        : /craft/i.test(t)
          ? `<a class="mi hi" data-view="craft">${ui('recipe')}Recipe finder (every recipe, with shopping lists)</a><a class="mi hi" data-view="tslevel">${ui('recipe')}Tradeskill levelling planner</a>`
          : /my pages/i.test(t) && typeof canWrite === 'function' && canWrite()
            ? `<a class="mi hi" data-newpage="1">&#65291; New page</a>`
            : '';
    let menu = extra;
    const fold = paths.length > 12 && Object.keys(groups).some(g => g); // long menus: sub-folders start folded, click a heading to open it
    const items = l =>
      l.map(p => `<a class="mi" data-note="${esc(META[p].name)}">${esc(label(META[p].name))}</a>`).join('');
    for (const g of Object.keys(groups).sort((a, b) => (a ? 1 : 0) - (b ? 1 : 0) || a.localeCompare(b))) {
      if (!g) {
        menu += items(groups[g]);
        continue;
      }
      menu += fold
        ? `<div class="fold"><button class="mh tg" aria-expanded="false">${esc(label(g))} <span class="cnt">${groups[g].length}</span></button><div class="grp">${items(groups[g])}</div></div>`
        : `<div class="mh">${esc(label(g))}</div>` + items(groups[g]);
    }
    T.push({
      k: label(t),
      h: `<div class="drop"><button class="nb">${iconOf(t)}${esc(label(t))} <span class="car">&#9662;</span></button><div class="menu">${menu}</div></div>`
    });
  }
  const order = (typeof SITE !== 'undefined' && SITE.order) || [];
  const pos = k => {
    let i = order.indexOf(k);
    if (i < 0 && k === 'Tools') i = order.indexOf('Items');
    const after = { Favourites: 0.5, 'Ideas & problems': 0.6, Editor: 0.7 };
    if (i < 0 && after[k]) {
      const y = order.indexOf('Your loadouts');
      if (y >= 0) return y + after[k];
    }
    return i < 0 ? 1000 : i;
  };
  const plain = h =>
    /Favourites/.test(h.slice(0, 120))
      ? h
      : h.replace(/(<button class="nb[^"]*"[^>]*>)\s*(?:&#\d+;)+\s*/, '$1');
  return T.map((t, i) => ({ ...t, h: plain(t.h), i }))
    .sort((a, b) => pos(a.k) - pos(b.k) || a.i - b.i)
    .map(t => ({ ...t, hidden: hid.includes(t.k) }));
}
// Draw the top menu.
function topnav() {
  const own = typeof canWrite === 'function' && canWrite();
  let h = navTabs()
    .filter(t => !t.hidden)
    .map(t => `<span class="tabw" ${own ? 'draggable="true"' : ''} data-tabkey="${esc(t.k)}">${t.h}</span>`)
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
  document.querySelectorAll('.tabw[draggable]').forEach(el => {
    el.addEventListener('dragstart', e => {
      dragKey = el.dataset.tabkey;
      el.classList.add('dragging');
      try {
        e.dataTransfer.setData('text/plain', dragKey);
        e.dataTransfer.effectAllowed = 'move';
      } catch (_) {}
      document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('dragging');
      document.querySelectorAll('.tabw').forEach(x => x.classList.remove('over-l', 'over-r'));
      dragKey = null;
    });
    el.addEventListener('dragover', e => {
      if (!dragKey || dragKey === el.dataset.tabkey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect(),
        left = e.clientX < r.left + r.width / 2;
      el.classList.toggle('over-l', left);
      el.classList.toggle('over-r', !left);
    });
    el.addEventListener('dragleave', () => el.classList.remove('over-l', 'over-r'));
    el.addEventListener('drop', e => {
      e.preventDefault();
      e.stopPropagation();
      if (!dragKey) return;
      const r = el.getBoundingClientRect(),
        left = e.clientX < r.left + r.width / 2;
      moveTab(dragKey, el.dataset.tabkey, left);
    });
  });
}
// Owner: save a new menu tab order.
async function moveTab(from, to, before) {
  const keys = navTabs()
    .map(t => t.k)
    .filter(k => k !== from);
  let i = keys.indexOf(to);
  if (i < 0) return;
  if (!before) i++;
  keys.splice(i, 0, from);
  await saveSite(Object.assign({}, SITE, { order: keys }));
  topnav();
}
/* seasonal look picker: Automatic follows the in-game event calendar (dates live in index.html) */
function seasonPickHTML() {
  if (!window.NWSEASONS) return '';
  let cur = 'auto';
  try {
    cur = localStorage.getItem('nw_season') || 'auto';
  } catch (e) {}
  const now = window.nwSeasonNow && nwSeasonNow();
  const b = (k, n, c) =>
    `<button type="button" data-season="${k}" aria-pressed="${cur === k}"><i style="background:${c}"></i>${esc(n)}</button>`;
  return `<div class="mn tiny">Automatic changes the look for each in-game event${now ? ` (now: <b>${esc(now.n)}</b>)` : ' (no event on right now)'}. Your pick is saved in this browser.</div>
    <div class="sspick">${b('auto', 'Automatic', 'conic-gradient(#9fd0e6,#e8b04a,#e7a3be,#f2a65a,#f0913c,#9fd0e6)')}${b('off', 'Normal look', '#cfa557')}${NWSEASONS.map(x => b(x.k, x.n, x.c)).join('')}</div>
    <label class="fxtog"><input type="checkbox" id="fxtog" ${window.nwFxOn && nwFxOn() ? 'checked' : ''}> Moving light, glow and seasonal effects</label>
    ${window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !document.body.classList.contains('fxforce') ? '<div class="mn tiny">Your device asks websites to reduce motion (on Windows: Settings → Accessibility → Visual effects → Animation effects), so these start switched off. Tick the box to turn them on anyway.</div>' : ''}`;
}
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'fxtog' && window.nwFx) nwFx(e.target.checked);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-season]');
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  try {
    localStorage.setItem('nw_season', b.dataset.season);
  } catch (_) {}
  if (window.nwApplySeason) nwApplySeason();
  b.parentElement.querySelectorAll('[data-season]').forEach(x => x.setAttribute('aria-pressed', x === b));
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
  const pf = document.getElementById('pickfolder');
  if (pf) pf.onclick = pickFolder;
  const rd = document.getElementById('resetdata');
  if (rd)
    rd.onclick = async () => {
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
    const files = [...inp.files].filter(f => f.name.toLowerCase().endsWith('.md'));
    if (!files.length) {
      toast('No .md files in that folder');
      return;
    }
    const obj = {};
    for (const f of files) {
      let rel = f.webkitRelativePath || f.name;
      const bits = rel.split('/');
      if (bits.length > 1) bits.shift();
      rel = bits.join('/');
      if (/(^|\/)\./.test(rel)) continue;
      obj[rel] = await f.text();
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
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'show';
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ''), 4200);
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
  '3v3 Arenas',
  'Outpost Rush',
  'Capture the Flag',
  'Wars',
  'Duels',
  'FFA zone',
  'Influence races',
  'Open-world PvP',
  'Open-world PvE'
].map(m => [m, m]);
// the "| Modes |" row of a build note -> ['3v3 Arenas', 'Outpost Rush', ...]
function noteModes(body) {
  const m = body.match(/^\|\s*Modes\s*\|(.*)\|\s*$/m);
  if (!m) return [];
  return [...m[1].matchAll(/\[\[([^\]]+?)\]\]/g)].map(x => {
    const s = x[1].split(/\\?\|/);
    return (s[1] || s[0]).trim();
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
let filt = { role: new Set(), mode: new Set(), weapon: new Set() },
  bfilt = { exp: '', dmg: '' };
// Every build page path.
const buildPaths = () =>
  Object.keys(META).filter(
    p =>
      p.startsWith(TOP_BUILDS + '/') &&
      META[p].tags.includes('builds') &&
      !/Builds\.md$|Gear Basics|Gear Rules|Activities/.test(p)
  );
// Read "| key | value |" rows from a note into an object.
function kv(body) {
  const o = {};
  body.split('\n').forEach(l => {
    const c = splitRow(l);
    if (c.length === 2) o[c[0].replace(/\*/g, '')] = c[1];
  });
  return o;
}
// Draw the build browser.
function viewBuilds() {
  if (typeof talkSummary === 'function') talkSummary();
  const chips = (k, l) =>
    l
      .map(
        ([v, t]) =>
          `<button class="chip ${filt[k].has(v) ? 'on' : ''}" data-f="${k}" data-v="${v}">${t}</button>`
      )
      .join('');
  const all = buildPaths();
  const shown = all.filter(p => {
    const t = META[p].tags;
    const ok = k => filt[k].size === 0 || [...filt[k]].every(v => t.includes(v));
    const md = noteModes(META[p].body);
    const okm = filt.mode.size === 0 || [...filt.mode].some(v => md.includes(v));
    return ok('role') && okm && ok('weapon');
  });
  const card = p => {
    const m = META[p];
    const q = kv(m.body);
    const title = (m.body.match(/^#\s+(.*)$/m) || [, m.name])[1];
    const sum = (
      m.body.split('\n').find(l => l.trim() && !/^[#>|]/.test(l) && !l.startsWith('Related')) || ''
    ).replace(/\*\*/g, '');
    const hasLo = /\n## Full loadout/.test('\n' + m.body);
    // role: a role tag if the note has one, otherwise the first role word in its Role row or title
    const roleTxt = ((q.Role || '') + ' ' + title).toLowerCase();
    const role =
      m.tags.find(t => ROLE_COL[t]) ||
      [['tank', /tank/], ['healer', /heal|support/], ['caster', /mage|caster|fire staff|ice|void/], ['ranged', /ranged|bow|musket|sniper|blunderbuss/], ['bruiser', /bruiser|juggernaut/], ['melee', /melee|dps|duelist|assassin|cleaver|rapier|greatsword/]].find(([, re]) => re.test(roleTxt))?.[0] ||
      '',
      weaps = m.tags.filter(t => WEAPONS.some(([w]) => w === t)).slice(0, 2);
    const top = weaps.length || role ? `<div class="cweap">${weaps.map(weaponPic).join('')}${role ? `<span class="rdot">&#9679; ${esc((ROLES.find(r => r[0] === role) || [, role])[1])}</span>` : ''}</div>` : '';
    return `<div class="card${role ? ' rolecard' : ''}" data-note="${esc(m.name)}"${role ? ` style="--role:${ROLE_COL[role]}"` : ''}>${typeof favBtn === 'function' ? favBtn('note', m.name, 'card') : ''}${hasLo ? `<button class="peekbtn" data-peek="${esc(m.name)}" title="See the gear" aria-label="See the gear for ${esc(m.name)}"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 4C5.5 4 2.4 7.4 1.4 10c1 2.6 4.1 6 8.6 6s7.6-3.4 8.6-6C17.6 7.4 14.5 4 10 4zm0 10a4 4 0 110-8 4 4 0 010 8zm0-2.2a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6z" fill="currentColor"/></svg> Gear</button>` : ''}${top}<div class="ct">${inline(title)}</div>
      <div class="cs">${inline(sum.slice(0, 165))}</div>
      <div class="cmeta">${['Role', 'Modes', 'Armor', 'Attributes']
        .filter(k => q[k])
        .map(k => `<span><b>${k}</b> ${inline(q[k])}</span>`)
        .join('')}</div>
      <div class="ctags">${m.tags
        .filter(t => !['new-world', 'builds'].includes(t))
        .map(t => `<span class="tag">${t}</span>`)
        .join('')}${typeof talkBadge === 'function' ? talkBadge('note:' + m.name) : ''}</div></div>`;
  };
  return `<h1>Build browser</h1><p class="lede">${all.length} builds. Stack the filters, then click one.</p>
   <div class="filters" data-h="Filter builds"><div class="frow"><span class="fl">Role</span>${chips('role', ROLES)}</div>
   <div class="frow"><span class="fl">Mode</span>${chips('mode', MODES)}</div>
   <div class="frow"><span class="fl">Weapon</span>${chips('weapon', WEAPONS)}</div>
   <button class="clear" id="clearf">Clear all</button></div>
   <div class="count">${shown.length} of ${all.length}</div>
   <div class="cards">${shown.map(card).join('') || '<p class="empty">Nothing matches that combination.</p>'}</div>`;
}
// One row per boss page, for the Bosses table.
function bossRows() {
  return Object.keys(META)
    .filter(p => p.startsWith(TOP_BOSSES + '/') && p.split('/').length > 2)
    .map(p => {
      const m = META[p],
        q = kv(m.body);
      return {
        name: m.name,
        exp: p.split('/')[1],
        exact: (q['Exact damage taken (nwdb)'] || '').replace(/\*/g, ''),
        mit: q['Damage mitigation'] || '',
        weak: q['Weak to (guide)'] || '',
        tank: (m.body.match(/\*\*Your job as tank:\*\*\s*(.*)/) || [, ''])[1]
      };
    })
    .sort((a, b) => a.exp.localeCompare(b.exp) || a.name.localeCompare(b.name));
}
// Draw the Bosses page.
function viewBosses() {
  const rows = bossRows();
  const exps = [...new Set(rows.map(r => r.exp))].sort();
  const dmgs = ['Slash', 'Thrust', 'Strike', 'Fire', 'Ice', 'Nature', 'Lightning', 'Void', 'Arcane'];
  const shown = rows.filter(
    r =>
      (!bfilt.exp || r.exp === bfilt.exp) &&
      (!bfilt.dmg || (r.exact + r.weak).toLowerCase().includes(bfilt.dmg.toLowerCase()))
  );
  return `<h1>Boss browser</h1><p class="lede">${rows.length} bosses. Filter by expedition, or by what they take extra damage from.</p>
  <div class="filters" data-h="Filter bosses"><div class="frow"><span class="fl">Expedition</span>${['', ...exps].map(e => `<button class="chip ${bfilt.exp === e ? 'on' : ''}" data-bf="exp" data-v="${esc(e)}">${esc(label(e)) || 'All'}</button>`).join('')}</div>
  <div class="frow"><span class="fl">Weak to</span>${['', ...dmgs].map(d => `<button class="chip ${bfilt.dmg === d ? 'on' : ''}" data-bf="dmg" data-v="${d}">${d || 'All'}</button>`).join('')}</div></div>
  <div class="count">${shown.length} of ${rows.length}</div>
  <div class="tw"><table><thead><tr><th>Boss</th><th>Expedition</th><th>Exact damage taken</th><th>Mitigation</th><th>Your job as tank</th></tr></thead><tbody>
  ${shown.map(r => `<tr><td><a class="wl" href="#" data-note="${esc(r.name)}">${esc(r.name)}</a></td><td>${esc(label(r.exp))}</td><td>${esc(r.exact) || '&ndash;'}</td><td>${esc(r.mit) || '&ndash;'}</td><td class="small">${esc(r.tank)}</td></tr>`).join('')}
  </tbody></table></div>`;
}

/* ---------- search ---------- */
function search(q) {
  q = q.trim().toLowerCase();
  if (!q) return null;
  const hits = [];
  for (const p in META) {
    const m = META[p];
    const inName = m.name.toLowerCase().includes(q);
    const idx = m.body.toLowerCase().indexOf(q);
    if (!inName && idx < 0) continue;
    let snip = '';
    if (idx >= 0) {
      const s = Math.max(0, idx - 70),
        e = Math.min(m.body.length, idx + 130);
      snip = m.body
        .slice(s, e)
        .replace(/\n/g, ' ')
        .replace(/:?-{3,}:?/g, ' ')
        .replace(/\s*\|[\s|]*/g, ' · ')
        .replace(/\s{2,}/g, ' ');
    }
    hits.push({ m, p, score: inName ? 0 : 1, snip });
  }
  hits.sort((a, b) => a.score - b.score || a.m.name.localeCompare(b.m.name));
  return (
    `<h1>Search</h1><p class="lede">${hits.length} page${hits.length === 1 ? '' : 's'} mentioning &ldquo;${esc(q)}&rdquo;</p>` +
    hits
      .slice(0, 80)
      .map(
        h => `<div class="hit" data-note="${esc(h.m.name)}"><div class="hp">${esc(sectionOf(h.p))}</div>
      <div class="ct">${esc(h.m.name)}</div><div class="cs">${inline(h.snip)}</div></div>`
      )
      .join('')
  );
}

/* ---------- render a note ---------- */
function siblings(path) {
  const dir = path.split('/').slice(0, -1).join('/');
  return Object.keys(META)
    .filter(p => p.split('/').slice(0, -1).join('/') === dir)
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
function bannerNext(md, from) {
  const d = from || new Date(),
    [m, dd] = md.split('-').map(Number);
  let t = new Date(d.getFullYear(), m - 1, dd);
  if (t < new Date(d.getFullYear(), d.getMonth(), d.getDate())) t = new Date(d.getFullYear() + 1, m - 1, dd);
  return t;
}
const bannerDays = t => Math.max(0, Math.ceil((t - new Date(new Date().toDateString())) / 864e5));
const bannerDate = t => t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
// Falling bits (snow, petals, leaves ...) placed at fixed spots so the scene looks the same on every visit.
function bannerFall(shape, colours, n) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 97) % 1200,
      y = (i * 53) % 300,
      s = 0.6 + ((i * 37) % 10) / 10,
      c = colours[i % colours.length],
      dur = 9 + ((i * 7) % 9),
      del = -((i * 3) % 17);
    h += `<g class="bnfall" style="animation-duration:${dur}s;animation-delay:${del}s"><g transform="translate(${x} ${y}) scale(${s})">${shape.replace(/COL/g, c)}</g></g>`;
  }
  return h;
}
// Extra detail for each banner scene, as [back layer, front layer]. Back: distant hills and glows. Front: buildings with lit windows, fog. Kept mostly on
// the right, so the words on the left stay easy to read.
function bannerExtra(k) {
  const id = n => `${n}-${k}`;
  const glow = (x, y, r, c, o) =>
    `<defs><radialGradient id="${id('glow' + x)}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id('glow' + x)})"/>`;
  const fog = (y, c, o) =>
    `<g class="bnfog"><path d="M-200 ${y} C0 ${y - 14} 200 ${y + 10} 400 ${y} S800 ${y - 12} 1000 ${y} S1300 ${y + 8} 1400 ${y} V${y + 26} H-200Z" fill="${c}" opacity="${o}"/></g>`;
  const hills = (pts, c) => `<path d="M0 300 ${pts} L1200 300Z" fill="${c}"/>`;
  // a little house: x, y = bottom-left; w, h = size; roof and wall colours; lit = window colour
  const house = (x, y, w, h, wall, roof, lit, snow) =>
    `<g><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}"/><path d="M${x - 6} ${y - h} L${x + w / 2} ${y - h - w * 0.55} L${x + w + 6} ${y - h}Z" fill="${roof}"/>` +
    (snow ? `<path d="M${x - 6} ${y - h} L${x + w / 2} ${y - h - w * 0.55} L${x + w + 6} ${y - h} L${x + w + 2} ${y - h + 4} L${x + w / 2} ${y - h - w * 0.55 + 6} L${x - 2} ${y - h + 4}Z" fill="#f2fbff"/>` : '') +
    `<rect x="${x + w * 0.2}" y="${y - h * 0.62}" width="${w * 0.22}" height="${h * 0.26}" fill="${lit}"/><rect x="${x + w * 0.58}" y="${y - h * 0.62}" width="${w * 0.22}" height="${h * 0.26}" fill="${lit}"/>` +
    `<rect x="${x + w * 0.4}" y="${y - h * 0.3}" width="${w * 0.2}" height="${h * 0.3}" fill="${roof}"/></g>`;
  const birds = (list, c) => list.map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-10 0 Q-5 -6 0 0 Q5 -6 10 0" stroke="${c}" stroke-width="2" fill="none"/>`).join('');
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
      [[660, 246, 120, 40], [800, 246, 150, 60], [970, 246, 110, 36]].map(([x, y, w, h]) => `<g fill="#160404"><rect x="${x + 10}" y="${y - h}" width="${w - 20}" height="${h}"/><path d="M${x - 14} ${y - h} Q${x + w / 2} ${y - h - 26} ${x + w + 14} ${y - h} Q${x + w / 2} ${y - h - 10} ${x - 14} ${y - h}Z"/><path d="M${x} ${y - h - 22} Q${x + w / 2} ${y - h - 44} ${x + w} ${y - h - 22} Q${x + w / 2} ${y - h - 32} ${x} ${y - h - 22}Z"/></g>` + [0.25, 0.5, 0.75].map(f => `<rect x="${x + w * f - 5}" y="${y - h * 0.7}" width="10" height="14" fill="#ffb347" opacity=".85"/>`).join('')).join('') +
      [0, 1, 2, 3].map(i => `<g transform="translate(${680 + i * 110} ${150 + (i % 2) * 14}) scale(.6)"><line y1="-30" y2="0" stroke="#e8b04a" stroke-width="2"/><ellipse cy="22" rx="20" ry="24" fill="#c92a1e"/></g>`).join('') +
      glow(820, 70, 60, '#ffd166', 0.3)
    ],
    spring: () => [
      glow(1000, 80, 140, '#fff6dc', 0.5) +
      hills('L0 220 C200 196 380 210 560 196 S900 182 1200 200', '#c3e2b4'),
      house(700, 232, 60, 36, '#f4ead8', '#b85c5c', '#ffd27a', false) + `<rect x="752" y="186" width="10" height="20" fill="#8a4040"/>` +
      `<path d="M640 240 Q700 232 760 240" stroke="#a87a5a" stroke-width="3" fill="none"/>` +
      [[600, 150], [640, 120], [820, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0 C-10 -12 -18 -2 -8 4Z M0 0 C10 -12 18 -2 8 4Z" fill="#f4a8c4"/><path d="M0 -4 V6" stroke="#5a3a4a" stroke-width="2"/></g>`).join('') +
      Array.from({ length: 22 }, (_, i) => `<circle cx="${560 + ((i * 53) % 400)}" cy="${250 + ((i * 17) % 40)}" r="3" fill="${['#ffd166', '#ffffff', '#f7a8c4'][i % 3]}"/>`).join('')
    ],
    summer: () => [
      glow(880, 250, 240, '#ffd27a', 0.4),
      // striped festival tents with lit doorways, bunting between them
      [[620, 262, 110, 80, '#e85d4a'], [760, 262, 90, 64, '#2a9d8f'], [1000, 262, 120, 86, '#e9c46a']].map(([x, y, w, h, c]) => `<g><path d="M${x} ${y} L${x + w / 2} ${y - h} L${x + w} ${y}Z" fill="${c}"/>` + [0.2, 0.4, 0.6, 0.8].map(f => `<path d="M${x + w / 2} ${y - h} L${x + w * f} ${y}" stroke="#fff" stroke-width="5" opacity=".35"/>`).join('') + `<path d="M${x + w / 2 - 12} ${y} L${x + w / 2} ${y - 30} L${x + w / 2 + 12} ${y}Z" fill="#ffcf6e"/><path d="M${x + w / 2} ${y - h} v-16 l14 6 -14 6" fill="${c}" stroke="#2b1630" stroke-width="1.5"/></g>`).join('') +
      `<path d="M675 190 Q745 214 805 204" stroke="#2b1630" stroke-width="1.5" fill="none"/>` + [690, 710, 730, 750, 770, 790].map((x, i) => `<path d="M${x} ${198 + Math.sin(i) * 4} l6 12 l6 -12z" fill="${['#ffd166', '#ef476f', '#06d6a0'][i % 3]}"/>`).join('') +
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
  return (E[k] || E.none)(); // [behind the scene, in front of the scene]
}
// The SVG scene for a season key (or 'none' for the Nighthaven look).
function bannerScene(k) {
  const stars = n =>
    Array.from({ length: n }, (_, i) => `<circle cx="${(i * 131) % 1200}" cy="${(i * 71) % 170}" r="${i % 3 ? 0.9 : 1.6}" fill="#fff" opacity="${0.35 + (i % 4) * 0.15}"/>`).join('');
  const pine = (x, y, s, c) =>
    `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 0 L-16 34 H-6 L-22 62 H-8 L-28 96 H28 L8 62 H22 L6 34 H16 Z M-4 96 h8 v14 h-8z"/>`;
  const sky = (a, b, c) =>
    `<defs><linearGradient id="bnsky-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#bnsky-${k})"/>`;  // the id includes the season so several banners on one page don't share a sky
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
      [0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${720 + i * 80} ${40 + (i % 2) * 30})"><line y1="-40" y2="0" stroke="#e8b04a" stroke-width="1.5"/><ellipse cy="22" rx="20" ry="24" fill="#e33a2a"/><rect x="-8" y="-4" width="16" height="6" fill="#e8b04a"/><rect x="-8" y="44" width="16" height="6" fill="#e8b04a"/><line y1="50" y2="66" stroke="#e8b04a"/></g>`).join('') +
      [[200, 70], [420, 50], [560, 100]].map(([x, y]) => `<g transform="translate(${x} ${y})" stroke="#f5c96a" stroke-width="2" opacity=".7">${Array.from({ length: 12 }, (_, i) => `<line x2="${Math.cos(i * 0.52) * 34}" y2="${Math.sin(i * 0.52) * 34}"/>`).join('')}</g>`).join('') +
      `<path d="M0 250 L120 230 L200 240 L320 215 L420 238 L560 220 L700 246 L860 225 L1000 240 L1200 222 V300 H0Z" fill="#1d0505"/>`,
    spring: () =>
      sky('#f6c8d6', '#fbe3ea', '#fff4e8') +
      `<circle cx="1000" cy="80" r="40" fill="#fff6dc" opacity=".9"/>` +
      `<path d="M0 240 C200 210 360 230 560 215 S940 200 1200 222 V300 H0Z" fill="#a9d39a"/><path d="M0 268 C260 250 520 262 760 252 S1060 248 1200 256 V300 H0Z" fill="#8cc27e"/>` +
      `<path d="M1200 0 C1080 40 1010 90 960 160 M1100 30 C1060 70 1060 100 1080 130 M1020 110 C980 120 950 150 940 180" stroke="#6b4a3a" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      Array.from({ length: 30 }, (_, i) => `<circle cx="${940 + ((i * 47) % 260)}" cy="${10 + ((i * 29) % 170)}" r="${10 + (i % 4) * 4}" fill="${i % 2 ? '#f7a8c4' : '#fbd0de'}" opacity=".9"/>`).join('') +
      bannerFall('<ellipse rx="4" ry="2.4" fill="COL"/>', ['#f7a8c4', '#fde1ea'], 45),
    summer: () =>
      sky('#3b1d4a', '#c4583a', '#f4b25c') +
      `<circle cx="880" cy="250" r="110" fill="#ffd27a" opacity=".85"/>` +
      `<path d="M0 40 Q300 80 600 40 T1200 40" stroke="#2b1630" stroke-width="2" fill="none"/>` +
      Array.from({ length: 14 }, (_, i) => `<circle cx="${40 + i * 86}" cy="${48 + Math.sin(i / 2.2) * 18}" r="8" fill="${['#ffd166', '#ef476f', '#06d6a0', '#ffb703'][i % 4]}"/>`).join('') +
      `<path d="M0 260 L80 200 L160 260 Z M150 260 L250 180 L350 260 Z M880 260 L980 190 L1080 260 Z M1040 260 L1120 210 L1200 260 Z" fill="#2b1630"/><rect y="258" width="1200" height="42" fill="#2b1630"/>`,
    hallow: () =>
      sky('#0b0614', '#1f0f33', '#3a1a3f') + stars(40) +
      `<circle cx="960" cy="110" r="70" fill="#f3e6c4"/><circle cx="985" cy="95" r="70" fill="#1f0f33" opacity=".15"/>` +
      `<path d="M120 300 C130 220 110 170 70 130 M115 230 C150 190 190 180 220 150 M100 190 C70 170 40 175 20 160" stroke="#0a0510" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      [[700, 80], [760, 120], [830, 70], [1100, 160]].map(([x, y]) => `<path transform="translate(${x} ${y})" fill="#0a0510" d="M0 0 C-8 -10 -20 -10 -28 -2 C-20 -4 -14 0 -10 6 C-6 2 -2 2 0 6 C2 2 6 2 10 6 C14 0 20 -4 28 -2 C20 -10 8 -10 0 0Z"/>`).join('') +
      `<path d="M0 262 H1200 V300 H0Z" fill="#0a0510"/>` +
      [300, 360, 420, 520].map((x, i) => `<path transform="translate(${x} ${246 - i % 2 * 6})" d="M0 16 V0 A14 14 0 0 1 28 0 V16Z" fill="#160b22"/>`).join('') +
      `<rect y="215" width="1200" height="60" fill="#c9b6e8" opacity=".08"/>`,
    harvest: () =>
      sky('#2a1408', '#7a3a12', '#d9852f') +
      `<circle cx="760" cy="110" r="64" fill="#ffb347" opacity=".9"/>` +
      `<path d="M0 220 C260 190 500 215 760 196 S1100 186 1200 200 V300 H0Z" fill="#5c3410"/><path d="M0 250 C300 232 640 252 940 236 S1150 236 1200 240 V300 H0Z" fill="#3e2109"/>` +
      Array.from({ length: 18 }, (_, i) => `<path transform="translate(${30 + i * 66} ${238 + (i % 3) * 6})" d="M0 0 V-26 M-6 -18 L0 -26 L6 -18" stroke="#e0a446" stroke-width="2" fill="none"/>`).join('') +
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
  const [back, front] = bannerExtra(k);
  let base = (S[k] || S.none)();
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
    k = cur ? cur.k : 'none',
    [title, line] = BANNER_TXT[k] || BANNER_TXT.none;
  const now = new Date();
  let chips = '';
  if (cur) {
    const end = bannerNext(cur.to, now),
      left = bannerDays(end);
    chips += `<span class="bnchip">Until ${bannerDate(end)}${left ? ` &middot; ${left} day${left === 1 ? '' : 's'} left` : ' &middot; last day'}</span>`;
  }
  const next = all
    .filter(s => !cur || s.k !== cur.k)
    .map(s => ({ s, t: bannerNext(s.from, now) }))
    .sort((a, b) => a.t - b.t)[0];
  if (next) chips += `<span class="bnchip dim">Next: ${esc(next.s.n)} in ${bannerDays(next.t)} days</span>`;
  // your own picture (nw-site/banners/<season>.webp, e.g. winter.webp or none.webp) goes over the drawn scene; if the file isn't there it quietly removes itself
  const pic = `<img class="bnimg" src="banners/${k}.webp" alt="" loading="lazy" onerror="this.remove()">`;
  return `<div class="banner bn-${k}${bannerFirstVisit() ? ' bnwelcome' : ''}">${bannerScene(k)}${pic}${closeRing()}<div class="bntext">
    <span class="bnkick">${cur ? 'Seasonal look' : 'Season 10'}</span>
    <h2 class="bntitle">${esc(title)}</h2>
    <p class="bnline">${esc(line)}</p>
    <div class="bnchips">${chips}</div>
  </div></div>`;
}

/* ---------- server-close countdown ring (top right of the home banner) ---------- */
// Ring that empties from Nighthaven's release (13 Oct 2025) to the servers closing (31 Jan 2027).
function closeRing() {
  const start = Date.UTC(2025, 9, 13),
    end = Date.UTC(2027, 0, 31),
    now = Date.now();
  const days = Math.max(0, Math.ceil((end - now) / 864e5));
  const frac = Math.min(1, Math.max(0, (end - now) / (end - start)));
  const r = 30,
    c = 2 * Math.PI * r;
  return `<div class="closering" title="New World: Aeternum's servers close on 31 January 2027"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${r}" class="cr-bg"/><circle cx="36" cy="36" r="${r}" class="cr-fg" stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 36 36)"/></svg><div class="cr-txt"><b>${days}</b><span>${days === 1 ? 'day' : 'days'}</span></div><div class="cr-cap">until servers close</div></div>`;
}
// True only the first time the home page is shown in this browser tab, so the banner fades in once.
function bannerFirstVisit() {
  try {
    if (sessionStorage.getItem('nw_bnseen')) return false;
    sessionStorage.setItem('nw_bnseen', '1');
    return true;
  } catch (e) {
    return false;
  }
}

/* ---------- boss pages: a coloured strip with the boss's weaknesses as badges ---------- */
const DMG_COL = {
  slash: '#c9ced6', thrust: '#d9a441', strike: '#b08a62', fire: '#e8673a', ice: '#7cc7e8',
  nature: '#6abf69', lightning: '#f2d14a', void: '#9b6bd6', arcane: '#6f8bff', corruption: '#b04a8a'
};
// The strip shown above a boss note (empty for other pages).
function bossStrip(p, m) {
  if (!p.startsWith(TOP_BOSSES + '/') || p.split('/').length < 3) return '';
  const q = kv(m.body),
    plain = t => stripTags(inline(String(t || ''))).replace(/\*\*/g, '').trim();
  const weak = plain(q['Weak to (guide)'])
    .replace(/\(.*?\)/g, '')
    .split(/,|\band\b/)
    .map(x => x.trim())
    .filter(x => DMG_COL[x.toLowerCase()]);
  const col = weak.length ? DMG_COL[weak[0].toLowerCase()] : 'var(--gold)';
  const facts = [
    ['Expedition', plain(q.Expedition).replace(/\(.*?\)/, '').trim()],
    ['Type', plain(q['Type (guide)'])],
    ['Level', plain(q['Level (normal)'])]
  ].filter(([, v]) => v && !/not shown/i.test(v));
  return `<div class="bossstrip" style="--boss:${col}"><div class="bsweak"><span class="bslab">Weak to</span>${weak.length ? weak.map(w => `<span class="dmgb" style="--dmg:${DMG_COL[w.toLowerCase()]}">${esc(w)}</span>`).join('') : '<span class="dimtx">not known</span>'}</div><div class="bsfacts">${facts.map(([k, v]) => `<span><b>${k}</b> ${esc(v)}</span>`).join('')}</div></div>`;
}

/* ---------- build browser cards: role colour and the build's two weapons ---------- */
const ROLE_COL = { tank: '#5b8def', bruiser: '#e8823a', melee: '#d9534f', ranged: '#6abf69', healer: '#4fc3a1', caster: '#9b6bd6' };
const WEAP_PIC = {};
// A picture for a weapon type (a top crafted item of that type), from the item sprite sheets.
function weaponPic(tag) {
  if (!ITEMDB) return '';
  const t = tag === 'sword-and-shield' ? 'Sword' : tag.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  if (!(t in WEAP_PIC)) {
    const l = ITEMDB.items.filter(i => i.s === 'Weapon' && i.t && i.t.toLowerCase() === t.toLowerCase() && i.x >= 0);
    const best = l.filter(i => i.r === 'Crafting').sort((a, b) => b.g - a.g)[0] || l.sort((a, b) => b.g - a.g)[0];
    WEAP_PIC[t] = best ? itemIcon(best, 30).replace('class="iic', `title="${esc(t)}" class="iic`) : '';
  }
  return WEAP_PIC[t];
}

function homeHero() {
  const days = Math.ceil((Date.UTC(2027, 0, 31) - Date.now()) / 864e5);
  const end =
    days > 1
      ? `Season 10 Nighthaven is the last season. The servers close on 31 January 2027, ${days} days from now.`
      : days === 1
        ? 'The servers close tomorrow, 31 January 2027.'
        : 'The servers closed on 31 January 2027. This vault stays up as a record.';
  const again = recent
    .filter(n => NAMES[n] && n !== ((typeof SITE !== 'undefined' && SITE.start) || 'New World Home'))
    .slice(0, 5);
  return `<section class="hero">
    ${seasonBanner()}
    <h1>Azoth Vault</h1>
    <p class="sub">Builds, bosses, raids and gear for Season 10, worked out from the game's own data.</p>
    <p class="end">${end}</p>
    <div class="tools">
      <button class="tool" data-view="items">${ui('items', 'ti')}<b>Find an item</b><span>Search every weapon, armour piece and perk.</span></button>
      <button class="tool" data-view="gear">${ui('gear', 'ti')}<b>Build a loadout</b><span>Plan gear, perks and attributes, then share it.</span></button>
      <button class="tool" data-view="calc">${ui('calc', 'ti')}<b>Work out damage</b><span>Real hits and health for your build, against raid bosses too.</span></button>
      <button class="tool" data-view="craft">${ui('recipe', 'ti')}<b>Look up a recipe</b><span>Every recipe, with a shopping list.</span></button>
    </div>
    ${again.length ? `<p class="again">Carry on reading: ${again.map(n => `<a href="#" data-note="${esc(n)}">${esc(n)}</a>`).join('')}</p>` : ''}
  </section>`;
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
  } catch (e) {}
  backState();
}
// The site's Back button.
function goBack() {
  if (history.state && history.state.nwd > 0) history.back();
  else {
    const p = hist.pop();
    if (p) p.kind === 'note' ? openNote(p.name, false) : openView(p.v, false);
  }
}
// Enable or disable the Back button.
function backState() {
  const b = document.getElementById('back');
  if (!b) return;
  const can = (history.state && history.state.nwd > 0) || hist.length > 0;
  b.disabled = !can;
  b.title = can
    ? "Back to the previous page (or use your browser's Back button)"
    : 'Nothing to go back to yet';
}
// Open whatever the #address points at (a page, a view, a shared loadout, a recipe ...).
function routeHash(h) {
  if (h.startsWith('craft=')) {
    CQ.sel = decodeURIComponent(h.slice(6));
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
      'tslevel'
    ].includes(h)
  ) {
    openView(h, false);
    return true;
  }
  const hit = Object.keys(NAMES).find(n => slug(n) === h);
  if (hit) {
    openNote(hit, false);
    return true;
  }
  return false;
}
window.addEventListener('popstate', e => {
  if (typeof NAMES === 'undefined' || !Object.keys(NAMES).length) return;
  const st = e.state;
  if (st && st.nw) {
    if (hist.length) hist.pop();
    st.kind === 'note' ? openNote(st.name, false) : openView(st.v, false);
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
    if (a && gm.some(x => x.contains(a))) a.blur();
    gm.forEach(x => x.isConnected && x.remove());
  } finally {
    GM_CLOSING = false;
  }
}
// Show a vault page.
function openNote(name, push = true) {
  closeGModal(); // close the builder's slot popup when leaving
  const p = NAMES[name];
  if (!p) return;
  if (push && current && current.kind === 'note' && current.name === name) push = false; // clicking the page you're on isn't a new step
  if (push && current) hist.push(current);
  current = { kind: 'note', name };
  recent = [name, ...recent.filter(n => n !== name)].slice(0, 12);
  LS.set('nw_recent', recent);
  const m = META[p],
    pinned = pins.includes(name);
  if (
    /Game Data\/|Housing\//.test(p) &&
    typeof loadCrafting === 'function' &&
    typeof CR !== 'undefined' &&
    !CR
  )
    loadCrafting().then(() => {
      if (current && current.kind === 'note' && current.name === name) openNote(name, false);
    });
  const sib = siblings(p),
    ix = sib.indexOf(p);
  const prev = ix > 0 ? META[sib[ix - 1]].name : null,
    next = ix < sib.length - 1 ? META[sib[ix + 1]].name : null;
  const heads = [...m.body.matchAll(/^##\s+(.*)$/gm)].map(x => x[1]);
  const toc =
    heads.length > 2
      ? `<aside class="toc"><div class="tl">On this page</div>${heads.map(h => `<a href="#" data-anchor="${esc(slug(h))}">${inline(h)}</a>`).join('')}</aside>`
      : '';
  const homeName =
    typeof SITE !== 'undefined' && SITE.start && NAMES[SITE.start] ? SITE.start : 'New World Home';
  const isHome = name === homeName;
  document.getElementById('main').classList.toggle('home', isHome);
  document.getElementById('main').innerHTML =
    (isHome ? homeHero() : '') +
    `<div class="crumb"><span>${esc(sectionOf(p))}${m.folder.includes('/') ? ' &rsaquo; ' + esc(label(m.folder.split('/').slice(1).join(' / '))) : ''}</span>
       ${typeof canWrite === 'function' && canWrite() ? (m.custom ? `<button class="pin" data-editpage="${esc(m.cid)}">&#9998; Edit</button>` : `<button class="pin" data-noteedit="${esc(name)}">&#9998; Edit</button>`) : ''}
       ${typeof edCanEdit === 'function' && edCanEdit(name) ? `<button class="pin" data-edsug="${esc(name)}">&#9998; Suggest a change</button>` : ''}
       ${typeof favBtn === 'function' ? favBtn('note', name, 'pin') : ''}</div>
     ${typeof editedBanner === 'function' ? editedBanner(name) : ''}
     <div class="cols">${toc}<article>${bossStrip(p, m)}${md(m.body)}
       <div class="pager">${prev ? `<button class="pg" data-note="${esc(prev)}">&larr; ${esc(label(prev))}</button>` : '<span></span>'}
         ${next ? `<button class="pg" data-note="${esc(next)}">${esc(label(next))} &rarr;</button>` : '<span></span>'}</div>
       ${m.custom && typeof canWrite === 'function' && canWrite() ? `<div class="addbar"><button class="mini" data-editpage="${esc(m.cid)}">&#9998; Edit this page</button></div>` : ''}
       ${!m.custom && typeof addendumHTML === 'function' ? addendumHTML(name) : ''}
       ${m.source ? `<div class="srcline">Source: ${esc(m.source)}</div>` : ''}
       ${typeof talkSlot === 'function' && p.startsWith(TOP_BUILDS + '/') && /\n## Full loadout/.test('\n' + m.body) ? talkSlot('note:' + name, name) : ''}
       ${typeof openFeedback === 'function' && !isHome ? `<div class="fbline">Spotted something wrong or out of date on this page? <a href="#" data-fbopen="problem">Report it</a> &middot; <a href="#" data-fbopen="idea">Suggest an idea</a></div>` : ''}</article></div>`;
  window.scrollTo(0, 0);
  navWrite('#' + slug(name), { kind: 'note', name }, push);
  const pb0 = document.querySelector('.crumb .pin');
  if (pb0) pb0.style.marginLeft = 'auto';
  if (!isHome && heads.length > 2) foldSections(document.querySelector('#main article'));
  if (typeof talkMount === 'function') talkMount(document.getElementById('main'));
}
/* pages with an "On this page" list: each ## section folds shut, click its heading to open it */
function foldSections(art) {
  if (!art) return;
  let body = null,
    n = 0;
  for (const el of [...art.children]) {
    if (el.matches('.pager,.addbar,.mine,.srcline,.fbline,.talk')) break;
    if (el.tagName === 'H2') {
      const sec = document.createElement('section');
      sec.className = 'sec';
      body = document.createElement('div');
      body.className = 'secb';
      body.setAttribute('hidden', 'until-found');
      el.before(sec);
      sec.append(el, body);
      el.classList.add('sech');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-expanded', 'false');
      body.addEventListener('beforematch', () => openSec(sec, true)); // the browser's own find (Ctrl+F) opens the section it finds text in
      n++;
      continue;
    }
    if (body) body.append(el);
  }
  if (!n) return;
  art.querySelectorAll('section.sec').forEach(sec => {
    const b = sec.querySelector('.secb');
    const c =
      b.querySelectorAll('tbody tr').length ||
      b.querySelectorAll(':scope > ul > li, :scope > ol > li').length;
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
    b = sec.querySelector('.secb');
  if (sec.dataset && sec.dataset.gf) {
    try {
      const st = JSON.parse(localStorage.getItem('nw_gearfold') || '{}');
      st[sec.dataset.gf] = !!o;
      localStorage.setItem('nw_gearfold', JSON.stringify(st));
    } catch (e) {}
  }
  if (o) b.removeAttribute('hidden');
  else b.setAttribute('hidden', 'until-found');
  sec.classList.toggle('open', o);
  h.setAttribute('aria-expanded', o);
  const all = document.querySelector('[data-secall]');
  if (all) {
    const any = [...document.querySelectorAll('section.sec')].some(s => !s.classList.contains('open'));
    all.textContent = any ? 'Open all sections' : 'Close all sections';
  }
}
// Show one of the site's own pages (builder, calculator, admin ...).
function openView(v, push = true) {
  closeGModal(); // close the builder's slot popup when leaving
  if (v === 'review') v = 'admin';
  // editors (not the owner) get an Admin page with one section: suggesting changes in their area
  if (
    v === 'admin' &&
    typeof ED !== 'undefined' &&
    !(typeof OWNER !== 'undefined' && OWNER && OWNER.owner) &&
    (ED.roles.length || ED.loading)
  )
    v = 'editor';
  const same = current && current.kind === 'view' && current.v === v; // a re-render of the page you're on keeps your scroll position
  if (push && same) push = false;
  if (push && current) hist.push(current);
  current = { kind: 'view', v };
  document.getElementById('main').classList.remove('home');
  document.getElementById('main').innerHTML =
    v === 'builds'
      ? viewBuilds()
      : v === 'calc'
        ? viewCalc()
        : v === 'gear'
          ? viewGear()
          : v === 'items'
            ? viewItems()
            : v === 'myloadouts'
              ? viewMyLo()
              : v === 'admin'
                ? viewReview()
                : v === 'craft'
                  ? viewCraft()
                  : v === 'weight'
                    ? viewWeight()
                    : v === 'trophyplanner'
                      ? viewTrophies()
                      : v === 'favs'
                        ? viewFavs()
                        : v === 'feedback'
                          ? viewFeedback()
                          : v === 'editor'
                            ? viewEditor()
                            : v === 'changelog'
                              ? viewChangelog()
                              : v === 'tslevel'
                                ? viewTS()
                                : viewBosses();
  if (v === 'items') itemsEvents();
  if (v === 'calc') calcEvents();
  if (v === 'gear') gearEvents();
  if (v === 'myloadouts') myLoEvents();
  if (v === 'admin') reviewEvents();
  if (v === 'craft') craftEvents();
  if (v === 'weight') weightEvents();
  if (v === 'trophyplanner') trophyEvents();
  if (v === 'favs') favsEvents();
  if (v === 'feedback') feedbackEvents();
  if (v === 'editor') editorEvents();
  if (v === 'tslevel') tsEvents();
  if (!same) window.scrollTo(0, 0);
  navWrite('#' + v, { kind: 'view', v }, push);
  const c = document.getElementById('clearf');
  if (c)
    c.onclick = () => {
      filt = { role: new Set(), mode: new Set(), weapon: new Set() };
      openView('builds', false);
    };
}

/* ---------- copies: a site running from another address says where the original is, and tells the helper ---------- */
const AZV_MARK = 'azv-2ue53jgfm6';
(function () {
  const h = location.hostname.toLowerCase();
  const ok =
    h === 'azothvault.com' ||
    h === 'www.azothvault.com' ||
    h === 'project-azoth-vault.pages.dev' ||
    h.endsWith('.project-azoth-vault.pages.dev') ||
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '[::1]' ||
    h === 'noxieproxie.github.io';
  if (ok) return;
  try {
    if (location.protocol.startsWith('http'))
      new Image().src =
        'https://nw-vault-helper.volatilenox64.workers.dev/seen?m=' + AZV_MARK + '&t=' + Date.now();
  } catch (e) {}
  const show = () => {
    if (document.getElementById('azvcopy')) return;
    const d = document.createElement('div');
    d.id = 'azvcopy';
    d.innerHTML =
      'This is a copy of <b>Azoth Vault</b>. The original, kept up to date, is at <a href="https://azothvault.com/" rel="noopener">azothvault.com</a>';
    d.style.cssText =
      'position:fixed;left:0;right:0;bottom:0;z-index:300;background:#d9a84e;color:#111;font:600 15px/1.4 system-ui,sans-serif;padding:10px 16px;text-align:center';
    d.querySelector('a').style.cssText = 'color:#111;text-decoration:underline';
    document.body.appendChild(d);
  };
  document.body ? show() : addEventListener('DOMContentLoaded', show);
})();

/* ---------- phones: the Menu button ---------- */
function setNav(open) {
  document.body.classList.toggle('navopen', open);
  const b = document.getElementById('navbtn');
  if (b) b.setAttribute('aria-expanded', open);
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
  const b = document.createElement('button');
  b.id = 'navbtn';
  b.type = 'button';
  b.setAttribute('aria-controls', 'topnav');
  b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<span class="bars" aria-hidden="true"></span>Menu';
  b.onclick = e => {
    e.stopPropagation();
    setNav(!document.body.classList.contains('navopen'));
  };
  const acct = document.getElementById('acct');
  bar.insertBefore(b, acct || null);
  const q = document.getElementById('q');
  if (q && matchMedia('(pointer:coarse)').matches) q.placeholder = 'Search everything…';
  addEventListener('popstate', () => setNav(false));
  if (q) q.addEventListener('focus', () => setNav(false));
})();
/* phones: hover text (gem names and so on) shows on tap */
document.addEventListener(
  'click',
  e => {
    document.querySelectorAll('.taptip').forEach(x => x.remove());
    if (!matchMedia('(hover:none)').matches) return;
    const t = e.target.closest('.gci[title]');
    if (!t) return;
    const tip = document.createElement('div');
    tip.className = 'taptip';
    tip.textContent = t.getAttribute('title');
    document.body.appendChild(tip);
    const r = t.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top > h + 16 ? r.top - h - 8 : r.bottom + 8) + 'px';
    setTimeout(() => tip.remove(), 4000);
  },
  true
);
addEventListener('scroll', () => document.querySelectorAll('.taptip').forEach(x => x.remove()), {
  passive: true
});

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const dd = e.target.closest('.drop > .nb');
  if (dd) {
    const d = dd.parentElement;
    const was = d.classList.contains('open');
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    if (!was) {
      d.classList.add('open');
      const hb = document.querySelector('header').getBoundingClientRect().bottom;
      document.documentElement.style.setProperty('--hdr', Math.round(hb) + 'px');
      // open the section that holds the page you're reading, and mark that page
      d.querySelectorAll('.mi.cur').forEach(x => x.classList.remove('cur'));
      const cn = current && current.kind === 'note' ? current.name : '';
      const here = cn ? [...d.querySelectorAll('.mi[data-note]')].find(x => x.dataset.note === cn) : null;
      d.querySelectorAll('.fold').forEach(f => {
        const o = !!(here && f.contains(here));
        f.classList.toggle('open', o);
        f.firstElementChild.setAttribute('aria-expanded', o);
      });
      if (here) {
        here.classList.add('cur');
        here.scrollIntoView({ block: 'nearest' });
      }
    }
    e.stopPropagation();
    return;
  }
  const tg = e.target.closest('.mh.tg');
  if (tg) {
    const f = tg.parentElement;
    const o = !f.classList.contains('open');
    // one section open at a time, so a long menu never runs past the bottom of the screen
    if (o)
      f.parentElement.querySelectorAll(':scope > .fold.open').forEach(x => {
        x.classList.remove('open');
        x.firstElementChild.setAttribute('aria-expanded', 'false');
      });
    f.classList.toggle('open', o);
    tg.setAttribute('aria-expanded', o);
    e.stopPropagation();
    return;
  }
  if (!e.target.closest('.menu')) document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
  const pk = e.target.closest('[data-peek]');
  if (pk) {
    e.preventDefault();
    e.stopPropagation();
    if (typeof peekBuild === 'function') peekBuild(pk.dataset.peek);
    return;
  }
  const n = e.target.closest('[data-note]');
  if (n) {
    e.preventDefault();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    setNav(false);
    document.getElementById('q').value = '';
    openNote(n.dataset.note);
    return;
  }
  const v = e.target.closest('[data-view]');
  if (v) {
    e.preventDefault();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    setNav(false);
    openView(v.dataset.view);
    return;
  }
  const f = e.target.closest('[data-f]');
  if (f) {
    const k = f.dataset.f,
      val = f.dataset.v;
    filt[k].has(val) ? filt[k].delete(val) : filt[k].add(val);
    openView('builds', false);
    return;
  }
  const b = e.target.closest('[data-bf]');
  if (b) {
    bfilt[b.dataset.bf] = bfilt[b.dataset.bf] === b.dataset.v ? '' : b.dataset.v;
    openView('bosses', false);
    return;
  }
  const sh = e.target.closest('.sech');
  if (sh) {
    openSec(sh.parentElement, !sh.parentElement.classList.contains('open'));
    return;
  }
  const sa = e.target.closest('[data-secall]');
  if (sa) {
    const o = sa.textContent.startsWith('Open');
    document.querySelectorAll('section.sec').forEach(s => openSec(s, o));
    return;
  }
  const a = e.target.closest('[data-anchor]');
  if (a) {
    e.preventDefault();
    const t = document.getElementById(a.dataset.anchor) || document.getElementById(slug(a.dataset.anchor));
    if (t) openSec(t.closest('section.sec'), true);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const np = e.target.closest('[data-newpage]');
  if (np) {
    e.preventDefault();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    openPageEditor(null);
    return;
  }
  const ep = e.target.closest('[data-editpage]');
  if (ep) {
    openPageEditor(ep.dataset.editpage);
    return;
  }
  const ae = e.target.closest('[data-addedit]');
  if (ae) {
    openAddendumEditor(ae.dataset.addedit);
    return;
  }
  const ne = e.target.closest('[data-noteedit]');
  if (ne) {
    openNoteEditor(ne.dataset.noteedit);
    return;
  }
  const so = e.target.closest('[data-showorig]');
  if (so) {
    const m = META[NAMES[so.dataset.showorig]];
    if (m && m.orig != null) {
      const art = document.querySelector('article');
      if (art)
        art.innerHTML =
          md(m.orig) +
          `<div class="addbar"><button class="mini" data-note="${esc(m.name)}">&larr; Back to my version</button></div>`;
    }
    return;
  }
  if (e.target.closest('#gearbtn')) {
    openPanel();
    return;
  }
  if (e.target.closest('#back')) {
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
document.addEventListener('keydown', e => {
  const typing =
    /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') ||
    (document.activeElement || {}).isContentEditable;
  if (e.key === '/' && !typing) {
    e.preventDefault();
    qEl.focus();
  }
  if (
    (e.key === 'Enter' || e.key === ' ') &&
    document.activeElement &&
    document.activeElement.classList.contains('sech')
  ) {
    e.preventDefault();
    const s = document.activeElement.parentElement;
    openSec(s, !s.classList.contains('open'));
  }
  if (e.key === 'Escape') {
    qEl.value = '';
    qEl.blur();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
  }
});
/* drag a folder or files onto the page */
['dragover', 'drop'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('drop', async e => {
  if (!(typeof canWrite === 'function' && canWrite()) || GHMODE) return;
  const items = [...(e.dataTransfer?.items || [])].map(i => i.webkitGetAsEntry?.()).filter(Boolean);
  if (!items.length) return;
  const obj = {};
  const walk = (entry, base = '') =>
    new Promise(res => {
      if (entry.isFile)
        entry.file(f => {
          if (f.name.toLowerCase().endsWith('.md'))
            f.text().then(t => {
              obj[base + f.name] = t;
              res();
            });
          else res();
        });
      else if (entry.isDirectory) {
        const rd = entry.createReader();
        rd.readEntries(async ents => {
          for (const en of ents) await walk(en, base + entry.name + '/');
          res();
        });
      } else res();
    });
  for (const it of items) await walk(it);
  const clean = {};
  Object.keys(obj).forEach(k => {
    const b = k.split('/');
    if (b.length > 1) b.shift();
    clean[b.join('/')] = obj[k];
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
    } catch (e) {
      return false;
    }
  };
  const fx = document.createElement('div');
  fx.id = 'bgfx';
  fx.innerHTML =
    '<div class="aur a1"></div><div class="aur a2"></div><div class="aur a3"></div><div class="g2"></div><div class="g1"></div><div class="dots"></div><div class="grain"></div><div class="vig"></div>';
  document.body.prepend(fx);
  document.body.classList.toggle('nofx', off());
  try {
    document.body.classList.toggle('fxforce', localStorage.getItem('nw_fx') === 'on');
  } catch (e) {}
  let x = -999,
    y = -999,
    raf = 0,
    card = null,
    cx = 0,
    cy = 0;
  const paint = () => {
    raf = 0;
    fx.style.setProperty('--mx', x + 'px');
    fx.style.setProperty('--my', y + 'px');
    if (x > -999) {
      fx.style.setProperty('--px', (x / innerWidth - 0.5).toFixed(3));
      fx.style.setProperty('--py', (y / innerHeight - 0.5).toFixed(3));
    }
    if (card) {
      card.style.setProperty('--cx', cx + 'px');
      card.style.setProperty('--cy', cy + 'px');
    }
  };
  document.addEventListener(
    'pointermove',
    e => {
      if (e.pointerType !== 'mouse' || document.body.classList.contains('nofx')) return;
      x = e.clientX;
      y = e.clientY;
      const c = e.target.closest && e.target.closest('.slot,.card,.callout,.tw,.lcard,.panel');
      card = c;
      if (c) {
        const r = c.getBoundingClientRect();
        cx = e.clientX - r.left;
        cy = e.clientY - r.top;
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
    } catch (e) {}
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
  const cv = document.createElement('canvas');
  cv.id = 'hdrfx';
  cv.setAttribute('aria-hidden', 'true');
  hdr.prepend(cv);
  const cx = cv.getContext('2d');
  let W = 0,
    H = 0,
    dpr = 1,
    P = [],
    kind = '',
    last = 0,
    run = true;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  const KINDS = {
    winter: {
      n: 1 / 14,
      make: p =>
        Object.assign(p, {
          r: 0.8 + Math.random() * 1.9,
          vy: 0.25 + Math.random() * 0.55,
          vx: 0,
          sw: Math.random() * 6.28,
          col: 'rgba(235,246,255,' + (0.45 + Math.random() * 0.45) + ')'
        }),
      draw: p => {
        cx.beginPath();
        cx.arc(p.x, p.y, p.r, 0, 6.283);
        cx.fillStyle = p.col;
        cx.fill();
      }
    },
    harvest: { n: 1 / 38, make: p => leaf(p, ['#c9682b', '#e0a446', '#9a4a1f', '#d98a3a']), draw: drawLeaf },
    hallow: { n: 1 / 40, make: p => leaf(p, ['#e2762a', '#b34a1c', '#7c3fb0', '#f0a040']), draw: drawLeaf },
    spring: {
      n: 1 / 34,
      make: p =>
        Object.assign(leaf(p, ['#f3b8cf', '#f7d3e2', '#e79ab9', '#fff0f5']), { s: 2.2 + Math.random() * 2 }),
      draw: drawLeaf
    },
    summer: {
      n: 1 / 40,
      up: true,
      make: p =>
        Object.assign(p, {
          r: 1 + Math.random() * 1.6,
          vy: -(0.08 + Math.random() * 0.2),
          vx: (Math.random() - 0.5) * 0.15,
          tw: Math.random() * 6.28,
          col: Math.random() < 0.6 ? '255,213,120' : '120,230,220'
        }),
      draw: p => {
        const a = 0.35 + 0.45 * Math.sin((p.tw += 0.05));
        const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, 'rgba(' + p.col + ',' + a + ')');
        g.addColorStop(1, 'rgba(' + p.col + ',0)');
        cx.fillStyle = g;
        cx.fillRect(p.x - p.r * 4, p.y - p.r * 4, p.r * 8, p.r * 8);
      }
    },
    lunar: {
      n: 1 / 36,
      up: true,
      make: p =>
        Object.assign(p, {
          r: 0.8 + Math.random() * 1.5,
          vy: -(0.15 + Math.random() * 0.35),
          vx: (Math.random() - 0.5) * 0.25,
          tw: Math.random() * 6.28,
          col: Math.random() < 0.5 ? '240,120,70' : '246,200,110'
        }),
      draw: p => {
        const a = 0.4 + 0.4 * Math.sin((p.tw += 0.08));
        cx.beginPath();
        cx.arc(p.x, p.y, p.r, 0, 6.283);
        cx.fillStyle = 'rgba(' + p.col + ',' + a + ')';
        cx.shadowColor = 'rgba(' + p.col + ',.8)';
        cx.shadowBlur = 6;
        cx.fill();
        cx.shadowBlur = 0;
      }
    },
    none: {
      n: 1 / 70,
      up: true,
      make: p =>
        Object.assign(p, {
          r: 0.7 + Math.random() * 1.1,
          vy: -(0.05 + Math.random() * 0.12),
          vx: (Math.random() - 0.5) * 0.1,
          tw: Math.random() * 6.28,
          col: '108,199,183'
        }),
      draw: p => {
        const a = 0.15 + 0.25 * Math.sin((p.tw += 0.03));
        cx.beginPath();
        cx.arc(p.x, p.y, p.r, 0, 6.283);
        cx.fillStyle = 'rgba(' + p.col + ',' + a + ')';
        cx.fill();
      }
    }
  };
  function leaf(p, cols) {
    return Object.assign(p, {
      s: 3 + Math.random() * 3,
      vy: 0.35 + Math.random() * 0.5,
      vx: 0.15 + Math.random() * 0.35,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.05,
      sw: Math.random() * 6.28,
      col: cols[(Math.random() * cols.length) | 0]
    });
  }
  function drawLeaf(p) {
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.rot);
    cx.scale(1, Math.abs(Math.cos(p.sw * 0.7)) * 0.6 + 0.4);
    const s = p.s;
    cx.beginPath();
    cx.moveTo(-s, 0);
    cx.quadraticCurveTo(0, -s * 0.75, s, 0);
    cx.quadraticCurveTo(0, s * 0.75, -s, 0);
    cx.fillStyle = p.col;
    cx.globalAlpha = 0.85;
    cx.fill();
    if (s > 3) {
      cx.beginPath();
      cx.moveTo(-s * 1.25, 0);
      cx.lineTo(s * 0.8, 0);
      cx.strokeStyle = 'rgba(0,0,0,.25)';
      cx.lineWidth = 0.6;
      cx.stroke();
    }
    cx.globalAlpha = 1;
    cx.restore();
  }
  function size() {
    const r = hdr.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function reset() {
    const k = KINDS[kind];
    const n = Math.round(Math.min(90, W * k.n));
    P = [];
    for (let i = 0; i < n; i++) {
      const p = { x: Math.random() * W, y: Math.random() * H };
      k.make(p);
      P.push(p);
    }
  }
  function off() {
    return (
      document.body.classList.contains('nofx') ||
      (reduce && reduce.matches && !document.body.classList.contains('fxforce'))
    );
  }
  function tick(t) {
    if (!run) return;
    requestAnimationFrame(tick);
    const want = window.NWSEASON && KINDS[window.NWSEASON.k] ? window.NWSEASON.k : 'none';
    if (off()) {
      if (kind !== 'off') {
        cx.clearRect(0, 0, W, H);
        kind = 'off';
      }
      return;
    }
    if (want !== kind) {
      kind = want;
      reset();
    }
    const dt = Math.min(3, (t - last) / 16.7 || 1);
    last = t;
    const k = KINDS[kind];
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
      if (p.sw !== undefined) {
        p.sw += 0.02 * dt;
        p.x += (p.vx + Math.sin(p.sw) * 0.35) * dt;
      } else p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.vr) p.rot += p.vr * dt;
      if (k.up ? p.y < -6 : p.y > H + 6) {
        p.y = k.up ? H + 4 : -4;
        p.x = Math.random() * W;
      }
      if (p.x > W + 8) p.x = -8;
      if (p.x < -8) p.x = W + 8;
      k.draw(p);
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
   Last edited: 29 Nov 2026 - Stifling set bonus switched off (25 Mar 2026 patch); attributes in steps of 1; tidied and commented.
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
const clamp = (v, a, b) => Math.max(a, Math.min(b, isNaN(v) ? a : v));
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
  const p = C.pieces | 0;
  const fx = { base: 0, dmg: 0, taken: 0, rendYou: 0, txt: [] };
  if (!C.set) return fx;
  const magic = ELEM.includes((wData() || {}).type);
  if (C.set === 'SecondWind' && p >= 2 && C.cond) {
    fx.base += 20;
    fx.txt.push('+20% base damage while exhausted');
  }
  if (C.set === 'Enrage' && p >= 1) {
    const max = p >= 5 ? 25 : p >= 3 ? 15 : 10;
    const n = clamp(C.stacks | 0, 0, max);
    fx.dmg += n;
    fx.taken += n * 0.5;
    fx.txt.push(`${n} Enrage stacks: +${n}% damage, +${n * 0.5}% taken`);
    if (p >= 5 && C.cond) {
      fx.base += 8;
      fx.txt.push('+8% below 70% health');
    }
  }
  if (C.set === 'Overcharged' && p >= 3) {
    const max = p >= 5 ? 5 : 3;
    const n = clamp(C.stacks | 0, 0, max);
    fx.base += n * 5;
    fx.rendYou += n * 4;
    fx.txt.push(`${n} stacks: +${n * 5}% base damage, ${n * 4}% Rend on you`);
  }
  if (C.set === 'Protector' && p >= 4) {
    const n = clamp(C.stacks | 0, 0, 5);
    fx.base += n * 3;
    if (n >= 5) fx.rendYou += 7;
    fx.txt.push(`${n} stacks: +${n * 3}% base damage` + (n >= 5 ? ', 7% Rend on you' : ''));
  }
  if (C.set === 'Stifling' && p >= 4) {
    fx.txt.push('Stifling set effects are disabled (25 Mar 2026 patch)');
  }
  if (C.set === 'Elemental' && p >= 2) {
    if (magic) {
      fx.base -= 7;
      fx.txt.push('Magic weapon: −7% base damage');
    } else if (C.cond) {
      fx.base += 10;
      fx.txt.push('Stored charge: +10% weapon damage');
    }
  }
  if (C.set === 'Tenacity' && p >= 2 && C.cond) {
    fx.taken += 5;
    fx.txt.push('Grit up: +5% damage taken');
  }
  return fx;
}

/* ---------- real-number helpers ---------- */
const hasReal = () => !!(CALC && CALC.weapons && CALC.attrSum);
// True when "real numbers" mode is on and calc.json has the data for it.
const isReal = () => C.real && hasReal();
// Scaling data for the chosen weapon.
const wData = () => CALC && CALC.weapons && CALC.weapons[C.weapon];
// Data for the chosen boss.
const bossData = () => ((CALC && CALC.bosses) || []).find(b => b.id === C.boss);
// An attribute's value including food.
const attrVal = k => clamp((C[k] | 0) + (C.food === k ? FOOD_PTS : 0), 0, 500);
// Weapon base damage at a gear score.
function gsDamage(base, gs) {
  const g = CALC.gs || { rate: 0.0112, over500: 0.6667, step: 5 };
  gs = clamp(gs, 100, 800);
  const low = Math.floor((Math.min(gs, 500) - 100) / g.step),
    high = Math.max(0, Math.floor((gs - 500) / g.step));
  return base * Math.pow(1 + g.rate, low) * Math.pow(1 + g.over500 * g.rate, high);
}
// Base damage of the chosen weapon with your attributes.
function weaponDamage() {
  const w = wData();
  if (!w) return null;
  const gsd = gsDamage(w.base, C.gs);
  const lvl = 0.025 * (clamp(C.level, 1, 70) - 1);
  const parts = ['Str', 'Dex', 'Int', 'Foc']
    .map(k => ({
      k,
      s: w.scale[k] || 0,
      v: attrVal(k),
      m: (w.scale[k] || 0) * ((CALC.attrSum[k] || [])[attrVal(k)] || 0)
    }))
    .filter(x => x.s > 0);
  const am = parts.reduce((s, x) => s + x.m, 0);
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
  const abil = (CALC?.abilities?.[C.weapon] || []).find(a => a.n === C.ability);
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
  const tm = mitFrom(clamp(C.tMit, 0, 90) / 100, -rendEff / 100);
  const fMit = 1 - tm * (1 - clamp(C.pen, 0, 100) / 100);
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
    tm,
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
    const el = w && ELEM.includes(w.type);
    C.tMit = el ? b.em : b.pm;
    toast(
      `${b.name}: ${b.family}, ${el ? 'elemental' : 'physical'} mitigation ${C.tMit}%` +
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
  const attrRows = ATTRS.map(([k, nm]) => {
    const t = CALC.attrs[k] || {};
    const ks = Object.keys(t)
      .map(Number)
      .sort((a, b) => a - b);
    const val = attrVal(k);
    const active = ks.filter(x => val >= x);
    const next = ks.find(x => val < x);
    return `<tr><td><b>${nm}</b>${C.food === k ? ` <span class="tag">+${FOOD_PTS} food</span>` : ''}<div class="stepper">
        <button data-step="${k}" data-by="-25">&minus;</button>
        <input type="number" data-c="${k}" value="${C[k] | 0}" min="0" max="500" step="1">
        <button data-step="${k}" data-by="25">+</button></div></td>
      <td>${active.length ? active.map(x => `<div class="bp"><b>${x}</b> ${esc((t[x] || '').split('•').filter(Boolean)[0] || '').trim()}</div>`).join('') : '<span class="dimtx">nothing yet</span>'}</td>
      <td>${next ? `<span class="dimtx">${next - val} more to <b>${next}</b></span><div class="bp next">${esc((t[next] || '').split('•').filter(Boolean)[0] || '').trim()}</div>` : '<span class="dimtx">maxed</span>'}</td></tr>`;
  }).join('');
  const total = ATTRS.reduce((s, [k]) => s + (C[k] | 0), 0);
  const F = v => (real ? fmt(v) : v.toFixed(1));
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
        ${mylo.map((x, i) => `<option value="${i}">${esc(x.name)} &mdash; ${esc(x.g.w1)}</option>`).join('')}</select>
      <button class="mini go" id="doimp">Import</button>
      <span class="dimtx tiny">Brings in weapon, attributes and perk totals (Empower, Fortify, Rend, crit, damage, absorption).</span></div>`;
  const bosses = CALC.bosses || [];
  const bossBar = bosses.length
    ? `<div class="presetbar"><b>Target:</b>
      <button class="chip ${!C.boss ? 'on' : ''}" data-boss="">Custom</button>
      ${bosses.map(x => `<button class="chip ${C.boss === x.id ? 'on' : ''}" data-boss="${esc(x.id)}" title="${esc(x.raid)}">${esc(x.name)}</button>`).join('')}</div>
      ${
        b
          ? `<div class="callout info"><span class="ci">&#127919;</span><div><p><b>${esc(b.name)}</b> (${esc(b.raid)}) &middot; ${esc(b.family)} &middot; physical mitigation ${b.pm}%, elemental ${b.em}%
        ${b.rendRes ? ` &middot; <b>Rend works at ${100 - b.rendRes}%</b>` : ''}${b.weakRes ? ` &middot; Weaken works at ${100 - b.weakRes}%` : ''}
        &middot; weak to ${
          Object.entries(b.wkn || {})
            .map(([k, v]) => `${esc(k)} +${v}%`)
            .join(', ') || 'nothing'
        }.
        Bring the <b>${esc(b.family)}</b> coating and ward potion${w && b.wkn && b.wkn[w.type] ? `; your ${esc(C.weapon)} (${esc(w.type)}) gets the +${b.wkn[w.type]}% weakness` : ''}.</p></div></div>`
          : ''
      }`
    : '';
  const s = SETS[C.set] || SETS[''];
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
        .map(x => `<option ${x === C.weapon ? 'selected' : ''}>${esc(x)}</option>`)
        .join('')}</select></label>
      ${w ? `<div class="wstats dimtx tiny">Base damage <b>${w.base}</b> &middot; ${esc(w.type)} &middot; crit ${Math.round(w.critC * 100)}% &times;${w.critM} &middot; stagger ${w.stagger} &middot; block stability ${w.block.stab}</div>` : ''}
      <label class="in"><span>Ability</span><select data-c="ability">${ab.map(a => `<option ${a.n === C.ability ? 'selected' : ''} value="${esc(a.n)}">${esc(a.n)} &mdash; ${a.d ? a.d + '%' : 'no damage'}</option>`).join('')}</select></label>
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
          .map(x => `<option ${x === C.weight ? 'selected' : ''}>${x}</option>`)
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
        <select data-c="food"><option value="">None</option>${ATTRS.map(([k, n]) => `<option value="${k}" ${C.food === k ? 'selected' : ''}>${n} +${FOOD_PTS}</option>`).join('')}</select></label>
    </section>
    <section class="panel">
      <h2>&#128305; Set bonus</h2>
      <label class="in"><span>Set</span><select data-c="set">${Object.entries(SETS)
        .map(([k, v]) => `<option value="${k}" ${C.set === k ? 'selected' : ''}>${esc(v.n)}</option>`)
        .join('')}</select></label>
      ${
        C.set
          ? `<div class="two">
        <label class="in"><span>Pieces worn<i>bonuses at ${s.tiers.join(' / ')}</i></span><select data-c="pieces">${[1, 2, 3, 4, 5].map(n => `<option ${C.pieces == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${s.stacks ? num('stacks', 'Stacks', C.stacks, 0, 25, 1, 'how many you have up') : '<div></div>'}
      </div>
      ${s.cond ? tog('cond', s.cond) : ''}
      <p class="dimtx tiny">${esc(s.note || '')}</p>
      ${o.sf.txt.length ? `<div class="gain">${o.sf.txt.map(esc).join(' &middot; ')}</div>` : `<p class="dimtx tiny">No bonus active with these settings.</p>`}
      <p class="tiny"><a class="wl" data-note="Set Pieces">See every piece and its fixed perks &rarr;</a></p>`
          : '<p class="dimtx tiny">Pick a set to add its bonus to the numbers.</p>'
      }
    </section>
  </div>

  <h2>Attribute planner</h2>
  <p class="lede">Points spent: <b>${total}</b>${C.food ? ` (+${FOOD_PTS} from food)` : ''}. Thresholds and their effects are the game's own tooltips.${real && wd && !wd.over ? ` Your attributes add <b>${(wd.am * 100).toFixed(0)}%</b> of the weapon's gear score damage (${wd.parts.map(x => `${x.k} ${x.v}`).join(', ')}).` : ''}</p>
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
  const el = document.getElementById('savedlist');
  if (!el) return;
  const list = LS.get('nw_builds', []);
  const F = (b, v) => (b.real ? fmt(v) : v.toFixed(1));
  el.innerHTML = list.length
    ? `<div class="tw"><table><thead><tr><th>Build</th><th>Weapon / ability</th><th>Hit</th><th>Average</th><th>Taken</th><th></th></tr></thead><tbody>` +
      list
        .map(
          (b, i) => `<tr><td><b>${esc(b.name)}</b></td><td>${esc(b.weapon)} &middot; ${esc(b.ability)}</td>
      <td>${F(b, b.hit)}</td><td>${F(b, b.avg)}</td><td>${b.taken.toFixed(1)}</td>
      <td class="r"><button class="mini" data-load="${i}">Load</button> <button class="mini" data-del="${i}">&times;</button></td></tr>`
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
  const re = k => {
    saveC();
    openView('calc', false);
    if (k) {
      const f = document.querySelector(`[data-c="${k}"]`);
      if (f && f.focus && f.tagName !== 'SELECT') {
        f.focus();
        f.select && f.select();
      }
    }
  };
  document.querySelectorAll('[data-craftword]').forEach(
    el =>
      (el.onclick = e => {
        e.preventDefault();
        craftSearch(el.dataset.craftword);
      })
  );
  document.querySelectorAll('[data-c]').forEach(el => {
    const k = el.dataset.c;
    el.onchange = el.oninput = () => {
      if (el.tagName === 'SELECT') C[k] = k === 'pieces' ? parseInt(el.value) : el.value;
      else C[k] = parseFloat(el.value || 0) || 0;
      if (k === 'weapon') {
        const l = CALC.abilities[C.weapon] || [];
        C.ability = l[0] ? l[0].n : '';
        if (C.boss) applyBoss(C.boss);
      }
      if (k === 'weight') {
        C.mit = WEIGHTS[C.weight];
      }
      if (k === 'set') {
        const s = SETS[C.set];
        if (s && s.tiers) C.pieces = s.tiers[s.tiers.length - 1];
        C.stacks = 0;
        C.cond = false;
      }
      re(el.tagName === 'SELECT' ? null : k);
    };
  });
  document.querySelectorAll('[data-ct]').forEach(
    el =>
      (el.onchange = () => {
        C[el.dataset.ct] = el.checked;
        re();
      })
  );
  document.querySelectorAll('[data-real]').forEach(
    b =>
      (b.onclick = () => {
        if (b.disabled) return;
        C.real = b.dataset.real === '1';
        re();
      })
  );
  document.querySelectorAll('[data-boss]').forEach(
    b =>
      (b.onclick = () => {
        applyBoss(b.dataset.boss);
        openView('calc', false);
      })
  );
  const di = document.getElementById('doimp');
  if (di)
    di.onclick = () => {
      const v = document.getElementById('loimp').value;
      if (!v) return toast('Pick a loadout first');
      if (typeof loadoutToCalc !== 'function') return toast('The loadout builder is not loaded');
      if (v === 'cur') {
        loadoutToCalc(G);
        toast('Imported the loadout builder');
      } else {
        const x = MYLO[+v];
        if (!x) return;
        loadoutToCalc(x.g);
        toast('Imported “' + x.name + '”');
      }
      openView('calc', false);
    };
  document.querySelectorAll('[data-step]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.step;
        C[k] = clamp((C[k] | 0) + parseInt(b.dataset.by), 0, 500);
        re();
      })
  );
  const sb = document.getElementById('savebuild');
  if (sb)
    sb.onclick = () => {
      const n =
        (document.getElementById('bname').value || '').trim() ||
        'Build ' + (LS.get('nw_builds', []).length + 1);
      const list = LS.get('nw_builds', []);
      list.push(snapshot(n));
      LS.set('nw_builds', list);
      renderSaved();
      toast('Saved “' + n + '”');
    };
  const cb = document.getElementById('cmpbuild');
  if (cb)
    cb.onclick = () => {
      compareSnap = snapshot((document.getElementById('bname').value || 'current').trim());
      LS.set('nw_calc_cmp', compareSnap);
      openView('calc', false);
    };
  const cc = document.getElementById('clearcmp');
  if (cc)
    cc.onclick = () => {
      compareSnap = null;
      LS.del('nw_calc_cmp');
      openView('calc', false);
    };
  const rc = document.getElementById('resetcalc');
  if (rc)
    rc.onclick = () => {
      LS.del('nw_calc');
      location.reload();
    };
  document.querySelectorAll('[data-load]').forEach(
    b =>
      (b.onclick = () => {
        const b2 = LS.get('nw_builds', [])[+b.dataset.load];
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
    b =>
      (b.onclick = () => {
        const list = LS.get('nw_builds', []);
        list.splice(+b.dataset.del, 1);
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
   Last edited: 29 Nov 2026 - Era tag and filter, gem in an "any" socket on equip; equipping resets the fixed perk choice; quick filter buttons on the Items page; tidied and commented.
   ===================================================================================================== */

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
  return ITEMDB.items.find(i => i.n.toLowerCase() === l) || null;
};
// Draw an item's picture from the sprite sheet at the given size.
function itemIcon(it, size = 24) {
  if (!ITEMDB || !it || it.x < 0 || !SPRITES.length)
    return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
  const T = ITEMDB.tile,
    C = ITEMDB.cols,
    sheet = Math.floor(it.x / ITEMDB.per),
    j = it.x % ITEMDB.per;
  const sc = size / T;
  return `<span class="iic${RARCLS[it.r] ? ' rar-' + RARCLS[it.r] : ''}" style="width:${size}px;height:${size}px;background-image:url(${SPRITES[sheet]});background-size:${C * T * sc}px auto;background-position:-${(j % C) * T * sc}px -${Math.floor(j / C) * T * sc}px" title="${esc(it.n)}"></span>`;
}
// An item's perks without empty slots and [bracketed] placeholders.
const cleanPerks = it => (it?.p || []).filter(p => !/^Empty |^\[/.test(p));
const RARCLS = { Artifact: 'art', Named: 'named', Set: 'set', PVP: 'pvp' };
let IQ = { q: '', slot: '', rar: '', wt: '', era: '', qf: '', page: 0 }; // qf = quick filter button (Admin > Site editor)
// "s10" for Nighthaven gear, "old" for pre-Nighthaven gear, "" if unknown.
const itemEra = i => (i.rp === undefined ? '' : i.pre ? 'old' : 's10');
const ERA = { s10: 'Season 10', old: 'Pre-Nighthaven' };
// The little Season 10 / Pre-Nighthaven tag shown next to an item.
const eraBadge = i => {
  const e = itemEra(i);
  return e
    ? `<span class="era era-${e}" title="${e === 's10' ? 'Nighthaven gear: fixed perks and charm sockets' : 'Older gear: perks rolled when it dropped, no charm sockets'}">${ERA[e]}</span>`
    : '';
};
// Draw the Items page (search box, filters, one row per item).
function viewItems() {
  if (!ITEMDB) return `<h1>Items</h1><p class="lede">items.json did not load.</p>`;
  const q = IQ.q.trim().toLowerCase();
  let list = ITEMDB.items.filter(
    i =>
      (!q ||
        i.n.toLowerCase().includes(q) ||
        i.p.some(p => p.toLowerCase().includes(q)) ||
        (i.src || []).some(x => x.toLowerCase().includes(q))) &&
      (!IQ.slot || i.s === IQ.slot) &&
      (!IQ.rar || i.r === IQ.rar) &&
      (!IQ.wt || i.t === IQ.wt) &&
      (!IQ.era || itemEra(i) === IQ.era) &&
      (!IQ.qf || !seFilterById(IQ.qf) || seMatch(i, seFilterById(IQ.qf)))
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
  const wts = [...new Set(ITEMDB.items.map(i => i.t).filter(Boolean))].sort();
  const pager = `<div class="ipager"><button class="mini" data-ipg="-1" ${IQ.page === 0 ? 'disabled' : ''}>&larr; Prev</button>
    <span>Page <b>${IQ.page + 1}</b> of ${pages} &middot; ${list.length} items</span>
    <button class="mini" data-ipg="1" ${IQ.page >= pages - 1 ? 'disabled' : ''}>Next &rarr;</button></div>`;
  return `<h1>Items</h1>
  <p class="lede">${ITEMDB.items.length.toLocaleString()} endgame items from your game's own item tables. Searches names, perks <i>and</i> where things drop, so "gorgon", "Refreshing" or "Chardis" all work.${ITEMDB.srcNote ? ` <span class="credit">Drop sources and pictures from <a href="https://nw-buddy.de" target="_blank" rel="noopener">NW Buddy</a>.</span>` : ''}</p>
  <div class="filters" data-h="Search items">
    <input id="iq" class="isearch" placeholder="Search items or perks, e.g. gorgon" value="${esc(IQ.q)}" autocomplete="off">
    <div class="frow"><span class="fl">Slot</span>${['', ...slots].map(s => `<button class="chip ${IQ.slot === s ? 'on' : ''}" data-is="${esc(s)}">${esc(s) || 'All'}</button>`).join('')}</div>
    <div class="frow"><span class="fl">Type</span>${['', ...rars].map(s => `<button class="chip ${IQ.rar === s ? 'on' : ''}" data-ir="${esc(s)}">${esc(s) || 'All'}</button>`).join('')}</div>
    <div class="frow"><span class="fl">Era</span>${[
      ['', 'All'],
      ['s10', 'Season 10 (charms)'],
      ['old', 'Pre-Nighthaven (no charms)']
    ]
      .map(([v, l]) => `<button class="chip ${IQ.era === v ? 'on' : ''}" data-iera="${v}">${l}</button>`)
      .join('')}</div>
    ${typeof seFilterList === 'function' && seFilterList('items').length ? `<div class="frow"><span class="fl">Quick</span>${seFilterList('items').map(f => `<button class="chip ${IQ.qf === f.id ? 'on' : ''}" data-iqf="${esc(f.id)}">${esc(f.label)}</button>`).join('')}</div>` : ''}
    <div class="frow"><span class="fl">Weapon</span><select id="iwt"><option value="">Any</option>${wts.map(w => `<option ${IQ.wt === w ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select></div>
  </div>
  ${pager}
  <div class="ilist">${
    shown
      .map(
        it => `<div class="irow">
     ${itemIcon(it, 40)}
     <div class="ibody"><div class="iname">${esc(it.n)} <span class="rb ${RARCLS[it.r] || ''}">${esc(it.r)}</span> ${eraBadge(it)}</div>
       <div class="imeta">${esc(it.s)}${it.t ? ' &middot; ' + esc(it.t) : ''}${it.w ? ' &middot; ' + esc(it.w) : ''} &middot; GS ${it.g}${it.e ? ' &middot; set: ' + esc(it.e) : ''}</div>
       ${
         cleanPerks(it).length
           ? `<div class="iperks">${cleanPerks(it)
               .map(
                 p =>
                   `<span>${icoFor(p) ? `<img class="ico" src="${icoFor(p)}" alt="">` : ''}${esc(p)}</span>`
               )
               .join('')}</div>`
           : ''
       }
       ${it.src ? `<div class="isrc">&#128205; ${it.src.map(esc).join(' &middot; ')}</div>` : ''}
       ${it.d ? `<div class="idesc">${esc(it.d)}</div>` : ''}</div>
     <div class="lobtns" style="flex-direction:column"><button class="mini go" data-equip="${esc(it.n)}">Equip</button>${typeof favBtn === 'function' ? favBtn('item', it.n) : ''}${it.r === 'Crafting' || /craft/i.test((it.src || []).join(' ')) ? `<button class="mini" data-craftit="${esc(it.n)}">&#9874;&#65039; Craft</button>` : ''}</div></div>`
      )
      .join('') || '<p class="empty">No items match.</p>'
  }</div>
  ${list.length > 10 ? pager : ''}`;
}
// Put an item into the loadout builder, keeping your charms where the socket type still fits.
function equipItem(it, quiet) {
  if (!it) return false;
  let kind, id;
  if (['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots'].includes(it.s)) {
    kind = 'a';
    id = it.s;
    if (it.w) G.armor[it.s].wt = it.w;
  } else if (['Amulet', 'Ring', 'Earring'].includes(it.s)) {
    kind = 'j';
    id = it.s;
  } else if (it.s === 'Shield') {
    G.w1 = 'Sword and Shield';
    G.shield = it.n;
    saveG();
    if (!quiet) toast('Equipped ' + it.n);
    return true;
  } else {
    const wt = WT2LOAD[it.t] || it.t;
    id = G.w1 === wt ? 1 : G.w2 === wt ? 2 : 1;
    kind = 'w';
    G['w' + id] = wt;
  }
  const S = slotRef(kind, id),
    o = S.o,
    L = itemLayout(it, it.n);
  if (S.fp) S.o[S.fp] = ''; // a new item starts with its usual number of fixed perks
  o[S.item] = it.n;
  if (L.known) {
    // charms: what the item comes with, otherwise keep yours where the socket type still fits
    S.charms.forEach((k, i) => {
      const t = L.k[i];
      if (!t) {
        o[k] = '';
        return;
      }
      if (L.kp[i]) {
        o[k] = L.kp[i];
        return;
      }
      const ct = o[k] ? charmType(o[k]) : '';
      if (o[k] && !(t === 'A' || ct === t)) o[k] = '';
    });
    S.perks.forEach((k, i) => {
      if (i >= L.r) o[k] = '';
      else if (o[k] && charmType(o[k])) o[k] = '';
    });
    if (L.ng) o[S.gem] = '';
    else if (L.gp) o[S.gem] = L.gp;
    if (L.gi && o[S.gem]) {
      const j = L.k.lastIndexOf('A');
      if (j >= 0) o[S.charms[j]] = '';
    } // the gem sits in an "any" socket: 5 slots max
  } else {
    const perks = cleanPerks(it);
    S.perks.forEach((k, i) => (o[k] = perks[i] || ''));
  }
  saveG();
  if (!quiet) toast('Equipped ' + it.n);
  return true;
}
// Wire up the Items page search, filters, paging and Equip buttons.
function itemsEvents() {
  const iq = document.getElementById('iq');
  if (iq) {
    iq.oninput = () => {
      IQ.q = iq.value;
      IQ.page = 0;
      const pos = iq.selectionStart;
      openView('items', false);
      const n = document.getElementById('iq');
      n.focus();
      n.setSelectionRange(pos, pos);
    };
  }
  document.querySelectorAll('[data-is]').forEach(
    b =>
      (b.onclick = () => {
        IQ.slot = IQ.slot === b.dataset.is ? '' : b.dataset.is;
        IQ.page = 0;
        openView('items', false);
      })
  );
  document.querySelectorAll('[data-iqf]').forEach(
    b =>
      (b.onclick = () => {
        IQ.qf = IQ.qf === b.dataset.iqf ? '' : b.dataset.iqf;
        IQ.page = 0;
        openView('items', false);
      })
  );
  document.querySelectorAll('[data-iera]').forEach(
    b =>
      (b.onclick = () => {
        IQ.era = b.dataset.iera;
        IQ.page = 0;
        openView('items', false);
      })
  );
  document.querySelectorAll('[data-ir]').forEach(
    b =>
      (b.onclick = () => {
        IQ.rar = IQ.rar === b.dataset.ir ? '' : b.dataset.ir;
        IQ.page = 0;
        openView('items', false);
      })
  );
  const w = document.getElementById('iwt');
  if (w)
    w.onchange = () => {
      IQ.wt = w.value;
      IQ.page = 0;
      openView('items', false);
    };
  document.querySelectorAll('[data-ipg]').forEach(
    b =>
      (b.onclick = () => {
        IQ.page += parseInt(b.dataset.ipg);
        openView('items', false);
        window.scrollTo(0, 0);
      })
  );
  document.querySelectorAll('[data-equip]').forEach(
    b =>
      (b.onclick = () => {
        equipItem(itemByName(b.dataset.equip));
      })
  );
  document
    .querySelectorAll('[data-craftit]')
    .forEach(b => (b.onclick = () => craftItemByName(b.dataset.craftit)));
}
/* best-in-slot table in a build note -> items */
function bisFromNote(name) {
  const p = NAMES[name];
  if (!p) return [];
  const body = META[p].body;
  const m = body.match(/## Best in slot[\s\S]*?(\n\|[\s\S]*?)(\n\n|\n##|$)/);
  if (!m) return [];
  return m[1]
    .split('\n')
    .filter(l => /^\|/.test(l) && !/^\|\s*-/.test(l) && !/\|\s*Slot\s*\|/.test(l))
    .map(l => {
      const c = splitRow(l);
      return { slot: (c[0] || '').trim(), item: (c[1] || '').replace(/\*/g, '').trim() };
    });
}
// Turn a "best in slot" text from a note into real items.
function resolveBis(txt) {
  if (!txt || /^crafted/i.test(txt)) return null;
  const cands = txt
    .split(/\s+or\s+|,\s*|\s+\(|\s+—\s+/)
    .map(s => s.replace(/\).*$/, '').trim())
    .filter(Boolean);
  for (const c of [txt, ...cands]) {
    const it = itemByName(c);
    if (it) return it;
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
   Last edited: 2026/12/01 11:30 - gem names without the extra word, so every item's full gem list shows (jewellery had only Calming and Lucky). Before that, 2026/12/01 11:05 - restored the 30 Nov changes lost in a test-copy send (any-item search, Drop / Crafted tags, skill tree lines, quick filter, popup fixes) and kept your attribute edits (start at 5). Before that, 2026/11/30 16:55 - item search lists every item for the slot (plain drops and crafted gear too, e.g. Gorgon's Rapier); closing the popup no longer runs an item change twice; Drop / Crafted tag on the gear-score buttons; skill tree lines join the nearest earlier node in the chain (treeLineFrom); a quick filter unselects the gear-score buttons; the slot popup and option lists stay open while the Site editor edits them. Before that, 29 Nov 2026 - quick filter buttons in the item popup and Admin > Site editor tab (siteedit.js); skill tree lines from the game data (nodeReq); attributes in steps of 1; jewellery gems without runeglass; any skill charm on armour and jewellery; World drop 2 or 3 fixed perks; word search in the picker; simpler builder (tabs, slot cards, a popup under each card, plain items by gear score, 1-3 fixed perks on plain drops); 5-slot rule, Season 10 vs pre-Nighthaven gear, no duplicate perks, per-item perk lists (perk_pools.json); tidied and commented.
   ===================================================================================================== */

let PERKS = null,
  PRESETS = null,
  TREES = null,
  POOLS = null;
/* ---------- skill trees (layout + icons from the game data) ---------- */
function treePicksFromNote(name) {
  const p = NAMES[name];
  if (!p) return {};
  const body = META[p].body;
  const k = body.indexOf('### Skill trees');
  if (k < 0) return {};
  let sec = body.slice(k + 15);
  const e = sec.search(/\n##/);
  if (e >= 0) sec = sec.slice(0, e);
  const out = {};
  tableRows(sec)
    .slice(1)
    .forEach(r => {
      const w = r[0];
      if (!w) return;
      (out[w] = out[w] || []).push(...(r[3] || '').split(/\s*,\s*/).filter(x => x && !/^[–—-]$/.test(x)));
    });
  return out;
}
// Weapon damage % text for an ability.
function abilWD(wt, a) {
  if (!TREES || !TREES[wt]) return '';
  for (const t of TREES[wt]) {
    const n = t.nodes.find(x => x.n === a);
    if (n) return n.wd || '';
  }
  return '';
}
// An ability and its upgrades, in the order you unlock them.
function treeChain(t, n) {
  // ability -> upgrade 1 -> upgrade 2 ..., the line you follow in-game
  if (n.k !== 'U') return [];
  const c = [n.p].concat(
    t.nodes
      .filter(x => x.k === 'U' && x.p === n.p)
      .sort((a, b) => a.r - b.r)
      .map(x => x.n)
  );
  return c.slice(0, c.indexOf(n.n));
}
// The node that must be taken first: the game's own link ("q" in trees.json, from fix-tree-links.py), or for trees
// without game links (Greatsword) the previous step of the ability's upgrade line.
function nodeReq(t, n) {
  if ('q' in n) return n.q;
  const c = treeChain(t, n);
  return c.length ? c[c.length - 1] : '';
}
// Where a skill tree node's line comes from. All nodes that need the same ability form a chain: the ability, then its
// nodes from top to bottom (the upgrade under it before a side node on the same row). A node joins the nearest node
// earlier in that chain, so e.g. Spiky Reach joins Deadly Path next to it instead of a long line up to Ice Spikes.
// Which nodes are locked still follows the game data (nodeReq); this only changes the drawing.
function treeLineFrom(t, n, at) {
  const root = n.q && at[n.q];
  if (!root) return null;
  const order = x => (x === root ? -1 : x.r * 10 + (x.k === 'P' ? 5 : 0) + Math.abs(x.c - root.c) / 10);
  const before = [root, ...t.nodes.filter(x => x !== n && x.q === n.q && order(x) < order(n))];
  let best = root,
    bd = Infinity;
  for (const x of before) {
    const d = Math.hypot(x.r - n.r, x.c - n.c) + (x.r === n.r ? 0.01 : 0); // a tie goes to the node above
    if (d < bd) {
      bd = d;
      best = x;
    }
  }
  return best;
}
// Is a skill tree node picked, available or locked?
function treeNodeState(t, n, ps) {
  if (ps.has(n.n)) return 'on';
  const req = nodeReq(t, n);
  if (req && !ps.has(req)) return 'lock';
  if (n.k === 'X' && t.nodes.filter(x => ps.has(x.n)).length < 10) return 'lock';
  return '';
}
// Drop picks whose prerequisite isn't picked any more.
function cleanTree(wt, list) {
  // drop anything whose prerequisite isn't picked (repeat until stable)
  if (!TREES || !TREES[wt]) return list || [];
  let l = (list || []).filter(n => TREES[wt].some(t => t.nodes.some(x => x.n === n))),
    ch = true;
  while (ch) {
    ch = false;
    const ps = new Set(l);
    for (const t of TREES[wt])
      for (const n of t.nodes) {
        if (!ps.has(n.n)) continue;
        const req = nodeReq(t, n);
        const bad =
          (req && !ps.has(req)) ||
          (n.k === 'X' && t.nodes.filter(x => ps.has(x.n) && x.k !== 'X').length < 10);
        if (bad) {
          l = l.filter(x => x !== n.n);
          ch = true;
        }
      }
  }
  return l;
}
/* abilities = the ability nodes taken in the tree; up to 3 equipped, never the same one twice */
function treeActives(wt, picks) {
  if (!TREES || !TREES[wt]) return [];
  const ps = new Set(picks || []),
    out = [];
  TREES[wt].forEach(t =>
    t.nodes.forEach(nd => {
      if (nd.k === 'A' && ps.has(nd.n)) out.push(nd.n);
    })
  );
  return out;
}
// Keep the 3 equipped abilities in step with the skill tree (no repeats).
function syncAbil(n, prefer) {
  const wt = G['w' + n];
  if (!TREES || !TREES[wt]) return;
  const act = treeActives(wt, G.trees[n]),
    eq = [];
  (prefer || G.abil[n] || []).forEach(a => {
    if (act.includes(a) && !eq.includes(a) && eq.length < 3) eq.push(a);
  });
  act.forEach(a => {
    if (eq.length < 3 && !eq.includes(a)) eq.push(a);
  });
  G.abil[n] = eq;
}
// The "Equipped abilities" box under a skill tree.
function abilPanel(n) {
  const wt = G['w' + n];
  if (!TREES || !TREES[wt]) return '';
  const act = treeActives(wt, G.trees[n]),
    eq = G.abil[n] || [];
  if (!act.length)
    return `<div class="abpanel"><div class="abhead"><b>Equipped abilities</b> <span class="dimtx small">none yet: take abilities in the ${esc(wt)} tree above (the round nodes each line starts from). You can equip 3.</span></div></div>`;
  return `<div class="abpanel"><div class="abhead"><b>Equipped abilities</b> <span class="dimtx small">${eq.length} of 3${act.length > 3 ? ` &middot; you've taken ${act.length} in the tree, so tap one to swap it in` : ''}</span></div><div class="abchips">${act
    .map(a => {
      const on = eq.includes(a),
        ic = icoFor(a, wt),
        wd = abilWD(wt, a);
      return `<button type="button" class="abchip${on ? ' on' : ''}" data-abeq="${n}" data-a="${esc(a)}" aria-pressed="${on}">${ic ? `<img src="${ic}" alt="">` : ''}<span>${esc(a)}${wd ? `<i>${wd} weapon damage</i>` : ''}</span>${on ? `<b class="abslot" title="Ability slot">${eq.indexOf(a) + 1}</b>` : ''}</button>`;
    })
    .join('')}</div></div>`;
}
// Draw a weapon's skill tree.
function skillTreeHTML(wt, picks, slotN) {
  if (!TREES || !TREES[wt]) return '';
  const ps = new Set(picks || []);
  const total = TREES[wt].reduce((s, t) => s + t.nodes.filter(n => ps.has(n.n)).length, 0);
  const ult = TREES[wt].map(t => t.nodes.filter(n => ps.has(n.n)).length);
  return (
    `<div class="stree"><div class="sthead"><b>${esc(wt)}</b> <span class="${total > 19 ? 'bad' : ''}">${total} / 19 points</span>${slotN ? ' <i>click a node to add or remove it &middot; dimmed with a lock = take the node above it first</i>' : ''}</div><div class="stpair">` +
    TREES[wt]
      .map((t, ti) => {
        const ultOn = t.nodes.some(n => n.k === 'X' && ps.has(n.n));
        const at = {};
        t.nodes.forEach(n => (at[n.n] = n));
        const P = 50,
          C = 22;
        const lines = [];
        const line = (p, q) =>
          lines.push(
            `<line x1="${p.c * P + C}" y1="${p.r * P + C}" x2="${q.c * P + C}" y2="${q.r * P + C}" class="${ps.has(p.n) && ps.has(q.n) ? 'lit' : ''}"/>`
          );
        if (t.nodes.some(n => 'q' in n))
          // the game's own links, drawn like the game: each node joins the nearest node before it in the same chain
          // (the ability it needs, or another node that needs the same ability), not straight back to the ability
          t.nodes.forEach(n => {
            const from = treeLineFrom(t, n, at);
            if (from) line(from, n);
          });
        else
        t.nodes
          .filter(n => n.k === 'A')
          .forEach(a => {
            const ch = [a].concat(t.nodes.filter(x => x.k === 'U' && x.p === a.n).sort((x, y) => x.r - y.r));
            for (let i = 1; i < ch.length; i++) {
              const p = ch[i - 1],
                q = ch[i];
              const lit = ps.has(p.n) && ps.has(q.n);
              lines.push(
                `<line x1="${p.c * P + C}" y1="${p.r * P + C}" x2="${q.c * P + C}" y2="${q.r * P + C}" class="${lit ? 'lit' : ''}"/>`
              );
            }
          });
        return (
          `<div class="stcol"><div class="stt">${esc(t.t)} &middot; ${ult[ti]}${ultOn && ult[ti] < 10 ? ' <span class="bad">(ultimate needs 10)</span>' : ''}</div><div class="stgrid"><svg class="stlines" width="244" height="294" aria-hidden="true">${lines.join('')}</svg>` +
          t.nodes
            .map(n => {
              const ic = icoFor(n.n, wt);
              const st = treeNodeState(t, n, ps);
              const fx = (n.e || [])
                .map(f => `${STATLBL[f.s] || f.s} ${f.v}%${f.a ? '' : ' (when triggered)'}`)
                .join(', ');
              const tip = `${n.n}${n.wd ? ' · ' + n.wd + ' weapon damage' : ''}${n.d ? ' — ' + n.d : ''}${fx ? ' [' + fx + ']' : ''}${st === 'lock' ? (n.k === 'X' ? ' 🔒 Needs 10 points in this tree first.' : ' 🔒 Take the node above it first.') : ''}`;
              return `<div class="stn k${n.k} ${st}" style="grid-row:${n.r + 1};grid-column:${n.c + 1}" title="${esc(tip)}" ${slotN ? `data-stn="${slotN}" data-n="${esc(n.n)}"` : ''}>${ic ? `<img src="${ic}" alt="">` : ''}</div>`;
            })
            .join('') +
          `</div></div>`
        );
      })
      .join('') +
    `</div>${treeBonusHTML(wt, picks)}</div>`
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
function treeBonuses(wt, picks) {
  const out = {};
  if (!TREES || !TREES[wt]) return out;
  const ps = new Set(picks || []);
  TREES[wt].forEach(t =>
    t.nodes.forEach(n => {
      if (!ps.has(n.n)) return;
      (n.e || []).forEach(f => {
        const o = (out[f.s] = out[f.s] || { always: 0, trig: 0, from: [] });
        if (f.a) o.always += f.v;
        else o.trig += f.v;
        o.from.push(`${n.n} ${f.v}%${f.a ? '' : '*'}`);
      });
    })
  );
  return out;
}
// Draw those bonuses.
function treeBonusHTML(wt, picks) {
  const b = treeBonuses(wt, picks);
  const ks = Object.keys(STATLBL).filter(k => b[k]);
  if (!ks.length) return '';
  return (
    `<div class="tw stbon"><table><thead><tr><th>What the picked nodes add</th><th class="r">Always on</th><th class="r">When triggered</th><th>From</th></tr></thead><tbody>` +
    ks
      .map(
        k =>
          `<tr><td>${STATLBL[k]}</td><td class="r">${b[k].always ? '+' + +b[k].always.toFixed(1) + '%' : '&ndash;'}</td><td class="r">${b[k].trig ? 'up to +' + +b[k].trig.toFixed(1) + '%' : '&ndash;'}</td><td class="dimtx">${esc(b[k].from.join(', '))}</td></tr>`
      )
      .join('') +
    `</tbody></table><p class="dimtx tiny">Read from each node's tooltip. "When triggered" bonuses need their condition (on block, vs slowed targets, for 5s after a heavy&hellip;), so they won't all be up at once. * = triggered.</p></div>`
  );
}
// Show an SVG diagram from the vault inside a page.
function embedHTML(fname) {
  const m = fname.match(/^(.+) - (.+)\.svg$/);
  if (!m || !TREES || !TREES[m[2]]) return '';
  const picks = treePicksFromNote(m[1])[m[2]] || [];
  return skillTreeHTML(m[2], picks, 0);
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
['Helmet', 'Chest', 'Gloves', 'Pants', 'Boots'].forEach(s => {
  if (G.armor[s].ch === undefined) G.armor[s].ch = '';
});
['Amulet', 'Ring', 'Earring'].forEach(s => {
  if (G.jew[s].ch === undefined) G.jew[s].ch = '';
});
if (!G.abil) G.abil = { 1: [], 2: [] };
if (!G.trees) G.trees = { 1: [], 2: [] };
if (!G.attrs) G.attrs = { STR: 5, DEX: 5, INT: 5, FOC: 5, CON: 5 }; // all attrs start at 5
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
const attrTotal = () => Object.values(G.attrs).reduce((a, b) => a + (+b || 0), 0) + negativeattrtot; // nagativeattrtot is the negative points you start with to ensure it all starts at 0
// Breakpoints for an attribute (what you get at 50, 100, 150 ...).
function attrBps(c) {
  const t = (CALC && CALC.attrs && CALC.attrs[c]) || {};
  return Object.keys(t)
    .map(Number)
    .sort((a, b) => a - b)
    .map(n => {
      const parts = String(t[n])
        .split('•')
        .map(x => x.trim())
        .filter(Boolean);
      return { n, fight: parts[0] || '', gather: parts.slice(1).join(' · ') };
    });
}
// Draw one attribute's breakpoint list.
function attrListHTML(c, v) {
  const bps = attrBps(c);
  if (!bps.length) return '';
  const got = bps.filter(b => v >= b.n),
    next = bps.find(b => v < b.n);
  return (
    (got.length
      ? got
          .map(
            b =>
              `<li class="got"><b>${b.n}</b><span>${esc(b.fight)}${b.gather ? `<i>${esc(b.gather)}</i>` : ''}</span></li>`
          )
          .join('')
      : '<li class="none">No breakpoints reached yet</li>') +
    (next
      ? `<li class="next"><b>${next.n}</b><span>Next: ${esc(next.fight)} <i>(${next.n - v} more)</i></span></li>`
      : '')
  );
}
// Draw all five attribute rows.
function attrRowsHTML() {
  return ATTR_LIST.map(([k, l, c]) => {
    const v = +G.attrs[k] || 5; //Attributes start at 5, not 0
    const marks = attrBps(c)
      .map(b => `<span style="left:${b.n / 5}%" class="${v >= b.n ? 'on' : ''}" title="${b.n}"></span>`)
      .join('');
      // below physically shows the slider at 5
    return `<div class="attrrow">
      <div class="attrctl"><div class="attrhd"><span>${l}</span><input type="number" class="attrnum" id="av-${k}" min="5" max="500" step="1" value="${v}" data-grn="${k}" aria-label="${l} points"></div>
        <div class="attrtrack"><input type="range" min="5" max="500" step="1" value="${v}" data-gr="${k}" aria-label="${l}"><div class="attrmarks">${marks}</div></div></div>
      <ul class="attrbp" id="ab-${k}">${attrListHTML(c, v)}</ul></div>`;
  }).join('');
}
// Wire up the attribute inputs.
function attrEvents() {
  document.querySelectorAll('[data-gr]').forEach(el => {
    const k = el.dataset.gr,
      c = ATTR_LIST.find(a => a[0] === k)[2]; // the short name (Str, Dex ...) the breakpoint list looks up
    el.oninput = () => {
      const others = attrTotal() - (+G.attrs[k] || 5);
      let v = Math.min(Math.max(5, Math.round(+el.value) || 5), Math.max(5, 500 - others)); // steps of 1 point, 5 is the minimum value
      if (+el.value !== v) el.value = v; // keep the slider from showing more points than you have left
      G.attrs[k] = v;
      document.getElementById('av-' + k).value = v;
      document.getElementById('ab-' + k).innerHTML = attrListHTML(c, v);
      el.parentElement
        .querySelectorAll('.attrmarks span')
        .forEach(s => s.classList.toggle('on', v >= +s.title));
      const t = document.getElementById('attrtot');
      if (t) {
        const tot = attrTotal();
        t.textContent = tot + ' / 500 points';
        t.classList.toggle('bad', tot > 500);
      }
    };
    el.onchange = () => {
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
  } catch (e) {}
  let body = null;
  for (const el of [...col.children]) {
    if (el.tagName === 'H2') {
      const key = el.textContent
        .replace(/[^A-Za-z ]/g, '')
        .trim()
        .split(' ')[0]
        .toLowerCase();
      const sec = document.createElement('section');
      sec.className = 'sec gsec';
      sec.dataset.gf = key;
      body = document.createElement('div');
      body.className = 'secb';
      el.before(sec);
      sec.append(el, body);
      el.classList.add('sech');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      const open = st[key] !== false;
      if (open) {
        sec.classList.add('open');
        el.setAttribute('aria-expanded', 'true');
      } else {
        body.setAttribute('hidden', 'until-found');
        el.setAttribute('aria-expanded', 'false');
      }
      body.addEventListener('beforematch', () => openSec(sec, true));
      continue;
    }
    if (body) body.append(el);
  }
  if (col.querySelector('section.gsec') && !col.querySelector('.secbar')) {
    const bar = document.createElement('div');
    bar.className = 'secbar';
    const any = [...col.querySelectorAll('section.gsec')].some(s => !s.classList.contains('open'));
    bar.innerHTML = `<button class="mini" data-secall="1">${any ? 'Open all sections' : 'Close all sections'}</button>`;
    col.prepend(bar);
  }
}
// Perks that fit a slot, weapon or socket (filters gear_perks.json).
function perksFor(opt) {
  if (!PERKS) return [];
  return PERKS.filter(p => {
    // jewellery takes the ward / calming / lucky gems (marked Amulet, Ring, Earring), never runeglass, which the game
    // only allows on weapons and armour
    if (opt.gem === 'Jewelry') return p.t === 'Gem' && ['Amulet', 'Ring', 'Earring'].some(x => p.s.includes(x));
    if (opt.gem) return p.t === 'Gem' && p.s.includes(opt.gem);
    if (opt.charmW) return p.t === 'SkillCharm' && p.w.includes(opt.charmW);
    if (opt.off) return p.t === 'OffensiveCharm' || p.t === 'DefensiveCharm';
    if (opt.slot)
      return (
        p.t !== 'Gem' &&
        p.t !== 'SkillCharm' &&
        (p.s.includes(opt.slot) || p.s.includes('Armor') || p.s.includes('Jewelry'))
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
  (PERKS || []).forEach(p => {
    if (S10NAMES[p.n]) p.n = S10NAMES[p.n];
    // gem names in gear_perks.json carry an extra word ("Elemental Ward IV   Imbued", "Penetrating II   Penetrating");
    // the game and every item's gem list call them just "Elemental Ward IV", so drop it. Without this, only Calming
    // and Lucky (which have no extra word) matched the item gem lists.
    if (p.t === 'Gem' && p.n.includes('   ')) p.n = p.n.split('   ')[0];
  });
}
const s10Fix = v =>
  typeof v === 'string'
    ? v.replace(S10RX, m => S10NAMES[m]).replace(/\b(I|II|III|IV) {3}[A-Za-z]+\b/g, '$1') // old long gem names

    : Array.isArray(v)
      ? v.map(s10Fix)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, s10Fix(x)]))
        : v;
// Find a perk in gear_perks.json by name. want = 'Gem' prefers the gem when a gem and a charm share a name
// (Empowered II is both).
const perkByName = (n, want) => {
  if (!n) return null;
  n = s10Fix(n);
  const P = PERKS || [];
  return (want && P.find(p => p.n === n && p.t === want)) || P.find(p => p.n === n) || P.find(p => p.n.startsWith(n + '  ')) || null;
};
// A <datalist> of perks, used by the picker popup.
function dl(id, list) {
  return `<datalist id="${id}">${list
    .slice(0, 900)
    .map(p => `<option value="${esc(p.n)}">${esc(p.d.slice(0, 170))}</option>`)
    .join('')}</datalist>`;
}
// The "Item (optional)" box at the top of a slot.
function itemField(path, val, listId) {
  const it = itemByName(val);
  return `<div class="pkrow itm">${itemIcon(it, 28)}<input class="pk item" list="${listId}" data-gi="${path}" value="${esc(val || '')}" placeholder="Item (optional) — type to search">${val ? `<button type="button" class="pkx" data-clear="${path}" aria-label="Clear ${esc(val)}" title="Clear">&times;</button>` : ''}${val && it ? `<button class="crbtn" data-craftfind="${esc(val)}" title="How do I craft ${esc(val)}?">&#9874;&#65039;</button>` : ''}</div>`;
}
// The list of items (plus plain-gear choices) for a slot.
function itemDL(id, filt) {
  if (!ITEMDB) return '';
  const old = LS.get('nw_showold', false); // pre-Nighthaven items only when asked for
  // every item for the slot, named or not (plain drops and crafted gear like Gorgon's Rapier too); Season 10 first
  const kindOf = i => (i.r === 'Loot' ? 'Plain drop' : i.r === 'Crafting' ? 'Crafted' : i.r);
  const l = ITEMDB.items
    .filter(i => filt(i) && (old || !i.pre))
    .sort((a, b) => !!a.pre - !!b.pre || b.g - a.g || a.n.localeCompare(b.n))
    .slice(0, 1500);
  return `<datalist id="${id}">${l.map(i => `<option value="${esc(i.n)}">${i.rp === undefined ? '' : i.pre ? 'Pre-Nighthaven · ' : 'Season 10 · '}${esc(kindOf(i))} · GS ${i.g}${i.w ? ' · ' + i.w : ''}</option>`).join('')}</datalist>`;
}
// A gem or perk input with its picture and an x to clear it.
function pin2(path, val, listId, ph) {
  const ic = icoFor(val);
  return `<div class="pkrow">${ic ? `<img class="ico" src="${ic}" alt="">` : '<span class="ico none"></span>'}<input class="pk" list="${listId}" data-g="${path}" value="${esc(val || '')}" placeholder="${ph}">${val ? `<button type="button" class="pkx" data-clear="${path}" aria-label="Clear ${esc(val)}" title="Clear">&times;</button>` : ''}</div>`;
}
/* ===== Season 10 sockets: every item has its own layout of charm sockets (offense / defense / skill / any), rolled perks,
   fixed perks, an infix and a gem slot. Items without known data (or no item picked) get the general crafted layout. ===== */
const SOCK_MAX = 4,
  ROLL_MAX = 4;
const SOCKNAME = { O: 'Offense', D: 'Defense', S: 'Skill', A: 'Any type' };
const CHARMT = { OffensiveCharm: 'O', DefensiveCharm: 'D', SkillCharm: 'S' };
// Where a slot's item, gem, perks and charms are stored in G, by slot kind (w / a / j).
function slotRef(kind, id, g = G) {
  if (kind === 'w')
    return {
      o: g,
      item: 'w' + id + 'item',
      gem: 'w' + id + 'gem',
      perks: ['p1', 'p2', 'p3', 'p4'].map(k => 'w' + id + k),
      charms: ['perk', 'off', 'c3', 'c4'].map(k => 'w' + id + k),
      fp: 'w' + id + 'fp', // fixed perks chosen for a plain drop (2 or 3 ...), '' = the item's usual number
      path: k => k,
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
    path: k => base + k,
    label: id
  };
}
// Every slot in the loadout: 2 weapons, 5 armour, 3 jewellery.
function allSlots(g = G) {
  return [
    ['w', 1],
    ['w', 2]
  ]
    .concat(
      ARMOR_SLOTS.map(s => ['a', s]),
      JEW_SLOTS.map(s => ['j', s])
    )
    .map(([k, i]) => Object.assign(slotRef(k, i, g), { kind: k, id: i }));
}
/* plain (non-named) gear: the three kinds from the Season 10 gearing guides */
const GENERIC_GEAR = [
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
const genericGear = n => GENERIC_GEAR.find(g => g.n === n);
const GENERIC_RAR = ['Loot', 'Crafting']; // plain drops and crafted items: picked by gear score, not by name
// Plain items for a slot, one per gear score, from the game's own item list (so their perks, gems and charms are exactly
// the game's). Crafted 730 gear is added when the game data has no crafted item for that slot.
function genericOptions(kind, id) {
  if (!ITEMDB) return [];
  const slot = kind === 'w' ? 'Weapon' : id,
    type = kind === 'w' ? (G['w' + id] === 'Sword and Shield' ? 'Sword' : G['w' + id]) : '',
    wt = kind === 'a' ? G.armor[id].wt : '';
  const l = ITEMDB.items.filter(
    i => i.rp !== undefined && !i.pre && GENERIC_RAR.includes(i.r) && i.s === slot && (!type || i.t === type) && (!wt || !i.w || i.w === wt)
  );
  const byGs = {};
  l.forEach(i => (byGs[i.g] = byGs[i.g] || i));
  const out = Object.values(byGs).map(i => ({
    n: i.n,
    g: i.g,
    src: i.r === 'Crafting' ? 'Crafted' : 'Drop', // shown as a tag on the button
    d: `${i.inf ? 'infix ' + i.inf + ', ' : ''}${i.rp} fixed perk${i.rp === 1 ? '' : 's'}, ${(i.k || '').length} socket${(i.k || '').length === 1 ? '' : 's'}${i.gi ? ' (the gem takes one)' : ''}`
  }));
  if (!out.some(o => o.g === 730)) out.push({ n: 'Crafted gear (730 GS)', g: 730, src: 'Crafted', d: '2 fixed perks, 3 sockets (the gem takes one)' });
  return out.sort((a, b) => b.g - a.g);
}
// The item part of a slot's popup: plain item by gear score, or search for a named item.
function itemPicker(kind, id, path, val, listId) {
  const opts = genericOptions(kind, id);
  return `<div class="ipick"><div class="ipl">Plain item by gear score</div><div class="gsbtns">${opts
    .map(o => `<button type="button" class="gsbtn ${val === o.n && !(SLOTEDIT && SLOTEDIT.qf) ? 'on' : ''}" data-gsitem="${esc(path)}|${esc(o.n)}" title="${esc(o.n)} (${o.src === 'Crafted' ? 'crafted' : 'dropped'}): ${esc(o.d)}"><span class="gstop"><b>${o.g}</b><em class="gssrc ${o.src === 'Crafted' ? 'craft' : 'drop'}">${o.src}</em></span><span>${esc(o.d)}</span></button>`)
    .join('')}</div>
    ${typeof seQuickHTML === 'function' ? seQuickHTML(kind, id, path) : ''}
    ${(() => {
      const it = itemByName(val),
        ch = val ? fpChoices(it, val) : [];
      if (!ch.length) return '';
      const S = slotRef(kind, id),
        cur = itemLayout(it, val, S.o[S.fp]).r;
      return `<div class="ipl">Fixed perks on this drop <span class="dimtx">(drops vary: the rest of its 5 lines are sockets, and the gem takes one)</span></div><div class="fpbtns">${ch.map(n => `<button type="button" class="fpbtn ${cur === n ? 'on' : ''}" data-fpset="${n}">${n} fixed &middot; ${5 - (itemLayout(it, val, n).inf ? 1 : 0) - itemLayout(it, val, n).fx.length - n} socket${5 - (itemLayout(it, val, n).inf ? 1 : 0) - itemLayout(it, val, n).fx.length - n === 1 ? '' : 's'}</button>`).join('')}</div>`;
    })()}
    <div class="ipl">Or search any item by name <span class="dimtx">(named, plain drops and crafted, e.g. Gorgon's Rapier)</span></div>${itemField(path, opts.some(o => o.n === val) || genericGear(val) ? '' : val, listId)}
    <label class="dimtx tiny oldtog"><input type="checkbox" data-showold ${LS.get('nw_showold', false) ? 'checked' : ''}> Also list older (pre-Nighthaven) items</label></div>`;
}
const SLOT_CAP = 5; // no item ever has more than 5 perk lines (gem, infix, fixed perks and charm sockets together)
// An item's socket layout: charm sockets (k), fixed perks, infix, gem, rolled perks.
function baseLayout(it, name) {
  if (it && it.rp !== undefined)
    return {
      k: it.k || '',
      kp: it.kp || [],
      fx: it.fx || [],
      inf: it.inf || '',
      ng: !!it.ng,
      gp: it.gp || '',
      gi: !!it.gi,
      pre: !!it.pre,
      r: it.rp,
      known: true
    };
  const g = !it && name ? genericGear(name) : null;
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
function itemLayout(it, name, fp) {
  const L = baseLayout(it, name);
  const plain = (it && GENERIC_RAR.includes(it.r)) || (L.generic && !L.generic.pre && !L.generic.flex);
  fp = +fp || 0;
  if (!fp || !L.known || L.pre || !plain) return L;
  const lines = 5 - (L.inf ? 1 : 0) - L.fx.length,
    f = Math.max(1, Math.min(fp, lines - 1));
  return Object.assign({}, L, { r: f, k: 'A'.repeat(lines - f), kp: [], gi: true, ng: false, fpOn: true });
}
// How many fixed perks a plain item can be chosen with (empty for items whose layout is fixed).
function fpChoices(it, name) {
  const L = baseLayout(it, name);
  const plain = (it && GENERIC_RAR.includes(it.r)) || (L.generic && !L.generic.pre && !L.generic.flex);
  if (!L.known || L.pre || !plain) return [];
  const lines = 5 - (L.inf ? 1 : 0) - L.fx.length;
  return [1, 2, 3].filter(n => n <= lines - 1);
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
  const fx = n => (typeof s10Fix === 'function' ? s10Fix(n) : n);
  POOLS.roll = POOLS.roll.map(l => l.map(fx));
  POOLS.sock = POOLS.sock.map(o => Object.fromEntries(Object.entries(o).map(([k, l]) => [k, l.map(fx)])));
  const lab = {};
  Object.entries(POOLS.lab || {}).forEach(([n, l]) => (lab[fx(n)] = l));
  POOLS.lab = lab;
}
// A perk's exclusive label (perks with the same label can't share an item).
const labOf = n => (POOLS && POOLS.lab ? POOLS.lab[String(n || '').trim()] || '' : '');
function poolLists(kind, it, id, name) {
  if (!POOLS) return null;
  let pl, pc;
  if (it && it.pl !== undefined && it.pc !== undefined) {
    pl = it.pl;
    pc = it.pc;
  } else {
    const g = !it && name ? genericGear(name) : null; // plain Season 10 gear: the crafted-gear perk list for that weapon type or slot
    if (!g || g.pre || !POOLS.gen) return null;
    const key = kind === 'w' ? { 'Sword and Shield': 'Sword' }[G['w' + id]] || G['w' + id] : id;
    const e = POOLS.gen[key];
    if (!e) return null;
    [pl, pc] = e;
  }
  const x = kind === 'w' ? '' : 'x';
  return {
    pool: true,
    pl,
    pc,
    gem: 'pg' + kind + pc,
    roll: 'pr' + pl,
    cO: 'pO' + pc,
    cD: 'pD' + pc,
    cS: 'pS' + pc + x,
    cA: 'pA' + pc + x
  };
}
function poolDLs(gemBase) {
  if (!POOLS) return '';
  const done = new Set();
  let h = '';
  const asP = ns => ns.map(n => perkByName(n) || { n, d: '' });
  const skills = new Set(
    PERKS.filter(p => p.t === 'SkillCharm' && [G.w1, G.w2].some(w => p.w.includes(w))).map(p => p.n)
  );
  const add = (id, f) => {
    if (done.has(id)) return;
    done.add(id);
    h += f();
  };
  allSlots(G).forEach(S => {
    const it = itemByName(S.o[S.item]);
    const L = poolLists(S.kind, it, S.id, S.o[S.item]);
    if (!L) return;
    const sp = POOLS.sock[L.pc] || {},
      x = S.kind !== 'w';
    add(L.roll, () => dl(L.roll, asP(POOLS.roll[L.pl] || [])));
    add(L.gem, () => {
      const base = gemBase[S.kind] || [];
      const ok = new Set(sp.g || []);
      const l = base.filter(p => ok.has(p.n));
      return dl(L.gem, l.length ? l : base);
    });
    add(L.cO, () => dl(L.cO, asP(sp.O || [])));
    add(L.cD, () => dl(L.cD, asP(sp.D || [])));
    const S2 = x ? (sp.S || []).filter(n => skills.has(n)).concat((sp.S || []).filter(n => !skills.has(n))) : sp.S || []; // armour / jewellery: any weapon, yours first
    add(L.cS, () => dl(L.cS, asP(S2)));
    add(L.cA, () => dl(L.cA, asP((sp.O || []).concat(sp.D || [], S2))));
  });
  return h;
}
// How many of an item's 5 lines the player can use.
function slotCap(L) {
  const n = (L.ng ? 0 : 1) + (L.inf ? 1 : 0) + L.fx.length + L.r + L.k.length - (L.gi ? 1 : 0);
  return Math.min(SLOT_CAP, n);
}
// O / D / S for a charm name, "" for anything else.
function charmType(name) {
  const p = perkByName(name);
  return p ? CHARMT[p.t] || '' : '';
}
// A fixed (rolled) perk input, with a red note if it doesn't fit.
function rollField(path, val, listId, ph, era) {
  const t = val ? charmType(val) : '';
  const ii = val && / II$/.test(val),
    known = val && perkByName(val);
  const allowed = rollField.allowed;
  const warn =
    !t && val && allowed && !allowed.has(val)
      ? "This item can't roll that perk (it isn't in the item's perk list)"
      : t
        ? era === 'old'
          ? `${SOCKNAME[t]} charm: pre-Nighthaven gear can't take charms`
          : `${SOCKNAME[t]} charm: put it in a charm socket. Fixed perks can't be swapped for charms`
        : known && era === 'old' && ii
          ? 'Season 10 (II) perk: these only roll on Nighthaven gear'
          : known && era === 's10' && !ii
            ? 'Old perk: Nighthaven gear rolls the II versions'
            : '';
  return (
    pin2(path, val, listId, ph).replace(
      '<div class="pkrow">',
      `<div class="pkrow${warn ? ' misfit' : ''}">`
    ) + (warn ? `<div class="misfitmsg">${esc(warn)}</div>` : '')
  );
}
// A charm socket input with its type badge, red note if the charm doesn't fit.
function charmField(path, val, t, listId, pre) {
  const ct = val ? charmType(val) : '',
    p = val ? perkByName(val) : null;
  const warn = !val
    ? ''
    : !p
      ? ''
      : !ct
        ? 'Not a charm: rolled perks go in the perk fields'
        : t !== 'A' && ct !== t
          ? `${SOCKNAME[ct]} charm, but this is ${t === 'O' ? 'an' : 'a'} ${SOCKNAME[t].toLowerCase()} socket`
          : '';
  const ic = icoFor(val);
  return `<div class="pkrow sock${warn ? ' misfit' : ''}"><span class="skt skt-${t}" title="${SOCKNAME[t]} socket">${t === 'A' ? 'Any' : SOCKNAME[t]}</span>${ic ? `<img class="ico" src="${ic}" alt="">` : ''}<input class="pk" list="${listId}" data-g="${path}" value="${esc(val || '')}" placeholder="${t === 'A' ? 'Charm (any type)' : SOCKNAME[t] + ' charm'}${pre ? ' · comes with ' + esc(pre) : ''}">${val ? `<button type="button" class="pkx" data-clear="${path}" aria-label="Clear ${esc(val)}" title="Clear">&times;</button>` : ''}</div>${warn ? `<div class="misfitmsg">${esc(warn)}</div>` : ''}`;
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
  const S = slotRef(kind, id),
    o = S.o,
    it = itemByName(o[S.item]),
    L = itemLayout(it, o[S.item], o[S.fp]),
    nm = it ? it.n : L.generic ? L.generic.n : '';
  const PL = poolLists(kind, it, id, o[S.item]);
  if (PL) lists = PL;
  rollField.allowed = PL ? new Set(POOLS.roll[PL.pl] || []) : null;
  const sp = PL ? POOLS.sock[PL.pc] || {} : null;
  let h = '',
    used = 0,
    over = 0;
  const era = L.known ? (L.pre ? 'old' : it || L.generic ? 's10' : '') : '';
  const rl = lists.pool
    ? lists.roll
    : era === 'old'
      ? lists.roll + 'o'
      : era === 's10'
        ? lists.roll + '2'
        : lists.roll;
  if (era === 'old')
    h += `<div class="eranote"><span class="era era-old">Pre-Nighthaven</span> No charm sockets: its perks rolled when it dropped and can't be changed.</div>`;
  else if (era === 's10' && it)
    h += `<div class="eranote"><span class="era era-s10">Season 10</span> Fixed perks plus charm sockets.</div>`;
  const ov = (path, val, list, why) => {
    over++;
    return overField(path, val, list, why);
  };
  const fixedN = (L.inf ? 1 : 0) + L.fx.length;
  used += fixedN;
  if (L.known && fixedN)
    h += `<div class="fixedp">${L.inf ? `<span class="fx inf" title="Infix: comes with the item">&#10022; ${esc(L.inf)}</span>` : ''}${L.fx.map(f => `<span class="fx" title="Fixed perk: comes with the item and can't be changed">&#128274; ${esc(f)}</span>`).join('')}</div>`;
  // sockets the player can fill. When the gem lives in an "any" socket (gi), gem and last "any" socket share one slot
  let k = L.k.split(''),
    kp = L.kp.slice();
  const lastA = k.lastIndexOf('A');
  const gemOn = !L.ng && !!o[S.gem];
  // World drop: 2 fixed perks + 3 sockets or 3 fixed perks + 2 sockets, so it uses the open 5-slot layout below
  const flex = !!(L.generic && L.generic.flex);
  const shared = L.gi && !L.ng && lastA >= 0 && !flex;
  const lastAOn = shared && !!o[S.charms[lastA]] && !kp[lastA];
  let gemHidden = false;
  if (shared && gemOn) {
    k[lastA] = '';
  } // the gem took the socket
  else if (shared && lastAOn) gemHidden = true; // a charm took it, so no room for a gem
  if (L.ng) {
    h += `<div class="pkrow nosock"><span class="ico none"></span><span class="dimtx tiny">No gem slot on this item</span></div>`;
    if (o[S.gem]) h += ov(S.path(S.gem), o[S.gem], lists.gem, 'This item has no gem slot');
  } else if (gemHidden)
    h += `<div class="pkrow nosock"><span class="ico none"></span><span class="dimtx tiny">Gem: no room. The gem shares a socket with charm ${lastA + 1}; clear that charm to add a gem.</span></div>`;
  else {
    h += pin2(
      S.path(S.gem),
      o[S.gem],
      lists.gem,
      L.gp ? 'Gem · comes with ' + L.gp : shared ? 'Gem · takes charm socket ' + (lastA + 1) : 'Gem'
    );
    if (gemOn) used++;
  }
  if (L.known && !flex) {
    S.perks.forEach((p, i) => {
      if (i < L.r) {
        h += rollField(
          S.path(p),
          o[p],
          rl,
          era === 'old' ? 'Rolled perk ' + (i + 1) : 'Fixed perk ' + (i + 1) + ' (rolled or crafted)',
          era
        );
        if (o[p]) used++;
      } else if (o[p])
        h += ov(S.path(p), o[p], rl, `${nm} has ${L.r || 'no'} fixed perk${L.r === 1 ? '' : 's'}`);
    });
    S.charms.forEach((c, i) => {
      const t = k[i];
      if (t) {
        h += charmField(S.path(c), o[c], t, lists['c' + t], kp[i]);
        if (o[c]) used++;
      } else if (o[c])
        h += ov(
          S.path(c),
          o[c],
          lists.cA,
          shared && gemOn && i === lastA
            ? 'The gem is using this socket'
            : era === 'old'
              ? 'Pre-Nighthaven gear has no charm sockets'
              : `${nm} has ${L.k.length || 'no'} charm socket${L.k.length === 1 ? '' : 's'}`
        );
    });
  } else {
    // no item picked: 5 slots in all, and the gem counts as one of them
    let room = SLOT_CAP - used;
    const pf = [],
      cf = [];
    S.perks.forEach((p, i) => {
      if (o[p] && i < (flex ? 3 : ROLL_MAX) && room > 0) {
        pf.push(i);
        room--;
      }
    });
    S.charms.forEach((c, i) => {
      if (o[c] && i < (flex ? 3 : SOCK_MAX) && room > 0) {
        cf.push(i);
        room--;
      }
    });
    const lastP = pf.length ? Math.max(...pf) : -1,
      lastC = cf.length ? Math.max(...cf) : -1;
    const openP = room > 0 && lastP + 1 < 3 ? lastP + 1 : -1; // offer one empty field of each while there is room
    const openC = room > 0 && lastC + 1 < (flex ? 3 : SOCK_MAX) ? lastC + 1 : -1;
    S.perks.forEach((p, i) => {
      if (pf.includes(i) || i === openP) {
        h += rollField(S.path(p), o[p], lists.roll, 'Fixed perk ' + (i + 1) + ' (rolled or crafted)');
        if (o[p]) used++;
      } else if (o[p]) h += ov(S.path(p), o[p], lists.roll, 'Over the 5-slot limit');
    });
    S.charms.forEach((c, i) => {
      if (cf.includes(i) || i === openC) {
        h += charmField(S.path(c), o[c], 'A', lists.cA, '');
        if (o[c]) used++;
      } else if (o[c]) h += ov(S.path(c), o[c], lists.cA, 'Over the 5-slot limit');
    });
  }
  const cap = L.known ? slotCap(L) : SLOT_CAP;
  if (L.known && !L.k.length && !L.r && !fixedN && era !== 'old')
    h += `<div class="dimtx tiny">This item takes no charms or extra perks.</div>`;
  const bits = [];
  if (fixedN) bits.push(fixedN + ' built in');
  if (L.known && L.r) bits.push(L.r + ' fixed perk' + (L.r === 1 ? '' : 's'));
  if (L.known && L.k.length)
    bits.push(L.k.length + ' socket' + (L.k.length === 1 ? '' : 's') + (shared ? ' (a gem takes one)' : ''));
  if (L.known && !L.ng && !shared) bits.push('gem');
  if (sp) {
    const bad = [];
    if (!L.ng && o[S.gem] && sp.g && !sp.g.includes(o[S.gem]) && !L.gp) bad.push(o[S.gem] + ' (gem)');
    S.charms.forEach(c => {
      const v = o[c];
      if (!v) return;
      const t = charmType(v);
      if (t && sp[t] && !sp[t].includes(v)) bad.push(v);
    });
    if (bad.length) {
      over += bad.length;
      h += `<div class="misfitmsg">${esc(bad.join(', '))}: doesn't fit this item in the game data (wrong weapon or item type).</div>`;
    }
  }
  if (!sp && kind === 'j' && !L.ng && o[S.gem] && !perksFor({ gem: 'Jewelry' }).some(p => p.n === o[S.gem])) {
    over++;
    h += `<div class="misfitmsg">${esc(o[S.gem])}: runeglass and weapon gems can't go on jewellery.</div>`;
  }
  rollField.allowed = null;
  // the same perk or charm can't sit on one item twice
  const seen = {},
    dups = [];
  const labs = {},
    clash = [];
  [L.inf, ...L.fx, ...S.perks.map(p => o[p]), ...S.charms.map(c => o[c])].filter(Boolean).forEach(n => {
    const b = perkBase(n);
    if (seen[b] && !dups.includes(n)) dups.push(n);
    seen[b] = 1;
    const lb = labOf(n);
    if (lb && labs[lb] && perkBase(labs[lb]) !== b) clash.push(labs[lb] + ' and ' + n);
    else if (lb) labs[lb] = n;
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
  h += `<div class="tiny socknote ${over ? 'slotover' : 'dimtx'}"><b class="slotct">${used} of ${cap} slots</b>${flex ? ' &middot; World drop: 2 fixed perks and 3 sockets, or 3 fixed perks and 2 sockets (a gem takes a socket)' : L.known ? (bits.length ? ' &middot; ' + bits.join(', ') : '') : ' &middot; No item picked: 5 slots in all (gem, fixed perks and charms). Charms can be swapped any time; fixed perks stay.'}${over && !dups.length ? ` &middot; ${over} perk${over === 1 ? '' : 's'} over the limit: clear ${over === 1 ? 'it' : 'them'}` : ''}</div>`;
  return `<div class="sockgrp" data-fx="${esc([L.inf, ...L.fx].filter(Boolean).join('|'))}">${h}</div>`;
}
// Every perk and charm chosen across the loadout.
function allChosen(g = G) {
  const out = [];
  const add = (name, where) => {
    if (!name) return;
    const p = perkByName(name);
    out.push({ name, where, p });
  };
  allSlots(g).forEach(S => {
    const o = S.o;
    add(o[S.gem], S.label + ' gem');
    S.perks.forEach(k => add(o[k], S.label));
    S.charms.forEach((k, i) => add(o[k], S.label + ' charm' + (i ? ' ' + (i + 1) : '')));
  });
  return out;
}
// Add up stats (fortify, empower, crit ...) from all chosen perks.
function totals(g = G) {
  const t = { fort: 0, emp: 0, rend: 0, dmg: 0, crit: 0, critd: 0, ls: 0, abs: 0, wkn: 0 },
    contrib = [];
  allChosen(g).forEach(c => {
    if (!c.p || !c.p.f) return;
    Object.keys(c.p.f).forEach(k => {
      if (k in t) {
        t[k] += c.p.f[k];
        contrib.push({ k, v: c.p.f[k], n: c.name, w: c.where });
      }
    });
  });
  return { t, contrib };
}
// Warnings for perks that don't stack and for wearing two artifacts of one kind.
function stackWarnings() {
  const names = allChosen().map(c => c.name);
  const out = [];
  STACKRULES.forEach(([re, label, max, advice]) => {
    const n = names.filter(x => re.test(x)).length;
    if (!n) return;
    const bad =
      label === 'Punishing runeglass' ? n > max : label === 'Freedom' ? ![0, 3, 5].includes(n) : n > max;
    out.push({ label, n, max, advice, bad });
  });
  // one weapon, one armour, one jewellery artifact
  const isArt = n => {
    const it = itemByName(n);
    return it && it.r === 'Artifact';
  };
  const grp = {
    weapon: [G.w1item, G.w2item, G.shield],
    armour: ARMOR_SLOTS.map(s => G.armor[s].item),
    jewellery: JEW_SLOTS.map(s => G.jew[s].item)
  };
  Object.entries(grp).forEach(([k, l]) => {
    const a = l.filter(isArt);
    if (a.length)
      out.push({
        label: k + ' artifact',
        n: a.length,
        max: 1,
        bad: a.length > 1,
        advice: a.length > 1 ? `only one ${k} artifact can be worn at a time (${a.join(', ')})` : a[0]
      });
  });
  return out;
}
/* ---------- presets read from the build notes' "## Full loadout" tables ---------- */
function notePresets() {
  const out = [];
  Object.values(META).forEach(m => {
    if (!m.folder.startsWith(TOP_BUILDS) || !/\n## Full loadout/.test('\n' + m.body)) return;
    const sub = m.folder.split('/').slice(1).join('/') || 'Builds';
    out.push({ name: m.name, folder: label(sub), fromNote: true, modes: noteModes(m.body) });
  });
  (PRESETS || []).forEach(p => {
    if (!out.find(o => o.name === p.name)) out.push(p);
  });
  return out;
}
// Rows of a markdown table as arrays of cells.
function tableRows(txt) {
  return txt
    .split('\n')
    .filter(l => /^\|/.test(l) && !/^\|\s*:?-/.test(l))
    .map(l => splitRow(l).map(c => c.replace(/\*\*/g, '').trim()));
}
// Read a build note's "## Full loadout" table into slots.
function parseLoadout(name) {
  const p = NAMES[name];
  if (!p) return null;
  const body = META[p].body;
  const i = body.indexOf('## Full loadout');
  if (i < 0) return null;
  let sec = body.slice(i + 15);
  const j = sec.search(/\n## /);
  if (j >= 0) sec = sec.slice(0, j);
  const part = h => {
    const k = sec.indexOf('### ' + h);
    if (k < 0) return '';
    let t = sec.slice(k);
    const e = t.slice(4).search(/\n### /);
    return e >= 0 ? t.slice(0, e + 4) : t;
  };
  const main = sec.split('\n### ')[0];
  const rows = tableRows(main);
  const head = rows.shift() || [];
  const col = n => head.findIndex(h => h.toLowerCase() === n);
  const ix = {
    slot: 0,
    item: col('item'),
    type: col('type'),
    gem: col('gem'),
    p1: col('perk 1'),
    p2: col('perk 2'),
    p3: col('perk 3'),
    ch: col('charm')
  };
  const v = (r, k) => {
    const x = ix[k] >= 0 ? r[ix[k]] || '' : '';
    return /^[–—-]$/.test(x) ? '' : x;
  };
  const slots = {};
  rows.forEach(r => {
    slots[r[0]] = {
      item: v(r, 'item'),
      type: v(r, 'type'),
      gem: v(r, 'gem'),
      p: [v(r, 'p1'), v(r, 'p2'), v(r, 'p3')],
      ch: v(r, 'ch')
    };
  });
  const ab = tableRows(part('Abilities'))
    .slice(1)
    .map(r => ({ w: r[0], a: r.slice(1).filter(x => x && !/^[–—-]$/.test(x)) }));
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
    at[0].forEach((h, k) => {
      const key = keys[h.toLowerCase()];
      if (key) attrs[key] = parseInt(at[1][k]) || 0;
    });
  }
  return { slots, abil: ab, attrs };
}
// Put a slot's perks and charms where its item really has room: drop what the item already comes with, charms go
// into sockets of their type, other perks into the fixed-perk lines (used when a build or shared loadout is loaded).
function fitSlot(kind, id) {
  const S = slotRef(kind, id),
    o = S.o,
    it = itemByName(o[S.item]),
    L = itemLayout(it, o[S.item], o[S.fp]);
  if (!L.known) return;
  const flex = !!(L.generic && L.generic.flex);
  const built = new Set([L.inf, ...L.fx, ...L.kp].filter(Boolean).map(perkBase));
  const seen = new Set();
  const names = [...S.perks.map(p => o[p]), ...S.charms.map(c => o[c])]
    .filter(n => n && !built.has(perkBase(n)))
    .filter(n => !seen.has(perkBase(n)) && seen.add(perkBase(n)));
  const charms = names.filter(n => charmType(n)),
    perks = names.filter(n => !charmType(n));
  S.perks.forEach(p => (o[p] = ''));
  S.charms.forEach(c => (o[c] = ''));
  if (L.ng) o[S.gem] = '';
  else if (L.gp) o[S.gem] = L.gp;
  if (flex) {
    // world drop: up to 3 fixed perks and 3 sockets, 5 lines in all with the gem
    perks.slice(0, 3).forEach((n, i) => (o[S.perks[i]] = n));
    charms.slice(0, 3).forEach((n, i) => (o[S.charms[i]] = n));
    return;
  }
  perks.slice(0, L.r).forEach((n, i) => (o[S.perks[i]] = n));
  const k = L.k.split('');
  if (L.gi && o[S.gem]) {
    const j = k.lastIndexOf('A');
    if (j >= 0) k[j] = ''; // the gem takes an any-type socket
  }
  k.forEach((t, i) => {
    if (L.kp[i]) o[S.charms[i]] = L.kp[i];
  });
  charms.forEach(n => {
    const t = charmType(n);
    let j = k.findIndex((sk, x) => sk === t && !o[S.charms[x]]);
    if (j < 0) j = k.findIndex((sk, x) => sk === 'A' && !o[S.charms[x]]);
    if (j >= 0) o[S.charms[j]] = n;
  });
}
// Fill the builder from a parsed build note.
function applyLoadout(name, L) {
  const real = n => (!n || (/^crafted/i.test(n) && !genericGear(n)) ? '' : n); // plain-gear choices (Crafted gear (730 GS) ...) are kept
  const wlist = CALC ? Object.keys(CALC.abilities) : [];
  ['1', '2'].forEach(n => {
    const r = L.slots['Weapon ' + n];
    if (!r) return;
    if (wlist.includes(r.type)) G['w' + n] = r.type;
    G['w' + n + 'item'] = real(r.item);
    G['w' + n + 'gem'] = r.gem;
    G['w' + n + 'p1'] = r.p[0];
    G['w' + n + 'p2'] = r.p[1];
    G['w' + n + 'p3'] = r.p[2];
    const ch = r.ch.split(/\s*\+\s*/);
    ['perk', 'off', 'c3', 'c4'].forEach((k, i) => (G['w' + n + k] = ch[i] || ''));
    G['w' + n + 'p4'] = '';
  });
  G.shield = L.slots.Shield ? real(L.slots.Shield.item) : '';
  ARMOR_SLOTS.forEach(s => {
    const r = L.slots[s];
    const a = G.armor[s];
    Object.assign(a, {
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
    if (['Light', 'Medium', 'Heavy'].includes(r.type)) a.wt = r.type;
    const ch = r.ch.split(/\s*\+\s*/);
    Object.assign(a, {
      item: real(r.item),
      gem: r.gem,
      p1: r.p[0],
      p2: r.p[1],
      p3: r.p[2],
      ch: ch[0] || '',
      ch2: ch[1] || '',
      ch3: ch[2] || '',
      ch4: ch[3] || ''
    });
  });
  JEW_SLOTS.forEach(s => {
    const r = L.slots[s];
    const j = G.jew[s];
    Object.assign(j, {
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
      const ch = r.ch.split(/\s*\+\s*/);
      Object.assign(j, {
        item: real(r.item),
        gem: r.gem,
        p1: r.p[0],
        p2: r.p[1],
        p3: r.p[2],
        ch: ch[0] || '',
        ch2: ch[1] || '',
        ch3: ch[2] || '',
        ch4: ch[3] || ''
      });
    }
  });
  const hr = L.slots.Heartrune;
  if (hr && hr.item) {
    const b = hr.item.split(' ');
    if (RVARIANTS.includes(b[0])) {
      G.runev = b.shift();
    }
    const rn = b.join(' ');
    G.rune = RUNES.find(x => x.toLowerCase() === rn.toLowerCase() || x === 'The ' + rn) || G.rune;
  }
  G.abil = { 1: [], 2: [] };
  L.abil.forEach(x => {
    const w = WT2LOAD[x.w] || x.w;
    if (w === G.w1) G.abil[1] = x.a.slice(0, 3);
    else if (w === G.w2) G.abil[2] = x.a.slice(0, 3);
  });
  G.attrs = Object.assign({ STR: 5, DEX: 5, INT: 5, FOC: 5, CON: 5 }, L.attrs);
  const tp = treePicksFromNote(name);
  G.trees = { 1: tp[G.w1] || [], 2: tp[G.w2] || [] };
  [1, 2].forEach(n => {
    const wt = G['w' + n],
      want = G.abil[n] || [];
    if (!TREES || !TREES[wt]) return;
    want.forEach(a => {
      const node = TREES[wt].some(t => t.nodes.some(x => x.n === a && x.k === 'A'));
      if (node && !G.trees[n].includes(a) && G.trees[n].length < 19) G.trees[n].push(a);
    });
    syncAbil(n, want);
  });
  SLOT_ORDER().forEach(([k, id]) => fitSlot(k, id)); // perks and charms go where each item really has room
  const named = [G.w1item, G.shield, G.w2item]
    .concat(
      ARMOR_SLOTS.map(s => G.armor[s].item),
      JEW_SLOTS.map(s => G.jew[s].item)
    )
    .filter(n => n && !genericGear(n));
  const miss = named.filter(n => !itemByName(n));
  G.note =
    `Loaded “${name}” from its Full loadout table: every slot, gem, perk, charm, abilities and attributes. Named items: ${named.length ? named.join(', ') : 'none (all crafted)'}.` +
    (miss.length ? ` Not in the item list: ${miss.join(', ')}.` : '') +
    ' Edit the table in the note to change this preset.';
}
/* ---------- simpler builder: tabs (Gear / Skill trees / Attributes), slot cards and a slot editor popup ----------
   Like NW Buddy's gear sets: every slot is a card showing the item and its lines; clicking it opens one popup with
   that slot's item, gem, perks and charms. The popup reuses sockHTML, so all the rules (5 slots, no duplicates,
   per-item perk lists) still apply. */
let GTAB = LS.get('nw_gtab', 'gear'),
  SLOTEDIT = null; // {k: 'w' | 'a' | 'j', id} while the popup is open
const SLOT_ORDER = () => [['w', 1], ['w', 2]].concat(ARMOR_SLOTS.map(s => ['a', s]), JEW_SLOTS.map(s => ['j', s]));
// The three tabs above the builder.
function gtabsHTML() {
  const pts = [1, 2].reduce((n, w) => n + ((G.trees && G.trees[w]) || []).length, 0);
  return `<div class="gtabs" role="tablist">${[
    ['gear', '&#9876; Gear'],
    ['trees', `&#127795; Skill trees <span class="dimtx">${pts}</span>`],
    ['attrs', `&#128202; Attributes <span class="dimtx">${attrTotal()}/500</span>`]
  ]
    .map(([k, l]) => `<button type="button" role="tab" class="gtab ${GTAB === k ? 'on' : ''}" aria-selected="${GTAB === k}" data-gtab="${k}">${l}</button>`)
    .join('')}</div>`;
}
// One slot card: item picture and name, then each line the item has (filled or empty), the slot count and any problems.
function gcard(kind, id, label, lists, sub) {
  const S = slotRef(kind, id),
    o = S.o,
    nm = o[S.item],
    it = itemByName(nm),
    L = itemLayout(it, nm, o[S.fp]),
    flex = !!(L.generic && L.generic.flex);
  const html = sockHTML(kind, id, lists),
    cnt = html.match(/(\d+) of (\d+) slots/),
    bad = (html.match(/class="misfitmsg"/g) || []).length;
  const rows = [];
  const row = (v, ph, cls = '') =>
    rows.push(
      `<li class="${v ? '' : 'ph'} ${cls}">${v && icoFor(v) ? `<img class="ico" src="${icoFor(v)}" alt="">` : '<span class="ico none"></span>'}<span>${esc(v || ph)}</span></li>`
    );
  if (L.known && L.inf) row(L.inf, '', 'fxr');
  if (L.known) L.fx.forEach(f => row(f, '', 'fxr'));
  if (!L.ng) row(o[S.gem], 'Gem');
  S.perks.forEach((p, i) => {
    if (o[p] || (L.known && !flex && i < L.r)) row(o[p], 'Fixed perk');
  });
  const gemSock = L.gi && !L.ng && o[S.gem] ? L.k.lastIndexOf('A') : -1; // the any-type socket the gem is using
  S.charms.forEach((c, i) => {
    const t = i === gemSock ? '' : L.k[i];
    if (o[c]) row(o[c]);
    else if (t && L.known && !flex) row('', `Empty ${t === 'A' ? 'any-type' : SOCKNAME[t].toLowerCase()} socket`);
  });
  const extra = kind === 'w' && id === 1 && G.w1 === 'Sword and Shield' && G.shield ? `<li class="fxr">${itemIcon(itemByName(G.shield), 18)}<span>Shield: ${esc(G.shield)}</span></li>` : '';
  const sel = SLOTEDIT && SLOTEDIT.k === kind && String(SLOTEDIT.id) === String(id);
  return `<button type="button" class="gcard${bad ? ' gbad' : ''}${nm ? '' : ' gempty'}${sel ? ' gsel' : ''}" data-sloted="${kind}|${esc(String(id))}" aria-label="Edit ${esc(label)}">
    <div class="gch">${it ? itemIcon(it, 44) : '<span class="iic none" style="width:44px;height:44px"></span>'}<div class="gct"><div class="gcl">${esc(label)}${sub ? ` &middot; <span class="dimtx">${esc(sub)}</span>` : ''}</div><div class="gcn">${esc(nm || 'Empty: click to choose')}</div></div>${cnt ? `<span class="gcc" title="Slots used">${cnt[1]}/${cnt[2]}</span>` : ''}</div>
    <ul class="gcr">${rows.join('')}${extra}</ul>${bad ? `<div class="gcbad">&#9888; ${bad} thing${bad > 1 ? 's' : ''} to fix</div>` : ''}</button>`;
}
// The popup for the slot being edited (empty string when none is open).
function slotEditorHTML(forms) {
  if (!SLOTEDIT || GTAB !== 'gear') return '';
  const { k, id } = SLOTEDIT,
    label = k === 'w' ? 'Weapon ' + id : id;
  return `<div class="gmodal" id="gmodal"><div class="gmbox" role="dialog" aria-label="${esc(label)}">
    <div class="gmhead"><b>${esc(label)}</b><span class="gmnav"><button type="button" class="mini" data-slotnav="-1" title="Previous slot">&lsaquo; Prev</button><button type="button" class="mini" data-slotnav="1" title="Next slot">Next &rsaquo;</button><button type="button" class="mini go" data-slotclose>Done</button></span></div>
    <div class="gmbody slots">${forms[k](k === 'w' ? +id : id)}</div></div></div>`;
}
// Wire up the tabs, the cards and the popup.
function gearUiEvents() {
  document.querySelectorAll('[data-gtab]').forEach(b => (b.onclick = () => {
    GTAB = b.dataset.gtab;
    LS.set('nw_gtab', GTAB);
    SLOTEDIT = null;
    openView('gear', false);
  }));
  document.querySelectorAll('[data-sloted]').forEach(b => (b.onclick = () => {
    const [k, id] = b.dataset.sloted.split('|');
    SLOTEDIT = { k, id: k === 'w' ? +id : id };
    openView('gear', false);
  }));
  const close = () => {
    SLOTEDIT = null;
    openView('gear', false);
  };
  document.querySelectorAll('[data-slotclose]').forEach(b => (b.onclick = close));
  document.querySelectorAll('[data-slotnav]').forEach(b => (b.onclick = () => {
    const L = SLOT_ORDER(),
      i = L.findIndex(([k, id]) => k === SLOTEDIT.k && String(id) === String(SLOTEDIT.id));
    const [k, id] = L[(i + +b.dataset.slotnav + L.length) % L.length];
    SLOTEDIT = { k, id };
    openView('gear', false);
  }));
  closeGModal(); // the previous render's popup
  const m = document.getElementById('gmodal');
  if (m) {
    document.body.appendChild(m); // out of <main>, so it covers the whole page above the header
    pickerWire(m); // the perk / gem / charm pickers inside it
    // sit just under the card that was clicked (or above it near the bottom of the screen), scrolling with the page
    const card = document.querySelector(`[data-sloted="${SLOTEDIT.k}|${CSS.escape(String(SLOTEDIT.id))}"]`);
    if (card) {
      const r = card.getBoundingClientRect(),
        w = Math.min(460, innerWidth - 16);
      m.style.width = w + 'px';
      m.style.left = Math.max(8, Math.min(r.left + scrollX, scrollX + innerWidth - w - 8)) + 'px';
      m.style.top = r.bottom + scrollY + 6 + 'px';
      const mh = m.offsetHeight;
      if (r.bottom + 6 + mh > innerHeight && r.top - 6 - mh > 0) m.style.top = r.top + scrollY - 6 - mh + 'px';
    }
    m.querySelectorAll('[data-gsitem]').forEach(b => (b.onclick = () => {
      const [path, name] = b.dataset.gsitem.split('|');
      const inp = m.querySelector(`input[data-gi="${CSS.escape(path)}"]`);
      if (!inp) return;
      const S = slotRef(SLOTEDIT.k, SLOTEDIT.id);
      S.o[S.fp] = ''; // a new item starts with its usual number of fixed perks
      SLOTEDIT.qf = ''; // picking by gear score switches the quick filter off
      inp.value = name;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }));
    // quick filter buttons (Admin > Site editor): switch one on to list its items, click an item to use it
    m.querySelectorAll('[data-qf]').forEach(b => (b.onclick = () => {
      SLOTEDIT.qf = SLOTEDIT.qf === b.dataset.qf ? '' : b.dataset.qf;
      openView('gear', false);
    }));
    m.querySelectorAll('[data-qfitem]').forEach(b => (b.onclick = () => {
      const v = b.dataset.qfitem, cut = v.indexOf('|');
      const inp = m.querySelector(`input[data-gi="${CSS.escape(v.slice(0, cut))}"]`);
      if (!inp) return;
      const S = slotRef(SLOTEDIT.k, SLOTEDIT.id);
      S.o[S.fp] = '';
      SLOTEDIT.qf = '';
      inp.value = v.slice(cut + 1);
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }));
    m.querySelectorAll('[data-fpset]').forEach(b => (b.onclick = () => {
      const S = slotRef(SLOTEDIT.k, SLOTEDIT.id);
      S.o[S.fp] = +b.dataset.fpset;
      fitSlot(SLOTEDIT.k, SLOTEDIT.id); // move perks and charms into the new split
      saveG();
      openView('gear', false);
    }));
    m.querySelectorAll('[data-showold]').forEach(c => (c.onchange = () => {
      LS.set('nw_showold', c.checked);
      openView('gear', false);
    }));
  }
  if (!window.__gmClick) {
    // a click anywhere outside the popup (and outside its option lists) closes it
    window.__gmClick = 1;
    document.addEventListener('mousedown', e => {
      if (!SLOTEDIT) return;
      const t = e.target;
      if (t.closest('#gmodal, .pkpop, #pickbox, [data-sloted]')) return;
      if (typeof SE !== 'undefined' && SE && (!SE.browse || t.closest('.se-ui'))) return; // Site editor: keep it open to edit it
      close();
    });
  }
  if (!window.__gmKey) {
    // Escape closes the popup (unless the perk picker is open, which Escape closes first)
    window.__gmKey = 1;
    document.addEventListener('keydown', e => {
      if (typeof SE !== 'undefined' && SE && !SE.browse) return; // Site editor uses Escape itself
      if (e.key === 'Escape' && SLOTEDIT && !(typeof PKPOP !== 'undefined' && PKPOP && PKPOP.inp)) close();
    });
  }
}
// Draw the loadout builder page.
function viewGear() {
  [1, 2].forEach(n => {
    const c = cleanTree(G['w' + n], G.trees[n]);
    if (c.length !== (G.trees[n] || []).length) {
      G.trees[n] = c;
      saveG();
    }
    const before = JSON.stringify(G.abil[n] || []);
    syncAbil(n);
    if (JSON.stringify(G.abil[n]) !== before) saveG();
  });
  if (!PERKS) return `<h1>Loadout builder</h1><p class="lede">gear_perks.json did not load.</p>`;
  const { t, contrib } = totals();
  const warn = stackWarnings();
  const wlist = [
    ...new Set((CALC ? Object.keys(CALC.abilities) : []).concat(['Sword and Shield', 'War Hammer']))
  ].sort();
  const counts = {};
  ARMOR_SLOTS.forEach(s => (counts[G.armor[s].wt] = (counts[G.armor[s].wt] || 0) + 1));
  const load = counts.Heavy >= 3 ? 'Heavy' : counts.Light >= 4 ? 'Light' : 'Medium';
  const gemW = dl('gem_w', perksFor({ gem: 'Weapon' }));
  const gemA = dl('gem_a', perksFor({ gem: 'Armor' }));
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
  const byT = t => PERKS.filter(p => p.t === t),
    skillFor = ws => PERKS.filter(p => p.t === 'SkillCharm' && ws.some(w => p.w.includes(w))),
    // armour and jewellery take any weapon's skill charm: your two weapons' charms first, then the rest
    skillAll = () => skillFor([G.w1, G.w2]).concat(PERKS.filter(p => p.t === 'SkillCharm' && ![G.w1, G.w2].some(w => p.w.includes(w))));
  const gen = f => PERKS.filter(p => p.t === 'Generated' && f(p.s));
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
      gen(s => s.includes('Weapon'))
    ) +
    dl(
      'rA',
      gen(s => s.some(x => ['Armor', ...ARMOR_SLOTS].includes(x)))
    ) +
    dl(
      'rJ',
      gen(s => s.some(x => ['Jewelry', ...JEW_SLOTS].includes(x)))
    ) +
    ['W', 'A', 'J']
      .map(c => {
        const f =
          c === 'W'
            ? s => s.includes('Weapon')
            : c === 'A'
              ? s => s.some(x => ['Armor', ...ARMOR_SLOTS].includes(x))
              : s => s.some(x => ['Jewelry', ...JEW_SLOTS].includes(x));
        const all = gen(f);
        return (
          dl(
            'r' + c + '2',
            all.filter(p => / II$/.test(p.n))
          ) +
          dl(
            'r' + c + 'o',
            all.filter(p => !/ II$/.test(p.n))
          )
        );
      })
      .join('');
  const LW = n => ({ gem: 'gem_w', roll: 'rW', cO: 'cO', cD: 'cD', cS: 'cS' + n, cA: 'cA' + n }),
    LA = { gem: 'gem_a', roll: 'rA', cO: 'cO', cD: 'cD', cS: 'cSx', cA: 'cAx' },
    LJ = { gem: 'gem_j', roll: 'rJ', cO: 'cO', cD: 'cD', cS: 'cSx', cA: 'cAx' };
  const wType = w =>
    Object.keys(WT2LOAD)
      .filter(k => WT2LOAD[k] === w)
      .concat([w]);
  const itDL =
    itemDL('it_w1', i => i.s === 'Weapon' && wType(G.w1).includes(i.t)) +
    itemDL('it_w2', i => i.s === 'Weapon' && wType(G.w2).includes(i.t)) +
    itemDL('it_sh', i => i.s === 'Shield') +
    ARMOR_SLOTS.map(s => itemDL('it_' + s, i => i.s === s)).join('') +
    JEW_SLOTS.map(s => itemDL('it_' + s, i => i.s === s)).join('');
  const wrow = n => `<div class="slot"><div class="sh">Weapon ${n}</div>
    <select data-g="w${n}">${wlist.map(w => `<option ${G['w' + n] === w ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select>
    ${itemPicker('w', n, 'w' + n + 'item', G['w' + n + 'item'], 'it_w' + n)}
    ${n === 1 && G.w1 === 'Sword and Shield' ? itemField('shield', G.shield, 'it_sh') : ''}
    ${sockHTML('w', n, LW(n))}</div>`;
  const arow = s => `<div class="slot"><div class="sh">${s}</div>
    ${itemPicker('a', s, 'armor.' + s + '.item', G.armor[s].item, 'it_' + s)}
    <select data-g="armor.${s}.wt">${['Light', 'Medium', 'Heavy'].map(w => `<option ${G.armor[s].wt === w ? 'selected' : ''}>${w}</option>`).join('')}</select>
    ${sockHTML('a', s, LA)}</div>`;
  const jrow = s => `<div class="slot"><div class="sh">${s}<i class="warnlite">no attributes in S10</i></div>
    ${itemPicker('j', s, 'jew.' + s + '.item', G.jew[s].item, 'it_' + s)}
    ${sockHTML('j', s, LJ)}</div>`;
  const chosen = allChosen().filter(c => c.p);
  const byGroup = {};
  const allP = notePresets();
  const com = communityLos();
  const modeList = MODES.map(x => x[0]).filter(m => allP.some(p => (p.modes || []).includes(m)));
  const comTags = LO_TAGS.filter(t => com.some(x => loTags(x.mode).includes(t)));
  const isCom = /^community/.test(G.mode || ''),
    comTag = isCom ? G.mode.split(':')[1] || '' : '';
  if (G.mode && !isCom && !modeList.includes(G.mode)) G.mode = '';
  if (isCom) {
    com
      .filter(x => !comTag || loTags(x.mode).includes(comTag))
      .forEach(x => {
        const k = comTag || 'Community';
        (byGroup[k] = byGroup[k] || []).push({
          name: x.name + (x.by ? ' · ' + x.by : ''),
          value: 'c:' + x.code,
          fromNote: true
        });
      });
  } else
    allP
      .filter(p => !G.mode || (p.modes || []).includes(G.mode))
      .forEach(p => {
        const k = G.mode || p.folder;
        (byGroup[k] = byGroup[k] || []).push(p);
      });
  const pDL = poolDLs({
    w: perksFor({ gem: 'Weapon' }),
    a: perksFor({ gem: 'Armor' }),
    j: perksFor({ gem: 'Jewelry' })
  });
  return (
    gemW +
    gemA +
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
    <label class="lof"><span>Mode</span><select id="modesel"><option value="">All vault builds</option><optgroup label="Vault builds by mode">${modeList.map(m => `<option ${G.mode === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</optgroup>
      <optgroup label="Community (${com.length})"><option value="community" ${G.mode === 'community' ? 'selected' : ''}>Community: all</option>${comTags.map(t => `<option value="community:${esc(t)}" ${G.mode === 'community:' + t ? 'selected' : ''}>Community: ${esc(t)}</option>`).join('')}</optgroup></select></label>
    <label class="lof"><span>Build</span><select id="presetsel"><option value="">&mdash; pick one &mdash;</option>
      ${isCom && !Object.keys(byGroup).length ? '<option disabled>No community loadouts yet</option>' : ''}${Object.keys(
        byGroup
      )
        .sort()
        .map(
          g =>
            `<optgroup label="${esc(g)}">` +
            byGroup[g]
              .map(
                p =>
                  `<option value="${esc(p.value || p.name)}">${esc(p.name)}${p.fromNote ? '' : ' (no loadout table)'}</option>`
              )
              .join('') +
            `</optgroup>`
        )
        .join('')}
</select></label>
    <div class="lbtns"><button class="mini go" id="loadpreset">Load</button><button class="mini" id="clearload">Empty everything</button></div></div>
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
      <h2>&#9876; Weapons</h2><div class="gcards">${gcard('w', 1, 'Weapon 1', LW(1), G.w1)}${gcard('w', 2, 'Weapon 2', LW(2), G.w2)}</div>
      <h2>&#128737; Armour <span class="loadtag">${load} load</span></h2>
      <div class="gcards">${ARMOR_SLOTS.map(s => gcard('a', s, s, LA, G.armor[s].wt)).join('')}</div>
      <h2>&#128141; Jewellery</h2><div class="gcards">${JEW_SLOTS.map(s => gcard('j', s, s, LJ)).join('')}</div>
      <h2>&#10024; Heartrune</h2>
      <div class="slot wide">
        ${icoFor(G.rune, 'Heartrune') ? `<img class="ico big" src="${icoFor(G.rune, 'Heartrune')}" alt="">` : ''}
        <select data-g="runev">${RVARIANTS.map(v => `<option ${G.runev === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <select data-g="rune">${RUNES.map(r => `<option ${G.rune === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
        <a class="wl" data-note="Heart Runes">What each one does &rarr;</a>
      </div>
` : ''}
      ${GTAB === 'trees' ? `      <h2>&#127795; Skill trees</h2>
      ${[1, 2].map(n => skillTreeHTML(G['w' + n], G.trees[n], n) + abilPanel(n)).join('')}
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
            ([k, l]) =>
              `<tr><td>${l}</td><td class="r">${t[k] ? '+' + t[k].toFixed(1) + '%' : '&ndash;'}</td></tr>`
          )
          .join('')}
      </tbody></table></div>
      <button class="mini go" id="tocalc">Send to the calculator &rarr;</button>
      <div class="callout note mini-co"><span class="ci">&#8505;</span><div><p>These are the numbers written on the perks, added up. Most only apply in a condition &mdash; on block, while exhausted, against a slowed target. Treat the total as "everything at once", which is your ceiling, not your average.</p></div></div>
      ${warn.length ? `<h3>Stack checks</h3>${warn.map(w => `<div class="chk ${w.bad ? 'bad' : 'ok'}">${w.bad ? '&#9888;' : '&#10003;'} <b>${w.n}&times; ${esc(w.label)}</b> &mdash; ${esc(w.advice)}</div>`).join('')}` : ''}
      <h3>Items</h3>${
        [
          ['Weapon 1', G.w1item],
          ['Shield', G.shield],
          ['Weapon 2', G.w2item]
        ]
          .concat(ARMOR_SLOTS.map(s => [s, G.armor[s].item]))
          .concat(JEW_SLOTS.map(s => [s, G.jew[s].item]))
          .filter(x => x[1])
          .map(
            ([s, n]) =>
              `<div class="eq">${itemIcon(itemByName(n), 22)}<b>${esc(n)}</b><i>${s}</i>${(itemByName(n) || {}).src ? `<div>&#128205; ${esc(itemByName(n).src.slice(0, 2).join(' · '))}</div>` : ''}</div>`
          )
          .join('') || '<p class="dimtx">No items picked &mdash; perks only.</p>'
      }
      <h3>Equipped perks (${chosen.length})</h3>
      ${chosen.length ? chosen.map(c => `<div class="eq">${icoFor(c.name) ? `<img class="ico" src="${icoFor(c.name)}" alt="">` : ''}<b>${esc(c.name)}</b><i>${esc(c.where)}</i><div>${esc(c.p.d.slice(0, 150))}</div></div>`).join('') : '<p class="dimtx">Nothing equipped yet.</p>'}
    </aside>
    ${slotEditorHTML({ w: wrow, a: arow, j: jrow })}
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
    inp.addEventListener('keydown', e => {
      if (!PKPOP || PKPOP.inp !== inp) {
        if (e.key === 'ArrowDown') {
          pickerOpen(inp);
          e.preventDefault();
        }
        return;
      }
      const n = PKPOP.rows.length;
      if (e.key === 'ArrowDown') {
        PKPOP.i = Math.min(n - 1, PKPOP.i + 1);
        pickerHi();
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        PKPOP.i = Math.max(0, PKPOP.i - 1);
        pickerHi();
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (PKPOP.i >= 0 && PKPOP.rows[PKPOP.i]) {
          e.preventDefault();
          pickerPick(PKPOP.rows[PKPOP.i].v);
        }
      } else if (e.key === 'Escape') {
        pickerClose();
      }
    });
  });
}
// Open the picker for an input; hides what's already on that item.
function pickerOpen(inp, typed) {
  const dlEl = document.getElementById(inp.dataset.dl);
  if (!dlEl) return;
  const q = (typed ? inp.value : '').trim().toLowerCase();
  let all = [...dlEl.options].map(o => ({ v: o.value, d: o.textContent || '' }));
  const grp = inp.closest('.sockgrp');
  if (grp && inp.dataset.g && !/gem$/.test(inp.dataset.g)) {
    const taken = new Set(
      [...grp.querySelectorAll('input[data-g]')]
        .filter(x => x !== inp && !/gem$/.test(x.dataset.g))
        .map(x => perkBase(x.value))
        .filter(Boolean)
        .concat((grp.dataset.fx || '').split('|').map(perkBase).filter(Boolean))
    );
    const tl = new Set(
      [...grp.querySelectorAll('input[data-g]')]
        .filter(x => x !== inp && !/gem$/.test(x.dataset.g))
        .map(x => labOf(x.value))
        .concat((grp.dataset.fx || '').split('|').map(labOf))
        .filter(Boolean)
    );
    if (taken.size || tl.size)
      all = all.filter(o => !taken.has(perkBase(o.v)) && !(labOf(o.v) && tl.has(labOf(o.v))));
  }
  // a match is the typed text anywhere in the name or description, or every typed word starting a word of the name
  // (so "stopping power ii" finds "Stopping Powered II")
  const qw = q.split(/\s+/).filter(Boolean);
  const wordsHit = v => {
    const vw = v.toLowerCase().split(/[\s'-]+/);
    return qw.every(w => vw.some(x => x.startsWith(w)));
  };
  const hit = q
    ? all
        .filter(o => o.v.toLowerCase().includes(q) || o.d.toLowerCase().includes(q) || wordsHit(o.v))
        .sort((a, b) => (a.v.toLowerCase().startsWith(q) ? 0 : 1) - (b.v.toLowerCase().startsWith(q) ? 0 : 1))
    : all;
  const rows = hit.slice(0, 80);
  if (!PKPOP) {
    const el = document.createElement('div');
    el.className = 'pkpop';
    el.setAttribute('role', 'listbox');
    el.id = 'pkpop';
    document.body.appendChild(el);
    PKPOP = { el };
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
        .map((o, k) => {
          const p = perkByName(o.v),
            it = p ? null : itemByName(o.v),
            ic = p ? icoFor(o.v) : '',
            tn = p && TN[p.t];
          const icon = it
            ? itemIcon(it, 34)
            : ic
              ? `<img src="${ic}" alt="">`
              : '<span class="pkpi none"></span>';
          const desc = p && p.d ? p.d : o.d;
          return `<div class="pkopt" role="option" id="pko${k}" data-k="${k}">${icon}<div class="pkot"><b>${esc(o.v)}${tn ? ` <span class="skt skt-${tn[1]}">${tn[0]}</span>` : ''}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</div></div>`;
        })
        .join('') +
      (hit.length > rows.length
        ? `<div class="pkmore">${hit.length - rows.length} more: keep typing to narrow it down</div>`
        : '')
    : '<div class="pkmore">Nothing matches. Clear the box to see everything.</div>';
  PKPOP.el.querySelectorAll('.pkopt').forEach(r => {
    r.onmousedown = e => {
      e.preventDefault();
      pickerPick(PKPOP.rows[+r.dataset.k].v);
    };
  });
  PKPOP.el.scrollTop = 0;
  pickerPlace();
}
// Position the picker under (or above) its input.
function pickerPlace() {
  if (!PKPOP || !PKPOP.inp) return;
  const r = PKPOP.inp.getBoundingClientRect(),
    w = Math.min(innerWidth - 16, Math.max(r.width, 380));
  const below = innerHeight - r.bottom,
    up = below < 260 && r.top > below;
  Object.assign(PKPOP.el.style, {
    left: Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px',
    width: w + 'px',
    top: up ? '' : r.bottom + 4 + 'px',
    bottom: up ? innerHeight - r.top + 4 + 'px' : '',
    maxHeight: Math.min(460, Math.max(180, (up ? r.top : below) - 16)) + 'px',
    display: 'block'
  });
}
// Highlight the picker option chosen with the arrow keys.
function pickerHi() {
  PKPOP.el.querySelectorAll('.pkopt').forEach((r, k) => r.classList.toggle('hi', k === PKPOP.i));
  const h = PKPOP.el.querySelector('.pkopt.hi');
  if (h) {
    h.scrollIntoView({ block: 'nearest' });
    PKPOP.inp.setAttribute('aria-activedescendant', h.id);
  }
}
// Use the clicked option.
function pickerPick(v) {
  const inp = PKPOP.inp;
  pickerClose();
  inp.value = v;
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
    el =>
      (el.onclick = e => {
        e.preventDefault();
        craftItemByName(el.dataset.craftfind);
      })
  );
  document.querySelectorAll('[data-gi]').forEach(el => {
    el.onchange = () => {
      if (GM_CLOSING) return; // a late "changed" from the popup being closed (see closeGModal)
      const it = itemByName(el.value);
      if (it) {
        equipItem(it, true);
        toast('Equipped ' + it.n + (cleanPerks(it).length ? ' and its perks' : ''));
      } else {
        setPath(el.dataset.gi, el.value);
        saveG();
      }
      openView('gear', false);
    };
  });
  document.querySelectorAll('[data-g]').forEach(el => {
    const h = () => {
      const m = el.dataset.g.match(/^w([12])$/);
      if (m && G['w' + m[1]] !== el.value) {
        G.trees[m[1]] = [];
        G.abil[m[1]] = [];
      }
      setPath(el.dataset.g, el.value);
      G.note = '';
      saveG();
      openView('gear', false);
    };
    if (el.tagName === 'SELECT') el.onchange = h;
    else el.onchange = h;
  });
  document.querySelectorAll('[data-abeq]').forEach(
    el =>
      (el.onclick = () => {
        const n = el.dataset.abeq,
          a = el.dataset.a,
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
    b =>
      (b.onclick = e => {
        e.preventDefault();
        setPath(b.dataset.clear, '');
        G.note = '';
        saveG();
        openView('gear', false);
      })
  );
  pickerize(document.getElementById('main'));
  document.querySelectorAll('[data-stn]').forEach(
    el =>
      (el.onclick = () => {
        const n = el.dataset.stn,
          nm = el.dataset.n,
          wt = G['w' + n];
        const l = (G.trees[n] = G.trees[n] || []);
        const ps = new Set(l);
        const t = TREES[wt].find(t => t.nodes.some(x => x.n === nm));
        const nd = t.nodes.find(x => x.n === nm);
        if (ps.has(nm)) {
          // removing a node also removes everything that hangs off it
          const drop = new Set([nm]);
          t.nodes.forEach(x => {
            if (x.k === 'U' && treeChain(t, x).includes(nm)) drop.add(x.n);
          });
          let left = l.filter(x => !drop.has(x));
          const ultN = t.nodes.find(x => x.k === 'X');
          if (
            ultN &&
            left.includes(ultN.n) &&
            left.filter(x => t.nodes.some(y => y.n === x && y.k !== 'X')).length < 10
          ) {
            left = left.filter(x => x !== ultN.n);
            drop.add(ultN.n);
          }
          G.trees[n] = left;
          if (drop.size > 1) toast('Also removed: ' + [...drop].filter(x => x !== nm).join(', '));
        } else {
          const st = treeNodeState(t, nd, ps);
          if (st === 'lock') {
            const c = treeChain(t, nd);
            toast(
              nd.k === 'X'
                ? 'The ultimate needs 10 points in this tree first'
                : `Take ${c[c.length - 1]} first`
            );
            return;
          }
          if (l.length >= 19) {
            toast('19 points used: remove one first');
            return;
          }
          l.push(nm);
        }
        syncAbil(n);
        saveG();
        openView('gear', false);
      })
  );
  document.querySelectorAll('[data-gt]').forEach(
    el =>
      (el.onchange = () => {
        G.attrs[el.dataset.gt] = Math.max(0, parseInt(el.value) || 0);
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
  const ms = document.getElementById('modesel');
  if (ms)
    ms.onchange = () => {
      G.mode = ms.value;
      saveG();
      openView('gear', false);
    };
  const lp = document.getElementById('loadpreset');
  if (lp)
    lp.onclick = () => {
      const n = document.getElementById('presetsel').value;
      if (n.startsWith('c:')) {
        openSharedLo(n.slice(2));
        return;
      }
      const L = parseLoadout(n);
      if (L && Object.keys(L.slots).length) {
        applyLoadout(n, L);
        saveG();
        openView('gear', false);
        toast('Loaded ' + n + ': every slot filled');
        return;
      }
      const p = (PRESETS || []).find(x => x.name === n);
      if (!p) return;
      if (p.weapons[0]) G.w1 = p.weapons[0];
      if (p.weapons[1]) G.w2 = p.weapons[1];
      ARMOR_SLOTS.forEach(s => {
        if (p.weights[s]) G.armor[s].wt = p.weights[s];
      });
      // spread the named perks across armour slots, weapon charms first
      const named = [...p.perks];
      // an "ability perk" names one of the chosen weapons' abilities, e.g. Fortifying Shield Rush
      const abil = w => (CALC?.abilities?.[w] || []).map(a => a.n.toLowerCase());
      const forW = w => named.find(x => abil(w).some(a => x.toLowerCase().includes(a)));
      const best = x => (x && perkByName(x + ' II') ? x + ' II' : x || '');
      const a1 = forW(G.w1),
        a2 = forW(G.w2);
      G.w1perk = best(a1);
      G.w2perk = best(a2);
      const used = new Set([a1, a2].filter(Boolean));
      const gems = named.filter(x => {
        const q = perkByName(x);
        return q && q.t === 'Gem';
      });
      G.w1gem = gems[0] || '';
      G.w2gem = gems[1] || '';
      const armor = named.filter(x => {
        const q = perkByName(x);
        return q && q.t !== 'Gem' && !used.has(x);
      });
      let i = 0;
      ARMOR_SLOTS.forEach(s => {
        ['p1', 'p2', 'p3'].forEach(k => {
          G.armor[s][k] = armor[i++] || '';
        });
      });
      if (p.rune) {
        const bits = p.rune.split(' ');
        G.runev = bits.shift();
        G.rune = bits.join(' ').replace(/^Devourer$/, 'The Devourer');
      }
      // best-in-slot items from the note's table (fills their real perks)
      ['w1item', 'w2item', 'shield'].forEach(k => (G[k] = ''));
      ARMOR_SLOTS.forEach(s => (G.armor[s].item = ''));
      JEW_SLOTS.forEach(s => (G.jew[s].item = ''));
      const got = [],
        miss = [];
      bisFromNote(p.name).forEach(({ slot, item }) => {
        if (/heartrune/i.test(slot)) return;
        const it = resolveBis(item);
        if (!it) {
          if (!/^crafted/i.test(item)) miss.push(item.replace(/\s*\(.*$/, ''));
          return;
        }
        if (/^(sword|main weapon)$/i.test(slot) && it.s === 'Weapon') {
          G.w1 = WT2LOAD[it.t] || it.t;
        }
        if (/^second weapon$/i.test(slot) && it.s === 'Weapon') {
          G.w2 = WT2LOAD[it.t] || it.t;
          const perks = cleanPerks(it);
          G.w2item = it.n;
          G.w2p1 = perks[0] || '';
          G.w2p2 = perks[1] || '';
          G.w2p3 = perks[2] || '';
          got.push(it.n);
          return;
        }
        equipItem(it, true);
        got.push(it.n);
      });
      G.note =
        `Loaded “${p.name}” — ${p.attrs || 'attributes in the note'}. Best-in-slot items equipped: ${got.length ? got.join(', ') : 'none named (crafted build)'}.` +
        (miss.length ? ` Not found in the item list: ${miss.join(', ')}.` : '') +
        ` Slots marked "crafted" are left for you to fill.`;
      saveG();
      openView('gear', false);
      toast('Loaded ' + p.name);
    };
  const cl = document.getElementById('clearload');
  if (cl)
    cl.onclick = () => {
      ARMOR_SLOTS.forEach(s =>
        Object.assign(G.armor[s], {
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
      JEW_SLOTS.forEach(s =>
        Object.assign(G.jew[s], {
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
        attrs: { STR: 0, DEX: 0, INT: 0, FOC: 0, CON: 0 },
        trees: { 1: [], 2: [] }
      });
      saveG();
      openView('gear', false);
    };
  const tc = document.getElementById('tocalc');
  if (tc)
    tc.onclick = () => {
      loadoutToCalc(G);
      openView('calc');
      toast('Totals copied into the calculator');
    };
}
/* copy a loadout (the builder's current one, or a saved one) into the calculator */
function loadoutToCalc(g) {
  const { t } = totals(g);
  C.emp = Math.min(50, Math.round(t.emp));
  C.fort = Math.min(200, Math.round(t.fort));
  C.tRend = Math.min(70, Math.round(t.rend));
  const tb = [treeBonuses(g.w1, (g.trees || {})[1] || [])]; // the calculator models weapon 1
  const tv = k => tb.reduce((s, b) => s + ((b[k] && b[k].always) || 0), 0);
  C.critC = Math.min(100, Math.round(t.crit + tv('crit')));
  C.critD = Math.round(t.critd + tv('critd'));
  C.base = Math.round(t.dmg + tv('dmg'));
  C.abs = Math.min(100, Math.round(t.abs));
  const counts = {};
  ARMOR_SLOTS.forEach(s => {
    const w = (g.armor && g.armor[s] && g.armor[s].wt) || 'Medium';
    counts[w] = (counts[w] || 0) + 1;
  });
  C.weight = counts.Heavy >= 3 ? 'Heavy' : counts.Light >= 4 ? 'Light' : 'Medium';
  C.mit = WEIGHTS[C.weight];
  if (CALC?.abilities?.[g.w1]) {
    C.weapon = g.w1;
    const l = CALC.abilities[g.w1];
    if (l[0]) C.ability = l[0].n;
  }
  const a = g.attrs || {};
  if (Object.values(a).some(v => +v > 0))
    [
      ['STR', 'Str'],
      ['DEX', 'Dex'],
      ['INT', 'Int'],
      ['FOC', 'Foc'],
      ['CON', 'Con']
    ].forEach(([k, c]) => (C[c] = Math.max(0, Math.min(500, parseInt(a[k]) || 0))));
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
  const r = await fetch(CFG.worker + '/los', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (!r.ok) throw Object.assign(new Error(d.error || 'error ' + r.status), { status: r.status });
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
    .then(d => {
      if (LOUID !== u.id) return;
      const cloud = d.data && Array.isArray(d.data.los) ? d.data.los : [];
      const byId = {};
      cloud.forEach(x => (byId[x.id] = x));
      let added = 0;
      MYLO.forEach(x => {
        const c = byId[x.id];
        if (!c) {
          byId[x.id] = x;
          added++;
        } else if ((x.saved || '') > (c.saved || '')) byId[x.id] = x;
      });
      MYLO = Object.values(byId).sort((a, b) => (b.saved || '').localeCompare(a.saved || ''));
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
    } catch (e) {}
  }
});
// A copy of G that's safe to save.
function snapG() {
  const g = JSON.parse(JSON.stringify(G));
  delete g.note;
  delete g.mode;
  return g;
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
    .map(x => x.trim())
    .filter(Boolean);
// The mode drop-down for a saved loadout.
function loTagSelect(id, val) {
  return `<select id="${id}" class="lomode" title="What is this loadout for?"><option value="">Made for&hellip; (pick one)</option>${LO_TAGS.map(t => `<option ${val === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
}
// Save the builder as a named loadout.
function saveCurrentLoadout(name, mode) {
  if (!mode) {
    toast('Pick what the loadout is for (open world, M3, OPR, war...) first');
    const s = document.querySelector('.lomode');
    if (s) s.focus();
    return null;
  }
  name = (name || '').trim() || `${G.w1} + ${G.w2}`;
  const ex = MYLO.find(x => x.name.toLowerCase() === name.toLowerCase());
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
  const str = v => (typeof v === 'string' ? v.slice(0, 120) : '');
  const out = {};
  const wl = CALC ? Object.keys(CALC.abilities) : [];
  ['w1', 'w2'].forEach(k => (out[k] = !wl.length || wl.includes(g[k]) ? str(g[k]) : wl[0]));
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
  ].forEach(k => (out[k] = str(g[k])));
  out.armor = {};
  ARMOR_SLOTS.forEach(s => {
    const a = (g.armor || {})[s] || {};
    out.armor[s] = {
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
  JEW_SLOTS.forEach(s => {
    const a = (g.jew || {})[s] || {};
    out.jew[s] = {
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
  const arr = v =>
    Array.isArray(v)
      ? v
          .filter(x => typeof x === 'string')
          .map(x => x.slice(0, 80))
          .slice(0, 40)
      : [];
  out.abil = { 1: arr((g.abil || {})[1]).slice(0, 3), 2: arr((g.abil || {})[2]).slice(0, 3) };
  out.trees = { 1: arr((g.trees || {})[1]), 2: arr((g.trees || {})[2]) };
  out.attrs = {};
  ['STR', 'DEX', 'INT', 'FOC', 'CON'].forEach(k => {
    const n = parseInt((g.attrs || {})[k], 10);
    out.attrs[k] = isFinite(n) ? Math.max(0, Math.min(500, n)) : 0;
  });
  return out;
}
// Load a saved or shared loadout into the builder.
function applyLo(g, label) {
  g = s10Fix(g);
  LS.set('nw_gear_prev', snapG()); // keep what was in the builder, just in case
  const mode = G.mode;
  Object.keys(G).forEach(k => delete G[k]);
  Object.assign(G, cleanLo(g), { mode });
  ARMOR_SLOTS.forEach(s => {
    if (G.armor[s].ch === undefined) G.armor[s].ch = '';
  });
  JEW_SLOTS.forEach(s => {
    if (G.jew[s].ch === undefined) G.jew[s].ch = '';
  });
  if (!G.abil) G.abil = { 1: [], 2: [] };
  if (!G.trees) G.trees = { 1: [], 2: [] };
  if (!G.attrs) G.attrs = { STR: 0, DEX: 0, INT: 0, FOC: 0, CON: 0 };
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
      const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(cs).arrayBuffer());
      tag = 'z';
    } catch (e) {}
  }
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return tag + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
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
async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {
    return false;
  }
}
// Open a loadout from a share link.
async function openSharedLo(code) {
  try {
    const d = await decodeLo(code);
    applyLo(d.g, d.n + (d.by ? ' by ' + d.by : ''));
    G.note = `Shared loadout “${d.n}”${d.by ? ' by ' + d.by : ''}${d.m ? ' (' + d.m + ')' : ''}. Press 💾 Save to keep a copy in Your loadouts.`;
    saveG();
    openView('gear', false);
    toast('Opened a shared loadout');
  } catch (e) {
    toast('That loadout link is damaged or incomplete');
  }
}
let COMMUNITY = []; // community.json in the GitHub repo, written by the owner's Review page
// Community loadouts: site ones plus submitted ones.
function communityLos() {
  const out = COMMUNITY.map(x => ({ ...x, src: 'site' }));
  const p = NAMES['Community Loadouts'];
  if (p)
    tableRows(META[p].body)
      .slice(1)
      .forEach(r => {
        const m = r.join(' ').match(/#lo=([A-Za-z0-9_-]+)/);
        if (m && !out.some(x => x.code === m[1]))
          out.push({
            name: r[0].replace(/\[|\]/g, ''),
            by: r[1] || '',
            mode: r[2] || '',
            code: m[1],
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
  const t = ghToken();
  if (t) h.Authorization = 'Bearer ' + t;
  if (opts.body) h['Content-Type'] = 'application/json';
  const r = await fetch('https://api.github.com/repos/' + GH.owner + '/' + GH.repo + path, {
    ...opts,
    headers: h,
    cache: 'no-store'
  });
  if (!r.ok) {
    let m = '';
    try {
      m = (await r.json()).message;
    } catch (e) {}
    throw new Error(r.status + ' ' + (m || r.statusText));
  }
  return r.status === 204 ? null : r.json();
}
// Base64 encode / decode that copes with any characters.
const b64e = s => btoa(unescape(encodeURIComponent(s))),
  b64d = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
/* ---------- pictures of a loadout for Discord posts (drawn on a canvas, sent as PNG) ---------- */
const RARCOL = { Artifact: '#e8913a', Named: '#d9a84e', Set: '#5fbf6a', PVP: '#d65c5c', Faction: '#6fa8dc' };
const _imgC = {};
// Load a picture for drawing on a canvas.
function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!_imgC[src])
    _imgC[src] = new Promise(res => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  return _imgC[src];
}
// Draw an item picture on a canvas.
async function drawItemIcon(cx, it, x, y, sz) {
  if (!ITEMDB || !it || it.x < 0 || !SPRITES.length) return false;
  const T = ITEMDB.tile,
    C = ITEMDB.cols,
    sheet = Math.floor(it.x / ITEMDB.per),
    j = it.x % ITEMDB.per;
  const im = await loadImg(SPRITES[sheet]);
  if (!im) return false;
  cx.drawImage(im, (j % C) * T, Math.floor(j / C) * T, T, T, x, y, sz, sz);
  return true;
}
// Shorten text to fit a width on a canvas.
function fitText(cx, t, w) {
  t = String(t || '');
  if (cx.measureText(t).width <= w) return t;
  while (t.length > 1 && cx.measureText(t + '…').width > w) t = t.slice(0, -1);
  return t + '…';
}
// Draw a rounded rectangle on a canvas.
function rrect(cx, x, y, w, h, r) {
  cx.beginPath();
  cx.moveTo(x + r, y);
  cx.arcTo(x + w, y, x + w, y + h, r);
  cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r);
  cx.arcTo(x, y, x + w, y, r);
  cx.closePath();
}
const FONT = '"Segoe UI",Roboto,Arial,sans-serif';
// Start a picture card: background, title, subtitle.
function cardBase(w, h, title, sub) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const cx = cv.getContext('2d');
  const gr = cx.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#1a1f2a');
  gr.addColorStop(1, '#10141c');
  cx.fillStyle = gr;
  cx.fillRect(0, 0, w, h);
  cx.fillStyle = '#d9a84e';
  cx.fillRect(0, 0, w, 4);
  cx.font = '700 26px ' + FONT;
  cx.fillStyle = '#f0d9a8';
  cx.textBaseline = 'top';
  cx.fillText(fitText(cx, title, w - 48), 24, 18);
  if (sub) {
    cx.font = '15px ' + FONT;
    cx.fillStyle = '#9aa3b2';
    cx.fillText(fitText(cx, sub, w - 48), 24, 52);
  }
  return { cv, cx };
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
  if (g.w1 === 'Sword and Shield') rows.push({ slot: 'Shield', item: g.shield });
  rows.push({
    slot: 'Weapon 2 · ' + g.w2,
    item: g.w2item,
    gem: g.w2gem,
    perks: perks(g.w2p1, g.w2p2, g.w2p3, g.w2p4),
    ch: perks(g.w2perk, g.w2off, g.w2c3, g.w2c4).join(', ')
  });
  rows.push({ h: 'Armour' });
  ARMOR_SLOTS.forEach(sl => {
    const a = g.armor[sl] || {};
    rows.push({
      slot: sl + (a.wt ? ' · ' + a.wt : ''),
      item: a.item,
      gem: a.gem,
      perks: perks(a.p1, a.p2, a.p3, a.p4),
      ch: perks(a.ch, a.ch2, a.ch3, a.ch4).join(', ')
    });
  });
  rows.push({ h: 'Jewelry' });
  JEW_SLOTS.forEach(sl => {
    const a = g.jew[sl] || {};
    rows.push({
      slot: sl,
      item: a.item,
      gem: a.gem,
      perks: perks(a.p1, a.p2, a.p3, a.p4),
      ch: perks(a.ch, a.ch2, a.ch3, a.ch4).join(', ')
    });
  });
  const W = 1000,
    RH = 58,
    HH = 34;
  const H = 96 + rows.reduce((t, r) => t + (r.h ? HH : RH), 0) + 120;
  const { cv, cx } = cardBase(
    W,
    H,
    rec.name,
    [rec.mode, rec.by ? 'by ' + rec.by : ''].filter(Boolean).join('  ·  ')
  );
  let y = 88;
  for (const r of rows) {
    if (r.h) {
      cx.font = '700 13px ' + FONT;
      cx.fillStyle = '#d9a84e';
      cx.fillText(r.h.toUpperCase(), 24, y + 12);
      cx.fillStyle = '#2a3140';
      cx.fillRect(
        24 + cx.measureText(r.h.toUpperCase()).width + 10,
        y + 19,
        W - 60 - cx.measureText(r.h.toUpperCase()).width,
        1
      );
      y += HH;
      continue;
    }
    cx.fillStyle = '#161b25';
    rrect(cx, 20, y + 3, W - 40, RH - 6, 8);
    cx.fill();
    const it = r.item ? itemByName(r.item) : null;
    cx.fillStyle = '#232a37';
    rrect(cx, 28, y + 8, 42, 42, 6);
    cx.fill();
    await drawItemIcon(cx, it, 29, y + 9, 40);
    cx.font = '12px ' + FONT;
    cx.fillStyle = '#8a93a3';
    cx.fillText(fitText(cx, r.slot, 250), 82, y + 9);
    cx.font = '600 16px ' + FONT;
    cx.fillStyle = it ? RARCOL[it.r] || '#e8e4da' : r.item ? '#e8e4da' : '#6b7383';
    cx.fillText(fitText(cx, r.item || 'Any', 260), 82, y + 27);
    // gem + perks + charm with small icons
    let x = 360;
    const line = [];
    if (r.gem) line.push({ t: r.gem, gem: 1 });
    (r.perks || []).forEach(p => line.push({ t: p }));
    if (r.ch) line.push({ t: r.ch, ch: 1 });
    cx.font = '13.5px ' + FONT;
    for (const p of line) {
      if (x > W - 60) break;
      const ic = icoFor(p.t);
      const im = ic ? await loadImg(ic) : null;
      if (im) {
        cx.drawImage(im, x, y + 19, 20, 20);
        x += 24;
      }
      cx.fillStyle = p.gem ? '#7fc4e8' : p.ch ? '#c9a6ff' : '#d6d0c4';
      const t = fitText(cx, p.t.replace(/\s{2,}.*/, ''), Math.min(210, W - 40 - x));
      cx.fillText(t, x, y + 21);
      x += cx.measureText(t).width + 18;
    }
    y += RH;
  }
  // attributes, rune and perk totals
  y += 8;
  cx.fillStyle = '#161b25';
  rrect(cx, 20, y, W - 40, 96, 8);
  cx.fill();
  cx.font = '700 13px ' + FONT;
  cx.fillStyle = '#d9a84e';
  cx.fillText('ATTRIBUTES', 36, y + 12);
  cx.fillText('HEARTRUNE', 560, y + 12);
  const at = g.attrs || {};
  let ax = 36;
  ['STR', 'DEX', 'INT', 'FOC', 'CON'].forEach(k => {
    cx.font = '12px ' + FONT;
    cx.fillStyle = '#8a93a3';
    cx.fillText(k, ax, y + 36);
    cx.font = '700 20px ' + FONT;
    cx.fillStyle = '#e8e4da';
    cx.fillText(String(at[k] || 0), ax, y + 52);
    ax += 96;
  });
  cx.font = '600 16px ' + FONT;
  cx.fillStyle = '#e8e4da';
  cx.fillText(fitText(cx, [g.runev, g.rune].filter(Boolean).join(' ') || '—', 400), 560, y + 36);
  const T = totals(g).t,
    lb = {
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
  const tl = Object.keys(lb)
    .filter(k => T[k])
    .map(k => lb[k] + ' ' + +T[k].toFixed(1) + '%');
  cx.font = '13.5px ' + FONT;
  cx.fillStyle = '#9aa3b2';
  cx.fillText(fitText(cx, tl.length ? 'From perks: ' + tl.join(' · ') : '', W - 600), 560, y + 62);
  return cv;
}
// Draw the skill tree picture card.
async function treesCard(rec) {
  const g = rec.g,
    ws = [1, 2].map(n => ({
      n,
      wt: g['w' + n],
      picks: new Set((g.trees || {})[n] || []),
      ab: (g.abil || {})[n] || []
    }));
  const P = 50,
    C = 22,
    TW = 260,
    BW = 2 * TW + 20,
    W = 24 * 2 + BW * 2 + 30,
    H = 540;
  const { cv, cx } = cardBase(W, H, rec.name + '  ·  skill trees', ws.map(w => w.wt).join('  +  '));
  for (const [wi, w] of ws.entries()) {
    const ox = 24 + wi * (BW + 30),
      oy = 88,
      tr = (TREES || {})[w.wt] || [];
    const pts = tr.reduce((s, t) => s + t.nodes.filter(nd => w.picks.has(nd.n)).length, 0);
    cx.font = '700 17px ' + FONT;
    cx.fillStyle = '#f0d9a8';
    cx.fillText(w.wt, ox, oy);
    const tw = cx.measureText(w.wt).width;
    cx.font = '14px ' + FONT;
    cx.fillStyle = pts > 19 ? '#e06c6c' : '#9aa3b2';
    cx.fillText(pts + ' / 19 points', ox + tw + 12, oy + 2);
    // chosen abilities
    let ax = ox;
    cx.font = '13px ' + FONT;
    for (const a of w.ab) {
      const ic = icoFor(a, w.wt),
        im = ic ? await loadImg(ic) : null;
      if (im) cx.drawImage(im, ax, oy + 26, 22, 22);
      cx.fillStyle = '#d6d0c4';
      const t = fitText(cx, a, 140);
      cx.fillText(t, ax + (im ? 26 : 0), oy + 30);
      ax += (im ? 26 : 0) + cx.measureText(t).width + 16;
    }
    for (const [ti, t] of tr.entries()) {
      const tx = ox + ti * (TW + 20),
        ty = oy + 62;
      cx.fillStyle = '#161b25';
      rrect(cx, tx, ty, TW, H - ty - 14, 10);
      cx.fill();
      const n = t.nodes.filter(nd => w.picks.has(nd.n)).length;
      cx.font = '600 13px ' + FONT;
      cx.fillStyle = '#d9a84e';
      cx.fillText(fitText(cx, t.t + '  ·  ' + n, TW - 20), tx + 10, ty + 8);
      const gx = tx + 8,
        gy = ty + 34,
        at = {};
      t.nodes.forEach(nd => (at[nd.n] = nd));
      t.nodes
        .filter(nd => nd.k === 'A')
        .forEach(a => {
          const ch = [a].concat(t.nodes.filter(x => x.k === 'U' && x.p === a.n).sort((x, y) => x.r - y.r));
          for (let i = 1; i < ch.length; i++) {
            const p = ch[i - 1],
              q = ch[i],
              lit = w.picks.has(p.n) && w.picks.has(q.n);
            cx.strokeStyle = lit ? '#d9a84e' : '#2c3443';
            cx.lineWidth = lit ? 3 : 2;
            cx.beginPath();
            cx.moveTo(gx + p.c * P + C, gy + p.r * P + C);
            cx.lineTo(gx + q.c * P + C, gy + q.r * P + C);
            cx.stroke();
          }
        });
      for (const nd of t.nodes) {
        const on = w.picks.has(nd.n),
          r = nd.k === 'X' ? 21 : nd.k === 'A' ? 19 : 15,
          x = gx + nd.c * P + C,
          y = gy + nd.r * P + C;
        cx.save();
        cx.globalAlpha = on ? 1 : 0.28;
        cx.beginPath();
        cx.arc(x, y, r, 0, 7);
        cx.fillStyle = '#0d1118';
        cx.fill();
        const ic = icoFor(nd.n, w.wt),
          im = ic ? await loadImg(ic) : null;
        if (im) {
          cx.save();
          cx.beginPath();
          cx.arc(x, y, r - 2, 0, 7);
          cx.clip();
          cx.drawImage(im, x - r + 2, y - r + 2, (r - 2) * 2, (r - 2) * 2);
          cx.restore();
        }
        cx.beginPath();
        cx.arc(x, y, r, 0, 7);
        cx.lineWidth = on ? 3 : 1.5;
        cx.strokeStyle = on ? (nd.k === 'X' ? '#ff9d4d' : '#d9a84e') : '#3a4252';
        cx.stroke();
        cx.restore();
      }
    }
  }
  return cv;
}
// A canvas as base64 PNG data.
const cvB64 = cv => cv.toDataURL('image/png').split(',')[1];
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
    const r = await fetch('community.json', { cache: 'no-cache' });
    if (r.ok) COMMUNITY = await r.json();
  } catch (e) {}
  try {
    const r = await fetch('site-config.json', { cache: 'no-cache' });
    if (r.ok) CFG = Object.assign(CFG, await r.json());
  } catch (e) {}
  CFG.worker = (CFG.worker || '').replace(/\/+$/, '');
  CFG.gateway = (CFG.gateway || '').replace(/\/+$/, '');
}
// Your login pass from Discord (stored in this browser).
const dPass = () => LS.get('nw_discord', '');
// The logged-in Discord user (name, id, avatar) or null.
function dUser() {
  const p = dPass();
  if (!p) return null;
  try {
    let s = p.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const o = JSON.parse(decodeURIComponent(escape(atob(s))));
    if (o.exp < Date.now()) {
      LS.del('nw_discord');
      return null;
    }
    return o;
  } catch (e) {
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
  } catch (e) {}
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
  const el = document.getElementById('acct');
  if (!el) return;
  if (!CFG.worker) {
    el.innerHTML = '';
    return;
  }
  const u = dUser();
  if (!u) {
    el.innerHTML = `<a class="acctin" id="acctlogin" href="${esc(loginHref())}" title="Log in with Discord"><span class="dlogo">&#9673;</span> Log in</a>`;
    document.getElementById('acctlogin').onclick = rememberReturn;
    return;
  }
  const own = !!(OWNER && OWNER.owner);
  const letter = esc((u.name || '?').trim().charAt(0).toUpperCase() || '?');
  el.innerHTML = `<div class="drop right acctd"><button class="nb acctnb" title="${esc(u.name)}"><span class="avw"><span class="avl">${letter}</span>${u.av ? `<img class="av" src="${esc(dAvatar(u))}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span><span class="acn">${esc(u.name)}</span>${own ? '<span class="ownb">owner</span>' : ''}<span class="car">&#9662;</span></button>
    <div class="menu"><div class="mh">Logged in with Discord</div><div class="mn"><b>${esc(u.name)}</b> <span class="dimtx">@${esc(u.user || '')}</span></div>
      ${u.av ? '' : `<div class="mn tiny">No profile picture in this login. ${OWNER && OWNER.owner ? 'Check the helper page says <b>Version 3</b>, then log out and back in.' : 'Log out and back in to load it.'}</div>`}
      <div class="mn tiny">Your Discord ID: <code>${esc(u.id)}</code> <button class="mini tiny" id="acctid">Copy</button></div>
      <a class="mi" data-view="myloadouts">&#128190; Your loadouts</a>
      ${own ? `<a class="mi" data-view="admin">&#128736; Admin</a><div class="mn tiny">You can edit this site: use <b>&#9998; Edit</b> on any page, <b>&#9881;</b> (top right) for the look, and drag tabs to reorder.</div>` : ''}
      <a class="mi" id="acctout">&#8617; Log out</a></div></div>`;
  document.getElementById('acctout').onclick = () => {
    LS.del('nw_discord');
    location.reload();
  };
  const ci = document.getElementById('acctid');
  if (ci)
    ci.onclick = async e => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(u.id);
        toast('Copied your Discord ID');
      } catch (err) {
        toast('Your Discord ID is ' + u.id);
      }
    };
}
// Finish a Discord login when the worker sends you back.
function handleAuthHash(h) {
  if (h.startsWith('discord=')) {
    LS.set('nw_discord', h.slice(8));
    OWNER = null;
    const u = dUser();
    const after = LS.get('nw_after_login', '') || 'myloadouts';
    LS.del('nw_after_login');
    try {
      history.replaceState(null, '', '#' + after);
    } catch (e) {}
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
        'editor'
      ].includes(after)
    )
      openView(after, false);
    else {
      const hit = Object.keys(NAMES).find(n => slug(n) === after);
      hit ? openNote(hit, false) : openView('myloadouts', false);
    }
    renderAcct();
    if (typeof renderPinMenu === 'function') renderPinMenu();
    toast(u ? 'Logged in as ' + u.name : 'Logged in');
    return true;
  }
  if (h.startsWith('error=login')) {
    try {
      history.replaceState(null, '', '#myloadouts');
    } catch (e) {}
    openView('myloadouts', false);
    const why = (h.match(/why=([a-z]+)/) || [])[1] || '';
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
  const u = dUser();
  if (!u) {
    toast('Log in with Discord first (top right)');
    return;
  }
  const code = await encodeLo(rec);
  const r = await fetch(CFG.worker + '/submit', {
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
    d = await r.json();
  } catch (e) {}
  if (r.ok) toast('Submitted! The site owner will review it.');
  else {
    if (r.status === 401) LS.del('nw_discord');
    toast(d.error || 'Could not submit (' + r.status + ')');
    openView('myloadouts', false);
  }
}
/* Owner actions through the helper (Discord login, no GitHub token in the browser) */
let OWNER = null; // null = not checked yet, {owner:true/false,name}
// Owner-only requests to the worker (/own); the worker checks it's really you.
async function ownerApi(action, data = {}) {
  const r = await fetch(CFG.worker + '/owner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), action, ...data })
  });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (r.status === 401) {
    LS.del('nw_discord');
    OWNER = null;
  }
  if (!r.ok) throw new Error(d.error || 'helper said ' + r.status);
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
  } catch (e) {
    OWNER = { owner: false, err: e.message };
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
    ? (await ownerApi('submissions')).issues.map(i => ({ ...i, user: { login: i.login } }))
    : await gh('/issues?state=open&per_page=50');
  return l
    .filter(i => !i.pull_request && /^\[Loadout\]/i.test(i.title))
    .map(i => {
      const m = (i.body || '').match(/#lo=([A-Za-z0-9_-]+)/);
      const by = ((i.body || '').match(/\*\*By:\*\*\s*(.+)/) || [, ''])[1].trim();
      const mode = ((i.body || '').match(/\*\*Mode:\*\*\s*(.+)/) || [, ''])[1].trim();
      const did = ((i.body || '').match(/\(id (\d{5,25})\)/) || [, ''])[1];
      return {
        num: i.number,
        did,
        title: i.title.replace(/^\[Loadout\]\s*/i, ''),
        user: i.user.login,
        by: /^\(your/.test(by) ? '' : by,
        mode: /^\(say/.test(mode) ? '' : mode,
        code: m ? m[1] : '',
        url: i.html_url,
        at: i.created_at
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
  } catch (e) {
    if (!/^404/.test(e.message)) throw e;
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
    const d = await ownerApi('publish', { entry, issue: issueNum || 0 });
    COMMUNITY = d.community;
    topnav();
    return;
  }
  await writeCommunity(l => {
    l = l.filter(x => x.code !== entry.code);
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
    } catch (e) {}
  }
}
// Owner: remove a community loadout.
async function removeFromCommunity(code) {
  if (viaHelper()) {
    const d = await ownerApi('remove', { code });
    COMMUNITY = d.community;
    topnav();
    return;
  }
  await writeCommunity(l => l.filter(x => x.code !== code), 'Remove community loadout');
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
  if (!AMG || !BOTCH.guilds.some(g => g.id === AMG)) AMG = BOTCH.guilds[0].id;
  if (GI === null || GI.guild !== AMG)
    return GIERR ? `<p class="bad">${esc(GIERR)}</p>` : '<p class="dimtx">Loading server details&hellip;</p>';
  return '';
}
// Drop-down to choose which Discord server.
function serverPick() {
  return BOTCH.guilds.length > 1
    ? `<label class="lof"><span>Server</span><select id="amguild">${BOTCH.guilds.map(g => `<option value="${g.id}" ${g.id === AMG ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>`
    : `<div class="dimtx">Server: <b>${esc(BOTCH.guilds[0].name)}</b></div>`;
}
// Load the Discord server's channels and roles.
async function loadGuildInfo() {
  GIERR = '';
  const g = AMG;
  try {
    const d = await ownerApi('guildinfo', { guild: g });
    GI = { guild: g, ...d };
  } catch (e) {
    GIERR = e.message;
    GI = null;
  }
  if (current?.kind === 'view' && current.v === 'admin' && ['advanced', 'roles', 'live'].includes(ADMTAB))
    openView('admin', false);
}
// <option>s for a drop-down.
const optsOf = (list, sel) =>
  list
    .map(
      x =>
        `<option value="${x.id}" ${(sel || []).includes(x.id) ? 'selected' : ''}>${esc(x.name)}${x.cat ? ' (' + esc(x.cat) + ')' : ''}</option>`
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
  } catch (e) {
    LIVEERR = e.message;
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
    const r = await fetch(gwURL() + (path || '/status'), { cache: 'no-store' });
    LIVEST = await r.json();
  } catch (e) {
    LIVEST = null;
    LIVESTERR = e.message;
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
  const on = (id, v, label) =>
    `<label class="amon"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}> ${label}</label>`;
  const num = (id, v, label, min, max) =>
    `<label class="lof"><span>${label}</span><input type="number" class="pk" id="${id}" min="${min}" max="${max}" value="${v}"></label>`;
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
  const to = (id, v, label) =>
    `<label class="lof"><span>${label || 'Time them out for'}</span><select id="${id}">${TO.map(([x, l]) => `<option value="${x}" ${+v === x ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const card = (t, inner, full) =>
    `<div class="slot lcard"${full ? ' style="grid-column:1/-1"' : ''}><div class="sh">${t}</div>${inner}</div>`;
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
       .map(([v, l]) => `<option value="${v}" ${L.presence.type === v ? 'selected' : ''}>${l}</option>`)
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
       .map(([v, l]) => `<option value="${v}" ${L.violations.action === v ? 'selected' : ''}>${l}</option>`)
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
  const lines = v => esc((v || []).join('\n'));
  const rule = (r, i, k) => {
    const p = `${i}:${k}:`;
    const listLabel = {
      words: 'Words or phrases (one per line; *word* also matches inside other words)',
      sites: 'Websites (one per line)',
      names: 'Words not allowed in names (one per line)'
    }[r.type];
    return `<div class="advrule ${r.enabled ? '' : 'off'}">
      <div class="advhd"><input class="pk advname" data-adv="${p}name" value="${esc(r.name)}" placeholder="Rule name"><label class="amon"><input type="checkbox" data-adv="${p}enabled" ${r.enabled ? 'checked' : ''}> On</label><button class="mini" data-advdel="${i}:${k}">Delete rule</button></div>
      <div class="two"><label class="lof"><span>Trigger</span><select data-adv="${p}type" data-advre="1">${ADV_T.map(([v, l]) => `<option value="${v}" ${r.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${r.type === 'names' ? `<div class="dimtx tiny" style="align-self:end">Blocks members whose name contains these words from chatting until they change it.</div>` : `<label class="lof"><span>Then time them out for</span><select data-adv="${p}timeout">${ADV_TO.map(([v, l]) => `<option value="${v}" ${r.timeout === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`}</div>
      ${listLabel ? `<label class="lof"><span>${listLabel}</span><textarea class="pk amta" data-adv="${p}list">${lines(r.list)}</textarea></label>` : ''}
      ${['links', 'invites', 'words', 'names'].includes(r.type) ? `<label class="lof"><span>${r.type === 'links' ? 'Approved sites' : r.type === 'invites' ? 'Allowed invite codes' : 'Let these through anyway'} (one per line)</span><textarea class="pk amta" data-adv="${p}allow">${lines(r.allow)}</textarea></label>` : ''}
      ${r.type === 'words' || r.type === 'names' ? `<details class="tiny"><summary>Advanced: patterns (regex, up to 10)</summary><textarea class="pk amta" data-adv="${p}regex">${lines(r.regex)}</textarea></details>` : ''}
      <div class="two">${r.type !== 'names' ? `<label class="lof"><span>Message the member sees</span><input class="pk" data-adv="${p}message" maxlength="150" value="${esc(r.message)}" placeholder="Blocked by the server's rules."></label>` : '<span></span>'}
        <label class="amon" style="align-self:end"><input type="checkbox" data-adv="${p}alert" ${r.alert ? 'checked' : ''}> Send an alert to the log channel</label></div></div>`;
  };
  const rs = (x, i) => `<div class="slot lcard advrs" style="grid-column:1/-1">
     <div class="advhd"><span class="sh">Ruleset</span><input class="pk advname" data-adv="${i}::name" value="${esc(x.name)}" placeholder="Ruleset name"><label class="amon"><input type="checkbox" data-adv="${i}::enabled" ${x.enabled ? 'checked' : ''}> Enabled</label><button class="mini" data-advrsdel="${i}">Delete ruleset</button></div>
     <div class="dimtx tiny">Ruleset conditions apply to every rule below.</div>
     <div class="two"><label class="lof"><span>Ignore these roles</span><select multiple size="4" class="amms" data-adv="${i}::ignoreRoles">${optsOf(GI.roles, x.ignoreRoles)}</select></label>
       <label class="lof"><span>Only active in (leave empty for everywhere)</span><select multiple size="4" class="amms" data-adv="${i}::onlyIn">${chOpts(x.onlyIn)}</select></label></div>
     <label class="lof"><span>Alerts go to</span><select data-adv="${i}::alertChannel"><option value="">The mod log channel</option>${optsOf(GI.channels, [x.alertChannel])}</select></label>
     <div class="sh" style="margin-top:6px">Rules</div>
     ${x.rules.map((r, k) => rule(r, i, k)).join('') || '<p class="dimtx">No rules yet.</p>'}
     <div class="lbtns"><button class="mini" data-advadd="${i}">&#65291; Add rule</button></div></div>`;
  return `<p class="dimtx">Like YAGPDB's Advanced Automoderator: group rules into rulesets, give each ruleset conditions (roles to ignore, where it's active) and give each rule a trigger and effects. The rules run inside Discord's AutoMod, so they work 24/7. Bots and admins are always ignored.</p>
  <div class="slots lobar"><div class="slot lcard" style="grid-column:1/-1">${serverPick()}<p class="dimtx tiny">Discord allows 6 word/link rules per server in total (the AutoMod tab uses up to 4) and one username rule.</p></div>
  ${A.rulesets.map(rs).join('')}</div>
  <div class="lbtns" style="margin-top:12px"><button class="mini" id="advnewrs">&#65291; New ruleset</button><button class="mini go" id="advsave">&#128190; Save and apply to Discord</button><span id="advst" class="dimtx"></span></div>
  ${ADVRES ? `<div class="tw" style="margin-top:10px"><table><tbody>${ADVRES.map(r => `<tr><td>${esc(r.rule)}</td><td class="${/fail/.test(r.status) ? 'bad' : ''}">${esc(r.status)}</td></tr>`).join('') || '<tr><td>No rules switched on.</td></tr>'}</tbody></table></div>` : ''}`;
}
// Read the advanced settings form.
function advCollect() {
  document.querySelectorAll('[data-adv]').forEach(el => {
    const [i, k, f] = el.dataset.adv.split(':');
    const rs = GI.advanced.rulesets[+i];
    if (!rs) return;
    const tgt = k === '' ? rs : rs.rules[+k];
    if (!tgt) return;
    let v;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.multiple) v = [...el.selectedOptions].map(o => o.value);
    else if (el.tagName === 'TEXTAREA')
      v = el.value
        .split('\n')
        .map(x => x.trim())
        .filter(Boolean);
    else v = el.value;
    if (f === 'timeout') v = +v;
    tgt[f] = v;
  });
}

/* ---- Role menus ---- */
function rmView() {
  const gate = serverGate();
  if (gate) return gate;
  const M = GI.rolemenus,
    top = GI.botTop;
  const roleRow = (r, i, k) => {
    const ro = GI.roles.find(x => x.id === r.id);
    const high = ro && ro.position >= top;
    return `<div class="rmrow"><select data-rm="${i}:${k}:id" data-rmre="1"><option value="">Pick a role…</option>${GI.roles.map(x => `<option value="${x.id}" ${x.id === r.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
      <input class="pk" data-rm="${i}:${k}:emoji" value="${esc(r.emoji || '')}" placeholder="Emoji" maxlength="8" style="max-width:80px">
      <input class="pk" data-rm="${i}:${k}:label" value="${esc(r.label || '')}" placeholder="Label">
      <input class="pk" data-rm="${i}:${k}:desc" value="${esc(r.desc || '')}" placeholder="Description (menu only)">
      <button class="mini" data-rmrdel="${i}:${k}">&times;</button>${high ? '<div class="bad tiny" style="flex-basis:100%">This role is above the bot\'s role, so the bot can\'t give it. Drag the bot\'s role higher in Server Settings → Roles.</div>' : ''}</div>`;
  };
  const menu = (m, i) => `<div class="slot lcard" style="grid-column:1/-1">
    <div class="advhd"><span class="sh">Role menu</span>${m.message ? '<span class="tag">posted</span>' : '<span class="tag">not posted yet</span>'}<button class="mini" data-rmdel="${i}">Delete menu</button></div>
    <div class="two"><label class="lof"><span>Title</span><input class="pk" data-rm="${i}::title" value="${esc(m.title)}"></label>
      <label class="lof"><span>Post in channel</span><select data-rm="${i}::channel"><option value="">Pick a channel…</option>${optsOf(GI.channels, [m.channel])}</select></label></div>
    <label class="lof"><span>Text (Discord formatting works)</span><textarea class="pk amta" data-rm="${i}::text">${esc(m.text)}</textarea></label>
    <label class="lof"><span>Style</span><select data-rm="${i}::mode"><option value="menu" ${m.mode === 'menu' ? 'selected' : ''}>Dropdown menu (pick several)</option><option value="buttons" ${m.mode === 'buttons' ? 'selected' : ''}>Buttons (click to add or remove)</option></select></label>
    <div class="lof"><span>Roles (up to 25)</span></div>${m.roles.map((r, k) => roleRow(r, i, k)).join('')}
    <div class="lbtns"><button class="mini" data-rmradd="${i}">&#65291; Add role</button><button class="mini go" data-rmpost="${i}">${m.message ? 'Update in Discord' : 'Post to Discord'}</button><span class="dimtx" id="rmst${i}"></span></div></div>`;
  return `<p class="dimtx">Post a message where members pick their own roles (for example Tank / Healer / DPS, or PvP / PvE pings). The bot needs the <b>Manage Roles</b> permission, and its role must sit above the roles it hands out.</p>
  <div class="slots lobar"><div class="slot lcard" style="grid-column:1/-1">${serverPick()}</div>${M.map(menu).join('')}</div>
  <div class="lbtns" style="margin-top:12px"><button class="mini" id="rmnew">&#65291; New role menu</button><span class="dimtx">${esc(RMMSG)}</span></div>`;
}
// Read the reaction-role form.
function rmCollect() {
  document.querySelectorAll('[data-rm]').forEach(el => {
    const [i, k, f] = el.dataset.rm.split(':');
    const m = GI.rolemenus[+i];
    if (!m) return;
    const tgt = k === '' ? m : m.roles[+k];
    if (!tgt) return;
    tgt[f] = el.value;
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
  if (!AMG || !BOTCH.guilds.some(g => g.id === AMG)) AMG = BOTCH.guilds[0].id;
  const pick =
    BOTCH.guilds.length > 1
      ? `<label class="lof"><span>Server</span><select id="amguild">${BOTCH.guilds.map(g => `<option value="${g.id}" ${g.id === AMG ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>`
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
  const to = (id, v) =>
    `<label class="lof"><span>Then time them out for</span><select id="${id}">${T.map(([s, l]) => `<option value="${s}" ${+v === s ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const on = (id, v, label) =>
    `<label class="amon"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}> ${label}</label>`;
  const ta = (id, v, ph) =>
    `<textarea id="${id}" class="pk amta" rows="3" placeholder="${esc(ph)}">${esc((v || []).join('\n'))}</textarea>`;
  const ms = (id, list, sel) =>
    `<select id="${id}" multiple size="5" class="amms">${list.map(x => `<option value="${x.id}" ${sel.includes(x.id) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
  const card = (title, inner, full) =>
    `<div class="slot lcard"${full ? ' style="grid-column:1/-1"' : ''}><div class="sh">${title}</div>${inner}</div>`;
  const others = AM.rules.filter(r => !r.ours);
  return `<p class="dimtx">These rules run inside Discord itself (Discord AutoMod), so they work 24/7 even when nobody is online. Blocked messages never appear, the member sees a short note, and${OWNER.bot.log ? ' the mod log channel gets an alert' : ' (pick a mod log channel on the Discord bot tab to get alerts)'}.</p>
  <div class="slots lobar">
   ${card('Server', pick + (others.length ? `<p class="dimtx tiny">Other AutoMod rules already in this server: ${others.map(r => esc(r.name) + (r.enabled ? '' : ' (off)')).join(', ')}. The spam, mention and word-filter ones are shared with these settings.</p>` : ''), true)}
   ${card('&#128680; Spam', on('am_spam', c.spam.on, 'Block messages Discord thinks are spam') + '<p class="dimtx tiny">Discord\'s own spam detection (scam links, copy-paste raids). For "too many messages too fast", use <code>/slowmode</code> in that channel.</p>')}
   ${card('&#128226; Mass mentions', on('am_men', c.mentions.on, 'Block messages with lots of mentions') + `<div class="two"><label class="lof"><span>Mentions allowed per message</span><input type="number" id="am_menlim" class="pk" min="1" max="50" value="${c.mentions.limit}"></label>${to('am_mento', c.mentions.timeout)}</div>` + on('am_raid', c.mentions.raid, 'Also catch mention raids across many messages'))}
   ${card('&#128279; Server invites', on('am_inv', c.invites.on, 'Block invites to other Discord servers') + `<label class="lof"><span>Allowed invites (one per line, e.g. your own server's invite code)</span>${ta('am_invallow', c.invites.allow, 'nwbuddies')}</label>` + to('am_invto', c.invites.timeout))}
   ${card('&#127760; Links', on('am_links', c.links.on, 'Block all links except approved sites') + `<label class="lof"><span>Approved sites (one per line)</span>${ta('am_linkallow', c.links.allow, 'youtube.com')}</label>` + to('am_linkto', c.links.timeout))}
   ${card('&#9940; Banned websites', on('am_sites', c.sites.on, 'Block links to these websites') + `<label class="lof"><span>Websites (one per line)</span>${ta('am_siteslist', c.sites.list, 'example-scam.com')}</label>` + to('am_sitesto', c.sites.timeout))}
   ${card('&#129324; Banned words', on('am_words', c.words.on, 'Block messages with these words') + `<label class="lof"><span>Words or phrases (one per line; *word* matches inside other words)</span>${ta('am_wordslist', c.words.list, 'badword')}</label><details class="tiny"><summary>Advanced: patterns (regex)</summary>${ta('am_wordsre', c.words.regex, '(?i)fr[e3]{2} n[i1]tro')}</details>` + to('am_wordsto', c.words.timeout))}
   ${card('&#128683; Built-in word lists', on('am_pre', c.presets.on, "Use Discord's word lists") + on('am_pre_sl', c.presets.slurs, 'Slurs') + on('am_pre_sx', c.presets.sexual, 'Sexual content') + on('am_pre_pr', c.presets.profanity, 'Swearing') + `<label class="lof"><span>Words to let through anyway</span>${ta('am_preallow', c.presets.allow, 'one per line')}</label>`)}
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
  ${AM.results ? `<div class="tw" style="margin-top:10px"><table><tbody>${AM.results.map(r => `<tr><td>${esc(r.rule)}</td><td class="${/fail/.test(r.status) ? 'bad' : ''}">${esc(r.status)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
}
// Load AutoMod rules from Discord through the worker.
async function loadAutomod() {
  AMERR = '';
  const g = AMG;
  try {
    const d = await ownerApi('automodget', { guild: g });
    AM = { guild: g, ...d };
  } catch (e) {
    AMERR = e.message;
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
  const dot = i =>
    ({
      none: '&#128994;',
      minor: '&#128993;',
      major: '&#128992;',
      critical: '&#128308;',
      maintenance: '&#128309;'
    })[i] || '&#9898;';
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
                i => `<div class="stinc"><div><a href="${esc(i.link)}" target="_blank" rel="noopener"><b>${esc(i.name)}</b></a> <span class="tag">${esc(i.status)}</span> <span class="tag">${esc(i.impact)} impact</span>${i.relevant ? '' : ' <span class="dimtx tiny">(not something the site uses)</span>'}</div>
        ${i.components.length ? `<div class="dimtx tiny">Affects: ${esc(i.components.join(', '))}</div>` : ''}
        <ol class="stups">${i.updates.map(u => `<li><b>${esc(u.status.replace(/_/g, ' '))}</b> <span class="dimtx tiny">${new Date(u.at).toLocaleString()}</span><div>${esc(u.body)}</div></li>`).join('')}</ol></div>`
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
  } catch (e) {
    STATERR = e.message;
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
            g =>
              `<optgroup label="${esc(g.name)}">${g.channels.map(c => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>#${esc(c.name)}${c.cat ? ' (' + esc(c.cat) + ')' : ''}</option>`).join('')}</optgroup>`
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
  </div>`;
}
// Load the channels the bot can post in.
async function loadBotChannels() {
  BOTCH = null;
  BOTCHERR = '';
  try {
    const d = await ownerApi('botchannels');
    BOTCH = d;
    if (OWNER && OWNER.bot) {
      OWNER.bot.channel = d.channel;
      OWNER.bot.log = d.log;
    }
  } catch (e) {
    BOTCHERR = e.message;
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
  { name: 'Site content', tabs: ['updates', 'suggest', 'editors', 'siteedit'] },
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
  const seen = new Set([...L.groups.flatMap(g => g.tabs), ...L.hidden]);
  for (const k of keys)
    if (!seen.has(k)) {
      // a tab added after the layout was saved goes to its usual group
      const dg = ADM_DEFAULT.find(g => g.tabs.includes(k));
      let g = (dg && L.groups.find(x => x.name === dg.name)) || L.groups[L.groups.length - 1];
      if (!g) {
        g = { name: 'Other', tabs: [] };
        L.groups.push(g);
      }
      g.tabs.push(k);
    }
  return L;
}
// Draw the Admin tabs (drag to reorder).
function admTabsHTML(tabs) {
  const lab = Object.fromEntries(tabs.map(([k, l]) => [k, l.replace(/^&#\d+;\s*/, '')]));
  const L = (ADMLAY = admLayout(Object.keys(lab)));
  const chip = (k, extra = '') =>
    `<button class="chip ${ADMTAB === k ? 'on' : ''} ${extra}" data-admtab="${k}"${ADMEDIT ? ' draggable="true" aria-describedby="admhelp"' : ''}>${lab[k]}${ADMEDIT ? `<span class="admx" data-admhide="${k}" role="button" aria-label="Hide ${esc(lab[k].replace(/<[^>]+>/g, ''))}" title="Hide">&times;</span>` : ''}</button>`;
  const groups = L.groups
    .map((g, gi) => {
      const ks = g.tabs.filter(k => lab[k] && !L.hidden.includes(k));
      if (!ks.length && !ADMEDIT) return '';
      return `<div class="admgrp">${ADMEDIT ? `<input class="admgname" data-admgname="${gi}" value="${esc(g.name)}" aria-label="Group name" maxlength="30">` : `<span class="admglab">${esc(g.name)}</span>`}
      <div class="admchips" data-admdrop="${gi}">${ks.map(k => chip(k)).join('')}${ADMEDIT && !ks.length ? '<span class="dimtx tiny">Drag tabs here</span>' : ''}</div>
      ${ADMEDIT ? `<span class="admgbtns"><button class="mini" data-admgmove="${gi}:-1" ${gi ? '' : 'disabled'} aria-label="Move group up">&uarr;</button><button class="mini" data-admgmove="${gi}:1" ${gi < L.groups.length - 1 ? '' : 'disabled'} aria-label="Move group down">&darr;</button><button class="mini" data-admgdel="${gi}">Remove</button></span>` : ''}</div>`;
    })
    .join('');
  const hid = L.hidden.filter(k => lab[k]);
  return `<div class="admbar ${ADMEDIT ? 'editing' : ''}">${groups}
    ${ADMEDIT ? `<div class="admgrp admhid"><span class="admglab">Hidden</span><div class="admchips" data-admdrop="hidden">${hid.map(k => chip(k, 'off')).join('') || '<span class="dimtx tiny">Drag a tab here, or click its &times;, to hide it</span>'}</div></div>` : ''}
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
    const e = document.getElementById(id);
    if (e) e.onclick = f;
  };
  const redraw = focusKey => {
    LS.set('nw_admlayout', L);
    openView('admin', false);
    if (focusKey) {
      const f = document.querySelector(`[data-admtab="${focusKey}"]`);
      if (f) f.focus();
    }
  };
  const rm = k => {
    L.groups.forEach(g => (g.tabs = g.tabs.filter(x => x !== k)));
    L.hidden = L.hidden.filter(x => x !== k);
  };
  const place = (k, dest, before) => {
    rm(k);
    const arr = dest === 'hidden' ? L.hidden : L.groups[+dest].tabs;
    const i = before ? arr.indexOf(before) : -1;
    i < 0 ? arr.push(k) : arr.splice(i, 0, k);
  };
  on('admedit', () => {
    ADMEDIT = true;
    openView('admin', false);
  });
  on('admdone', () => {
    ADMEDIT = false;
    L.groups = L.groups.filter(g => g.tabs.length || g.name.trim());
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
    el =>
      (el.onchange = () => {
        L.groups[+el.dataset.admgname].name = el.value.trim() || 'Group';
        LS.set('nw_admlayout', L);
      })
  );
  document.querySelectorAll('[data-admgmove]').forEach(
    el =>
      (el.onclick = () => {
        const [i, d] = el.dataset.admgmove.split(':').map(Number);
        const j = i + d;
        if (j < 0 || j >= L.groups.length) return;
        [L.groups[i], L.groups[j]] = [L.groups[j], L.groups[i]];
        redraw();
      })
  );
  document.querySelectorAll('[data-admgdel]').forEach(
    el =>
      (el.onclick = () => {
        const i = +el.dataset.admgdel,
          g = L.groups[i];
        L.groups.splice(i, 1);
        if (g.tabs.length) {
          if (!L.groups.length) L.groups.push({ name: 'Tabs', tabs: [] });
          L.groups[Math.max(0, i - 1)].tabs.push(...g.tabs);
        }
        redraw();
      })
  );
  document.querySelectorAll('[data-admhide]').forEach(
    el =>
      (el.onclick = e => {
        e.stopPropagation();
        const k = el.dataset.admhide;
        if (L.hidden.includes(k)) {
          place(k, '0');
        } else {
          rm(k);
          L.hidden.push(k);
        }
        redraw();
      })
  );
  if (!ADMEDIT) return;
  let drag = null;
  document.querySelectorAll('.admbar [draggable="true"]').forEach(el => {
    el.ondragstart = e => {
      drag = el.dataset.admtab;
      el.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      try {
        e.dataTransfer.setData('text/plain', drag);
      } catch (_) {}
    };
    el.ondragend = () => {
      el.classList.remove('dragging');
      document.querySelectorAll('.admchips.over').forEach(x => x.classList.remove('over'));
    };
    el.onkeydown = e => {
      const k = el.dataset.admtab;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      let gi = L.groups.findIndex(g => g.tabs.includes(k));
      if (gi < 0) {
        if (e.key === 'ArrowUp') {
          place(k, String(L.groups.length - 1));
          redraw(k);
        }
        return;
      } // from Hidden, Up brings it back
      const arr = L.groups[gi].tabs,
        i = arr.indexOf(k);
      if (e.key === 'ArrowLeft' && i > 0) {
        arr.splice(i, 1);
        arr.splice(i - 1, 0, k);
      } else if (e.key === 'ArrowRight' && i < arr.length - 1) {
        arr.splice(i, 1);
        arr.splice(i + 1, 0, k);
      } else if (e.key === 'ArrowUp' && gi > 0) place(k, String(gi - 1));
      else if (e.key === 'ArrowDown') {
        if (gi < L.groups.length - 1) place(k, String(gi + 1));
        else {
          rm(k);
          L.hidden.push(k);
        }
      } else return;
      redraw(k);
    };
  });
  document.querySelectorAll('.admbar [data-admdrop]').forEach(z => {
    z.ondragover = e => {
      if (!drag) return;
      e.preventDefault();
      z.classList.add('over');
    };
    z.ondragleave = e => {
      if (!z.contains(e.relatedTarget)) z.classList.remove('over');
    };
    z.ondrop = e => {
      e.preventDefault();
      if (!drag) return;
      const t = e.target.closest('[data-admtab]');
      let before = null;
      if (t && t.dataset.admtab !== drag) {
        const r = t.getBoundingClientRect();
        before =
          e.clientX < r.left + r.width / 2
            ? t.dataset.admtab
            : (t.nextElementSibling && t.nextElementSibling.dataset.admtab) || null;
      }
      place(drag, z.dataset.admdrop, before);
      const k = drag;
      drag = null;
      redraw(k);
    };
  });
}
// Draw the Admin page.
function viewReview() {
  const t = ghToken(),
    u = CFG.worker ? dUser() : null,
    helper = viaHelper();
  const tokenBox = `<div class="slot wide losave"><input id="ghtok" type="password" placeholder="Paste your GitHub token here" value=""><button class="mini go" id="ghtoksave">Save token</button>${t ? '<button class="mini" id="ghtokdel">Forget token</button>' : ''}</div>`;
  // only the owner (or someone with the GitHub token saved) ever sees this page; everyone else is sent home
  if (!helper && !t) {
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
                s,
                i
              ) => `<div class="locard"><div><b>${esc(s.title)}</b><div class="dimtx">from ${esc(s.by || s.user)}${s.mode ? ' &middot; ' + esc(s.mode) : ''} &middot; ${new Date(s.at).toLocaleDateString()} &middot; <a href="${esc(s.url)}" target="_blank" rel="noopener">issue #${s.num}</a></div>${s.code ? '' : '<div class="bad">No loadout link found in this submission</div>'}</div>
      <div class="lobtns">${s.code ? `<button class="mini" data-subprev="${i}">Preview</button><button class="mini go" data-subpub="${i}">Publish</button>` : ''}<button class="mini" data-subrej="${i}">Reject</button></div></div>`
            ).join('')
          : '<p class="dimtx">No submissions waiting.</p>';
  const com = communityLos().filter(x => x.src === 'site');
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
        (STAT && STAT.some(x => x.incidents.length) ? ' <span class="admn">!</span>' : '')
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
  if (helper && typeof secHTML === 'function')
    tabs.push([
      'security',
      '&#128274; Security' +
        (SECD && SECD.health && SECD.health.some(h => h.state === 'missing' || h.state === 'warn')
          ? ' <span class="admn">!</span>'
          : '')
    ]);
  if (!tabs.some(x => x[0] === ADMTAB)) ADMTAB = 'subs';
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
  ${com.length ? com.map((x, i) => `<div class="locard"><div><b>${esc(x.name)}</b><div class="dimtx">${esc(x.by)}${x.mode ? ' &middot; ' + esc(x.mode) : ''}${x.added ? ' &middot; added ' + esc(x.added) : ''}${x.img ? ' &middot; has pictures' : ''}</div></div><div class="lobtns"><button class="mini" data-colo2="${esc(x.code)}">Open</button>${helper && OWNER.discord ? `<button class="mini" data-dpost="${esc(x.code)}">&#128227; Post to Discord</button>` : ''}<button class="mini" data-comdel="${esc(x.code)}">Remove</button></div></div>`).join('') : '<p class="dimtx">Nothing published yet.</p>'}`;
  if (ADMTAB === 'bot')
    body =
      helper && OWNER.bot
        ? botCard(OWNER.bot).replace('<h2>Discord bot</h2>', '')
        : `<p class="dimtx">The Discord bot settings need the Discord login (helper Version 5 or newer).</p>`;
  if (ADMTAB === 'status') body = statusView();
  if (ADMTAB === 'security') body = secHTML();
  if (ADMTAB === 'siteedit') body = siteEditHTML();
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
  } catch (e) {
    SUBS = [];
    SUBERR = e.message;
  }
  if (current?.kind === 'view' && current.v === 'admin') openView('admin', false);
}
// Wire up everything on the Admin page.
function reviewEvents() {
  const on = (id, f) => {
    const e = document.getElementById(id);
    if (e) e.onclick = f;
  };
  on('ghtoksave', () => {
    const v = document.getElementById('ghtok').value.trim();
    if (!v) return;
    LS.set('nw_gh_token', v);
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
  if (ADMTAB === 'comments' && typeof talkModEvents === 'function') talkModEvents();
  if ((ADMTAB === 'updates' || ADMTAB === 'editors') && typeof edAdminEvents === 'function') edAdminEvents();
  if (ADMTAB === 'suggest' && typeof editorEvents === 'function') editorEvents();
  document.querySelectorAll('[data-admtab]').forEach(
    el =>
      (el.onclick = e => {
        if (e.target.closest('[data-admhide]')) return;
        ADMTAB = el.dataset.admtab;
        LS.set('nw_admtab', ADMTAB);
        openView('admin', false);
      })
  );
  admTabEvents();
  const hs = document.getElementById('helperst');
  const chk = async () => {
    if (!hs || !CFG.worker) return;
    hs.textContent = 'Checking…';
    try {
      const r = await fetch(CFG.worker + '/', { cache: 'no-store' });
      hs.textContent = (await r.text()).trim();
    } catch (e) {
      hs.textContent = 'Could not reach the helper: ' + e.message;
    }
  };
  if (hs) chk();
  on('helperchk', chk);
  on('revlogout', () => {
    LS.del('nw_discord');
    location.reload();
  });
  const rl = document.getElementById('revlogin');
  if (rl) rl.addEventListener('click', () => LS.set('nw_after_login', 'admin'));
  const busy = async (el, f, ok) => {
    el.disabled = true;
    try {
      await f();
      toast(ok);
    } catch (e) {
      toast((viaHelper() ? '' : 'GitHub said: ') + e.message);
    }
    await refreshSubs();
  };
  document.querySelectorAll('[data-subprev]').forEach(
    el =>
      (el.onclick = () => {
        const s = SUBS[+el.dataset.subprev];
        openSharedLo(s.code);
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
    const st = document.getElementById('botstat'),
      bt = document.getElementById('botsetup');
    bt.disabled = true;
    st.textContent = 'Registering…';
    try {
      const d = await ownerApi('botsetup');
      st.textContent = `Done: ${d.count} commands registered. They show up in Discord within a minute.`;
    } catch (e) {
      st.textContent = 'Failed: ' + e.message;
    }
    bt.disabled = false;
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
      const v = id => document.getElementById(id),
        ck = id => !!v(id).checked,
        sel = id => [...v(id).selectedOptions].map(o => o.value);
      const live = {
        presence: { type: v('lv_pt').value, text: v('lv_ptext').value },
        spam: {
          on: ck('lv_spam'),
          msgs: +v('lv_spamn').value,
          secs: +v('lv_spams').value,
          timeout: +v('lv_spamto').value
        },
        dupes: {
          on: ck('lv_dup'),
          count: +v('lv_dupn').value,
          secs: +v('lv_dups').value,
          timeout: +v('lv_dupto').value
        },
        violations: {
          on: ck('lv_vio'),
          count: +v('lv_vion').value,
          mins: +v('lv_viom').value,
          action: v('lv_vioa').value,
          timeout: +v('lv_vioto').value
        },
        newacc: { on: ck('lv_new'), days: +v('lv_newd').value, action: v('lv_newa').value },
        welcome: { on: ck('lv_wel'), channel: v('lv_welc').value, text: v('lv_welt').value },
        autoroles: sel('lv_ar'),
        logs: { joins: ck('lv_lj'), leaves: ck('lv_ll'), edits: ck('lv_le'), deletes: ck('lv_ld') },
        ignoreRoles: sel('lv_ig')
      };
      const st = v('livest'),
        bt = v('livesave');
      bt.disabled = true;
      st.textContent = 'Saving…';
      try {
        LIVECFG = (await ownerApi('liveset', { live })).live;
        if (gwURL()) setTimeout(() => fetch(gwURL() + '/reload').catch(() => {}), 4000);
        st.textContent = 'Saved ✓ The live bot picks it up in a few seconds.';
        bt.disabled = false;
        toast('Live bot settings saved');
      } catch (e) {
        st.textContent = 'Failed: ' + e.message;
        bt.disabled = false;
      }
    });
  }
  if (ADMTAB === 'advanced' && GI) {
    const re = () => {
      advCollect();
      openView('admin', false);
    };
    document.querySelectorAll('[data-advre]').forEach(el => (el.onchange = re));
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
      el =>
        (el.onclick = () => {
          advCollect();
          GI.advanced.rulesets[+el.dataset.advadd].rules.push({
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
      el =>
        (el.onclick = () => {
          advCollect();
          const [i, k] = el.dataset.advdel.split(':');
          GI.advanced.rulesets[+i].rules.splice(+k, 1);
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-advrsdel]').forEach(
      el =>
        (el.onclick = () => {
          if (el.dataset.sure !== '1') {
            el.dataset.sure = '1';
            el.textContent = 'Click again to delete';
            return;
          }
          advCollect();
          GI.advanced.rulesets.splice(+el.dataset.advrsdel, 1);
          openView('admin', false);
        })
    );
    on('advsave', async () => {
      advCollect();
      const st = document.getElementById('advst'),
        bt = document.getElementById('advsave');
      bt.disabled = true;
      st.textContent = 'Applying to Discord…';
      try {
        const d = await ownerApi('advset', { guild: AMG, advanced: GI.advanced });
        GI.advanced = d.advanced;
        ADVRES = d.results;
        toast('Advanced rules saved');
        openView('admin', false);
      } catch (e) {
        st.textContent = 'Failed: ' + e.message;
        bt.disabled = false;
      }
    });
  }
  if (ADMTAB === 'roles' && GI) {
    const re = () => {
      rmCollect();
      openView('admin', false);
    };
    document.querySelectorAll('[data-rmre]').forEach(
      el =>
        (el.onchange = () => {
          rmCollect();
          const [i, k] = el.dataset.rm.split(':');
          const r = GI.rolemenus[+i].roles[+k];
          const ro = GI.roles.find(x => x.id === r.id);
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
      el =>
        (el.onclick = () => {
          rmCollect();
          GI.rolemenus[+el.dataset.rmradd].roles.push({ id: '', label: '', desc: '', emoji: '' });
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-rmrdel]').forEach(
      el =>
        (el.onclick = () => {
          rmCollect();
          const [i, k] = el.dataset.rmrdel.split(':');
          GI.rolemenus[+i].roles.splice(+k, 1);
          openView('admin', false);
        })
    );
    document.querySelectorAll('[data-rmpost]').forEach(
      el =>
        (el.onclick = async () => {
          rmCollect();
          const i = +el.dataset.rmpost,
            st = document.getElementById('rmst' + i);
          el.disabled = true;
          st.textContent = 'Posting…';
          const m = GI.rolemenus[i];
          m.roles = m.roles.filter(r => r.id);
          try {
            const d = await ownerApi('rmpost', { guild: AMG, menu: m });
            GI.rolemenus = d.rolemenus;
            RMMSG = 'Posted ✓';
            toast('Role menu posted');
            openView('admin', false);
          } catch (e) {
            st.textContent = 'Failed: ' + e.message;
            el.disabled = false;
          }
        })
    );
    document.querySelectorAll('[data-rmdel]').forEach(
      el =>
        (el.onclick = async () => {
          if (el.dataset.sure !== '1') {
            el.dataset.sure = '1';
            el.textContent = 'Click again to delete';
            return;
          }
          rmCollect();
          const m = GI.rolemenus[+el.dataset.rmdel];
          if (m.message) {
            try {
              const d = await ownerApi('rmdelete', { guild: AMG, menu: m });
              GI.rolemenus = d.rolemenus;
            } catch (e) {
              toast('Failed: ' + e.message);
              return;
            }
          } else GI.rolemenus.splice(+el.dataset.rmdel, 1);
          RMMSG = 'Menu deleted';
          openView('admin', false);
        })
    );
  }
  on('amsave', async () => {
    const v = id => document.getElementById(id),
      ck = id => !!(v(id) && v(id).checked),
      lines = id =>
        (v(id) ? v(id).value : '')
          .split('\n')
          .map(x => x.trim())
          .filter(Boolean),
      sel = id => (v(id) ? [...v(id).selectedOptions].map(o => o.value) : []);
    const cfg = {
      spam: { on: ck('am_spam') },
      mentions: {
        on: ck('am_men'),
        limit: +v('am_menlim').value,
        raid: ck('am_raid'),
        timeout: +v('am_mento').value
      },
      presets: {
        on: ck('am_pre'),
        slurs: ck('am_pre_sl'),
        sexual: ck('am_pre_sx'),
        profanity: ck('am_pre_pr'),
        allow: lines('am_preallow')
      },
      words: {
        on: ck('am_words'),
        list: lines('am_wordslist'),
        regex: lines('am_wordsre'),
        timeout: +v('am_wordsto').value
      },
      invites: { on: ck('am_inv'), allow: lines('am_invallow'), timeout: +v('am_invto').value },
      links: { on: ck('am_links'), allow: lines('am_linkallow'), timeout: +v('am_linkto').value },
      sites: { on: ck('am_sites'), list: lines('am_siteslist'), timeout: +v('am_sitesto').value },
      exemptRoles: sel('am_xr'),
      exemptChannels: sel('am_xc'),
      alert: ck('am_alert')
    };
    const warn = {
      timeoutAt: +v('w_to').value,
      timeoutMins: +v('w_tom').value,
      kickAt: +v('w_kick').value,
      banAt: +v('w_ban').value,
      expireDays: +v('w_exp').value
    };
    const st = v('amst'),
      bt = v('amsave');
    bt.disabled = true;
    st.textContent = 'Applying to Discord…';
    try {
      const d = await ownerApi('automodset', { guild: AMG, cfg, warn });
      AM = { ...AM, cfg, warn, results: d.results };
      toast('AutoMod saved');
      openView('admin', false);
    } catch (e) {
      st.textContent = 'Failed: ' + e.message;
      bt.disabled = false;
    }
  });
  on('statnow', async () => {
    const st = document.getElementById('statnowst');
    st.textContent = 'checking…';
    try {
      const d = await ownerApi('statuscheck');
      st.textContent = d.skipped
        ? 'Save a status channel first'
        : `done, ${d.posted} new update${d.posted === 1 ? '' : 's'} posted`;
    } catch (e) {
      st.textContent = 'failed: ' + e.message;
    }
  });
  if (ADMTAB === 'status' && viaHelper() && STAT === null && !STATERR) loadStatus();
  on('statref', loadStatus);
  const sa = document.getElementById('statall');
  if (sa)
    sa.onchange = () => {
      STATALL = sa.checked;
      LS.set('nw_statall', STATALL);
      loadStatus();
    };
  on('botchre', () => {
    BOTCH = null;
    BOTCHERR = '';
    openView('admin', false);
  });
  on('botchsave', async () => {
    const st = document.getElementById('botchst');
    st.textContent = 'Saving…';
    try {
      const d = await ownerApi('setbotconfig', {
        channel: document.getElementById('botch').value,
        log: document.getElementById('botlog').value,
        status: document.getElementById('botstatus').value,
        statusAll: !!document.getElementById('botstatall').value
      });
      OWNER.bot.channel = d.channel;
      OWNER.bot.log = d.log;
      OWNER.bot.status = d.status;
      OWNER.bot.statusAll = d.statusAll;
      OWNER.discord = OWNER.discord || !!d.channel;
      st.textContent = 'Saved ✓';
    } catch (e) {
      st.textContent = 'Failed: ' + e.message;
    }
  });
  const dp = document.getElementById('dpost');
  if (dp) dp.onchange = () => LS.set('nw_dpost', dp.checked);
  document.querySelectorAll('[data-subpub]').forEach(
    el =>
      (el.onclick = () => {
        const s = SUBS[+el.dataset.subpub];
        const e = { name: s.title, by: s.by || s.user, mode: s.mode, code: s.code, did: s.did };
        busy(
          el,
          async () => {
            await publishToCommunity(e, s.num);
            await postAfter(e);
          },
          'Published “' + s.title + '”'
        );
      })
  );
  document.querySelectorAll('[data-dpost]').forEach(
    el =>
      (el.onclick = async () => {
        const x = communityLos().find(c => c.code === el.dataset.dpost);
        if (!x) return;
        el.disabled = true;
        el.textContent = 'Posting…';
        try {
          await announceToDiscord(x);
          toast('Posted “' + x.name + '” to Discord');
          el.textContent = 'Posted ✓';
        } catch (err) {
          toast('Discord post failed: ' + err.message);
          el.disabled = false;
          el.textContent = '📣 Post to Discord';
        }
      })
  );
  document.querySelectorAll('[data-subrej]').forEach(
    el =>
      (el.onclick = () => {
        if (el.dataset.sure !== '1') {
          el.dataset.sure = '1';
          el.textContent = 'Click again to reject';
          return;
        }
        const s = SUBS[+el.dataset.subrej];
        busy(el, () => rejectSubmission(s.num), 'Rejected');
      })
  );
  document.querySelectorAll('[data-comdel]').forEach(
    el =>
      (el.onclick = () => {
        if (el.dataset.sure !== '1') {
          el.dataset.sure = '1';
          el.textContent = 'Click again to remove';
          return;
        }
        const c = el.dataset.comdel;
        busy(el, () => removeFromCommunity(c), 'Removed');
      })
  );
  document
    .querySelectorAll('[data-colo2]')
    .forEach(el => (el.onclick = () => openSharedLo(el.dataset.colo2)));
  on('addpub', async () => {
    const m = document.getElementById('addlink').value.match(/#lo=([A-Za-z0-9_-]+)/);
    if (!m) {
      toast("That isn't a loadout share link");
      return;
    }
    let name = document.getElementById('addname').value.trim();
    try {
      if (!name) name = (await decodeLo(m[1])).n;
    } catch (e) {}
    let mode = document.getElementById('addmode').value;
    try {
      if (!mode) mode = (await decodeLo(m[1])).m || '';
    } catch (e) {}
    if (!mode) {
      toast('Pick what it is for (open world, M3, OPR...)');
      return;
    }
    const e = {
      name: name || 'Shared loadout',
      by: document.getElementById('addby').value.trim(),
      mode,
      code: m[1]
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
          .map(x => `<a class="mi" data-lo="${esc(x.id)}">${esc(x.name)}</a>`)
          .join('')
      : `<div class="mn">Nothing saved yet. Build one in Loadout, then Save.</div>`) +
    (com.length
      ? `<div class="mh">Community</div>` +
        com
          .slice(0, 15)
          .map(
            (x, i) =>
              `<a class="mi" data-colo="${i}">${esc(x.name)}${x.mode ? ` <i class="dimtx">${esc(x.mode)}</i>` : ''}</a>`
          )
          .join('')
      : '')
  );
}
/* ---- "Post to my Discord": a webhook of your own, tied to your Discord login (kept by the helper, never shown again) ---- */
let MYHOOK; // undefined = not checked yet, 'loading', null = none, or {name, channel, guild, at}
// Send a request to the worker's /myhook endpoint (your own Discord webhook, stored encrypted).
async function hookApi(op, data = {}) {
  const r = await fetch(CFG.worker + '/myhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), op, ...data })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(d.error || 'The helper said ' + r.status);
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
    .then(d => {
      MYHOOK = d.hook || null;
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
  const st = document.getElementById('hookset');
  if (st)
    st.onclick = async () => {
      const u = document.getElementById('hookurl').value.trim();
      if (!u) {
        toast('Paste your webhook address first');
        return;
      }
      st.disabled = true;
      st.textContent = 'Checking with Discord…';
      try {
        const d = await hookApi('set', { url: u });
        MYHOOK = d.hook;
        toast('Connected to ' + d.hook.name);
        openView('myloadouts', false);
      } catch (e) {
        toast(e.message);
        st.disabled = false;
        st.textContent = 'Connect';
      }
    };
  const dl = document.getElementById('hookdel');
  if (dl)
    dl.onclick = async () => {
      if (dl.dataset.sure !== '1') {
        dl.dataset.sure = '1';
        dl.textContent = 'Click again to disconnect';
        return;
      }
      try {
        await hookApi('del');
        MYHOOK = null;
        toast('Disconnected');
        openView('myloadouts', false);
      } catch (e) {
        toast(e.message);
      }
    };
  const run = async (el, item) => {
    el.disabled = true;
    const t = el.textContent;
    el.textContent = 'Posting…';
    try {
      await postToMyDiscord(item);
      el.textContent = 'Posted ✓';
      toast('Posted “' + item.name + '” to ' + MYHOOK.name);
    } catch (e) {
      toast(e.message);
      el.disabled = false;
      el.textContent = t;
      if (e.gone) {
        MYHOOK = null;
        openView('myloadouts', false);
      }
    }
  };
  document.querySelectorAll('[data-lohook]').forEach(
    el =>
      (el.onclick = async () => {
        const x = MYLO.find(y => y.id === el.dataset.lohook);
        if (!x) return;
        run(el, { code: await encodeLo(x), name: x.name, mode: x.mode });
      })
  );
  document.querySelectorAll('[data-cohook]').forEach(
    el =>
      (el.onclick = () => {
        const x = communityLos()[+el.dataset.cohook];
        if (x) run(el, { code: x.code, name: x.name, mode: x.mode });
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
  ${com.length ? com.map((x, i) => `<div class="locard"><div><b>${esc(x.name)}</b><div class="dimtx">${esc(x.by)}${x.mode ? ' &middot; ' + esc(x.mode) : ''} ${typeof talkBadge === 'function' ? talkBadge('lo:' + h32(x.code)) : ''}</div></div><div class="lobtns"><button class="mini go" data-colo="${i}">Open</button>${hookOn() ? `<button class="mini" data-cohook="${i}">&#128227; Post to my Discord</button>` : ''}${typeof talkSlot === 'function' && CFG.worker ? `<button class="mini" data-cotalk="${i}">&#128172; Ratings and comments</button>` : ''}</div></div><div class="cotalk" id="cotalk_${i}" hidden></div>`).join('') : '<p class="dimtx">None yet.</p>'}
  ${typeof OWNER !== 'undefined' && OWNER && OWNER.owner ? `<p class="dimtx tiny" style="margin-top:24px"><a class="wl" data-view="admin">&#128736; Admin &rarr;</a></p>` : ''}`;
}
// Wire up the My loadouts page.
function myLoEvents() {
  hookEvents();
  if (typeof talkSummary === 'function') talkSummary();
  document.querySelectorAll('[data-cotalk]').forEach(
    b =>
      (b.onclick = () => {
        const i = +b.dataset.cotalk,
          x = communityLos()[i],
          box = document.getElementById('cotalk_' + i);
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
  const b = document.getElementById('losave2');
  if (b)
    b.onclick = () => {
      if (
        saveCurrentLoadout(document.getElementById('loname2').value, document.getElementById('lomode2').value)
      )
        openView('myloadouts', false);
    };
  document.querySelectorAll('[data-lodel]').forEach(
    el =>
      (el.onclick = () => {
        const x = MYLO.find(y => y.id === el.dataset.lodel);
        if (!x) return;
        if (el.dataset.sure !== '1') {
          el.dataset.sure = '1';
          el.textContent = 'Click again to delete';
          return;
        }
        MYLO = MYLO.filter(y => y.id !== x.id);
        saveMYLO();
        topnav();
        openView('myloadouts', false);
        toast('Deleted “' + x.name + '”');
      })
  );
  document.querySelectorAll('[data-losub]').forEach(
    el =>
      (el.onclick = async () => {
        const x = MYLO.find(y => y.id === el.dataset.losub);
        if (!x) return;
        if (!x.mode) {
          toast('Load it and save it again with "Made for…" picked, so people can find it');
          return;
        }
        if (CFG.worker) {
          el.disabled = true;
          await submitViaHelper(x);
          el.disabled = false;
          return;
        }
        window.open(await submitIssueUrl(x), '_blank', 'noopener');
        toast('GitHub opened in a new tab: press "Submit new issue" there');
      })
  );
  const lo = document.getElementById('dlogout');
  if (lo)
    lo.onclick = () => {
      LS.del('nw_discord');
      location.reload();
    };
  const li = document.querySelector('.dlogin a.dbtn');
  if (li && !li.id) li.addEventListener('click', () => LS.set('nw_after_login', 'myloadouts'));
  document.querySelectorAll('[data-loshare]').forEach(
    el =>
      (el.onclick = async () => {
        const x = MYLO.find(y => y.id === el.dataset.loshare);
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
document.addEventListener('click', e => {
  const a = e.target.closest('[data-lo]');
  if (a) {
    e.preventDefault();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    const x = MYLO.find(y => y.id === a.dataset.lo);
    if (x) {
      applyLo(x.g, x.name);
      openView('gear');
    }
    return;
  }
  const c = e.target.closest('[data-colo]');
  if (c) {
    e.preventDefault();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    const x = communityLos()[+c.dataset.colo];
    if (x) openSharedLo(x.code);
  }
});

/* ================= build preview: the same pictures as the Discord posts, for any build with a Full loadout ================= */
function presetRec(name) {
  const L = parseLoadout(name);
  if (!L || !Object.keys(L.slots).length) return null;
  const keep = JSON.stringify(G);
  try {
    applyLoadout(name, L);
    return { name, mode: '', g: snapG() };
  } finally {
    const o = JSON.parse(keep);
    Object.keys(G).forEach(k => delete G[k]);
    Object.assign(G, o);
  }
}
// Close the build preview popup.
function closePeek() {
  const m = document.getElementById('peek');
  if (m) m.remove();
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
  const m = document.createElement('div');
  m.id = 'peek';
  m.className = 'peekbg';
  m.innerHTML = `<div class="peekbox" role="dialog" aria-modal="true" aria-label="${esc(name)} loadout">
    <div class="peekhead"><b>${esc(name)}</b>
      <span class="peektabs"><button class="chip ${tab !== 'trees' ? 'on' : ''}" data-pt="gear">Gear</button><button class="chip ${tab === 'trees' ? 'on' : ''}" data-pt="trees">Skill trees</button></span>
      <button class="mini go" data-pload="1">Open in loadout builder</button>
      <button class="mini" data-pnote="1">Read the guide</button>
      <button class="peekx" aria-label="Close">&times;</button></div>
    <div class="peekimg"><p class="dimtx">Drawing the loadout&hellip;</p></div></div>`;
  document.body.appendChild(m);
  document.addEventListener('keydown', peekKey);
  m.onclick = e => {
    if (e.target === m || e.target.closest('.peekx')) closePeek();
  };
  m.querySelectorAll('[data-pt]').forEach(b => (b.onclick = () => peekBuild(name, b.dataset.pt)));
  m.querySelector('[data-pload]').onclick = () => {
    const L = parseLoadout(name);
    applyLoadout(name, L);
    saveG();
    closePeek();
    openView('gear');
    toast('Loaded ' + name + ' into the loadout builder');
  };
  m.querySelector('[data-pnote]').onclick = () => {
    closePeek();
    openNote(name);
  };
  m.querySelector('.peekx').focus();
  try {
    const cv = tab === 'trees' ? await treesCard(rec) : await gearCard(rec);
    if (!document.body.contains(m)) return;
    cv.className = 'peekcv';
    const box = m.querySelector('.peekimg');
    box.innerHTML = '';
    box.appendChild(cv);
  } catch (e) {
    m.querySelector('.peekimg').innerHTML =
      `<p class="dimtx">Couldn't draw this loadout: ${esc(e.message || String(e))}</p>`;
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
    inp.addEventListener('keydown', e => pickKey(e, inp));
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
  const all = [...dlEl.options].map(o => ({ v: o.value, d: (o.textContent || '').trim() }));
  const q = (typed ? inp.value : '').trim().toLowerCase();
  const rank = o => {
    const v = o.v.toLowerCase();
    return v.startsWith(q) ? 0 : v.includes(q) ? 1 : 2;
  };
  let l = q
    ? all
        .filter(o => o.v.toLowerCase().includes(q) || o.d.toLowerCase().includes(q))
        .sort((a, b) => rank(a) - rank(b))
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
          .map((o, k) => {
            const t = !isItem && typeof charmType === 'function' ? charmType(o.v) : '';
            const ic = isItem
              ? itemIcon(itemByName(o.v), 28)
              : icoFor(o.v)
                ? `<img class="ico" src="${icoFor(o.v)}" alt="">`
                : '<span class="ico none"></span>';
            return `<div class="pkopt" role="option" id="pko${k}" data-pk="${k}" aria-selected="false">${ic}<div class="pkt"><b>${esc(o.v)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</div>${t ? `<span class="skt skt-${t}">${SOCKNAME[t]}</span>` : ''}</div>`;
          })
          .join('')
      : '<div class="pkempty">No matches. Keep typing, or clear the box.</div>') +
    (more ? '<div class="pkempty">Showing the first 80: type to narrow it down.</div>' : '');
  const r = inp.getBoundingClientRect(),
    w = Math.min(Math.max(r.width, 320), innerWidth - 16);
  box.style.width = w + 'px';
  box.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + scrollX + 'px';
  const below = innerHeight - r.bottom,
    up = below < 260 && r.top > below;
  box.style.maxHeight = Math.max(180, Math.min(420, (up ? r.top : below) - 16)) + 'px';
  box.style.top =
    (up
      ? r.top + scrollY - Math.min(box.scrollHeight, parseInt(box.style.maxHeight)) - 6
      : r.bottom + scrollY + 6) + 'px';
  box.hidden = false;
  inp.setAttribute('aria-expanded', 'true');
  PICK = { inp, l, i: -1, box };
  box.querySelectorAll('[data-pk]').forEach(el => {
    el.onmousedown = e => {
      e.preventDefault();
      pickChoose(+el.dataset.pk);
    };
  });
}
// Highlight an option in the older picker.
function pickMark(i) {
  if (!PICK) return;
  const els = PICK.box.querySelectorAll('.pkopt');
  if (!els.length) return;
  PICK.i = (i + els.length) % els.length;
  els.forEach((e, k) => {
    e.classList.toggle('act', k === PICK.i);
    e.setAttribute('aria-selected', k === PICK.i);
  });
  els[PICK.i].scrollIntoView({ block: 'nearest' });
  PICK.inp.setAttribute('aria-activedescendant', 'pko' + PICK.i);
}
// Arrow keys / Enter in the older picker.
function pickKey(e, inp) {
  if (!PICK || PICK.inp !== inp) {
    if (e.key === 'ArrowDown') {
      pickOpen(inp, false);
      e.preventDefault();
    }
    return;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    pickMark(PICK.i + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    pickMark(PICK.i - 1);
  } else if (e.key === 'Enter' && PICK.i >= 0) {
    e.preventDefault();
    pickChoose(PICK.i);
  } else if (e.key === 'Escape') {
    pickClose();
  }
}
// Use an option in the older picker.
function pickChoose(k) {
  if (!PICK) return;
  const o = PICK.l[k],
    inp = PICK.inp;
  if (!o) return;
  inp.value = o.v;
  pickClose();
  inp.dispatchEvent(new Event('change', { bubbles: true }));
}
// Close the older picker.
function pickClose() {
  const b = document.getElementById('pickbox');
  if (b) b.hidden = true;
  if (PICK && PICK.inp) PICK.inp.setAttribute('aria-expanded', 'false');
  PICK = null;
}
addEventListener('resize', () => pickClose());

/* ================= owner content + customise panel ================= */

/* =====================================================================================================
   custom.js - owner-only site customising: colours and logo (applySite), page edits and addenda,
   drafts that you publish in one go, and where those edits are stored (database mode or GitHub mode).
   Visitors only ever read; writing needs the owner login.
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
const dkey = p => p.replace(/\//g, '__');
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
    Object.values(DRAFTS).forEach(d => {
      if (d.path.startsWith(coll + '/')) {
        const id = d.path.slice(coll.length + 1);
        if (d.del) delete o[id];
        else o[id] = d.data;
      }
    });
  return o;
}
// Rebuild the page edits after something changed.
function recompute() {
  CPAGES = overlay('pages');
  COVR = overlay('overrides');
  CADD = overlay('addenda');
  let s = LIVE.site;
  const ds = IS_OWNER && DRAFTS[dkey('site/settings')];
  if (ds) s = ds.del ? null : ds.data;
  if (s) {
    SITE = Object.assign({}, DEFAULT_SITE, s);
    applySite();
  }
}
// How many drafts are waiting.
const draftCount = () => {
  const l = Object.values(DRAFTS);
  const v = l.filter(d => /^vault(meta)?\//.test(d.path)).length;
  return l.length - v + (v ? 1 : 0);
};
// The bar that says "N drafts: publish / discard".
function renderDraftBar() {
  let b = document.getElementById('draftbar');
  if (GHMODE) {
    if (!IS_OWNER || (!GHPENDING && !GHJUST)) {
      if (b) b.remove();
      return;
    }
    if (!b) {
      b = document.createElement('div');
      b.id = 'draftbar';
      document.body.appendChild(b);
    }
    b.className = 'has';
    b.innerHTML = GHPENDING
      ? `<span>&#9998; Saving your change&hellip;</span>`
      : `<span>&#9989; Saved. Everyone sees it after GitHub rebuilds the site (a minute or two).</span>`;
    return;
  }
  if (!(IS_OWNER && CMODE === 'db')) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'draftbar';
    document.body.appendChild(b);
  }
  const n = draftCount();
  b.className = DRAFT_ON ? (n ? 'has' : '') : 'off';
  b.innerHTML = DRAFT_ON
    ? `<span>&#9998; <b>Draft mode</b> &middot; ${n ? `${n} unpublished change${n > 1 ? 's' : ''} &mdash; only you can see ${n > 1 ? 'them' : 'it'}` : 'your changes stay hidden until you publish'}</span>
       ${n ? `<button class="mini go" id="dpub">Publish to live</button><button class="mini" id="ddis">Discard</button>` : ''}
       <button class="mini" id="doff" title="Changes go live straight away">Turn off</button>`
    : `<span>Draft mode is off: your changes go live straight away.</span><button class="mini" id="don">Turn on</button>`;
  const on = (id, f) => {
    const e = document.getElementById(id);
    if (e) e.onclick = f;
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
  const rank = p => (/^vaultmeta\//.test(p) ? 2 : /^vault\//.test(p) ? 0 : 1); // vault notes first, the vault's "current" marker last
  l.sort((a, b) => rank(a[1].path) - rank(b[1].path));
  toast(`Publishing ${draftCount()} change(s)…`);
  try {
    for (const r of [0, 1, 2]) {
      const part = l.filter(x => rank(x[1].path) === r);
      for (let i = 0; i < part.length; i += 8)
        await Promise.all(
          part
            .slice(i, i + 8)
            .map(([k, d]) => (d.del ? CDB.doc(d.path).delete() : CDB.doc(d.path).set(d.data)))
        );
    }
    for (let i = 0; i < l.length; i += 8)
      await Promise.all(l.slice(i, i + 8).map(([k]) => CDB.doc('drafts/' + k).delete()));
    toast('Published: everyone now sees the new version');
  } catch (e) {
    toast(
      'Publishing stopped part-way: ' + ((e && e.message) || 'error') + '. Press Publish again to finish.'
    );
  }
}
// Throw all drafts away.
async function discardDrafts() {
  const l = Object.keys(DRAFTS);
  if (!l.length) return;
  try {
    for (let i = 0; i < l.length; i += 8)
      await Promise.all(l.slice(i, i + 8).map(k => CDB.doc('drafts/' + k).delete()));
  } catch (e) {}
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
function hex2rgb(h) {
  const m = h.replace('#', '').match(/.{2}/g) || ['d9', 'a8', '4e'];
  return m.map(x => parseInt(x, 16));
}
// A lighter version of a colour.
function lighten(h, f) {
  const [r, g, b] = hex2rgb(h);
  const L = v => Math.round(v + (255 - v) * f);
  return '#' + [L(r), L(g), L(b)].map(v => v.toString(16).padStart(2, '0')).join('');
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
  const b = document.querySelector('.brand');
  if (b) {
    const t =
      (SITE.brand === 'New World · S10 Nighthaven' ||
      SITE.brand === 'New World vault' ||
      SITE.brand === 'New World Vault'
        ? ''
        : SITE.brand) || DEFAULT_SITE.brand;
    b.innerHTML =
      esc(t) +
      (t === DEFAULT_SITE.brand ? ' <small>Season 10 Nighthaven</small>' : '') +
      `<span class="sstag" id="sstag">${esc(window.NWSEASON ? NWSEASON.n : '')}</span>`;
  }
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
    } catch (e) {
      return 'local';
    }
  }
  return 'local';
}

/* ---- virtual notes for my pages ---- */
function h32(t) {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
// The owner's replacement text for a page, if any.
function overrideFor(name) {
  const o = (CMODE === 'db' ? COVR : LOCAL.overrides)[slug(name)];
  return o && o.body != null ? o : null;
}
// Put the owner's page edits into the site's page index.
function injectCustom() {
  Object.keys(META).forEach(p => {
    const m = META[p];
    if (m.custom) return;
    const o = overrideFor(m.name);
    if (o) {
      m.orig = m.body;
      m.body = o.body;
      m.edited = true;
      m.stale = o.base && o.base !== h32(m.orig);
    }
  });
  const pages = CMODE === 'db' ? CPAGES : LOCAL.pages;
  Object.entries(pages).forEach(([id, pg]) => {
    if (!pg || !pg.title) return;
    let name = pg.title.trim();
    if (NAMES[name] && !(META[NAMES[name]] || {}).custom) name += ' (mine)';
    const sec = (pg.section || '').trim();
    // pages an editor added (approved by the owner) sit in their real folder; only editor areas are allowed
    // (the helper only saves these for folders inside an editor's area; here they just have to be a real folder of the site)
    const fol = String(pg.folder || '').replace(/\/$/, '');
    const inArea =
      fol &&
      !fol.includes('..') &&
      !/^My Pages/i.test(fol) &&
      Object.keys(META).some(p => !META[p].custom && p.startsWith(fol.split('/')[0] + '/'));
    const path = inArea
      ? fol + '/' + name + '.md'
      : 'My Pages/' + (sec ? sec.replace(/[\/]/g, '-') + '/' : '') + name + '.md';
    let body = pg.body || '',
      tags = ['custom'];
    const fm = body.match(/^---\n([\s\S]*?)\n---\n?/);
    if (fm) {
      body = body.slice(fm[0].length);
      const tg = fm[1].match(/tags:\s*\[(.*?)\]/);
      if (tg)
        tags = tags.concat(
          tg[1]
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
        );
    }
    META[path] = {
      name,
      folder: path.split('/').slice(0, -1).join('/'),
      tags,
      source: '',
      body: /^#\s/.test(body.trim()) ? body : '# ' + pg.title + '\n\n' + body,
      path,
      custom: true,
      cid: id,
      by: pg.by || ''
    };
    NAMES[name] = path;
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
        .map(p => p.section)
        .filter(Boolean)
    )
  ];
  document.getElementById('main').innerHTML = `<h1>${id ? 'Edit page' : 'New page'}</h1>
   <p class="lede">${CMODE === 'db' ? 'Saved to the page itself &mdash; only you can change it, and it shows on every device.' : "Saved in this browser only (the page's storage isn't available here)."}</p>
   <div class="edgrid">
     <div class="edl">
       <label class="in"><span>Title</span><input id="pgtitle" value="${esc(pg.title || '')}" placeholder="e.g. My Ennead M3 run notes"></label>
       <label class="in"><span>Group it under<i>optional &mdash; becomes a heading in the My Pages menu</i></span>
         <input id="pgsec" list="pgsecs" value="${esc(pg.section || '')}" placeholder="e.g. Raids, Gear plans"><datalist id="pgsecs">${secs.map(s => `<option value="${esc(s)}">`).join('')}</datalist></label>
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
  ['pgtitle', 'pgbody'].forEach(i => (document.getElementById(i).oninput = prev));
  prev();
  document.getElementById('pgcancel').onclick = () => {
    editing = false;
    const p = hist.pop();
    p && p.kind === 'note' ? openNote(p.name, false) : openNote('New World Home', false);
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
    } catch (e) {
      btn.disabled = false;
      document.getElementById('pgstat').textContent = 'Could not save: ' + (e.message || e.code || e);
      return;
    }
    editing = false;
    reindex();
    topnav();
    const nm = Object.values(META).find(m => m.custom && m.cid === nid);
    toast('Saved “' + data.title + '”');
    openNote(nm ? nm.name : 'New World Home', false);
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
      } catch (e) {}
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
    const k = slug(name);
    if (CMODE === 'db') {
      if (body) {
        await dbSet('addenda/' + k, { note: name, body, updated: new Date().toISOString() });
        CADD[k] = { note: name, body };
      } else {
        await dbDel('addenda/' + k);
        delete CADD[k];
      }
    } else {
      if (body) LOCAL.addenda[k] = { note: name, body };
      else delete LOCAL.addenda[k];
      LS.set('nw_custom', LOCAL);
    }
  };
  document.getElementById('adsave').onclick = async () => {
    const b = document.getElementById('adsave');
    b.disabled = true;
    try {
      await write(document.getElementById('adbody').value.trim());
      toast('Notes saved');
      back();
    } catch (e) {
      b.disabled = false;
      document.getElementById('adstat').textContent = 'Could not save: ' + (e.message || e.code || e);
    }
  };
  const d = document.getElementById('addel');
  if (d)
    d.onclick = async () => {
      try {
        await write('');
      } catch (e) {}
      toast('Notes removed');
      back();
    };
}

// Owner: edit a vault page directly.
function openNoteEditor(name) {
  const p = NAMES[name];
  if (!p) return;
  const m = META[p];
  editing = true;
  if (current) hist.push(current);
  current = { kind: 'edit' };
  const orig = m.orig != null ? m.orig : m.body;
  document.getElementById('main').innerHTML = `<h1>Edit &ldquo;${esc(name)}&rdquo;</h1>
   <p class="lede">Change anything on this page &mdash; numbers, tables, the Best in slot list. ${CMODE === 'db' ? 'Only you can do this, and it shows on every device.' : 'Saved in this browser only.'} Your Obsidian note isn't touched: use <b>Copy</b> to paste the new version into it.</p>
   <div class="edgrid"><div class="edl">
     <textarea id="nebody" rows="26">${esc(m.body)}</textarea>
     ${MDHELP}
     <div class="saverow"><button class="mini go" id="nesave">Save</button><button class="mini" id="necancel">Cancel</button>
       <button class="mini" id="necopy">Copy</button>
       ${m.edited ? `<button class="mini danger" id="nerevert">Revert to the original</button>` : ''}<span id="nestat" class="dimtx"></span></div>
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
    } catch (e) {
      document.getElementById('nebody').select();
      toast('Select-all done: press Ctrl+C to copy');
    }
  };
  const write = async body => {
    const k = slug(name);
    if (CMODE === 'db') {
      if (body != null) {
        const d = { note: name, body, base: h32(orig), updated: new Date().toISOString() };
        await dbSet('overrides/' + k, d);
        COVR[k] = d;
      } else {
        await dbDel('overrides/' + k);
        delete COVR[k];
      }
    } else {
      if (body != null) LOCAL.overrides[k] = { note: name, body, base: h32(orig) };
      else delete LOCAL.overrides[k];
      LS.set('nw_custom', LOCAL);
    }
    m.body = orig;
    delete m.orig;
    m.edited = false;
  };
  document.getElementById('nesave').onclick = async () => {
    const b = document.getElementById('nesave');
    b.disabled = true;
    const body = document.getElementById('nebody').value;
    try {
      if (body === orig) await write(null);
      else await write(body);
      toast('Page saved');
      back();
    } catch (e) {
      b.disabled = false;
      document.getElementById('nestat').textContent = 'Could not save: ' + (e.message || e.code || e);
    }
  };
  const rv = document.getElementById('nerevert');
  if (rv)
    rv.onclick = async () => {
      try {
        await write(null);
      } catch (e) {}
      toast('Back to the original');
      back();
    };
}
// "Edited on the site" note at the top of changed pages.
function editedBanner(name) {
  const m = META[NAMES[name]];
  if (!m || !m.edited) return '';
  return `<div class="edbanner">&#9998; You've edited this page.${m.stale ? ' <b>The original has been updated since</b> &mdash; check whether you still want your version.' : ''}
    <button class="mini" data-showorig="${esc(name)}">Show the original</button></div>`;
}

/* ---- customise panel ---- */
function openPanel() {
  const s = Object.assign({}, SITE);
  s.hidden = [...(SITE.hidden || [])];
  let order = navTabs().map(t => t.k);
  const sw = ['#d9a84e', '#6fa8dc', '#7fbf7f', '#d9705e', '#b48ce0', '#e08cc0', '#5ec4b6', '#c9c9c9'];
  const el = document.createElement('div');
  el.id = 'panel';
  el.innerHTML = `<div class="pbox"><div class="ph"><b>&#9881; Customise</b><button class="mini" id="pclose">&times;</button></div>
   <p class="dimtx">${CMODE === 'db' ? 'Changes are saved to the page, so they follow you to every device.' : 'Saved in this browser only.'}</p>
   <label class="in"><span>Title in the top bar</span><input id="pbrand" value="${esc(s.brand)}"></label>
   <div class="in"><span>Accent colour</span><div class="sw">${sw.map(c => `<button class="swb ${s.accent === c ? 'on' : ''}" data-sw="${c}" style="background:${c}"></button>`).join('')}
     <input type="color" id="pacc" value="${esc(/^#[0-9a-f]{6}$/i.test(s.accent || '') ? s.accent : DEFAULT_SITE.accent)}"></div></div>
   <div class="in"><span>Theme</span><div class="seg">${[
     ['dark', 'Dark'],
     ['midnight', 'Midnight'],
     ['light', 'Light']
   ]
     .map(([v, l]) => `<button class="${s.theme === v ? 'on' : ''}" data-th="${v}">${l}</button>`)
     .join('')}</div></div>
   <div class="in"><span>Text size</span><div class="seg">${[
     ['s', 'Small'],
     ['m', 'Normal'],
     ['l', 'Large']
   ]
     .map(([v, l]) => `<button class="${s.font === v ? 'on' : ''}" data-fs="${v}">${l}</button>`)
     .join('')}</div></div>
   <div class="in"><span>Page width</span><div class="seg">${[
     ['normal', 'Normal'],
     ['wide', 'Wide'],
     ['full', 'Full']
   ]
     .map(([v, l]) => `<button class="${s.width === v ? 'on' : ''}" data-wd="${v}">${l}</button>`)
     .join('')}</div></div>
   <label class="chkl"><input type="checkbox" id="picons" ${s.icons ? 'checked' : ''}> Show game icons</label>
   <div class="in"><span>Start page</span><select id="pstart">${Object.keys(NAMES)
     .sort()
     .map(n => `<option ${n === s.start ? 'selected' : ''}>${esc(n)}</option>`)
     .join('')}</select></div>
   <div class="in"><span>Top bar tabs<i>tick to show &middot; arrows or drag to reorder</i></span><div id="taborder"></div></div>
   <div class="saverow"><button class="mini go" id="psave">Save</button><button class="mini" id="preset">Reset to defaults</button><span id="pstat" class="dimtx"></span></div></div>`;
  document.body.appendChild(el);
  const live = () => {
    SITE = Object.assign({}, DEFAULT_SITE, s);
    applySite();
  };
  el.querySelector('#pbrand').oninput = e => {
    s.brand = e.target.value;
    live();
  };
  el.querySelectorAll('[data-sw]').forEach(
    b =>
      (b.onclick = () => {
        s.accent = b.dataset.sw;
        el.querySelector('#pacc').value = s.accent;
        el.querySelectorAll('.swb').forEach(x => x.classList.toggle('on', x === b));
        live();
      })
  );
  el.querySelector('#pacc').oninput = e => {
    s.accent = e.target.value;
    live();
  };
  const seg = (attr, key) =>
    el.querySelectorAll(`[data-${attr}]`).forEach(
      b =>
        (b.onclick = () => {
          s[key] = b.dataset[attr];
          el.querySelectorAll(`[data-${attr}]`).forEach(x => x.classList.toggle('on', x === b));
          live();
        })
    );
  seg('th', 'theme');
  seg('fs', 'font');
  seg('wd', 'width');
  el.querySelector('#picons').onchange = e => {
    s.icons = e.target.checked;
    live();
  };
  el.querySelector('#pstart').onchange = e => {
    s.start = e.target.value;
  };
  const drawOrder = () => {
    const box = el.querySelector('#taborder');
    box.innerHTML = order
      .map(
        (
          k,
          i
        ) => `<div class="tord" draggable="true" data-ok="${esc(k)}"><span class="grip">&#8942;&#8942;</span>
      <label class="chkl"><input type="checkbox" data-tab="${esc(k)}" ${s.hidden.includes(k) ? '' : 'checked'}> ${esc(k)}</label>
      <button class="mini" data-up="${i}" ${i === 0 ? 'disabled' : ''}>&uarr;</button><button class="mini" data-dn="${i}" ${i === order.length - 1 ? 'disabled' : ''}>&darr;</button></div>`
      )
      .join('');
    const sync = () => {
      s.order = [...order];
      live();
      topnav();
    };
    box.querySelectorAll('[data-tab]').forEach(
      c =>
        (c.onchange = () => {
          const t = c.dataset.tab;
          s.hidden = s.hidden.filter(x => x !== t);
          if (!c.checked) s.hidden.push(t);
          sync();
        })
    );
    box.querySelectorAll('[data-up]').forEach(
      b =>
        (b.onclick = () => {
          const i = +b.dataset.up;
          [order[i - 1], order[i]] = [order[i], order[i - 1]];
          drawOrder();
          sync();
        })
    );
    box.querySelectorAll('[data-dn]').forEach(
      b =>
        (b.onclick = () => {
          const i = +b.dataset.dn;
          [order[i + 1], order[i]] = [order[i], order[i + 1]];
          drawOrder();
          sync();
        })
    );
    let dk = null;
    box.querySelectorAll('.tord').forEach(r => {
      r.ondragstart = () => {
        dk = r.dataset.ok;
        r.classList.add('dragging');
      };
      r.ondragend = () => {
        r.classList.remove('dragging');
        dk = null;
      };
      r.ondragover = e => {
        e.preventDefault();
      };
      r.ondrop = e => {
        e.preventDefault();
        if (!dk || dk === r.dataset.ok) return;
        order = order.filter(x => x !== dk);
        order.splice(order.indexOf(r.dataset.ok), 0, dk);
        drawOrder();
        sync();
      };
    });
  };
  drawOrder();
  const close = () => {
    el.remove();
  };
  el.querySelector('#pclose').onclick = () => {
    SITE = Object.assign({}, DEFAULT_SITE, LS.get('nw_site', {}));
    applySite();
    topnav();
    close();
  };
  el.onclick = e => {
    if (e.target === el) el.querySelector('#pclose').click();
  };
  el.querySelector('#preset').onclick = async () => {
    await saveSite(DEFAULT_SITE);
    topnav();
    close();
    toast('Back to the defaults');
  };
  el.querySelector('#psave').onclick = async () => {
    const r = await saveSite(s);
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
  const snapDoc = p => ({ exists: docs[p] != null, id: p.split('/').pop(), data: () => docs[p] });
  const snapCol = c => ({
    docs: Object.keys(docs)
      .filter(k => k.startsWith(c + '/') && !k.slice(c.length + 1).includes('/'))
      .map(k => ({ id: k.slice(c.length + 1), data: () => docs[k] }))
  });
  const fire = () =>
    subs.forEach(s => {
      try {
        s.cb(s.doc ? snapDoc(s.key) : snapCol(s.key));
      } catch (e) {}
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
      w.forEach(x => x.res());
    } catch (e) {
      w.forEach(x => x.rej(e));
      toast('Not saved: ' + e.message);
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
    queue = queue.filter(o => o.path !== path);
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
    doc: p => ({
      set: d => write(p, d),
      delete: () => write(p, null),
      get: async () => snapDoc(p),
      onSnapshot: cb => {
        subs.push({ doc: true, key: p, cb });
        cb(snapDoc(p));
        return () => {};
      }
    }),
    collection: c => ({
      get: async () => snapCol(c),
      onSnapshot: cb => {
        subs.push({ doc: false, key: c, cb });
        cb(snapCol(c));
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
      } catch (e) {
        toast("Couldn't load your saved edits: " + e.message);
      }
    }
  }
  if (!docs) {
    try {
      const r = await fetch('custom.json', { cache: 'no-cache' });
      docs = r.ok ? (await r.json()).docs || {} : {};
    } catch (e) {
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
    old.docs.forEach(d => {
      const v = d.data();
      liveBody[d.id] = v && v.body;
    });
    for (const [path, body] of Object.entries(obj)) {
      const id = h32(path) + '_' + path.length;
      keep.add(id);
      if (drafting() && liveBody[id] === body && !DRAFTS[dkey('vault/' + id)]) continue; // unchanged note: no draft needed
      jobs.push(() => dbSet('vault/' + id, { path, body }));
    }
    old.docs.forEach(d => {
      if (!keep.has(d.id)) jobs.push(() => dbDel('vault/' + d.id));
    });
    for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(f => f()));
    if (jobs.length || !drafting())
      await dbSet('vaultmeta/current', { at: String(at), count: keep.size, saved: new Date().toISOString() });
    LS.set('nw_vault_at', String(at));
    return true;
  } catch (e) {
    return (e && e.message) || 'error';
  }
}
// Owner: remove the uploaded vault copy from the database.
async function clearVaultDb() {
  if (!(CMODE === 'db' && IS_OWNER)) return;
  try {
    await dbDel('vaultmeta/current');
    const q = await CDB.collection('vault').get();
    for (const d of q.docs) await dbDel('vault/' + d.id);
  } catch (e) {}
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
    q.docs.forEach(d => {
      docs[d.id] = d.data();
    });
    if (IS_OWNER)
      Object.values(DRAFTS).forEach(d => {
        if (d.path.startsWith('vault/')) {
          const id = d.path.slice(6);
          if (d.del) delete docs[id];
          else docs[id] = d.data;
        }
      });
    const obj = {};
    Object.values(docs).forEach(v => {
      if (v && v.path) obj[v.path] = v.body || '';
    });
    if (!Object.keys(obj).length) return;
    if (IS_OWNER) {
      LS.set('nw_vault', obj);
      LS.set('nw_vault_at', meta.at);
    }
    if (SRC === 'saved' && SRC_AT === meta.at) return;
    applyData(obj, 'saved', meta.at, true);
    renderDataMenu();
  } catch (e) {}
}

// Start-up: apply site settings and load page edits.
async function initCustom() {
  applySite();
  try {
    CUSER = await claude.use('user');
  } catch (e) {
    CUSER = null;
  }
  try {
    CDB = await claude.use('db');
  } catch (e) {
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
      } catch (e) {}
    }
  }
  if (!CDB) {
    CMODE = 'local';
    customChanged();
    return;
  } // no storage here: read-only for everyone
  CMODE = 'db';
  let first = true;
  const t = setTimeout(() => {
    toast("Your saved pages and settings can't be reached yet");
  }, 10000);
  if (IS_OWNER) {
    let tm = null,
      firstD = true;
    await new Promise(res => {
      CDB.collection('drafts').onSnapshot(
        q => {
          DRAFTS = {};
          q.docs.forEach(d => (DRAFTS[d.id] = d.data()));
          recompute();
          renderDraftBar();
          clearTimeout(tm);
          tm = setTimeout(() => customChanged(), 300);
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
    s => {
      clearTimeout(t);
      LIVE.site = s.exists ? s.data() : null;
      recompute();
      if (s.exists || (IS_OWNER && DRAFTS[dkey('site/settings')])) {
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
      q.docs.forEach(d => (LIVE.pages[d.id] = d.data()));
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
      q.docs.forEach(d => (LIVE.overrides[d.id] = d.data()));
      recompute();
      customChanged();
    },
    () => {}
  );
  CDB.collection('addenda').onSnapshot(
    q => {
      LIVE.addenda = {};
      q.docs.forEach(d => (LIVE.addenda[d.id] = d.data()));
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
      const d = await (await fetch('crafting.json')).json();
      for (let k = 0; k < d.sheets; k++) CRSHEETS.push('craft_' + k + '.webp?v=' + (d.ver || d.tile));
      d.byOut = {};
      d.byId = {};
      d.usedIn = {};
      d.recipes.forEach((r, i) => {
        r.ix = i;
        d.byId[r.id] = r;
        (d.byOut[r.o] = d.byOut[r.o] || []).push(r);
        r.ev =
          !r.ts ||
          EVENT_RX.test(r.cat + ' ' + r.grp + ' ' + r.id) ||
          /Seasons|SeasonalServers/.test(r.src) ||
          r.cat === 'Furniture' ||
          /Dye|Pattern|Faction/.test(r.cat);
        r.lc = r.n.toLowerCase();
        r.i.forEach(([id]) => {
          if (id[0] !== '$' && !id.startsWith('c:')) (d.usedIn[id] = d.usedIn[id] || []).push(i);
        });
      });
      const tsn = {};
      d.recipes.forEach(r => {
        if (r.ts) tsn[r.ts] = (tsn[r.ts] || 0) + 1;
      });
      d.tradeskills = Object.keys(tsn)
        .filter(t => tsn[t] >= 10)
        .sort();
      CR = d;
    } catch (e) {
      CRERR = String(e.message || e);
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
      .map(m => crItem(m)[0])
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
    const f = m.find(x => crItem(x)[2] >= 0);
    if (f) id = f;
    else return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
  }
  const it = crItem(id),
    x = it[2];
  if (x >= 0 && CRSHEETS.length) {
    const T = CR.tile,
      C = CR.cols,
      sheet = Math.floor(x / CR.per),
      j = x % CR.per,
      sc = size / T;
    return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(${CRSHEETS[sheet]});background-size:${C * T * sc}px auto;background-position:-${(j % C) * T * sc}px -${Math.floor(j / C) * T * sc}px" title="${esc(it[0])}"></span>`;
  }
  const big = typeof itemByName === 'function' ? itemByName(it[0]) : null;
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
  return l.find(r => !r.proc && !r.ev) || l.find(r => !r.proc) || l[0];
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
      .map(([iid, q], k) => crTree(iid, q * crafts, depth + 1, path.concat(id), key + '/' + k))
      .join('');
  if (open && cat)
    h += `<div class="crrow crany" style="padding-left:${(depth + 1) * 22 + 26}px"><span class="dimtx tiny">Any one of: ${cat[1]
      .slice(0, 24)
      .map(m => esc(crItem(m)[0]))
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
      r =>
        (CQ.all || !r.ev) &&
        (!CQ.ts || r.ts === CQ.ts) &&
        (!CQ.cat || r.cat === CQ.cat) &&
        (!q || r.lc.includes(q) || crItem(r.o)[0].toLowerCase().includes(q))
    )
    .sort(
      (a, b) => (q ? b.lc.startsWith(q) - a.lc.startsWith(q) : 0) || b.gs - a.gs || a.n.localeCompare(b.n)
    );
  const per = 30,
    pages = Math.max(1, Math.ceil(list.length / per));
  if (CQ.page >= pages) CQ.page = 0;
  const shown = list.slice(CQ.page * per, CQ.page * per + per);
  const cats = [
    ...new Set(
      CR.recipes
        .filter(r => (CQ.all || !r.ev) && (!CQ.ts || r.ts === CQ.ts))
        .map(r => r.cat)
        .filter(Boolean)
    )
  ].sort();
  const sel = CQ.sel && CR.byId[CQ.sel];
  return `<h1>Crafting</h1>
  <p class="lede">${CR.recipes.length.toLocaleString()} recipes straight from the game's own data. Pick one to see what it needs, where to make it and the full list of materials to gather.${CR.where ? ` <span class="credit">Where to gather each material comes from <a href="https://nw-buddy.de" target="_blank" rel="noopener">NW Buddy</a>'s game data.</span>` : ''}</p>
  <div class="crwrap"><div class="crleft">
   <div class="filters" data-h="Find a recipe"><input id="crq" class="isearch" placeholder="Search, e.g. prismatic ingot, artisan, infused health" value="${esc(CQ.q)}" autocomplete="off">
    <div class="frow"><span class="fl">Skill</span>${['', ...CR.tradeskills].map(t => `<button class="chip ${CQ.ts === t ? 'on' : ''}" data-crts="${esc(t)}">${esc(t) || 'All'}</button>`).join('')}</div>
    <div class="frow"><span class="fl">Category</span><select id="crcat"><option value="">Any</option>${cats.map(c => `<option ${CQ.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
     <label class="amon"><input type="checkbox" id="crall" ${CQ.all ? 'checked' : ''}> Include event, faction, cosmetic and quest recipes</label></div></div>
   <div class="pager"><button class="mini" data-crpg="-1" ${CQ.page ? '' : 'disabled'}>&larr; Prev</button><span>Page <b>${CQ.page + 1}</b> of ${pages} &middot; ${list.length.toLocaleString()} recipes</span><button class="mini" data-crpg="1" ${CQ.page >= pages - 1 ? 'disabled' : ''}>Next &rarr;</button></div>
   <div class="crlist">${shown.map(r => `<div class="crli ${sel && sel.id === r.id ? 'on' : ''}" data-crsel="${esc(r.id)}">${crIcon(r.o, 36)}<div><b>${esc(r.n)}</b><div class="dimtx tiny">${esc(r.ts || '—')}${r.lv ? ' ' + r.lv : ''}${r.gs ? ' &middot; GS ' + r.gs : ''}${r.cat ? ' &middot; ' + esc(r.cat) : ''}</div></div></div>`).join('') || '<p class="empty">No recipes match.</p>'}</div>
  </div>
  <div class="crright">${sel ? craftDetail(sel) : '<div class="slot lcard"><p class="dimtx">Pick a recipe on the left.</p></div>'}</div></div>`;
}
// Draw one recipe: ingredients, tree and raw materials for the chosen amount.
function craftDetail(r) {
  const n = Math.max(1, Math.min(9999, CQ.qty | 0)),
    raw = {};
  r.i.forEach(([id, q]) => crRaw(id, q * n, 0, [r.o], raw));
  const rawList = Object.entries(raw).sort((a, b) => b[1] - a[1]);
  const used = (CR.usedIn[r.o] || [])
    .map(i => CR.recipes[i])
    .filter(x => CQ.all || !x.ev)
    .slice(0, 12);
  const others = (CR.byOut[r.o] || []).filter(x => x.id !== r.id);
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
    <div class="crtree">${r.i.map(([id, q], k) => crTree(id, q * n, 0, [r.o], r.id + ':' + k)).join('')}</div>
    <div class="advhd" style="margin-top:10px"><span class="sh">Shopping list</span><select id="crraw" style="max-width:320px"><option value="raw" ${CQ.raw === 'raw' ? 'selected' : ''}>Break refined materials down to what you gather</option><option value="direct" ${CQ.raw === 'direct' ? 'selected' : ''}>Just the ingredients (buy refined materials)</option></select></div>
    <div class="crshop">${rawList.map(([id, q]) => `<div class="crrow">${crIcon(id, 24)}<span class="crq">${q.toLocaleString()}&times;</span><span class="crn">${esc(crName(id))}</span>${(CR.where || {})[id] ? `<div class="crw">&#128205; ${CR.where[id].map(esc).join('<br>&#128205; ')}</div>` : ''}</div>`).join('')}</div>
    <div class="lbtns">${typeof favBtn === 'function' ? favBtn('recipe', r.id) : ''}<button class="mini" id="crcopy">&#128203; Copy shopping list</button><button class="mini" id="crlink">&#128279; Copy link to this recipe</button></div>
    ${
      others.length
        ? `<div class="sh" style="margin-top:10px">Other ways to make it</div>${others
            .slice(0, 6)
            .map(
              x =>
                `<div class="crrow"><button class="mini tiny" data-crsel="${esc(x.id)}">Open</button> ${esc(x.n)} <span class="dimtx tiny">${esc(x.ts)} ${x.lv || ''} &middot; ${esc(x.cat)}</span></div>`
            )
            .join('')}`
        : ''
    }
    ${used.length ? `<div class="sh" style="margin-top:10px">Used to make</div>${used.map(x => `<div class="crrow">${crIcon(x.o, 22)}<a class="wl" data-crsel="${esc(x.id)}">${esc(x.n)}</a> <span class="dimtx tiny">${esc(x.ts)} ${x.lv || ''}</span></div>`).join('')}` : ''}
  </div>`;
}
// Wire up the Crafting page.
function craftEvents() {
  if (!CR) return;
  const re = () => openView('craft', false);
  const qi = document.getElementById('crq');
  if (qi) {
    let t;
    qi.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        CQ.q = qi.value;
        CQ.page = 0;
        const pos = qi.selectionStart;
        re();
        const n = document.getElementById('crq');
        n.focus();
        n.setSelectionRange(pos, pos);
      }, 250);
    };
  }
  document.querySelectorAll('[data-crts]').forEach(
    b =>
      (b.onclick = () => {
        CQ.ts = b.dataset.crts;
        CQ.cat = '';
        CQ.page = 0;
        re();
      })
  );
  const c = document.getElementById('crcat');
  if (c)
    c.onchange = () => {
      CQ.cat = c.value;
      CQ.page = 0;
      re();
    };
  const a = document.getElementById('crall');
  if (a)
    a.onchange = () => {
      CQ.all = a.checked;
      CQ.page = 0;
      re();
    };
  document.querySelectorAll('[data-crpg]').forEach(
    b =>
      (b.onclick = () => {
        CQ.page += +b.dataset.crpg;
        re();
      })
  );
  document.querySelectorAll('[data-crsel]').forEach(
    b =>
      (b.onclick = e => {
        e.preventDefault();
        CQ.sel = b.dataset.crsel;
        CQ.open = {};
        LS.set('nw_craft_sel', CQ.sel);
        try {
          history.replaceState(null, '', '#craft=' + encodeURIComponent(CQ.sel));
        } catch (_) {}
        re();
        try {
          history.replaceState(null, '', '#craft=' + encodeURIComponent(CQ.sel));
        } catch (_) {}
        const d = document.querySelector('.crright');
        if (d && window.innerWidth < 900) d.scrollIntoView({ behavior: 'smooth' });
      })
  );
  document.querySelectorAll('[data-crtog]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.crtog;
        CQ.open[k] = !CQ.open[k];
        re();
      })
  );
  const rw = document.getElementById('crraw');
  if (rw)
    rw.onchange = () => {
      CQ.raw = rw.value;
      LS.set('nw_craft_raw', CQ.raw);
      re();
    };
  const qty = document.getElementById('crqty');
  if (qty)
    qty.onchange = () => {
      CQ.qty = Math.max(1, Math.min(9999, +qty.value || 1));
      re();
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
    if (rr) rr.i.forEach(([iid], k) => walk(iid, depth + 1, path.concat(id), key + '/' + k, set));
  };
  const ex = document.getElementById('crexp');
  if (ex && r)
    ex.onclick = () => {
      const s = {};
      r.i.forEach(([id], k) => walk(id, 0, [r.o], r.id + ':' + k, s));
      CQ.open = s;
      re();
    };
  const co = document.getElementById('crcol');
  if (co)
    co.onclick = () => {
      CQ.open = {};
      re();
    };
  const cp = document.getElementById('crcopy');
  if (cp && r)
    cp.onclick = async () => {
      const raw = {};
      r.i.forEach(([id, q]) => crRaw(id, q * Math.max(1, CQ.qty | 0), 0, [r.o], raw));
      const txt =
        `${r.n} x${Math.max(1, CQ.qty | 0)}\n` +
        Object.entries(raw)
          .sort((a, b) => b[1] - a[1])
          .map(([id, q]) => `- ${q} x ${crName(id)}`)
          .join('\n');
      try {
        await navigator.clipboard.writeText(txt);
        toast('Shopping list copied');
      } catch (e) {
        toast('Copy failed');
      }
    };
  const ln = document.getElementById('crlink');
  if (ln && r)
    ln.onclick = async () => {
      const u =
        (typeof shareBase === 'function' ? shareBase() : location.href.split('#')[0]) +
        '#craft=' +
        encodeURIComponent(r.id);
      try {
        await navigator.clipboard.writeText(u);
        toast('Link copied');
      } catch (e) {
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
  const lc = name.toLowerCase();
  const r =
    CR.recipes.find(x => x.lc === lc && !x.ev) ||
    CR.recipes.find(x => x.lc === lc) ||
    CR.recipes.find(x => crItem(x.o)[0].toLowerCase() === lc);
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
  } catch (e) {}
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
  let t = 0;
  const parts = [];
  WSLOTS.forEach(([k, l]) => {
    const v = (W[k] || {})[st[k]] || 0;
    t += v;
    parts.push({ l, v, c: st[k] });
  });
  if (st.shield) {
    const v = (CALC.shields || {})[st.shield] || 0;
    t += v;
    parts.push({ l: st.shield + ' shield', v });
  }
  if (st.countW)
    ['w1', 'w2'].forEach(k => {
      if (st[k]) {
        const v = (CALC.wweights || {})[st[k]] || 0;
        t += v;
        parts.push({ l: st[k], v });
      }
    });
  return { t: Math.round(t * 10) / 10, parts };
}
// Which load band a weight falls in (Light / Medium / Heavy / Overburdened).
function wBand(t) {
  const E = CALC.equipLoad;
  return t > E.max ? 'Overburdened' : t >= E.heavy ? 'Heavy' : t >= E.medium ? 'Medium' : 'Light';
}
/* the heaviest armour mix (most armour) that still stays in a band, found by trying every combination */
function bestMix(band, extra) {
  const E = CALC.equipLoad,
    W = CALC.weights,
    cls = ['Light', 'Medium', 'Heavy'],
    lim = band === 'Light' ? E.medium : E.heavy;
  let best = null;
  for (let i = 0; i < 243; i++) {
    let n = i,
      st = {},
      t = extra;
    WSLOTS.forEach(([k]) => {
      st[k] = cls[n % 3];
      n = Math.floor(n / 3);
      t += W[k][st[k]];
    });
    if (t < lim - 0.05 && (!best || t > best.t)) best = { st, t };
  }
  return best;
}
// Draw the weight calculator page.
function viewWeight() {
  if (!CALC || !CALC.weights || !CALC.equipLoad)
    return `<h1>Weight calculator</h1><p class="lede">This needs the new calc.json (run build-calc-data.py).</p>`;
  const E = CALC.equipLoad,
    W = CALC.weights,
    { t, parts } = wTotal(),
    band = wBand(t);
  const pct = x => Math.min(100, (x / E.max) * 100);
  const next = band === 'Light' ? E.medium : band === 'Medium' ? E.heavy : band === 'Heavy' ? E.max : null;
  const extra =
    (WT.shield ? CALC.shields[WT.shield] || 0 : 0) +
    (WT.countW ? ['w1', 'w2'].reduce((s, k) => s + (WT[k] ? CALC.wweights[WT[k]] || 0 : 0), 0) : 0);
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
      ${WSLOTS.map(([k, l]) => `<div class="wrow"><span class="wl2">${l}</span>${['Light', 'Medium', 'Heavy'].map(c => `<button class="chip ${WT[k] === c ? 'on' : ''}" data-wset="${k}" data-v="${c}">${c} <span class="wkg">${wkg(W[k][c])}</span></button>`).join('')}</div>`).join('')}
      <div class="wrow"><span class="wl2">Shield</span>${[
        ['', 'None'],
        ['Round', 'Round'],
        ['Kite', 'Kite'],
        ['Tower', 'Tower']
      ]
        .map(
          ([v, n]) =>
            `<button class="chip ${WT.shield === v ? 'on' : ''}" data-wset="shield" data-v="${v}">${n}${v ? ` <span class="wkg">${wkg(CALC.shields[v] || 0)}</span>` : ''}</button>`
        )
        .join('')}</div>
      <label class="tog ${WT.countW ? 'on' : ''}"><input type="checkbox" data-wtog="countW" ${WT.countW ? 'checked' : ''}> <span>Count weapons too <i>Guides disagree on whether weapons count. Most say armour and shield only</i></span></label>
      ${
        WT.countW
          ? `<div class="two">${['w1', 'w2']
              .map(
                (k, i) =>
                  `<label class="in"><span>Weapon ${i + 1}</span><select data-wsel="${k}"><option value="">None</option>${Object.keys(
                    CALC.wweights
                  )
                    .sort()
                    .map(
                      n =>
                        `<option ${WT[k] === n ? 'selected' : ''} value="${esc(n)}">${esc(n)} (${wkg(CALC.wweights[n])})</option>`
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
      <div class="wtotal"><span class="wbig">${wkg(t)}</span><span class="wband b-${band.toLowerCase()}">${band}</span></div>
      <div class="wbar" role="img" aria-label="${wkg(t)} out of ${E.max}">
        <span class="seg l" style="width:${pct(E.medium)}%"></span><span class="seg m" style="width:${pct(E.heavy) - pct(E.medium)}%"></span><span class="seg h" style="width:${100 - pct(E.heavy)}%"></span>
        <span class="mark" style="left:${pct(t)}%"></span></div>
      <div class="wscale"><span>0</span><span style="left:${pct(E.medium)}%">${E.medium}</span><span style="left:${pct(E.heavy)}%">${E.heavy}</span><span style="right:0">${E.max}</span></div>
      <p class="gain">${next != null ? `${wkg(next - t)} until ${band === 'Light' ? 'medium' : band === 'Medium' ? 'heavy' : 'overburdened'}` : 'Over the limit: drop some weight'}${
        band !== 'Light'
          ? (() => {
              const ov = t - (band === 'Medium' ? E.medium : band === 'Heavy' ? E.heavy : E.max);
              return ov < 0.05
                ? ` &middot; exactly on the line, so 0.1 less would drop you to ${band === 'Medium' ? 'light' : 'medium'}`
                : ` &middot; ${wkg(ov)} over ${band === 'Medium' ? 'light' : band === 'Heavy' ? 'medium' : 'the limit'}`;
            })()
          : ''
      }</p>
      <div class="tw"><table><tbody>${parts.map(p => `<tr><td>${esc(p.l)}</td><td>${p.c ? esc(p.c) : ''}</td><td class="r">${wkg(p.v)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td class="r"><b>${wkg(t)}</b></td></tr></tbody></table></div>
      <p class="dimtx tiny">Light is under ${E.medium}, medium is ${E.medium} to under ${E.heavy}, heavy is ${E.heavy} to ${E.max}. Landing exactly on ${E.medium} or ${E.heavy} most likely counts as the heavier load, so stay 0.1 under to be safe.</p>
    </section>
  </div>
  <h2>What each load gives and costs</h2>
  <div class="tw wtable"><table><thead><tr><th>Effect</th><th${col('Light')}>Light</th><th${col('Medium')}>Medium</th><th${col('Heavy')}>Heavy</th><th>Source</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${r[0]}</td><td${col('Light')}>${r[1]}</td><td${col('Medium')}>${r[2]}</td><td${col('Heavy')}>${r[3]}</td><td class="small">${r[4]}</td></tr>`).join('')}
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
    b =>
      (b.onclick = () => {
        WT[b.dataset.wset] = b.dataset.v;
        saveWT();
        openView('weight', false);
      })
  );
  document.querySelectorAll('[data-wtog]').forEach(
    c =>
      (c.onchange = () => {
        WT[c.dataset.wtog] = c.checked;
        saveWT();
        openView('weight', false);
      })
  );
  document.querySelectorAll('[data-wsel]').forEach(
    s =>
      (s.onchange = () => {
        WT[s.dataset.wsel] = s.value;
        saveWT();
        openView('weight', false);
      })
  );
  document.querySelectorAll('[data-wpre]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.wpre;
        if (id === 'builder') {
          const map = { Helmet: 'Head', Chest: 'Chest', Gloves: 'Hands', Pants: 'Legs', Boots: 'Feet' };
          ARMOR_SLOTS.forEach(s => {
            const w = G.armor[s] && G.armor[s].wt;
            if (map[s] && w) WT[map[s]] = w;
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
      TROPH.trophies.forEach(t => (TROPH.byId[t.id] = t));
    } catch (e) {
      TROPH = { err: String(e) };
    }
    if (current && current.kind === 'view' && current.v === 'trophyplanner') openView('trophyplanner', false);
  })();
  return TROPHLOAD;
}
const tIco = (n, s = 22) => (typeof noteIcon === 'function' ? noteIcon(n, s) : '');
// Readable trophy bonus text (e.g. "+5% damage to Beasts").
function fmtFx(sum, kind) {
  const lbl = (TROPH.kinds[kind] || [kind])[0];
  return Object.entries(sum)
    .map(([u, v]) => {
      if (u === 'size')
        return `${['', 'Small', 'Medium', 'Large'][Math.min(3, v.max)] || ''} chance${v.n > 1 ? ` (${v.n} trophies)` : ''}`;
      if (u === '%') return `+${v.t}%`;
      return `+${v.t.toLocaleString('en-GB')} ${u}`;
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
    const slots = (TP.slots[h] || []).map((id, i) => {
      const t = id && TROPH.byId[id];
      if (!t) return { i, t: null };
      const clash = t.k.filter(k => seen[k] != null).map(k => seen[k]);
      if (clash.length) {
        clashes++;
        return { i, t, clash: [...new Set(clash)] };
      }
      t.k.forEach(k => (seen[k] = t.n));
      Object.entries(t.fx || {}).forEach(([k, [v, u]]) => {
        const K = (totals[k] = totals[k] || {});
        const e = (K[u] = K[u] || { t: 0, max: 0, n: 0 });
        e.t += v;
        e.max = Math.max(e.max, v);
        e.n++;
      });
      return { i, t };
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
  const add = (t, mult) => {
    if (!t.rec) {
      notCraft.push(t);
      return;
    }
    lvl.max = Math.max(lvl.max, t.rec.lvl);
    fees.g += t.rec.fee * mult;
    t.rec.ings.forEach(([n, q]) => (raw[n] = (raw[n] || 0) + q * mult));
    (t.rec.prev || []).forEach(id => {
      const p = TROPH.byId[id];
      if (p) add(p, mult);
    });
  };
  state.houses.forEach(h =>
    h.forEach(s => {
      if (s.t && !s.clash) add(s.t, 1);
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
  TROPH.trophies.forEach(t => (groups[t.g] = groups[t.g] || []).push(t));
  const opts = sel =>
    `<option value="">Empty</option>` +
    Object.entries(groups)
      .map(
        ([g, l]) =>
          `<optgroup label="${esc(g)}">${l.map(t => `<option value="${esc(t.id)}" ${t.id === sel ? 'selected' : ''}>${esc(t.n)}</option>`).join('')}</optgroup>`
      )
      .join('');
  const house = (h, i) => `<section class="panel thouse"><h2>House ${i + 1}</h2>
    ${h
      .map(
        s => `<div class="tslot ${s.clash ? 'clash' : ''}">${s.t ? tIco(s.t.n, 30) : '<span class="iic none" style="width:30px;height:30px"></span>'}
      <div class="tsel"><select data-tslot="${i}:${s.i}" aria-label="House ${i + 1}, trophy ${s.i + 1}">${opts(s.t ? s.t.id : '')}</select>
      <div class="teff">${s.t ? (s.clash ? `Won't count: this house already has ${esc(s.clash.join(', '))} for the same bonus` : esc(s.t.eff)) : '&nbsp;'}</div></div></div>`
      )
      .join('')}
    </section>`;
  const order = Object.keys(TROPH.kinds);
  const tot = order.filter(k => st.totals[k]);
  const byCat = {};
  tot.forEach(k => {
    const c = TROPH.kinds[k][1];
    (byCat[c] = byCat[c] || []).push(k);
  });
  const rawRows = Object.entries(sh.raw).sort((a, b) => b[1] - a[1]);
  return `<h1>Trophy planner</h1>
  <p class="lede">Put up to 5 trophies in each of your houses and see what they add up to, then get a shopping list for crafting them. Each house holds 5 trophies and only one of each kind counts per house, but the same kind in different houses stacks (so three Major Beast trophies in three houses give +15%).</p>
  <div class="presetbar"><b>Houses:</b>${[1, 2, 3].map(n => `<button class="chip ${TP.houses === n ? 'on' : ''}" data-thouses="${n}">${n}</button>`).join('')}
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
                ([c, ks]) =>
                  `<h3>${esc(c)}</h3><div class="tw"><table><tbody>${ks.map(k => `<tr><td>${esc(TROPH.kinds[k][0])}</td><td class="r"><b>${fmtFx(st.totals[k], k)}</b></td></tr>`).join('')}</tbody></table></div>`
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
      ${sh.notCraft.length ? `<p class="dimtx tiny">Not craftable: ${sh.notCraft.map(t => `${esc(t.n)} (${esc(t.how || 'found')})`).join(', ')}.</p>` : ''}
      <p class="tiny"><a class="wl" data-note="Trophies">Every trophy and its recipe &rarr;</a> &middot; <a class="wl" data-note="Housing">House tiers and costs &rarr;</a></p>
    </section>
  </div>`;
}
// Wire up the Trophies page.
function trophyEvents() {
  const re = () => {
    saveTP();
    openView('trophyplanner', false);
  };
  document.querySelectorAll('[data-tslot]').forEach(
    s =>
      (s.onchange = () => {
        const [h, i] = s.dataset.tslot.split(':').map(Number);
        TP.slots[h][i] = s.value;
        re();
      })
  );
  document.querySelectorAll('[data-thouses]').forEach(
    b =>
      (b.onclick = () => {
        TP.houses = +b.dataset.thouses;
        re();
      })
  );
  document.querySelectorAll('[data-tpre]').forEach(
    b =>
      (b.onclick = () => {
        const id = n => (TROPH.trophies.find(t => t.n === n) || {}).id || '';
        const fill = l => {
          for (let h = 0; h < 3; h++) TP.slots[h] = l.map(id).concat(['', '', '', '', '']).slice(0, 5);
        };
        const p = b.dataset.tpre;
        if (p === 'clear') fill([]);
        if (p === 'ultcombat') fill(['Ultimate Combat Trophy', 'Major Loot Luck Trophy']);
        if (p === 'majorcombat')
          fill([
            'Major Wildlife Combat Trophy',
            'Major Lost Combat Trophy',
            'Major Angry Earth Combat Trophy',
            'Major Corrupted Combat Trophy',
            'Major Ancients Combat Trophy'
          ]);
        if (p === 'crafter')
          fill([
            'Major Arcana Crafting Trophy',
            'Major Armoring Crafting Trophy',
            'Major Weaponsmithing Crafting Trophy',
            'Major Engineering Crafting Trophy',
            'Major Cooking Crafting Trophy'
          ]);
        if (p === 'gatherer')
          fill([
            'Major Mining Gathering Trophy',
            'Major Harvesting Gathering Trophy',
            'Major Logging Gathering Trophy',
            'Major Skinning Gathering Trophy',
            'Major Fishing Gathering Trophy'
          ]);
        re();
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
  'mypages'
];
const FAV_T = { item: 'Item', gear: 'Gear', abil: 'Abilities', recipe: 'Recipe', note: 'Page' };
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
  ['Other items', x => x.t === 'item' && !x.s]
];
// Readable slot name.
const favSlotName = s => (s === 'Heartrune' ? 'Heart rune' : s);
// Are two favourites the same thing?
const favSame = (a, b) => a.t === b.t && a.id === b.id;
// Which gear slot an item goes in.
function favItemSlot(id) {
  const it = itemByName(id);
  if (!it) return '';
  return it.s === 'Weapon' ? 'Weapon' : FAV_SLOTS.includes(it.s) ? it.s : '';
}
/* a stand-in picture for "Crafted legendary" gear: the first real item of that weapon type or armour weight */
function favRepItem(e) {
  if (typeof ITEMDB === 'undefined' || !ITEMDB) return null;
  const s = e.s.startsWith('Weapon') ? 'Weapon' : e.s;
  // the plain season 10 loot piece of that kind ("Hatchet", "Cloth Gloves", "Exemplary Ring") shows the basic picture
  const W = { Light: 'Light', Medium: 'Medium', Heavy: 'Heavy' }[e.wt];
  const plain = ITEMDB.items.find(
    i =>
      i.x >= 0 &&
      i.r === 'Loot' &&
      /^Infix_/.test(i.i || '') &&
      i.s === s &&
      (s === 'Weapon' ? i.t === e.wt : !W || i.w === W)
  );
  if (plain) return plain;
  return (
    ITEMDB.items.find(
      i =>
        i.x >= 0 &&
        i.s === s &&
        (s === 'Weapon'
          ? i.t === e.wt
          : !e.wt || !['Light', 'Medium', 'Heavy'].includes(e.wt) || i.w === e.wt)
    ) ||
    ITEMDB.items.find(i => i.x >= 0 && i.s === s) ||
    null
  );
}
/* everything a build's Full loadout table holds, as favourites */
function favBuildEntries(name) {
  const L = typeof parseLoadout === 'function' ? parseLoadout(name) : null;
  if (!L) return [];
  const out = [];
  FAV_SLOTS.forEach(s => {
    const r = L.slots[s];
    if (!r || !(r.item || r.type)) return;
    out.push({
      t: 'gear',
      id: s + '|' + name,
      s,
      n: r.item,
      wt: r.type,
      gem: r.gem,
      p: (r.p || []).filter(Boolean),
      ch: r.ch,
      from: name
    });
  });
  (L.abil || []).forEach(x => {
    if (x.a.length)
      out.push({
        t: 'abil',
        id: 'abil|' + x.w,
        s: 'Abilities: ' + x.w,
        w: x.w,
        a: x.a.slice(0, 3),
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
  const lc = n.toLowerCase();
  return (
    CR.recipes.find(x => x.lc === lc && !x.ev) ||
    CR.recipes.find(x => x.lc === lc) ||
    CR.recipes.find(x => crItem(x.o)[0].toLowerCase() === lc) ||
    null
  );
}
// A typical recipe for plain gear of a slot.
function favGenericRecipe(x) {
  const s = x.s || '';
  let id = '';
  if (s.startsWith('Weapon') || s === 'Shield')
    id = FAV_CRAFT_W[x.wt] || (s === 'Shield' ? FAV_CRAFT_W['Kite Shield'] : '');
  else if (FAV_PART[s]) id = `Procedural_${FAV_WEIGHT[x.wt] || 'Plate'}${FAV_PART[s]}_Sockets`;
  else if (['Amulet', 'Ring', 'Earring'].includes(s)) id = `Procedural_${s}_Sockets`;
  return id;
}
// Where a favourite item comes from (drop, craft ...).
function favSource(x) {
  if (x.t !== 'item' && x.t !== 'gear') return null;
  const nm = x.t === 'item' ? x.id : x.n;
  const generic = x.t === 'gear' && (!nm || /^crafted/i.test(nm));
  if (generic) {
    const id = favGenericRecipe(x);
    return id ? { craft: { id, label: 'Crafted, top-tier recipe (gear score 730)' }, found: null } : null;
  }
  const it = itemByName(nm),
    r = favRecipeByName(nm);
  const src = ((it && it.src) || []).filter(s => !/^craftable$/i.test(s));
  const craftable =
    !!r ||
    (typeof CR !== 'undefined' &&
      !CR &&
      it &&
      (it.r === 'Crafting' || (it.src || []).some(s => /^craftable$/i.test(s))));
  const found = src.length ? src : !craftable && it ? [FAV_FROM[it.r] || 'Found in the world'] : [];
  return {
    craft: craftable ? { id: r ? r.id : '', name: nm, label: 'Craftable' } : null,
    found: found.length ? { list: found, it } : null,
    it
  };
}
// "How to get it" text for a favourite.
function favGetHTML(x, k) {
  const S = favSource(x);
  if (!S || (!S.craft && !S.found)) return '';
  return `<div class="favget">
    ${S.craft ? `<div class="favgetrow"><span class="favbadge craft">&#9874; ${esc(S.craft.label)}</span><button class="mini go" data-favcraft="${esc(k)}">Craft it</button></div>` : ''}
    ${S.found ? `<div class="favgetrow"><span class="favbadge found">&#128205; ${esc(S.found.list.slice(0, 2).join(' · '))}${S.found.list.length > 2 ? ` +${S.found.list.length - 2} more` : ''}</span>${S.found.it ? `<button class="mini" data-favfind="${esc(k)}">Where to find it</button>` : ''}</div>` : ''}</div>`;
}
/* item details: description, perks and every place it comes from */
function favItemPop(it) {
  const S = favSource({ t: 'item', id: it.n });
  const r = S && S.craft;
  const all = (it.src || []).filter(s => !/^craftable$/i.test(s));
  const where = all.length ? all : S && S.found ? S.found.list : [];
  const m = favPop(
    it.n,
    `<div class="favwhat">${itemIcon(it, 56)}<div><b>${esc(it.n)}</b> <span class="rb ${RARCLS[it.r] || ''}">${esc(it.r)}</span>
      <div class="dimtx tiny">${esc([it.s, it.t, it.w, it.g ? 'GS ' + it.g : '', it.e ? 'set: ' + it.e : ''].filter(Boolean).join(' · '))}</div></div></div>
    ${
      cleanPerks(it).length
        ? `<div class="sh">Perks</div><div class="iperks">${cleanPerks(it)
            .map(
              p => `<span>${icoFor(p) ? `<img class="ico" src="${icoFor(p)}" alt="">` : ''}${esc(p)}</span>`
            )
            .join('')}</div>`
        : ''
    }
    ${it.d ? `<p class="idesc">${esc(it.d)}</p>` : ''}
    <div class="sh">Where to get it</div>
    <ul class="favwhere">${r ? '<li>&#9874; <b>Craftable</b>' + (r.id && CR.byId[r.id] ? ' &middot; ' + esc(CR.byId[r.id].ts || '') + (CR.byId[r.id].lv ? ' ' + CR.byId[r.id].lv : '') + ' at ' + esc(CR.byId[r.id].st || 'a crafting station') : '') + '</li>' : ''}
      ${where.map(w => `<li>&#128205; ${esc(w)}</li>`).join('') || (!r ? '<li>No source listed in the game data</li>' : '')}</ul>
    <div class="lbtns">${r ? `<button class="mini go" data-pc="1">Craft it</button>` : ''}<button class="mini" data-pi="1">Open in the item list</button></div>`
  );
  const c = m.querySelector('[data-pc]');
  if (c)
    c.onclick = () => {
      favClose();
      r.id ? favOpenRecipe(r.id) : craftItemByName(it.n);
    };
  m.querySelector('[data-pi]').onclick = () => {
    favClose();
    IQ.q = it.n;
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
      items: old.map(n => ({ t: 'note', id: n, note: '', at: Date.now() }))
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
  const r = await fetch(CFG.worker + '/favs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (r.status === 401) {
    LS.del('nw_discord');
    FAVUID = null;
    FAVSTATE = 'out';
    if (typeof renderAcct === 'function') renderAcct();
  }
  if (!r.ok) throw Object.assign(new Error(d.error || 'error ' + r.status), { status: r.status });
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
    .then(async d => {
      if (FAVUID !== u.id) return;
      const pre = LS.get('nw_favs', null); // favourites made in this browser before logging in
      FAV = d.data && Array.isArray(d.data.folders) ? { folders: d.data.folders } : FAV;
      if (pre && pre.folders && pre.folders.length) {
        pre.folders.forEach(f => {
          const same = FAV.folders.find(x => x.name.toLowerCase() === f.name.toLowerCase());
          if (!same) FAV.folders.push(f);
          else
            f.items.forEach(x => {
              if (!same.items.some(y => y.t === x.t && y.id === x.id)) same.items.push(x);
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
    } catch (e) {}
  }
});
// "Log in with Discord to use favourites" box.
function favLoginBox(why) {
  return `<div class="favlogin"><p>${why} Favourites are saved to your Discord account, so they follow you to any device. Only you can see them.</p>
    <a class="dbtn" href="${esc(loginHref())}" data-favlogin="1">Log in with Discord</a></div>`;
}
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('[data-favlogin]') && typeof rememberReturn === 'function') rememberReturn();
  },
  true
);
// Find a folder by id.
function favFolder(id) {
  return FAV.folders.find(f => f.id === id);
}
// Folders that already contain something.
function favHas(t, id) {
  return FAV.folders.filter(f => f.items.some(x => x.t === t && x.id === id));
}

/* ---------- what a favourite is ---------- */
function favLookup(x) {
  if (x.t === 'item') {
    const it = itemByName(x.id);
    return it
      ? {
          name: it.n,
          icon: s => itemIcon(it, s),
          meta: [it.s, it.t, it.g ? 'GS ' + it.g : '', it.r].filter(Boolean).join(' · '),
          open: () => {
            IQ.q = it.n;
            IQ.slot = '';
            IQ.rar = '';
            IQ.wt = '';
            IQ.page = 0;
            openView('items');
          }
        }
      : {
          name: x.id,
          icon: s => favIcon('ui:items', s),
          meta: "Item (not in this season's item list)",
          open: () => {}
        };
  }
  if (x.t === 'gear') {
    const real = x.n && !/^crafted/i.test(x.n) ? itemByName(x.n) : null;
    const rep = real || favRepItem(x);
    const nm = real
      ? real.n
      : x.n && !/^crafted/i.test(x.n)
        ? x.n
        : `${x.n || 'Crafted'} ${x.wt && x.wt !== '–' ? x.wt + ' ' : ''}${x.s.startsWith('Weapon') ? '' : favSlotName(x.s).toLowerCase()}`.trim();
    return {
      name: nm,
      icon: s => (rep ? itemIcon(rep, s) : favIcon('ui:gear', s)),
      meta: [favSlotName(x.s), x.wt].filter(Boolean).join(' · '),
      open: () => {
        if (real) {
          IQ.q = real.n;
          IQ.slot = '';
          IQ.rar = '';
          IQ.wt = '';
          IQ.page = 0;
          openView('items');
        } else if (x.from && NAMES[x.from]) openNote(x.from);
      }
    };
  }
  if (x.t === 'abil')
    return {
      name: x.w + ' abilities',
      icon: s => {
        const u = typeof icoFor === 'function' && x.a[0] ? icoFor(x.a[0], x.w) : '';
        return u ? `<img class="fi" src="${u}" alt="" width="${s}" height="${s}">` : favIcon('ui:calc', s);
      },
      meta: x.a.join(' · '),
      open: () => {
        if (x.from && NAMES[x.from]) openNote(x.from);
      }
    };
  if (x.t === 'recipe') {
    if (typeof CR === 'undefined' || !CR)
      return {
        name: x.label || x.id,
        icon: s => `<span class="iic none" style="width:${s}px;height:${s}px"></span>`,
        meta: 'Recipe',
        open: () => favOpenRecipe(x.id),
        wait: true
      };
    const r = CR.byId[x.id];
    return r
      ? {
          name: r.n,
          icon: s => crIcon(r.o, s),
          meta: [r.ts && r.ts + (r.lv ? ' ' + r.lv : ''), r.cat, r.gs ? 'GS ' + r.gs : '']
            .filter(Boolean)
            .join(' · '),
          open: () => favOpenRecipe(x.id)
        }
      : {
          name: x.label || x.id,
          icon: s => favIcon('ui:recipe', s),
          meta: 'Recipe (no longer in the game data)',
          open: () => {}
        };
  }
  const p = NAMES[x.id];
  return {
    name: label(x.id),
    icon: s =>
      (typeof noteIcon === 'function' && noteIcon(x.id, s)) ||
      favIcon(p && /build/i.test(p) ? 'ui:builds' : 'ui:page', s),
    meta: p
      ? sectionOf(p) +
        (META[p].folder.includes('/') ? ' › ' + label(META[p].folder.split('/').slice(1).join(' / ')) : '')
      : 'Page (not found)',
    open: () => {
      if (p) openNote(x.id);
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
  const [k, ...r] = String(spec || 'ui:page').split(':');
  const v = r.join(':');
  if (k === 'item') {
    const it = itemByName(v);
    if (it) return itemIcon(it, size);
  }
  if (k === 'rcp' && typeof CR !== 'undefined' && CR && CR.byId[v]) return crIcon(CR.byId[v].o, size);
  return `<img class="fi" src="ui/${esc(FAV_UI.includes(v) ? v : 'page')}.webp" alt="" width="${size}" height="${size}">`;
}
// Default picture for a new favourite.
const favDefaultIcon = (t, id) => (t === 'item' ? 'item:' + id : t === 'recipe' ? 'rcp:' + id : 'ui:page');

/* ---------- the button on items, recipes, build cards and pages ---------- */
function favBtn(t, id, cls) {
  favEnsure();
  const on = favHas(t, id).length;
  if (cls === 'card')
    return `<button class="peekbtn favc ${on ? 'on' : ''}" data-fav="${t}" data-id="${esc(id)}" title="${on ? 'In your favourites' : 'Add to favourites'}" aria-label="${on ? 'In your favourites' : 'Add to favourites'}">${on ? '&#9733;' : '&#9734;'}</button>`;
  return `<button class="${cls || 'mini'} favb ${on ? 'on' : ''}" data-fav="${t}" data-id="${esc(id)}">${on ? '&#9733; Saved' : '&#9734; Favourite'}</button>`;
}
// Update every star button on the page (filled or empty).
function favRefreshButtons() {
  document.querySelectorAll('[data-fav]').forEach(b => {
    const on = favHas(b.dataset.fav, b.dataset.id).length;
    b.classList.toggle('on', !!on);
    if (b.classList.contains('favc')) {
      b.innerHTML = on ? '&#9733;' : '&#9734;';
      b.title = on ? 'In your favourites' : 'Add to favourites';
      b.setAttribute('aria-label', b.title);
    } else b.innerHTML = on ? '&#9733; Saved' : '&#9734; Favourite';
  });
  renderPinMenu();
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    favEnsure();
    if (FAVSTATE === 'out') {
      favPop('Favourites need a Discord login', favLoginBox('Log in with Discord to save this to a folder.'));
      return;
    }
    if (FAVSTATE === 'error') {
      toast(FAVERR);
      return;
    }
    favPick(b.dataset.fav, b.dataset.id, b.dataset.label || '');
  },
  true
);

/* ---------- pop-up: choose folders, or make a new one ---------- */
function favClose() {
  const m = document.getElementById('favpop');
  if (m) m.remove();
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
  const m = document.createElement('div');
  m.id = 'favpop';
  m.className = 'peekbg';
  m.innerHTML = `<div class="peekbox favbox" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="peekhead"><b>${esc(title)}</b><button class="peekx" aria-label="Close">&times;</button></div><div class="favin">${inner}</div></div>`;
  document.body.appendChild(m);
  document.addEventListener('keydown', favKey);
  m.onclick = e => {
    if (e.target === m || e.target.closest('.peekx')) favClose();
  };
  return m;
}
/* add entries to a folder; anything that would take an occupied slot asks first */
function favAdd(f, entries, done) {
  const add = [],
    ask = [];
  for (const e0 of entries) {
    const e = { ...e0, note: e0.note || '', at: Date.now() };
    if (f.items.some(y => favSame(y, e))) continue;
    if (e.s === 'Weapon') {
      // a weapon from the item list: the first free weapon slot, or ask which to swap
      const w1 = f.items.find(y => y.s === 'Weapon 1'),
        w2 = f.items.find(y => y.s === 'Weapon 2');
      if (!w1) {
        e.s = 'Weapon 1';
        add.push(e);
      } else if (!w2) {
        e.s = 'Weapon 2';
        add.push(e);
      } else ask.push({ e, opts: [w1, w2] });
      continue;
    }
    const old = e.s ? f.items.find(y => y.s === e.s && !favSame(y, e)) : null;
    old ? ask.push({ e, opts: [old] }) : add.push(e);
  }
  const apply = swaps => {
    add.forEach(e => f.items.push(e));
    swaps.forEach(({ e, old }) => {
      if (old) {
        e.s = old.s;
        f.items = f.items.filter(y => y !== old);
        f.items.push(e);
      }
    });
    favSave();
    done(add.length + swaps.filter(x => x.old).length);
  };
  if (!ask.length) return apply([]);
  const box = document.querySelector('#favpop .favin');
  box.innerHTML = `<div class="favask"><div class="sh">“${esc(f.name)}” already has ${ask.length === 1 ? 'something in this slot' : 'things in these slots'}</div>
    <p class="dimtx tiny">Tick what to replace with the new pick. Anything left unticked stays as it is.${add.length ? ` ${add.length} other thing${add.length === 1 ? '' : 's'} will be added either way.` : ''}</p>
    ${ask
      .map((q, i) => {
        const N = favLookup(q.e);
        return `<div class="favswap"><div class="favswapnew">${N.icon(36)}<div><b>${esc(N.name)}</b><div class="dimtx tiny">New${q.e.from ? ' · from ' + esc(q.e.from) : ''}</div></div></div>
        ${q.opts
          .map((o, k) => {
            const O = favLookup(o);
            return `<label class="favswapold"><input type="${q.opts.length > 1 ? 'radio' : 'checkbox'}" name="fsw${i}" data-sw="${i}" data-k="${k}" ${k === 0 ? 'checked' : ''}>
          <span class="favslot">${esc(favSlotName(o.s || ''))}</span>${O.icon(28)}<span>Replace <b>${esc(O.name)}</b></span></label>`;
          })
          .join('')}
        ${q.opts.length > 1 ? `<label class="favswapold"><input type="radio" name="fsw${i}" data-sw="${i}" data-k="-1"><span>Keep both weapons, skip this one</span></label>` : ''}</div>`;
      })
      .join('')}
    <div class="lbtns"><button class="mini go" data-swgo>Save</button><button class="mini" data-swno>Cancel</button></div></div>`;
  box.querySelector('[data-swgo]').onclick = () => {
    const swaps = ask.map((q, i) => {
      const c = box.querySelector(`[data-sw="${i}"]:checked`);
      const k = c ? +c.dataset.k : -1;
      return { e: q.e, old: k >= 0 ? q.opts[k] : null };
    });
    apply(swaps);
  };
  box.querySelector('[data-swno]').onclick = () => {
    done(-1);
  };
}
// Ask which folder to add something to.
function favPick(t, id) {
  if (t === 'recipe' && typeof CR !== 'undefined' && !CR && typeof loadCrafting === 'function')
    loadCrafting();
  const L = favLookup({ t, id });
  const isBuild = t === 'note' && favHasLoadout(id);
  const main = () => ({ t, id, s: t === 'item' ? favItemSlot(id) : '' });
  let withGear = isBuild;
  const entries = () => [main(), ...(withGear ? favBuildEntries(id) : [])];
  const list = () =>
    FAV.folders
      .map(f => {
        const has = f.items.some(x => x.t === t && x.id === id);
        return `<label class="favrow ${has ? 'on' : ''}"><input type="checkbox" data-ff="${f.id}" ${has ? 'checked' : ''}>${favIcon(f.icon, 30)}<span><b>${esc(f.name)}</b><small>${f.items.length} saved</small></span></label>`;
      })
      .join('');
  const slot = t === 'item' ? favItemSlot(id) : '';
  const body = () => `
    <div class="favwhat">${L.icon(40)}<div><b>${esc(L.name)}</b><div class="dimtx tiny">${esc(FAV_T[t])}${slot ? ' · ' + esc(slot === 'Weapon' ? 'weapon slot' : favSlotName(slot) + ' slot') : ''}${L.meta ? ' · ' + esc(L.meta) : ''}</div></div></div>
    ${isBuild ? `<label class="favopt"><input type="checkbox" id="favgear" ${withGear ? 'checked' : ''}> Also add the build's weapons, armour, jewellery and abilities, each in its own slot</label>` : ''}
    ${slot ? `<p class="dimtx tiny favrule">Each folder holds one ${slot === 'Weapon' ? 'pair of weapons' : favSlotName(slot).toLowerCase()}. If the folder already has one, you'll be asked whether to replace it.</p>` : ''}
    <div class="favlist">${list() || '<p class="dimtx">You have no folders yet. Make your first one below.</p>'}</div>
    <div class="favnew"><div class="sh">New folder</div>${favForm({ name: '', desc: '', icon: favDefaultIcon(t, id) }, 'Create folder and add')}</div>`;
  const m = favPop('Add to favourites', body());
  const wire = () => {
    const g = m.querySelector('#favgear');
    if (g)
      g.onchange = () => {
        withGear = g.checked;
      };
    m.querySelectorAll('[data-ff]').forEach(
      cb =>
        (cb.onchange = () => {
          const f = favFolder(cb.dataset.ff);
          if (!f) return;
          if (cb.checked) {
            favAdd(f, entries(), n => {
              if (n < 0) {
                m.querySelector('.favin').innerHTML = body();
                wire();
                return;
              }
              toast(n ? `Added to ${f.name}` : `Already in ${f.name}`);
              m.querySelector('.favin').innerHTML = body();
              wire();
            });
          } else {
            f.items = f.items.filter(x => !(x.t === t && x.id === id) && !(isBuild && x.from === id));
            favSave();
            toast(isBuild ? `Removed the build and its gear from ${f.name}` : `Removed from ${f.name}`);
            m.querySelector('.favin').innerHTML = body();
            wire();
          }
        })
    );
    favFormEvents(m, v => {
      const f = { id: favId(), name: v.name, desc: v.desc, icon: v.icon, made: Date.now(), items: [] };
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
function favIconChoices(q) {
  q = q.trim().toLowerCase();
  const out = [];
  if (!q) {
    FAV_UI.forEach(k => out.push(['ui:' + k, k]));
  } else {
    if (typeof ITEMDB !== 'undefined' && ITEMDB)
      for (const it of ITEMDB.items) {
        if (it.x >= 0 && it.n.toLowerCase().includes(q)) {
          out.push(['item:' + it.n, it.n]);
          if (out.length >= 36) break;
        }
      }
    if (typeof CR !== 'undefined' && CR) {
      const seen = new Set();
      for (const r of CR.recipes) {
        if (out.length >= 60) break;
        if (r.n.toLowerCase().includes(q) && !seen.has(r.o) && crItem(r.o)[2] >= 0) {
          seen.add(r.o);
          out.push(['rcp:' + r.id, r.n]);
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
    fq = form.querySelector('[data-fq]');
  const draw = () => {
    const ch = favIconChoices(fq.value);
    grid.innerHTML =
      ch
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
      fq.focus();
    }
  };
  let tm;
  fq.oninput = () => {
    clearTimeout(tm);
    tm = setTimeout(draw, 120);
  };
  grid.onclick = e => {
    const b = e.target.closest('[data-fi]');
    if (!b) return;
    form.dataset.icon = b.dataset.fi;
    form.querySelector('.favicobtn').innerHTML = favIcon(b.dataset.fi, 44) + '<span>Icon</span>';
    grid.querySelectorAll('.favgi').forEach(x => x.classList.toggle('on', x === b));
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
            f =>
              `<a class="mi favmi" data-favopen="${f.id}">${favIcon(f.icon, 22)}<span>${esc(f.name)}</span><span class="cnt">${f.items.length}</span></a>`
          )
          .join('')
      : `<div class="mn">Press &#9734; Favourite on an item, recipe, build or page to start a folder.</div>`) +
    `<a class="mi hi" data-view="favs">${ui('loadouts')}All folders</a>`
  );
}
// The pinned-favourites menu in the top bar.
function renderPinMenu() {
  if (typeof favMenu !== 'function') return;
  const m = document.getElementById('favmenu');
  if (m) m.innerHTML = favMenu();
  const c = document.getElementById('favcount');
  if (c) {
    const n = FAV.folders.reduce((a, f) => a + f.items.length, 0);
    c.textContent = n ? n : '';
  }
}
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('[data-view="favs"]')) FAVSEL = ''; // "All folders" in the menu
    const o = e.target.closest('[data-favopen]');
    if (!o) return;
    e.preventDefault();
    e.stopPropagation();
    document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
    FAVSEL = o.dataset.favopen;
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
          f => `<div class="card favcard" data-favopen="${f.id}">
        <div class="favch">${favIcon(f.icon, 48)}<div><div class="ct">${esc(f.name)}</div><div class="dimtx tiny">${f.items.length} saved</div></div></div>
        ${f.desc ? `<div class="cs">${esc(f.desc)}</div>` : ''}
        <div class="favstrip">${f.items
          .slice(0, 8)
          .map(x => favLookup(x).icon(26))
          .join('')}</div></div>`
        )
        .join('') ||
      '<p class="empty">No folders yet. Make one here, or press &#9734; Favourite on an item, recipe, build card or page.</p>'
    }</div>
    <div class="favfoot"><button class="mini" id="favwipe">Delete all my favourites</button><span class="dimtx tiny">Removes every folder from your Discord account. <a href="privacy.html">Privacy Policy</a></span></div></div>`;
  }
  if (
    f.items.some(x => ['recipe', 'item', 'gear'].includes(x.t)) &&
    typeof CR !== 'undefined' &&
    !CR &&
    typeof loadCrafting === 'function'
  )
    loadCrafting().then(() => {
      if (current && current.v === 'favs') openView('favs', false);
    });
  const others = FAV.folders.filter(o => o.id !== f.id);
  const card = x => {
    const L = favLookup(x),
      k = x.t + '|' + x.id;
    const extra =
      x.t === 'gear'
        ? `${
            x.gem || x.p.length
              ? `<div class="iperks">${[x.gem, ...x.p]
                  .filter(Boolean)
                  .map(
                    p =>
                      `<span>${typeof icoFor === 'function' && icoFor(p) ? `<img class="ico" src="${icoFor(p)}" alt="">` : ''}${esc(p)}</span>`
                  )
                  .join('')}</div>`
              : ''
          }${x.ch ? `<div class="dimtx tiny">Charm: ${esc(x.ch)}</div>` : ''}`
        : x.t === 'abil'
          ? `<div class="iperks">${x.a.map(a => `<span>${typeof icoFor === 'function' && icoFor(a, x.w) ? `<img class="ico" src="${icoFor(a, x.w)}" alt="">` : ''}${esc(a)}</span>`).join('')}</div>`
          : '';
    return `<div class="card favitem" data-favgo="${esc(k)}">
      <div class="favch">${L.icon(44)}<div>${x.s && x.t !== 'abil' ? `<span class="favslot">${esc(favSlotName(x.s))}</span>` : ''}<div class="ct">${esc(L.name)}</div><div class="dimtx tiny">${esc(x.t === 'gear' || x.t === 'abil' ? (x.from ? 'From ' + x.from : FAV_T[x.t]) : FAV_T[x.t] + (L.meta ? ' · ' + L.meta : ''))}</div></div></div>
      ${extra}
      ${favGetHTML(x, k)}
      ${x.note ? `<div class="cs favnote">${esc(x.note)}</div>` : ''}
      <div class="favact">
        <button class="mini" data-favnote="${esc(k)}">&#9998; ${x.note ? 'Edit note' : 'Add a note'}</button>
        ${others.length ? `<select class="mini" data-favmove="${esc(k)}" aria-label="Move to another folder"><option value="">Move to&hellip;</option>${others.map(o => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select>` : ''}
        <button class="mini" data-favrm="${esc(k)}">Remove</button></div></div>`;
  };
  const secs = FAV_SECT.map(([h, test, slots]) => {
    const l = f.items.filter(test);
    if (!l.length) return '';
    if (slots) l.sort((a, b) => slots.indexOf(a.s) - slots.indexOf(b.s));
    const empty = slots
      ? slots.filter(s => !l.some(x => x.s === s) && s !== 'Shield' && s !== 'Heartrune')
      : [];
    return `<section class="favsec"><h2>${esc(h)} <span class="seccnt">${l.length}</span></h2><div class="cards">${l.map(card).join('')}
      ${empty.map(s => `<div class="card favempty"><span class="favslot">${esc(favSlotName(s))}</span><span class="dimtx tiny">Empty. Favourite ${/^[AEIOU]/.test(s) ? 'an' : 'a'} ${esc(s.startsWith('Weapon') ? 'weapon' : favSlotName(s).toLowerCase())} to fill it.</span></div>`).join('')}</div></section>`;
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
  const nb = document.getElementById('favnew');
  if (nb) {
    const box = document.getElementById('favnewbox');
    nb.onclick = () => {
      box.hidden = !box.hidden;
      if (!box.hidden) box.querySelector('[data-fn]').focus();
    };
    favFormEvents(box, v => {
      const f = { id: favId(), ...v, made: Date.now(), items: [] };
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
      } catch (e) {
        wipe.disabled = false;
        toast("Couldn't delete them: " + e.message);
      }
    };
  const f = FAVSEL && favFolder(FAVSEL);
  if (!f) return;
  const find = k => f.items.find(x => x.t + '|' + x.id === k);
  const eb = document.getElementById('faveditbox');
  document.getElementById('favedit').onclick = () => {
    eb.hidden = !eb.hidden;
  };
  favFormEvents(eb, v => {
    Object.assign(f, v);
    favSave();
    renderPinMenu();
    openView('favs', false);
    toast('Folder saved');
  });
  const del = document.getElementById('favdel');
  del.onclick = () => {
    if (del.dataset.sure) {
      FAV.folders = FAV.folders.filter(x => x !== f);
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
  main.onclick = e => {
    const al = e.target.closest('[data-favall]');
    if (al) {
      e.preventDefault();
      e.stopPropagation();
      FAVSEL = '';
      openView('favs', false);
      return;
    }
    const rm = e.target.closest('[data-favrm]');
    if (rm) {
      e.stopPropagation();
      const x = find(rm.dataset.favrm);
      f.items = f.items.filter(y => y !== x);
      favSave();
      renderPinMenu();
      openView('favs', false);
      toast('Removed');
      return;
    }
    const cf = e.target.closest('[data-favcraft]');
    if (cf) {
      e.stopPropagation();
      const x = find(cf.dataset.favcraft);
      const S = x && favSource(x);
      if (!S || !S.craft) return;
      if (S.craft.id && CR && CR.byId[S.craft.id]) favOpenRecipe(S.craft.id);
      else craftItemByName(S.craft.name || '');
      return;
    }
    const fd = e.target.closest('[data-favfind]');
    if (fd) {
      e.stopPropagation();
      const x = find(fd.dataset.favfind);
      const S = x && favSource(x);
      if (S && S.it) favItemPop(S.it);
      return;
    }
    const nt = e.target.closest('[data-favnote]');
    if (nt) {
      e.stopPropagation();
      const x = find(nt.dataset.favnote);
      const card = nt.closest('.card');
      if (card.querySelector('.favnoteed')) return;
      card
        .querySelector('.favact')
        .insertAdjacentHTML(
          'beforebegin',
          `<div class="favnoteed"><textarea class="pk" rows="3" maxlength="400" placeholder="Why it's here, e.g. craft with Refreshing + Sacred">${esc(x.note || '')}</textarea><div class="lbtns"><button class="mini go">Save note</button></div></div>`
        );
      const ed = card.querySelector('.favnoteed');
      ed.onclick = ev => ev.stopPropagation();
      ed.querySelector('textarea').focus();
      ed.querySelector('button').onclick = () => {
        x.note = ed.querySelector('textarea').value.trim();
        favSave();
        openView('favs', false);
      };
      return;
    }
    if (e.target.closest('select,textarea,input,.favnoteed')) {
      e.stopPropagation();
      return;
    }
    const go = e.target.closest('[data-favgo]');
    if (go) {
      const x = find(go.dataset.favgo);
      if (x) favLookup(x).open();
    }
  };
  main.querySelectorAll('[data-favmove]').forEach(
    s =>
      (s.onchange = () => {
        const x = find(s.dataset.favmove),
          to = favFolder(s.value);
        if (!x || !to) return;
        const go = () => {
          favPop('Move to ' + to.name, '<p class="dimtx">Checking the folder&hellip;</p>');
          favAdd(to, [{ ...x, s: x.t === 'item' && x.s && x.s.startsWith('Weapon') ? 'Weapon' : x.s }], n => {
            if (n >= 0) {
              f.items = f.items.filter(y => y !== x);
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
   Last edited: 30 Nov 2026 - screenshots on ideas and problem reports (paste, drag or choose files).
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
  const r = await fetch(CFG.worker + '/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (r.status === 401) {
    LS.del('nw_discord');
    if (typeof renderAcct === 'function') renderAcct();
  }
  if (!r.ok) throw new Error(d.error || 'error ' + r.status);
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
  document.querySelectorAll('.drop').forEach(x => x.classList.remove('open'));
  openView('feedback');
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-fbopen]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    openFeedback(b.dataset.fbopen);
  },
  true
);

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
    .map((d, i) => `<figure class="fbthumb"><img src="${d}" alt="Screenshot ${i + 1}"><button type="button" class="mini" data-fbrm="${i}" aria-label="Remove screenshot ${i + 1}">&times;</button></figure>`)
    .join('');
}
// Redraw the thumbnails only (so whatever you've typed stays put).
function fbThumbsDraw() {
  const t = document.getElementById('fbthumbs');
  if (!t) return;
  t.innerHTML = fbThumbsHTML();
  t.querySelectorAll('[data-fbrm]').forEach(
    b =>
      (b.onclick = () => {
        FB.imgs.splice(+b.dataset.fbrm, 1);
        fbThumbsDraw();
      })
  );
}
// Load a picture file so it can be redrawn.
function fbLoadImg(file) {
  return new Promise((ok, bad) => {
    const u = URL.createObjectURL(file),
      im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(u);
      ok(im);
    };
    im.onerror = () => {
      URL.revokeObjectURL(u);
      bad(new Error("that file isn't a picture this browser can read"));
    };
    im.src = u;
  });
}
// Make a screenshot small enough to send: at most 1600px on its longest side, about 600 KB, WebP (JPEG if the browser
// can't make WebP). Redrawing it also drops hidden photo data (camera, location).
async function fbShrink(file) {
  if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) throw new Error('only PNG, JPEG, WebP or GIF pictures');
  if (file.size > 20e6) throw new Error('that picture is over 20 MB');
  const im = await fbLoadImg(file);
  let max = 1600,
    q = 0.85,
    out = '';
  for (let k = 0; k < 7; k++) {
    const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * s));
    c.height = Math.max(1, Math.round(im.naturalHeight * s));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    out = c.toDataURL('image/webp', q);
    if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
    if (out.length * 0.75 <= FB_IMGBYTES) return out;
    q = Math.max(0.5, q - 0.1);
    max = Math.round(max * 0.82);
  }
  return out;
}
// Add pictures from a paste, a drop or the file picker (up to the limit).
async function fbAddFiles(files) {
  const list = [...files].filter(f => f && /^image\//.test(f.type));
  if (!list.length) return;
  for (const f of list) {
    if (FB.imgs.length >= FB_MAXIMG) {
      toast(`Up to ${FB_MAXIMG} screenshots`);
      break;
    }
    try {
      FB.imgs.push(await fbShrink(f));
    } catch (e) {
      toast("Couldn't add " + (f.name || 'that picture') + ': ' + e.message);
    }
  }
  fbThumbsDraw();
}
// Pasting a picture anywhere on the Ideas and problems page adds it (text pastes work as normal).
document.addEventListener('paste', e => {
  if (!(current && current.kind === 'view' && current.v === 'feedback') || !document.getElementById('fbshots')) return;
  const files = [...((e.clipboardData && e.clipboardData.items) || [])]
    .filter(i => i.kind === 'file' && /^image\//.test(i.type))
    .map(i => i.getAsFile());
  if (!files.length) return;
  e.preventDefault();
  fbAddFiles(files);
});
// Wire up the feedback form.
function feedbackEvents() {
  const m = document.getElementById('main');
  m.querySelectorAll('[data-fbk]').forEach(
    b =>
      (b.onclick = () => {
        const t = document.getElementById('fbt').value,
          d = document.getElementById('fbb').value;
        FB.kind = b.dataset.fbk;
        openView('feedback', false);
        document.getElementById('fbt').value = t;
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
    zone.ondragover = e => {
      e.preventDefault();
      zone.classList.add('drag');
    };
    zone.ondragleave = () => zone.classList.remove('drag');
    zone.ondrop = e => {
      e.preventDefault();
      zone.classList.remove('drag');
      fbAddFiles(e.dataTransfer.files);
    };
  }
  fbThumbsDraw();
  const lg = m.querySelector('[data-fblogin]');
  if (lg) lg.addEventListener('click', () => LS.set('nw_after_login', 'feedback'));
  const s = document.getElementById('fbsend');
  if (!s) return;
  s.onclick = async () => {
    const title = document.getElementById('fbt').value.trim(),
      body = document.getElementById('fbb').value.trim(),
      pg = document.getElementById('fbp');
    if (title.length < 3) {
      document.getElementById('fbt').focus();
      return toast('Give it a short title');
    }
    s.disabled = true;
    s.textContent = 'Sending…';
    try {
      await fbApi({ op: 'send', kind: FB.kind, title, body, page: pg && pg.checked ? FB.page : '', imgs: FB.imgs });
      FB.sent = true;
      FB.imgs = [];
      openView('feedback', false);
    } catch (e) {
      s.disabled = false;
      s.textContent = 'Send to the site owner';
      toast("Couldn't send it: " + e.message);
    }
  };
}

/* ---------- Admin page tab ---------- */
async function fbLoad() {
  FBERR = '';
  try {
    FBLIST = (await fbApi({ op: 'list' })).items || [];
  } catch (e) {
    FBERR = e.message;
    FBLIST = [];
  }
  if (current && current.v === 'admin' && ADMTAB === 'feedback') openView('admin', false);
}
// How many feedback messages are still new (for the Admin badge).
const fbNewCount = () => (FBLIST ? FBLIST.filter(x => x.status === 'new').length : 0);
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
    x =>
      (!FBFILT.kind || x.kind === FBFILT.kind) &&
      (FBFILT.status === 'all' || (FBFILT.status === 'open' ? open(x) : x.status === FBFILT.status))
  );
  const chip = (k, v, l) =>
    `<button class="chip ${FBFILT[k] === v ? 'on' : ''}" data-fbf="${k}" data-v="${v}">${l}</button>`;
  return `<p class="dimtx">Ideas and problem reports people sent from the site. Each one was also posted to your Discord feedback channel.</p>
  <div class="filters" data-h="Show"><div class="frow"><span class="fl">Type</span>${chip('kind', '', 'All')}${chip('kind', 'idea', '&#128161; Ideas')}${chip('kind', 'problem', '&#128030; Problems')}</div>
    <div class="frow"><span class="fl">Status</span>${chip('status', 'open', 'Open')}${chip('status', 'new', 'New')}${chip('status', 'planned', 'Planned')}${chip('status', 'done', 'Done')}${chip('status', 'closed', 'Closed')}${chip('status', 'all', 'All')}</div></div>
  <div class="presetbar"><button class="mini" id="fbref">&#8635; Refresh</button><span class="count">${list.length} of ${FBLIST.length}</span></div>
  ${
    list
      .map(
        x => `<div class="locard fbitem ${x.kind}"><div class="fbmain">
      <div class="fbtop"><span class="fbtag ${x.kind}">${x.kind === 'problem' ? '&#128030; Problem' : '&#128161; Idea'}</span><b>${esc(x.title)}</b></div>
      ${x.body ? `<div class="fbbody">${esc(x.body)}</div>` : ''}
      ${x.imgs ? `<div class="fbimgs" data-fbimgs="${esc(x.id)}">${FBIMG[x.id] ? FBIMG[x.id].map((d, i) => `<button type="button" class="fbimgbtn" data-fbbig="${esc(x.id)}:${i}" aria-label="Open screenshot ${i + 1}"><img src="${d}" alt=""></button>`).join('') : `<button class="mini" data-fbshow="${esc(x.id)}" data-n="${x.imgs}">&#128206; Show ${x.imgs} screenshot${x.imgs === 1 ? '' : 's'}</button>`}</div>` : ''}
      <div class="dimtx tiny">From ${esc((x.by && x.by.name) || 'someone')} (@${esc((x.by && x.by.user) || '')}) &middot; ${new Date(x.at).toLocaleString()}${x.page ? ` &middot; <a href="${esc(x.page)}">the page they were on</a>` : ''}</div></div>
    <div class="lobtns"><select class="mini" data-fbst="${esc(x.id)}" aria-label="Status">${Object.entries(
      FB_STATUS
    )
      .map(([k, l]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${l}</option>`)
      .join('')}</select>
      <button class="mini" data-fbdel="${esc(x.id)}">Delete</button></div></div>`
      )
      .join('') || '<p class="empty">Nothing here.</p>'
  }`;
}
const FBIMG = {}; // screenshots loaded in the inbox, by report id
// Owner: a screenshot full size, over the page (click or Escape closes it).
function fbBig(src) {
  const o = document.createElement('div');
  o.className = 'fbbig';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', 'Screenshot');
  o.innerHTML = `<img src="${src}" alt="Screenshot"><button class="mini" aria-label="Close">&times;</button>`;
  const close = () => {
    o.remove();
    removeEventListener('keydown', key);
  };
  const key = e => e.key === 'Escape' && close();
  o.onclick = close;
  addEventListener('keydown', key);
  document.body.appendChild(o);
}
// Owner: buttons in the feedback inbox (mark done, delete, reply).
function fbAdminEvents() {
  const m = document.getElementById('main');
  m.querySelectorAll('[data-fbshow]').forEach(
    b =>
      (b.onclick = async () => {
        const id = b.dataset.fbshow,
          n = +b.dataset.n;
        b.disabled = true;
        b.textContent = 'Loading…';
        try {
          const out = [];
          for (let i = 0; i < n; i++) {
            const d = await fbApi({ op: 'img', id, n: i });
            if (d.data) out.push(d.data);
          }
          FBIMG[id] = out;
          if (!out.length) toast('Those screenshots have expired (they are kept for 90 days)');
        } catch (e) {
          toast("Couldn't load them: " + e.message);
        }
        openView('admin', false);
      })
  );
  m.querySelectorAll('[data-fbbig]').forEach(
    b =>
      (b.onclick = () => {
        const [id, i] = b.dataset.fbbig.split(':');
        fbBig(FBIMG[id][+i]);
      })
  );
  const r = document.getElementById('fbref');
  if (r)
    r.onclick = () => {
      FBLIST = null;
      openView('admin', false);
    };
  m.querySelectorAll('[data-fbf]').forEach(
    b =>
      (b.onclick = () => {
        FBFILT[b.dataset.fbf] = b.dataset.v;
        openView('admin', false);
      })
  );
  m.querySelectorAll('[data-fbst]').forEach(
    s =>
      (s.onchange = async () => {
        const x = FBLIST.find(y => y.id === s.dataset.fbst);
        try {
          await fbApi({ op: 'status', id: x.id, status: s.value });
          x.status = s.value;
          toast('Marked ' + FB_STATUS[s.value].toLowerCase());
          openView('admin', false);
        } catch (e) {
          toast("Couldn't change it: " + e.message);
        }
      })
  );
  m.querySelectorAll('[data-fbdel]').forEach(
    b =>
      (b.onclick = async () => {
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = 'Delete for good?';
          b.classList.add('danger');
          return;
        }
        try {
          await fbApi({ op: 'del', id: b.dataset.fbdel });
          FBLIST = FBLIST.filter(y => y.id !== b.dataset.fbdel);
          toast('Deleted');
          openView('admin', false);
        } catch (e) {
          toast("Couldn't delete it: " + e.message);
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
      .then(d => {
        CLTXT = d.text || '';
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
        .map(b => b.split('\n'))
        .filter(b => b[0].trim())
    : [];
  return `<h1>Changelog</h1>
  <p class="lede">Every update to the website that went live, newest first: edits by the site owner and approved updates from editors. Only admins and editors can see this page.</p>
  ${CLERR ? `<p class="bad">Couldn't load the changelog: ${esc(CLERR)}</p>` : ''}
  ${
    blocks.length
      ? `<div class="cl">${blocks
          .map(b => {
            const m = b[0].match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC\s+(.*)$/);
            const when = m ? new Date(m[1] + 'T' + m[2] + ':00Z') : null;
            return `<div class="clrow"><div class="clwhen">${when ? `${esc(when.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }))}<span>${esc(when.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }))}</span>` : ''}</div>
        <div class="clwhat"><b>${esc(m ? m[3] : b[0])}</b>${b
          .slice(1)
          .map(
            l =>
              `<div class="${/^\s*\+\d+ \/ -\d+ lines/.test(l) ? 'clstat' : 'dimtx'}">${esc(l.trim())}</div>`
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
  const r = await fetch(CFG.worker + '/editor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: dPass(), ...body })
  });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (!r.ok) throw Object.assign(new Error(d.error || 'error ' + r.status), { status: r.status, bad: d.bad });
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
    .then(d => {
      ED = { roles: d.roles || [], areas: d.areas || {}, names: d.names || {}, uid: u.id, loading: false };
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
const edAreaOf = path => ED.roles.find(r => (ED.areas[r] || []).some(a => path.startsWith(a)));
// Can the logged-in user edit this page?
const edCanEdit = name => {
  const p = NAMES[name];
  return !!(p && !META[p].custom && ED.roles.length && !edIsOwner() && edAreaOf(p));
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
function edCheck(body, title, orig) {
  const bad = [],
    warn = [];
  if (!body.trim()) bad.push('The page is empty');
  if (body.length > 60000) bad.push('The page is too long (over 60,000 characters)');
  if (title != null && !/^[A-Za-z0-9 '’&()+,.:!?-]{3,80}$/.test(title))
    bad.push('The title can only use letters, numbers, spaces and simple punctuation (3 to 80 characters)');
  if (/[\u202A-\u202E\u2066-\u2069\u200B-\u200F\u2028\u2029\uFEFF]/.test(body + (title || '')))
    bad.push('It contains hidden or direction-changing characters');
  if (/(javascript|vbscript|livescript)\s*:|data\s*:\s*text\/html/i.test(body))
    bad.push('It contains a script link');
  if (/<[^>]*\son[a-z]+\s*=/i.test(body)) bad.push('It contains HTML event code');
  const tags = [...body.matchAll(/<\s*\/?\s*([a-zA-Z][\w-]*)/g)]
    .map(m => m[1].toLowerCase())
    .filter(x => !ED_OK_TAGS.includes(x));
  if (tags.length)
    bad.push(
      `It contains HTML that isn't allowed (${[...new Set(tags)]
        .slice(0, 5)
        .map(x => '<' + x + '>')
        .join(', ')}). Use Markdown instead.`
    );
  const hosts = [...body.matchAll(/https?:\/\/([^\s/)\]>"']+)/gi)].map(m =>
    m[1].toLowerCase().replace(/^www\./, '')
  );
  const odd = [...new Set(hosts.filter(h => !ED_SITES.some(k => h === k || h.endsWith('.' + k))))];
  if (odd.length)
    warn.push(
      'Links to sites not on the usual list: ' + odd.slice(0, 6).join(', ') + '. The owner will check these.'
    );
  if (orig && body.length < orig.length * 0.4) warn.push('This removes more than half of the page.');
  return { bad, warn };
}

/* ---------- line-by-line differences, for the owner's review ---------- */
function edDiff(a, b) {
  const A = a.split('\n'),
    B = b.split('\n'),
    n = A.length,
    m = B.length;
  if (n * m > 4e6)
    return [
      { t: '-', s: '(too big to compare line by line)' },
      { t: '+', s: '(see Preview)' }
    ];
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) {
      out.push({ t: ' ', s: A[i] });
      i++;
      j++;
    } else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: '-', s: A[i++] });
    else out.push({ t: '+', s: B[j++] });
  }
  while (i < n) out.push({ t: '-', s: A[i++] });
  while (j < m) out.push({ t: '+', s: B[j++] });
  return out;
}
// Show the differences between the old and new text, coloured.
function edDiffHTML(a, b) {
  const d = edDiff(a, b),
    keep = new Set();
  d.forEach((x, k) => {
    if (x.t !== ' ') for (let z = k - 2; z <= k + 2; z++) keep.add(z);
  });
  let html = '',
    skip = 0;
  const flush = () => {
    if (skip) {
      html += `<div class="dl dsk">&hellip; ${skip} unchanged line${skip === 1 ? '' : 's'}</div>`;
      skip = 0;
    }
  };
  d.forEach((x, k) => {
    if (x.t === ' ' && !keep.has(k)) {
      skip++;
      return;
    }
    flush();
    html += `<div class="dl ${x.t === '+' ? 'dadd' : x.t === '-' ? 'ddel' : ''}"><span>${x.t === '+' ? '+' : x.t === '-' ? '&minus;' : ''}</span>${esc(x.s) || '&nbsp;'}</div>`;
  });
  flush();
  const adds = d.filter(x => x.t === '+').length,
    dels = d.filter(x => x.t === '-').length;
  return { html: `<div class="ddiff">${html || '<div class="dl dsk">No changes</div>'}</div>`, adds, dels };
}

/* ---------- instructions to paste into Claude (or another assistant) ---------- */
function edAIPrompt(isNew, path, title, body) {
  const isBuild = path.startsWith('Builds');
  const names = Object.keys(META)
    .filter(p => !META[p].custom && (edAreaOf(p) || /^1 References\//.test(p)))
    .map(p => META[p].name)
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
  ED.roles.forEach(r =>
    (ED.areas[r] || []).forEach(a => {
      out.add(a.replace(/\/$/, ''));
      Object.keys(META).forEach(p => {
        if (p.startsWith(a) && !META[p].custom) {
          const f = p.split('/').slice(0, -1).join('/');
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
  const roleTags = ED.roles.map(r => `<span class="edrole ${esc(r)}">${esc(edRoleName(r))}</span>`).join(' ');
  if (EDV.mode === 'edit' || EDV.mode === 'new') return edEditorHTML(u);
  if (EDV.mine === null) {
    edApi({ op: 'mine' })
      .then(d => {
        EDV.mine = d.items || [];
        if (edHere()) edGo(false);
      })
      .catch(() => {
        EDV.mine = [];
      });
  }
  const q = EDV.q.trim().toLowerCase();
  const pages = Object.keys(META)
    .filter(p => !META[p].custom && edAreaOf(p) && (!q || META[p].name.toLowerCase().includes(q)))
    .sort();
  const groups = {};
  pages.forEach(p => {
    const f = p.split('/').slice(0, -1).join(' / ');
    (groups[f] = groups[f] || []).push(p);
  });
  const st = {
    pending: ['Waiting for the owner', 'wait'],
    approved: ['Approved and live', 'ok'],
    rejected: ['Not approved', 'no']
  };
  return `${embedded ? `<p class="dimtx">This is exactly what your editors see on their Admin page. As the owner you have every role, so you can try it on any area. What you send here waits under Waiting updates like theirs.</p>` : edHead(`Signed in as <b>${esc(u.name)}</b>. Suggest changes to pages in your area: everything you send waits for the site owner, who approves it before anyone else sees it. Your role: ${roleTags}`)}
  <div class="lbtns"><button class="mini go" id="ednew">&#65291; New page</button></div>
  <h2>Your updates</h2>
  ${
    EDV.mine === null
      ? '<p class="dimtx">Loading&hellip;</p>'
      : EDV.mine.length
        ? `<div class="edmine">${EDV.mine
            .map(
              x => `<div class="locard"><div><b>${esc(x.kind === 'new' ? 'New page: ' : '')}${esc(x.name)}</b>
      <div class="dimtx tiny">${new Date(x.at).toLocaleString()}${x.summary ? ' &middot; ' + esc(x.summary) : ''}</div>${x.note ? `<div class="ednote">Owner: ${esc(x.note)}</div>` : ''}</div>
      <div class="lobtns"><span class="edst ${st[x.status][1]}">${st[x.status][0]}</span>${x.status === 'pending' ? `<button class="mini" data-edwd="${esc(x.id)}">Withdraw</button>` : ''}</div></div>`
            )
            .join('')}</div>`
        : '<p class="dimtx">Nothing sent yet.</p>'
  }
  <h2>Pages you can update</h2>
  <input id="edq" class="isearch" placeholder="Find a page" value="${esc(EDV.q)}" autocomplete="off">
  ${
    Object.entries(groups)
      .map(
        ([f, l]) =>
          `<div class="edgrp"><div class="sh">${esc(label(f))}</div>${l.map(p => `<div class="edrow"><span>${esc(label(META[p].name))}</span><button class="mini" data-edgo="${esc(p)}">&#9998; Suggest a change</button></div>`).join('')}</div>`
      )
      .join('') || '<p class="empty">No pages match.</p>'
  }`;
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
        ? `<div class="two"><label class="lof"><span>Folder</span><select id="edf" class="pk">${folders.map(f => `<option ${EDV.folder === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select></label>
      <label class="lof"><span>Page name</span><input id="edt" class="pk" maxlength="80" placeholder="e.g. Void Gauntlet Healer" value="${esc(EDV.title || '')}"></label></div>`
        : ''
    }
    <label class="lof"><span>What did you change? (for the owner)</span><input id="eds" class="pk" maxlength="300" placeholder="e.g. Updated the Season 10 perks on the chest piece"></label>
    <div class="edai"><button class="mini" id="edai">&#128203; Copy instructions for Claude</button><span class="dimtx tiny">Paste them into Claude or another assistant, describe your change where it says, then paste its answer back in the box below. It's checked the same way.</span></div>
    <textarea id="edb" rows="24">${esc(isNew ? EDV.body || tpl : m.body)}</textarea>
    ${typeof MDHELP !== 'undefined' ? MDHELP : ''}
    <div id="edchk" class="edchk"></div>
    <div class="saverow"><button class="mini go" id="edsend">Send for review</button><button class="mini" id="edcancel">Cancel</button><span class="dimtx tiny">Sending as ${esc(u.name)}</span></div>
  </div><div class="edr"><div class="dimtx">Preview</div><article id="edprev"></article></div></div>`;
}
// Wire up the edit form (preview, save, propose, AI prompt).
function editorEvents() {
  const on = (id, f) => {
    const e = document.getElementById(id);
    if (e) e.onclick = f;
  };
  if (EDV.mode === 'home') {
    on('ednew', () => {
      EDV = { ...EDV, mode: 'new', folder: edFolders()[0] || '', title: '', body: '' };
      edGo(false);
    });
    const q = document.getElementById('edq');
    if (q) {
      let tm;
      q.oninput = () => {
        clearTimeout(tm);
        tm = setTimeout(() => {
          EDV.q = q.value;
          edGo(false);
          const n = document.getElementById('edq');
          n.focus();
          n.setSelectionRange(n.value.length, n.value.length);
        }, 200);
      };
    }
    document.querySelectorAll('[data-edgo]').forEach(
      b =>
        (b.onclick = () => {
          EDV.mode = 'edit';
          EDV.path = b.dataset.edgo;
          edGo(false);
        })
    );
    document.querySelectorAll('[data-edwd]').forEach(
      b =>
        (b.onclick = async () => {
          try {
            await edApi({ op: 'withdraw', id: b.dataset.edwd });
            EDV.mine = null;
            toast('Withdrawn');
            edGo(false);
          } catch (e) {
            toast(e.message);
          }
        })
    );
    return;
  }
  const isNew = EDV.mode === 'new',
    m = isNew ? null : META[EDV.path],
    orig = m ? (m.orig != null ? m.orig : m.body) : '';
  const tb = document.getElementById('edb'),
    pv = document.getElementById('edprev'),
    ck = document.getElementById('edchk'),
    send = document.getElementById('edsend');
  const run = () => {
    pv.innerHTML = md(tb.value.replace(/^---\n[\s\S]*?\n---\n?/, ''));
    const r = edCheck(tb.value, isNew ? document.getElementById('edt').value.trim() : null, orig);
    if (!isNew && tb.value === m.body) r.bad.unshift('Nothing has changed yet');
    if (isNew) {
      const t = document.getElementById('edt').value.trim();
      if (t && NAMES[t]) r.bad.push("There's already a page called " + t);
    }
    ck.innerHTML =
      r.bad.map(x => `<div class="edbad">&#10006; ${esc(x)}</div>`).join('') +
        r.warn.map(x => `<div class="edwarn">&#9888; ${esc(x)}</div>`).join('') ||
      '<div class="edgood">&#10004; Passes the safety check</div>';
    send.disabled = !!r.bad.length;
  };
  let tm;
  tb.oninput = () => {
    clearTimeout(tm);
    tm = setTimeout(run, 200);
  };
  if (isNew) {
    document.getElementById('edt').oninput = tb.oninput;
    document.getElementById('edf').onchange = () => {
      EDV.folder = document.getElementById('edf').value;
    };
  }
  run();
  const back = () => {
    EDV.mode = 'home';
    EDV.mine = null;
    edGo(false);
  };
  on('edback', e => {
    if (e) e.preventDefault();
    back();
  });
  on('edcancel', back);
  on('edai', async () => {
    const txt = edAIPrompt(
      isNew,
      isNew ? document.getElementById('edf').value : EDV.path,
      isNew ? document.getElementById('edt').value.trim() : '',
      tb.value.replace(/^\s+|\s+$/g, '')
    );
    try {
      await navigator.clipboard.writeText(txt);
      toast('Copied. Paste it into Claude, then fill in “My changes”');
    } catch (e) {
      favPop(
        'Instructions for Claude',
        `<p class="dimtx">Copy everything in the box.</p><textarea class="pk" rows="16" style="width:100%">${esc(txt)}</textarea>`
      );
    }
  });
  // whatever comes back, take just the page out of a pasted code block
  tb.addEventListener('paste', () =>
    setTimeout(() => {
      const m = tb.value.match(/^\s*```(?:markdown|md)?\n([\s\S]*?)\n```\s*$/);
      if (m) {
        tb.value = m[1];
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
            body: tb.value,
            summary: document.getElementById('eds').value
          })
        : await edApi({
            op: 'submit',
            kind: 'edit',
            path: EDV.path,
            body: tb.value,
            base: h32(orig),
            summary: document.getElementById('eds').value
          });
      toast('Sent. The owner will review it' + (d.warn && d.warn.length ? ' (with a note about links)' : ''));
      back();
    } catch (e) {
      send.disabled = false;
      send.textContent = 'Send for review';
      ck.innerHTML = `<div class="edbad">&#10006; ${esc(e.message)}</div>`;
    }
  };
}
/* "Suggest a change" on a page in your area */
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-edsug]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const p = NAMES[b.dataset.edsug];
    if (!p) return;
    EDV.mode = 'edit';
    EDV.path = p;
    edGo(true);
  },
  true
);

/* ---------- Admin: waiting updates and editors ---------- */
async function edLoadProps() {
  EDPERR = '';
  try {
    EDP = (await ownerApi('props_list')).items || [];
  } catch (e) {
    EDPERR = e.message;
    EDP = [];
  }
  if (current && current.v === 'admin') openView('admin', false);
}
// How many proposals are waiting for review.
const edWaiting = () => (EDP ? EDP.filter(x => x.status === 'pending').length : 0);
// Owner: the list of proposals to review.
function edAdminHTML() {
  if (EDP === null) {
    edLoadProps();
    return '<p class="dimtx">Loading updates&hellip;</p>';
  }
  if (EDPERR)
    return `<p class="bad">Couldn't load them: ${esc(EDPERR)}</p><button class="mini" id="edpref">&#8635; Try again</button>`;
  const list = EDP.filter(x => EDPF === 'all' || x.status === EDPF);
  const chip = (v, l) => `<button class="chip ${EDPF === v ? 'on' : ''}" data-edpf="${v}">${l}</button>`;
  return `<p class="dimtx">Updates your editors sent. Each one passed the safety check when it was sent, and is checked again when you approve it. Approved updates go live after the site rebuilds (a minute or two).</p>
  <div class="presetbar">${chip('pending', 'Waiting')}${chip('approved', 'Approved')}${chip('rejected', 'Not approved')}${chip('all', 'All')}<button class="mini" id="edpref">&#8635; Refresh</button></div>
  ${
    list
      .map(x => {
        const D = x.kind === 'edit' && x.orig ? edDiffHTML(x.orig, x.body) : null;
        return `<div class="slot lcard edprop">
      <div class="edph"><span class="edrole ${esc(x.role)}">${esc(edRoleName(x.role))}</span><b>${x.kind === 'new' ? 'New page: ' : ''}${esc(x.name)}</b>
        <span class="dimtx tiny">${esc(x.path)}</span></div>
      <div class="dimtx tiny">From <b>${esc(x.by.name)}</b> (@${esc(x.by.user || '')}) &middot; ${new Date(x.at).toLocaleString()}${D ? ` &middot; <span class="dadd">+${D.adds}</span> <span class="ddel">&minus;${D.dels}</span> lines` : ''}</div>
      ${x.summary ? `<p class="edsum">${esc(x.summary)}</p>` : ''}
      ${x.warn && x.warn.length ? x.warn.map(w => `<div class="edwarn">&#9888; ${esc(w)}</div>`).join('') : '<div class="edgood">&#10004; Passed the safety check with nothing to flag</div>'}
      ${x.status === 'pending' ? (D ? D.html : `<details class="edsrc"><summary>Show the Markdown</summary><pre>${esc(x.body)}</pre></details>`) : ''}
      ${x.note ? `<div class="ednote">Your note: ${esc(x.note)}</div>` : ''}
      <div class="lbtns">${
        x.status === 'pending'
          ? `<button class="mini go" data-edok="${esc(x.id)}">Approve and publish</button><button class="mini" data-edpv="${esc(x.id)}">Preview</button>
        <input class="pk edrej" data-edrn="${esc(x.id)}" maxlength="300" placeholder="Reason if you say no (they'll see it)"><button class="mini" data-edno="${esc(x.id)}">Not approved</button>`
          : `<span class="edst ${x.status === 'approved' ? 'ok' : 'no'}">${x.status === 'approved' ? 'Approved' : 'Not approved'}</span><button class="mini" data-eddel="${esc(x.id)}">Remove from list</button>`
      }</div></div>`;
      })
      .join('') || '<p class="empty">Nothing here.</p>'
  }`;
}
// Folders and sub-folders of the site, for picking editor areas.
function edFolderTree() {
  // top-level folders and the folders inside them, from the site's own pages
  const set = new Set();
  Object.keys(META).forEach(p => {
    if (META[p].custom) return;
    const parts = p.split('/');
    if (parts.length < 2 || /^My Pages$/i.test(parts[0])) return;
    set.add(parts[0] + '/');
    if (parts.length > 2) set.add(parts[0] + '/' + parts[1] + '/');
  });
  const tops = [...set].filter(x => x.split('/').length === 2).sort();
  return tops.map(tp => ({ path: tp, subs: [...set].filter(x => x !== tp && x.startsWith(tp)).sort() }));
}
// Owner: manage editor roles and who has them.
function edRolesHTML() {
  if (EDROLES === null) {
    ownerApi('roles_get')
      .then(d => {
        EDROLES = d.roles || {};
        EDDEFS = d.defs || {};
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
  const covered = (areas, p) => areas.some(a => a !== p && p.startsWith(a));
  const roleCard = id => {
    const r = EDDEFS[id];
    return `<div class="slot lcard edrolecard"><div class="edrchead"><input class="pk" data-rdn="${esc(id)}" maxlength="40" value="${esc(r.name)}" aria-label="Role name">
        <span class="dimtx tiny">${r.areas.length} area${r.areas.length === 1 ? '' : 's'}</span><button class="mini" data-rddel="${esc(id)}">Delete role</button></div>
      <div class="sh">Can suggest updates to</div>
      <div class="edtree">${tree
        .map(
          n => `<div class="edtn"><label class="amon"><input type="checkbox" data-rda="${esc(id)}" data-p="${esc(n.path)}" ${r.areas.includes(n.path) ? 'checked' : ''}> <b>${esc(label(n.path.slice(0, -1)))}</b></label>
        ${
          n.subs.length
            ? `<div class="edtsubs">${n.subs
                .map(s => {
                  const inc = covered(r.areas, s);
                  return `<label class="amon ${inc ? 'inc' : ''}"><input type="checkbox" data-rda="${esc(id)}" data-p="${esc(s)}" ${r.areas.includes(s) || inc ? 'checked' : ''} ${inc ? 'disabled' : ''}> ${esc(label(s.split('/')[1]))}</label>`;
                })
                .join('')}</div>`
            : ''
        }</div>`
        )
        .join('')}</div></div>`;
  };
  return `<h2>People</h2>
  <p class="dimtx">People you trust to suggest updates. Everything they send waits for you under Waiting updates.</p>
  <div class="tw"><table><thead><tr><th>Person</th><th>Discord ID</th>${roleIds.map(r => `<th>${esc(edRoleName(r))}</th>`).join('')}<th></th></tr></thead><tbody>
  ${rows.map(([id, x]) => `<tr><td>${esc(x.name)}</td><td><code>${esc(id)}</code></td>${roleIds.map(r => `<td><input type="checkbox" data-edr="${esc(id)}" data-role="${esc(r)}" ${x.roles.includes(r) ? 'checked' : ''} aria-label="${esc(edRoleName(r))} for ${esc(x.name)}"></td>`).join('')}<td><button class="mini" data-edrm="${esc(id)}">Remove</button></td></tr>`).join('') || `<tr><td colspan="${roleIds.length + 3}" class="dimtx">No editors yet.</td></tr>`}
  </tbody></table></div>
  <div class="slot lcard edadd"><div class="sh">Add an editor</div>
    <div class="two"><label class="lof"><span>Name (for you)</span><input id="edan" class="pk" maxlength="40" placeholder="e.g. Sam"></label>
    <label class="lof"><span>Discord ID</span><input id="edai" class="pk" inputmode="numeric" placeholder="17 to 20 digits"></label></div>
    <div class="frow">${roleIds.map(r => `<label class="amon"><input type="checkbox" data-edar="${esc(r)}"> ${esc(edRoleName(r))}</label>`).join('')}</div>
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
  const r = document.getElementById('edpref');
  if (r)
    r.onclick = () => {
      EDP = null;
      openView('admin', false);
    };
  main.querySelectorAll('[data-edpf]').forEach(
    b =>
      (b.onclick = () => {
        EDPF = b.dataset.edpf;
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
    } catch (e) {
      btn.disabled = false;
      toast(e.message);
    }
  };
  main
    .querySelectorAll('[data-edok]')
    .forEach(
      b =>
        (b.onclick = () =>
          busy(
            b,
            () => ownerApi('prop_approve', { id: b.dataset.edok }),
            'Approved. It goes live after the site rebuilds'
          ))
    );
  main.querySelectorAll('[data-edno]').forEach(
    b =>
      (b.onclick = () => {
        const n = main.querySelector(`[data-edrn="${b.dataset.edno}"]`);
        busy(
          b,
          () => ownerApi('prop_reject', { id: b.dataset.edno, note: n ? n.value : '' }),
          'Marked as not approved'
        );
      })
  );
  main
    .querySelectorAll('[data-eddel]')
    .forEach(
      b => (b.onclick = () => busy(b, () => ownerApi('prop_delete', { id: b.dataset.eddel }), 'Removed'))
    );
  main.querySelectorAll('[data-edpv]').forEach(
    b =>
      (b.onclick = () => {
        const x = EDP.find(y => y.id === b.dataset.edpv);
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
    c =>
      (c.onchange = () => {
        const r = EDDEFS[c.dataset.rda],
          p = c.dataset.p;
        r.areas = c.checked ? [...r.areas.filter(a => !a.startsWith(p)), p] : r.areas.filter(a => a !== p);
        dirty();
      })
  );
  main.querySelectorAll('[data-rdn]').forEach(
    i =>
      (i.onchange = () => {
        EDDEFS[i.dataset.rdn].name = i.value.trim() || i.dataset.rdn;
        EDDEFS_DIRTY = true;
        const s = document.getElementById('edrsave');
        if (s) {
          s.disabled = false;
          s.parentElement.classList.add('on');
          s.previousElementSibling.textContent = 'You have unsaved role changes.';
        }
      })
  );
  main.querySelectorAll('[data-rddel]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.rddel;
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = 'Delete “' + EDDEFS[id].name + '”? Click again';
          b.classList.add('danger');
          return;
        }
        if (Object.keys(EDDEFS).length < 2) return toast('Keep at least one role');
        delete EDDEFS[id];
        dirty();
      })
  );
  const nr = document.getElementById('ednradd');
  if (nr)
    nr.onclick = () => {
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
  const rs = document.getElementById('edrsave');
  if (rs)
    rs.onclick = async () => {
      rs.disabled = true;
      try {
        const d = await ownerApi('roledefs_set', { defs: EDDEFS });
        EDDEFS = d.defs;
        EDROLES = d.roles || EDROLES;
        EDDEFS_DIRTY = false;
        LS.del('nw_ed_' + (dUser() || {}).id);
        ED.uid = null;
        toast('Roles saved');
        openView('admin', false);
      } catch (e) {
        rs.disabled = false;
        toast('Not saved: ' + e.message);
      }
    };
  // editors
  const setRoles = async (id, name, roles) => {
    const d = await ownerApi('roles_set', { id, name, roles });
    EDROLES = d.roles || {};
    openView('admin', false);
  };
  main.querySelectorAll('[data-edr]').forEach(
    c =>
      (c.onchange = async () => {
        const id = c.dataset.edr,
          x = EDROLES[id];
        const roles = [...main.querySelectorAll(`[data-edr="${id}"]`)]
          .filter(y => y.checked)
          .map(y => y.dataset.role);
        try {
          await setRoles(id, x.name, roles);
          toast(roles.length ? 'Roles updated' : 'Removed ' + x.name);
        } catch (e) {
          toast(e.message);
        }
      })
  );
  main.querySelectorAll('[data-edrm]').forEach(
    b =>
      (b.onclick = async () => {
        const id = b.dataset.edrm;
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = 'Remove for good?';
          b.classList.add('danger');
          return;
        }
        try {
          await setRoles(id, EDROLES[id].name, []);
          toast('Removed');
        } catch (e) {
          toast(e.message);
        }
      })
  );
  const add = document.getElementById('edaadd');
  if (add)
    add.onclick = async () => {
      const id = document.getElementById('edai').value.trim(),
        name = document.getElementById('edan').value.trim();
      const roles = [...main.querySelectorAll('[data-edar]')].filter(c => c.checked).map(c => c.dataset.edar);
      if (!/^\d{15,22}$/.test(id)) return toast('A Discord ID is 17 to 20 digits');
      if (!roles.length) return toast('Tick at least one role');
      try {
        await setRoles(id, name, roles);
        toast('Added ' + (name || id));
      } catch (e) {
        toast(e.message);
      }
    };
}

/* ================= Tradeskill levelling: cheapest and fastest ways to level every crafting, refining and gathering skill ================= */

/* =====================================================================================================
   tradeskill.js - the trade skill levelling planner: XP curves, the cheapest recipes per level band
   (tsPlan) and gathering plans. Data: tradeskills.json (TSD) plus crafting.json (CR).
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
    } catch (e) {
      TSERR = String(e.message || e);
    }
    if (current?.kind === 'view' && current.v === 'tslevel') openView('tslevel', false);
  })();
  return TSLOAD;
}
// Picture for a trade skill item.
function tsPic(i, size = 32, title = '') {
  if (!TSD || i == null) return `<span class="iic none" style="width:${size}px;height:${size}px"></span>`;
  const T = TSD.tile,
    C = TSD.cols,
    sc = size / T;
  return `<span class="iic" style="width:${size}px;height:${size}px;background-image:url(${TSD.sheet});background-size:${C * T * sc}px auto;background-position:-${(i % C) * T * sc}px -${Math.floor(i / C) * T * sc}px" title="${esc(title)}"></span>`;
}
// Whole number with thousands separators.
const tsFmt = n => Math.round(n).toLocaleString();
// XP needed to go from one level to another.
function tsXp(sk, from, to) {
  const c = TSD.skills[sk].curve;
  let s = 0;
  for (let l = from + 1; l <= to; l++) s += c[l] || 0;
  return s;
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
    const k = q / (r.q || 1);
    r.i.forEach(([iid, qq]) => tsRawOf(iid, qq * k, depth + 1, path.concat(id), acc));
    return;
  }
  acc[id] = (acc[id] || 0) + q;
}
// Raw materials for a whole recipe (cached).
function tsRaw(r) {
  if (TSRAW[r.id]) return TSRAW[r.id];
  const acc = {};
  r.i.forEach(([iid, q]) => tsRawOf(iid, q, 0, [r.o], acc));
  Object.keys(acc).forEach(k => (acc[k] = Math.round(acc[k] * 100) / 100));
  const n = Object.entries(acc)
    .filter(([id]) => !id.startsWith('$'))
    .reduce((a, [, q]) => a + q, 0);
  return (TSRAW[r.id] = { acc, n: Math.max(1, n) });
}
/* research projects turn salvage scraps (and spare schematics) into tradeskill XP */
const tsIsResearch = r =>
  /Research/i.test(r.n) || r.i.some(([id]) => /Scrap|Pattern|Schematic/i.test(id + ' ' + crName(id)));
// Every recipe that gives XP in a trade skill.
function tsRecipes(sk) {
  return CR.recipes.filter(
    r =>
      r.ts === sk &&
      r.xp > 1 &&
      r.known &&
      !r.ev &&
      r.lv != null &&
      (TQ.research || !tsIsResearch(r)) &&
      !r.i.some(([id]) => /coin|token/i.test(crName(id)))
  );
}
/* best option at each level, grouped into stretches where the best choice doesn't change */
function tsPlan(opts, from, to, score) {
  const out = [];
  let cur = null;
  for (let l = from; l < to; l++) {
    const ok = opts.filter(o => (o.lv || 0) <= l);
    if (!ok.length) {
      if (cur && cur.o === null) {
        cur.to = l + 1;
      } else {
        cur = { o: null, from: l, to: l + 1 };
        out.push(cur);
      }
      continue;
    }
    let best = ok[0],
      bs = score(best);
    for (const o of ok) {
      const s = score(o);
      if (s > bs) {
        best = o;
        bs = s;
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
  const sk = TSD.skills[TQ.sk] ? TQ.sk : 'Weaponsmithing',
    S = TSD.skills[sk],
    cap = TSD.cap;
  if (S.kind !== 'gather' && !CR) {
    loadCrafting();
  }
  const from = Math.max(0, Math.min(cap - 1, +TQ.from || 0)),
    to = Math.max(from + 1, Math.min(cap, +TQ.to || cap));
  const need = tsXp(sk, from, to),
    total = tsXp(sk, 0, cap);
  const pick = TS_GROUPS.map(
    ([g, k]) =>
      `<div class="tsgrp"><span class="fl">${g}</span><div class="tspick">${Object.entries(TSD.skills)
        .filter(([, v]) => v.kind === k)
        .map(
          ([n, v]) =>
            `<button type="button" class="tsbtn" data-tssk="${esc(n)}" aria-pressed="${n === sk}">${tsPic(v.icon, 30, n)}<span>${esc(n)}</span></button>`
        )
        .join('')}</div></div>`
  ).join('');
  let body = '';
  if (S.kind === 'gather') body = tsGatherHTML(sk, from, to);
  else
    body = CR
      ? tsCraftHTML(sk, from, to)
      : CRERR
        ? `<p class="bad">Couldn't load the recipes: ${esc(CRERR)}</p>`
        : '<p class="dimtx">Loading recipes&hellip;</p>';
  return `<h1>Tradeskill levelling</h1>
  <p class="lede">Pick a tradeskill and the levels you're going between. The planner finds the cheapest or fastest thing to do at every level and how many you'll need. <span class="credit">XP values from the game data via <a href="https://nw-buddy.de" target="_blank" rel="noopener">NW Buddy</a>.</span></p>
  <div class="filters tsfilters">${pick}</div>
  <div class="tshead slot">
    <div class="tsname">${tsPic(S.icon, 56, sk)}<div><h2>${esc(sk)}</h2><div class="tstool">${tsPic(S.toolIcon, 26, S.tool)} ${S.kind === 'gather' ? 'Tool' : 'Station'}: <b>${esc(S.tool)}</b></div></div></div>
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
function tsCraftHTML(sk, from, to) {
  const all = tsRecipes(sk).map(r => {
    const raw = tsRaw(r);
    return { r, lv: r.lv || 0, xp: r.xp, raw: raw.n, per: r.xp / raw.n };
  });
  if (!all.length) return '<p class="dimtx">No recipes found for this tradeskill.</p>';
  const score = TQ.mode === 'fast' ? o => o.xp + o.per * 1e-6 : o => o.per + o.xp * 1e-9;
  const plan = tsPlan(all, from, to, score);
  let crafts = 0,
    mats = {};
  const rows = plan
    .map(p => {
      const xp = tsXp(sk, p.from, p.to);
      if (!p.o)
        return `<tr><td>${p.from}&ndash;${p.to}</td><td colspan="5" class="dimtx">Nothing to craft yet at this level</td></tr>`;
      const n = Math.ceil(xp / p.o.xp);
      crafts += n;
      const raw = tsRaw(p.o.r);
      Object.entries(raw.acc).forEach(([id, q]) => (mats[id] = (mats[id] || 0) + q * n));
      const top = Object.entries(raw.acc)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, q]) => `${+q.toFixed(1)}&times; ${esc(crName(id))}`)
        .join(', ');
      return `<tr><td class="tsband">${p.from}&ndash;${p.to}</td><td><a href="#" class="tsrec" data-crgo="${esc(p.o.r.id)}">${crIcon(p.o.r.o, 26)}${esc(p.o.r.n)}</a><div class="dimtx tiny">Needs level ${p.o.lv}${p.o.r.st ? ' &middot; ' + esc(p.o.r.st) : ''}</div></td>
      <td>${tsFmt(p.o.xp)}</td><td><b>${tsFmt(n)}</b></td><td>${tsFmt(p.o.raw)}</td><td class="small">${top}</td></tr>`;
    })
    .join('');
  const shop = Object.entries(mats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  const elig = all.filter(o => o.lv <= to).sort((a, b) => (TQ.mode === 'fast' ? b.xp - a.xp : b.per - a.per));
  return `<div class="tsmode"><span class="fl">Plan for</span>
      <button class="chip ${TQ.mode === 'cheap' ? 'on' : ''}" data-tsm="cheap">&#128176; Cheapest: fewest materials per XP</button>
      <button class="chip ${TQ.mode === 'fast' ? 'on' : ''}" data-tsm="fast">&#9889; Fastest: most XP per craft</button>
      <label class="tsres"><input type="checkbox" data-tsres ${TQ.research ? 'checked' : ''}> Use research projects (they turn salvage scraps into XP)</label></div>
    ${TQ.research && all.some(o => tsIsResearch(o.r)) ? '<div class="callout tip"><span class="ci">&#128161;</span><div><p>Research projects are usually the cheapest way up: salvage gear of that type for its <b>scraps</b> and turn them in at the station. Untick the box above to plan with normal crafts instead.</p></div></div>' : ''}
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
        o =>
          `<tr><td><a href="#" class="tsrec" data-crgo="${esc(o.r.id)}">${crIcon(o.r.o, 22)}${esc(o.r.n)}</a></td><td>${o.lv}</td><td>${tsFmt(o.xp)}</td><td>${tsFmt(o.raw)}</td><td>${o.per.toFixed(1)}</td></tr>`
      )
      .join('')}
    </tbody></table></div>${elig.length > 40 && !TQ.all ? `<button class="mini" data-tsall="1">Show all ${elig.length}</button>` : ''}`;
}
// The gathering plan for a level range.
function tsGatherHTML(sk, from, to) {
  if (sk === 'Fishing') {
    const xp = tsXp(sk, from, to),
      f = TSD.fish;
    const best = f.reduce((a, b) => (b.xp > a.xp ? b : a), f[0]),
      low = f.reduce((a, b) => (b.xp < a.xp ? b : a), f[0]);
    return `<h2>Your plan</h2>
    <div class="tssum slot"><div>Catching small tier 1 fish (${low.xp} XP): about <b>${tsFmt(xp / low.xp)}</b> catches</div><div>Catching large tier ${best.tier} fish (${best.xp} XP): about <b>${tsFmt(xp / best.xp)}</b> catches</div></div>
    <p class="dimtx small">Hooking a fish also gives a little XP of its own. Fishing hotspots (the bubbling water) roll bigger, higher-tier fish, which is the quickest way up.</p>
    <h2>XP per catch</h2><div class="tw"><table><thead><tr><th>Fish size</th><th>Tier</th><th>XP per catch</th></tr></thead><tbody>
    ${f.map(x => `<tr><td>${x.size}</td><td>${x.tier}</td><td>${x.xp}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const all = TSD.nodes.filter(n => n.ts === sk).map(n => Object.assign({}, n));
  const score =
    TQ.mode === 'fast'
      ? o => o.xp + Math.min(o.spots, 5e4) * 1e-6
      : o => Math.log10(1 + o.spots) * 1000 + o.xp * 1e-3;
  const plan = tsPlan(
    all.filter(n => TQ.mode === 'fast' || n.spots > 0),
    from,
    to,
    score
  );
  let total = 0;
  const rows = plan
    .map(p => {
      const xp = tsXp(sk, p.from, p.to);
      if (!p.o)
        return `<tr><td>${p.from}&ndash;${p.to}</td><td colspan="4" class="dimtx">Nothing to gather yet at this level</td></tr>`;
      const n = Math.ceil(xp / p.o.xp);
      total += n;
      return `<tr><td class="tsband">${p.from}&ndash;${p.to}</td><td><span class="tsnode">${tsPic(p.o.icon ?? TSD.skills[sk].toolIcon, 26, p.o.n)}${esc(p.o.n)}</span><div class="dimtx tiny">Needs level ${p.o.lv}</div></td><td>${tsFmt(p.o.xp)}</td><td><b>${tsFmt(n)}</b></td><td>${p.o.spots ? tsFmt(p.o.spots) : '&ndash;'}</td></tr>`;
    })
    .join('');
  const elig = all.filter(n => n.lv <= to).sort((a, b) => b.xp - a.xp || b.spots - a.spots);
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
        o =>
          `<tr><td><span class="tsnode">${tsPic(o.icon ?? TSD.skills[sk].toolIcon, 22, o.n)}${esc(o.n)}</span></td><td>${o.lv}</td><td>${tsFmt(o.xp)}</td><td>${o.spots ? tsFmt(o.spots) : '&ndash;'}</td><td>${o.respawn ? o.respawn + ' min' : '&ndash;'}</td></tr>`
      )
      .join('')}
    </tbody></table></div>${elig.length > 40 && !TQ.all ? `<button class="mini" data-tsall="1">Show all ${elig.length}</button>` : ''}`;
}
// Wire up the trade skill planner.
function tsEvents() {
  const re = () => openView('tslevel', false);
  document.querySelectorAll('[data-tssk]').forEach(
    b =>
      (b.onclick = () => {
        TQ.sk = b.dataset.tssk;
        TQ.all = false;
        LS.set('nw_ts_sk', TQ.sk);
        re();
      })
  );
  document.querySelectorAll('[data-tsm]').forEach(
    b =>
      (b.onclick = () => {
        TQ.mode = b.dataset.tsm;
        LS.set('nw_ts_mode', TQ.mode);
        re();
      })
  );
  document.querySelectorAll('[data-tsl]').forEach(
    i =>
      (i.onchange = () => {
        const v = Math.max(0, Math.min(250, parseInt(i.value) || 0));
        TQ[i.dataset.tsl] = v;
        if (TQ.to <= TQ.from) TQ.to = Math.min(250, TQ.from + 1);
        LS.set('nw_ts_from', TQ.from);
        LS.set('nw_ts_to', TQ.to);
        re();
      })
  );
  document.querySelectorAll('[data-tsq]').forEach(
    b =>
      (b.onclick = () => {
        const [a, c] = b.dataset.tsq.split('-').map(Number);
        TQ.from = a;
        TQ.to = c;
        LS.set('nw_ts_from', a);
        LS.set('nw_ts_to', c);
        re();
      })
  );
  document.querySelectorAll('[data-tsres]').forEach(
    c =>
      (c.onchange = () => {
        TQ.research = c.checked;
        LS.set('nw_ts_res', TQ.research);
        re();
      })
  );
  document.querySelectorAll('[data-tsall]').forEach(
    b =>
      (b.onclick = () => {
        TQ.all = true;
        re();
      })
  );
  document.querySelectorAll('[data-crgo]').forEach(
    a =>
      (a.onclick = e => {
        e.preventDefault();
        CQ.sel = a.dataset.crgo;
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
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
  } catch (e) {
    SECERR = e.message;
  }
  SECLOAD = false;
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'security') openView('admin', false);
}
// Readable date and time.
const secWhen = t => {
  const d = new Date(t);
  return (
    d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) +
    ' ' +
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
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
    bad = H.filter(h => h.state === 'missing').length,
    warn = H.filter(h => h.state === 'warn').length;
  const ed = Object.entries(SECD.editors || {}),
    bl = Object.entries(SECD.blocked || {});
  const q = SECQ.log.trim().toLowerCase();
  const log = (SECD.audit || []).filter(
    a =>
      !q ||
      (a.name + ' ' + a.id + ' ' + a.what + ' ' + secWhat(a.what) + ' ' + a.detail).toLowerCase().includes(q)
  );
  const logins = (SECD.audit || []).filter(a => a.what === 'login');
  const people = {};
  logins.forEach(a => {
    if (!people[a.id]) people[a.id] = { name: a.name, last: a.at, n: 0 };
    people[a.id].n++;
  });
  return `<div class="secgrid">
  <section class="slot secbox"><h3>&#129658; Settings check <span class="secsum ${bad ? 'bad' : warn ? 'warn' : 'ok'}">${bad ? bad + ' missing' : warn ? warn + ' to check' : 'All good'}</span></h3>
    <p class="dimtx small">What the helper (Version ${SECD.version}) can see in its Cloudflare settings. It shows set or missing only, never the secret values themselves.</p>
    <div class="tw"><table><tbody>${H.map(h => {
      const [ic, cl, tx] = SECBADGE[h.state] || SECBADGE.optional;
      return `<tr><td><span class="secst ${cl}" title="${tx}">${ic}</span></td><td><b>${esc(h.label)}</b><div class="dimtx tiny">${esc(h.note || '')}</div></td></tr>`;
    }).join('')}</tbody></table></div>
    <button class="mini" data-sec="refresh">&#8635; Check again</button></section>

  <section class="slot secbox"><h3>&#128101; Who has access</h3>
    <div class="tw"><table><thead><tr><th>Account</th><th>Access</th><th></th></tr></thead><tbody>
      ${(SECD.owners || []).map(id => `<tr><td>${esc((people[id] || {}).name || 'Site owner')}<div class="dimtx tiny">${esc(id)}</div></td><td><span class="role-o">Owner</span></td><td class="dimtx tiny">Set in Cloudflare (OWNER_DISCORD_ID)</td></tr>`).join('')}
      ${ed.map(([id, v]) => `<tr><td>${esc(v.name || id)}<div class="dimtx tiny">${esc(id)}</div></td><td>Editor: ${esc((v.roles || []).join(', '))}</td><td><button class="mini danger" data-sec="revoke" data-id="${esc(id)}" data-name="${esc(v.name || id)}">Remove access</button></td></tr>`).join('')}
      ${ed.length ? '' : '<tr><td colspan="3" class="dimtx">No editors yet. Add them on the Editors tab.</td></tr>'}
    </tbody></table></div></section>

  <section class="slot secbox"><h3>&#128683; Blocked accounts</h3>
    <p class="dimtx small">A blocked Discord account can still read the site, but can't send ideas or problems, suggest changes, submit loadouts or save favourites.</p>
    <div class="secform"><input id="secbid" placeholder="Discord ID (17–20 digits)" inputmode="numeric"><input id="secbname" placeholder="Name (for your reference)"><input id="secbwhy" placeholder="Reason (optional)"><button class="mini go" data-sec="block">Block</button></div>
    <div class="tw"><table><tbody>${bl.length ? bl.map(([id, v]) => `<tr><td><b>${esc(v.name || id)}</b><div class="dimtx tiny">${esc(id)} &middot; blocked ${secWhen(v.at)}${v.why ? ' &middot; ' + esc(v.why) : ''}</div></td><td><button class="mini" data-sec="unblock" data-id="${esc(id)}">Unblock</button></td></tr>`).join('') : '<tr><td class="dimtx">Nobody is blocked.</td></tr>'}</tbody></table></div></section>

  <section class="slot secbox"><h3>&#128682; Sign everyone out</h3>
    <p class="small">Use this if you think someone's login was misused or a secret leaked. Every account, yours too, is logged out at once and has to log in with Discord again. Nothing else is lost: favourites, roles and suggestions stay.</p>
    ${SECD.epoch ? `<p class="dimtx tiny">Last used ${secWhen(SECD.epoch)}.</p>` : ''}
    <button class="mini danger" data-sec="signout">Sign everyone out</button>
    <h3 style="margin-top:16px">&#9201; Limits on each account</h3>
    <div class="tw"><table><tbody>${Object.entries(SECD.limits || {})
      .map(
        ([k, [n, s]]) =>
          `<tr><td>${{ favs: 'Saving favourites', feedback: 'Ideas and problems', editor: 'Suggested changes', submit: 'Loadout submissions' }[k] || k}</td><td>${n} every ${s >= 3600 ? s / 3600 + ' hour' + (s > 3600 ? 's' : '') : s / 60 + ' minutes'}</td></tr>`
      )
      .join('')}</tbody></table></div></section>
  </div>

  <section class="slot secbox"><h3>&#128269; Copies of your site <span class="secsum ${Object.keys(SECD.copies || {}).length ? 'warn' : 'ok'}">${Object.keys(SECD.copies || {}).length ? Object.keys(SECD.copies).length + ' found' : 'None found'}</span></h3>
    <p class="dimtx small">The site's code checks which address it's running on. If someone copies it and puts it up somewhere else, visitors there see a note pointing to azothvault.com, and that address is listed here (at most once an hour). Every copy also carries your marker <code>azv-2ue53jgfm6</code>: search for it on GitHub or Google to find copies that turned the check off.</p>
    <div class="tw"><table><thead><tr><th>Address</th><th>First seen</th><th>Last seen</th><th>Hours seen</th></tr></thead><tbody>
    ${
      Object.entries(SECD.copies || {})
        .map(
          ([h, v]) =>
            `<tr><td><b>${esc(h)}</b>${v.page ? `<div class="dimtx tiny">${esc(v.page)}</div>` : ''}</td><td class="nowrap">${secWhen(v.first)}</td><td class="nowrap">${secWhen(v.last)}</td><td>${v.hours || 1}</td></tr>`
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
          a =>
            `<tr><td class="nowrap">${secWhen(a.at)}</td><td>${esc(a.name)}<div class="dimtx tiny">${esc(a.id)}</div></td><td>${esc(secWhat(a.what))}</td><td class="small">${esc(a.detail || '')}</td></tr>`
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
    } catch (e) {
      toast(e.message);
    }
  };
  document.querySelectorAll('[data-sec]').forEach(
    b =>
      (b.onclick = () => {
        const a = b.dataset.sec;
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
        if (a === 'unblock') busy(() => ownerApi('sec_unblock', { id: b.dataset.id }), 'Unblocked');
        if (a === 'revoke') {
          if (!confirmInline(b, `Remove ${b.dataset.name}'s editor access?`)) return;
          busy(() => ownerApi('sec_revoke', { id: b.dataset.id }), 'Access removed');
        }
        if (a === 'signout') {
          if (!confirmInline(b, 'Really sign everyone out, you included?')) return;
          ownerApi('sec_signout')
            .then(() => {
              toast('Everyone has been signed out. Log in again with Discord.');
              LS.del('nw_discord');
              setTimeout(() => location.reload(), 1500);
            })
            .catch(e => toast(e.message));
        }
        if (a === 'clearlog') {
          if (!confirmInline(b, 'Clear the whole activity log?')) return;
          busy(() => ownerApi('sec_clearlog'), 'Log cleared');
        }
        if (a === 'clearcopies') {
          if (!confirmInline(b, 'Clear the list of copies?')) return;
          busy(() => ownerApi('sec_clearcopies'), 'List cleared');
        }
        if (a === 'logall') {
          SECQ.all = true;
          openView('admin', false);
        }
      })
  );
  const q = document.getElementById('seclogq');
  if (q)
    q.oninput = () => {
      SECQ.log = q.value;
      const pos = q.selectionStart;
      openView('admin', false);
      const n = document.getElementById('seclogq');
      if (n) {
        n.focus();
        n.setSelectionRange(pos, pos);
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
   Last edited: 29 Nov 2026 - tidied layout and added notes.
   ===================================================================================================== */

let TALKSUM = null,
  TALKSUMAT = 0;
const TALK = {}; // target -> loaded data
// Send a request to the helper worker's /talk endpoint (comments and ratings).
async function talkApi(body) {
  const r = await fetch(CFG.worker + '/talk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pass: (typeof dPass === 'function' && dPass()) || undefined, ...body })
  });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (!r.ok) throw Object.assign(new Error(d.error || 'error ' + r.status), { status: r.status });
  return d;
}
// True when the site has a helper worker, so comments can be shown.
const talkOn = () => typeof CFG !== 'undefined' && !!CFG.worker;
/* star averages for the build browser (refreshed every few minutes) */
function talkSummary() {
  if (!talkOn() || (TALKSUM && Date.now() - TALKSUMAT < 180000)) return;
  TALKSUMAT = Date.now();
  talkApi({ op: 'summary' })
    .then(d => {
      TALKSUM = d.items || {};
      if (current && current.kind === 'view' && current.v === 'builds') openView('builds', false);
    })
    .catch(() => {
      TALKSUM = {};
    });
}
// Small star / comment count badge for a build card.
function talkBadge(target) {
  const s = TALKSUM && TALKSUM[target];
  if (!s || (!s.n && !s.c)) return '';
  return `<span class="talkbadge">${s.n ? `<span class="stars-s" title="${s.avg} out of 5 from ${s.n} rating${s.n > 1 ? 's' : ''}">&#9733; ${(+s.avg).toFixed(1)} <i>(${s.n})</i></span>` : ''}${s.c ? `<span title="${s.c} comment${s.c > 1 ? 's' : ''}">&#128172; ${s.c}</span>` : ''}</span>`;
}
/* the widget: a placeholder that fills itself in */
function talkSlot(target, title) {
  return talkOn()
    ? `<section class="talk" data-talk="${esc(target)}" data-talktitle="${esc(title || '')}"><p class="dimtx small">Loading ratings and comments&hellip;</p></section>`
    : '';
}
// Find every comments box on the page and load its comments.
function talkMount(root) {
  (root || document).querySelectorAll('section.talk[data-talk]').forEach(el => {
    const t = el.dataset.talk;
    if (el.dataset.mounted === t) return;
    el.dataset.mounted = t;
    talkApi({ op: 'get', target: t })
      .then(d => {
        TALK[t] = d;
        talkRender(el);
      })
      .catch(e => {
        el.innerHTML =
          e.status === 503 ? '' : `<p class="dimtx small">Couldn't load comments (${esc(e.message)}).</p>`;
      });
  });
}
// "5 min ago" style time text.
function talkAgo(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' h ago';
  if (s < 86400 * 30) return Math.floor(s / 86400) + ' d ago';
  return new Date(t).toLocaleDateString();
}
// Discord avatar picture for a comment.
function talkAv(c) {
  return c.av
    ? `<img class="talkav" src="https://cdn.discordapp.com/avatars/${esc(c.uid)}/${esc(c.av)}.png?size=64" alt="" loading="lazy">`
    : `<span class="talkav none">${esc((c.name || '?')[0].toUpperCase())}</span>`;
}
// Draw the comments and rating box for one page or build.
function talkRender(el) {
  const t = el.dataset.talk,
    d = TALK[t];
  if (!d) return;
  const u = typeof dUser === 'function' ? dUser() : null;
  const stars = n =>
    [1, 2, 3, 4, 5]
      .map(
        i =>
          `<button type="button" class="star ${i <= n ? 'on' : ''}" data-talkrate="${i}" aria-label="${i} star${i > 1 ? 's' : ''}" title="${u ? (d.mine === i ? 'Click again to remove your rating' : 'Rate ' + i + ' out of 5') : 'Log in with Discord to rate'}">&#9733;</button>`
      )
      .join('');
  const avg = d.n
    ? `<span class="stars-big" aria-label="${d.avg} out of 5">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(d.avg) ? 'on' : ''}">&#9733;</span>`).join('')}</span> <b>${(+d.avg).toFixed(1)}</b> <span class="dimtx">from ${d.n} rating${d.n > 1 ? 's' : ''}</span>`
    : '<span class="dimtx">No ratings yet</span>';
  el.innerHTML = `<h2>Ratings and comments</h2>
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
              c => `<div class="talkc" data-cid="${c.id}">${talkAv(c)}<div class="talkb">
        <div class="talkh"><b>${esc(c.name)}</b><span class="dimtx tiny">${talkAgo(c.at)}</span>
          <span class="talkact">${u && (c.uid === u.id || d.owner) ? `<button class="linkbtn" data-talkdel="${c.id}">Delete</button>` : ''}${u && c.uid !== u.id ? `<button class="linkbtn" data-talkrep="${c.id}">Report</button>` : ''}</span></div>
        <div class="talktext">${esc(c.body).replace(/\n/g, '<br>')}</div></div></div>`
            )
            .join('')
        : '<p class="dimtx">No comments yet. Be the first.</p>'
    }</div>
    <p class="dimtx tiny">Comments are public and show your Discord display name and picture. Be kind: the site owner removes anything abusive.</p>`;
  talkEvents(el);
}
// Wire up posting, rating, editing and deleting comments.
function talkEvents(el) {
  const t = el.dataset.talk,
    d = TALK[t];
  const box = el.querySelector('[data-talkbox]'),
    cnt = el.querySelector('[data-talkcount]');
  if (box)
    box.oninput = () => {
      cnt.textContent = box.value.length + ' / 1000';
    };
  const post = el.querySelector('[data-talkpost]');
  if (post)
    post.onclick = () => {
      const v = box.value.trim();
      if (v.length < 2) {
        toast('Write a little more first');
        return;
      }
      post.disabled = true;
      talkApi({ op: 'add', target: t, body: v })
        .then(r => {
          d.comments.unshift(r.comment);
          talkRender(el);
          toast('Comment posted');
          TALKSUMAT = 0;
        })
        .catch(e => {
          toast(e.message);
          post.disabled = false;
        });
    };
  el.querySelectorAll('[data-talkrate]').forEach(
    b =>
      (b.onclick = () => {
        if (!(typeof dUser === 'function' && dUser())) {
          toast('Log in with Discord to rate');
          return;
        }
        const n = +b.dataset.talkrate,
          st = d.mine === n ? 0 : n;
        talkApi({ op: 'rate', target: t, stars: st })
          .then(r => {
            Object.assign(d, { avg: r.avg, n: r.n, mine: r.mine });
            talkRender(el);
            toast(st ? `Rated ${st} out of 5` : 'Rating removed');
            TALKSUMAT = 0;
          })
          .catch(e => toast(e.message));
      })
  );
  el.querySelectorAll('[data-talkdel]').forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.armed !== '1') {
          b.dataset.armed = '1';
          b.textContent = 'Click again to delete';
          return;
        }
        talkApi({ op: 'del', id: +b.dataset.talkdel })
          .then(() => {
            d.comments = d.comments.filter(c => c.id !== +b.dataset.talkdel);
            talkRender(el);
            toast('Comment deleted');
            TALKSUMAT = 0;
          })
          .catch(e => toast(e.message));
      })
  );
  el.querySelectorAll('[data-talkrep]').forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.armed !== '1') {
          b.dataset.armed = '1';
          b.textContent = 'Report to the site owner?';
          return;
        }
        talkApi({ op: 'report', id: +b.dataset.talkrep })
          .then(() => {
            b.replaceWith(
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
      .then(d => {
        TALKMOD = d.comments || [];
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
  const where = t =>
    t.startsWith('note:')
      ? `<a class="wl" data-note="${esc(t.slice(5))}">${esc(t.slice(5))}</a>`
      : `Community loadout ${esc(t.slice(3))}`;
  return `<p class="dimtx small">Newest comments first, with anything people reported at the top. Deleting removes it for everyone.</p>
  <div class="tw"><table><thead><tr><th>When</th><th>Who</th><th>Where</th><th>Comment</th><th></th></tr></thead><tbody>
  ${
    TALKMOD.map(
      c => `<tr class="${c.reports ? 'talkreported' : ''}"><td class="nowrap">${talkAgo(c.at)}</td><td>${esc(c.name)}<div class="dimtx tiny">${esc(c.uid)}</div></td><td class="small">${where(c.target)}</td>
    <td class="small">${c.reports ? `<b class="bad">${c.reports} report${c.reports > 1 ? 's' : ''}</b> ` : ''}${esc(c.body)}</td><td><button class="mini danger" data-moddel="${c.id}">Delete</button></td></tr>`
    ).join('') || '<tr><td colspan="5" class="dimtx">No comments yet.</td></tr>'
  }
  </tbody></table></div>`;
}
// Owner: delete buttons in the moderation list.
function talkModEvents() {
  document.querySelectorAll('[data-moddel]').forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.armed !== '1') {
          b.dataset.armed = '1';
          b.textContent = 'Click again';
          return;
        }
        talkApi({ op: 'del', id: +b.dataset.moddel })
          .then(() => {
            TALKMOD = TALKMOD.filter(c => c.id !== +b.dataset.moddel);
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
   Last edited: 2026/11/30 17:15 - popups can be edited: the builder's slot popup and option lists stay open while editing, clicks
     in Select mode no longer close them, and text changes apply inside popups too. (Before: 29 Nov 2026, new Site editor.)
   ===================================================================================================================== */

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
      const r = await fetch(CFG.worker + '/siteconfig', { cache: 'no-cache' });
      if (r.ok) SITECFG = seNorm(await r.json());
    } catch (e) {}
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
      if (queued || ms.every(m => m.target.closest && m.target.closest('.se-ui'))) return;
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
    .map(r => {
      const body = Object.entries(r.props || {})
        .map(([k, v]) => `${k}:${v} !important;`)
        .join('');
      return body ? `${seScope(r.sel, r.page)}{${body}}` : '';
    })
    .join('\n');
  if (tag.textContent !== css) tag.textContent = css;
  const pg = sePage();
  for (const t of cfg.texts) {
    if (t.page && t.page !== pg) continue;
    let els = [];
    try {
      els = document.querySelectorAll(t.sel);
    } catch (e) {}
    els.forEach(el => {
      if (el.isContentEditable) return; // being edited right now
      if (el.textContent !== t.text) el.textContent = t.text;
    });
  }
  if (SE) seDrawBox();
}

/* ---------- quick filter buttons (Items page and the builder) ---------- */

// The filter buttons for one place ("items" or "builder"), optionally only those for one slot.
function seFilterList(where, slot) {
  return SITECFG.filters.filter(
    f => (f.where === 'both' || f.where === where) && (!slot || !f.slot || f.slot === slot || (f.slot === 'Weapon' && slot === 'Shield'))
  );
}
// The value of one item field as text (lists joined), for testing a rule.
function seField(it, f) {
  if (f === 'era') return itemEra(it);
  if (f === 'src') return (it.src || []).join(' | ');
  if (f === 'p') return (it.p || []).join(' | ');
  return it[f] == null ? '' : String(it[f]);
}
// Does an item pass every rule of a filter? "contains" accepts several words separated by | (any of them).
function seMatch(it, f) {
  if (f.slot && it.s !== f.slot) return false;
  return (f.rules || []).every(r => {
    const v = seField(it, r.f).toLowerCase(),
      want = String(r.v || '').toLowerCase();
    const any = want.split('|').map(x => x.trim()).filter(Boolean);
    if (r.op === 'has') return !any.length || any.some(x => v.includes(x));
    if (r.op === 'not') return !any.some(x => v.includes(x));
    if (r.op === 'is') return any.some(x => v === x);
    if (r.op === 'min') return parseFloat(v) >= parseFloat(want);
    if (r.op === 'max') return parseFloat(v) <= parseFloat(want);
    return true;
  });
}
const seFilterById = id => SITECFG.filters.find(f => f.id === id);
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
  document.querySelectorAll('.se-ui').forEach(x => x.remove());
  document.querySelectorAll('[contenteditable].se-text').forEach(x => {
    x.contentEditable = 'false';
    x.classList.remove('se-text');
  });
  SE = null;
  applySiteCfg();
}
// Is this element part of the editor itself (toolbar, popup, outlines)?
const seIsUI = el => !!(el && el.closest && el.closest('.se-ui'));
// Remember the draft before a change, so Undo can step back.
function sePush() {
  SE.undo.push(JSON.stringify(SE.draft));
  if (SE.undo.length > 60) SE.undo.shift();
  SE.dirty++;
  seToolbar();
}
// The toolbar at the bottom of the screen.
function seToolbar() {
  let t = document.getElementById('setool');
  if (!t) {
    t = document.createElement('div');
    t.id = 'setool';
    t.className = 'se-ui';
    t.setAttribute('role', 'toolbar');
    t.setAttribute('aria-label', 'Site editor');
    document.body.appendChild(t);
  }
  t.innerHTML = `<b>Site editor</b>
    <span class="seseg"><button class="${SE.browse ? '' : 'on'}" data-se="select">Select</button><button class="${SE.browse ? 'on' : ''}" data-se="browse">Browse</button></span>
    <span class="dimtx tiny">${SE.browse ? 'Clicks work normally: open another page, or open a popup, then switch back to Select to edit it' : 'Click anything to change it (popups too). Arrow keys nudge it'}</span>
    <span class="setoolr"><span class="dimtx tiny">${SE.dirty ? SE.dirty + ' unsaved change' + (SE.dirty === 1 ? '' : 's') : 'No unsaved changes'}</span>
    <button data-se="undo" ${SE.undo.length ? '' : 'disabled'}>Undo</button>
    <button data-se="discard" ${SE.dirty ? '' : 'disabled'}>Discard</button>
    <button class="go" data-se="save" ${SE.dirty ? '' : 'disabled'}>Save to site</button>
    <button data-se="done">${SE.dirty ? 'Exit without saving' : 'Done'}</button></span>`;
  t.querySelectorAll('[data-se]').forEach(b => (b.onclick = () => seTool(b.dataset.se, b)));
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
      const d = await ownerApi('siteconfig_set', { cfg: SE.draft });
      SITECFG = seNorm(d.cfg);
      SE_SAVES = d.saves || 0;
      SE.draft = JSON.parse(JSON.stringify(SITECFG));
      SE.dirty = 0;
      SE.undo = [];
      toast('Saved: everyone sees it within a minute');
    } catch (e) {
      toast('Could not save: ' + e.message);
    }
    applySiteCfg();
    seToolbar();
  }
}
// Outline whatever the mouse is over (Select mode).
function seHover(e) {
  if (!SE || SE.browse || seIsUI(e.target)) return;
  const el = e.target;
  if (!el || el === document.body || el === document.documentElement) return;
  let h = document.getElementById('sehov');
  if (!h) {
    h = document.createElement('div');
    h.id = 'sehov';
    h.className = 'se-ui';
    document.body.appendChild(h);
  }
  const r = el.getBoundingClientRect();
  Object.assign(h.style, { left: r.left + scrollX + 'px', top: r.top + scrollY + 'px', width: r.width + 'px', height: r.height + 'px' });
  h.dataset.lab = seLabel(el);
}
// A short name for an element, shown on the outline.
function seLabel(el) {
  const c = [...el.classList].filter(x => !seSkipCls(x))[0];
  return el.tagName.toLowerCase() + (c ? '.' + c : '');
}
// In Select mode, pressing on the page doesn't reach the site at all: no focus change, nothing closes, so popups and option
// lists stay open while you select things inside them.
function seDown(e) {
  if (!SE || SE.browse || seIsUI(e.target) || e.target.isContentEditable) return;
  e.preventDefault();
  e.stopPropagation();
}
// Clicks in Select mode pick an element instead of doing what they normally do.
function seClick(e) {
  if (!SE || SE.browse || seIsUI(e.target)) return;
  if (e.target.isContentEditable) return; // typing new text
  e.preventDefault();
  e.stopPropagation();
  seSelect(e.target);
}
// Arrow keys nudge the selected element (Shift = 10px); Escape clears the selection.
function seKey(e) {
  if (!SE || !SE.el || SE.browse) return;
  if (e.target.closest && (e.target.closest('input, select, textarea') || e.target.isContentEditable)) return;
  if (e.key === 'Escape') return seSelect(null);
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!d) return;
  e.preventDefault();
  const step = e.shiftKey ? 10 : 1;
  const r = seRule(true);
  if (!e.repeat) sePush();
  r.props.position = 'relative';
  r.props.left = (parseFloat(r.props.left) || 0) + d[0] * step + 'px';
  r.props.top = (parseFloat(r.props.top) || 0) + d[1] * step + 'px';
  applySiteCfg();
  sePopup();
}
// Select an element (or nothing).
function seSelect(el) {
  SE.el = el;
  document.getElementById('sepop')?.remove();
  document.getElementById('sebox')?.remove();
  if (!el) return;
  seDrawBox();
  sePopup();
}

/* ---------- selectors: how a change finds its element again after the page is redrawn ---------- */

// One step of a selector: tag, a naming attribute if it has one, up to two lasting class names, and (for "just this
// one") its position among same-tag siblings.
function seStep(e, one) {
  let s = e.tagName.toLowerCase();
  if (e.id && /^[a-z][\w-]*$/i.test(e.id)) return { s: '#' + e.id, stop: true };
  for (const a of SE_ATTRS) {
    const v = a === 'id' ? '' : e.getAttribute(a);
    // a naming attribute singles out one thing (e.g. the Chest card), so it's only used for "just this one"
    if (one && v && /^[\w|\- .]{1,60}$/.test(v)) return { s: `${s}[${a}="${v}"]`, stop: false };
  }
  const cls = [...e.classList].filter(c => /^[a-z][\w-]*$/i.test(c) && !seSkipCls(c)).slice(0, 2);
  if (cls.length) s += '.' + cls.join('.');
  if (one && e.parentElement) {
    const sib = [...e.parentElement.children].filter(x => x.tagName === e.tagName);
    if (sib.length > 1) s += `:nth-of-type(${sib.indexOf(e) + 1})`;
  }
  return { s, stop: false };
}
// A selector for an element, from the page's main area down (at most 5 steps).
function seSelector(el, one) {
  const parts = [];
  let e = el;
  for (let i = 0; e && e !== document.body && i < 5; i++) {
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
  } catch (e) {
    return 0;
  }
}
// The selector and page the popup's changes go to, for the selected element.
function seTarget() {
  return { sel: seSelector(SE.el, SE.one), page: SE.here ? sePage() : '' };
}
// The draft rule for the selected element (made if missing when make is true).
function seRule(make) {
  const t = seTarget();
  let r = SE.draft.styles.find(x => x.sel === t.sel && x.page === t.page);
  if (!r && make) {
    r = { sel: t.sel, page: t.page, props: {}, note: seLabel(SE.el) };
    SE.draft.styles.push(r);
  }
  return r;
}
// Set (or clear, with an empty value) one property on the selected element.
function seSet(k, v, push = true) {
  if (push) sePush();
  const r = seRule(true);
  if (v === '' || v == null) delete r.props[k];
  else r.props[k] = String(v);
  if (!Object.keys(r.props).length) SE.draft.styles = SE.draft.styles.filter(x => x !== r);
  applySiteCfg();
}

/* ---------- the outline with handles, and the popup under the selected element ---------- */

// Draw the selection outline with its resize (corner) and move (top-left) handles.
function seDrawBox() {
  if (!SE || !SE.el) return;
  if (!document.body.contains(SE.el)) {
    // the page was redrawn: find the same element again
    const t = SE.lastSel && document.querySelector(SE.lastSel);
    if (!t) return seSelect(null);
    SE.el = t;
  }
  SE.lastSel = seSelector(SE.el, true);
  let b = document.getElementById('sebox');
  if (!b) {
    b = document.createElement('div');
    b.id = 'sebox';
    b.className = 'se-ui';
    b.innerHTML =
      '<span class="semove" title="Drag to move (or use the arrow keys)" aria-label="Move">&#10021;</span><span class="sesize" title="Drag to resize" aria-label="Resize"></span>';
    document.body.appendChild(b);
    seDrag(b.querySelector('.semove'), 'move');
    seDrag(b.querySelector('.sesize'), 'size');
  }
  const r = SE.el.getBoundingClientRect();
  Object.assign(b.style, { left: r.left + scrollX + 'px', top: r.top + scrollY + 'px', width: r.width + 'px', height: r.height + 'px' });
  const p = document.getElementById('sepop');
  if (p) sePlace(p);
}
// Dragging a handle: "move" nudges the element (left/top), "size" sets its width and height.
function seDrag(h, mode) {
  h.onpointerdown = e => {
    e.preventDefault();
    e.stopPropagation();
    h.setPointerCapture(e.pointerId);
    sePush();
    const r0 = SE.el.getBoundingClientRect(),
      rule = seRule(true),
      l0 = parseFloat(rule.props.left) || 0,
      t0 = parseFloat(rule.props.top) || 0,
      x0 = e.clientX,
      y0 = e.clientY;
    h.onpointermove = m => {
      const dx = Math.round(m.clientX - x0),
        dy = Math.round(m.clientY - y0);
      if (mode === 'move') {
        rule.props.position = 'relative';
        rule.props.left = l0 + dx + 'px';
        rule.props.top = t0 + dy + 'px';
      } else {
        rule.props.width = Math.max(20, Math.round(r0.width + dx)) + 'px';
        rule.props.height = Math.max(10, Math.round(r0.height + dy)) + 'px';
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
function sePlace(p) {
  const r = SE.el.getBoundingClientRect(),
    w = Math.min(380, innerWidth - 16),
    below = innerHeight - r.bottom > 300 || r.top < 300;
  p.style.width = w + 'px';
  p.style.left = Math.max(8, Math.min(r.left + scrollX, scrollX + innerWidth - w - 8)) + 'px';
  p.style.top = (below ? r.bottom + scrollY + 8 : Math.max(scrollY + 8, r.top + scrollY - p.offsetHeight - 8)) + 'px';
}
// Turn a colour the page uses (rgb(...)) into #rrggbb for the colour pickers.
function seHex(c) {
  const m = String(c).match(/\d+/g);
  return m && m.length >= 3 ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : '#000000';
}
// The popup with everything you can change on the selected element.
function sePopup() {
  if (!SE || !SE.el) return;
  const el = SE.el,
    t = seTarget(),
    r = seRule(false),
    pr = (r && r.props) || {},
    cs = getComputedStyle(el),
    leaf = !el.children.length && el.textContent.trim().length > 0 && el.textContent.length < 300,
    txt = SE.draft.texts.find(x => x.sel === t.sel && x.page === t.page);
  let p = document.getElementById('sepop');
  if (!p) {
    p = document.createElement('div');
    p.id = 'sepop';
    p.className = 'se-ui gmbox sepop'; // not .gmodal, so closing the builder's popup leaves this one alone
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', 'Change this element');
    document.body.appendChild(p);
  }
  const all = seCount(seSelector(el, false));
  p.innerHTML = `<div class="sephead"><b>${esc(seLabel(el))}</b>
      <span><button class="mini" data-sep="parent" title="Select the box around it">&uarr; Bigger box</button> <button class="mini" data-sep="close" aria-label="Close">&times;</button></span></div>
    <div class="seopts">
      <label><input type="radio" name="seone" value="0" ${SE.one ? '' : 'checked'}> All ${all} like this</label>
      <label><input type="radio" name="seone" value="1" ${SE.one ? 'checked' : ''}> Just this one</label>
      <label><input type="checkbox" data-sep="here" ${SE.here ? 'checked' : ''}> Only on this page (${esc(sePage())})</label>
    </div>
    <div class="segrid">${SE_PROPS.map(
      ([k, lab, ph]) =>
        `<label><span>${lab}</span><input data-seprop="${k}" value="${esc(pr[k] || '')}" placeholder="${esc(k === 'width' || k === 'height' ? Math.round(parseFloat(cs[k])) + 'px now' : ph)}" spellcheck="false"></label>`
    ).join('')}
      <label><span>Text colour</span><span class="secol"><input type="color" data-secol="color" value="${seHex(pr.color || cs.color)}"><button class="mini" data-seclear="color" ${pr.color ? '' : 'disabled'}>Reset</button></span></label>
      <label><span>Background</span><span class="secol"><input type="color" data-secol="background" value="${seHex(pr.background || cs.backgroundColor)}"><button class="mini" data-seclear="background" ${pr.background ? '' : 'disabled'}>Reset</button></span></label>
      <label><span>Text weight</span><select data-seprop="font-weight">${['', '400', '500', '600', '700'].map(v => `<option value="${v}" ${String(pr['font-weight'] || '') === v ? 'selected' : ''}>${v || 'As it was'}</option>`).join('')}</select></label>
      <label><span>Align text</span><select data-seprop="text-align">${['', 'left', 'center', 'right'].map(v => `<option value="${v}" ${(pr['text-align'] || '') === v ? 'selected' : ''}>${v || 'As it was'}</option>`).join('')}</select></label>
      <label class="sewide"><span>See-through</span><input type="range" min="0.1" max="1" step="0.05" data-seprop="opacity" value="${pr.opacity || 1}"></label>
    </div>
    ${leaf ? `<div class="setext"><button class="mini" data-sep="text">&#9998; Change the text</button>${txt ? ' <button class="mini" data-sep="untext">Put the old text back</button>' : ''}</div>` : ''}
    <div class="sebtns"><button class="mini" data-sep="hide">${pr.display === 'none' ? 'Show it again' : 'Hide it'}</button>
      ${pr.left || pr.top ? '<button class="mini" data-sep="unmove">Undo moving</button>' : ''}
      <button class="mini" data-sep="reset">Reset this</button></div>
    <div class="dimtx tiny sesel" title="${esc(t.sel)}">Matches ${seCount(t.sel)} on this page</div>`;
  sePlace(p);
  p.querySelectorAll('[data-seprop]').forEach(i => {
    const k = i.dataset.seprop;
    i.onfocus = () => sePush();
    i.oninput = () => seSet(k, i.value.trim(), false); // no redraw here: it would swallow a click on another button
  });
  p.querySelectorAll('[data-secol]').forEach(i => {
    i.onfocus = () => sePush();
    i.oninput = () => seSet(i.dataset.secol, i.value, false);
  });
  p.querySelectorAll('[data-seclear]').forEach(b => (b.onclick = () => (seSet(b.dataset.seclear, ''), sePopup())));
  p.querySelectorAll('input[name="seone"]').forEach(i => (i.onchange = () => ((SE.one = i.value === '1'), sePopup())));
  p.querySelectorAll('[data-sep]').forEach(b => {
    const a = b.dataset.sep;
    if (a === 'here') return (b.onchange = () => ((SE.here = b.checked), sePopup()));
    b.onclick = () => {
      if (a === 'close') return seSelect(null);
      if (a === 'parent') {
        const up = el.parentElement;
        return up && up.id !== 'main' && up !== document.body ? seSelect(up) : toast('That is the whole page area');
      }
      if (a === 'hide') return (seSet('display', pr.display === 'none' ? '' : 'none'), sePopup());
      if (a === 'unmove') {
        sePush();
        ['left', 'top', 'position'].forEach(k => seSet(k, '', false));
        return sePopup();
      }
      if (a === 'reset') {
        sePush();
        SE.draft.styles = SE.draft.styles.filter(x => !(x.sel === t.sel && x.page === t.page));
        SE.draft.texts = SE.draft.texts.filter(x => !(x.sel === t.sel && x.page === t.page));
        applySiteCfg();
        return sePopup();
      }
      if (a === 'untext') {
        sePush();
        SE.draft.texts = SE.draft.texts.filter(x => x !== txt);
        toast('The old text comes back when the page is next drawn');
        return sePopup();
      }
      if (a === 'text') {
        el.contentEditable = 'true';
        el.classList.add('se-text');
        el.focus();
        const before = el.textContent;
        el.onkeydown = k => {
          if (k.key === 'Enter') {
            k.preventDefault();
            el.blur();
          }
        };
        el.onblur = () => {
          el.contentEditable = 'false';
          el.classList.remove('se-text');
          el.onblur = el.onkeydown = null;
          const now = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 300);
          if (now === before.trim()) return;
          sePush();
          SE.draft.texts = SE.draft.texts.filter(x => !(x.sel === t.sel && x.page === t.page));
          SE.draft.texts.push({ sel: t.sel, page: t.page, text: now });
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
    const d = await ownerApi('siteconfig_get');
    SITECFG = seNorm(d.cfg);
    SE_SAVES = d.saves || 0;
  } catch (e) {
    SEADM.msg = 'Could not reach the helper: ' + e.message + ' (it needs Version 22).';
  }
  SEADM.filters = JSON.parse(JSON.stringify(SITECFG.filters));
  SEADM.loaded = true;
  if (current?.kind === 'view' && current.v === 'admin' && ADMTAB === 'siteedit') openView('admin', false);
}
// How many items a filter finds (Season 10 and older), shown under each filter in Admin.
function seCountItems(f) {
  if (!ITEMDB) return '';
  const hit = ITEMDB.items.filter(it => seMatch(it, f));
  const s10 = hit.filter(i => itemEra(i) !== 'old').length;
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
      .map(([k, v]) => (k === 'display' && v === 'none' ? 'hidden' : k === 'position' ? '' : `${k} ${v}`))
      .filter(Boolean)
      .join(', ');
  const rows = [
    ...SITECFG.styles.map((r, i) => `<tr><td>${esc(r.page || 'every page')}</td><td title="${esc(r.sel)}">${esc(r.note || r.sel.split(' > ').pop())}</td><td>${esc(desc(r))}</td><td><button class="mini" data-sedel="s${i}">Remove</button></td></tr>`),
    ...SITECFG.texts.map((r, i) => `<tr><td>${esc(r.page || 'every page')}</td><td title="${esc(r.sel)}">${esc(r.sel.split(' > ').pop())}</td><td>Text: "${esc(r.text)}"</td><td><button class="mini" data-sedel="t${i}">Remove</button></td></tr>`)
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
    (f, i) => `<div class="slot lcard sefilt">
    <div class="two"><label class="lof"><span>Button label</span><input class="pk" data-sef="${i}:label" value="${esc(f.label)}" maxlength="30"></label>
    <label class="lof"><span>Shows on</span><select class="pk" data-sef="${i}:where">${[['both', 'Items page and builder'], ['items', 'Items page'], ['builder', 'Builder']].map(([v, l]) => `<option value="${v}" ${f.where === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <label class="lof"><span>Only for slot</span><select class="pk" data-sef="${i}:slot">${SE_SLOTS.map(s => `<option value="${s}" ${f.slot === s ? 'selected' : ''}>${s || 'Any slot'}</option>`).join('')}</select></label>
    ${f.rules.map(
      (r, j) => `<div class="serule"><select data-ser="${i}:${j}:f">${Object.entries(SE_FIELDS).map(([k, l]) => `<option value="${k}" ${r.f === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <select data-ser="${i}:${j}:op">${Object.entries(SE_OPS).map(([k, l]) => `<option value="${k}" ${r.op === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <input data-ser="${i}:${j}:v" value="${esc(r.v)}" maxlength="120"><button class="mini" data-serdel="${i}:${j}" aria-label="Remove rule">&times;</button></div>`
    ).join('')}
    <div class="lbtns"><button class="mini" data-seradd="${i}">Add a rule</button><button class="mini" data-sefdel="${i}">Remove this button</button><span class="dimtx tiny" data-secnt="${i}">${seCountItems(f)}</span></div></div>`
  ).join('')}
  <div class="lbtns"><button class="mini" id="sefadd">Add a filter button</button>${F.some(f => f.id === 'mutations') ? '' : '<button class="mini" id="sefex">Add the Mutations example</button>'}
  <button class="mini go" id="sefsave">Save filter buttons</button></div>`;
}
// Save the whole config (used by Remove and the filter form).
async function seSaveCfg(cfg, msg) {
  try {
    const d = await ownerApi('siteconfig_set', { cfg });
    SITECFG = seNorm(d.cfg);
    SE_SAVES = d.saves || 0;
    SEADM.filters = JSON.parse(JSON.stringify(SITECFG.filters));
    toast(msg);
  } catch (e) {
    toast('Could not save: ' + e.message);
  }
  applySiteCfg();
  openView('admin', false);
}
// Wire up the Admin tab.
function siteEditEvents() {
  const on = (id, f) => {
    const e = document.getElementById(id);
    if (e) e.onclick = f;
  };
  const F = SEADM.filters || [];
  on('sestart', seStart);
  on('seundo', async () => {
    try {
      const d = await ownerApi('siteconfig_undo');
      SITECFG = seNorm(d.cfg);
      SE_SAVES = d.saves || 0;
      SEADM.filters = JSON.parse(JSON.stringify(SITECFG.filters));
      toast('Went back to the save before');
    } catch (e) {
      toast(e.message);
    }
    applySiteCfg();
    openView('admin', false);
  });
  on('seexport', () => {
    const t = JSON.stringify(SITECFG, null, 2);
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
      () => toast('Copied. Paste it into a note to keep a backup'),
      () => toast('Could not copy here')
    );
  });
  document.querySelectorAll('[data-sedel]').forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.sure !== '1') {
          b.dataset.sure = '1';
          b.textContent = 'Sure?';
          return;
        }
        const cfg = JSON.parse(JSON.stringify(SITECFG)),
          k = b.dataset.sedel,
          i = +k.slice(1);
        (k[0] === 's' ? cfg.styles : cfg.texts).splice(i, 1);
        seSaveCfg(cfg, 'Removed');
      })
  );
  const recount = i => {
    const c = document.querySelector(`[data-secnt="${i}"]`);
    if (c) c.textContent = seCountItems(F[i]);
  };
  document.querySelectorAll('[data-sef]').forEach(el => {
    el.oninput = el.onchange = () => {
      const [i, k] = el.dataset.sef.split(':');
      F[+i][k] = el.value;
      recount(+i);
    };
  });
  document.querySelectorAll('[data-ser]').forEach(el => {
    el.oninput = el.onchange = () => {
      const [i, j, k] = el.dataset.ser.split(':');
      F[+i].rules[+j][k] = el.value;
      recount(+i);
    };
  });
  document.querySelectorAll('[data-seradd]').forEach(
    b => (b.onclick = () => (F[+b.dataset.seradd].rules.push({ f: 'n', op: 'has', v: '' }), openView('admin', false)))
  );
  document.querySelectorAll('[data-serdel]').forEach(
    b =>
      (b.onclick = () => {
        const [i, j] = b.dataset.serdel.split(':').map(Number);
        F[i].rules.splice(j, 1);
        openView('admin', false);
      })
  );
  document.querySelectorAll('[data-sefdel]').forEach(b => (b.onclick = () => (F.splice(+b.dataset.sefdel, 1), openView('admin', false))));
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
    cfg.filters = F.map(f => ({ ...f, id: String(f.id || 'f' + Date.now().toString(36)).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30) || 'f1' }));
    seSaveCfg(cfg, 'Filter buttons saved');
  });
}

/* ---------- quick filter buttons in the builder's item popup ---------- */

// Does an item fit the slot being edited (weapon type, armour slot and weight, jewellery slot)?
function seSlotFits(kind, id, it) {
  if (kind === 'w') {
    const wt = G['w' + id];
    return it.s === 'Weapon' && (!wt || (WT2LOAD[it.t] || it.t) === wt);
  }
  if (it.s !== id) return false;
  const w = kind === 'a' && G.armor[id] && G.armor[id].wt;
  return !w || !it.w || it.w === w;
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
    let hits = ITEMDB.items.filter(it => seSlotFits(kind, id, it) && seMatch(it, f));
    const nOld = hits.filter(i => i.pre).length;
    if (!old) hits = hits.filter(i => !i.pre);
    hits.sort((a, b) => b.g - a.g || a.n.localeCompare(b.n));
    list = `<div class="qflist">${
      hits
        .slice(0, 60)
        .map(it => `<button type="button" class="qfitem" data-qfitem="${esc(path)}|${esc(it.n)}">${itemIcon(it, 28)}<span>${esc(it.n)}</span><span class="dimtx tiny">GS ${it.g}${it.pre ? ' &middot; older' : ''}</span></button>`)
        .join('') || `<span class="dimtx tiny">No ${old ? '' : 'Season 10 '}items for this slot match.</span>`
    }</div>${!old && nOld ? `<p class="dimtx tiny">${nOld} older (pre-Nighthaven) item${nOld === 1 ? '' : 's'} also match: tick "Also list older items" below to see ${nOld === 1 ? 'it' : 'them'}.</p>` : ''}${hits.length > 60 ? `<p class="dimtx tiny">Showing 60 of ${hits.length}. Type in the search box to narrow it down.</p>` : ''}`;
  }
  return `<div class="ipl">Quick filters</div><div class="qfbtns">${fs.map(x => `<button type="button" class="chip ${open === x.id ? 'on' : ''}" data-qf="${esc(x.id)}">${esc(x.label)}</button>`).join('')}</div>${list}`;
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
  } catch (e) {
    CALC = null;
  }
  try {
    PERKS = await (await fetch('gear_perks.json')).json();
    if (typeof s10Names === 'function') s10Names();
  } catch (e) {
    PERKS = null;
  }
  try {
    POOLS = await (await fetch('perk_pools.json')).json();
    if (typeof poolsReady === 'function') poolsReady();
  } catch (e) {
    POOLS = null;
  }
  try {
    ICO = await (await fetch('icons.json')).json();
    ICO.img = await sliceSprite('icons_0.webp', ICO);
  } catch (e) {
    ICO = null;
  }
  try {
    ITEMDB = await (await fetch('items.json')).json();
    for (let k = 0; k < ITEMDB.sheets; k++)
      SPRITES.push('items_' + k + '.webp?v=' + (ITEMDB.ver || ITEMDB.tile));
  } catch (e) {
    ITEMDB = null;
  }
  try {
    PRESETS = await (await fetch('gear_presets.json')).json();
  } catch (e) {
    PRESETS = null;
  }
  try {
    NOTEICO = await (await fetch('noteicons.json')).json();
    NOTEICO.urls = [];
    for (let k = 0; k < NOTEICO.sheets; k++) NOTEICO.urls.push('noteicons_' + k + '.webp?v=' + NOTEICO.tile);
  } catch (e) {
    NOTEICO = null;
  }
  try {
    if (typeof loadTS === 'function') await loadTS();
  } catch (e) {}
  if (typeof loadCommunity === 'function') await loadCommunity();
  try {
    TREES = await (await fetch('trees.json')).json();
  } catch (e) {
    TREES = null;
  }
  reindex();
  topnav();
  if (typeof renderAcct === 'function') renderAcct();
  const h = (location.hash || '').replace('#', '');
  if (typeof handleAuthHash === 'function' && handleAuthHash(h)) {
  } else if (h.startsWith('lo=') && typeof openSharedLo === 'function') {
    openView('gear', false);
    openSharedLo(h.slice(3));
  } else if (h.startsWith('c=') && typeof openSharedLo === 'function') {
    const x = (typeof COMMUNITY !== 'undefined' ? COMMUNITY : []).find(c => h32(c.code) === h.slice(2));
    openView('gear', false);
    if (x) openSharedLo(x.code);
    else toast('That loadout was only just published. Give it a minute and reload.');
  } else if (h.startsWith('craft=')) {
    CQ.sel = decodeURIComponent(h.slice(6));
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
      'tslevel'
    ].includes(h)
  )
    openView(h, false);
  else {
    const hit = Object.keys(NAMES).find(n => slug(n) === h);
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
      const s = document.createElement('div');
      s.id = 'stagebar';
      s.textContent = 'STAGING COPY: for testing new features. Nothing here is live.';
      document.body.prepend(s);
    }
  } catch (e) {}
})();
