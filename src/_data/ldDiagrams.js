// Accounting for Loss and Damage: the diagrams drawn for this page, as SVG built from data.
// None of these is in the published report. What each is drawn from is in docs/loss-and-damage-sources.md.
// Colours come from ld.css (classes), so the drawings follow the light and dark themes.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const r1 = (n) => Math.round(n * 10) / 10;
const wrap = (s, n) => {
  const out = []; let line = "";
  for (const w of s.split(" ")) {
    if (line && (line + " " + w).length > n) { out.push(line); line = w; } else line = line ? line + " " + w : w;
  }
  if (line) out.push(line);
  return out;
};
const text = (x, y, s, cls = "t", extra = "") => `<text x="${r1(x)}" y="${r1(y)}" class="${cls}"${extra}>${esc(s)}</text>`;
const lines = (x, y, arr, cls, lh = 15, extra = "") => arr.map((s, i) => text(x, y + i * lh, s, cls, extra)).join("");

// ------------------------------------------------------------------ 1. the framework
// Redrawn from "Methodology for Assessing Loss and Damage at City Level", working diagram, 21 December 2023.
function wheel() {
  const C = 400, W = 800;
  const pt = (r, a) => [C + r * Math.sin((a * Math.PI) / 180), C - r * Math.cos((a * Math.PI) / 180)];
  let n = 0, defs = "", out = "";
  // text along an arc between two angles (clockwise from the top); turned over in the lower half so it stays upright
  const arc = (r, a0, a1, s, cls) => {
    const mid = (a0 + a1) / 2, low = mid > 90 && mid < 270, id = "ldw" + n++;
    const rr = low ? r + 4.5 : r - 4.5;
    const [x0, y0] = pt(rr, low ? a1 : a0), [x1, y1] = pt(rr, low ? a0 : a1);
    defs += `<path id="${id}" d="M${r1(x0)},${r1(y0)} A${rr},${rr} 0 0 ${low ? 0 : 1} ${r1(x1)},${r1(y1)}"/>`;
    out += `<text class="${cls}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(s)}</textPath></text>`;
  };
  const ring = (r, cls = "ln") => { out += `<circle cx="${C}" cy="${C}" r="${r}" class="${cls}"/>`; };
  const spoke = (a, ra, rb, cls = "ln") => { const [x0, y0] = pt(ra, a), [x1, y1] = pt(rb, a); out += `<path d="M${r1(x0)},${r1(y0)} L${r1(x1)},${r1(y1)}" class="${cls}"/>`; };

  const R = { core: 70, haz: 122, loss: 164, how: 212, item: 304, out: 346 };
  out += `<circle cx="${C}" cy="${C}" r="${R.core}" class="fill-i"/>`;
  out += lines(C, C - 16, ["Loss and damage", "at city", "level"], "w", 19, ' text-anchor="middle"');
  [R.haz, R.loss, R.how, R.item].forEach((r) => ring(r));
  ring(R.out, "ln dash");
  [["Coastal flooding", 0], ["Drought", 90], ["Riverine flooding", 180], ["Extreme heat", 270]].forEach(([s, a]) => {
    arc((R.core + R.haz) / 2, a - 42, a + 42, s, "t");
    spoke(a + 45, R.core + 2, R.haz, "ln dash");
  });
  arc((R.haz + R.loss) / 2, -80, 80, "Economic losses", "t b");
  arc((R.haz + R.loss) / 2, 100, 260, "Non-economic losses", "t b i");
  spoke(90, R.haz, R.loss); spoke(270, R.haz, R.loss);
  // four ways of looking and what each brings in, with the line breaks of the working diagram
  const quads = [
    [270, "Inter-disciplinary", [["Economic /", "social"], ["Climate adaptation /", "mitigation"], ["Climate", "finance"]]],
    [0, "Inter-sectoral", [["Urban", "planning"], "Infrastructure", "Housing", "Slums", ["Built / cultural", "heritage"]]],
    [90, "Multi-stakeholder", [["NGOs, CSOs, private sector,", "local communities"], ["City", "govt."], ["State", "govt."], "UNEP-CCC"]],
    [180, "Multi-scalar", ["Ward", "City", "District", "State", "National", "Global"]],
  ];
  const rm = (R.how + R.item) / 2;
  quads.forEach(([a0, name, items]) => {
    spoke(a0, R.loss, R.item);
    arc((R.loss + R.how) / 2, a0 + 6, a0 + 84, name, "t b");
    const wts = items.map((s) => (Array.isArray(s) ? Math.max(s[0].length, s[1].length) : s.length) + 6), tot = wts.reduce((a, b) => a + b, 0);
    let a = a0;
    items.forEach((s, i) => {
      const span = (90 * wts[i]) / tot, low = a + span / 2 > 90 && a + span / 2 < 270;
      if (i) spoke(a, R.how, R.item, "ln dash");
      if (Array.isArray(s)) { arc(rm + (low ? -10 : 10), a, a + span, s[0], "s"); arc(rm + (low ? 10 : -10), a, a + span, s[1], "s"); }
      else arc(rm, a, a + span, s, "s");
      a += span;
    });
  });
  arc(R.out - 21, -72, 72, "Methodology for assessing loss and damage at city level", "k");
  arc(R.out - 21, 118, 242, "Loss and damage management plan", "k");
  return `<svg class="dg dg-wheel" viewBox="40 40 ${W - 80} ${W - 80}" role="img" aria-label="The study's framework as rings. At the centre, loss and damage at city level. Around it four hazards: coastal flooding, drought, riverine flooding, extreme heat. Then economic and non-economic losses. Then four ways of looking: inter-disciplinary, inter-sectoral, multi-stakeholder and multi-scalar, each with what it brings in."><defs>${defs}</defs>${out}</svg>`;
}

// ------------------------------------------------------------------ 2. two livelihoods, three places
// Places are plotted at their coordinates. The coast is drawn through the coordinates of coastal towns.
function region() {
  const W = 1200, L0 = 67.9, L1 = 88.6, B0 = 17.6, B1 = 24.7;
  const k = Math.cos((21 * Math.PI) / 180), sc = W / ((L1 - L0) * k), H = Math.round((B1 - B0) * sc);
  const P = ([lon, lat]) => [r1((lon - L0) * k * sc), r1((B1 - lat) * sc)];
  const west = [[68.2, 23.9], [68.72, 23.22], [69.35, 22.83], [69.72, 22.84], [70.22, 23.03], [70.45, 22.96], [70.3, 22.7], [70.05, 22.55], [69.08, 22.47], [68.97, 22.24], [69.6, 21.64], [70.11, 21.12], [70.37, 20.9], [70.98, 20.71], [71.37, 20.87], [71.76, 21.08], [72.1, 21.2], [72.28, 21.68], [72.15, 21.77], [72.3, 22.2], [72.62, 22.3], [72.58, 21.7], [72.65, 21.1], [72.8, 20.89], [72.9, 20.6], [72.83, 20.4], [72.71, 19.97], [72.82, 18.93], [72.87, 18.64], [73.05, 17.6]];
  const east = [[83.2, 17.6], [83.3, 17.7], [84.12, 18.34], [84.9, 19.26], [85.5, 19.68], [85.83, 19.8], [86.68, 20.27], [86.95, 20.78], [87.02, 21.45], [87.52, 21.63], [88.1, 21.65], [88.6, 21.75]];
  const path = (pts) => pts.map((p, i) => (i ? "L" : "M") + P(p).join(",")).join(" ");
  const land = path(west) + " " + east.map((p) => "L" + P(p).join(",")).join(" ") + ` L${W},0 L${P([68.2, 24.7])[0]},0 Z`;
  const AHD = [72.57, 23.03], SRT = [72.83, 21.17], ODI = [84.4, 20.3];
  const VIA = [[72.93, 21.4], [72.93, 22.56], [72.86, 22.69], [72.68, 22.75]];      // Kim, Anand, Nadiad, Kheda: the places named along the route on the storyboard
  const [ax, ay] = P(AHD), [sx, sy] = P(SRT), [ox, oy] = P(ODI), rO = r1(1.55 * sc);
  let o = `<path d="${land}" class="land"/><path d="${path(west)}" class="ln"/><path d="${path(east)}" class="ln"/>`;
  for (let lon = 70; lon <= 88; lon += 6) { const [x] = P([lon, B0]); o += `<path d="M${x},${H - 7} v7" class="ln"/>` + text(x + 5, H - 3, lon + "°E", "s m"); }
  for (let lat = 20; lat <= 24; lat += 2) { const [, y] = P([L0, lat]); o += `<path d="M0,${y} h7" class="ln"/>` + text(11, y + 4, lat + "°N", "s m"); }
  o += text(P([69.0, 19.6])[0], P([69.0, 19.6])[1], "Arabian Sea", "s m it") + text(P([86.2, 18.6])[0], P([86.2, 18.6])[1], "Bay of Bengal", "s m it");
  o += `<circle cx="${ox}" cy="${oy}" r="${rO}" class="ln-i dash zone"/>`;
  o += text(ox - 30, oy - 2, "Odisha", "t b i") + lines(ox - 30, oy + 15, ["farm incomes falling,", "climate stress"], "s m", 14);
  // people: Odisha to Surat
  const mx = (ox + sx) / 2, my = Math.min(oy, sy) - 86;
  o += `<path d="M${r1(ox - rO)},${oy} Q${r1(mx)},${r1(my)} ${sx + 13},${sy - 3}" class="ln-i flow" marker-end="url(#ldr-a)"/>`;
  o += text(mx - 20, my + 30, "people", "k i") + text(mx - 20, my + 47, "migrant workers for the powerlooms", "s i");
  // material: Surat to Ahmedabad, through the places the storyboard names
  o += `<path d="M${sx},${sy - 9} ${VIA.map((v) => "L" + P(v).join(",")).join(" ")} L${ax + 3},${ay + 10}" class="ln-h flow" marker-end="url(#ldr-b)"/>`;
  VIA.forEach((v) => { const [x, y] = P(v); o += `<circle cx="${x}" cy="${y}" r="2.2" class="fill-h"/>`; });
  const ly = (sy + ay) / 2;
  o += text(sx + 30, ly - 12, "material", "k h") + lines(sx + 30, ly + 5, ["silk and textile waste, about 230 km,", "by Kim, Anand, Nadiad and Kheda"], "s h", 14);
  o += `<circle cx="${sx}" cy="${sy}" r="6" class="fill-i"/>` + text(sx + 14, sy + 18, "Surat", "t b") + lines(sx + 14, sy + 34, ["powerlooms; Mina Nagar,", "where the workers live"], "s m", 14);
  o += `<circle cx="${ax}" cy="${ay}" r="6" class="fill-i"/>` + text(ax + 14, ay - 8, "Ahmedabad", "t b") + lines(ax + 14, ay + 8, ["Vatva: Rajbhoi women", "make rope from the waste"], "s m", 14);
  const km = (200 / 111.32) * sc, bx = W - km - 30, by = H - 26;
  o += `<path d="M${r1(bx)},${by} h${r1(km)} M${r1(bx)},${by - 4} v8 M${r1(bx + km)},${by - 4} v8" class="ln"/>` + text(bx, by - 9, "200 km", "s m");
  return `<svg class="dg dg-region" viewBox="0 0 ${W} ${H}" role="img" aria-label="A band of India from Gujarat to Odisha. A line of people runs west from Odisha to Surat, where migrants work the powerlooms. A line of material runs north from Surat to Ahmedabad, about 230 km, where Rajbhoi women in Vatva make rope from textile waste."><defs><marker id="ldr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1 L9,5 L0,9" class="ln-i" fill="none"/></marker><marker id="ldr-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1 L9,5 L0,9" class="ln-h" fill="none"/></marker></defs>${o}</svg>`;
}

// ------------------------------------------------------------------ 3. how a hazard moves through the city
// Each entry: [what the fragility statement of Table 11 (Ahmedabad) says, shortened; the exposure figure the same row
// records, or null for the table's NA; the outcomes the statement names, as indexes into OUTCOMES].
const OUTCOMES = ["Health", "Work and income", "Water and ground", "Getting around", "Emergency response"];
const SYSTEMS = [
  { n: "People",
    h: ["thermal discomfort, heat stroke, lower productivity", "72.1% of the population, 5.1 million", [0, 1]],
    f: ["waterlogging reaches the homes and work of the urban poor", "9.5% of the population; 166 flood points", [0, 1]] },
  { n: "Water supply",
    h: ["demand rises and more groundwater is drawn", null, [2]],
    f: ["weak stretches of the network are breached", "28 of 245 distribution stations", [0]] },
  { n: "Wastewater",
    h: ["sewage disposed in open drains decomposes faster", null, [0]],
    f: ["compromised sewers overflow; treatment is disrupted", "10.9% of sewage pumping stations", [0, 2]] },
  { n: "Solid waste",
    h: ["faster decomposition, risk of landfill fire, heat stress for workers", "770 workers at dump and recovery sites", [0, 1]],
    f: ["drains block; leachate leaves the open dump", "2 recovery facilities; 650 workers", [2, 0]] },
  { n: "Transport",
    h: ["commuters wait and ride in the heat; more turn to private vehicles", "117 BRTS stations, 58.5%", [0, 3]],
    f: ["waterlogged roads cut connectivity", "56 BRTS stations, 28%; 19 major junctions", [3, 4]] },
  { n: "Energy",
    h: ["cooling and water pumping raise electricity use", null, []],
    f: ["damage brings outages; pumping out water adds demand", null, [4]] },
  { n: "Health services",
    h: ["heat stroke, heat stress, heart disease", "81 heat strokes, 7 deaths in 2022", [0]],
    f: ["water- and vector-borne disease in congested settlements", "31.3% of hospitals; 63,824 cases in 2021", [0]] },
  { n: "Emergency services",
    h: ["more fire emergencies", "37.4% of fire calls come in summer", [4]],
    f: ["access is cut during heavy rain", "5 fire stations, 25%", [4]] },
  { n: "Housing",
    h: [null, null, []],
    f: ["homes waterlogged; work and school days lost", "76.8% of 214 surveyed households in five years", [1]] },
];

// Laid out as a table read left to right: the system, what the table says each hazard does to it, and a grid of
// what that reaches. A mark in the grid is a destination the statement names; there are no connecting lines.
function cascade() {
  const W = 1200, top = 92, rh = 78, H = top + SYSTEMS.length * rh + 58;
  const xN = 0, xT = 176, xF = 500, xM = 838, cw = 72;               // name, heat, rainfall, first grid column
  const cx = (k) => xM + cw / 2 + k * cw, xE = xM + cw * OUTCOMES.length;
  const HEADS = [["Health"], ["Work and", "income"], ["Water and", "ground"], ["Getting", "around"], ["Emergency", "response"]];
  let o = "";
  o += text(xN, 34, "system", "k") + text(xT, 34, "under extreme heat", "k h") + text(xF, 34, "under extreme rainfall", "k i") + text(xM + 6, 16, "what it reaches", "k");
  HEADS.forEach((h, k) => { o += lines(cx(k), h.length > 1 ? 36 : 50, h, "s t", 14, ' text-anchor="middle"'); });
  o += `<path d="M${xN},62 H${xT - 24}" class="ln"/><path d="M${xT},62 H${xF - 28}" class="ln-h rule"/><path d="M${xF},62 H${xM - 28}" class="ln-i rule"/><path d="M${xM},62 H${xE}" class="ln"/>`;
  for (let k = 0; k <= OUTCOMES.length; k++) o += `<path d="M${xM + k * cw},62 V${top + SYSTEMS.length * rh - 14}" class="ln faint"/>`;
  SYSTEMS.forEach((s, i) => {
    const y = top + i * rh, cy = y + 22;
    if (i) o += `<path d="M${xN},${y - 14} H${xE}" class="ln faint"/>`;
    o += text(xN, cy + 4, s.n, "t b");
    [[s.h, xT, "h"], [s.f, xF, "i"]].forEach(([d, x, c]) => {
      if (!d[0]) { o += text(x, cy + 4, "nothing recorded", "s m it"); return; }
      const ls = wrap(d[0], 46);
      o += lines(x, cy - (ls.length > 1 ? 5 : -4), ls, "s " + c, 14);
      o += text(x, cy + 27, d[1] || "no figure in the table", d[1] ? "s t" : "s m it");
    });
    OUTCOMES.forEach((_, k) => {
      const h = s.h[2].includes(k), f = s.f[2].includes(k);
      if (h) o += `<circle cx="${cx(k) - 8}" cy="${cy + 6}" r="5" class="fill-h"/>`;
      if (f) o += `<circle cx="${cx(k) + 8}" cy="${cy + 6}" r="5" class="fill-i"/>`;
    });
  });
  const ky = H - 14;
  o += `<path d="M${xN},${ky - 26} H${xE}" class="ln"/>`;
  o += text(xN, ky, "and back again: more built-up area deepens the heat island; more paved ground sheds more water.", "s m it");
  o += `<circle cx="${xM + 12}" cy="${ky - 4}" r="5" class="fill-h"/>` + text(xM + 24, ky, "under heat", "s m") + `<circle cx="${xM + 118}" cy="${ky - 4}" r="5" class="fill-i"/>` + text(xM + 130, ky, "under rainfall", "s m");
  return `<svg class="dg dg-cascade" viewBox="0 0 ${W} ${H}" role="img" aria-label="A table of nine urban systems of Ahmedabad. For each, what the report says extreme heat and extreme rainfall do to it and the figure it records, and marks showing what that reaches: health, work and income, water and ground, getting around, emergency response.">${o}</svg>`;
}

// ------------------------------------------------------------------ 4. how a loss becomes a record
// The steps are section 3.1.11 of the report. The notes under the line are the report's own observations
// (sections 1.1, 3.1.8 and 3.1.10 and the executive summary).
function journey() {
  const W = 1200, H = 420, y = 150;
  const steps = [
    ["A loss", "a home, wages, health, days of school", "person, household, community"],
    ["Collected", "damage data is gathered while relief is under way", "team on the ground, sized to the disaster"],
    ["Verified", "checked and uploaded to the National Disaster Information Management System", "district revenue and disaster officials"],
    ["Valued", "re-verified and priced against the Norms of Assistance, a central list", "State Disaster Management Authority"],
    ["Funded", "state disaster response fund and the state budget", "state"],
    ["If short", "a memorandum to the national fund, checked by a central team", "centre"],
  ];
  const n = steps.length, x0 = 40, dx = (W - 80 - 150) / (n - 1);
  let o = `<path d="M${x0},${y} H${x0 + dx * (n - 1)}" class="ln-i" marker-end="url(#ldj-a)"/>`;
  steps.forEach(([name, what, who], i) => {
    const x = x0 + i * dx;
    o += i === 0 ? `<circle cx="${x}" cy="${y}" r="7" class="fill-i"/>` : `<circle cx="${x}" cy="${y}" r="5" class="ring"/>`;
    o += text(x - 6, y - 78, String(i + 1).padStart(2, "0"), "k") + text(x - 6, y - 56, name, "t b");
    o += lines(x - 6, y - 38, wrap(who, 24), "s i", 13);
    o += lines(x - 6, y + 28, wrap(what, 21), "s m", 14);
  });
  // where a loss can drop out of the line
  const drops = [
    [0, "The state disaster plan does not recognise extreme heat as a hazard."],
    [1, "Only relief is given during the event. Compensation comes after."],
    [2, "City data sits with many bodies. There is no single repository."],
    [3, "Non-economic losses cannot be fully repaired or compensated with money."],
  ];
  const yd = y + 124;
  drops.forEach(([i, s]) => {
    const x = x0 + i * dx + dx * 0.8;
    o += `<path d="M${x},${y + 4} V${yd - 16}" class="ln dash"/><path d="M${x - 4},${yd - 22} l4,7 l4,-7" class="ln" fill="none"/>`;
    o += lines(x - 6, yd + 6, wrap(s, 24), "s t", 14, ' text-anchor="middle"').replace(/x="[\d.]+"/g, `x="${r1(x)}"`);
  });

  o += `<path d="M0,${H - 44} H${W}" class="ln faint"/>` + text(x0 - 6, H - 22, "three reports along the way", "k") +
    text(x0 + 220, H - 22, "rapid, 4 to 8 hours", "s t") + text(x0 + 400, H - 22, "preliminary, 7 days", "s t") + text(x0 + 580, H - 22, "detailed, 21 days", "s t");
  return `<svg class="dg dg-journey" viewBox="0 0 ${W} ${H}" role="img" aria-label="Six steps by which a loss becomes an official record in Gujarat: experienced, collected, verified by the district, valued by the state against central norms, funded from state funds, and referred to the national fund if short. Four notes mark where a loss can drop out."><defs><marker id="ldj-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,1 L9,5 L0,9" class="ln-i" fill="none"/></marker></defs>${o}</svg>`;
}

module.exports = { wheel: wheel(), region: region(), cascade: cascade(), journey: journey() };
