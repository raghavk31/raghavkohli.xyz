# Accounting for Loss and Damage: source manifest

Internal note for `/work/loss-and-damage/`. It records where every picture and every piece of data on the page comes from. The page's images are made by `scripts/make-loss-and-damage.py` from two folders, both read and never written to: the supplied selection (`D:\Work\ICLEI\loss and damage`) and, for the `working` group, the project folder (`--repo=E:\ICLEI`).

Published report: *Assessing and Managing Loss and Damage: Local-level evidence to inform global-level action in Gujarat, India. Part I-A, Ex-Post Systems Analysis and Retrospective Loss and Damage Assessment.* ICLEI South Asia, 2026. Commissioned by UNEP Copenhagen Climate Centre, funded by DANIDA. Page numbers below are printed page numbers (PDF index = printed page + 18).

Every original drawing has one place on the page. The viewer opens the full file of the same drawing; nothing else is shown twice.

## 1. Original supplied visuals

| On the page | Source file | In the report | Files written |
|---|---|---|---|
| fig.01, fig.03, year panels fig.02, link preview | `maps-final-01a.png` (Ahmedabad), `maps-final-02.png` (Surat) | Maps 9–10 (pp. 35–36), Maps 11–12 (pp. 45–46) | `ahd-*`, `srt-*`, `og.jpg` |
| fig.05 | `Rajbhoi storyboard-01-01.jpg` | Fig. 10 (pp. 83–84) | `rajbhoi*` |
| fig.07 | `Surat_Loom Storyboard-01.jpg` | Fig. 11 (pp. 99–100) | `loom*` |
| fig.11 | `stakeholder mapping_loss and damage-01-01.png` | Fig. 8 (p. 71) | `levels*.png` |
| fig.12, behind "(open the original drawing)" | `stakeholder mapping-02.jpg` | Fig. 9 (p. 72) | `flood-zoom.png` |
| fig.13, homepage picture | `Climate resilient masterplan diagrams.jpg` | not in the report | `axo*`, `00.jpg` |
| fig.14 | `Climate resilient masterplan diagrams2.jpg` | not in the report | `process*` |

- City identification: the sheet with the Sabarmati is Ahmedabad; the sheet with the Tapi mouth and the coast is Surat.
- Boundaries: the keys of Maps 10 and 12 give the solid double line to the Municipal Corporation (AMC, SMC) and the dotted line to the Urban Development Authority (AUDA, SUDA). Captions say so.
- Year panels are crops of the four small maps printed on each sheet (1990, 2000, 2010, 2020). Nothing is drawn or interpolated between dates.
- Storyboards are shown whole, once each. Credits, as printed on the boards and in the report: flood inundation, Copernicus Global Land Cover and Digital Surface Model on Google Earth Engine; land surface temperature, Landsat 8, USGS; mapping and spatial climate assessment, ICLEI South Asia; story and images, PARI (People's Archive of Rural India).
- The two planning drawings are not in the report. Their working files (Rhino model, Photoshop, InDesign, Illustrator) are in `E:\ICLEI\Data and Analysis\Climate resilient Masterplan`, dated 16 February to 22 March 2024, a folder separate from the loss and damage project. The page calls them a separate study from early 2024.
- `-zoom` files are the versions opened in the viewer.

## 2. Working material from the project folder (not in the report)

| On the page | Source file in `E:\ICLEI\Loss and Damage` | Files written |
|---|---|---|
| Opening | `Ahmedabad/ahmedabad xray.jpg` (built-up land around Ahmedabad, Oct 2024), cropped | `open*` |
| fig.04 | `Ahmedabad/Loss and damage_Ahmd_catchments_flood points.jpg`, `Ahmedabad/Loss and damage_Ahmd_Heat_LST.jpg`, `Surat/Loss and damage_Surat_waterways.jpg`, `Surat/Loss and damage_Surat_LST.jpg` (2–3 April 2024) | `ahd-water*`, `ahd-heat*`, `srt-water*`, `srt-heat*` |
| fig.09, behind "(open the original)" | `Diagram- Loss and Damage copy.pdf` (Illustrator, 21 Dec 2023) | `framework.jpg` |

- The Surat maps carry Esri's imagery credit in the image; the caption repeats it.
- Looked at and not used, because they are other people's work or raw data: figures saved from journal papers, the AUDA and SMC/SUDA plan maps, stock icons, basemap tiles, PARI's photographs as separate files, GIS rasters and shapefiles, the stakeholder note.

## 3. From the publication

| On the page | From | File |
|---|---|---|
| Publication cover | PDF page 1 | `cover.jpg` |
| Full report | `published research.pdf`, copied unchanged | `assessing-and-managing-loss-and-damage-part-1a.pdf` |

## 4. Drawings made for this page

Built at build time as SVG by `src/_data/ldDiagrams.js` (and `lossDamage.js` for fig.12). None is in the report; each caption says so.

**fig.06, two livelihoods, three places.** From the two storyboards: Odisha to Surat (people), Surat to Ahmedabad (textile waste, 230 km, by Kim, Anand, Nadiad and Kheda as lettered on the Rajbhoi board). Places are at their coordinates; the coast is a generalised line through the coordinates of coastal towns. Odisha is drawn as a region because the boards name no district. The text says the stories were reported separately and that neither says the same mills are involved.

**fig.08, a hazard across the city's systems.** From Table 11 (Ahmedabad, pp. 77–82), laid out as a table. For each system: the fragility statement, shortened (colour), and one exposure figure from the same row (grey). "no figure in the table" is the table's NA. The grid on the right marks only what the statement names as affected (health, work and income, water and ground, getting around, emergency response); there are no connecting lines. The foot line gives the two feedbacks the table states. No scores or rankings. Surat has no fragility statements, so it is not drawn.

**fig.09, the framework.** A line redraw of the December 2023 working diagram, same rings, words and order; one spelling corrected ("cultural"). The original opens in the viewer.

**fig.10, how a loss becomes a record.** Steps from section 3.1.11 (pp. 29–30). Notes under the line: the state plan does not recognise extreme heat (section 3.1, on the GSDMP); only relief during the event (3.1.11); no central repository (executive summary); non-economic losses cannot be fully compensated with money (section 1.1). The three reports (4–8 hours, 7 days, 21 days) are from the flood drawing.

**fig.12, the flood responsibility drawing.** A redrawing in SVG of Fig. 9: nine tasks, sixteen departments, 44 links. Checked against page 2 of `Policy Assessment/staeholder mapping copy.ai`, where each department's lines have a colour.
- Confirmed: Flood Proofing to Local Bodies, Awareness to COR, Forecasting and Warning to CWC.
- Confirmed absent: Techno-legal Regime to Local Bodies, Safety Audit to COR.
- Removed as a misreading: Development of Catchment to Central Design Organization (the only line to that office is from Construction).
- The original is not shown beside it; it opens in the viewer from the caption.
- It is the mapping as drawn in 2024, not a current record of government mandates.

**fig.13, layers of the axonometric.** The original drawing with a veil that leaves one layer clear. Nothing is redrawn.

**fig.02, the year stepper.** Buttons that swap the eight printed year panels. No new data.

**Loss classification** (beside fig.09): section 1.1, p. 3, the report's words.

## 5. Not established

- Two cells of the Surat matrix (Table 14: solid waste under flood, transport under flood). The earlier draft (`L&D Gujarat Report.pdf`, Nov 2024) prints the flood pages without row labels and has Ahmedabad figures opposite those rows, so they cannot be assigned. They are not on the page.
- Who on the team made which drawing or wrote which chapter. File metadata names software, not people. The report credits fourteen authors together; the page does the same.
- The sensor and date of the working temperature maps are not written on the files; the caption says Landsat imagery, as the storyboards credit.
- The data and source matrix (working sheet; Tables 15 and 16 of the report's annex) was drawn as a chart in an earlier version and removed at Raghav's request on 2026-12-14. It is not on the page.
