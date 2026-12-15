// "I didn't touch the tag." — procedural SVG for the Golden Retriever Sofa Cushion contest.
// A golden retriever sits upright and serene on a gutted sofa cushion, fluff everywhere,
// while the cushion's DO NOT REMOVE law tag hangs untouched: a technically true denial.
// Every shape is generated here; render.mjs rasterises the SVG to assets/entry.png.

const S = 1024;
const INK = "#2b1d14";
const C = {
  wall: "#f2d9a8", wallStripe: "#e9cb92",
  sofa: "#2f7f86", sofaDark: "#22626a", sofaLight: "#46a0a8",
  cushion: "#d9574a", cushionDark: "#a83f35",
  fluff: "#fffaf0", fluffShade: "#e4d9c6",
  gold: "#e3a23b", goldDark: "#bf7b22", cream: "#f8dca0",
  floor: "#b8804b", floorDark: "#9a6638",
  paper: "#fffdf6", red: "#c8392e", blue: "#2c5d9c",
};

// ---------- seeded randomness ----------
let seed = 20261218;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const between = (a: number, b: number) => a + (b - a) * rnd();

// ---------- path helpers ----------
type P = [number, number];
const f = (n: number) => n.toFixed(1);

/** Smooth closed curve through points (Catmull-Rom converted to cubic Béziers). */
function smooth(pts: P[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/** Furry ellipse: radius alternates out/in so the outline reads as tufts. */
function furBlob(cx: number, cy: number, rx: number, ry: number, tufts: number, amp: number, rot = 0): string {
  const pts: P[] = [];
  for (let i = 0; i < tufts * 2; i++) {
    const a = (i / (tufts * 2)) * Math.PI * 2;
    const k = i % 2 === 0 ? 1 + amp * between(0.6, 1.2) : 1 - amp * 0.3;
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return smooth(pts);
}

const stroke = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- fluff ----------
/** One fluff clump: overlapping puffs, inked outline first, fills on top so it reads as one cloud. */
function fluffClump(cx: number, cy: number, r: number, puffs = 5, line = 4): string {
  const ps: [number, number, number][] = [];
  for (let i = 0; i < puffs; i++) {
    const a = between(0, Math.PI * 2), d = between(0, r * 0.65);
    ps.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, r * between(0.45, 0.75)]);
  }
  const outline = ps.map(([x, y, pr]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(pr)}" fill="${C.fluff}" ${stroke(line)}/>`).join("");
  const fill = ps.map(([x, y, pr]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(pr - line / 2)}" fill="${C.fluff}"/>`).join("");
  const shade = ps.slice(0, 2).map(([x, y, pr]) => `<path d="M${f(x - pr * 0.6)},${f(y + pr * 0.35)} q${f(pr * 0.6)},${f(pr * 0.35)} ${f(pr * 1.2)},0" fill="none" stroke="${C.fluffShade}" stroke-width="${f(Math.max(2, pr * 0.14))}" stroke-linecap="round"/>`).join("");
  return `<g>${outline}${fill}${shade}</g>`;
}

function fluffField(): string {
  const out: string[] = [];
  // floor drift: a dune of fluff along the sofa front, thinning outwards
  for (let i = 0; i < 34; i++) {
    const x = between(40, 990), edge = Math.abs(x - 512) / 512;
    out.push(fluffClump(x, between(880, 1000), between(22, 46) * (1.15 - edge * 0.5), 5, 4));
  }
  // drift on the seat around the dog
  const seat: P[] = [[205, 640], [250, 628], [770, 630], [820, 645], [290, 650], [735, 655], [180, 690], [845, 690]];
  for (const [x, y] of seat) out.push(fluffClump(x + between(-8, 8), y + between(-6, 6), between(26, 36), 6, 4));
  // floating bits, still drifting down
  const air: P[] = [[150, 300], [880, 260], [770, 140], [610, 70], [95, 470], [930, 470], [700, 470], [300, 500], [860, 560], [180, 560]];
  for (const [x, y] of air) out.push(fluffClump(x, y, between(9, 15), 3, 3));
  return out.join("");
}

// ---------- room ----------
function room(): string {
  let s = `<rect width="${S}" height="${S}" fill="${C.wall}"/>`;
  for (let x = 0; x < S; x += 64) s += `<rect x="${x + 22}" y="0" width="20" height="${S}" fill="${C.wallStripe}"/>`;
  // floor planks
  s += `<rect x="0" y="850" width="${S}" height="${S - 850}" fill="${C.floor}"/>`;
  for (let y = 880; y < S; y += 46) s += `<path d="M0,${y} H${S}" ${stroke(3)} opacity="0.35"/>`;
  s += `<path d="M0,850 H${S}" ${stroke(6)}/>`;
  // framed GOOD BOY rosette, the ironic wall detail
  s += `<g transform="rotate(4 830 150)">
    <rect x="740" y="70" width="180" height="170" rx="6" fill="#7a4a26" ${stroke(6)}/>
    <rect x="760" y="90" width="140" height="130" fill="${C.paper}" ${stroke(3)}/>
    <path d="M808,160 L792,214 L812,202 L824,222 L830,166 Z M852,160 L868,214 L848,202 L836,222 L830,166 Z" fill="${C.blue}" ${stroke(3)}/>
    <circle cx="830" cy="148" r="34" fill="${C.blue}" ${stroke(4)}/>
    <circle cx="830" cy="148" r="22" fill="#f4c542" ${stroke(3)}/>
    <text x="830" y="118" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="17" text-anchor="middle" fill="${INK}">GOOD BOY</text>
    <text x="830" y="155" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="18" text-anchor="middle" fill="${INK}">#1</text>
  </g>`;
  s += fluffClump(905, 228, 17, 4, 3);
  return s;
}

function sofa(): string {
  let s = "";
  // legs
  for (const x of [170, 840]) s += `<rect x="${x}" y="830" width="26" height="40" rx="4" fill="#5b3a1e" ${stroke(5)}/>`;
  // back
  s += `<rect x="110" y="330" width="804" height="320" rx="56" fill="${C.sofa}" ${stroke(8)}/>`;
  s += `<path d="M170,360 Q512,330 854,360" fill="none" stroke="${C.sofaLight}" stroke-width="14" stroke-linecap="round"/>`;
  for (const [x, y] of [[300, 450], [512, 440], [724, 450]] as P[]) s += `<circle cx="${x}" cy="${y}" r="7" fill="${C.sofaDark}" ${stroke(3)}/>`;
  // seat base and front panel
  s += `<rect x="150" y="640" width="724" height="200" rx="26" fill="${C.sofa}" ${stroke(8)}/>`;
  s += `<path d="M170,760 H854" fill="none" stroke="${C.sofaDark}" stroke-width="10" stroke-linecap="round"/>`;
  // arms
  for (const x of [70, 834]) {
    s += `<rect x="${x}" y="470" width="120" height="370" rx="54" fill="${C.sofa}" ${stroke(8)}/>`;
    s += `<path d="M${x + 22},500 Q${x + 60},482 ${x + 98},500" fill="none" stroke="${C.sofaLight}" stroke-width="10" stroke-linecap="round"/>`;
  }
  return s;
}

// ---------- the cushion and its tag ----------
function cushion(): string {
  // the gutted cover, flattened under the dog, seam burst open along the front
  const cover = smooth([[230, 668], [512, 650], [800, 668], [812, 720], [790, 772], [512, 790], [236, 772], [214, 720]]);
  let s = `<path d="${cover}" fill="${C.cushion}" ${stroke(8)}/>`;
  s += `<path d="M250,700 Q512,684 774,700" fill="none" stroke="${C.cushionDark}" stroke-width="8" stroke-linecap="round"/>`;
  // jagged torn seam with fluff erupting from it
  let tear = "M600,742";
  for (let x = 610; x <= 780; x += 17) tear += ` L${x},${x % 34 === 0 ? 730 : 756}`;
  s += `<path d="${tear} L770,774 L610,774 Z" fill="${C.cushionDark}" ${stroke(5)}/>`;
  for (const [x, y, r] of [[640, 752, 30], [690, 744, 36], [742, 752, 30], [705, 712, 26]] as [number, number, number][]) s += fluffClump(x, y, r, 6, 4);
  return s;
}

function lawTag(): string {
  // the one thing in the room that is pristine
  return `<g transform="rotate(-7 300 800)">
    <path d="M262,772 L262,790" ${stroke(4)}/>
    <rect x="166" y="786" width="268" height="118" rx="8" fill="${C.paper}" ${stroke(6)}/>
    <text font-family="DejaVu Sans, sans-serif" font-weight="bold" text-anchor="middle" fill="${INK}">
      <tspan x="300" y="822" font-size="24">DO NOT REMOVE</tspan>
      <tspan x="300" y="852" font-size="20">UNDER PENALTY</tspan>
      <tspan x="300" y="882" font-size="20">OF LAW</tspan>
    </text>
  </g>`;
}

// ---------- the dog ----------
function dog(): string {
  let s = "";
  // tail plume swept to the right, with a tuft of evidence stuck in it
  s += `<path d="${smooth([[640, 720], [720, 690], [790, 610], [820, 540], [840, 560], [826, 640], [760, 730], [670, 760]])}" fill="${C.gold}" ${stroke(7)}/>`;
  s += `<path d="M780,600 Q770,650 720,700" fill="none" stroke="${C.goldDark}" stroke-width="6" stroke-linecap="round"/>`;
  s += fluffClump(818, 572, 18, 4, 3);
  // haunches
  for (const x of [400, 624]) s += `<path d="${furBlob(x, 705, 108, 70, 9, 0.06)}" fill="${C.gold}" ${stroke(7)}/>`;
  // body / chest, puffed out with pride
  s += `<path d="${smooth([[452, 420], [572, 420], [640, 520], [664, 650], [620, 740], [512, 752], [404, 740], [360, 650], [384, 520]])}" fill="${C.gold}" ${stroke(8)}/>`;
  // cream chest bib, feathered
  s += `<path d="${furBlob(512, 545, 92, 118, 11, 0.1)}" fill="${C.cream}" ${stroke(5)}/>`;
  // front legs with feathering and big paws planted on the evidence
  for (const x of [470, 554]) {
    s += `<path d="M${x - 26},590 L${x - 24},752 L${x + 24},752 L${x + 26},590 Z" fill="${C.gold}" ${stroke(7)}/>`;
    s += `<path d="M${x - 24},640 q-10,22 0,48" fill="none" stroke="${C.goldDark}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<ellipse cx="${x}" cy="760" rx="40" ry="22" fill="${C.gold}" ${stroke(7)}/>`;
    s += `<path d="M${x - 12},752 v16 M${x + 12},752 v16" ${stroke(4)}/>`;
  }
  // head group: chin up, tilted, utterly serene
  s += `<g transform="rotate(-8 512 330)">`;
  // ears hang long and wavy behind the head
  s += `<path d="${smooth([[418, 262], [372, 300], [354, 380], [368, 450], [404, 452], [430, 380], [446, 300]])}" fill="${C.goldDark}" ${stroke(7)}/>`;
  s += `<path d="${smooth([[606, 262], [652, 300], [670, 380], [656, 450], [620, 452], [594, 380], [578, 300]])}" fill="${C.goldDark}" ${stroke(7)}/>`;
  // skull
  s += `<path d="${smooth([[512, 196], [592, 218], [624, 290], [608, 370], [512, 404], [416, 370], [400, 290], [432, 218]])}" fill="${C.gold}" ${stroke(8)}/>`;
  // muzzle, lifted
  s += `<path d="${smooth([[512, 300], [572, 322], [580, 372], [540, 408], [484, 408], [444, 372], [452, 322]])}" fill="${C.cream}" ${stroke(6)}/>`;
  // nose, high and proud
  s += `<path d="M482,318 Q512,300 542,318 Q544,342 512,352 Q480,342 482,318 Z" fill="${INK}"/>`;
  s += `<ellipse cx="500" cy="317" rx="9" ry="4" fill="#ffffff" opacity="0.7"/>`;
  // smug closed-mouth smirk, one corner curling up
  s += `<path d="M512,352 V368 M512,368 Q490,386 466,370 M512,368 Q540,388 566,360" fill="none" ${stroke(6)}/>`;
  s += `<path d="M566,360 q8,-6 6,-14" fill="none" ${stroke(5)}/>`;
  // serene closed eyes and raised brows: "I am above this"
  s += `<path d="M440,268 Q462,282 484,268 M540,268 Q562,282 584,268" fill="none" ${stroke(6)}/>`;
  s += `<path d="M436,244 Q458,226 482,238 M542,238 Q566,226 588,244" fill="none" ${stroke(5)}/>`;
  // blush of self-satisfaction
  s += `<ellipse cx="444" cy="330" rx="16" ry="8" fill="${C.cushion}" opacity="0.35"/><ellipse cx="582" cy="330" rx="16" ry="8" fill="${C.cushion}" opacity="0.35"/>`;
  s += `</g>`;
  // red collar with a little tag of its own
  s += `<path d="M444,414 Q512,446 580,414" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>`;
  s += `<path d="M444,414 Q512,446 580,414" fill="none" stroke="${C.red}" stroke-width="16" stroke-linecap="round"/>`;
  s += `<circle cx="512" cy="448" r="14" fill="#f4c542" ${stroke(4)}/>`;
  // the evidence: fluff on the nose, on the head, and a strand caught on the lip
  s += fluffClump(520, 296, 15, 4, 3);
  s += fluffClump(500, 196, 22, 5, 4);
  s += fluffClump(566, 392, 12, 3, 3);
  return s;
}

// ---------- speech bubble ----------
function bubble(): string {
  return `<g>
    <path d="M300,226 L430,310 L360,218 Z" fill="${C.paper}" ${stroke(6)}/>
    <ellipse cx="250" cy="150" rx="210" ry="98" fill="${C.paper}" ${stroke(7)}/>
    <path d="M318,224 L410,286" stroke="${C.paper}" stroke-width="10"/>
    <text font-family="DejaVu Sans, sans-serif" font-weight="bold" text-anchor="middle" fill="${INK}">
      <tspan x="250" y="140" font-size="44">I didn't touch</tspan>
      <tspan x="250" y="192" font-size="44">the tag.</tspan>
    </text>
  </g>`;
}

export function buildScene(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
${room()}
${sofa()}
${cushion()}
${dog()}
${fluffField()}
${lawTag()}
${bubble()}
</svg>`;
}
