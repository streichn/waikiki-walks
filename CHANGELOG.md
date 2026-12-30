# Changelog

## 2026-12-22 (over the air to TestFlight and the web preview)
- Veneeta, 22 Dec ("Walk IV Kalākaua Ave"): stops 2 and 3 trade places (Nāmāhana Street is now 2), and 6 and 7 (Kālaimoku Street is now 6), on the map and in the text. The streetcar photo opens the walk; the Waikīkī Theater courtyard photo moves to 15; photo moves 3 to 4, 7 to 5, 8 to 7 (her numbers), 10 to 9, 12 to 22, 29 to 23 with its caption; stop 14 photo deleted. New text: Kālia Theater line on Great Streets, new first sentence at Brothers in Valor, ‘ilima lei at Storyteller, "diagonally across" out at 9, "Two smaller shopping areas" without Waikīkī Galleria Tower at 13, the crosswalk lines out of 14 and its side trip rewritten as her bulleted list, "ancient" out at 21, the last paragraph out at 23, Pualeilani II at 24. Regular-type subtitles at 10, 18 (Kaluaokau), 20 and 29; Pualeilani under the Prince Kūhiō Statue title; the blue boxes at 27, 28 and the Makai heading at 29 are plain text; the sidewalk words at 29 are one per line. Kālaimoku Street is a walk-to stop on her line.
- Reader rules: Honolulu "Hoh noh LOU lou", Kalākaua "Kah lah COW ah", Hope in Nānā Hope "Hoe pay", DeRussy "Deh Ru see", Kālia "Kah LEE ah", Helumoa "Heh loo MOH ah". Walk IV stops whose text or number changed lose their old recording until the narration is re-recorded.
- Web preview: a line break in the text shows as a line break.
- Checked again the same evening: the Waikīkī Theater picture appeared twice (the book prints it once), so Macy's no longer shows the copy; the crosswalk caption from the deleted stop 14 photo no longer splits the theater paragraph; caption lines that repeated a photo's own caption at stops 13 and 28 are gone. Stop 15's recording keeps its highlighting in step.

## 2026-12-15 (not yet sent to phones)
- Narration reader (preview and next recordings): Hawaiian words are read from the book spelling; Veneeta's 18 Dec choice (clip C) with two overrides, Haukulu ("How KOO loo") and Kalehuawehe ("kah leh hoo ah VEH heh"). Recordings are not redone yet.
- Veneeta, 16 Dec ("ANSWERS TO YOUR QUESTIONS...", "walk XI UH", "X Mānoa"): her answers applied: Walk XI stop 22 loses the Maile Way directions and "(Stop 22A)"; Walk VIII stop 21 gets the Koko Head Avenue line back. Walk XI: 1926 "quad" photo and caption move from stop 11 to 40; stop 16 gains the mall renovation sentence; stop 43 gains the Kūlia I ka Nu‘u paragraph. Walk X: stop 16 title is Halekula Way; stop 25 house photo and stop 36 second photo deleted; stop 27 shows Mānoa Valley Inn and Seaview Tract under its title, loses the orchid-house clause and has the Hunnewell sentence rewritten; stop 31 and 33 subtitles in regular type; stop 39 loses the duplicate valley photo and each caption is back with its own picture.
- Every stop title is now one size (20) and a regular-type subtitle uses the title's own type, in the app and the preview.
- Reader rules (scripts/audio, preview): bullets are now separate sentences so "Way", "Street" and "Road" no longer run into the next street; E. is East, Co. is company, ‘Ewa is "Eh vah", Pu‘u is "Pou ou". Recordings made before this still read the old way; they are replaced when the narration is re-recorded.
- Veneeta, 15 Dec ("Walk VIII Kaimukī", "Walk XI photos and titles"): Walk VIII: stop 21 is titled 12th Avenue with her Bakery Row text, "3617 • 3613" and a new Goodwill paragraph; stop 22 opens with her new school paragraph; stop 23 loses the vent sentence; stop 24 gains the Solomon Enos paragraph; stop 25 says Kāhala; stop 31 loses its second photo; 8, 16 and 28 are look stops, and 7, 8, 15, 16, 22 and 28 sit on her line. Walk XI: photo moves (4 to 6, 6 to 4, 5 and 7, 9 to 10, 18 to 15, 20 to 18, 25 to 23, 29 to 27, 39 to 35, 45 to 40), photos deleted at 12 and 23, titles in regular type at 10, 25, 26, 33 and 40, "Mō‘ili‘ili Fence" at 4, ‘Ili of Pilipili at 19, and the Energy House side trip (22A) and its paragraphs removed from stop 22.
- Reader: "St." before a name is spoken as Saint, not Street (scripts/audio). The recordings of stops whose text changed, or that say "St." before a name, are removed until re-recorded; those stops are read by the phone's voice meanwhile.
- Reporting: a little flag replaces the "Report an issue with this stop" text, next to Listen, On map and Save on the stop page and at the end of the text on the walk screen. The welcome (Settings and help page) and Help tell walkers about the flag.
- Walk overview Read mode and the buy screen: the scrolling content now leaves room for the real height of the buttons at the bottom.
- Walk overview, Map mode: the stop cards, the + and - buttons and the arrival banner now sit above the real height of the Continue walk and Start this walk over buttons, so nothing is covered.
- Report screen: the form moves up with the keyboard and keeps scrolling, with a Done arrow to hide the keyboard so Send is reachable. The walk screen now has "Report an issue with this stop" under every stop. The stop page leaves room for the real height of the Previous and Next bar, so the last lines (stop 38) scroll fully into view.
- Offline: sending a report, signing in and buying now say "Please try again when your connection has been reestablished." instead of a raw error.
- Reports: no email fallback. A failed send says to try again and keeps the text. New tick box "Include where I am" (on by default) saves latitude and longitude if location is already allowed. Help feedback opens the report screen. server/004_reports.sql gains lat and lng columns.
- Map tab: a pin that holds several walk starts lists their numbers in order (II · V · VII) and splits when you zoom in. Removed the "Each pin" chip; the walk row and its tab are arrows only.
- Walk screen: first-walk tips (4 bubbles over the real controls, shown once in welcome mode) replace the welcome page about the walk screen. Welcome version back to 3.
- Profile numbers no longer cut off at large text sizes.

## 2026-12-14, not yet sent to phones

- One walk for 7 days is now $2.99 (Veneeta, 13 Dec). Passes unchanged: $9.99 week, $19.99 30 days, $29.99 year. The App Store Connect price must match before launch.
- Welcome: new page "The walk screen" after "How a walk works". A drawing of the walk screen (the app's own icons, not a screenshot) rings one control per tap: back, end walk, Map/Split/Text, dragging the panel, previous and next, read aloud, arrival mode, I'm here. Next steps through the 8 tips, then moves on. INTRO_VERSION 4, so the welcome shows once more on phones that saw version 3 (Veneeta was unsure of the buttons).
- Web preview: the same tour opens on the first visit and from Profile, "How the walk screen works".
- Web preview paywall now mirrors the app's plans (it still showed an old $34.99 forever option).

## 2026-12-05, not yet sent to phones

- Veneeta's email 'Walk V ‘Āinahau and Hamohamo' (10 Dec): intro says ‘Au‘aukai once; stop 2 drops the carved peacock paragraph; stop 7 drops the John Cummins Mebane paragraph; Hamohamo under the stop 11 title, with her new "pretty seaside cottage" sentence; Kuekaunahi Stream under stop 12's title, mountain-views line gone; stop 13 loses the cottage clause and its first two paragraphs are one; photos 10 to 13, 15 to 14, 18 to 17, Kūhiō 20 to 19; stop 20 lists Uluniu and Līloa (Ka Paepae Kapu a Līloa) under its title. Open: stop 5 street signs photo, Kūhiō statue "full size", stop 1 audio.
- Nick, 11 Dec: Map tab: walks that start close together share one pin ("3 walks"); tapping it zooms in and lists just those walks in the panel; "All walks" goes back. Opening a walk while a different one is still running stops the other's reading and lock screen card first.
- Nick, 11 Dec: on a walk's first screen, the + and - buttons sit just above the bottom card (stop cards, or Stop 1 with Directions) however tall it is, instead of at a fixed height where they overlapped.
- Nick, 11 Dec: on the walk map, the short notices (Manual, Auto, Auto + voice) sit left of the + and - buttons instead of over them, and the buttons follow the panel wherever it is left. Ending a walk or stopping the reading clears the audio card from the lock screen.
- Nick, 11 Dec: the stop panel stays wherever it is dragged to; it only snaps to Map, Split or Text when let go close to one of them, or when flicked.
- Nick, 11 Dec: Walk I intro no longer ends with the map legend "* Suggested reading on a bench". Before you go: time first, then buses, then the first parking place, with More parking for the rest. In Text view the stop sheet meets the top bar flush (square corners, no shadow, header on the page colour).
- Nick, 11 Dec: Report an issue. Every stop ends with "Report an issue with this stop"; Profile and Settings have Report an issue (the app). Reports save to a new reports table (server/004_reports.sql, Nick runs it); if that fails, the same report goes by email.
- Nick, 11 Dec: Map tab panel sits at the bottom and tucks away for just the map, with "‹ All walks" on the walk card as well as at the top. Profile in groups (The book, one row per part; The app, with a welcome on/off switch; Legal: Terms, Privacy, Credits; account), version and copyright at the bottom; feedback goes to acson99@gmail.com for now. Help is searchable: the questions asked most, then groups that open; no prices. Purchase notice under the buy button names the button and the Terms of Use; Terms say buying also means agreeing.
- Veneeta's emails of 10 Dec: Haili's is gone, so Walk VIII stop 7 and Walk XII stop 10 become the Hon Kau Lei Bldg. in her words (Da ‘Ono stays). Walk X: "E. Mānoa" written out as "East Mānoa" throughout so the reader says East; stop 35 drops "only"; stops 36, 37 and 39 list their places under the title; stop 38's title drops "E."; the Starbucks corner photo moves into 36A (new inline photo in stop text).
- Large iPhone text sizes (Veneeta's phone, 10 Dec): the welcome words scroll and the photo shrinks instead of the text running under Next; the tick-box label wraps; app text grows up to 1.8x the normal size (titles 1.4x) so layouts stay readable.
- Her answer on "One clean list" (7 Dec, 19:30Z): Walk VIII stop 15 now opens with "In 1922, the Marianists acquired the ‘ili of Kalaepōhaku ‘the stone protrusion,’ from the Princess Bernice Pauahi Bishop Estate." It was the last sentence of the Chaminade paragraph.
- Her red Go on the Walk X review email (reply of 7 Dec, found 8 Dec): stop 43 says Lyon Arboretum "is open Monday through Friday, 9 to 3, to walk and hike"; stop 44 drops "new" before "keiki play structure". We had asked her again by mistake because her red Go sat on our own words.
- Veneeta's email 'walk VIII Kaimukī' (7 Dec): photos move to the stop they belong to (fire station to stop 2; Leonard's photo to 9; art deco photo to 15; 21 to 20; the "dream come true" photo to 21; the second Pu‘u o Kaimukī photo to 24; the Diamond Head Theater photo to 30). Stop 14 gets the City Mill mural sentence after the Law of the Splintered Paddle. Stop 8 'Winam Avenue', stop 9 'Mokihana Street' (now its own line) and stop 15 'Kalaepōhaku' (now under the title, no longer a heading line) are in regular type. 'St.' is 'Saint' in stops 15 and 17 (title too); stop 16 'beige and green'. Stops 9, 14, 15 and 17 need their narration re-recorded.
- Her reply to my Walk VIII email (7 Dec, evening): the Lē‘ahi photo goes to stop 25 and stop 28 has none; 'Saint' in stop 16 too (Chaminade/Saint Louis). Still open: the Marianists sentence, Da ‘Ono and Haili's (she will check).
- Veneeta's answers of 7 Dec: the library's new name ('Hawai‘i State Library for the Blind and Print Disabled') in Walks I (14), VIII (3), IX (2) and XII (4); Walk X stop 21 'Poki' confirmed; no time or distance for Walk X (already so). Her red mark near Walk XI stop 6 is on Jason's map and is ignored. Look or Walk for VI to XII waits for her. Her glitches: two readings could play at once (an arrival and a tap together, now one voice only); on the welcome pages the words ran under the tick box and Next (the photo now shrinks to leave room).
- Walk bar above the tabs always has a play button when the current stop is recorded (it was only there while a stop was being read). On the walk cards, only the live walk is tagged; the 'Paused' tag on an earlier walk is gone, so one walk shows as open at a time (Nick, 7 Dec).
- The 'About the book and the author' card is off the home screen. It lives in Profile, with a new row 'How to say Hawaiian words' that opens the book's pronunciation section; Help links to both (Nick, 7 Dec).
- Glossary words in the stop text (first use per stop) are underlined with a plain line instead of a dotted one, which iPhone drew as dots under every letter (Nick, 7 Dec).
- Lock screen and Control Center now show the stop title with Pause and Play (expo-audio setActiveForLockScreen; audio mode is now doNotMix, which it requires). The arrival button at the bottom of a walk is a quiet 52 px round icon (hand, pin, or pin with a speaker badge) instead of a wide filled pill with a label; the toast still names the mode.
- Veneeta's emails of 6 Dec, 'con't walk II' and 'Walk X Manoa'. Walk II: stop 15 loses "or ‘aha‘aina, ‘feast.’" and the direction to the Army Museum; the Kū images photo moves from stop 18 to 17; stop 19 ends "Turn around here and walk ‘Ewa toward the Daniel K. Inouye Asia-Pacific Center for Security Studies." Walk X: stops 9, 11, 13 to 17 and 23 are walk-to stops with pins on her line; 18, 24, 26, 27 are Look with pins on her line (pin_overrides.json, look_stops.json); the 1924 Mānoa Valley photo opens the walk and is its cover; Waiola store photo to stop 4, duplicate Rent-All photo removed from stop 5, Mō‘ili‘ili mural photo to stop 5; titles "Dole Street / Metcalf Street", "Clement Street", "Spreckels Street" with her opening sentences; her stop 21 paragraph. Only Walks II and X data changed.
- Photo captions: shown under the photo when it is tapped open, as before; the strip of photos in a stop stays without captions (Nick, 7 Dec).
- Not done: a photo in the middle of a stop's text (photos sit at the top); arrows where Walk X's line crosses itself (stops 32, 33 and 50).

- Walk map zoom on iPhone. Following and "show this stop" set a camera `zoom`, which Apple Maps does not read (react-native-maps reads only center, pitch, altitude and heading there), so the map never zoomed in. Zoom is now set with a region, which means the same on Apple and Google maps.
- Walk map, overview then street level (Nick, 6 Dec). Until the first arrival the map shows the whole walk, with the walker in view when within 2.5 km. "I'm here" or an automatic arrival brings it to street level following the walker, 300 to 700 m tall and sized so the stop ahead is on screen. It re-zooms once each time the stop ahead changes and otherwise keeps the walker's own pinch zoom. A walk already under way opens at street level.
- Overview pins that would overlap join into one pin labeled with their numbers ("6, 7" or "12–14"); tapping it zooms in to them. Only neighbors in walking order join, never the current stop, and at walking zoom every stop has its own pin.
- Veneeta's Walk II email of 6 Dec: her new stop 1 paragraph (replaces her 4 Dec wording), stop 5 "At the first street, turn ‘Ewa onto Hobron Lane, which is L-shaped", the duck ponds photo moved to the start of the walk before the hula dancer.
- Walk II stops 6 and 7 switched (Veneeta, 6 Dec): Hobron Lane and District is stop 6, Līpe‘epe‘e Street is stop 7. New file scripts/georef/renumber.json maps printed numbers to app numbers; carto_maps.py and build_data.py apply it, so her map's pins, the legs of her line, look-at stops and the text all use app numbers. Only Walk II's data changed (the other walks were kept byte for byte). Simulated walks: Walk II has no missed, early or out-of-order stops.
- Narration bundled again from the recordings: 304 stops. Thirteen stops whose text Veneeta changed on 3, 4 and 6 Dec have no narration until they are re-recorded (I-03, II-01, II-05, II-06, II-07, II-10, V-01, VIII-03, IX-17, IX-19, IX-20, IX-22, IX-23): the nightly recording reads main and mom/* branches, and these changes are only on this branch.

- Veneeta's second Walk I email of 3 Dec (found 6 Dec): stop 3 "though" to "through", and her shorter wording for the walk to the Ala Wai Park.

- Sign-in now has an unticked box, "I agree to the Terms of Use and Privacy Policy", with both names as links (Nick). No account can be created until it is ticked; guests are not asked. Agreement is remembered by LEGAL_VERSION in src/legal.ts, so a changed version asks again.
- Privacy Policy and Terms of Use open inside the app (new screen /legal), from legal/PRIVACY.md and legal/TERMS.md through scripts/legal_to_ts.py. Settings, Credits and the paywall link there instead of the placeholder web addresses. Both texts rewritten to cover what Apple's guideline 5.1.1(i) and California's CalOPPA ask for: what is collected, who receives it (Supabase, RevenueCat, Anthropic for photo checks), confidentiality, retention, deletion and how to ask, Do Not Track, changes. Publisher name and contact email are still placeholders.

- Veneeta's Walk II email of 4 Dec: new last paragraph at stop 1, two photos moved (stop 4 to 1, stop 7 to 6), the Green Flash paragraph and "I hope you find eternal happiness!" moved from stop 9 to 10 around the Jules Verne quote, the lagoon caption moved from 10 to 11.
- Map tab (Nick: make it very clear how to get to a walk): a "Choose a walk" row of cards along the bottom, free walk first, then nearest start first when location is allowed. Picking a walk (card or pin) zooms to it, draws her dotted line, marks the Start pin, and shows "Starts at ..." with the distance, "Go to this walk" and "Directions to the start".

## 2026-12-05, night (over-the-air update to TestFlight build 25)

- Home: no "Walk in progress" card while a walk is active; the green walk bar above the tabs is the one place for it (Nick saw two).

## 2026-12-05, later still (over-the-air update to TestFlight build 25)

- Welcome: a tick box at the bottom, "Show this each time the app opens", on by default and the same switch as in Settings (Nick). Untick it and the welcome stops opening by itself.
- Profile: the three numbers (walks finished, stops visited, % of the book) sit in equal columns and their labels wrap instead of running together.

## 2026-12-05, later (over-the-air update to TestFlight build 25)

- The walk bar above the tabs shows pause / go on and stop while a stop is read, like a music player (Nick). No Next there.
- Welcome page "Make it yours" is now "Settings and help", in plainer words.

## 2026-12-05 (over-the-air update to TestFlight build 25)

- Welcome ends on "Choose your walk" (Nick): every walk with its cover, the free walk first, then the nearest starts first when location is already allowed (the welcome never asks). Tapping one opens that walk, where Get to the start is ready. Sign-in moves before it ("Not now" goes on to the list).
- Settings, Welcome: "Show welcome when the app opens" (off by default) shows the pages once per launch. Profile keeps Show the introduction.
- INTRO_VERSION 3, so testers see the new pages once.

## 2026-12-04 (over-the-air update to TestFlight build 25)

- The welcome slides show once more to anyone who saw an older version or none (INTRO_VERSION in config.ts), since testers installed before they existed. New slide "Make it yours": where Settings, text size, Help and Show the introduction are.
- Narration for 256 stops (Walks I to IX, X stops 1 to 38 except 36).

## 2026-12-03 (over-the-air update to TestFlight build 25)

- Veneeta's answers of 3 Dec: Walk IX stop 22 ends at "a comfort station."; stop 23 "100th/442nd regiment"; stop 17 "nā ‘io"; missing spaces fixed in V-01, VIII-03, IX-17, IX-19, IX-20. See docs/MOM_REVIEW.md.

## 2026-12-03 (pricing, in code only: not built, not pushed as an update)

- New pricing (Nick, simplified the same day): one walk for 7 days $3.99; every walk for 7 days $9.99, 30 days $19.99, a year $29.99. All one charge, nothing renews (non-renewing subscription products). A third walk bought while two are still open opens every walk for 7 days, with no extra product; the paywall counts toward it ("You have 2 of 3 walks this week"). Back-to-back passes stack. "Redeem a code" on the paywall for App Store offer codes (free walk weeks). Launch sale: a real, time-limited price change in App Store Connect, not a raised "was" price.
- Rules in src/lib/passes.ts, tested by scripts/sim/passes_test.ts (14 checks). Access reads end times, so a pass closes when it runs out without restarting the app. Profile shows what is open and until when.
- Still to do before it can sell: create the products in App Store Connect (ww_walk_i_7d ... ww_walk_xii_7d, ww_all_7d, ww_all_30d, ww_all_1y; 15 in all) and add them to RevenueCat's current offering with the RevenueCat keys in .env; test a sandbox offer code before printing any.

## 2026-12-03 (TestFlight build 24, first with over-the-air updates)

- The page no longer jumps while she reads (Veneeta: "GPS keeps moving the stop"). For a minute after a stop opens, and while a stop is read aloud, reaching the next stop shows "Stop N is here" with Open; it opens by itself after that. An arrival needs two readings in a row inside the stop's circle, so a stray GPS fix cannot open a stop. Simulated walks still reach every stop in order.
- Inline book lists ("• Milo…; • Kou…") show one item per line, in the app and the preview (Veneeta, Walk I stops 1 and 2).

## 2026-12-03 (set up, not yet built)

- Over-the-air updates (expo-updates): runtimeVersion by app version (0.1.0; the fingerprint policy differed between this machine and EAS and failed build 24), so bump "version" in app.json whenever native code or app.json changes, channels per build profile (TestFlight builds use channel "testflight"). After the next build, text, layout and narration changes go out without a build: `EXPO_PUBLIC_UNLOCK_ALL=1 npx eas-cli update --channel testflight --message "..."` (the unlock flag must be set, since it is fixed when the update is bundled). A change to native modules or app.json needs a version bump and a new build. Phones download an update when the app opens and use it from the next launch.

## 2026-12-03 (TestFlight build 23)

- Start this walk over and Start the walk from here are rounded buttons (bubbles) instead of underlined links (Nick).
- Narration bundled for 222 stops (Walks I to VIII, IX except stop 26, X stops 1 to 4).

## 2026-12-02 (TestFlight build 22)

- One button at the bottom of the walk screen sets what happens at each stop (Nick): Manual (tap I'm here), Auto (the stop opens), Auto + voice ("You've arrived" in the narration voice, then the stop is read). Changing it never stops a reading; the speaker on the stop card does. With Auto + voice the speaker is pink.
- Getting to the start: opening a walk always shows it for reading. If location is allowed and you are more than 200 m from stop 1, the main button is "Get to the start": the map shows you and stop 1 with your distance and a Directions hand-off to Apple or Google Maps; at the start it says so and offers Begin walk. "Start the walk from here" skips it.
- Arrival fixes found by simulated walks (scripts/sim/walk_sim.ts, all 12 walks, noisy GPS): each stop uses its own arrival radius when looking ahead (a park's 90 m radius had made the next stop fire early and skip one); where two stops share a spot the earlier fires first; and progress along her dotted line (src/lib/route.ts) stops routes that double back from jumping to a later stop or firing a stop on an earlier pass. Before: one to five stops missed on most walks. After: every stop, in order, on ten random runs.
- Welcome, Help and Settings wording updated to match.

## 2026-12-02 (TestFlight build 21)

- New welcome, four slides (Nick): welcome and the book, how a walk works, getting to the start (Map tab, Directions to the start), and an optional sign-in with Sign in and Not now. Profile has Show the introduction to see it again.
- Sign-in screen hides Continue with Google until Google sign-in is configured.
- Help no longer mentions hearing a Hawaiian word.

## 2026-12-02 (TestFlight build 20)

- Hawaiian words are no longer spoken aloud (Veneeta did not like the synthetic pronunciation). Tapping an underlined word shows its meaning from the glossary and the link to the book's pronunciation guide. The "Hawaiian words on this stop" list under each stop is gone, and the word recordings are no longer bundled.
- Narration bundled for 195 stops (Walks I to VIII and IX stops 1 to 5).

## 2026-12-02 (TestFlight build 19)

- The street map no longer lurches under the blue dot. In follow mode the camera moved with the app's own GPS feed while Apple drew the dot from its feed, so the two disagreed. The camera now follows Apple's feed (onUserLocationChange in WalkMap), skips moves under 2 m, and glides.
- The map turns with the direction of walking (GPS course when moving), and with a steadied compass only when standing; turns under 4 degrees are ignored. The book map's heading wedge uses the same steadier heading.

## 2026-12-01 (TestFlight build 18)

- Steadier blue dot (Veneeta: the GPS jumps around): readings are weighed by their accuracy and the estimate moves at walking pace; a reading worse than 60 m is skipped while good ones are arriving (makeSmoother in src/lib/geo.ts). In a simulated walk, average error fell from about 12 m to 8 m.

## 2026-12-01 (TestFlight build 17)

- Walk I's cover was blank in the app: its hand-picked cover (p1-26-65) is a picture no stop uses, so it was never copied in. build_data.py now always includes the cover.

## 2026-12-01 (TestFlight build 16)

- Walk I: two book pictures were missing. Stop 1 gets the full-page Ala Wai Canal photo from p. 24 (the hau flower caption sits on it); stop 2 gets the green Lei of Parks sign from p. 25. Added through PHOTO_ADD in scripts/build_data.py.
- "You've arrived" now covers the header row (back arrow to X) instead of the map; tap or swipe to dismiss.

## 2026-12-01 (TestFlight build 14)

- The only hand-off to the phone's maps app is Directions to the start, on the walk page and now on the Map tab's walk card; it no longer forces walking, since people may drive or take the bus. The per-stop directions button on the stop card is gone.
- New Help screen (Profile, Help: how the app works): getting to the start, following the walk, Read aloud and GPS linked audio, pauses, map buttons, Map / Split / Text, Hawaiian words, ending a walk, offline use, what is free.

## 2026-12-01 (TestFlight build 13)

- While a stop is reading, the Read aloud button is Pause and Resume, keeping the place. Tapping a paragraph starts from there; that is also how to start over.
- A Hawaiian word's Hear it, a phone call, or leaving the walk screen pauses the voice; Resume carries on. Going to another stop ends it, and that stop starts from the top.

## 2026-12-01 (pricing)

- Prices (Nick, 1 Dec 2026): one walk $3.99 or all 12 walks $19.99, both bought once and kept for good. The 7-day and 1-year passes are gone. Products: ww_walk_i ... ww_walk_xii and ww_all_walks, all non-consumable.

## 2026-12-01 (TestFlight build 12)

- Audio is two pink buttons, never both on: Read aloud on the stop card (reads this stop now; tap a paragraph to read from there; turns GPS linked audio off) and GPS linked audio on or off in the bottom row (reads each stop on arrival, starting with the next one; stops any reading). While anything plays, the Read aloud button is a stop square for all of it.
- One voice at a time: a new stop, word or paragraph stops whatever is playing.
- Map view and layers buttons stay in the same place on the street map and her book map; the book map's own follow button is gone. The whole-walk icon is an arrow outline again. Follow zooms in about halfway, on both maps.
- The "First 5 free" chip on the walk page is gone.

## 2026-12-01 (TestFlight unlock)

- TestFlight builds open every walk (EXPO_PUBLIC_UNLOCK_ALL, set only by the new "testflight" profile in eas.json) so Veneeta can test before purchases work. App Store builds use "production" and keep the locks.

## 2026-11-30 (Veneeta's answers, evening)

- XI-20: her new paragraph on the Juliette May Fraser mural replaces the Yvonne Cheng sentence.
- Walk V look-at stops are now 4 and 19 (were 4, 6, 16), from her red answers.
- VI-14: her tortoise wording (earlier today).

## 2026-11-30 (phone app, TestFlight build 9)

- Street map or book map is one stacked-layers button under the map view button (walk screen and walk page), in place of the switch at the bottom left.
- Her book map opens zoomed so her stops fill the space between the header and the panel, centered on the current stop, instead of filling the full height from the top left.
- The audio button turns red with "Stop voice" while a stop plays, and a short note says what each mode does when you tap it.
- Word card: "How to say Hawaiian words" sits centered under Hear it; the "From the book's Hawaiian glossary" line is gone.

## 2026-11-30 (phone app, TestFlight build 7)

- Walk screen in Split has room to read: slimmer Map / Split / Text switch; the stop card is two lines (number and title, then distance or "You're here") with Previous and Next arrows on its sides; the separate pager row is gone.
- One bottom row: a small audio button (each tap: Read aloud, GPS linked, Off; Stop while a stop plays) beside I'm here or Next stop. "Read this stop now" and the three-way bar are gone.
- Back arrow points left. The X asks "End this walk?" with two choices, End and save my place or End and start over next time, and a corner X to keep walking.
- Back buttons say "Back to walk" instead of the screen's internal name.
- Hawaiian word card: an X in the corner closes it; "Hear it" plays each of the 77 glossary words recorded in the narration voice (scripts/audio/make_words.py).

## 2026-11-30 (phone app, TestFlight build 6)

- Read-aloud plays the recorded narration only (105 stops so far); the phone's own voice is gone, including "Hear it" on Hawaiian words until those are recorded.
- One audio control on the walk screen: Read aloud, GPS linked, Off, with Pause and Stop reading while a stop plays. The separate Read button and Audio mode switch are gone. Settings has the same three choices.
- Map: one view button (whole walk, follow me, map turns with me); the "Show whole walk" button is gone. Her book map now shows in the free walk too.
- "Both" is now "Split".
- Prices: one walk $2.99 (kept for good), 7-day pass $9.99, 1-year pass $39.99; neither pass renews. "Yours forever" is gone.
- Build: plain internal app name (Waikiki Walks) so signing finds the target; the phone still shows Waikīkī Walks.

## 2026-11-29

- Veneeta's 29 Nov answers: Walk II stop 3 and Walk IV stop 5 are look-at stops, Walk IV stop 3 is not; the pins of II-14, IV-3, IV-4 and IV-27 sit on her line; II-13 'akia paragraph deleted; IX-24 shrine bullet rewritten in her words; IX-26 now shows the mural's words and the fence photo (moved from IX-25); IX-28 'street names'; V-10 the grass house today. Walk numbers show in Roman numerals everywhere, as in the book.
- Arrival alerts also fire where her dotted line passes a stop, not only at the printed number. End-to-end demo walks of all twelve walks stalled at the first stop whose number sits beside her line (86 stops are 36 to 508 m from it, so a walker on the route never came within the 35 m radius). Each stop now carries that spot (`line` in walks.json, built by scripts/build_data.py); the walking screen counts either point, and the background geofence is centered on the line spot.

## 2026-11-28

- Walk page: a "Directions to the start" row under the walk's chips opens Apple Maps (iPhone) or Google Maps (Android) with walking directions to stop 1, the way VoiceMap's "Get Directions" works. It shows only when Veneeta's map prints stop 1, and screen readers read it as a link with the stop's name.
- Walk page: the Share button in the top bar did nothing when tapped; it is gone until there is something to share (a store link).
- The walking screen's "Walking directions" button and the new row share one link builder (src/lib/geo.ts), and a failed hand-off to the maps app no longer throws.
- Veneeta's answers of 28 Nov applied as text fixes (docs/MOM_REVIEW.md): Walk I 27 and 28; Walk III 9 (over 100-year-old banyan); Walk IV 10, 13, 17, 28, the Ho‘okela lines deleted in IV-23, V-15 and V-19, the IV-22 plaque sentences deleted; Walk VII 1, 2, 5, 6, 7; Walk VIII 20; Walk IX 22; Walk X 38, 39, 42, 44, 51; Walk XII 24 (Bankoh Arena, title and text). Walk I 12 stays as printed (her No-go). A text fix now also reaches a caption already attached to its photo.
- Review list: one new item from the Walk V re-check (V-a, the grass house at Wai‘oli: the original was lost in 2003 and rebuilt in 2012).

## 2026-11-27

- Three sentences that a page break had cut in two are whole again: Walk III stop 2 (the mural, "Israel ‘Iz’ Kamakawiwo‘ole’s niece"), Walk X stop 36 (the Woolsey family) and Walk X stop 43 (Dr. Harold L. Lyon). Each was checked against the printed page. Before, the second half showed as its own short paragraph and reading aloud paused in the middle.
- Review list: four new items from the Walk IV re-check (IV-f "newly named" Waikīkī Beach Walk, now "named in 2007"; IV-g the Moana banyan, now "over 100-year-old"; IV-h Federated is now Macy's, Inc.; IV-i Amfac). All sent to Veneeta on 27 Nov with III-d and III-e, at Nick's word; III-e's suggestion also changed to "over 100-year-old".

## 2026-11-26

- Walk I look-at stops follow Veneeta's answer (25 Nov): only stop 9, the view of the ridges and valleys, is a look-at stop. Stops 3, 5, 13, 16 and 21 are normal stops again, with arrival alerts, and her dotted line is cut at each of them. No pin moved.
- Review list: two new items from the Walk III re-check, for her go or no-go (III-d, the mural at the Outrigger Reef; III-e, the Moana banyan's age).

## 2026-11-25

- Book text, from Veneeta's go answers of 25 Nov (full list in docs/BOOK_UPDATES.md, status in docs/MOM_REVIEW.md): "recently" removed (I-2, II-14), the Mālia and fire station rewrites (I-4, I-13, XII-3), the Dance Palladium paragraph (I-11), Moana tours wording (III-9), the Walk IV stop 13 chant laid out line by line, the James Steiner plaque sentence deleted (IV-23), Hō‘ailona's return (VII-5), the Kuilei Cliffs web address removed (VII-18), and the Kapahulu Shopping Center telescope paragraphs deleted (VIII-10, XII-11). Her blank go / no-go lines stay waiting. A text fix can now delete a whole paragraph or start a new one (a blank line inside the replacement).
- Preview: reading aloud can always be stopped. A red Stop reading button shows on every screen while anything is being read, the walking screen has a Stop button beside Read and Pause, and Escape also stops it. (Nick: the voice itself is a placeholder; recorded narration comes later.)
- Preview: Demo mode (top bar) now controls everything demo. The on-map demo button is now only a pause and resume for the demo walk, shown in Demo mode, and the street/book-map overlay slider shows in Demo mode only.
- Settings now has a Reading section (app and preview): text size (0.85 to 1.6), side margins (6 to 28), and line spacing (0.9 to 1.4), plus a "More words per screen" preset. Margins and spacing apply to the stop page and the walking screen. They sync with the other settings. Veneeta found the margins too wide and asked for adjustable type.
- Preview: a bar across the top with a Demo mode switch and a Reset button. Demo mode opens every walk and her book-map overlay and the walk moves by itself; off is the real app (free trial, the phone's GPS). Reset clears everything the preview saved in the browser (tap twice).
- Starting a different walk while one is active now asks first, and saves your place in the current walk. Only one walk is active at a time.
- Android: the walk's ongoing notification now names the next stop and follows you from stop to stop, and shows the right walk after a switch.

## 2026-11-22

- Look-at stops on every walk (75 in all), by the same rule as Walk III: her number sits off her line and the book says to look across or look for it, the place is gone, the stop is a street name, or the pin is too far from her line for an arrival alert. Each has its reason in scripts/georef/look_stops.json, for Veneeta to confirm.
- Map lines now follow Veneeta's dotted line exactly, on every walk: it is traced once from start to end and cut where each stop falls on it. No more invented street routes, and no jogs out to pins printed beside the line. Walk III now goes down Lewers to Kālia Road and along the beach, as the book says.
- Look-at stops: Walk III stops 2, 5, 6 and 8 are seen from the line, not walked to. They show "Look from here", give no arrival alert, and you tap Next. Later stops don't fire until you've tapped through them. The demo walks along her line to each stop.
- Veneeta confirmed the twelve typos in the printed book, and the app now has them corrected: Makiki Stream, Chun Afong (stop 17 and a caption), Hawaiian Plantation style, Lili‘uokalani (four places), McCully (Walk X stop 6 title and text), Kauwala‘a, Bachman Hall, Kana‘ina Street, Stan Sheriff Center, and Archaeology of O‘ahu.
- From #29, only the "Did you know?" card change: with Reduce Motion or VoiceOver/TalkBack on, it waits for a tap instead of changing every 9 seconds, and it reads as a button. The rest of #29 (maps, stop sheet and arrival banner following Reduce Motion) is left out for now.
- Welcome screens: a Skip button on every page but the last, so people can start right away. The last page says what is free: Walk IV, Kalākaua Avenue, stops 1 to 5, no account needed (from src/config.ts). The arrival page now says alerts need location, asked when you start a walk, instead of "Your phone knows when you arrive". The page dots read as "Page 1 of 3" to VoiceOver and TalkBack, and with Reduce Motion on the pages change without sliding.
- The camera feature ("What am I looking at?") shows as Coming soon until its server endpoint is deployed: the home screen button is hidden, the Profile row is greyed out, and the unlock screen says coming soon. Setting EXPO_PUBLIC_LENS_ENDPOINT turns it back on everywhere.

## 2026-11-21 · The book's front matter in About
- About the book now has the rest of the book's opening pages, word for word: Introduction, Hawaiian Language and Guide to Pronunciation (with the ʻŌlelo Hawaiʻi Pīʻāpā alphabet), Hawaiian Monarchy and Some Historic Dates (the royalty table and the dates), and Wahi Pana (sacred places, walk by walk). Before, only Dedications and Foreword were there.
- A short "In this section" list at the top of About jumps to each part.
- The Hawaiian word card on a stop has a "How to say Hawaiian words" link that opens the pronunciation guide.
- Built by scripts/build_data.py from the book's front matter; paragraphs that a photo split across pages are rejoined, and photo captions are left out because the photos are not shown there. The Monarchy table is transcribed from page xvi.
- Web preview updated the same way.
## 2026-11-21 · Walk information boxes laid out like the book
- Each walk's information box (time and distance, buses, parking, websites) read as one run-on line, with labels like "Parking:" buried mid-sentence. It now shows one row per paragraph the book prints, with the book's own labels in bold, an icon for each kind of row, and a "Before you go" heading. New scripts/extract/info_boxes.py reads the boxes from the PDFs and writes scripts/extract/info_boxes.json; build_data.py uses it.
- Walks I and IV showed no information box on the walk page; the box had been filed as a paragraph inside stop 1. It is now on the walk page and gone from stop 1.
- Web addresses and phone numbers the book prints (thebus.org, 808-848-5555, Mānoa Heritage Center, Lyon Arboretum, Honolulu Zoo, Royal Hawaiian Band, Waikīkī Aquarium) can be tapped to open or call, in the app and the preview. Screen readers announce them as links.
- Walk III's time chip said "1.5 to 2 hr"; the book prints "0.5 to 2 hours". Fixed.
- Walk IX's box prints "Mō`ili`ili" with backticks; the app shows the ‘okina. Listed in docs/BOOK_UPDATES.md with two questions for Veneeta (Walk X's box repeats Walk I's; a word missing in Walk III's "Lewers Street & Road").

## 2026-11-20 · Stop names, hyphens and typos match the printed book
- Twelve stops took their name from the first line of text, because the book prints the name in bold at the start of the first sentence. Walk VIII stop 6 was called "Da ‘Ono Hawaiian food on the ‘Ewa" and its text began "side of Kapahulu". Now the name is the bold words ("Da ‘Ono Hawaiian food") and the sentence is whole. Stops: VIII 6, 7, 10, 21; IX 7, 21; X 14, 15, 16, 32; XII 5, 10.
- Hyphens the book prints at a line end and that belong to the word are back: 13 life dates such as "(1890-1968)" had read "(18901968)", and 25 words such as "well-known", "Mānoa-Pālolo" and "mauka-Koko Head" had lost their hyphen. New scripts/extract/line_hyphens.py finds them in the book PDFs and writes scripts/extract/line_hyphens.json; build_data.py restores them.
- New scripts/extract/text_fixes.json: four book typos (a doubled word or period: Walk I stop 26, VII 2, X 21, XII 10) and four extraction slips (IV 1 "Hawai‘ithe reason" and "Parking Parking lot", IV 23 "(18601939)", IX 17 "Ala WaiCanal"). Each entry gives the page; a fix that no longer matches stops the build.
- Walk VII stop 6 shows the book's two italic lines, "Kapua" and "Kapua Heiau", instead of "Kapua Kapua Heiau". Walk XI stop 6 and Walk II stop 20 no longer split a sentence into two paragraphs.

## 2026-11-20 · Plaques and signs in their own box, not in the middle of sentences
- The book prints plaques, signs and quotations in shaded boxes. The PDF gave each box's text in the middle of whatever came next, often splitting a sentence ("As vice-president of the ... Kapi‘olani Park Association"), and twice put the Kāhuna Stones plaque inside the wrong stop (Walk III stop 13 and Walk IV stop 27).
- New scripts/extract/box_fixes.json, checked against the printed pages, lifts 10 boxes out, rejoins the 9 sentences they cut, and puts each box where the book prints it. A stray map label ("‘Ena Rd.") and pin symbol are gone from 10 stops.
- Boxes now show framed, with their heading ("The plaque reads:") as a heading for screen readers, in the app and the preview.
- Restored from the book: "Kealohilani Avenue - Kealohilani is a" (Walk IV stop 27) and the plaque date "1967" (Walk XI stop 6). "Drain- age Canal" is whole again (Walk VIII stop 16).

## 2026-11-20 · Each walk starts and ends where the book does
- The PDF lists each walk's map page and title page before its title, so the next walk's opening text, map labels and photos were showing at the end of the previous walk's last stop (Walks II to XI), and Walk XII's last stop carried the whole back matter (glossary, further readings, acknowledgements, back cover).
- New scripts/extract/walk_ends.json, checked page by page against book/*.pdf, tells build_data.py where each walk ends. Opening text moves to the next walk's introduction; map labels and back matter are dropped.
- Stop 1 of Walks VI, XI and XII now has its full book text (it began mid-sentence or was missing its first paragraphs). Walk XII's info box (length, parking, buses) is back.
- The Wa‘ahila Ridge photo from Walk X's title page now shows at Walk X stop 1, not at the end of Walk IX.
- Removed the stray space the PDF puts before punctuation after Hawaiian words ("Waikīkī ." is now "Waikīkī.").

## 2026-11-14 · First build
- Extracted 12 walks and 308 stops from the book PDFs, with photos, fun facts and a glossary.
- Geocoded stops with OpenStreetMap (named places, street corners, estimates); see review/stops_review.csv.
- Expo app: walks, linked map and text, GPS arrival alerts, read-aloud, Live Activity, paywall (Walk IV stops 1 to 5 free), Apple/Google/email sign-in, settings, saved stops, camera identification.
- Web preview published at https://claude.ai/artifact/Pc5t3K8ybk6cqv9NeeVuJm

## 2026-11-14 · Credits, copyright, accounts
- Author name, "For Alice and Ezra" dedication, and © 2026 Veneeta Acson on the welcome, home, about, settings, and a new Credits screen.
- Credits for Island Heritage, photographers, Hawaiʻi State Archives, OpenStreetMap, and fonts.
- Draft privacy policy, terms of use, rights checklist, and publisher permission letter in legal/.
- Cloud sync of progress and saved stops for signed-in walkers (Supabase); database schema in server/schema.sql.

## 2026-11-14 · Accounts done the standard way
- Settings now sync for signed-in walkers (migration server/002_settings_and_policies.sql, already applied).
- Login session stored with AsyncStorage and refreshed only in the foreground, per Supabase's Expo guide.
- Editable display name on the profile; no other personal fields, per Apple's data-minimization rule.
- Plain-language "Your data is stored securely" summary in Settings.
- New docs/DECISIONS.md: how each part is normally built, what we chose, and why, with sources.

## 2026-11-15 · Map like Apple Maps
- Locate button cycles: center on me and follow, follow with heading (map turns as you turn), free map. Dragging the map stops following.
- Map style switch: street, satellite, satellite with street names, and Veneeta's original walk map from the book (pinch to zoom).
- Preview: blue dot with direction cone, follow modes, and the book map viewer.

## 2026-11-15 · Pricing, teasers, simpler map
- Pricing matched to Waikīkī tour apps: 7-day pass $9.99 (never renews) and Yours forever $34.99. No free trial; the free part of Walk IV is the trial.
- Locked stops show the first photo and opening lines, with a one-tap "Unlock for $X" button.
- Explore map: no walk list on top; tap a walk on the map to see only its route and stops.
- Preview: the demo walk starts automatically so the moving blue dot and arrival alerts are visible.

## 2026-11-15 · Smart home card
- The top card on the Walks tab now adapts: continue a walk in progress, start a nearby walk (within about 2.5 km, only if location is already allowed), resume an unfinished walk, the free Walk IV for new users, or the next unfinished walk.
- Preview has a "pretend I'm standing in Waikīkī" toggle to test the nearby card.

## 2026-11-15 · Read-aloud is opt-in, with a clear stop
- Reading each stop aloud on arrival is now off by default; turn it on in Settings.
- The collapsed walk bar shows a stop button while reading. The walk screen's read button shows a stop icon instead of pause.

## 2026-11-15 · One stop per page, and a map sheet like Apple Maps
- Reading a walk: the overview now lists the stops; tapping one opens it as its own page. Swipe sideways or use Previous and Next to move one stop at a time.
- Walking: the map fills the screen and the stop slides up over it in a sheet you can drag or tap to three heights (peek, half, full). The whole stop scrolls inside the sheet. Previous and Next sit at the top of the sheet; larger text.
- Recorded narration (Gemini TTS) plays in the preview when a stop has been recorded; otherwise the device voice is used.

## 2026-11-15 · Veneeta's first feedback: numbered walks, her maps, ending a walk
- Walks are shown as Walk 1 to Walk 12 (the book's Roman numerals stay in the data) and listed in order on the home screen, one per row, instead of grouped side-scrolling rows.
- Veneeta's map from the book is now a main map view: a Street map / Book map switch on the walk map and on the walk screen, with zoom.
- Ending a walk asks: end and save my place, end and start over next time, or keep walking.
- The walk screen has a Map / Both / Text switch alongside the draggable sheet.

## 2026-11-15 · Veneeta's maps matched to real streets; Walk 1 and 4 pins from her maps; 21 missing stops restored
- Each book map is fitted to real street intersections from OpenStreetMap (scripts/georef). Typical fit error 10 to 20 m.
- The book map view now shows numbered stop pins and the walker's blue dot on her map.
- Walk 1 and Walk 4 pins are now placed where her map prints each stop number, snapped to her route line. This fixes Walk 1 stops 1 to 7, which belong along the Ala Wai Canal (Veneeta's comment).
- 21 stops whose headings had been read as text inside the previous stop are restored as their own stops (for example Walk 1 stop 21, ʻĀpuakēhau Stream). 329 stops in all.

## 2026-11-16 · Every book map fitted to roads and shoreline; 215 pins from Veneeta's maps
- Map fit now uses three kinds of landmark: labeled street intersections (firm), major roads from OpenStreetMap matched to her drawn streets, and the shoreline and Ala Wai Canal banks matched to real water (scripts/georef/roads.py, water.py). Share of major-road points landing on her streets rose to 64 to 90 percent per map.
- Stop numbers read off all 11 maps (scripts/georef/map_stops.json); 215 of 334 stops now sit exactly on her printed number, with the arrival circle widened by her number's distance from the route.
- Five more stops the parser had missed are restored from the book's bold headings (scripts/extract/stop_fixes.json): Walk 3 stop 1, Walk 6 stop 1, Walk 9 stop 10, Walk 12 stops 1 and 8.

## 2026-11-16 · Walk progress, start over, read-aloud switch, steadier map
- Each walk card shows Not started, In progress or Stopped at stop N of M with a bar, or Finished.
- "Start this walk over" on the walk page clears that walk's progress.
- A speaker button on the walk screen turns reading each stop aloud on arrival on or off (off by default).
- Arriving at a stop no longer resizes the panel or moves the map; the book map stops scrolling at its bottom edge.
- Demo walk continues onto each stop's exact spot (her printed number) before moving on.

## 2026-11-16 · Headings and captions match the book
- Walk 4 stop 1: the location lines (Waikīkī Gateway Park, Kalākaua Avenue, Kūhiō Avenue) and "King Kalākaua welcomes you to Waikīkī!" were run together into one walking direction. They now show as the stop's location and a heading, as on page 51 of the book.
- Fixed about 35 other stop headings that were split, merged, or picked up stray text (scripts/extract/heading_fixes.json, each checked against the book page).
- Bold lead-in lines that the parser cut mid-sentence are rejoined; short bold sub-headings no longer show as walking directions.
- Restored Walk 4 stop 19 and Walk 11 stop 27, which the book prints inline without a bold heading.
- Home screen and walk covers no longer use book photos with their printed captions cut off at the edge.
- Hawaiian glossary words are underlined only the first time they appear on a stop.
- Guest first: no sign-in prompt at launch. Sign-in stays in Profile.

## 2026-11-16 · Photo captions out of the text; missing stops restored
- About 36 photo captions had been read as body text, some in the middle of a sentence (for example "this cool The Royal Hawaiian Hotel on the ocean. (Hawai‘i State Archives) freshwater stream"). They are now captions under the photos, and they are no longer read aloud. Source list: scripts/extract/captions.py → captions.json.
- Restored Walk 9 stop 2 (Waikīkī-Kapahulu Public Library) and Walk 10 stops 9, 13, 21, 22, 23, 28 and 30, which the book prints inline. Every walk now has every number.
- Walk 9 stop 4 title is "First Hawaiian Bank".

## 2026-11-17 · Side trips in a highlighted box; map labels out of the text (Veneeta's Walk I notes)
- The book's purple-line side trips (for example 413 Seaside Avenue and Centennial Park at Walk 1 stop 27) now show in a lavender "Side trip" box beside the main walk text, in the app and the preview.
- "413 Seaside Avenue ... with the" now continues straight into "Moongate entryway..." instead of breaking across a photo caption.
- Street names, stop numbers and compass words copied off the map pages ("BEGIN WALK II 1 2 10 11 13A ...") are removed from the stop text on every walk.
- More photo captions caught (small 6.3 pt captions such as "Be sure to follow the Helumoa Walk (III) to visit with Gabby.").
- Stray control characters removed from text.

- Walk 1 stops 7, 8 and 9 ('Iolani School, the Mānoa-Pālolo Drainage Canal, the ridges and valleys) now line up along Date Street on the golf-course side, as Veneeta asked: they are things to talk about from the walk, not places to walk to. New scripts/georef/pin_overrides.json holds author-chosen pin spots; her printed numbers stay where the book prints them.

## 2026-11-17 · The street map mirrors her book maps (Nick)
- Rule: a stop gets a pin, an arrival alert, and a distance only if one of Veneeta's book maps prints its number. Other stops are still in the text and reached with Next. (src/data onMap; WalkMap, tracking, go screen, lens, explore; preview.)
- Brought in the map pages beyond each walk's first: Walk VIII page 2 (stops 15 to 32), Walk X pages 2 to 4 (stops 7 to 52), and Walk XI's map (stops 1 to 6). scripts/georef/extra_maps.py reads her printed numbers and street names straight from the PDF and fits each page to real streets from labeled street crossings (RMS 8 to 15 m). Pins sit exactly on her numbers.
- Walk X page 4 (upper Mānoa) is a sketch that would not line up with the streets, so stops 40 to 43 use the places themselves (Mānoa Valley District Park, Mānoa Chinese Cemetery, Mānoa Road at Pāwaina Street, Lyon Arboretum), recorded in pin_overrides.json.
- The book map view has "Map 1 / Map 2 ..." buttons on walks with several pages and opens on the page that prints the current stop.
- Fixed Walk XI stop 1: it is "McCully Street" (book p. 38). The parser had given number 1 to Walk XII's opening paragraph, which is back in Walk XII's introduction.
- Not on any of her maps: Walk XI stops 7 to 45 (campus) and Walk XII stops 15 to 28 (lower campus). These have no pins until she maps them.

## 2026-11-19 · Veneeta's Walk I notes, Next keeps the map on the stop
- Walk I pins 11, 16, 21 and 35 moved into line with their neighbors: 11 on Date Street between 10 and 12, and 16, 21 and 35 along the canal with the other street pins (scripts/georef/pin_overrides.json).
- The Kālia opening that had ended up at the bottom of Walk I stop 38 now opens Walk II, where the book prints it (page 40). Map labels after stop 38 removed.
- Next, Previous, or a tap on a pin now centers that stop on the street map and her book map, in the app and the preview. Following the walker resumes with the locate button.

## 2026-11-19 · Walk XII map page 2 from Veneeta's photo, Walk I route and stop 38
- Walk XII foldout page 2 (stops 16 to 28), which is missing from the PDF, now comes from Veneeta's photo: straightened (the map key fitted to a true rectangle and the page edge made vertical), lighting evened, colors matched to page 1, sharpened (scripts/georef/photo_clean.py). Georeferenced from three street crossings, 4.7 m RMS (scripts/georef/photo_maps.py). Stops 23 to 26 land within 6 to 19 m of where their buildings had been geocoded independently.
- Walk XII stop 15, printed just past the edge of the PDF page, placed from her photo of page 1 registered to the PDF page. All 28 Walk XII stops now have pins from her maps.
- Walk I stop 38 completed from her photo of book page 17, also missing from the PDF. Stop 36 "kahuna nui" corrected to "kuhina nui" from her hand correction (to confirm with her).
- The dashed route follows her traced red line between stops where we have it, instead of straight lines. Walk I 12 to 13 now goes along Date Street and down Kapahulu Avenue, around the golf course (her request).
- Book map page tabs moved out of the middle of the map, where they hid the current stop; the selected tab now shows.

## 2026-11-19 · Book photos without page text
- Pictures were cut from the page with the book's text, captions and page numbers printed over them (Nick: page 215 "cropped wrong"). All pictures re-rendered from the PDF with the page text removed (scripts/extract/rerender_images.py).
- Reviewed by eye: 146 boxes were not photos once the text was gone (map keys, page tints, slivers, blank page backgrounds) and are no longer shown; 55 trimmed to the photo inside. 190 stop photos remain; OCR finds no page text left in any of them (only real signs).
- Walk I stop 36: "kahuna nui" corrected to "kuhina nui" (Veneeta confirmed by email).

## 2026-11-19 · Walk XI map page 2 from Veneeta's photo
- Walk XI foldout page 2 (stops 7 to 45), missing from the PDF, from her photo IMG_4706: same cleanup as Walk XII page 2 (scripts/georef/photo_clean.py, now one config per page). Georeferenced from three route corners, 6.8 m RMS. Spot checks: Hamilton Library, Hawaiʻi Hall, Campus Center and Bachman Hall land on their buildings.
- Walk XI now has map pins for 44 of 45 stops; 43 (Sinclair) is not printed on her map, so it has none.
- Preview street tiles extended over upper campus at the closest zoom.
- Her photo of Walk XI page 1 (IMG_4705) has a short red handwritten note in the margin near stop 6; not legible in the photo, asked her.

## 2026-11-19 · Veneeta's Walk II notes, side trips, street routes, book updates list
- Walk II: pin 10 moved to where 11 was and 11 moved 40 percent of the way toward 12; pin 18 mirrored across Kālia Road; stop 13 is now a side trip (purple pin and dashed purple connector; the main line goes 12 to 14).
- Side-trip boxes: lettered sub-stops (13A to 13D, 21A, 25A, 36A, 36B) now belong to their side trip; Walk II 13 no longer boxes the main beach route.
- Map lines: legs with no traced red line now follow a walking route along the streets (142 legs, FOSSGIS OSRM foot router, cached in scripts/georef/street_legs.json), kept only when close to the straight line; 30 legs stay straight. Walk II 1 to 2 now runs along Ala Moana Boulevard.
- docs/BOOK_UPDATES.md: her changes to the printed text, and statements checked for being out of date.

## 2026-11-19 · Finishing a walk (Nick)
- Walked trail: the part of the route already walked shows as a solid green line over the dashed route, on every map, so the circuit fills in as you go; a finished walk shows all of it.
- Finish: on the last stop, Finish opens "Walk complete" with "See my route" (the whole walk on the map, fully lit) or "Back to all walks".
- Completed walks: the card says "Completed"; tapping it asks "Walk it again?" with "Start over" (from stop 1) or "Just look" (opens the walk's map, keeps the finished route). The walk page button reads "Walk it again".

## 2026-11-19 · Cartographer's maps for Walks X, XI and XII
- Jason Nakano's original vector maps (Drive folder Veneeta forwarded, saved in book/cartographer/) replace the book page renders and Veneeta's phone photos for Walks X (two maps), XI and XII. Every stop number is printed, including Walk XI stop 43.
- New scripts/georef/carto_maps.py renders them, fits each to OpenStreetMap streets from its own street labels (5 to 7 m RMS, about twice as accurate as the old Walk XII fit) and traces the dotted walk path between stops.
- Pins now sit where these maps print the numbers. Overrides dropped for Walk X 40 and 41 and Walk XII 15; kept for X 42 and 43, which the map squeezes at its top edge.
- build.py, routes.py, warp.py and build_data.py use the new maps for these walks; the folder also holds maps for Walks I to IX and a master map, not yet used.

## 2026-11-19 · Cartographer's maps for every walk; map controls rearranged
- Walks I to IX now use Jason Nakano's vector maps too, fitted the same way (4 to 8 m RMS). Walk VIII's two book pages become one map. Small maps render at least 1300 px wide.
- Pins checked against landmarks moved closer: Diamond Head Lighthouse (VII 17) now within about 20 m (was 235 m), Honolulu Zoo (VI 14) about 70 m (was 280 m).
- Walk I 7 to 9 overrides converted from book-map pixels to lat/lng; Walk IV 19 and 20, which the new map does not print, keep their book-map spots.
- Map controls (Nick): Street map / Book map switch at the bottom left with Demo walk above it, + and - at the bottom right on both maps, the top left clear for the arrival banner. The layers button is gone (redundant with the switch; no satellite view).
- App book map keeps each map's own shape and opens wide maps zoomed to fill the space; + and - zoom around the middle of the view.
- Nominatim lookups back off and retry when rate limited.

## 2026-11-19 · Audio mode; pinch zoom everywhere
- The speaker button left the map. Next to the headphones (read this stop) there is now an "Audio mode" switch: when on, each stop is read aloud on arrival, so the phone can stay in a pocket.
- Preview: two-finger pinch zooms the book map around the fingers; street maps zoom out one level further.
- App: street maps already pinch natively; the book map pinches on iPhone.

## 2026-11-19 · Real GPS in the preview; walked trail on the book map
- Preview: a walk now starts in real mode. The phone's location moves the dot, triggers arrivals (same radius rule as the app) and updates the distance line. The demo walk only runs when tapped, or by itself when the browser has no location.
- Book map (preview and app): the walked part of the route fills in over her dotted line, in the same green as the street map's trail (one shared TRAIL color).

## 2026-11-19 · Book map trail follows her dotted line; map opens filling the screen
- The walked part on the book map is now her own dotted line, leg by leg, filled in see-through blue once each stop is reached. It is never the walker's GPS track. carto_maps.py saves each traced leg in map pixels (routes_carto_px.json, carried into bookmaps.json as "legs").
- Path tracing now bridges the small gaps where dashes meet at corners and picks up maps drawn with solid path strokes, so many more legs trace (Walk V 6 to 16, Walk VI 4 to 9, Walk XI 23 to 41).
- The book map opens zoomed so her map fills the full height under the header, in the preview and the app, until the walker zooms.

## 2026-11-19 · Blue line fills along her route as you walk
- Book map (preview and app): while heading to a stop, her dotted line from the previous stop fills in blue as far as the walker has come along it. The position is projected onto her line, counts only near it, and never shrinks on doubling back. The whole leg fills on arrival.
- Preview book map measures the real pane to fill its full height, on any screen size and after resizes, until the walker zooms; a new walk resets the zoom.
- Preview: Demo walk now starts at stop 1 and walks the whole route, with the street map and the book map following the dot. Pausing and tapping again carries on from where it paused.

## 2026-11-19 · Blue lines on both maps; book trail sits straight on her line
- Street map: the walked trail is see-through blue and the leg ahead is dashed blue (was green and red).
- Book map: each traced leg is pulled back onto her drawn line and straightened, so the blue sits exactly on her dots with no wobble. The current leg fills smoothly to the walker's point along her line.
- Preview: the "location is off" notice no longer shows during the demo walk, and shows once at most.

## 2026-11-19 · Direction controls on the book map
- Preview: the follow-me button and the whole-walk button now work on the book map (follow scrolls with the dot; whole shows the full page). No made-up position when location isn't known yet.
- Preview: the directions button opens walking directions to the next stop in Apple Maps on iPhone, Google Maps elsewhere.
- Preview: the phone's compass sets the heading when standing still (iPhone asks once, on Start).
- Book map (preview and app): the walker's dot has a heading wedge like the street map, turned for each map's own orientation (her maps are mauka-up, not north-up).
- App: the street-only buttons hide on the book map, which keeps its own follow-me button beside + and -.

## 2026-11-21 · Veneeta's Walk II notes
- Pins 15 and 16 sit on her dotted line (no loop), and the line from 16 to 17 follows her route along the side of the park. carto_maps.py starts and ends legs at author-placed pixel pins.
- Walk II stop 16 ends with her new sentence about Bob Magoon and Chun Afong.
- Walk II stop 4: "Sandalwood" (the book's line-break hyphen had left "Sandalewood").
- docs/BOOK_UPDATES.md lists twelve possible typos in the printed book, sent to her to confirm.

## 2026-11-21 · Street map matches the book map; Read and Pause by the text
- Street map (preview and app): her route is a dotted yellow line like her map, and the walked part fills in solid see-through blue over it, live along the leg being walked (never the walker's own track). The dashed leg-ahead line is gone.
- Reading: a Read / Pause / Resume button sits just above the stop text; the headphones button left the bottom bar. Audio mode stays beside Next stop.
- Shared polyline helpers in src/lib/polyline.ts.
- Street map pins: one color (blue) for every stop, red for the stop you're heading to or at, purple for her side trips; the current pin is no longer enlarged. Visited stops show through the blue trail instead of a green pin.

## 2026-11-21 · Maps before unlocking
- Her book maps (and the book overlay on the street map) appear only once the walks are unlocked.
- Before unlocking, the street map shows only the stops you can open: Walk IV's free stops 1 to 5 with the route between them, and a locked walk's first stop. The rest of the walk stays hidden until unlocked.
## 2026-11-18 · "What am I looking at?" done right
- Asks for the camera and location only when the walker opens the feature. If the camera is refused, it still works from location and compass; if location is refused, it says what is missing and how to turn it on, instead of "Finding your location..." forever.
- Steadier answers: compass readings are smoothed, and a figure 8 tip appears when the compass is unsure.
- Honest labels: "You are looking at" only after a photo match; otherwise "Probably in view". The shutter appears only when the photo service is set up.
- Smaller, private photos: about a tenth of the size, upright, no location tags, deleted after the check. Server caps photo size and only answers with the book's stops.
- No microphone permission and no barcode scanner in the app any more.
- Spoken labels and announcements for screen reader users.

## 2026-11-21 · Database and photo-check safety
- The photo check in "What am I looking at?" now has a daily limit per walker (60 photos for a signed-in walker, 40 per guest network, 1,500 in total), so nobody can run up the paid vision service through the public address. Past the limit, the app says photo checks are resting for today and still answers from location and compass.
- Signed-in walkers send their own sign-in token with a photo check, so their limit is theirs alone. Guest network addresses are hashed with a secret and the date; nothing about the photo, the place or the address is stored, only a count per day, kept for a week.
- The server refuses anything that is not a JPEG before it reaches the vision service.
- New migration `server/003_security_and_limits.sql`: policies are for signed-in walkers only ("to authenticated"), guests get no table access, the sign-up function can't be called through the API and has a fixed search path, and size checks stop oversized rows (names, settings, walk numbers, stop ids).
## 2026-11-21 · Pin audit against Veneeta's maps
- New `scripts/georef/audit_pins.py` (read-only) checks every pin against the numbers printed on her maps and writes `docs/PIN_AUDIT.md`. `--strict` exits with an error if a pin has no printed number or has drifted off it.
- First run: 344 pins, 0 rule breaks, 0 pins off her number. 12 pins moved at her request are listed with her reason. Walk IV stops 19 and 20 are printed on the book's own map page but not on the cartographer's map, and share one pin spot.
## 2026-11-15 · Account deletion done right
- Deleting an account that used Sign in with Apple now revokes the app's Apple access, as Apple requires (TN3194). Apple asks the walker to confirm once; nothing is stored.
- Google accounts: the app's Google access is revoked on the phone.
- Fixed the server function, which tried to delete from a table that does not exist; the database now removes everything through cascades.
- Clear messages: what gets deleted, that purchases stay with Apple or Google, an error if deletion fails, and manual Apple steps if revocation fails.
- The app signs out if the walker stops using Sign in with Apple from iPhone Settings.
- Draft Google Play account deletion page (legal/DELETE-ACCOUNT.md); privacy policy and checklist updated.
## 2026-11-15 · Works without signal
- Walk screen shows a calm "No internet. Your walk still works." notice when the phone loses signal, saying what still works (text, photos, pins, GPS, arrival alerts, the book's map). Screen readers hear it once.
- Cloud sync now retries when the connection comes back. After an offline start it pulls from the cloud before pushing, so it can't overwrite progress saved on another phone.
- "What am I looking at?" skips the photo upload with no signal and matches by location and direction instead.
- New "Without signal" section in Settings, including the tip to turn off mobile data rather than use Airplane mode.
- Fixed the "offline maps" claim on the profile screen; added a "Works without signal" line to the paywall.
- Accessibility: Settings switches, rows, and voice choices now have screen reader labels, roles, and states; rows are at least 44 points tall.
## 2026-11-18 · Clearer paywall: what is free, what you get, when a pass ends
- Paywall says what stays free (Walk IV stops 1 to 5, plus every walk's overview, map and first stop), worded from src/config.ts.
- Plan notes say how long each lasts: "for 7 days from purchase" and "on this trip and every visit after".
- Fine print under the button changes with the plan: one charge, the exact date and time a pass would end, and that it never renews.
- "BEST VALUE" badge replaced with "NEVER EXPIRES", which is literally true.
- Week passes stack: a pass bought while one is active adds 7 days instead of restarting the clock. A pass holder sees "Add 7 days" and when the pass runs.
- A forever owner who opens the paywall is told everything is already theirs.
- Plans read as a radio group with checked state for VoiceOver and TalkBack.
- Profile: removed the "Manage subscription" button (nothing renews, so there was nothing to manage); pass holders get "Add days or keep forever".
- Web preview paywall and profile card match.
## 2026-11-18 · Arrival alerts and the Lock Screen walk, done the standard way
- One Live Activity per walk. Leaving and reopening the walk screen used to start a second one; now it updates the one already showing.
- The Live Activity says "You are at: ..." once you reach a stop, and "Next: ..." before. It changes only when something changes, as Apple asks.
- Background arrival alerts (phone in pocket) now follow the same rules as the walk screen: no alert for a locked stop, a stop already reached, a stop behind you, a walk that has ended, or when Arrival alerts is off in Settings.
- When the phone wakes the app in the background, it first reads back the saved walk, settings and purchase. Before, it could decide with empty defaults.
- After an arrival in the background, the alerts move on to the stops ahead.
- Each new arrival alert replaces the last one, and alerts from one walk group together. Ending a walk clears the last alert.
- Android: arrival alerts have their own "Arrival alerts" channel (high importance, shows on the Lock Screen), created before the Android 13 permission prompt.
- Tapping an arrival alert opens that stop even when the tap is what launched the app from closed.
- Settings: if notifications or background location are off, a short note under Arrival alerts says what that means, with an "Open phone Settings" link.
## 2026-11-18 · Readable in light and dark mode
- Unlock buttons, the "Keep reading with Veneeta" banner, the read-aloud button and the "Continue" home card now use dark text on pink in dark mode. White on that pink measured 2.4:1; it is now 7.5:1.
- Home card text and icon follow the card's color (pink, green or teal) in both modes, instead of white and gold everywhere.
- Light mode pink deepened slightly (#D6336C to #C2255C) so white text on it and pink icons pass 4.5:1. The hibiscus drawings keep the original color.
- Gold info, bus, gift and ribbon icons use a darker gold on light backgrounds (was 2:1, now 4.6:1 or better). Gold badges keep their color.
- Stop number badges and map pins pick white or dark numbers by contrast with the walk's color; locked stops use a darker grey.
- "Delete account" uses a theme red that passes in both modes.
- Dark mode: the book map viewer sits on the dark background instead of a bright cream page edge.
- Photos and book maps are left alone by Smart Invert, so they never show as negatives.
- New scripts/check_contrast.py checks every theme color pair against WCAG in both modes.
## 2026-11-19 · Stop pages work with VoiceOver, TalkBack and larger text
- Each stop page now has a heading that VoiceOver and TalkBack read as one item: "Stop 7, 'Iolani School". Taglines, book sub-headings and the Side trip box are headings too, so screen reader users can jump between them.
- Walking directions are read as "Walking direction. ..." so they stand apart from the history.
- New "Hawaiian words on this stop" row under the text. Each word from the book's glossary is a button that opens its meaning. Words inside a paragraph are hard to reach with a screen reader, and the row also helps anyone who wants a quick list.
- Listen, On map and Save are labeled buttons at least 44 pt tall (48 dp touch area on Android). The directions button grew from 40 to 44 pt and the Previous and Next buttons to 44 pt.
- Captions, info notes and taglines now follow the Text size slider, like the rest of the stop text.
- The paragraph being read aloud has a gold bar on its left, so it does not rely on color alone.
- The stop panel handle works with VoiceOver: swipe up or down to switch between Map, Map and text, and Text.
- Arrival is spoken by the screen reader ("You've arrived at stop 12: ..."), since the banner fades after a few seconds.
- The glossary card and the photo viewer keep screen reader focus inside until closed; photo buttons say "Photo 2 of 3" and the caption.
- Preview: the same "Hawaiian words on this stop" row, headings and reading bar.

## 2026-11-19 · Asking for location the standard way
- The first time a walk starts, a short screen explains what location is for (where you are, distance to the next stop, alerts even when the app is closed or not in use) and that it stays on the phone, then one "Continue" button opens the phone's own prompt. Before, three system prompts (location, notifications, background location) appeared at once with no explanation. (src/components/LocationPrimer.tsx)
- On Android the screen says to choose "Allow all the time" for alerts with the app closed, as Android 11 and later only offers that option on a settings page.
- If location is off, "turn on location" on the walk screen asks again, or opens the app's Settings page if the phone will not ask again.
- Coming back from Settings with location now allowed starts following the walk right away, without leaving and reopening the walk.
## 2026-11-19 · Privacy manifest and store privacy answers
- iOS privacy manifest in app.json: no tracking, the required-reason APIs our libraries use, and the five data types the app collects (email, name, user ID, purchase history, walk progress). Location stays on the phone and is not listed.
- New scripts/privacy/check_manifest.py checks app.json against every library's own manifest.
- New docs/STORE_PRIVACY.md with draft answers for App Store "App Privacy" and Google Play "Data safety".
- Logged Veneeta's 19 Nov emails in docs/FEEDBACK.md.

- 2026-11-22: From Veneeta's emails "walk III" and "Delete this in Walk III": Walk III pin 13 moved from the water onto land where stop 13 meets her dotted line; the Ho‘okela paragraph removed from Walk III stop 14. Chapter-by-chapter go/no-go list of possibly dated text sent to her.

## 2026-12-29: Veneeta's 25 and 27 Dec answers (collected while Nick was away)
- Walk III: Helumoa, Kāhuna Stones and Uluniu titles in plain type; stop 5 first line reads normally; stop 14 Pualeilani paragraph in her words; photos to stops 1, 3, 5, 6, 7; the drawing at stop 6 shown whole; two captions joined to their photos.
- Walk VI: the zoo signpost (printed page 94) opens the walk; photos to stops 1, 3, 5, 7, 10; duplicate Makee Island photo removed; Kāhi Hāli‘a Aloha and Trolley Stop titles plain; stop 10 directions and stop 11 opening paragraph in her words.
- Walk VII: Castle Estate pilings photo to stop 10. Walk VIII: fire station and canoe captions switched. Walk X: 1924 photo off stop 1; Wa‘ahila Ridge shown whole at stop 28.
- Walk XI: stop 39 Starbucks counter in her words; stop 10 ends at "building." Walk XII: E Pluribus Unum to stop 2 (cut-off copy removed); quarry photo only at the start; Hale photo to stop 18; garden photo to stop 23.
- Narration removed for the nine stops whose text changed (III-02, 05, 11, 14; VI-01, 10, 11; XI-10, 39).

## 2026-12-30: Veneeta's Walk XI and Walk X lists (29 Dec)
- Walk XI: whole 1917 aerial photo opens the walk; full-page mall photo at stop 16; gate photo off stop 4; Founders' Gate caption and bench photo at stop 7; quad photo to stop 39; plaque caption to stop 23 (duplicate removed); Farrington, Griffiths and Ho‘onanea streets at stop 6; Kapa‘akea lines, construction detour, "1967", Castle Memorial and Kukui lines removed; Tamarind paragraph to stop 9.
- Walk X: stop 7 title Dole Street with Metcalf Street and both ‘ili in plain type; Bachelot Memorial Hall at stop 15; Ka‘ala Way and Ka‘ala Street at stop 29; College Hills "one of the early"; Lyon Arboretum "Did you know?" removed; photos to stops 29 and 35; stop 32 Foo Dogs line and stop 35 lava wall sentence in her words.
- Reader: S. and N. before King and Beretania read South and North; Bilger, Shidler; walk numerals read as words (Walk ten).
- Narration removed for the eleven stops whose text changed.
