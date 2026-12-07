// Climate Code (/work/climate-code/): the words of the explorer, one entry per chapter, in reading order.
// The page renders these into the left column; src/assets/climate-code/cc.js gives each chapter its map
// (by `id`), its controls and its readout. `day` is the Resilience Stack day the chapter is built from.
// `kind`: world = a country layer, city = a layer of the 150 m grid (city.js), place = a live tool for one
// point. A chapter with no `day` is new to the explorer; `tag` names what it draws on. `act` opens one of
// the five parts of the story (why here, what is here, where it fails, what if, one building).
// COPY: first pass 2026-10-13; question, lead and the newer chapters drafted 2026-10-15; editorial rewrite
// 2026-12-07 (chapter headings from his brief, texts rewritten in the first person, measured vs modelled
// kept explicit). Still his to edit.
// `data` (city and place chapters): what the chapter's numbers rest on, shown under it. res and date, then
// each input under how far to trust it: measured, modelled or assumed. `proxy` says plainly what a
// number stands in for. Facts, not copy: keep them true to city.js / place.js when either changes.
module.exports = {
  title: "Climate Code",
  question: "How do a city's resource systems depend on one another, and how much of that can we read from open data?",
  lead: "In May and June 2026 I built one small tool a day, sixteen in all, each taking a public climate or energy dataset and trying to make it readable. Somewhere along the way they stopped being separate. Heat depends on what the ground is covered with, flooding on where the valleys run, food on both. So I put them together as one explorer. It starts with countries, then reads a single city as a grid of 150 m cells, and ends with one building. Most of what it shows is modelled or estimated from open data, and every chapter says which parts are measured and which are assumed. It is a way of looking at a city, not a validated model of one.",
  how: "Scroll to move through the chapters. Click a country to carry it through the first four; search a city, or drag the square, for the rest.",
  chapters: [
    { id: "heat", n: "01", name: "heat", day: "05", kind: "world", act: "why here",
      q: "Understanding exposure to extreme heat",
      text: "The number of days a year the capital felt hotter than 35 °C, averaged over 2018–22. The slider warms the whole map by a degree at a time. The count climbs fastest in the places where it is already high." },
    { id: "water", n: "02", name: "water", day: "03", kind: "world",
      q: "How much water do we consume relative to what is replenished?",
      text: "What a country withdraws each year, as a share of the freshwater that renews in that year. Past 40% is considered high stress. Past 100%, a country is drawing down its aquifers, or rivers it shares with its neighbours. In almost every country, agriculture takes the largest share." },
    { id: "coast", n: "03", name: "coast", day: "06", kind: "world",
      q: "Population exposure to sea-level rise",
      text: "The share of each country's people living below the sea level projected for 2100, under each emissions pathway, with land subsidence added. Only fifty-seven countries have published estimates. A blank country means there is no estimate, which is different from there being no risk." },
    { id: "poly", n: "04", name: "all at once", day: "10", kind: "world",
      q: "Understanding climate risks together",
      text: "I ranked every country against every other on seven things (energy, water, food, air, heat, economy and carbon) and combined the ranks into one score. Darker is less resilient. It is a crude composite, and it can say which countries are exposed but not where, within them, anything should happen. That question needs a smaller scale, so the rest of the explorer zooms in to one city." },

    { id: "c-water", n: "05", name: "the ground", day: "15", kind: "city", act: "what is here",
      q: "Understanding the topography and hydrology of a city",
      text: "From here on the explorer reads one city as a grid of 150 m cells, with one number per cell for each system. Drag the square anywhere, or pull its corner to read a larger area. I start with the ground, the way Ian McHarg did. The contours show its shape and the blue lines its valleys, where rain goes whether or not a drain has been built. Pour the wettest day of the last five years over it and the darker tiles are where the water would gather. The where not to build view stacks McHarg's reasons for leaving ground open.",
      data: { res: "150 m cells · elevation 30 m · rain about 25 km", date: "srtm 2000 · era5 2019–23 · openstreetmap as mapped today", measured: "elevation (srtm); drains, lakes and land cover as mapped in openstreetmap", modelled: "rain (era5 reanalysis); drainage lines and where water pools", assumed: "the share of rain each surface sheds (95% roof, 90% road, 15% park, 45% bare ground)" } },
    { id: "c-build", n: "06", name: "buildings", kind: "city", tag: "floor area",
      q: "Built form and density",
      text: "A building's footprint times its number of floors gives its floor area, and floor area over the area of the cell gives the cell's floor area ratio. Most of the later chapters lean on this number, so it is worth knowing how rough it is (see the note below). The other views show land use, and local climate zones, a classification of how much heat a type of built form tends to hold.",
      data: { res: "150 m cells", date: "openstreetmap as mapped today", measured: "footprints and land use as mapped in openstreetmap", assumed: "floors from height over 3.2 m; one floor where no height is mapped", proxy: "Floor area is an estimate. It rests on OpenStreetMap heights, which are missing for most buildings in many cities; there every building counts as one floor, so floor area and density read low." } },
    { id: "c-street", n: "07", name: "streets", kind: "city", tag: "space syntax",
      q: "Understanding the spatial configuration of streets",
      text: "Space syntax measures a street network by how much a route turns rather than how far it goes, on the observation that people tend to take the way with the fewest changes of direction, and that shops and crowds tend to follow them. The heaviest lines here are the through-routes most journeys would pass along. Integration shows the streets from which everything else is easiest to reach.",
      data: { res: "every street segment, summed to 150 m cells", date: "openstreetmap as mapped today", measured: "the street network as mapped in openstreetmap", modelled: "choice and integration (angular segment analysis)" } },
    { id: "c-move", n: "08", name: "mobility", kind: "city", tag: "walk time",
      q: "Accessibility to public transport",
      text: "Walking minutes from every cell to the nearest bus stop, train or metro station. A common rule of thumb is that people will walk about five minutes to a bus, and that past ten most of them will look for another way. The walk time here is a straight line stretched for the street detour, not a route along the actual network.",
      data: { res: "150 m cells", date: "openstreetmap as mapped today", measured: "stops and stations as mapped in openstreetmap", assumed: "walk time: straight line × 1.3 for the street detour, at 4.8 km/h" } },
    { id: "c-energy", n: "09", name: "energy", day: "02 + 14", kind: "city",
      q: "Balancing local energy production and consumption",
      text: "What the roofs in each cell could generate, under the sunlight NASA's satellite record gives for this point, set against the electricity the floors beneath them might use. Low, spread-out cells can produce more than they need; tall, dense ones cannot. Both sides are estimates, and consumption especially is an assumption, so the slider lets you change what a square metre of floor uses and see how the balance moves.",
      data: { res: "150 m cells · sun about 50 km", date: "nasa power 2020–23 · openstreetmap as mapped today", measured: "roof area as mapped in openstreetmap", modelled: "sun at the ground (nasa power, from satellite)", assumed: "60% of a roof usable, 20% efficient panels, 0.8 performance ratio, no shade; electricity per m² of floor", proxy: "Electricity use is not metered. It is an assumed 50, 100 or 200 kWh a square metre of floor a year, times a floor area that is itself an estimate (see buildings)." } },
    { id: "c-heat", n: "10", name: "heat", day: "01 + 16", kind: "city",
      q: "The relationship between land cover and heat",
      text: "Roofs and asphalt hold the day's heat into the night; trees and water let it go. Each tile weighs what is built and paved against what is green and wet. It is an index of land cover, not a temperature. Below the map are this week's forecast for the place, the dangerous days in a typical year, and how far each block is from shade or water.",
      data: { res: "150 m cells · forecast and climate about 25 km", date: "openstreetmap as mapped today · this week's forecast · era5 2019–23", measured: "built, paved, green and water cover as mapped in openstreetmap", modelled: "the forecast; a normal year's dangerous days (era5 reanalysis)", proxy: "The heat tiles are not a temperature. They weigh what is built and paved against what is green and wet, 0 to 100. No satellite land-surface temperature is used yet." } },

    { id: "c-people", n: "11", name: "who is exposed", kind: "city", tag: "meta hrsl", act: "where it fails",
      q: "Understanding population exposure",
      text: "Everything up to here describes the city's form. A risk only matters where people are. Meta's population grid estimates how many people live in each cell, and four conditions from the earlier chapters are stacked on it: a valley floor, the hottest blocks, too few daily needs within a short walk, and no public transport nearby.",
      data: { res: "30 m, summed to 150 m cells", date: "meta hrsl v1.5, 2020", modelled: "people per cell (census counts spread over buildings detected from satellite images); the four risks, from the chapters before" } },
    { id: "c-food", n: "12", name: "food", day: "04 + 13", kind: "city",
      q: "Exploring possibilities for urban food production",
      text: "The valley floors that flood a house are often the best ground a city has for growing: deeper soil, and water that arrives on its own. Could the same ground manage stormwater, grow food and cool the blocks around it? This chapter adds the open green and the low roofs, assumes half of each is planted, and estimates how many people that could keep in vegetables. Then it asks how far the walk is to buy them.",
      data: { res: "150 m cells", date: "openstreetmap as mapped today · srtm 2000", measured: "fields, green, roofs and shops as mapped in openstreetmap", modelled: "valley floors (srtm drainage)", assumed: "half of each kind planted, 3 kg of vegetables a m² a year, 300 g a person a day (icmr-nin)", proxy: "The food figures are what the ground could grow under these assumptions, not what it grows or what the city eats. Shops undercount street vendors and weekly markets." } },
    { id: "p-crop", n: "13", name: "the field", day: "13", kind: "place",
      q: "How might a changing climate affect what we grow?",
      text: "Twenty-five crops, scored against the climate of this place today and against one high-resolution climate model for 2030 and 2040. A falling score suggests a crop is moving out of its comfortable range here. It is one model on one pathway, so it shows a direction rather than a forecast.",
      data: { res: "one point · about 25 km", date: "era5 2019–23 · projections for 2030 and 2040", modelled: "today's climate (era5 reanalysis); the future from one climate model (ec-earth3p-hr) on one high-emissions pathway", assumed: "each crop's climate envelope (day 13)", proxy: "One model and one pathway, so read the 2030 and 2040 scores as a direction, not a range." } },

    { id: "c-near", n: "14", name: "one more of something", kind: "city", tag: "proximity", act: "what if",
      q: "Accessibility to everyday resources and services",
      text: "One way to read a district is by three numbers: density, diversity and proximity. Here each tile's shade counts how many of eight daily needs are within five minutes on foot: fresh food, a clinic, a school, a bus or train, a park, shops, somewhere to eat and a civic place. Then you can ask where one more of something would help the most cells.",
      data: { res: "150 m cells", date: "openstreetmap as mapped today", measured: "points of interest as mapped in openstreetmap", assumed: "five minutes on foot, by the walk time of the mobility chapter" } },
    { id: "c-park", n: "15", name: "one park", kind: "city", tag: "mcharg + bowler",
      q: "Understanding the effects of a spatial intervention",
      text: "Here the relationships between systems become something to try out. Turn one cell into a park and three numbers change together: the people living in the hottest blocks, the cells where rain pools, and the people with a park within a short walk. Set against them is the floor area the park takes up. The grid can suggest a cell, or you can place one anywhere. The effects are rule-of-thumb estimates from the chapters before, not a simulation.",
      data: { res: "150 m cells", date: "as the chapters it draws on", modelled: "heat, runoff and reach, from the chapters before", assumed: "a park cools its neighbours one cell out by 5 points of the heat index (after bowler et al., 2010); the three gains weighed equally" } },

    { id: "p-home", n: "16", name: "one building", day: "02 + 14 + 15", kind: "city", act: "one building",
      q: "Resource management at the scale of a building",
      text: "Click any cell to read a typical building in it: its roof, the rain that falls on it, its heat, the ground under it. Below are three calculators: what solar panels on that roof could generate, how much of the household's water the roof could collect, and how close the building could come to meeting its own needs.",
      data: { res: "one cell's typical building", date: "nasa power 2020–23 · era5 2019–23 · openstreetmap as mapped today", measured: "roof area as mapped", modelled: "sun and rain at the point", assumed: "a typical building: the cell's roofs averaged; the calculators' household and panel figures" } },
  ],
};
