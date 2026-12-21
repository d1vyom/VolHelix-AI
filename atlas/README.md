# Reference Atlas

Download or clone the repository, then open **atlas/index.html** in a modern
browser. The folder contains the complete viewer. It works in airplane mode.

![Reference Atlas desktop preview](preview.png)

## A two-minute review

1. Compare USD and INR. The first date equals 100 for both series, so the slopes
   show relative change even though each currency uses a different unit.
2. Search for yen, select JPY and switch to the last five observations. This
   recalculates each baseline. Click the chart or use the date slider's arrow
   keys to inspect the original values.
3. Export the selected dates and currencies. Import the file to reproduce the
   window. Restore the bundled snapshot under **Data and calculations**.

## Data and methods

Source: [European Central Bank euro foreign exchange reference rates](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml).
The rolling XML feed was filtered to October 2026, sorted by date, and reduced
to USD, INR, JPY, GBP, CHF, CAD, AUD and SEK. The 22 published dates and rates
are embedded as plain CSV in snapshot.js. The rolling feed changes over time.
For older observations use the [ECB historical archive](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.zip).
The ECB supplies the observations. Indexing and presentation are local calculations.

Each rate is currency units per EUR. For rate r and the first visible rate b,
the index is 100 × r / b. The percentage change is the last index minus 100.
The horizontal axis gives each published date equal space. No interpolation is
used to create missing observations.

## CSV contract

Use plain, comma-delimited UTF-8 with a date column and one to 24 unique
three-letter codes. Include 2–5,000 distinct ISO dates and positive decimal
values from 0.000000001 through 1,000,000,000. File limit is 1,000,000 bytes.
Rows with missing fields, repeated dates or invalid numbers are rejected before
the current view changes. Values use JavaScript numeric precision. Imports
are held in memory. Reloading restores the bundled data.

## Verification

Run `node --test atlas/series.test.cjs` from the repository root.
The optional `node atlas/browser.test.cjs` uses the repository's installed
Playwright and Chromium. It opens the local file with browser networking disabled
and checks desktop and phone widths, keyboard navigation, search, a rejected
import, a tiny decimal export round trip and reset.
