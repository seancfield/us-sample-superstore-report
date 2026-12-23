# Superstore Sales Analysis

Same dataset, two tools: a series of Superstore reports showcasing techniques
in Power BI and Tableau, built by an analyst learning to move fluently between both.

## Reports

| # | Report | Techniques showcased | Power BI | Tableau |
|---|--------|----------------------|----------|---------|
| 01 | Measure switching | Field parameters, calculated columns vs measures, dynamic conditional colouring | [Workbook](US%20Sample%20Superstore%20Report.pbix) | [View live](https://public.tableau.com/app/profile/fieldwerk/viz/DynamicUSSuperstoreDataDashboard/DynamicDashboard) |

## Report 01: Measure switching

A single visual whose measure, value and colour are all driven by one slicer,
built with a field parameter and a SWITCH measure that returns the selected
metric. Includes the row-level calculated columns behind the aggregate measures.

![Measure switching report](power_bi_us_sample_superstore_report.png)

The Tableau version of this report is interactive on
[Tableau Public](https://public.tableau.com/app/profile/fieldwerk/viz/DynamicUSSuperstoreDataDashboard/DynamicDashboard).

## Opening the reports

Download the .pbix file from the report's folder and open it in
[Power BI Desktop](https://powerbi.microsoft.com/desktop), which is free.
The data source is the sample Superstore Excel file included in each folder.
The Tableau versions are interactive at the links above, and the .twbx files
open in the free Tableau Public Desktop app.

## Techniques covered so far

- Field parameters and slicer-driven measure switching
- Calculated columns versus measures, and when to use each
- Conditional formatting driven by the selected measure
- Implicit versus explicit aggregation
