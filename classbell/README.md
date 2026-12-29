# Classbell

[Try the planner](https://cryoviper.github.io/portfolio/classbell/)

Enter a subject once, select its weekdays, then export every session between the two term dates. Weekdays are checked for overlaps before saving. Days off apply to all classes.

The app runs as static HTML, CSS and JavaScript. Open index.html in a browser. No server or build step is required. Timetables are stored in localStorage. Use Save file for a portable JSON backup. Do not include private information in public feedback.

Calendar exports contain individual events with floating local times. Import them into a dedicated calendar in your campus time zone. Replacing the calendar is safer than importing twice because each export generates fresh event IDs. A weekly slot must end on the day it starts. There is no live sync or alternating-week pattern.

## Test

From this directory, run

    npm install --no-save --package-lock=false ical.js@2.2.1
    node test/calendar.mjs

The checks cover adjacent classes, clashes, invalid dates, leap days, term boundaries, skipped dates, Unicode folding, escaped text and reminder parsing.

### Rescheduling a clash

Try adding a Monday class from 09:00 to 10:00 on the sample timetable. Use the proposed time, review it and submit to save. Suggestions preserve duration and weekdays, use 08:00–20:00 local time and prefer the earlier start on ties. Manual entries can still fall outside this range.

The search sorts occupied intervals for the selected weekdays and scans the gaps in O(n log n) time. Run `node test/slots.mjs` to compare the results with 392 minute-by-minute reference searches.
