# VolHelix Reference Atlas

Build a self-contained historical data viewer in `atlas/`. Reviewers should be
able to open index.html offline, reproduce a statistic and inspect its inputs.
Keep the charcoal and amber identity. Use only historical reference rates.

1. Test the CSV contract, date ordering, missing observations, duplicate dates,
   precision and normalization with Node's built-in test runner.
2. Extract October 2026 observations for eight currencies from the ECB feed.
   Keep published dates only. Record the source and extraction steps.
3. Build an accessible comparison chart indexed to 100, currency selection,
   range controls, raw observations, local CSV import and export.
4. Verify offline use, desktop and mobile layout, keyboard navigation, invalid
   input recovery and exported values. Add a reviewer walkthrough and preview.
5. Publish only the viewer, its tests and documentation through a pull request.
