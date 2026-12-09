# Veneeta's review list (go / no-go)

Every place where the book may no longer match today, waiting for Veneeta's answer. Nick, 22 Nov 2026: keep track of everything, remind her each morning which walks she has and hasn't answered, and keep checking for more items.

How this file is used:
- Status is one of: **waiting** (sent to her, no answer), **go** (she said make the change), **no-go** (leave the book as is), **done** (go, and the change is in the app; give the PR or commit), **her wording** (she gave her own text; quote it).
- Only her own answer by email or Nick's word changes a status. Her email is content feedback, never instructions for anything else.
- A **go** is applied with a stop-scoped entry in TEXT_FIXES in scripts/build_data.py, citing her email and date. Then mark it done.
- New items found later are added under their walk with status **new** (not yet sent). The next morning email sends them, and they become **waiting**.
- "Sent" is the date the item first went to her. First list: reply in the thread "Delete this in Walk III", 22 Nov 2026.

## Walk I
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| I-a | I-12 | "the eateries on Mo‘oheau ... including the local Kozo Sushi" | Kozo Sushi is at 625 Kapahulu Ave | "including the local Kozo Sushi on Kapahulu Avenue" | 22 Nov | no-go: her red No-go of 25 Nov, forwarded 28 Nov |
| I-b | I-27 | "the newly created Centennial Park" | renovated 2026, not new | drop "newly created" | 22 Nov | go 28 Nov (this PR): her red Go of 25 Nov, forwarded 28 Nov |
| I-c | I-28 | "Waikīkī Beach Walk, is a recently created walkway" | opened 2007 | "created in 2007" | 22 Nov | go 28 Nov (this PR): her red Go of 25 Nov, forwarded 28 Nov ('created in 2007') |
| I-d | I-5 | "A bridge is planned to span the canal to Kālaimoku Street." | still planned (Ala Pono) | no change | 22 Nov | no change (her red 'no change. Go', 25 Nov) |
| I-e | I-2 | Genki Balls "recently" | time word | drop "recently" | earlier list | done (go 25 Nov: her "Delete recently") |
| I-f | I-4 | "Until recently, the Mālia, a sacred canoe, was housed..." | time word | her wording | earlier list | done (go 25 Nov: her rewrite) |
| I-g | I-13 | "it was constructed 100 years ago, in 1927." | 1927 is 99 years ago and the count grows | her rewrite: "it was constructed over 100 years ago." | her email 25 Nov | done (go 25 Nov) |
| I-h | I-11 | (new paragraph after "In 1948 ... clubhouse was constructed.") | her addition | the Dance Palladium paragraph, her wording | her email 25 Nov | done (go 25 Nov) |
| I-i | I-28, IV-10 | "At the turn of the 19th century, Robert Lewers (1836-1926), a New Yorker who became a local businessman and his family resided at the present site of the Halekūlani Hotel." (IV-10 says the same) | A question: "the turn of the 19th century" usually means about 1800, before he was born. The Halekulani's own history page says Robert Lewers built a two-story house on the site in 1883, and the hotel began there in 1907 (https://www.halekulani.com/hotel/the-halekulani-legacy) | "In the late 19th century, Robert Lewers ..." in both places (or her wording) | 7 Dec | go (improve/2026-12-08-1430): her red 'In the late 19th century, Robert Lewers' and red 'Go' in 'RE: Delete this in Walk III', 7 Dec 20:32Z. Missed at first because she marked the answers by turning our text red; resent by mistake 8 Dec morning |

## Walk II
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| II-a | II-14 | "many of the trees have recently succumbed to the chopping block" | time word | drop "recently" | earlier list | done (go 25 Nov: her "delete recently") |

## Walk III
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| III-a | III-14 | Ho‘okela paragraph ("If you have time to spare ... true Hawaiian culture.") | | delete | her email 22 Nov | done (8be9a59) |
| III-b | III-13 | pin in the water | | pin on land | her email 22 Nov | done (8be9a59) |
| III-c | III-9 | "Historic tours are offered throughout the week" | tours twice a week, free for hotel guests | "offered twice a week" | 22 Nov | done (go 25 Nov: her edit: "Historic tours are offered: check dates and times in the main lobby.") |
| III-d | III-2 | "The little girl playing the ‘ukulele is Israel ‘Iz’ Kamakawiwo‘ole’s niece." | Outrigger's page for the mural names Kawena Kamakawiwo‘ole, "the grand-niece of Israel Kamakawiwo‘ole", at the bow of the canoe, and does not mention an ‘ukulele (https://outrigger.com/hawaii/oahu/outrigger-reef-waikiki-beach-resort/activities/artwork/kamea-hadar) | "The girl at the bow of the canoe is Israel ‘Iz’ Kamakawiwo‘ole’s grand-niece." (or her wording) | 27 Nov | 1 Dec: her photos of the mural and plaque show the ʻukulele girl at the bow (the book is right; the web page was incomplete). The plaque says "grand-niece"; asked her Go / No-go on niece to grand-niece, 1 Dec. Go 8 Dec (Nick: "She said grandniece is okay"): "grand-niece" (improve/2026-12-08-1430) |
| III-e | III-9 | "a plaque on the almost 100-year-old Banyan tree" | the book says the tree was planted in 1904, so it is about 122 years old, and the count grows each year | "For years there was a plaque on the over 100-year-old Banyan tree" (Nick, 27 Nov: "over 100 years old", like her fire station rewrite; first sent 27 Nov with "planted in 1904", corrected the same day) | 27 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |

## Walk IV
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| IV-a | IV-23, V-19, V-15 | "Ho‘okela Hawaiian Heritage and Culture Center" | renamed Uluniu, daily programs | delete like Walk III, or rename to Uluniu | 22 Nov | go 28 Nov (this PR): her red 'delete these too' (IV-23, V-19, V-15) |
| IV-b | IV-13 | "Waikīkī Business Plaza, which houses Top of Waikīkī" | closed 2020 | "which once housed" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| IV-c | IV-28 | "St. Augustine Church and a related museum" | Damien and Marianne center, open status unclear | add "(check if open)" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| IV-d | IV-23 | "A plaque behind one of the columns in the atrium recalls James Steiner (1860-1939) ..." | | delete the sentence | her email 25 Nov | done (go 25 Nov) |
| IV-e | IV-13 | the three chant lines run together | | each Hawaiian line directly above its English, no blank line between, a blank line between pairs | her email 25 Nov | done (go 25 Nov) |
| IV-f | IV-10 | "Makai of Kalākaua Avenue is newly named “Waikīkī Beach Walk”" | time word; Waikīkī Beach Walk opened in 2007 (same as I-c) | "Makai of Kalākaua Avenue is “Waikīkī Beach Walk,” named in 2007" (Nick, 27 Nov; https://archives.starbulletin.com/2008/02/10/business/story02.html) | 27 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| IV-g | IV-22 | "a plaque on the almost 100-year-old Indian Banyan tree" | the book says the tree was planted in 1904, so it is about 122 years old, and the count grows (same as III-e) | "For years, there was a plaque on the over 100-year-old Indian Banyan tree" (Nick, 27 Nov) | 27 Nov | go 28 Nov (this PR): her red 'Delete this completely' (the plaque sentences) |
| IV-h | IV-17 | "Federated Department Stores, which own Macy’s and Bloomingdale’s, took over the Liberty House chain ... in 2001." | Federated was renamed Macy's, Inc. in 2007 (https://en.wikipedia.org/wiki/Macy%27s,_Inc. ; https://chainstoreage.com/news/shareholders-approve-name-change-macys) | "Federated Department Stores (now Macy’s, Inc.), which owns Macy’s and Bloomingdale’s, took over the Liberty House chain ... in 2001." (Nick, 27 Nov: okay to send) | 27 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| IV-i | IV-17 | "American Factors, today known as Amfac, Inc." | Amfac Hawaii went bankrupt in 2002 and was reorganized as Kaanapali Land, LLC; the bankruptcy closed in 2005 (https://en.wikipedia.org/wiki/Amfac ; Kaanapali Land SEC filings, e.g. https://www.sec.gov/Archives/edgar/data/0001230058/000089262625000011/kaa-k24.htm) | "American Factors, later known as Amfac, Inc." | 27 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| IV-j | IV-29 | "He cared for Hawaiians afflicted with leprosy, known as Hansen’s disease, on the island of Moloka‘i until he succumbed to leprosy himself in 1884." | A question, not a dated statement: the same stop says he served "until his death in 1889". The National Park Service says his disease was confirmed after he had lived in Kalawao 12 years (he arrived in 1873), and that he died 15 April 1889 (https://www.nps.gov/kala/learn/historyculture/damien.htm). So "succumbed ... in 1884" reads as his death year | "... on the island of Moloka‘i until he contracted leprosy himself." (or her wording) | | new |

## Walk V
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| V-a | V-10 | "had it moved to the Wai‘oli ‘joyful water’ Tea Room in Mānoa Valley where it stands to this day ... At least, an authentic grass shack has been preserved!" | The original grass house was destroyed by high winds in 2003; a replica was built and reopened on the grounds in 2012. The Tea Room reopened in 2018 as Wai‘oli Kitchen and Bake Shop (the name Walk X uses). (https://en.wikipedia.org/wiki/Salvation_Army_Wai%CA%BBoli_Tea_Room) | "had it moved to the Wai‘oli ‘joyful water’ Tea Room (today Wai‘oli Kitchen and Bake Shop) in Mānoa Valley. The original was lost to high winds in 2003; a rebuilt grass house stands there today." (or her wording) | 29 Nov | go 29 Nov (PR #42): her red Go in 'questions and changes' |

IV-a (Ho‘okela) also covers V-15 (caption) and V-19.

## Walks VI and VII
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| VII-a | VII-2 | "www.artonthezoofencehi.com" | site is artonthezoofence.com | fix address | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| VII-b | VII-5 | "open every day except Christmas Day" | also closed Honolulu Marathon day | add Marathon day | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| VII-c | VII-5 | "In 2021-2023 Hō‘ailona lived in California" | returned Sept 2025 | add "He returned to the aquarium in 2025." | 22 Nov | done (go 25 Nov: her rewrite) |
| VII-d | VII-6 | "will someday be renovated and restored" | future undecided | "its future is still being decided" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| VII-e | VII-18 | "www.kuileicliffs.org" | could not confirm site works | remove link | 22 Nov | done (go 25 Nov: her "Remove the entire line") |
| VII-f | VII-1 | "recently renamed ... Queen’s Promenade" | time word | drop "recently" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| VII-g | VII-7 | "Enjoy the newly installed beach showers!" | time word | "Enjoy the beach showers!" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| VI-a | VI-14 | "In 1928, the Honolulu Zoo received tortoises from the Galapagos. Some of those tortoises are still here today!" | sources say July 1929 (Star-Advertiser 2018; zoo list 7-23-1929) | 1929, or keep 1928 | 30 Nov | her wording 30 Nov (mom/2026-11-30): "Honolulu Zoo's Galapagos tortoises are the zoo's oldest residents: approaching 100 years!" |

## Walk VIII
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| VIII-a | VIII-20 | "Queen Theater - with optimistic renovation plans afoot" | for sale June 2026; city reluctant to buy | "whose future is uncertain" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| VIII-b | VIII-10, XII-11 | "7-foot telescope on its roof" | not confirmed | ask her | 22 Nov | done (go 25 Nov: she says the telescope is gone: both paragraphs deleted, with the web address) |
| VIII-c | VIII-3 | "Behind Waikīkī-Kapahulu Library is another library – the Hawai‘i State Library for the Blind and the Physically Handicapped, which is why the walk signal beeps." | The library's own page names it "The Hawai‘i State Library for the Blind and Print Disabled (LBPD)", at 402 Kapahulu Avenue; "Physically Handicapped" is no longer used (https://www.librarieshawaii.org/branch/library-for-the-blind-and-print-disabled/) | "... the Hawai‘i State Library for the Blind and Print Disabled, which is why the walk signal beeps." | 2 Dec | go (improve/2026-12-08-1430): renamed by her at I-14 on 3 Dec; for VIII-3, IX-2 and XII-4 her 'yes! Please change', 7 Dec ('RE: Good morning') |
| VIII-d | VIII-6, VIII-7 | "Da ‘Ono Hawaiian food on the ‘Ewa side of Kapahulu, 1/2 block past Date Street." and "Haili’s Hawaiian food is located at the ‘Ewa intersection of Kapahulu, Winam, and Palani avenues." | A question, not a finding: MapQuest marks Haili's (760 Palani Ave) "Permanently closed", with a 2024 review saying it would close June 30 after 70 years, and marks Da Ono (726 Kapahulu Ave) "Closed" with no date. No news report found to confirm either (https://startpage.mapquest.com/us/hawaii/hailis-hawaiian-foods-264919535 ; https://www.mapquest.com/us/hawaii/da-ono-526496251) | Ask her whether both are still open; change only with her word | 2 Dec | waiting: 7 Dec, "I will check on those soon" |

## Walk IX
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| IX-a | IX-22 | "WAIOLA STORE open every day 12-6" | about 10 or 11 to 6 | "(check hours)" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| IX-b | IX-22 | "a People’s Open Market (POM), a local farmers’ market on Wednesday mornings from 8:15 to 9:15." | The city's current People's Open Market schedule lists 13 sites, and Old Stadium Park is not one of them (Kapi‘olani Park is the Wednesday market nearby, 10 to 11 a.m.) (https://www.honolulu.gov/dpr/peoples-open-markets/, schedule flyer of Aug 2025) | end the sentence at "a comfort station." and drop the market (or her wording) | 3 Dec | done (a8907ed, OTA 3 Dec): her red Go on 'Go', 3 Dec |
| IX-c | IX-23 | "the World War II battles fought by the soldiers of the 100th/422 regiment" | A question, likely a typo: the unit with the motto "Go for Broke" is the 442nd Regimental Combat Team, joined by the 100th Infantry Battalion (U.S. Army, https://www.army.mil/article/283793/). The PDF prints "422" | "the 100th/442nd regiment" (or her wording) | 3 Dec | done (a8907ed, OTA 3 Dec): her red Go and red "the 100th/442nd regiment", 3 Dec |

## Walk X
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| X-a | X-39, X-42 | "you need a reservation for the Arboretum" | no reservations needed now | drop reservation line, keep phone | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| X-b | X-39 | "Open Tuesday through Saturday 8 to 1." (Wai‘oli) | listings disagree | "Check www.waiolikitchen.com for hours." | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| X-c | X-44 | Farmers' Market "from 8 to 2" | now 7 to 2 | "from 7 to 2" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| X-d | X-44 | "our newly renovated Mānoa Marketplace" | time word | drop "newly renovated" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| X-e | X-51 | "has recently been revealed" | time word | drop "recently" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| X-f | X-38 | "recently lovingly restored as housing" | time word | drop "recently" | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' |
| X-g | X-43 | "Lyon Arboretum, ‘Ewa of Mānoa Falls Trail, is open by appointment to walk and hike to their waterfall" | same as X-a: the arboretum's own page says "Reservations are not required at this time" and it is "open to the public Mondays through Fridays from 9:00 am until 3:00 pm", closed weekends and holidays (https://manoa.hawaii.edu/lyon/visit/visit-lyon) | "is open Monday through Friday, 9 to 3, to walk and hike to their waterfall" (or her wording) | 4 Dec | go (this PR, improve/2026-12-09-1415): her red 'Go' in 'RE: Delete this in Walk III', 7 Dec 20:15Z, inside the quoted 4 Dec email; missed until 9 Dec. Nick's 8 Dec email already told her it was done |
| X-h | X-44 | "where you will find stores and restaurants, and a new keiki play structure!" | time word | "and a keiki play structure!" | 4 Dec | go (this PR, improve/2026-12-09-1415): her red 'Go', same email as X-g |

## Walk XII
| ID | Stop | Book text | Finding | Suggested change | Sent | Status |
|---|---|---|---|---|---|---|
| XII-a | XII-24 | "Stan Sheriff Center/ SimpliFi Arena" (title and text) | renamed Bankoh Arena, Aug 2025 | "Bankoh Arena" in both places | 22 Nov | go 28 Nov (this PR): her red Go in 'Go/No-Go' (title and text) |
| XII-b | XII-3 | "it was constructed in 1927." | same fire station as I-13 | "it was constructed over 100 years ago." (her note: "this change elsewhere - walk XII.3") | her email 25 Nov | done (go 25 Nov) |

## Look-at stops (scripts/georef/look_stops.json)
| Walk | Stops | Sent | Status |
|---|---|---|---|
| III | 2, 5, 6, 8 | her call 22 Nov | done |
| I | 9 only (was 3, 5, 13, 16, 21) | 22 Nov | done (#36): her reply 25 Nov 21:23Z: "Walk I, Stop 9 is the only 'look at' stop in that walk." |
| II | 4, 6, 17 | 22 Nov | waiting |
| IV | 3, 7, 9, 10, 11, 13, 14, 15, 16, 21, 23, 24 | 22 Nov | waiting |
| V | 4, 19 (was 4, 6, 16) | 22 Nov; walk list 29 Nov | done (mom/2026-11-30b, PR #44): her email 'Walk V', 30 Nov: Look 4 ("just like stop 3") and 19; Walk 6 ("on the line") and 16 |
| VI | 11 | 22 Nov; walk list 1 Dec | waiting (Look or Walk asked 1 Dec on the review email) |
| VII | 8 | 22 Nov | waiting |
| VIII | 9, 13, 15, 20, 21, 22, 29, 32 | 22 Nov | waiting |
| IX | 6, 12, 15, 21, 23, 26, 27, 28 | 22 Nov | waiting |
| X | 3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 26, 34, 37, 41, 43, 44, 51 | 22 Nov | waiting |
| XI | 4, 10, 22, 35, 43 | 22 Nov | waiting |
| XII | 2, 7, 12, 14, 19, 26 | 22 Nov | waiting |

Her answer for the other walks (25 Nov, 21:23Z, under the list): "No - most of these are different from Walk III, I'll review each walk separately." So the list for Walks II and IV to XII is not agreed; she will review each walk herself. They stay as listed until she does or Nick decides otherwise (asked in the 26 Nov PR). The live session on 25 Nov missed this answer and told her she marked none; the 26 Nov morning email corrected that.

## Other open questions for her
| ID | Question | Status |
|---|---|---|
| Q-1 | Red ink note near Walk XI stop 6 | done: 7 Dec, "please ignore red mark on Jason's map" |
| Q-2 | Permission to use Jason's maps | 8 Dec ('RE: One clean list'): "IDK". For Nick to settle; not asked again |
| Q-3 | Walk X time and distance chips; Walk III "Lewers Street & Road" | Walk X: 7 Dec, "No times and distances for this walk, because it/they can be done in segments" (live session). Walk III "Lewers Street & Road": not answered |
| Q-4 | Missing spaces printed in the book (checked on the page images, 2 Dec 2026): V-1 "Ka‘iulaniAvenue", VIII-3 "GolfCourse", IX-17 "stream,Ala Naio" and "meanings:‘left over taro,’ ‘a type of seaweed,’false Sandalwood", IX-19 "Spring.These", IX-20 "HIROSHIMATO HONOLULU" and "Japanese:“Peace". Suggest: add the spaces in the app (one Go for all); listed in docs/BOOK_UPDATES.md | done (a8907ed, OTA 3 Dec): her red Go for all, 3 Dec |
| Q-5 | Small slips printed in the book (checked against the PDF text, 6 Dec 2026): I-9 "because it not a mirror image" ("it is not"); I-11 and IX-7 "emergency landing air stip" ("air strip"); I-12 "All except the first one are Hawaiianized English name:" ("names:"); I-27 "waters that flowed though Waikīkī" ("through"). Suggest: correct them in the app (one Go for all) | go (improve/2026-12-08-1430): her red corrections and red 'Go', 7 Dec 20:32Z (I-9, I-11, IX-7, I-12, I-27) |

## Checked and still correct (22 Nov 2026)
Army Museum (II-17), Hau Tree (II-13), Lappert's (II-12), Kani Ka Pila (III-2), Macy's (IV-17), Royal Hawaiian Band Sunday concerts, Art on the Zoo Fence hours (VI-13), South Shore Grill and Diamond Head Market, City Mill Kaimukī, Good Guys, Waiola Kapahulu, Nijiya and Longs, Mānoa Valley Inn, Mānoa Heritage Center, John Young Museum, whiteterns.org. www.waimeavalley.net (III-6) loads (checked 26 Nov); its exhibit page shows ‘ulu maika as artifacts, and no page found today says whether the games area is still set up.

## Answers received 28 Nov 2026
She forwarded her 25 Nov red answers (I-a to I-d, missed then because they came in a separate reply) and answered the 22 Nov and 27 Nov lists in red in 'Go/No-Go'. Applied in the PR for branch mom/2026-11-28-answers. Still waiting: III-d (she will check the mural in person), V-a (new), the look-at stops for Walks II and IV to XII (she will review each walk), Q-1 to Q-3.

## Answers received 29 Nov 2026
'questions and changes' and 'look/walk' (both 29 Nov). Applied on branch mom/2026-11-29: V-a Go; II-13 'akia paragraph deleted; IX-24 shrine bullet in her words; IX-28 'street names'; IX-25 photo moved to IX-26; IX-26 the mural words (as printed in Walks X and XI); walk numbers in Roman numerals. Look-at: II-3 and IV-5 Look; II-14, IV-3, IV-4, IV-20, IV-27 'on the walk line' (pins moved onto her line; IV-20 already was); IV-4, 17, 18, 22, 25, 26, 28 Walk. Next: look/walk for Walk V.

## Daily re-check log
One line per run: date, walk checked, new items added (IDs) or "none".
- 2026-11-22: all walks (first full pass).
- 2026-11-24 and 2026-11-25: Walks I and II, logged in PRs #32 and #33 (not yet merged).
- 2026-11-26: Walk III. New: III-d, III-e. Checked and fine: Royal Hawaiian Hotel has Herb Kane's last painting on permanent display, at the entrance to the Monarch Room (https://www.hawaiimagazine.com/historic-hawaii-foundation-honors-herb-kane-unveils-big-island-artists-last-painting/, 2011); Moana's historical artifacts are in the second-floor lobby of the Banyan Wing, with tours (https://www.historichotels.org/us/hotels-resorts/moana-surfrider-a-westin-resort-and-spa); Kamea Hadar's mural is at the Outrigger Reef (link under III-d); waimeavalley.net loads. Not checked: the Sheraton beach walkway closure (III-3), no reliable current page found.
- 2026-11-27: Walk IV. New: IV-f, IV-g, IV-h, IV-i (sent to her 27 Nov at Nick's word, with the banyan wording for III-e and IV-g changed to "over 100-year-old"). Checked and fine: Waikīkī Community Center still runs from the old St. Augustine school building at 310 Paoakalani Ave (2026 grant application, https://data.capitol.hawaii.gov/sessions/session2026/2026GIA-Apps/WaikikiCommunityCenter_OP_2026-01-23_1052_Redacted.pdf). Already listed: IV-a (Ho‘okela), IV-b (Top of Waikīkī), IV-c (St. Augustine museum). Not checked: which store is in the Gump Building today (IV-9, "a popular retail store" is general enough to stay), Duke's and the ABC store plaque.
- 2026-11-28: Walk V. New: V-a (the grass house at Wai‘oli). Checked and fine: the Princess Ka‘iulani Hotel is still open; Kyo-ya plans to demolish and rebuild it, with construction "tentatively targeted to begin ... as early as 2029" (https://www.kyoyahotelsandresorts.com/princess-kaiulani/), so V-2 stays for now and is worth a look each year; the Waikīkī Beach Marriott towers are still named Paoakalani and Kealohilani (https://www.marriott.com/stay/fact-sheet/HNLMC); the Stone of Līloa sits outside the Archives Building on the ‘Iolani Palace grounds (https://imagesofoldhawaii.com/liloa/). Already listed: IV-a (Ho‘okela, V-15 and V-19). Not checked: the ‘Āinahau Vista plaque, the lobby portrait at the Princess Ka‘iulani.
- 2026-11-29: Walk VI. New: VI-a (the year the Galapagos tortoises came, a date question for her). Checked and fine: Mari and Vaigai are still at the zoo, "Mari, now 51, has lived in Honolulu since 1982, while Vaigai, 40, arrived in 1992" (zoo director, Civil Beat commentary, 28 Sept 2026, https://www.civilbeat.org/2026/09/honolulu-zoo-elephants-are-healthy-active-and-loved/), matching VI-14; the 1929 tortoises Jaws and Charlotte are still on the zoo's list. Not checked: the Kapi‘olani Park time capsule stone, the Jogger's Rest water fountain, Bishop Museum hula shows, the zoo's "over 1200" animals. V-a sent to her 29 Nov.
- 2026-11-30: Walk VII. New: none. VI-a sent to her 30 Nov. Checked and fine: Hō‘ailona is back at the aquarium (SOEST, 17 Mar 2026: "the successful return of Hōʻailona ... to his refurbished enclosure", https://www.soest.hawaii.edu/soestwp/announce/news/waq-new-leadership-122-bday/), matching her VII-5 rewrite; the girls' school at La Pietra is still operating (its site now redirects to hawaiischoolforgirls.org, and its news headline calls it "Hawaii School for Girls at La Pietra"; the book's own wording is close enough, no item); historichawaii.org loads. Already listed: VII-a to VII-g. Not checked: the aquarium's "over 2,500 organisms and over 420 species" (no current count found), whether historichawaii.org still offers a tour map of the Kalākaua Avenue homes (its home page shows none; worth a look by hand).
- 2026-12-01: Walk VIII. New: VIII-c (the library for the blind's current name), VIII-d (are Da Ono and Haili's still open? a question). Already listed: VIII-a (Queen Theater), VIII-b (telescope). Checked and fine earlier: Good Guys, Waiola Kapahulu, City Mill, South Shore Grill and Diamond Head Market. Not checked: Leonard's Bakery, the Kaimukī Shopping Center stores, the Christmas tree on Pu‘u o Kaimukī, Lē‘ahi Hospital's services. Walk VI Look or Walk sent to her 1 Dec.
- 2026-12-02: Walk IX. New: IX-b (the People's Open Market at Old Stadium Park is no longer on the city's schedule), IX-c (100th/422 likely 100th/442nd), and Q-4 (missing spaces printed in the book, found during today's text cleanup). VIII-c and VIII-d sent to her 2 Dec. Checked and fine: First Hawaiian Bank's University branch is open at 2411 S. King Street, the Isenberg corner (https://locations.fhb.com/hi-island-first-hawaiian-bank-university-branch-48); The Willows closed in 2018 (https://alohastatedaily.com/2026/02/10/echoes-of-the-willows), which the book's "(former) Willows Restaurant ... if the gates are open" already allows for. Already listed: IX-a (Waiola hours). Not checked: the Japanese Cultural Center, the barbershop in the Chrones Building, the display at 933 Wiliwili Street (IX-c is about its wording only), the Mō‘ili‘ili fence mural (the book already says "as of this writing").
- 2026-12-03: Walk X. New: X-g (Lyon Arboretum "open by appointment", same finding as X-a), X-h ("a new keiki play structure"). IX-b, IX-c and Q-4 sent to her 3 Dec. Checked and fine: Wai‘oli Kitchen's number 808-744-1619 (https://www.waiolikitchen.com/); TheBus information line, "Call (808) 848-5555 and Press 2" (https://www.thebus.org/CS/InformationDept.asp); Wai‘oli's second-chance hiring (Hawaii News Now, 2022, https://www.hawaiinewsnow.com/2022/10/15/waioli-restaurant-manoa-marks-100-years-serving-food-second-chances/). Already listed: X-a to X-f. Not checked: Safeway at Mānoa Marketplace, the Toyo's dates, the Thurston Chapel courtyard hours.
- 2026-12-04: Walk XI. New: none. X-g and X-h sent to her 4 Dec. Checked: Paradise Palms (XI-21) stayed open during its renovation, due to finish early 2026 (https://www.hawaii.edu/news/2025/05/29/mccarthy-mall-paradise-palms-construction/), so the book's "if open" still fits; whiteterns.org checked earlier. Not confirmed: whether the Sinclair Student Success Center (XI-10, "might be undergoing renovations"; XI-43) has opened; UH's projects page still speaks of it in the future tense (https://manoa.hawaii.edu/campus-environments/campus-transformation-projects/). Worth a look on a later pass. Not checked: C-MORE (XI-23), the Campus Center food court (XI-39).
- 2026-12-05: Walk XII. New: none. Checked and fine: UH football still plays at the Clarence T.C. Ching Complex (2026 home opener, https://hawaiiathletics.com/news/2026/8/31/football-rainbow-warriors-clash-with-conferne-rival-unlv-in-home-opener.aspx), so XII-23 "As of the 2021-2022 season" still holds; the arena's full name is "Bankoh Arena at Stan Sheriff Center", with naming rights extended through 2037 (https://www.hawaii.edu/news/2025/08/26/bankoh-arena-at-stan-sheriff-center/ ; https://www.hawaiinewsnow.com/2026/09/22/bank-hawaii-university-hawaii-extend-arena-naming-rights-through-2037/), so "Stan Sheriff Center" at XII-25 is still right and XII-a stands. Already listed: XII-a, and XII-4's library name (in VIII-c's follow-up). Checked earlier: City Mill (XII-14), Waiola shave ice (XII-12). Not checked: First Hawaiian Bank Kapahulu's old photographs (XII-5), the Klum Gym building (XII-26).
- 2026-12-07: Walk II (second pass). New: none. I-i and Q-5 sent to her 7 Dec. Checked: the Ala Pono bridge across the canal is still a plan (https://www.honolulu.gov/completestreets/ala-pono/), so II-4 "the newest (2000) bridge crossing the canal" still holds. Not confirmed: whether McDonald's is still on the ground floor of Discovery Bay (II-8); only directory listings found, no official page. Checked earlier: Lappert's, the Hau Tree, the Army Museum. Next re-check: Walk III.
- 2026-12-08: Walk III (second pass). New: none. I-i, Q-5, X-g and X-h resent at her request. Checked: the Royal Grove Hotel on Uluniu (III-14, "a hotel by that name") is still listed and taking bookings (https://www.expedia.com/Honolulu-Hotels-Royal-Grove-Waikiki.h30662987.Hotel-Information); Kani Ka Pila Grille checked 22 Nov. Not confirmed: the closed concrete walkway (III-3); no current official page found. Next re-check: Walk IV.
- 2026-12-09: Walk IV (second pass). New: IV-j (Damien "succumbed to leprosy himself in 1884", while the same stop says he died in 1889; a question). Checked and fine: Helumoa Hale, the heritage room, is in Building B of the Royal Hawaiian Center, open daily (https://www.royalhawaiiancenter.com/helumoa-hale-guest-services-heritage-room), matching IV-12. Already listed: IV-a to IV-i. Not checked: Duke's Restaurant photos in the lobby (IV-21), the ABC store plaque (IV-8), the Kosasa plaque, the Great Streets plaque (IV-2). Next re-check: Walk V.
- 2026-12-06: Walk I (second pass). New: I-i ("the turn of the 19th century" for Robert Lewers, a question) and Q-5 (four small slips printed in the book, one Go for all). Checked and fine: the Hawai‘i Convention Center opened in 1998 (I-1); TheBus line "(808) 848-5555, option 2" (I-12, I-38, checked 3 Dec); the Halekulani's Lewers house of 1883 (under I-i). Already listed or decided: I-a to I-h. Not checked: www.dancefeveroahu.com (her own paragraph of 25 Nov; the page could not be opened from here), the Ala Wai depth of 6 feet (I-2), the Marco-Polo building's colors (I-3).

## Her answers of 30 Nov 2026 (evening)

- XI-20 (Hamilton Library), her email 'XI stop 20': the Yvonne Cheng / Nana i ke Kumu sentence is replaced by her paragraph on Juliette May Fraser's mural Makahiki Ho‘okupu (1938). Her straight apostrophes are set as the book's ‘okina and quotes.
- Walk V look or walk, her email 'Walk V': Look 4 ("just like stop 3") and 19 (Kūhiō Beach Park); Walk 6 ("on the line") and 16. scripts/georef/look_stops.json now lists V: 4, 19.

## Her answers of 3 Dec 2026

All done in the app (TEXT_FIXES via MOM_3DEC in scripts/build_data.py), sent by over-the-air update.
- IX-22 (Old Stadium Park), her red Go on 'Go': the sentence ends at "a comfort station."; the Wednesday People's Open Market is gone (not on the city's current schedule).
- IX-23 (933 Wiliwili Street), her red Go and her red "the 100th/442nd regiment": "100th/422" is now "100th/442nd".
- Missing spaces in the printed book, one red Go for all: V-01 "Ka‘iulani Avenue", VIII-03 "Golf Course", IX-17 "stream, Ala Naio" and "meanings: ‘left over taro,’ ‘a type of seaweed,’ false Sandalwood", IX-19 "Spring. These", IX-20 "HIROSHIMA TO HONOLULU" and "Japanese: “Peace".
- IX-17, her email 'IX': the last Hawaiian word is "nā ‘io" (space between the two words), was "na‘io".
- I-01, I-02 and I-12, her emails 'Walk I': the bulleted lists show one item per line (display only; the text is unchanged).

## Her Walk I notes of 3 Dec 2026 (after her first walk with the app)

Emails 'Walk I', 3 Dec 18:19Z to 18:58Z. The live session applied the list layout (stops 1, 2 and 12, one item per line). The rest is applied on branch improve/2026-12-04-1428 (MOM_4DEC in scripts/build_data.py):
- I-03: "courses though" to "through"; the bridge direction in her words: "Continue to the Ala Wai Park and canoe hale ‘house,’ located on the Ala Wai Canal, stopping at a bench to read about the canal at Stop 8."
- I-07: "private" to "independent" in both places ("an independent school"; "one of the largest independent schools").
- I-10: "This area is the original confluence".
- I-14: "the Hawai‘i State Library for the Blind and Print Disabled" (the beeping-signal clause kept), and her new paragraph on the Pōhaku burial stone (her "Li'liuokalani" set as Lili‘uokalani).
- I-23: her second paragraph on Kāne and Kapōlei.
- I-27: "Drainable" to "Drainage".

## Her Walk II notes of 4 Dec 2026

Email 'Walk II', 4 Dec 22:44Z. Applied on branch improve/2026-12-05-1413 (MOM_5DEC and PHOTO_MOVES in scripts/build_data.py). Her typos "Hobraon" and "quate" are set as Hobron and quote.
- II-01: her paragraph replaces "On the makai side of Ala Moana Boulevard ... will visit both hotels." (Hilton Hawaiian Village, the ‘Ilikai Hotel, Prince Waikīkī Hotel, "former site of Kaiser Hospital").
- Photos: the hula dancer statue (Kaha ka ‘Io me nā Makani) from stop 4 to stop 1, the start of the walk, where the statue is described; the Līpe‘epe‘e street-name photo from stop 7 to the beginning of stop 6.
- II-09 to II-10: the Ala Wai Harbor overlook and Green Flash paragraph now comes before the Jules Verne quote in stop 10, and "I hope you find eternal happiness!" after it.
- II-10 to II-11: "From the Duke Kahanamoku Lagoon there is a view of Lē‘ahi ..." moves from the end of stop 10 (it printed as a caption) to stop 11, after the lagoon paragraph.

## Her notes of 6 Dec 2026

Emails 'Walk II', "con't walk II" and 'Walk X Manoa', 6 Dec. Applied on branch mom/2026-12-07 (MOM_7DEC, MOM_7DEC_ADD, PHOTO_MOVES, PHOTO_REMOVE in scripts/build_data.py; heading_fixes.json; look_stops.json; pin_overrides.json).
- II-01: her 6 Dec hotels paragraph replaces the 4 Dec one. Her "After walking around the Hobron Lane District will visit 2 of these hotels" is set as "..., the walk will visit 2 of these hotels" (subject added; check with her).
- II-15: "is pā‘ina." (the ‘aha‘aina gloss deleted, as she asked, which also drops ‘feast.’).
- X-21: "painted the school colors of buff ..." and "corner of Dominis and Poki streets".
- Open: II stops 6 and 7 order; arrows at X-32, X-33, X-50.

## Her answers of 7 Dec 2026 (evening)

Emails 'RE: Good morning' (20:13Z), 'RE: Walk II and Walk X: done' (20:39Z), 'RE: walk VIII Kaimukī' (21:42Z).
- Library name in Walks VIII, IX and XII: "yes! Please change" (live session, 21:31Z email).
- Look or Walk for Walks VI to XII: "will work on those this week. Please wait".
- Q-1: "please ignore red mark on Jason's map". Q-3 Walk X: no times and distances.
- Walk X stop 21: Poki, "yes". Her other answers in that email were blank.
- After the live session's 21:31Z email: VIII-25 "Move 28 to 25. No photo at 28" and VIII-16 "Chaminade/St. Louis" to Saint "yes". Applied on branch improve/2026-12-08-1430 (MOM_8DEC and PHOTO_MOVES in scripts/build_data.py). VIII-d: "I will check on those soon". She asked us to resend the Walk I and Walk X review items (done 8 Dec). Her 20:32Z reply in 'Delete this in Walk III' did answer I-i and Q-5 (Go, by turning our text red, which the plain-text read missed); X-g and X-h were not answered and asked what "Walk II questions 2 to 6" were (a draft answer is in Nick's Gmail Drafts).

## Her answers of 8 Dec 2026

Email 'RE: One clean list: what is done, and what is left' (8 Dec 19:30Z), typed in red under each question. Nick answered at 21:23Z.
- Walk X stops 9, 11, 13 to 17 and 23: "Put them all on the line" (already on her line, Nick's reply).
- II-1 "the walk will visit 2 of these hotels": "yes".
- Hobron Lane directions (II-5): "No. put it at the intersection of Hobron and Lipe’pe’e". Nick asked at 21:23Z whether that means the end of the Hobron Lane stop or the start of the Līpe‘epe‘e stop: waiting.
- II-10 order (overlook, Jules Verne, "eternal happiness"): "I think so. I’ll check it after you do it." (already done).
- II-16 captions: "No. the book caption are good" (kept). II-17 Kū photo at the top: "yes".
- VIII-15: "In 1922, the Marianists acquired the ‘ili of Kalaepōhaku should be the 1st paragraph of stop 15". It was at the end of the first paragraph; now its own first paragraph (this PR).
- VIII-d (Da ‘Ono and Haili's): "when it stops raining". Q-2 (Jason's maps): "IDK". Look or Walk for VI to IX, XI and XII: "ok" (she will do them this week).
- Found 9 Dec: her red Go on X-g and X-h in 'RE: Delete this in Walk III' (7 Dec 20:15Z). Applied in this PR (MOM_9DEC).
