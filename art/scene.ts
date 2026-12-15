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

/** A fluff bank: many puffs along a spine, all outlines drawn first so the mass merges into one
 *  soft silhouette, then wisp curls and shading on top. spine = [x, y, puff radius] samples. */
function fluffBank(spine: [number, number, number][], density = 4, line = 4): string {
  const ps: [number, number, number][] = [];
  for (const [x, y, r] of spine) {
    for (let i = 0; i < density; i++) {
      ps.push([x + between(-r, r) * 0.9, y + between(-r, r) * 0.45, r * between(0.5, 0.85)]);
    }
  }
  const outline = ps.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C.fluff}" ${stroke(line)}/>`).join("");
  const fill = ps.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r - line / 2)}" fill="${C.fluff}"/>`).join("");
  // undersides in shade, and little curls of loose fibre
  let detail = "";
  for (const [x, y, r] of ps) {
    if (rnd() < 0.2) detail += `<path d="M${f(x - r * 0.55)},${f(y + r * 0.4)} q${f(r * 0.55)},${f(r * 0.3)} ${f(r * 1.1)},0" fill="none" stroke="${C.fluffShade}" stroke-width="${f(Math.max(2.5, r * 0.16))}" stroke-linecap="round"/>`;
    if (rnd() < 0.08) detail += `<path d="M${f(x - r * 0.3)},${f(y - r * 0.1)} q${f(r * 0.2)},${f(-r * 0.35)} ${f(r * 0.4)},0 t${f(r * 0.35)},${f(r * 0.05)}" fill="none" stroke="#cfc3ae" stroke-width="2" stroke-linecap="round"/>`;
  }
  return `<g>${outline}${fill}${detail}</g>`;
}

/** Spine samples along a polyline, radius interpolated between its ends. */
function spineAlong(pts: P[], r0: number, r1: number, step = 26): [number, number, number][] {
  const out: [number, number, number][] = [];
  let total = 0;
  const seg = pts.slice(1).map((p, i) => { const l = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); total += l; return l; });
  let run = 0;
  seg.forEach((l, i) => {
    for (let t = 0; t < l; t += step) {
      const k = (run + t) / total;
      out.push([pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * t) / l, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * t) / l, r0 + (r1 - r0) * k]);
    }
    run += l;
  });
  return out;
}

/** Fluff behind the dog: the seat drift it has settled into. */
function seatDrift(): string {
  return fluffBank(spineAlong([[200, 660], [330, 640], [512, 650], [700, 640], [830, 660]], 44, 44, 30), 4);
}

/** Fluff in front of the dog's haunches: the dog sits *in* it; plus the waterfall from the seam. */
function frontDrift(): string {
  // a few clumps nestled round the haunches, leaving the empty cover on show
  let s = fluffBank([[300, 728, 30], [354, 748, 22], [660, 750, 24]], 4);
  // the waterfall: bursting out of the seam and pouring over the seat edge to the floor
  s += fluffBank(spineAlong([[760, 786], [776, 830], [770, 884]], 30, 46, 16), 3);
  return s;
}

function floorDrift(): string {
  let s = fluffBank(spineAlong([[30, 965], [200, 940], [420, 950], [600, 935], [800, 925], [1000, 955]], 44, 52, 34), 3);
  for (const [x, y, r] of [[90, 885, 20], [380, 890, 16], [930, 880, 22], [560, 885, 14]] as [number, number, number][]) s += fluffClump(x, y, r, 5, 3);
  return s;
}

/** Bits still drifting down through the air, with little motion ticks. */
function airborne(): string {
  const air: [number, number, number][] = [[150, 330, 13], [880, 300, 15], [700, 150, 11], [620, 60, 9], [96, 440, 12], [940, 420, 13], [700, 480, 10], [300, 520, 11], [880, 580, 12], [600, 230, 8], [420, 70, 9],
    // still floating up from the blast, filling the sky over the sofa
    [380, 160, 14], [300, 300, 11], [470, 120, 10], [360, 400, 9], [60, 260, 10], [230, 400, 12], [660, 330, 10], [560, 150, 9]];
  return air.map(([x, y, r]) => fluffClump(x, y, r, 3, 3) +
    `<path d="M${x - r - 8},${y - r - 4} q-6,-8 0,-16 M${x + r + 6},${y - r} q6,-8 0,-16" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>`).join("");
}

// ---------- room ----------
function room(): string {
  let s = `<rect width="${S}" height="${S}" fill="${C.wall}"/>`;
  for (let x = 0; x < S; x += 64) s += `<rect x="${x + 22}" y="0" width="20" height="${S}" fill="${C.wallStripe}"/>`;
  // floor planks
  s += `<rect x="0" y="850" width="${S}" height="${S - 850}" fill="${C.floor}"/>`;
  for (let y = 880; y < S; y += 46) s += `<path d="M0,${y} H${S}" ${stroke(3)} opacity="0.35"/>`;
  s += `<path d="M0,850 H${S}" ${stroke(6)}/>`;
  // framed GOOD BOY rosette, the ironic wall detail, hung top-left
  s += `<g transform="translate(-640 10) rotate(-4 830 150)">
    <rect x="740" y="70" width="180" height="170" rx="6" fill="#7a4a26" ${stroke(6)}/>
    <rect x="760" y="90" width="140" height="130" fill="${C.paper}" ${stroke(3)}/>
    <path d="M808,160 L792,214 L812,202 L824,222 L830,166 Z M852,160 L868,214 L848,202 L836,222 L830,166 Z" fill="${C.blue}" ${stroke(3)}/>
    <circle cx="830" cy="148" r="34" fill="${C.blue}" ${stroke(4)}/>
    <circle cx="830" cy="148" r="22" fill="#f4c542" ${stroke(3)}/>
    <text x="830" y="118" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="17" text-anchor="middle" fill="${INK}">GOOD BOY</text>
    <text x="830" y="155" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="18" text-anchor="middle" fill="${INK}">#1</text>
  </g>`;
  s += fluffClump(268, 236, 17, 4, 3);
  // top-right: a portrait of the cushion as it was this morning, plump and whole
  s += `<g transform="rotate(5 830 150)">
    <rect x="730" y="66" width="200" height="164" rx="6" fill="#7a4a26" ${stroke(6)}/>
    <rect x="750" y="86" width="160" height="124" fill="#dff0ee" ${stroke(3)}/>
    <path d="${smooth([[770, 128], [830, 112], [890, 128], [896, 168], [890, 196], [830, 186], [770, 196], [764, 168]])}" fill="${C.cushion}" ${stroke(5)}/>
    <path d="M772,130 Q830,148 888,130" fill="none" stroke="${C.cushionDark}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="830" cy="158" r="6" fill="${C.cushionDark}" ${stroke(3)}/>
    <path d="M780,104 l6,-8 l6,8 l-6,8 Z M884,102 l5,-7 l5,7 l-5,7 Z" fill="#f4c542" ${stroke(2)}/>
  </g>`;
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
  // limp and lumpy now that it is empty
  const cover = smooth([[222, 676], [360, 690], [512, 672], [660, 692], [806, 674], [822, 730], [800, 790], [640, 800], [512, 786], [380, 802], [230, 790], [206, 730]]);
  let s = `<path d="${cover}" fill="${C.cushion}" ${stroke(8)}/>`;
  // slack wrinkles
  for (const d of ["M250,712 q40,-14 80,4", "M290,760 q36,12 70,-6", "M420,770 q30,-16 64,2", "M600,770 q30,10 52,-8"]) s += `<path d="${d}" fill="none" stroke="${C.cushionDark}" stroke-width="6" stroke-linecap="round"/>`;
  // piping along the top edge, snapped
  s += `<path d="M232,684 Q360,700 470,684" fill="none" stroke="${C.cushionDark}" stroke-width="9" stroke-linecap="round"/>`;
  // the burst seam: a jagged dark mouth along the front right
  let tear = "M640,768";
  for (let x = 652; x <= 800; x += 14) tear += ` L${x},${(x / 14) % 2 < 1 ? 756 : 782}`;
  s += `<path d="${tear} L790,800 Q720,812 648,796 Z" fill="#5a1f19" ${stroke(5)}/>`;
  // loose threads dangling from the tear
  s += `<path d="M660,796 q-6,20 4,34 M700,804 q8,18 -2,30" fill="none" stroke="${C.cushionDark}" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}

function lawTag(): string {
  // the one thing in the room that is pristine, still sewn into the cushion's seam
  return `<path d="M214,812 L244,806 L246,772 L222,770 Z" fill="${C.paper}" ${stroke(5)}/>
  <path d="M220,780 L244,780" stroke="${INK}" stroke-width="3" stroke-dasharray="4 4"/>
  <g transform="rotate(-7 300 800)">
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
/** Points along a→b with alternating outward bumps: smoothed, they read as feathered fur. */
function fringe(a: P, b: P, n: number, depth: number): P[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = dy / len, ny = -dx / len;
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = i % 2 === 1 ? depth * between(0.7, 1.2) : 0;
    pts.push([a[0] + dx * t + nx * k, a[1] + dy * t + ny * k]);
  }
  return pts;
}

/** Short curved fur strokes scattered inside a region, for golden-retriever texture. */
function furStrokes(cx: number, cy: number, rx: number, ry: number, n: number, colour: string): string {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = cx + between(-rx, rx), y = cy + between(-ry, ry);
    s += `<path d="M${f(x)},${f(y)} q${f(between(4, 9))},${f(between(8, 14))} ${f(between(0, 5))},${f(between(18, 26))}" fill="none" stroke="${colour}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  return s;
}

/** The parts of the dog that sit behind the fluff it has settled into. */
function dogBack(): string {
  let s = "";
  // haunches
  for (const x of [398, 626]) s += `<path d="${furBlob(x, 700, 108, 72, 10, 0.07)}" fill="${C.gold}" ${stroke(7)}/>`;
  s += furStrokes(330, 690, 30, 20, 3, C.goldDark) + furStrokes(694, 690, 30, 20, 3, C.goldDark);
  // body, chest puffed out with pride
  s += `<path d="${smooth([[452, 418], [572, 418], [642, 520], [668, 650], [622, 744], [512, 756], [402, 744], [356, 650], [382, 520]])}" fill="${C.gold}" ${stroke(8)}/>`;
  s += furStrokes(410, 560, 18, 60, 4, C.goldDark) + furStrokes(614, 560, 18, 60, 4, C.goldDark);
  // the golden ruff: a feathered cream bib flowing from the chin down the chest
  const ruff: P[] = [[440, 430], [584, 430], ...fringe([600, 470], [560, 680], 9, 14), [512, 712], ...fringe([464, 680], [424, 470], 9, 14)];
  s += `<path d="${smooth(ruff)}" fill="${C.cream}" ${stroke(5)}/>`;
  for (let y = 480; y < 670; y += 38) s += `<path d="M${490 + (y % 3) * 6},${y} q10,12 4,26 M${534 - (y % 3) * 6},${y + 16} q-10,12 -4,26" fill="none" stroke="#e7c27a" stroke-width="4" stroke-linecap="round"/>`;
  return s;
}

/** Front legs, tail, head, collar and the evidence: drawn over the fluff. */
function dogFront(): string {
  let s = "";
  // plume tail laid across the cushion, still wagging, a tuft of evidence caught in it
  const tail: P[] = [[630, 700], [700, 676], [776, 664], [838, 676], ...fringe([846, 700], [700, 734], 9, 15), [632, 736]];
  s += `<path d="${smooth(tail)}" fill="${C.gold}" ${stroke(7)}/>`;
  s += `<path d="M660,712 Q740,694 820,690" fill="none" stroke="${C.goldDark}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M862,650 q12,-8 8,-22 M872,690 q16,0 20,-14" fill="none" ${stroke(4)}/>`;
  s += fluffClump(812, 680, 17, 4, 3);
  // front legs, tapering, feathered at the back, big paws planted on the evidence
  for (const [x, side] of [[468, -1], [556, 1]] as [number, number][]) {
    s += `<path d="M${x - 28},590 L${x + 28},590 L${x + 24},742 L${x - 24},742 Z" fill="${C.gold}" ${stroke(7)}/>`;
    s += `<path d="M${x - 6 * side},620 q${-6 * side},30 0,60" fill="none" stroke="${C.goldDark}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<ellipse cx="${x}" cy="752" rx="42" ry="22" fill="${C.gold}" ${stroke(7)}/>`;
    s += `<path d="M${x - 14},744 v16 M${x},742 v18 M${x + 14},744 v16" ${stroke(4)}/>`;
  }
  // head group: chin up, tilted, utterly serene
  s += `<g transform="rotate(-11 512 330) translate(0 -8)">`;
  // long ears with wavy feathered fringes, hanging behind the cheeks
  const earL: P[] = [[426, 250], [384, 278], [360, 340], ...fringe([352, 400], [420, 452], 7, -14), [436, 380], [446, 300]];
  const earR: P[] = [[598, 250], [640, 278], [664, 340], ...fringe([672, 400], [604, 452], 7, 14), [588, 380], [578, 300]];
  s += `<path d="${smooth(earL)}" fill="${C.goldDark}" ${stroke(7)}/>`;
  s += `<path d="${smooth(earR)}" fill="${C.goldDark}" ${stroke(7)}/>`;
  s += `<path d="M392,320 q-10,40 4,90 M632,320 q10,40 -4,90" fill="none" stroke="#a86a1c" stroke-width="4" stroke-linecap="round"/>`;
  // skull with a tufty crown and fluffy cheeks
  const skull: P[] = [...fringe([440, 214], [584, 214], 6, 10), [604, 240], [622, 292], ...fringe([618, 330], [560, 396], 5, 9), [512, 404], ...fringe([464, 396], [406, 330], 5, 9), [402, 292], [420, 240]];
  s += `<path d="${smooth(skull)}" fill="${C.gold}" ${stroke(8)}/>`;
  s += furStrokes(512, 236, 50, 6, 4, C.goldDark);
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

// The whole dog drawn a size up from where its paws rest: chest out, filling the frame with pride.
const PROUD = "translate(512 760) scale(1.08) translate(-512 -760)";

export function buildScene(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
${room()}
${sofa()}
${cushion()}
${seatDrift()}
<g transform="${PROUD}">${dogBack()}</g>
${frontDrift()}
<g transform="${PROUD}">${dogFront()}</g>
${floorDrift()}
${airborne()}
${lawTag()}
</svg>`;
}
