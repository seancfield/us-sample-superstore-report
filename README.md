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
Bookmark-driven buttons switch the page between a chart view and a map view,
with a shape map coloured by the selected measure and its own dynamic title.

Chart view:

![Measure switching report, chart view](power-bi/dynamic_us_sample_superstore_report_charts.png)

Map view:

![Measure switching report, map view](power-bi/dynamic_us_sample_superstore_report_map.png)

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
- Conditional formatting driven by the selected
