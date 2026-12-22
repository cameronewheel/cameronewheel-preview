# Diff note: local static site vs GitHub draft

GitHub source of record: cameronewheel/cameronewheelfinal, commit 99b740846561b670ff6ae321a417052268f9b4da, message "website", 2026-09-11. App lives in cameronewheel/. Race data is src/lib/site-data.ts. The local original is a static HTML/CSS/JS port in C:\Users\cameron\cameronewheel-improved. Neither original was edited.

## What matched

- Same rider, Orange County, Instagram, YouTube, USA FLT, Float Life, Landed, Fungineers, SuperFlux, and Thor400 URLs.
- Same race list for 2024, 2025, and 2026, including the disputed 2025 places and the Butte Brookings location.
- Same kit pieces, same reused photos (race-shell.jpg on hip pads, d3o-knees.jpg on sleeves, t2.jpg on the nicer ankle brace).
- Same Landed "15% off" claim in both drafts.
- Same hero photo used as the race-board photo.
- Same placeholders in the GitHub beats: "Exact month TBD" and "Placeholder".
- Same subscriber string "1.2K".
- Same video OmZTGTUX3Xw attached to the Butte Open win. The stored title is "Surviving another Onewheel Mass Start (And WINNING)".

## Where the static copy drifted

- Static data.js marks extra results featured:true: nwef-2025, sns-2025, lir-h2h-2025, wfw-2025, amped-2024. GitHub featured flags are only nwef-2026, butte-open-2026, sns-h2h-2026, ds-ms-2026, and lir-2026. GitHub wins. Those extra flags were not treated as confirmation.
- Static beats add venue keys. GitHub beats mostly have no venue, except the first-wheel beat, which points at home.
- Static SITE includes homeCity "Lake Elsinore, CA". GitHub site object does not.
- Static placeholder wording is softer ("Exact month still to fill in") than GitHub ("Exact month TBD", "Placeholder").
- Static sponsors page prints age 27. GitHub kit.recent says "1st, Northwest Electric Fest 2026, 8:47.130". Neither was used as a sponsor highlight. Draft content alone is not confirmation.

## Pages

GitHub nav in site-data.ts: Watch, Garage, Results, Contact, Sponsorship. Footer also points at Garage. The static port has index, results, garage, gear, watch, sponsors, contact, links, and 404.

Stage 2 preview pages: /, /results, /events, /garage, /gear, /sponsors. Watch, Links, and Contact stay unfinished.

## Map

Static js/results.js stacks 2024, 2025, and 2026, uses hop spacers around 100vh, pins a sticky full-viewport scene, and calls window.scrollTo during playback and year changes. Venues include Butte at Brookings. The preview keeps one season, travel inside the map, and no invented Butte pin.

## Which source was used

Static folder was the base for photos, kit images, and the existing map assets. GitHub won on featured flags. The Stage 2 brief won over both drafts wherever a draft fact was disputed, private, or a placeholder.
