// /work/resilience-ai/ — the structured material behind the page's figures and explorers.
// Every entry carries `src`: where it comes from in the archive (D:\work\ResilienceAI). FS = the Bahraich field
// study of 20 Aug 2026 (section numbers), FB = the BSES feedback tracker (item numbers), WN = the BSES workshop
// notes of 29–31 Jul 2026, AAP = eGramSwaraj Approved Action Plan, Bahraich District Panchayat 2025-26.
// The full evidence register is internal (D:\work\ResilienceAI\_portfolio\02-evidence-register.md).
// Nothing here is a price, a fee, a budget or a contract figure.

// ---------------------------------------------------------------- 01 · Bahraich
const hazards = [
  { id: "flood", name: "Flood", cov: "yes",
    said: "Every year. The village surrounded, fields under water in every direction. They put it down to water released upstream, from Nepal, on top of the monsoon rain.",
    shown: "Flood depth by location, return periods of 10, 20 and 50 years, and every structure classified by risk, on a satellite map.",
    missing: "What the water is doing now. People asked whether the satellite view showed today. And the embankment at Nandwal, which the score did not know about.",
    needs: "Current flood extent, rainfall and upstream release as a live layer, and protective works as inputs to the score.",
    src: "FS §3.1, §3.10, §4, §5.1–5.2" },
  { id: "earthquake", name: "Earthquake", cov: "yes",
    said: "Mentioned, briefly. Nobody dwelt on it.",
    shown: "Covered. The platform's location list tags these villages with earthquake and flood.",
    missing: "Nothing in particular came up.",
    needs: "",
    src: "FS §4; platform screenshot 22 Sep" },
  { id: "waterlogging", name: "Waterlogging", cov: "partial",
    said: "Standing water in and around the houses, which people kept apart from the river coming in.",
    shown: "A topographic wetness layer in the parametric view.",
    missing: "Water standing in the settlement is not separated from the river's flood in what a resident or the Pradhan sees.",
    needs: "Waterlogging as its own condition, tied to drains, which the Panchayat already builds.",
    src: "FS §4; parametric screenshot; AAP (drains)" },
  { id: "heat", name: "Heat", cov: "partial",
    said: "Heat inside the house, named as something they would spend money on in its own right.",
    shown: "Temperature in the weather strip and the forecast.",
    missing: "The heat that matters here is indoors, in mud and thatch houses, not the reading for the district.",
    needs: "Heat exposure by house type.",
    src: "FS §4, §7.3" },
  { id: "storm", name: "Storm and wind", cov: "partial",
    said: "Raised next to flood, as something that keeps coming back.",
    shown: "Wind speed and direction in the forecast.",
    missing: "Wind as a reading, not as damage to thatch roofs (my reading).",
    needs: "",
    src: "FS §4" },
  { id: "crop", name: "Crop loss", cov: "partial",
    said: "Whole fields lost, more than once. The vocabulary of risk was agricultural throughout: sugarcane, yield, fields, manure, canal.",
    shown: "Land use and historical rainfall.",
    missing: "Loss counted in crop, livestock and income, which is how people count it.",
    needs: "Value at risk in crop, livestock and income, with the loans attached.",
    src: "FS §3.2, §3.11, §4" },
  { id: "wildlife", name: "Human-wildlife conflict", cov: "no",
    said: "Wolves, leopards and hyenas attacking people, children and old people named among them, and crocodiles at the water. Nobody asked. It came up on its own, in more than one conversation.",
    shown: "Nothing. It is not a hazard in the model.",
    missing: "All of it.",
    needs: "A hazard layer with advice, and verified incidence from the forest department or the district.",
    src: "FS §1, §3.5, §4, §7.3" },
  { id: "water", name: "Drinking water", cov: "no",
    said: "Contaminated drinking water, with the hand pumps as the way in during a flood. Piped supply under the Jal Jeevan Mission came up alongside.",
    shown: "Nothing.",
    missing: "Hand pumps and water sources are not on the map as things that fail.",
    needs: "Water sources mapped, and water, sanitation and health in the recovery plan.",
    src: "FS §3.11, §4" },
];

// the systems figure: nodes on a loose grid (x, y in a 1000 x 640 box) and the links between them, each with
// the field note it rests on. `k` is the kind of node.
const water = {
  nodes: [
    { id: "nepal", t: "release upstream, from Nepal", x: 70, y: 70, k: "water" },
    { id: "rain", t: "monsoon rain", x: 70, y: 170, k: "water" },
    { id: "river", t: "the Ghaghara rises", x: 250, y: 120, k: "water" },
    { id: "fields", t: "standing crop under water", x: 450, y: 70, k: "land" },
    { id: "income", t: "the year's income", x: 680, y: 70, k: "money" },
    { id: "houses", t: "kuccha houses at the water's edge", x: 450, y: 190, k: "land" },
    { id: "cattle", t: "cattle and goats", x: 450, y: 300, k: "land" },
    { id: "loan", t: "the loan for the animal", x: 680, y: 300, k: "money" },
    { id: "pumps", t: "hand pumps", x: 450, y: 410, k: "land" },
    { id: "health", t: "illness after the water", x: 680, y: 410, k: "people" },
    { id: "lanes", t: "unpaved lanes turn to mud", x: 250, y: 300, k: "land" },
    { id: "home", t: "who is at home: old people, women, children", x: 250, y: 470, k: "people" },
    { id: "away", t: "working-age men earning away", x: 70, y: 470, k: "people" },
    { id: "school", t: "school, about two months a year", x: 250, y: 580, k: "people" },
    { id: "lekhpal", t: "loss reported to the Lekhpal", x: 680, y: 190, k: "office" },
    { id: "relief", t: "relief, often not", x: 900, y: 190, k: "office" },
    { id: "funds", t: "money for works, about two years later", x: 900, y: 470, k: "office" },
    { id: "croc", t: "crocodiles at the water", x: 250, y: 30, k: "people" },
  ],
  links: [
    ["nepal", "river", "FS §3.1"], ["rain", "river", "FS §3.1"], ["river", "fields", "FS §3.2, photo log A"],
    ["fields", "income", "FS §3.2"], ["river", "houses", "FS §3.3"], ["houses", "lekhpal", "FS §3.7"],
    ["fields", "lekhpal", "FS §3.7"], ["lekhpal", "relief", "FS §3.7"], ["river", "cattle", "photo log A"],
    ["cattle", "loan", "FS §3.11"], ["river", "pumps", "FS §3.11"], ["pumps", "health", "FS §3.11"],
    ["river", "lanes", "FS §3.3"], ["lanes", "home", "FS §3.3, §3.4"], ["away", "home", "FS §3.4"],
    ["home", "school", "FS §3.11"], ["river", "croc", "FS §3.5"], ["funds", "relief", "FS §3.6"],
  ],
};

const network = {
  // proposed operating model (FS §3.8, §3.9, §5.4; customer voices slide 2). Not an existing network.
  nodes: [
    { id: "sys", t: "the platform", g: "system" },
    { id: "sec", t: "Panchayat secretary", g: "operator" }, { id: "rs", t: "Rozgar Sevak", g: "operator" },
    { id: "pradhan", t: "Pradhan", g: "operator" },
    { id: "asha", t: "ASHA and ANM", g: "node" }, { id: "teacher", t: "disaster teacher", g: "node" },
    { id: "apada", t: "Aapda Mitra", g: "node" }, { id: "vendor", t: "ration shop", g: "node" },
    { id: "hh", t: "households", g: "home" },
  ],
};

const usecases = [
  { n: 1, t: "Warning of heavy rain, by mobile message", who: "everyone, through an intermediary", ev: "The forecast was the feature people engaged with most. No warning system operates. Water released upstream gives lead time.", src: "FS §8.1, §5.2" },
  { n: 2, t: "Cut, thresh and move the crop before the rain", who: "farmers, the Pradhan", ev: "They said this themselves, unprompted, while paging through the forecast.", src: "FS §8.2, §5.2" },
  { n: 3, t: "A record behind a damage claim", who: "households, the Pradhan, the Lekhpal", ev: "Losses reach the Tehsil. The relief often does not come back.", src: "FS §8.3, §3.7" },
  { n: 4, t: "Works ranked by risk, inside the development plan", who: "the Pradhan, the secretary", ev: "Works are already approved, photographed at stages and paid against progress.", src: "FS §8.4, §3.6" },
  { n: 5, t: "Wildlife attacks, mapped, with advice", who: "households, schools", ev: "Attacks on children and old people, described more than once.", src: "FS §8.5, §3.5" },
  { n: 6, t: "Livestock, fodder and the loans on them", who: "cattle rearers", ev: "The loan stays when the animal dies.", src: "FS §8.6, §3.11" },
  { n: 7, t: "Material about their own village, for teaching", who: "the disaster teacher, health workers", ev: "An existing role. Pamphlets asked for by name.", src: "FS §8.7, §3.9" },
  { n: 8, t: "Measures linked to schemes that pay for them", who: "farmers, the Pradhan", ev: "Subsidies came up again and again.", src: "FS §8.8, §7.3" },
];

const product = {
  keep: [
    { t: "Multi-day forecast", why: "Worked through day by day and called essential.", uc: [1, 2] },
    { t: "Flood depth", why: "Understood without any explanation.", uc: [3, 4] },
    { t: "Structure-level classification", why: "A countable number of houses, something to act on.", uc: [3, 4] },
    { t: "Landmarks", why: "People find their way by temple and road junction, not address.", uc: [7] },
  ],
  fix: [
    { t: "Parametric view is hard to read", why: "Roads, landmarks and key buildings too faint to orient by.", uc: [4] },
    { t: "Hindi only partly applied", why: "Switching language changed a handful of words and left the rest in English.", uc: [7] },
    { t: "A dashboard gradient that answers no question", why: "Weather readings sat beside the map without saying anything about it.", uc: [1] },
    { t: "The calendar shown twice", why: "Opening Pulse repeated the calendar already on screen.", uc: [1] },
    { t: "Urban categories", why: "A metro station filter, offered in a village in Bahraich.", uc: [4, 7] },
    { t: "Facility data empty", why: "Schools and health centres exist on the ground and not on the map.", uc: [4, 5] },
    { t: "Did not hold up on a tablet", why: "The screen people are most likely to have in the field.", uc: [1, 3, 7] },
  ],
  build: [
    { t: "Views by role, chosen by asking what the person does", why: "A farmer, a Pradhan and a teacher need different things from the same map.", uc: [2, 4, 7] },
    { t: "Current flood extent", why: "\"Does the satellite show today?\"", uc: [1, 3] },
    { t: "Alerts by mobile message", why: "No warning system; lead time from upstream release.", uc: [1, 2] },
    { t: "Human-wildlife conflict as a hazard", why: "Absent from the model entirely.", uc: [5] },
    { t: "A damage record per structure", why: "Before the event and after it, located, to stand behind a claim.", uc: [3] },
    { t: "House type in the risk score", why: "Mud and thatch at the water's edge is close to a total loss.", uc: [3, 4] },
    { t: "Working without a signal", why: "Patchy network; households buy their own solar panels for light.", uc: [1, 3] },
    { t: "Links from measures to schemes", why: "Connects advice to the money that would pay for it.", uc: [8] },
  ],
  src: "FS §7.1–7.3, §8",
};

// ReScore: the company profile as it stood (screenshots of 21 Sep 2026) against the Gram Panchayat
const rescore = [
  { f: "Organisation type", asked: "Private (listed) · Private (unlisted) · Public", gp: "A local government: the Gram Panchayat, under the State Panchayati Raj Act", note: "None of the three options is a local government." },
  { f: "Sector", asked: "Real Estate (the nearest option on the list)", gp: "Not a sector. A Panchayat does roads, drains, drinking water, sanitation, schools and the rest at once", note: "The list is a list of industries." },
  { f: "Number of employees in your department", asked: ">500", gp: "Residents and households, by ward; plus the few people who run the Panchayat", note: "The question counts staff. What the assessment needs is the population exposed." },
  { f: "Annual turnover · share of profit from your department", asked: "Turnover in INR · profit %", gp: "Grants: XV Finance Commission (tied and untied), State Finance Commission, own funds", note: "A Panchayat has no turnover and no profit; it has allocations that arrive late." },
  { f: "Annual financial statement · sustainability report", asked: "PDF upload, by year", gp: "The Gram Panchayat Development Plan and its approved action plan, on eGramSwaraj", note: "The documents exist, in a government system, with codes." },
  { f: "Location · city", asked: "\"bahraich\" · \"lucknow\" (free text)", gp: "State → District → Block → Gram Panchayat → village, each with a Local Government Directory code", note: "Free text cannot be joined to anything." },
  { f: "Assets", asked: "Buildings and plots of a business", gp: "Embankments, drains, roads, hand pumps, schools, anganwadi, ration shop, panchayat bhawan", note: "The public assets that decide a flood's outcome were not on the list." },
  { f: "Preparedness", asked: "Business continuity, information systems, insurance", gp: "Aapda Mitra, the response roles of ASHA and ANM, pre-positioned relief kits, a bottle life jacket", note: "The answer to 'what information systems do you use' was \"project samriddhi\"." },
];

const arch = {
  // AAP: section 1 and 2, in crore rupees, planned outlay 2025-26. Public record from eGramSwaraj.
  aap: { year: "2025-26", total: 66.21, tied: 17.26, untied: 48.95,
    sectors: [["Roads", 33.49], ["Drinking water", 8.63], ["Sanitation", 8.63], ["Admin and technical support", 8.13],
              ["Water conservation", 6.10], ["Maintenance of community system", 1.13], ["Health", 0.10]],
    villages: ["Mahsi (171688)", "Chulamma (172416)", "Bisawa (171859)", "Bhoga Jot (171870)", "Tendawa Mahant (172196)"],
    src: "eGramSwaraj Approved Action Plan Report, Bahraich District Panchayat, plan year 2025-26, generated 7 Sep 2026" },
};

// ---------------------------------------------------------------- 02 · Delhi
// q: my reading of what each item asks (not the tracker's own field):
//   1 is the data correct? · 2 why is this asset at risk? · 3 what should we do? · 4 where should we invest? · 0 the interface
// u: 1 if the item depends on information only the utility holds (my reading)
const fbq = { 1: [7, 13, 24, 25, 29, 30, 31, 32, 33, 34, 35, 36, 38, 41], 2: [2, 5, 14, 17, 18, 19, 20, 27],
  3: [1, 3, 4, 10, 11, 15], 4: [6, 8, 9, 12, 43], 0: [16, 21, 22, 23, 26, 28, 37, 39, 40, 42] };
const fbu = [2, 6, 7, 13, 25, 29, 32, 33, 34, 38];

module.exports = { hazards, water, network, usecases, product, rescore, arch, fbq, fbu };
