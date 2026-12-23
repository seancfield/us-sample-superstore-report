# US Superstore Data: One Dataset, Three Tools

The same dataset, analysed three ways: a series of reports showcasing
techniques in Power BI and Tableau, and a custom-built interactive web app
that takes the analysis further than either tool.

![US Superstore dashboard](app-screenshot.png)

## Live reports

- Interactive web app: [superstore-us.fieldwerk.co.uk](http://superstore-us.fieldwerk.co.uk)
- Tableau Public: [Dynamic US Superstore Dashboard](https://public.tableau.com/app/profile/fieldwerk/viz/DynamicUSSuperstoreDataDashboard/DynamicDashboard)

## Reports

| # | Report | Power BI techniques showcased | Power BI | Tableau |
|---|--------|-------------------------------|----------|---------|
| 01 | Measure switching | Field parameters, calculated columns vs measures, dynamic conditional colouring | [Workbook](power-bi/dynamic_us_sample_superstore_report.pbix) | [View live](https://public.tableau.com/app/profile/fieldwerk/viz/DynamicUSSuperstoreDataDashboard/DynamicDashboard) |

## Report 01: Measure switching

A single visual whose measure, value and colour are all driven by one slicer,
built with a field parameter and a SWITCH measure that returns the selected
metric. Includes the row-level calculated columns behind the aggregate
measures, and the debugging of a composite-key limitation along the way.

![Measure switching report](power-bi/dynamic_us_sample_superstore_report.png)

## The app

The web app rebuilds the Tableau dashboard's charts, user options and
drill-down maps as a bespoke interactive site, written from scratch in
HTML, CSS and JavaScript with the same data embedded. It is hosted
independently at
[superstore-us.fieldwerk.co.uk](http://superstore-us.fieldwerk.co.uk),
and its source lives in the app folder, with its own readme.

## Techniques

### Power BI

- Field parameters and slicer-driven measure switching
- Calculated columns versus measures, and when to use each
- Conditional formatting driven by the selected measure
- Bookmark-driven show and hide panels
- Shape map visual with dynamic titles

### Tableau

- Parameter-driven selectors and measures
- Dynamic zone visibility
- Drill-down mapping with custom geocoding
- Level-of-detail expressions

### The app

- Framework-free HTML, CSS and JavaScript
- Data embedded in the page: no server, database or licence behind it
- Selector controls replicating parameter behaviour
- Self-hosted on own infrastructure

## Opening the files

The Power BI workbooks open in
[Power BI Desktop](https://powerbi.microsoft.com/desktop), which is free,
using the dataset in the `data/` folder.
The Tableau workbook opens in the free Tableau Public Desktop app. The app
runs in any browser at the link above.

## Repository structure

- `power-bi/` — one workbook and screenshot per report, with its writeup
- `tableau/` — the original Tableau workbook
- `app/` — the source of the interactive web app, with its own readme
- `data/` — the source dataset shared by all three tools
