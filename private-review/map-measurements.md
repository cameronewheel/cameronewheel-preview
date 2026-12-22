# Map measurements

Same machine. Original served read-only at http://127.0.0.1:4173 before the preview map was rebuilt. Preview served at http://127.0.0.1:4174.

A screenshot is not proof of smoothness. Later frame samples on this machine were throttled, including an idle check on the original page that produced 1 frame in 1 second. Those later samples are not used as a smoothness comparison.

No screen recording was saved. ffmpeg was not available, and the browser tools used here do not save a screen recording.

## Original, 1280x800, before the rebuild

- Page scrollHeight: 28,231 px.
- Journey book: 26,328 px.
- Three seasons stacked. Chapter heights about 9,084, 12,721, and 4,234 px.
- 16 hop spacers, heights 584 to 856 px.
- Map scene: position sticky, top 64 px, height 736 px.
- At scrollY 2,410 the 2026 scene was still pinned. Leaving the 2026 map took about 8,244 px of scroll.
- Playback issued 117 window.scrollTo calls in about 1.2 seconds and moved scrollY from 346 to 494.
- A wheel interrupt returned the control to Drive.
- Rapid year clicks issued scrollTo targets 10,059, 22,779, then 398.
- During a smooth year-change scroll, a user scrollBy moved only about 7 px because the page was still being scrolled by the site.
- First clean frame sample during original play: 260 frames, max gap 12 ms, 0 gaps over 32 ms. This is the only frame sample treated as usable, and it is not repeated as a smoothness claim for the preview.

## Preview

Desktop 1280x800:

- scrollHeight about 4,519 to 4,615 px after the map height change.
- Map is not sticky. No hop spacers.
- Play moved the van. scrollY stayed 0. window.scrollTo calls: 0.
- Pause held the van. Resume moved it.
- Wheel cancelled playback.
- Year change stayed consistent and did not scroll the page.
- Scrolling past the map put the map above the viewport.

Phone 390 CSS px, devicePixelRatio about 2:

- scrollHeight 4,852. Map height 304. Position relative.
- Play left scrollY at 0 and scrollTo calls at 0. Van transform changed.
- Wheel cancelled playback.
- Rapid 2025 / 2024 / 2026 left status "2026, home, Lake Elsinore" and scroll delta 0.
- Scrolling to the list put the map bottom at -781.

Phone 390 CSS px, devicePixelRatio 3. This is a browser simulation, not a real iPhone Safari.

- devicePixelRatio read back as 3. Width 390. Height 844.
- scrollHeight 4,852. Map height 304. Position relative. Brookings absent. No Butte pin.
- Play: scrollY stayed 0, scrollTo calls 0. Mid-run the van had left home; later it was parked at Let It Ride, then a later sample caught the van in travel at translate(826.1 507.3) rotate(20).
- Wheel interrupt: play stopped. Status stayed "2026, Let It Ride 5, Boulder City, NV". Van returned to the Let It Ride pin. scrollY stayed 0.
- Rapid year change during play: ended on 2026, home, Lake Elsinore. Pins were Home, Let It Ride 5, Passion Play, Seek n Shred, Northwest Electric Fest. scroll delta 0. scrollTo calls 0.
- Scroll to the results list: scrollY 977, map bottom -381, list top 0.
