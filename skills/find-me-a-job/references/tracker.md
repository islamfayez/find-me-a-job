# Tracker

There is one tracker per candidate. Reuse it on every run and never delete rows.

## Columns

| Col | Header | Content |
| --- | --- | --- |
| A | Job title | as posted |
| B | Company | as posted ("Confidential Company" if hidden) |
| C | Location | city |
| D | Source | LinkedIn / Naukri Gulf / Indeed / Bayt / … |
| E | Experience | e.g. "1-3 yrs" |
| F | Posted | date |
| G | Status | dropdown: To apply (gray) · Applied (green) · Needs manual apply (orange) · Interview (blue) · Rejected (red) |
| H | Applied on | date, in the candidate's time zone |
| I | Link | `[Open](url)` |
| J | Notes | why not applied, or what to watch |

Freeze row 1 and make the header bold.

## Claude Sheets (preferred when available)

1. Create the sheet from the Sheets artifact type.
2. Before the first write, read the Docs guide `topic.sheets`.
3. Use the `workbook` engine:
   - `readCells` finds the last row and lets you de-duplicate by title + company.
   - `writeCells` appends rows.
   - `makeDropdown` builds the Status options on `G2:G1000`.
   - `setSheetSettings` sets `lastFrozenRow: 1`.
4. Each update needs the latest `revision` as its `base`. Read the sheet again if someone else edited it.

## Fallback

Use an `.xlsx` (xlsx skill) or a CSV with the same columns, saved in the working folder and sent to the candidate.
