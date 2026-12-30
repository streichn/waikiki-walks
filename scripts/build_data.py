"""Builds the app's data files from the parsed book.

Inputs: scripts/extract/geo.json (stops with coordinates), assets/book/*.jpg (photos), book/*.pdf (map pages)
Outputs: src/data/walks.json, facts.json, glossary.json, about.json, images.ts, assets/book/*.jpg,
         and review/stops_review.csv for Veneeta to check every pin.
"""
from PIL import Image
import csv, glob, json, os, re, shutil, statistics, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOK = os.environ.get('BOOK_DIR', f'{ROOT}/book')
SRC = json.load(open(os.environ.get('GEO_JSON', f'{ROOT}/scripts/extract/geo.json')))
IMG_DIR = os.environ.get('IMG_DIR', f'{ROOT}/assets/book')
OUT = f'{ROOT}/src/data'
ASSETS = f'{ROOT}/assets/book'
os.makedirs(ASSETS, exist_ok=True)
os.makedirs(f'{ROOT}/review', exist_ok=True)

TITLES = {
    'I': ('Ala Wai Canal', 'Once upon a time there were three streams'),
    'II': ('Kālia', 'Early Hawaiian life: taro fields and fish ponds'),
    'III': ('Helumoa', 'Residence and recreation of the early royals'),
    'IV': ('Kalākaua Avenue', 'King Kalākaua welcomes you to his “Great Street”'),
    'V': ('‘Āinahau and Hamohamo', 'Princess Ka‘iulani welcomes you to her ‘āina'),
    'VI': ('Kāneloa', 'Queen Kapi‘olani welcomes you to her park!'),
    'VII': ('Kapua', 'Diamond Head greets all visitors to Waikīkī!'),
    'VIII': ('Kaimukī', 'Walk into a crater and the pu‘u'),
    'IX': ('Mō‘ili‘ili', 'Watch out for the mo‘o, the giant lizard!'),
    'X': ('Mānoa Valley', 'Chasing rainbows!'),
    'XI': ('University of Hawai‘i', 'The main campus in Mānoa'),
    'XII': ('Lower Campus', 'The Hawaiian center at Kānewai and the old quarry'),
}
COLORS = ['#0E6E74', '#3A7D44', '#B5446E', '#D1495B', '#8E5572', '#2E86AB', '#E07A5F', '#6A4C93', '#4F772D', '#1B998B', '#C1666B', '#5C6F68']
MAP_PAGES = {'I': (1, 22), 'II': (1, 40), 'III': (1, 58), 'IV': (1, 72), 'V': (2, 1), 'VI': (2, 17), 'VII': (2, 29), 'VIII': (2, 49), 'IX': (2, 65), 'X': (3, 4), 'XI': (3, 37), 'XII': (3, 61)}
# Lengths and times as printed in each walk's information box.
FACTS = {
    'I': {'distance': '3 mi round trip', 'duration': '1.5 hr', 'steps': '6,000'},
    'II': {'distance': '2.5 to 3 mi', 'duration': '2 to 2.5 hr', 'steps': '7,000 to 10,000'},
    'III': {'distance': '1 mi', 'duration': '0.5 to 2 hr', 'steps': '2,000 to 4,000'},
    'IV': {'distance': '2 mi', 'duration': '45 min to 1 hr', 'steps': '6,000'},
    'V': {'distance': '2 mi', 'duration': '1 hr', 'steps': '6,000'},
    'VI': {'duration': 'Wander at your own pace'},
    'VII': {'distance': '2 mi one way', 'duration': '1.5 hr', 'steps': '7,000'},
    'IX': {'distance': '2.5 mi', 'duration': '2 hr', 'steps': '6,000'},
    'XII': {'distance': '3 mi', 'duration': '2 hr', 'steps': '5,000'},
}
# Whole stops that are purple-line side trips on her map, off the main red route (Veneeta, 19 Nov 2026).
SIDE_STOPS = {'II': {13}}
# Word-level corrections from the author's own marked-up copy of the book.
TEXT_FIXES = {'I-36': [('kahuna nui', 'kuhina nui', "Veneeta's printed copy, page 16, corrected by hand (photo 19 Nov 2026)")],
              'II-16': [('Afong and the Chinese in Hawai‘i.', 'Afong and the Chinese in Hawai‘i. Bob Magoon, who we “met” at stop 7, was the great-grandson of Chun Afong!',
                         "Veneeta's addition by email, 21 Nov 2026: end of the paragraph that starts 'In the late-1800s'")],
              'II-04': [('Sandalewood', 'Sandalwood', "the book hyphenates 'Sandale- wood' across a line; joining it left a stray e")],
              'III-14': [(' If you have time to spare (if not, please do come back), visit the Ho‘okela Hawaiian Heritage and Culture Center on the 2nd Floor, Diamond Head Tower (Ho‘okela means ‘excellence’.) Monday through Friday 8 to 3. This the place where you will experience true Hawaiian culture.', '',
                          "Veneeta by email, 22 Nov 2026 ('Delete this in Walk III')")],
              # Her go answers of 25 Nov 2026 (docs/MOM_REVIEW.md), in her own wording.
              'I-02': [('Recently, the canal has been given', 'The canal has been given', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): delete 'recently'")],
              'I-04': [('Until recently, the Mālia, a sacred canoe, was housed at the Waikīkī Surf Club’s canoe hale. The Mālia, on the National',
                        'The Mālia, a sacred 6-person outrigger racing canoe, is housed at the Waikīkī Surf Club’s canoe hale. The Mālia was carved from a single koa log in 1933. The Mālia, on the National',
                        "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): her rewrite, continuing with the historic register sentence")],
              'I-11': [('In 1989, a $5.8 million clubhouse was constructed.', 'In 1989, a $5.8 million clubhouse was constructed.\n\nThe elegant Dance Palladium / Ala Wai Palladium, opened in 1990, is an 11,000 square foot hardwood floor dance hall. Come dance, but only in your soft-soled dancing shoes! Information: www.dancefeveroahu.com',
                        "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): her addition after the paragraph that starts 'In 1948'")],
              'I-13': [('it was constructed 100 years ago, in 1927.', 'it was constructed over 100 years ago.', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): her rewrite (no counting of years)")],
              'II-14': [('have recently succumbed', 'have succumbed', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): delete 'recently'")],
              'III-09': [('Historic tours are offered throughout the week: check on dates and times in the main lobby.', 'Historic tours are offered: check dates and times in the main lobby.',
                          "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): her edit of the suggested wording")],
              'IV-13': [('PĀ KA MAKANI Blows –the wind NAUE KA LAU O KA NIU Sway –the leaves of the coconut tree HA‘A KA PUA KOALI I KE KULA Dance – the Koali flower on the plain',
                         'PĀ KA MAKANI\nBlows –the wind\n\nNAUE KA LAU O KA NIU\nSway –the leaves of the coconut tree\n\nHA‘A KA PUA KOALI I KE KULA\nDance – the Koali flower on the plain',
                         "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): layout she asked for, each Hawaiian line directly above its English, no space between")],
              'IV-23': [('A plaque behind one of the columns in the atrium recalls James Steiner (18601939), who had a home and property near here on the makai side of Kalākaua Avenue. ', '',
                         "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): delete the James Steiner plaque sentence")],
              'VII-05': [('In 2021-2023 Hō‘ailona lived in California as scientists studied the monk’s underwater hearing.',
                          'In the early 2020s, Hō‘ailona lived in California as scientists studied the monk’s underwater hearing. He returned to the aquarium in 2025.',
                          "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): her rewrite")],
              'VII-18': [(' For more information: www.kuileicliffs.org', '', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): remove the entire line")],
              'VIII-10': [('Kapahulu Shopping Center, on the ‘Ewa side, might be the only shopping center with a 7-foot telescope on its roof. Check for moon-gazing dates:', '', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): the telescope is gone, delete"),
                          ('kapahulushoppingcenter.com', '', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): the web address went with the telescope paragraph")],
              'XII-03': [('but it was constructed in 1927.', 'but it was constructed over 100 years ago.', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): 'this change elsewhere - walk XII.3'")],
              'XII-11': [('Kapahulu Shopping Center, a little further up on the ‘Ewa side of Kapahulu Avenue, might be the only shopping center with a 7-foot telescope on its roof. Check dates for https://kapahulushoppingcenter.com/', '', "Veneeta by email, 25 Nov 2026 (reply in 'Delete this in Walk III'): the telescope is gone, delete")]}

# Her go answers of 28 Nov 2026 (docs/MOM_REVIEW.md): her red marks in 'Go/No-Go' and in the forward of her 25 Nov reply.
MOM_28NOV = {
    'I-27': [('is the newly created Centennial Park', 'is Centennial Park', "Veneeta by email, 28 Nov 2026 (forward of her 25 Nov red answers in 'Delete this in Walk III'): Go")],
    'I-28': [('is a recently created walkway', 'is a walkway, created in 2007,', "Veneeta by email, 28 Nov 2026 (forward of her 25 Nov red answers in 'Delete this in Walk III'): Go, 'created in 2007'")],
    'III-09': [('the almost 100-year-old Banyan tree', 'the over 100-year-old Banyan tree', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 27 Nov list): Go")],
    'IV-10': [('Makai of Kalākaua Avenue is newly named “Waikīkī Beach Walk” –', 'Makai of Kalākaua Avenue is “Waikīkī Beach Walk,” named in 2007 –', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 27 Nov list): Go")],
    'IV-13': [('which houses Top of Waikīkī', 'which once housed Top of Waikīkī', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'IV-17': [('Federated Department Stores, which own Macy’s', 'Federated Department Stores (now Macy’s, Inc.), which owns Macy’s', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 27 Nov list): Go"), ('today known as Amfac, Inc.', 'later known as Amfac, Inc.', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 27 Nov list): Go")],
    'IV-22': [('For years, there was a plaque on the almost 100-year-old Indian Banyan tree that stated that Robert Louis Stevenson did much of his writing there, under the tree. However, this tree and Stevenson never met: the tree was planted in 1904 and Stevenson died in Samoa in 1894! ', '', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 27 Nov list): 'Delete this completely' (the plaque sentences; the tree's size and protected status stay)")],
    'IV-23': [(' Be sure to visit the Ho‘okela Hawaiian Heritage and Culture Center on the 2nd Floor, Diamond Head Tower (Ho‘okela means ‘excellence’). Monday through Friday 8 to 3. This the place where you will experience true Hawaiian culture.', '', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): delete the Ho‘okela lines, as in Walk III")],
    'IV-28': [('sits St. Augustine Church and a related museum.', 'sits St. Augustine Church and a related museum (check if open).', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'V-15': [(' These kāhili are on display at Ho‘okela at the Hyatt Regency (stop 13).', '', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): delete the Ho‘okela lines, as in Walk III")],
    'V-19': [(' If you have time to spare (if not, please do come back), visit the Ho‘okela Hawaiian Heritage and Culture Center on the 2nd Floor, Diamond Head Tower (Ho‘okela means ‘excellence’.) Monday through Friday 8 to 3. This the place where you will experience true Hawaiian culture.', '', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): delete the Ho‘okela lines, as in Walk III")],
    'VII-01': [('Kapahulu Pier, recently renamed more picturesquely,', 'Kapahulu Pier, renamed more picturesquely,', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'VII-02': [('www.artonthezoofencehi.com', 'www.artonthezoofence.com', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'VII-05': [('open every day except Christmas Day,', 'open every day except Christmas Day and Honolulu Marathon day,', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'VII-06': [('It is a National Treasure and will someday be renovated and restored.', 'It is a National Treasure, and its future is still being decided.', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'VII-07': [('Enjoy the newly installed beach showers!', 'Enjoy the beach showers!', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'VIII-20': [('Queen Theater - with optimistic renovation plans afoot -', 'Queen Theater - whose future is uncertain -', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'IX-22': [('WAIOLA STORE open every day 12-6.', 'WAIOLA STORE (check hours).', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'X-38': [('but recently lovingly restored as housing', 'but lovingly restored as housing', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'X-39': [('Open Tuesday through Saturday 8 to 1. www.waiolikitchen.com or call', 'Check www.waiolikitchen.com for hours, or call', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go"), ('(you need a reservation for the Arboretum 808-988-0456 or go to Eventbrite)', '(Arboretum: 808-988-0456)', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go, no reservation needed, keep the phone")],
    'X-42': [('(you need a reservation for the Arboretum: 808-988-0456 or go to Eventbrite)', '(Arboretum: 808-988-0456)', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go, no reservation needed, keep the phone")],
    'X-44': [('our newly renovated Mānoa Marketplace', 'our Mānoa Marketplace', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go"), ('Sundays from 8 to 2.', 'Sundays from 7 to 2.', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'X-51': [('has recently been revealed', 'has been revealed', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
    'XII-24': [('go up the flight of stairs to SimpliFi Arena', 'go up the flight of stairs to Bankoh Arena', "Veneeta by email, 28 Nov 2026 ('Go/No-Go', her red answers to the 22 Nov list): Go")],
}
for _k, _v in MOM_28NOV.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Her answers of 7 Dec 2026 (reply to 'Good morning from Nicholas and Claude'): the library's new name goes in every place the book has it.
_LIB = ('the Hawai‘i State Library for the Blind and the Physically Handicapped', 'the Hawai‘i State Library for the Blind and Print Disabled',
        "Veneeta by email, 7 Dec 2026 ('Good morning from Nicholas and Claude'): 'yes! Please change' (the new library name, in Walks I, VIII, IX and XII)")
MOM_7DEC = {k: [_LIB] for k in ('I-14', 'VIII-03', 'IX-02', 'XII-04')}
for _k, _v in MOM_7DEC.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Her red "Go" on the Walk X review email of 4 Dec 2026, in her reply of 7 Dec 2026 (found 8 Dec; her answers were in red on our own words).
_X_WHY = "Veneeta by email, 7 Dec 2026 (reply to the Walk X review email of 4 Dec): red Go"
MOM_7DEC_X = {
    'X-43': [('is open by appointment to walk and hike', 'is open Monday through Friday, 9 to 3, to walk and hike', _X_WHY)],
    'X-44': [('and a new keiki play structure!', 'and a keiki play structure!', _X_WHY)],
}
for _k, _v in MOM_7DEC_X.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Veneeta by email 'walk VIII Kaimukī', 7 Dec 2026. "St." is written out because the reading voice says "street".
_V8 = "Veneeta by email 'walk VIII Kaimukī', 7 Dec 2026: "
MOM_7DEC_VIII = {
    'VIII-15': [('and St. Louis High School', 'and Saint Louis High School', _V8 + "'Write out St. as Saint because the voice reads it as street'"),
                ('which began as St. Louis Junior College', 'which began as Saint Louis Junior College', _V8 + "'Write out St. as Saint'")],
    'VIII-16': [('battleship beige and grey', 'battleship beige and green', _V8 + "'Replace beige and grey with beige and green'"),
                ('Chaminade/St. Louis', 'Chaminade/Saint Louis', "Veneeta by email, 7 Dec 2026 (reply 'RE: walk VIII Kaimukī'): 'yes' to Saint in stop 16 too")],
    'VIII-17': [('stately St. Patrick Catholic Church', 'stately Saint Patrick Catholic Church', _V8 + "'Write out St. as Saint'"),
                ('St. Patrick Catholic Church is arguably', 'Saint Patrick Catholic Church is arguably', _V8 + "'Write out St. as Saint'"),
                ('Pālolo Valley. St. Patrick Church educates', 'Pālolo Valley. Saint Patrick Church educates', _V8 + "'Write out St. as Saint'")],
}
for _k, _v in MOM_7DEC_VIII.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Her answers of 29 Nov 2026 ('questions and changes').
MOM_29NOV = {
    'II-13': [('One plant, in particular, the ‘akia, a small leaf ground cover with tiny yellow flowers and reddish fruits is growing beautifully on the corner of the Ali‘i Tower, as well as on Kālia Avenue. The ‘akia plant is unique to Hawai‘i. The root and bark can be used to stun fish, temporarily, long enough to capture a net-full of fish!', '', "Veneeta by email, 29 Nov 2026 ('questions and changes'): 'Delete entire paragraph: One plant....fish!'")],
    'IX-24': [('• Hawai‘i Ishizuchi Jinja Shrine (1913), which served the local Japanese who worked in the nearby Mō‘ili‘ili Quarry, reflected in the meaning of its name, ‘Rockhammer.’ (Joel Bradshaw “Midtown Places of Worship”)', '• Hawai‘i Ishizuchi Jinja Shrine served the local Japanese who worked in the nearby Mō‘ili‘ili Quarry from 1963 to 2023. The meaning of its name, Rockhammer, reflects the type of work (Joel Bradshaw “Midtown Places of Worship”).', "Veneeta by email, 29 Nov 2026 ('questions and changes'): her rewrite of the second bullet")],
    'IX-26': [('Even if the mural is no longer up, what was posted is still of great interest.', 'Even if the mural is no longer up, what was posted is still of great interest:\n\nThe mural sign states:\n\nThe mural is a tribute to much loved Mō‘ili‘ili – the area between ‘Mānoa & Waikīkī’\n\nThe region’s history dates back to ancient times with a legendary battle between Pele’s sister Hi‘iaka, and a lizard mo‘o whom she turned into pebbles ‘ili‘ili.\n\nThe area is best known for its underground caverns, kalo cultivation, strong Japanese culture, and once being the center of local sports at Honolulu Stadium.\n\nThank you FOR YOUR KŌKUA IN KEEPING MŌ‘ILI‘ILI Beautiful.', "Veneeta by email, 29 Nov 2026 ('questions and changes'): 'Where are the words from the mural?' The words as her book prints them in Walk XI stop 4 and Walk X stop 5")],
    'IX-28': [('The street name continue with', 'The street names continue with', "Veneeta by email, 29 Nov 2026 ('questions and changes'): 'The street names continue with'")],
    'V-10': [('had it moved to the Wai‘oli ‘joyful water’ Tea Room in Mānoa Valley where it stands to this day.', 'had it moved to the Wai‘oli ‘joyful water’ Tea Room (today Wai‘oli Kitchen and Bake Shop) in Mānoa Valley. The original was lost to high winds in 2003; a rebuilt grass house stands there today.', "Veneeta by email, 29 Nov 2026 ('questions and changes'): Go")],
}
for _k, _v in MOM_29NOV.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Her answer of 30 Nov 2026 ('VI-14'), in her own words. Her 'oops... walk VI' email the same minute was an empty forward.
MOM_30NOV = {
    'XI-20': [("If the library is open to the public, please admire the artwork, Nana i ke Kumu (Look to the Source) at the entrance by Yvonne Cheng (who also has a large piece at the Kālia tower in the Hilton Hawaiian Village.)", "On the lobby wall is the mural Makahiki Ho‘okupu, ‘New Year Offerings’ by one of Hawai‘i’s best-known artists, Juliette May Fraser. Executed in charcoal and crayon in 1938, it was commissioned by the Hawaii Exposition Committee of the Hawaii Tourist Bureau for the lobby of the Territory of Hawaii Building at the 1939 Golden Gate International Exposition in San Francisco.", "Veneeta by email, 30 Nov 2026 ('XI stop 20'): 'Delete ... Replace with:' her paragraph; her straight apostrophes set as the book's ‘okina and quotes (Ho‘okupu, Hawai‘i’s, ‘New Year Offerings’); proper names Hawaii Exposition Committee, Hawaii Tourist Bureau, Territory of Hawaii Building kept as she wrote them")],
    'VI-14': [('In 1928, the Honolulu Zoo received tortoises from the Galapagos. Some of those tortoises are still here today!', "Honolulu Zoo's Galapagos tortoises are the zoo's oldest residents: approaching 100 years!", "Veneeta by email, 30 Nov 2026 ('VI-14'): 'How about: Honolulu Zoo's Galapagos tortoises are the zoo's oldest residents: approaching 100 years!'")],
}
for _k, _v in MOM_30NOV.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Veneeta's answers by email, 3 Dec 2026: Go in red on the Walk IX review ("Go"), and "IX" (stop 17).
_GO = "Veneeta by email, 3 Dec 2026 ('Go', in red)"
_SPACES = _GO + ": missing spaces in the printed book, one Go for all"
MOM_3DEC = {
    'IX-22': [(', a comfort station, and a People’s Open Market (POM), a local farmers’ market on Wednesday mornings from 8:15 to 9:15.', ', and a comfort station.', _GO + ': end the sentence at "a comfort station."')],
    'IX-23': [('100th/422 regiment', '100th/442nd regiment', _GO + ': "the 100th/442nd regiment"')],
    'IX-17': [('stream,Ala Naio', 'stream, Ala Naio', _SPACES), ('meanings:‘left over taro,’ ‘a type of seaweed,’false Sandalwood', 'meanings: ‘left over taro,’ ‘a type of seaweed,’ false Sandalwood', _SPACES),
              ("‘the Hawks ’ - na‘io)", "‘the Hawks ’ - nā ‘io)", "Veneeta by email, 3 Dec 2026 ('IX', stop 17): 'The last Hawaiian word in this paragraph should be nā 'io (space between the 2 words)'")],
    'V-01': [('Ka‘iulaniAvenue', 'Ka‘iulani Avenue', _SPACES)],
    'VIII-03': [('GolfCourse', 'Golf Course', _SPACES)],
    'IX-19': [('Spring.These', 'Spring. These', _SPACES)],
    'IX-20': [('HIROSHIMATO HONOLULU', 'HIROSHIMA TO HONOLULU', _SPACES), ('Japanese:“Peace', 'Japanese: “Peace', _SPACES)],
}
for _k, _v in MOM_3DEC.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Veneeta by email 'Walk I' (second message), 3 Dec 2026. She calls it stop 2; in the app it is I-03.
MOM_3DEC_I = {
    'I-03': [('courses though the neighborhood', 'courses through the neighborhood', "Veneeta, 3 Dec 2026: 'Correct to through'"),
             ('After you cross the bridge walk diagonally makai across the next field to the Ala Wai Park and canoe hale ‘house,’ located on the Ala Wai Canal. Walk along the canal, stopping at a bench to read about the canal at Stop 8.',
              'Continue to the Ala Wai Park and canoe hale ‘house,’ located on the Ala Wai Canal, stopping at a bench to read about the canal at Stop 8.',
              "Veneeta, 3 Dec 2026: 'Change this ... To'")],
}
for _k, _v in MOM_3DEC_I.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Veneeta by email 'Walk II', 4 Dec 2026 (photo and paragraph moves are in PHOTO_MOVES and BLOCK_MOVES below).
# Her "Hobraon" is set as "Hobron" and her straight quote in 'Ilikai as ‘Ilikai, as everywhere else in the book.
MOM_4DEC = {
    'II-01': [('On the makai side of Ala Moana Boulevard, you will go past the Hilton Hawaiian Village and the ‘Ilikai. The walk back from the Hobron Lane District will visit both hotels.',
               # Her 6 Dec wording replaces her 4 Dec one. Her "District will visit" is set as "District, the walk will visit"
               # and her spaced hyphen as the book's en dash; both flagged to Nick for her OK.
               'Continue along the mauka side of Ala Moana Boulevard, passing the Hilton Hawaiian Village, the ‘Ilikai Hotel and the Prince Waikīkī Hotel – all on the makai side of the boulevard. After walking around the Hobron Lane District, the walk will visit 2 of these hotels.',
               "Veneeta by email 'Walk II', 6 Dec 2026 (replacing her 4 Dec wording): 'At the end of stop 1, delete ... Replace with'")],
    'II-05': [('Turn ‘Ewa onto Hobron Lane, which is Lshaped, then makai', 'At the first street, turn ‘Ewa onto Hobron Lane, which is L-shaped, then makai',
               "Veneeta by email 'Walk II', 6 Dec 2026: 'At the end of stop 5, Replace ... With'")],
}
MOM_4DEC['II-15'] = [(' is pā‘ina or ‘aha‘aina, ‘feast.’', ' is pā‘ina.', "Veneeta by email 'con't walk II', 6 Dec 2026: 'Delete: or ‘aha‘aina, ‘feast.’'")]
# Veneeta by email 'Walk X Manoa', 6 Dec 2026 (titles of stops 7, 10 and 17 are in scripts/extract/heading_fixes.json).
MOM_4DEC['X-21'] = [('painted buff (the color of sand) and blue (the ocean). If you stand on the corner of Dominis and Pauahi streets,',
                     'painted the school colors of buff (the color of sand) and blue (the ocean). If you stand on the corner of Dominis and Poki streets,',
                     "Veneeta, 6 Dec 2026: 'Stop 21 Rewrite first paragraph as'")]
for _k, _v in MOM_4DEC.items():
    TEXT_FIXES.setdefault(_k, []).extend(_v)

# Typos in the printed book that Veneeta confirmed by email, 22 Nov 2026 ("typos..."), applied everywhere
# (stop text, titles, photo captions, facts). Each must still be found, or the build stops.
BOOK_CORRECTIONS = [('Makiki Sream', 'Makiki Stream'), ('Chung Afong', 'Chun Afong'), ('Planation style', 'Plantation style'),
                    ('Lili‘uokanlani', 'Lili‘uokalani'), ('McCulley', 'McCully'), ('Kauwla‘a', 'Kauwala‘a'),
                    ('Backman Hall', 'Bachman Hall'), ('Kana‘ina Stret', 'Kana‘ina Street'), ('Sherriff Center', 'Sheriff Center'),
                    ('Archeology of O‘ahu', 'Archaeology of O‘ahu')]
BOOK_CORRECTIONS_USED = set()

# Sentences the PDF split across a page or column where the next part starts with a capital letter,
# so the lower-case rule below can't see it. Keyed by stop; the value is how the first part ends.
# Each was checked against the printed page (pdftotext -layout), and each must still be found.
PARA_JOINS = {'III-02': ('is Israel ‘Iz’',),  # a line break in the column: "...is Israel ‘Iz’ / Kamakawiwo‘ole’s niece."
              'X-36': ('a local',),  # page break after p. 171: "(of Woolsey Poi Factory fame), a local / Hawaiian family, are buried"
              'X-43': ('director Dr. Harold',)}  # column break: "first director Dr. Harold / L. Lyon, a plant pathologist"
PARA_JOINS_USED = set()


def book_fix(o):
    if isinstance(o, str):
        for a, b in BOOK_CORRECTIONS:
            if a in o:
                BOOK_CORRECTIONS_USED.add(a)
                o = o.replace(a, b)
        return o
    if isinstance(o, list):
        return [book_fix(x) for x in o]
    if isinstance(o, dict):
        return {k: book_fix(v) for k, v in o.items()}
    return o


# Typos and extraction slips checked against the printed page (scripts/extract/text_fixes.json).
if os.path.exists(f'{ROOT}/scripts/extract/text_fixes.json'):
    for _sid, _fx in json.load(open(f'{ROOT}/scripts/extract/text_fixes.json')).items():
        if not _sid.startswith('_'):
            TEXT_FIXES.setdefault(_sid, []).extend((f['from'], f['to'], f['why']) for f in _fx)
# Book pictures that are not photos once the page text is removed (scripts/extract/rerender_images.py).
PHOTO_DROP = set(json.load(open(f'{ROOT}/scripts/extract/photo_fixes.json'))['drop']) if os.path.exists(f'{ROOT}/scripts/extract/photo_fixes.json') else set()
# Each walk's information box with the book's own paragraphs and labels (scripts/extract/info_boxes.py).
INFO_BOXES = json.load(open(f'{ROOT}/scripts/extract/info_boxes.json')) if os.path.exists(f'{ROOT}/scripts/extract/info_boxes.json') else {}
CARRY = {}  # blocks the parser put under the wrong walk, keyed by the walk they belong to
# A stop whose tail is really the next walk's opening: cut at 'at' and move the rest to that walk's intro.
TAIL_CUTS = {'I-38': {'at': 'This walk covers part of a much larger district once known as K', 'carry_to': 'II', 'keep': 1, 'strip': ' Kahanamoku St.',
                      # Book page 17 is missing from the PDF; text transcribed from Veneeta's photo of it (19 Nov 2026).
                      'continue': 'plant throughout the Pacific, brought to Hawai‘i by the early Polynesians. There is also a Coconut Avenue at the foot of Lē‘ahi. There are no coconut trees native to Hawai‘i; they were brought by the early Polynesians, and, therefore, referred to as a canoe plant. Be sure to eat some coconut! If you are adventurous, try the local dessert of coconut, haupia – it has the consistency of jello, but is much more delicious!',
                      'append': [{'kind': 'p', 'text': 'The only Palm tree that is native to Hawai‘i-only is the Loulu Palm.'},
                                 {'kind': 'direction', 'text': 'You are back at McCully Street and have reached the end of your tour around the Ala Wai Canal!'},
                                 {'kind': 'p', 'text': 'The canal continues for another ¼ mile to the Ala Wai Harbor, which you can follow in Kālia, Walk II.'},
                                 {'kind': 'info', 'text': 'Bus routes and times www.thebus.org or call 808-848-5555 - option 2 for a live operator.'}],
                      '_why': 'Veneeta 19 Nov 2026: Kalia text at the end of Walk I belongs to Walk II (book p40)'}}
# Look-at stops: her map prints the number off her dotted line; you look from the line, no arrival alert (scripts/georef/look_stops.json).
LOOK = {w: set(v['stops']) for w, v in json.load(open(f'{ROOT}/scripts/georef/look_stops.json')).items() if not w.startswith('_')}
RENUMBER = {w: v for w, v in json.load(open(f'{ROOT}/scripts/georef/renumber.json')).items() if not w.startswith('_')}
STOP_FIXES = json.load(open(f'{ROOT}/scripts/extract/stop_fixes.json')) if os.path.exists(f'{ROOT}/scripts/extract/stop_fixes.json') else {}
BOOK_PINS = json.load(open(f'{ROOT}/scripts/extract/book_pins.json')) if os.path.exists(f'{ROOT}/scripts/extract/book_pins.json') else {}
OVERLAY = json.load(open(f'{ROOT}/scripts/extract/overlay.json')) if os.path.exists(f'{ROOT}/scripts/extract/overlay.json') else {}
HAWAII = re.compile(r'[āēīōūĀĒĪŌŪ‘ʻ]')


def walk_facts(info_texts):
    blob = ' '.join(info_texts)
    f = {}
    m = re.search(r'(\d+(?:\.\d+)?)\s*miles?', blob)
    if m: f['distance'] = f"{m.group(1)} mi"
    m = re.search(r'(\d+(?:\.\d+)?\s*(?:to\s*\d+(?:\.\d+)?\s*)?hours?|\d+\s*minutes(?:\s*to\s*\d+\s*hours?)?)', blob)
    if m: f['duration'] = m.group(1).replace('hour', 'hr').replace('minutes', 'min')
    m = re.search(r'([\d,]+)\s*steps', blob)
    if m: f['steps'] = m.group(1)
    return f


def clean_blocks(blocks):
    out = []
    for b in blocks or []:
        txt = b['text'].strip()
        # The PDF puts a space before punctuation after some words, mostly ones with a kahakō or ‘okina ("Waikīkī .").
        txt = re.sub(r'(?<=[^\s(]) +([.,;:])(?=\s|$)', r'\1', txt)
        if len(txt) < 2 or re.fullmatch(r'[\d\s.]+', txt):
            continue
        toks = txt.split(' ')
        if len(toks) > 6 and sum(len(x) == 1 for x in toks) / len(toks) > 0.6:
            continue  # letter-spaced decorative subtitle; the walk theme already says it
        out.append({'kind': b['kind'], 'text': txt})
    return out


SENT_END = re.compile(r'[.!?:”"’)\]]\s*$')
PREP_END = re.compile(r'\b(along|to|the|of|and|at|on|in|for|a|or|by|from|is|are|named|means|obviously)\s*$', re.I)


def join_text(a, b):
    a = a.rstrip()
    if a.endswith('-') and b[:1].islower():
        return a[:-1] + b
    return a + ' ' + b


def repair_blocks(blocks):
    """The parser cuts a paragraph where the book's bold lead-in line ends, so a bold first line
    ("Cross Date Street at Lā‘au Street. On the") becomes its own block and the sentence continues
    in the next one. Keep the complete bold sentences as the direction and rejoin the rest.
    Short bold lines with no sentence ending are sub-headings in the book, not directions."""
    out = []
    i = 0
    while i < len(blocks):
        b = dict(blocks[i])
        nxt = blocks[i + 1] if i + 1 < len(blocks) else None
        if (b['kind'] == 'direction' and nxt and nxt['kind'] == 'p' and not SENT_END.search(b['text'])
                and (nxt['text'][:1].islower() or b['text'].rstrip().endswith(('-', ',')))):
            t = b['text']
            cut = max((m.end() for m in re.finditer(r'[.!?]["”’)]?\s+(?=[A-Z‘“])', t)), default=0)
            if cut:
                out.append({'kind': 'direction', 'text': t[:cut].strip()})
                rest = t[cut:].strip()
            else:
                rest = t
            out.append({'kind': 'p', 'text': join_text(rest, nxt['text'])})
            i += 2
            continue
        t = b['text']
        if (b['kind'] == 'direction' and len(t) < 45 and not SENT_END.search(t) and not PREP_END.search(t)
                and not t.endswith(',') and (t[:1].isupper() or t[:1].isdigit() or t[:1] in '‘“')
                and 'www' not in t and '.com' not in t and not t.startswith('•')):
            b['kind'] = 'heading'
        out.append(b)
        i += 1
    return out


def _cap(t):
    t = re.sub(r'\s+', ' ', t).strip()
    t = re.sub(r'(\w)- ([a-z])', r'\1\2', t)  # undo line-end hyphenation
    return t


CAPTIONS = sorted({_cap(c['text']) for c in json.load(open(f'{ROOT}/scripts/extract/captions.json'))}, key=len, reverse=True) if os.path.exists(f'{ROOT}/scripts/extract/captions.json') else []


def pull_captions(blocks):
    """Photo captions in the book sit beside the photos in small Arial type. The PDF parser sometimes
    reads them as body text, even in the middle of a sentence. Move each one out into a caption block."""
    out = []
    for b in blocks:
        if b['kind'] not in ('p', 'direction'):
            out.append(b)
            continue
        t, found = re.sub(r'\s+', ' ', b['text']).strip(), []
        for c in CAPTIONS:
            if len(c) >= 12 and c in t:
                t = re.sub(r'\s+', ' ', t.replace(c, ' ')).strip()
                found.append(c)
        if re.fullmatch(r'\((Hawai‘i State|University) Archives\)', t):
            found.append(t)
            t = ''
        if t and not re.fullmatch(r'[\W\d]*', t):
            prev = next((o for o in reversed(out) if o['kind'] in ('p', 'direction')), None)
            if found and prev and t[:1].islower() and not SENT_END.search(prev['text']):
                prev['text'] = join_text(prev['text'], t)  # a caption had split this sentence
            else:
                out.append({**b, 'text': t})
        out.extend({'kind': 'caption', 'text': re.sub(r'^Caption:\s*', '', c)} for c in found)
    return out


MAP_MARK = re.compile(r'\b(Mauka Makai|Map Key|BEGIN WALK)\b|ʻEwa Diamond Head|‘Ewa Diamond Head')
STREET_LABEL = re.compile(r'^[\w‘’ʻ\'.\- ]{0,60}\b(Ave|St|Rd|Blvd|Dr|Pl)\.$')


def is_map_junk(t):
    """Text lifted off the book's map pages: street labels, stop numbers, compass words."""
    toks = t.split()
    if not toks:
        return True
    if re.search(r'(?:(?<!\S)\.?\w\.?\s+){5,}', t + ' '):
        return True  # rotated street labels come out as runs of scattered letters
    if re.search(r'\b(St|Ave|Rd|Blvd|Dr|Pl|Ln)\.', t) and sum(1 for x in toks if len(x) <= 2) / len(toks) > 0.45:
        return True
    return bool(STREET_LABEL.match(t)) and not re.search(r'\b(the|is|was|of|to|and)\b', t)


def drop_map_text(blocks):
    out = []
    for b in blocks:
        t = b['text']
        if b['kind'] in ('p', 'direction', 'heading', 'tagline'):
            if MAP_MARK.search(t):
                # Keep a real sentence printed on the map page (a map note), drop the labels.
                m = re.search(r'([A-Z‘][^.!?]{30,}[.!?]?)\s*$', t)
                tail = m.group(1).strip() if m else ''
                if tail and not MAP_MARK.search(tail) and not is_map_junk(tail):
                    out.append({**b, 'text': tail})
                continue
            if is_map_junk(t):
                continue
        out.append(b)
    return out


def join_page_breaks(blocks):
    """A sentence cut at the bottom of a column ("...413 Seaside Avenue, with the") continues in the
    next text block, sometimes with a photo caption in between. Rejoin it and keep the caption after."""
    out = []
    i = 0
    while i < len(blocks):
        b = dict(blocks[i])
        if b['kind'] in ('p', 'direction') and PREP_END.search(b['text']) and not SENT_END.search(b['text']):
            j = i + 1
            caps = []
            while j < len(blocks) and blocks[j]['kind'] == 'caption':
                caps.append(blocks[j]); j += 1
            if j < len(blocks) and blocks[j]['kind'] in ('p', 'direction') and not re.match(r'^(\d+[A-D]?\s|•)', blocks[j]['text']):
                b['text'] = join_text(b['text'], blocks[j]['text'])
                out.append(b)
                out.extend(caps)
                i = j + 1
                continue
        out.append(b)
        i += 1
    return out


ASIDE_START = re.compile(r'purple line|side trip|side stroll|detour', re.I)
ASIDE_END = re.compile(r'^(Return|Come back|Back |Continue|Walk back|From here|From this point)')
# Lettered sub-stops (13A, 36B, 21A) are the places on a side trip.
LETTERED = re.compile(r'^\d+[A-D]\s')


def mark_asides(blocks):
    """The book sends walkers off the main route on purple-line side trips. Mark the side-trip text
    so the app can show it as a highlighted box beside the main walk."""
    out = [dict(b) for b in blocks]
    i = 0
    while i < len(out):
        b = out[i]
        if b['kind'] in ('p', 'direction') and ASIDE_START.search(b['text'][:140]):
            b['aside'] = True
            n = 0
            j = i + 1
            while j < len(out) and n < 6:
                nb = out[j]
                if nb['kind'] == 'caption':
                    j += 1; continue
                if nb['kind'] == 'direction' and ASIDE_END.match(nb['text']):
                    break
                if nb['kind'] in ('heading', 'tagline') and not re.match(r'^\d+[A-D]\b', nb['text']):
                    break
                if nb['kind'] not in ('p', 'direction', 'heading'):
                    break
                if re.match(r'^If you would (rather|like to walk along)', nb['text']):  # the book offering the main route instead
                    break
                # Only bullets, "Name:" items, sub-stops and short follow-ons stay in the box.
                if not (nb['text'].startswith('•') or re.match(r'^[A-Z0-9‘][\w‘’ʻ .\-]{1,40}:', nb['text'])
                        or re.match(r'^\d+[A-D]\b', nb['text']) or n == 0):
                    break
                nb['aside'] = True
                n += 1
                j += 1
            i = j
            continue
        i += 1
    # Second pass: a lettered sub-stop opens or belongs to a side trip (Veneeta, 19 Nov 2026: "Stop 13 is
    # actually a side trip, a purple line, 13A through 13D"). It runs through the side-trip box that follows it;
    # with no box after it, it runs until the book returns to the main route or the stop ends.
    i = 0
    while i < len(out):
        b = out[i]
        if b['kind'] in ('heading', 'direction', 'p') and LETTERED.match(b['text']):
            if b['kind'] == 'direction' and len(b['text']) < 90 and not b['text'].rstrip().endswith('.'):
                b['kind'] = 'heading'
            b['aside'] = True
            j = i + 1
            if j < len(out) and out[j].get('aside'):
                while j < len(out) and (out[j].get('aside') or out[j]['kind'] == 'caption'):
                    j += 1
            else:
                while j < len(out) and not (out[j]['kind'] == 'direction' and ASIDE_END.match(out[j]['text'])):
                    out[j]['aside'] = True
                    j += 1
            i = j
            continue
        i += 1
    return out


HEADING_FIXES = json.load(open(f'{ROOT}/scripts/extract/heading_fixes.json')) if os.path.exists(f'{ROOT}/scripts/extract/heading_fixes.json') else {}


def apply_heading_fix(sid, title, sub, blocks):
    fx = HEADING_FIXES.get(sid)
    if not fx:
        return title, sub, blocks
    title = fx.get('title', title)
    sub = fx['subtitle'] if 'subtitle' in fx else sub
    if fx.get('first_prefix') and blocks:
        blocks = [{**blocks[0], 'text': fx['first_prefix'] + blocks[0]['text']}] + blocks[1:]
    if fx.get('drop_first'):
        blocks = blocks[1:]
    blocks = list(fx.get('prepend', [])) + blocks  # in the order listed
    for ins in fx.get('insert', []):
        k = next((j for j, bb in enumerate(blocks) if bb['text'].startswith(ins['before'])), None)
        if k is not None:
            blocks = blocks[:k] + [{'kind': ins['kind'], 'text': ins['text']}] + blocks[k:]
    return title, sub, blocks


WALK_ENDS = json.load(open(f'{ROOT}/scripts/extract/walk_ends.json')) if os.path.exists(f'{ROOT}/scripts/extract/walk_ends.json') else {}
LETTER_SPACED = re.compile(r'^(?:\S ){6,}(?=\S{2,})')  # a decorative letter-spaced walk subtitle at the start of an info box


def _page_key(p):
    m = re.match(r'p(\d+)-(\d+)', p or '')
    return (int(m.group(1)), int(m.group(2))) if m else (0, 0)


def _find(blocks, marker, start=0):
    return next((i for i in range(start, len(blocks)) if blocks[i].get('text', '').startswith(marker)), None)


def apply_walk_ends(src):
    """Give each walk back the opening text, photos and stop 1 that the parser filed under the previous walk's last
    stop (scripts/extract/walk_ends.json), drop the map labels in between, and drop the back matter after Walk XII."""
    ws = src['walks']
    for w in ws:
        drop = WALK_ENDS.get(w['roman'], {}).get('intro_drop')
        intro = w.get('blocks') or []
        if drop:
            a = _find(intro, drop[0])
            b = _find(intro, drop[1], a or 0)
            if a is not None and b is not None:
                del intro[a:b + 1]
            else:
                print('walk_ends: intro_drop not found', w['roman'], file=sys.stderr)
    # The next walk's stop 1, printed on its title page, arrives as a stray stop 1 after this walk's last stop.
    strays = {}
    for k, w in enumerate(ws[:-1]):
        st = w['stops']
        if w['roman'] in WALK_ENDS and len(st) > 1 and st[-1]['n'] < st[-2]['n']:
            strays[k] = st.pop()
    for k, w in enumerate(ws):
        cfg = WALK_ENDS.get(w['roman'])
        if not cfg:
            continue
        nxt = ws[k + 1] if k + 1 < len(ws) else None
        stray = strays.get(k)
        last = w['stops'][-1]
        blocks = last.get('blocks') or []
        cut = _find(blocks, cfg['drop_from'])
        if cut is None:
            # The marker can sit at the end of a photo caption; split the block there.
            j = next((i for i, b in enumerate(blocks) if ' ' + cfg['drop_from'] in b.get('text', '')), None)
            if j is not None:
                head, tail = blocks[j]['text'].split(' ' + cfg['drop_from'], 1)
                blocks[j:j + 1] = [{**blocks[j], 'text': head}, {**blocks[j], 'text': cfg['drop_from'] + tail}]
                cut = j + 1
        if cut is None:
            print('walk_ends: drop_from not found', w['roman'], file=sys.stderr)
            continue
        mv = _find(blocks, cfg['move_from'], cut) if cfg.get('move_from') else None
        if cfg.get('move_from') and mv is None:
            print('walk_ends: move_from not found', w['roman'], file=sys.stderr)
        moved = blocks[mv:] if mv is not None else []
        last['blocks'] = blocks[:cut]
        lim = _page_key(cfg['page_from'])
        later = [im for im in last.get('images', []) if _page_key(im['page']) >= lim]
        last['images'] = [im for im in last.get('images', []) if _page_key(im['page']) < lim]
        if nxt is None:
            continue  # Walk XII: the rest is the book's back matter
        nxt_intro = nxt.get('blocks') or []
        if stray is None and nxt['stops'] and nxt['stops'][0]['n'] == 1:
            # Photos on the next walk's title page go with its stop 1, with their captions from the dropped part.
            caps = [b for b in blocks[cut:mv if mv is not None else len(blocks)] if _cap(b['text']) in CAPTIONS]
            s1 = nxt['stops'][0]
            s1['images'] = later + (s1.get('images') or [])
            s1['blocks'] = [{'kind': 'caption', 'text': _cap(b['text'])} for b in caps] + (s1.get('blocks') or [])
            later = []
        nxt['images'] = later + nxt.get('images', [])
        if stray is not None and not any(s['n'] == stray['n'] for s in nxt['stops']):
            # Everything after the next walk's title until its next stop heading continues that stop 1;
            # the sidebar boxes (walk length, parking, buses) stay with the walk.
            head = [dict(b) for b in stray.get('blocks') or []]
            rest = [b for b in nxt_intro if b['kind'] != 'info']
            if head and rest and not SENT_END.search(head[-1]['text']):
                # The sentence runs on from the title page to the next page ("...is perfect. McCully | Street is named").
                head[-1]['text'] = join_text(head[-1]['text'], rest[0]['text'])
                nxt_intro = [b for b in nxt_intro if b is not rest[0]]
            body = head + nxt_intro
            stray['blocks'] = [b for b in body if b['kind'] != 'info']
            nxt_intro = [b for b in body if b['kind'] == 'info']
            stray['images'] = (stray.get('images') or []) + nxt.get('images', [])
            nxt['images'] = []
            nxt['stops'].insert(0, stray)
            # Its stop_fixes entry rebuilt this stop from the introduction; the whole stop is now here.
            STOP_FIXES[nxt['roman']] = [fx for fx in STOP_FIXES.get(nxt['roman'], []) if fx['n'] != stray['n']]
        nxt['blocks'] = moved + nxt_intro
    for w in ws:
        for b in w.get('blocks') or []:
            if b['kind'] == 'info':
                b['text'] = LETTER_SPACED.sub('', b['text'])


apply_walk_ends(SRC)

images_used = set()

# Pictures on the book's pages that the image extraction missed or dropped as too small (Nick, 1 Dec 2026).
# The files sit in assets/book; each goes first in its stop, so the stop's caption pairs with it.
PHOTO_ADD = {
    'I-01': [('p1-24-ala-wai.jpg', "Part 1 p. 24: full-page photo of the Ala Wai Canal under the hau caption; pdfimages -f 24 -l 24, not in the original extraction")],
    'I-02': [('p1-25-64.jpg', "Part 1 p. 25: the green 'Lei of Parks' sign beside its caption; 255 px wide, under the 260 px photo minimum")],
}
walks = []
review = []
for k, w in enumerate(SRC['walks']):
    wid = w['roman']
    title, theme = TITLES[wid]
    intro_blocks = clean_blocks(w.get('blocks'))
    info = [b['text'] for b in intro_blocks if b['kind'] == 'info' and len(b['text']) > 20]
    intro = [b for b in drop_map_text(pull_captions(intro_blocks)) if b['kind'] not in ('info', 'caption')]
    intro = clean_blocks(CARRY.pop(wid, [])) + intro
    stops_in = w['stops']
    # Drop duplicate numbers that are cross-references (keep first occurrence in order).
    seen, stops_src = set(), []
    for s in stops_in:
        if s['n'] in seen:
            continue
        seen.add(s['n'])
        stops_src.append(s)

    # Some stop headings ("21 ‘Āpuakēhau Stream") were read as a line inside the previous stop.
    # Split them back out into their own stops, carrying the text that follows.
    split = []
    for s in stops_src:
        have = {x['n'] for x in stops_src}
        cur = dict(s); cur['blocks'] = []
        for b in s.get('blocks') or []:
            m = re.match(r'^(\d{1,2})\s+(\S.{0,60})$', b.get('text', '').strip())
            if m and int(m.group(1)) not in have and int(m.group(1)) > s['n'] and len(b['text']) < 70:
                split.append(cur)
                cur = {'n': int(m.group(1)), 'title': m.group(2), 'page': s['page'], 'geo': None, 'images': [], 'blocks': []}
                have.add(cur['n'])
                continue
            cur['blocks'].append(b)
        split.append(cur)
    # App numbers where Veneeta changed the book's order (scripts/georef/renumber.json); the book's own map is renumbered the same way.
    _rn = {int(k): v for k, v in RENUMBER.get(wid, {}).items() if k != 'why'}
    for x in split:
        if x['n'] in _rn:
            x['n'] = _rn[x['n']]
    stops_src = sorted(split, key=lambda x: x['n'])

    # Stops whose headings the parser missed entirely (scripts/extract/stop_fixes.json, titles from the book's bold headings).
    for fx in STOP_FIXES.get(wid, []):
        bad = next((x for x in stops_src if x['n'] == fx['n'] and fx.get('replace_page') and x.get('page') == fx['replace_page']), None)
        if bad:
            # The parser gave this number to text from another walk's opening; send it back there.
            stops_src.remove(bad)
            CARRY.setdefault(fx['carry_to'], []).extend(b for b in (bad.get('blocks') or []) if b.get('kind') != 'info')
        if any(x['n'] == fx['n'] for x in stops_src):
            continue
        src_blocks = intro if fx['from'] == 'intro' else next((x.get('blocks') or [] for x in stops_src if x['n'] == fx['from']), [])
        k = next((i for i, b in enumerate(src_blocks) if b.get('text', '').startswith(fx['start'])), None)
        if k is None:
            continue
        end = next((i for i in range(k, len(src_blocks)) if src_blocks[i].get('kind') == 'info'), len(src_blocks))
        moved = src_blocks[k:end]
        del src_blocks[k:end]
        if fx.get('drop'):
            src_blocks[:] = [b for b in src_blocks if b.get('text') != fx['drop']]
        if moved and moved[0]['text'].startswith(f"{fx['n']} "):
            moved[0] = {**moved[0], 'text': moved[0]['text'][len(str(fx['n'])) + 1:]}
        stops_src.append({'n': fx['n'], 'title': fx['title'], 'page': fx['page'], 'geo': None, 'images': [], 'blocks': moved})
    stops_src.sort(key=lambda x: x['n'])

    # Pins placed from Veneeta's own book maps (scripts/georef) take priority over place-name lookups.
    for s in stops_src:
        bp = BOOK_PINS.get(wid, {}).get(str(s['n']))
        if bp:
            s['geo'] = {'lat': bp['lat'], 'lng': bp['lng'], 'confidence': 'book', 'query': 'placed from the book map'}
            if bp.get('route_offset_m', 0) > 10:
                s['radius'] = min(90, bp['route_offset_m'] + 30)

    # Geo sanity check: discard hits far from the walk's centre, then interpolate gaps.
    pts = [(s['geo']['lat'], s['geo']['lng']) for s in stops_src if s.get('geo')]
    if pts:
        clat = statistics.median(p[0] for p in pts)
        clng = statistics.median(p[1] for p in pts)
    for s in stops_src:
        g = s.get('geo')
        if g and g.get('confidence') != 'book':  # her own map is trusted even far from the walk's middle
            dlat = (g['lat'] - clat) * 111000
            dlng = (g['lng'] - clng) * 103000
            if (dlat ** 2 + dlng ** 2) ** 0.5 > 1800:
                s['geo_rejected'] = g
                s['geo'] = None
    idx = [i for i, s in enumerate(stops_src) if s.get('geo')]
    for i, s in enumerate(stops_src):
        if s.get('geo'):
            continue
        before = [j for j in idx if j < i]
        after = [j for j in idx if j > i]
        if before and after:
            a, b = stops_src[before[-1]]['geo'], stops_src[after[0]]['geo']
            f = (i - before[-1]) / (after[0] - before[-1])
            s['geo'] = {'lat': a['lat'] + (b['lat'] - a['lat']) * f, 'lng': a['lng'] + (b['lng'] - a['lng']) * f, 'confidence': 'estimated', 'query': 'interpolated between neighbours'}
        elif before or after:
            a = stops_src[(before or after)[-1 if before else 0]]['geo']
            s['geo'] = {'lat': a['lat'] + 0.0003, 'lng': a['lng'] + 0.0003, 'confidence': 'estimated', 'query': 'placed beside nearest stop'}
        else:
            s['geo'] = {'lat': 21.2793, 'lng': -157.8292, 'confidence': 'estimated', 'query': 'no location found'}

    stops = []
    cover = None
    for s in stops_src:
        photos = []
        # Pictures the extraction missed (PHOTO_ADD): kept whatever their size.
        added = [{'file': f, 'w': 0, 'h': 0, 'force': True} for f, _why in PHOTO_ADD.get(f"{wid}-{s['n']:02d}", [])]
        for im in added + s.get('images', []):
            if im['file'] in PHOTO_DROP:
                continue
            if os.path.exists(f'{ASSETS}/{im["file"]}'):  # crops change the size
                im['w'], im['h'] = Image.open(f'{ASSETS}/{im["file"]}').size
            if (im['w'] < 260 or im['h'] < 180) and not im.get('force'):
                continue
            im['overlay'] = OVERLAY.get(im['file'], 0)
            photos.append({'file': im['file'], 'w': im['w'], 'h': im['h']})
            images_used.add(im['file'])
        blocks = clean_blocks(s.get('blocks'))
        tc = TAIL_CUTS.get(f"{wid}-{s['n']:02d}")
        if tc:
            cut = next((j for j, b in enumerate(blocks) if b.get('text', '').startswith(tc['at'])), None)
            if cut is not None:
                CARRY.setdefault(tc['carry_to'], []).extend(b for b in blocks[cut:] if b.get('kind') != 'info')
                blocks = blocks[:cut]
            # Street labels from the Walk II map page (p1-39) that follow the stop's last line.
            if tc.get('keep'):
                blocks = blocks[:tc['keep']]
            if tc.get('strip') and blocks and blocks[-1]['text'].endswith(tc['strip']):
                blocks[-1] = {**blocks[-1], 'text': blocks[-1]['text'][:-len(tc['strip'])]}
            if tc.get('continue') and blocks:
                blocks[-1] = {**blocks[-1], 'text': blocks[-1]['text'].rstrip() + ' ' + tc['continue']}
            blocks = blocks + [dict(b) for b in tc.get('append', [])]
        # Captions in the book are short sentences next to photos; attach them to photos when we can.
        blocks = pull_captions(blocks)
        blocks = join_page_breaks(drop_map_text(blocks))
        caps = [b for b in blocks if b['kind'] == 'caption']
        for p, c in zip(photos, caps):
            p['caption'] = c['text']
        blocks = [b for b in blocks if b['kind'] != 'caption' or len(photos) < len(caps)]
        g = s['geo']
        stitle, sub = re.sub(r'[\x00-\x1f]', '', s['title']).strip(' |-–.'), s.get('subtitle')
        if sub and (stitle.endswith((' of', ' the', ' and', ' at', ' a')) or s['title'].rstrip().endswith(('-', '–', '|')) or sub[:1].islower()):
            stitle, sub = f"{stitle} {sub}".replace('  ', ' '), None
        blocks = repair_blocks(blocks)
        if sub:
            sub = re.sub(r'\s+', ' ', re.sub(r'[\x00-\x1f]', '', sub)).strip() or None
        stitle, sub, blocks = apply_heading_fix(f"{wid}-{s['n']:02d}", stitle, sub, blocks)
        blocks = mark_asides(blocks)
        # Inside a side-trip box, a bulleted place is a description, not a walking instruction.
        blocks = [{**b, 'kind': 'p'} if b.get('aside') and b['kind'] == 'direction' and b['text'].startswith('•') else b for b in blocks]
        blocks = [{**b, 'text': re.sub(r'\s{2,}', ' ', re.sub(r'[\x00-\x08\x0b-\x1f\x7f]', '', b['text'])).strip()} for b in blocks]
        for a, b, _why in TEXT_FIXES.get(f"{wid}-{s['n']:02d}", []):
            if not any(a in x['text'] for x in blocks):
                raise SystemExit(f"text fix {wid}-{s['n']:02d}: '{a}' not found in {[x['text'][:200] for x in blocks]}")
            blocks = [{**x, 'text': x['text'].replace(a, b)} for x in blocks]
            for ph in photos:  # a caption already attached to its photo gets the same fix
                if ph.get('caption'):
                    ph['caption'] = ph['caption'].replace(a, b)
        # A fix may empty a paragraph (delete) or add one ("\n\n" inside its text starts a new paragraph).
        blocks = [{**x, 'text': t.strip()} for x in blocks for t in x['text'].split('\n\n') if t.strip()]
        # A paragraph that stops mid-sentence and one that goes on in lower case are one paragraph
        # the PDF split at a column or photo (Walk XI stop 6: "Notice" / "the older homes").
        joined = []
        for b in blocks:
            a = joined[-1] if joined else None
            pj = a and a['kind'] == b['kind'] == 'p' and any(a['text'].rstrip().endswith(t) for t in PARA_JOINS.get(f"{wid}-{s['n']:02d}", ()))
            if pj:
                PARA_JOINS_USED.add((f"{wid}-{s['n']:02d}", next(t for t in PARA_JOINS[f"{wid}-{s['n']:02d}"] if a['text'].rstrip().endswith(t))))
            if (a and a['kind'] == b['kind'] == 'p' and a.get('aside') == b.get('aside') and not a.get('box') and not b.get('box')
                    and (pj or (b['text'][:1].islower() and not a['text'].rstrip().endswith(('.', '!', '?', ':', '”', '’', ')', '"'))))):
                joined[-1] = {**a, 'text': join_text(a['text'], b['text'])}
            else:
                joined.append(b)
        blocks = joined
        s['title'], s['subtitle'] = stitle, sub
        if s['n'] in SIDE_STOPS.get(wid, ()):
            s['side'] = True
        stops.append({
            'id': f"{wid}-{s['n']:02d}", 'n': s['n'], 'title': s['title'].rstrip(' .:'),
            **({'subtitle': sub} if sub else {}),
            'blocks': blocks, 'photos': photos,
            'lat': round(g['lat'], 6), 'lng': round(g['lng'], 6), 'geo': g.get('confidence', 'medium'), 'page': s['page'],
            **({'radius': s['radius']} if s.get('radius') else {}),
            **({'side': True} if s.get('side') else {}),
            **({'look': True} if s['n'] in LOOK.get(wid, ()) else {}),
        })
        if not cover:
            for p in photos:
                if p['w'] >= p['h'] * 1.15 and p['w'] >= 500 and OVERLAY.get(p["file"], 0) < 0.003:
                    cover = p['file']
                    break
        review.append({'walk': wid, 'stop': s['n'], 'title': s['title'], 'lat': round(g['lat'], 6), 'lng': round(g['lng'], 6),
                       'confidence': g.get('confidence', 'medium'), 'matched': g.get('osm', g.get('query', '')),
                       'map_link': f"https://www.google.com/maps?q={round(g['lat'], 6)},{round(g['lng'], 6)}", 'book_page': s['page']})
    for im in w.get('images', []):
        if im['w'] >= 260 and im['file'] not in PHOTO_DROP:
            images_used.add(im['file'])
            if not cover and im['w'] >= im['h'] * 1.15 and im['w'] >= 500 and OVERLAY.get(im["file"], 0) < 0.003:
                cover = im['file']
    if not cover:
        land = [p for st in stops for p in st['photos'] if p['w'] >= p['h'] * 1.1 and p['w'] >= 400]
        land.sort(key=lambda p: OVERLAY.get(p['file'], 0))
        if land:
            cover = land[0]['file']
    # Hand-picked covers where the automatic pick was a sliver or a photo with its book caption printed on it.
    cover = {'I': 'p1-26-65.jpg', 'III': 'p1-71-122.jpg', 'VI': 'p2-25-zoo.jpg', 'X': 'p3-7-267.jpg'}.get(wid, cover)  # X: Veneeta, 6 Dec 2026, the intro photo goes back toward the end and photo 3 opens the walk. VI: Veneeta, 27 Dec 2026, the zoo signpost (printed page 94) opens the walk
    if wid == 'XI':
        images_used.add('p3-39-mall.jpg')  # Veneeta 29 Dec 2026: the full-page mall photo goes to stop 16 (added in the late block)
    if cover:
        images_used.add(cover)  # a hand-picked cover may be a picture no stop uses; without this it never reached the app (Walk I, 1 Dec 2026)
    # Book map page rendered as an image for the "book map" view.
    book_map = None
    if wid in MAP_PAGES:
        part, pg = MAP_PAGES[wid]
        try:
            import pymupdf
            pdf = sorted(glob.glob(f'{BOOK}/part{part}*.pdf'))[0]
            pix = pymupdf.open(pdf)[pg - 1].get_pixmap(dpi=110)
            book_map = f'map-{wid}.jpg'
            pix.save(f'{ASSETS}/{book_map}', jpg_quality=80)
        except Exception as e:
            print('map render failed', wid, e, file=sys.stderr)
    # The cartographer's full-walk map replaces the book page where we have it (scripts/georef/carto_maps.py).
    _carto = f'{ROOT}/scripts/georef/georef_carto.json'
    if os.path.exists(_carto):
        book_map = next((g['file'] for g in json.load(open(_carto)).values() if g['walk'] == wid and g['first']), book_map)
    if wid in INFO_BOXES:
        info = INFO_BOXES[wid]['rows']
        # The parser filed some boxes (Walks I and IV) as an 'info' paragraph in stop 1; the box is shown once, on the walk page.
        texts = [r['text'] for r in info if r['kind'] != 'heading']
        norm = lambda x: re.sub(r'[^\w]', '', x)
        for st in stops:
            st['blocks'] = [b for b in st['blocks'] if not (b['kind'] == 'info' and sum(norm(t) in norm(b['text']) for t in texts) >= 2)]
    else:
        info = [{'kind': 'note', 'text': x} for x in info]
    walks.append({'id': wid, 'num': k + 1, 'title': title, 'theme': theme, 'facts': FACTS.get(wid, {}), 'intro': intro, 'info': info,
                  **({'cover': cover} if cover else {}), **({'bookMap': book_map} if book_map else {}), 'color': COLORS[k % len(COLORS)], 'stops': stops})

# Boxed plaques, signs and quotations (scripts/extract/box_fixes.json): lift each out of the sentence it
# interrupts and put it where the book prints it, marked box: true so the app shows it framed.
BOX_FIXES = json.load(open(f'{ROOT}/scripts/extract/box_fixes.json'))['fixes'] if os.path.exists(f'{ROOT}/scripts/extract/box_fixes.json') else []
BOX_MARK = re.compile(r'\s*\s*(?:‘?Ena Rd\.)?\s*|\s*‘Ena Rd\.\s*')


def apply_box_fixes(walks):
    by_id = {s['id']: s for w in walks for s in w['stops']}
    for fx in BOX_FIXES:
        s = by_id.get(fx['stop'])
        if not s:
            print('box fix: no stop', fx['stop'], file=sys.stderr); continue
        bl = s['blocks']
        m = next((i for i, b in enumerate(bl) if BOX_MARK.search(b['text'])), None)
        if m is None:
            print('box fix: no box marker in', fx['stop'], file=sys.stderr); continue
        mt = BOX_MARK.search(bl[m]['text'])
        head, rest = bl[m]['text'][:mt.start()].rstrip(), bl[m]['text'][mt.end():].strip()
        if fx.get('drop_only'):
            if head:
                bl[m] = {**bl[m], 'text': head}
            else:
                del bl[m]
            continue
        pieces = [rest] if rest else []
        j, tail = m + 1, ''
        while True:
            if pieces and fx['box_to'] in pieces[-1]:
                k = pieces[-1].index(fx['box_to']) + len(fx['box_to'])
                pieces[-1], tail = pieces[-1][:k].strip(), pieces[-1][k:].strip()
                break
            if j >= len(bl):
                raise SystemExit(f"box fix {fx['stop']}: end '{fx['box_to']}' not found")
            pieces.append(bl[j]['text']); j += 1
        box = [{'kind': 'p', 'text': t, 'box': True} for t in pieces if t] + ([{'kind': 'p', 'text': fx['box_add'], 'box': True}] if fx.get('box_add') else [])
        after = bl[j:]
        if head:
            h = dict(bl[m]); h['text'] = head
            before = bl[:m] + [h]
        else:
            before = bl[:m]
        joiner = fx.get('join', ' ')
        if tail and (head or fx.get('rejoin') == 'prev') and before:
            before[-1] = {**before[-1], 'text': before[-1]['text'].rstrip() + joiner + tail}
        elif tail:
            before.append({'kind': 'p', 'text': tail})
        elif fx.get('rejoin') == 'next' and before and after:
            before[-1] = {**before[-1], 'text': before[-1]['text'].rstrip() + joiner + after[0]['text']}
            after = after[1:]
        if before and (tail or fx.get('rejoin')) or fx.get('fix') or fx.get('kind'):
            last = dict(before[-1])
            for a, b in fx.get('fix', []):
                if a not in last['text']:
                    raise SystemExit(f"box fix {fx['stop']}: '{a}' not found")
                last['text'] = last['text'].replace(a, b)
            if fx.get('kind'):
                last['kind'] = fx['kind']
            parts = last['text'].split('\n\n')
            before = before[:-1] + [{**last, 'text': parts[0]}] + [{'kind': 'p', 'text': t} for t in parts[1:]]
        s['blocks'] = before + after
        pl = fx.get('place')
        if not pl:
            s['blocks'] = before + box + after
            continue
        tgt = by_id[pl['stop']]['blocks']
        key = pl.get('after') or pl.get('before')
        a = next((i for i, b in enumerate(tgt) if b['text'].startswith(key)), None)
        if a is None:
            raise SystemExit(f"box fix {fx['stop']}: anchor '{key}' not in {pl['stop']}")
        a += 1 if pl.get('after') else 0
        tgt[a:a] = box


apply_box_fixes(walks)

# Hyphens the book prints at a line end that belong to the word (1890-1968, well-known,
# mauka-Koko Head). The PDF text drops them; scripts/extract/line_hyphens.py lists them.
_LH = json.load(open(f'{ROOT}/scripts/extract/line_hyphens.json'))['keep'] if os.path.exists(f'{ROOT}/scripts/extract/line_hyphens.json') else {}
_LH_RE = re.compile(r'(?<![\w‘’])(' + '|'.join(sorted((re.escape(h.replace('-', '')) for h in _LH), key=len, reverse=True)) + r')(?![\w‘’])') if _LH else None
_LH_MAP = {h.replace('-', ''): h for h in _LH}
_LH_SKIP_KEYS = {'id', 'geo', 'page', 'cover', 'bookMap', 'file', 'image', 'src', 'color'}


def restore_line_hyphens(x):
    if isinstance(x, str):
        return _LH_RE.sub(lambda m: _LH_MAP[m.group(1)], x)
    if isinstance(x, list):
        return [restore_line_hyphens(v) for v in x]
    if isinstance(x, dict):
        return {k: (v if k in _LH_SKIP_KEYS else restore_line_hyphens(v)) for k, v in x.items()}
    return x


if _LH_RE:
    walks = restore_line_hyphens(walks)

# Copy referenced images into the app and write the require() map.
for f in images_used:
    if os.path.abspath(IMG_DIR) != os.path.abspath(ASSETS):
        shutil.copy(f'{IMG_DIR}/{f}', f'{ASSETS}/{f}')
lines = ['/* eslint-disable */', '// Generated by scripts/build_data.py. Do not edit by hand.', 'export const images: Record<string, number> = {']
_bm = json.load(open(f'{ROOT}/src/data/bookmaps.json')) if os.path.exists(f'{ROOT}/src/data/bookmaps.json') else {}
extra_pages = {p['file'] for g in _bm.values() for p in g.get('pages', [])}  # Walk VIII and X map pages beyond the first
for f in sorted(images_used | {w['bookMap'] for w in walks if w.get('bookMap')} | extra_pages):
    lines.append(f"  '{f}': require('../../assets/book/{f}'),")
lines.append('};')
open(f'{OUT}/images.ts', 'w').write('\n'.join(lines) + '\n')

# Fun facts: self-contained sentences from the book that carry a date, number, or meaning.
facts = []
for w in walks:
    cands = []
    for s in w['stops']:
        for b in s['blocks']:
            if b['kind'] != 'p':
                continue
            for sent in re.split(r'(?<=[.!])\s+(?=[A-Z‘“])', b['text']):
                sent = sent.strip()
                if not (70 <= len(sent) <= 210) or sent.endswith(':'):
                    continue
                if re.match(r'^(It|This|These|They|He|She|Its|Here|There|Then|Also|But|And|Turn|Walk|Continue|Cross|Look|Stop|You)\b', sent):
                    continue
                score = 0
                if re.search(r'\b1[789]\d\d\b|\b20[0-2]\d\b', sent): score += 2
                if re.search(r"means|meaning|named|known as|‘[a-z ,]+’", sent): score += 3
                if HAWAII.search(sent): score += 1
                if re.search(r'first|oldest|only|largest|tallest|original', sent, re.I): score += 2
                if score >= 3:
                    cands.append((score, sent, s['id']))
    cands.sort(key=lambda x: -x[0])
    for sc, sent, sid in cands[:8]:
        facts.append({'id': f'f{len(facts) + 1}', 'text': sent, 'walkId': w['id'], 'stopId': sid})
facts = book_fix(facts)
json.dump(facts, open(f'{OUT}/facts.json', 'w'), ensure_ascii=False, indent=1)

# Glossary: definitions the book gives inline, e.g. "mo‘olelo (legend)" or "kapu ‘taboo,’".
gloss = {}
ENGLISH = {'hill', 'hope', 'home', 'lane', 'mile', 'pine', 'wine', 'line', 'mall', 'hall', 'helen', 'hawaii', 'imin', 'nuuanu'}
pat1 = re.compile(r"\b([A-Za-zāēīōūĀĒĪŌŪ‘ʻ]{3,}(?:\s[a-zāēīōū‘ʻ]{2,})?)\s*\(([a-z][a-z ,;'-]{2,40})\)")
pat2 = re.compile(r"\b([A-Za-zāēīōūĀĒĪŌŪ‘ʻ]{3,})\s*[‘']([a-z][a-z ,'-]{2,40})[,.]?[’']")
pat3 = re.compile(r"([A-Z][A-Za-zāēīōūĀĒĪŌŪ‘ʻ]+(?:\s[A-Z][A-Za-zāēīōū‘ʻ]+)?) means\s*[‘“']([^’”']{3,50})[’”']")
texts = [b['text'] for w in walks for s in w['stops'] for b in s['blocks']] + [b['text'] for w in walks for b in w['intro']]
for txt in texts:
    for pat in (pat1, pat2, pat3):
        for m in pat.finditer(txt):
            word, mean = m.group(1).strip(), m.group(2).strip(' ,;')
            word = re.sub(r'^Hawaiian\s+', '', word)
            plain = re.sub(r'[‘ʻ\s]', '', word.lower().translate(str.maketrans('āēīōū', 'aeiou')))
            if not re.fullmatch(r'[aeiouhklmnpw]+', plain):
                continue  # not spelled with the Hawaiian alphabet
            if not HAWAII.search(word) and (len(plain) < 5 or plain in ENGLISH):
                continue
            if mean.startswith(('means', 'i or', 'a block', 'variant', 'the deity')) or len(mean) < 3:
                continue
            if word in ('Hawai', 'Kamakawiwo', 'nalu heiau', 'one mo‘olelo', 'naupaka kahakai', 'naupaka kuahiwi'):
                continue
            gloss.setdefault(word, mean.rstrip('.'))
for word, mean in [('Mauka', 'toward the mountains'), ('Makai', 'toward the sea'), ('‘Ewa', 'toward the former plantation town of ‘Ewa (westward)'), ('Lē‘ahi', 'Diamond Head crater')]:
    gloss[word] = mean
json.dump([{'word': k, 'meaning': v} for k, v in sorted(gloss.items())], open(f'{OUT}/glossary.json', 'w'), ensure_ascii=False, indent=1)

# About: the book's foreword and directional guide from the front matter.
front = SRC['front']
about, cur = [], None
for b in front:
    if b.get('kind') == 'heading' and b['text'].strip().upper() in ('FOREWORD', 'DEDICATIONS'):
        cur = {'title': b['text'].strip().title(), 'paragraphs': []}
        about.append(cur)
        continue
    if cur and b.get('kind') in ('p', 'direction') and len(b.get('text', '')) > 25:
        if len(cur['paragraphs']) < 14:
            cur['paragraphs'].append(b['text'])
for sec in about:
    if sec['title'] == 'Dedications':
        sec['paragraphs'] = [x for x in sec['paragraphs'] if x.startswith(('To my', 'This book is dedicated', 'In memory'))]
    if sec['title'] == 'Foreword':
        sec['paragraphs'] = [('T' + x if x.startswith('he history') else x) for x in sec['paragraphs']]
        # Veneeta 12 Dec 2026: correct the book title on the opening page.
        sec['paragraphs'] = [('Waikīkī: Twelve Walks Through Time' if x == 'Waikīkī and Neighborhoods: An Urban Walking Guide into History' else x) for x in sec['paragraphs']]
for sec in about:
    sec['blocks'] = [{'k': 'p', 't': x} for x in sec['paragraphs']]


# The rest of the book's front matter (pages viii to xix): Introduction, the Hawaiian
# language and pronunciation guide, the Monarchy table and dates, and Wahi Pana.
# Text is the book's own; we only rejoin paragraphs that a photo split across a page
# and drop photo captions, since the photos are not shown here.
def front_section(title, start_heading, end_heading, captions=()):
    i = next(k for k, b in enumerate(front) if b.get('kind') == 'heading' and b['text'].strip().upper() == start_heading)
    blocks, photo = [], False
    for b in front[i + 1:]:
        txt = (b.get('text') or '').replace('\x07', '').replace('\x08', '').strip()
        if b.get('kind') == 'image' or txt in captions:
            photo = True
            continue
        if b.get('kind') == 'heading':
            if txt.upper() == end_heading:
                break
            continue
        if b.get('kind') not in ('p', 'direction', 'tagline') or not txt or txt in captions:
            continue
        kind = 'h' if b['kind'] == 'direction' else 'p'
        # A paragraph that stops mid-sentence and resumes after a photo is one paragraph in the book.
        if kind == 'p' and photo and blocks and blocks[-1]['k'] == 'p' and not blocks[-1]['t'].endswith(('.', '!', ':', '?', '”', '’', ';')) and blocks[-1]['t'][-1:].isalpha():
            blocks[-1]['t'] += ' ' + txt
            photo = False
            continue
        photo = False
        blocks.append({'k': kind, 't': txt})
    return {'title': title, 'blocks': blocks}


intro = front_section('Introduction', 'INTRODUCTION', 'HAWAIIAN LANGUAGE AND GUIDE TO PRONUNCIATION', captions=(
    'The signs along Ke‘eaumoku Street delineate the ‘Ewa-most boundary of the Waikīkī ahupua‘a.',
    '‘Āpuakēhau Stream in the times before the Ala Wai Canal (Hawai‘i State Archives)',
    'The ahupua‘a of Waikīkī is outlined in red.'))
for b in intro['blocks']:
    if b['k'] == 'h':
        t = b['t'].title().replace('‘A', '‘a')
        for small in (' Of ', ' And ', ' The '):
            t = t.replace(small, small.lower())
        b['t'] = t
intro['blocks'][0]['k'] = 'lead'  # the book's tagline under the title

lang = front_section('Hawaiian Language and Guide to Pronunciation', 'HAWAIIAN LANGUAGE AND GUIDE TO PRONUNCIATION', 'HAWAIIAN MONARCHY AND')
# The alphabet chart at the foot of the section (page xv) is laid out as a table in the book.
k = next(i for i, b in enumerate(lang['blocks']) if b['t'].startswith('‘Ōlelo Hawai‘i Pī‘āpā'))
lang['blocks'] = lang['blocks'][:k] + [
    {'k': 'h', 't': '‘Ōlelo Hawai‘i Pī‘āpā (Hawaiian Language Alphabet)'},
    {'k': 'li', 't': 'Vowels: A, Ā, E, Ē, I, Ī, O, Ō, U, Ū'},
    {'k': 'li', 't': 'Consonants: H (hē), K (kē), L (lā), M (mū), N (nū), P (pī), W (wē), ‘ (‘okina)'},
]
lang['id'] = 'pronunciation'

# Monarchy table, transcribed from the book's page xvi (columns: royalty, lived, ruled, consorts).
ROYALTY = [
    ('Kamehameha I', 'Kamehameha the Great', '1758-1819', '1810-1819', 'Ka‘ahumanu, Keōpūolani'),
    ('Kamehameha II', 'Liholiho', '1798-1824', '1819-1824', 'Kamāmalu'),
    ('Kamehameha III', 'Kauikeaouli', '1814-1854', '1825-1854', 'Nāhi‘ena‘ena, Kalama'),
    ('Kamehameha IV', 'Alexander Liholiho', '1834-1863', '1854-1863', 'Emma Na‘ea'),
    ('Kamehameha V', 'Lot Kapuāiwa', '1830-1872', '1863-1872', 'Victoria Kamāmalu'),
    ('Lunalilo', 'William Charles Lunalilo', '1835-1874', '1873-1874', 'Eliza Meek'),
    ('King Kalākaua', 'David Kalākaua', '1836-1891', '1874-1891', 'Kapi‘olani'),
    ('Queen Lili‘uokalani', 'Lydia Dominis', '1838-1917', '1891-1893', 'Gov. John Owen Dominis Holt'),
    ('Princess Bernice Pauahi Bishop', '', '1831-1899', '', 'Charles Reed Bishop'),
    ('Princess Likelike', '', '1851-1887', '', 'Gov. Archibald Scott Cleghorn'),
    ('Princess Ka‘iulani', '', '1875-1899', '', '(never married)'),
    ('Prince Kūhiō', '', '1871-1922', '', 'Elizabeth Kahanu Kalaniana‘ole'),
]
monarchy = front_section('Hawaiian Monarchy and Some Historic Dates', 'SOME HISTORIC DATES', 'WAHI PANA',
                         captions=('Our last reigning monarch: Queen Lili‘uokalani (Hawai‘i State Archives)',))
# Keep only the notes and dates that follow the table; the table itself comes from ROYALTY.
k = next(i for i, b in enumerate(monarchy['blocks']) if 'King Kalākaua, Queen' in b['t'])
end = next(i for i, b in enumerate(monarchy['blocks']) if 'Statehood' in b['t'])
dates = monarchy['blocks'][k:end + 1]
dates[0] = {'k': 'p', 't': dates[0]['t'][dates[0]['t'].index('King Kalākaua, Queen'):]}
for b in dates:
    if 'Statehood' in b['t']:
        b['k'] = 'p'
    m = re.match(r'^((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+(?:\d{1,2},\s+)?\d{4})\s+(.*)$', b['t'])
    if b['k'] == 'p' and m:
        b.update({'k': 'date', 'd': re.sub(r'\s+', ' ', m.group(1)), 't': m.group(2)})
monarchy['blocks'] = [{'k': 'royal', 'name': n, 'alt': a, 'lived': l, 'ruled': r, 'consorts': c} for n, a, l, r, c in ROYALTY] + dates

# Wahi Pana (pages xviii and xix): an introduction, then sacred places walk by walk.
w = next(i for i, b in enumerate(front) if b.get('kind') == 'heading' and b['text'].strip().upper() == 'WAHI PANA')
pana = {'title': 'Wahi Pana', 'blocks': []}
for b in front[w + 1:w + 4]:
    pana['blocks'].append({'k': 'p', 't': b['text'].strip()})
WALK_HEAD = re.compile(r'^(XII|XI|IX|X|VIII|VII|VI|IV|V|III|II|I)\s?(\S.*)$')
first = next(i for i, b in enumerate(front) if b.get('kind') == 'direction' and b['text'].strip() == 'I Ala Wai Canal')
lists = [b for b in front[first:w] + front[w + 4:] if b.get('kind') in ('p', 'direction')]
started = False
for b in lists:
    txt = b['text'].strip()
    m = WALK_HEAD.match(txt) if b['kind'] == 'direction' else None
    if m:
        started = True
        # Walk III's heading is three lines in the book.
        head = m.group(2).replace('Kāneloa Queen', 'Kāneloa\nQueen').replace('Park Honolulu', 'Park\nHonolulu')
        pana['blocks'].append({'k': 'h', 't': f'{m.group(1)} {head}'})
        continue
    if not started or b['kind'] != 'p':
        continue
    if txt.startswith('Kūka‘ō‘ō Heiau at Mānoa Heritage Center. Photograph'):
        continue  # photo caption
    if txt.startswith('…and all the street names'):
        pana['blocks'].append({'k': 'p', 't': txt})
        break
    for item in re.split(r'\s+-\s+', re.sub(r'^-\s*', '', txt).replace('‘ Ā', '‘Ā')):
        pana['blocks'].append({'k': 'p' if item.endswith(':') or item[:1].isdigit() or item.startswith('The 3 streams') else 'li', 't': item})

about += [intro, lang, monarchy, pana]
for sec in about:
    sec.pop('paragraphs', None)
json.dump(about, open(f'{OUT}/about.json', 'w'), ensure_ascii=False, indent=1)

walks = book_fix(walks)
_missing = [a for a, _ in BOOK_CORRECTIONS if a not in BOOK_CORRECTIONS_USED]
if _missing:
    raise SystemExit(f'book corrections not found: {_missing}')
_pj_missing = [(k, t) for k, ts in PARA_JOINS.items() for t in ts if (k, t) not in PARA_JOINS_USED]
if _pj_missing:
    raise SystemExit(f'paragraph joins not found: {_pj_missing}')
# Where the walker passes each stop: the point on her dotted line nearest the printed number (a perpendicular
# from the number to the line, Nick 27 Nov 2026). A number printed beside her line can sit 40 to 170 m from it,
# so arrival alerts count this spot as well as the pin. Stored only when it is more than 10 m from the pin.
def _spot_on_line(stops, routes, i):
    import math
    main = [k for k, x in enumerate(stops) if x.get('geo') == 'book' and not x.get('side')]
    if i not in main:
        return None
    j = main.index(i)
    def leg(a, b):
        A, B = stops[a], stops[b]
        key = str(A['n']) if b == a + 1 else f"{A['n']}>{B['n']}"
        return routes.get(key) or []
    cand = (leg(main[j - 1], i) if j > 0 else []) + (leg(i, main[j + 1]) if j + 1 < len(main) else [])
    if len(cand) < 2:
        return None
    k = math.cos(math.radians(21.3)); P = (stops[i]['lng'] * 111320 * k, stops[i]['lat'] * 110574)
    best = None
    for a, b in zip(cand, cand[1:]):
        A = (a[1] * 111320 * k, a[0] * 110574); B = (b[1] * 111320 * k, b[0] * 110574)
        dx, dy = B[0] - A[0], B[1] - A[1]; L2 = dx * dx + dy * dy
        t = max(0.0, min(1.0, ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / L2)) if L2 else 0.0
        d = math.hypot(A[0] + t * dx - P[0], A[1] + t * dy - P[1])
        if best is None or d < best[0]:
            best = (d, (round(a[0] + t * (b[0] - a[0]), 6), round(a[1] + t * (b[1] - a[1]), 6)))
    return best if best and best[0] > 10 else None
# Photos Veneeta moved to another stop.
PHOTO_MOVES = {'p2-79-254.jpg': ('IX-25', 'IX-26', "Veneeta by email, 29 Nov 2026: 'Move the photo from 25 to 26' (the Mō‘ili‘ili fence)"),
               # Veneeta by email 'Walk II', 4 Dec 2026. A fourth item, True, puts the photo first at its new stop.
               'p1-44-89.jpg': ('II-04', 'II-01', "Veneeta, 4 Dec 2026: 'The photo of the hula dancer at stop 4 should be moved to the beginning of the walk' (the statue is at stop 1)", True),
               # Veneeta, 6 Dec 2026: 'Move the photo of the ducks to the beginning of the walk' (applied after the hula dancer so it comes first, as in her order).
               'p1-43-87.jpg': ('II-02', 'II-01', "Veneeta by email 'Walk II', 6 Dec 2026: 'Move the photo of the ducks to the beginning of the walk'", True),
               # From Hobron Lane to Līpe‘epe‘e Street. Since her 6 Dec switch (renumber.json) those are stops 6 and 7.
               'p1-56-102.jpg': ('II-18', 'II-17', "Veneeta by email 'con't walk II', 6 Dec 2026: move the Kū images photo to stop 17 (she asked for the middle of the stop, before 'The 5 large carved'; photos sit at the top of a stop for now)"),
               # Veneeta by email 'Walk X Manoa', 6 Dec 2026
               'p3-7-267.jpg': ('X-03', 'X-01', "Veneeta, 6 Dec 2026: 'Photo 3 should be at the beginning of the walk' (taken as the photo at stop 3, Mānoa Valley in 1924)", True),
               'p3-8-269.jpg': ('X-05', 'X-04', "Veneeta, 6 Dec 2026: 'move photo of Waiola store in 5 to 4'"),
               'p3-9-272.jpg': ('X-06', 'X-05', "Veneeta, 6 Dec 2026: 'move Waikiki mural in stop 6 to stop 5' (the Mō‘ili‘ili mural sign)"),
               'p1-45-90.jpg': ('II-06', 'II-07', "Veneeta, 4 Dec 2026: 'Photo at stop 7 should be moved to beginning of 6'; 6 Dec: 'Move the street signs to the beginning of lipe’epe’e stop'", True)}
_by = {st['id']: st for w in walks for st in w['stops']}
for _f, _mv in PHOTO_MOVES.items():
    _a, _b, _why = _mv[:3]
    _ph = [ph for ph in _by[_a].get('photos', []) if _f in json.dumps(ph)]
    if not _ph:
        raise SystemExit(f'PHOTO_MOVES: {_f} not found at {_a}')
    _by[_a]['photos'] = [ph for ph in _by[_a]['photos'] if ph not in _ph]
    _by[_b]['photos'] = _ph + _by[_b].get('photos', []) if len(_mv) > 3 and _mv[3] else _by[_b].get('photos', []) + _ph
# Photos Veneeta removed, paragraphs she deleted, and lines she added at the end of a stop.
PHOTO_DROPS = {'p3-9-270.jpg': ('X-05', "Veneeta, 6 Dec 2026: 'delete the Hawaiian rent all sign in stop 5' (the same photo stays at stop 6)")}
for _f, (_a, _why) in PHOTO_DROPS.items():
    _n = len(_by[_a]['photos'])
    _by[_a]['photos'] = [ph for ph in _by[_a]['photos'] if ph['file'] != _f]
    if len(_by[_a]['photos']) != _n - 1:
        raise SystemExit(f'PHOTO_DROPS: {_f} not at {_a}')
BLOCK_DROPS = [('II-15', 'To reach the U.S. Army Museum, walk diagonally', "Veneeta by email 'con't walk II', 6 Dec 2026: 'Delete'")]
for _a, _start, _why in BLOCK_DROPS:
    _blk = [b for b in _by[_a]['blocks'] if b.get('text', '').startswith(_start)]
    if len(_blk) != 1:
        raise SystemExit(f'BLOCK_DROPS: {_start!r} found {len(_blk)} times at {_a}')
    _by[_a]['blocks'].remove(_blk[0])
BLOCK_ADDS = [('II-19', 'direction', 'Turn around here and walk ‘Ewa toward the Daniel K. Inouye Asia-Pacific Center for Security Studies.', "Veneeta by email 'con't walk II', 6 Dec 2026: 'At the end of stop 19, add'")]
for _a, _kind, _text, _why in BLOCK_ADDS:
    _by[_a]['blocks'].append({'kind': _kind, 'text': _text})
# Paragraphs Veneeta moved to another stop: (from, start of the paragraph, to, 'before'/'after', start of the anchor paragraph).
BLOCK_MOVES = [
    ('II-09', 'Be sure to enjoy the overlook at the Ala Wai Harbor', 'II-10', 'before', 'Jules Verne, of science fiction fame', "Veneeta, 4 Dec 2026: 'Delete from 9 and place at the end of 10 ... before the Jules Verne quote'"),
    ('II-09', 'I hope you find eternal happiness!', 'II-10', 'after', '“It will be a green ray', "Veneeta, 4 Dec 2026: 'This should go after the Jules Verne quote'"),
    ('II-10', 'From the Duke Kahanamoku Lagoon there is a view', 'II-11', 'after', 'As you walk down the ramp, you will see a lagoon', "Veneeta, 4 Dec 2026: 'From 10 to 11, after the paragraph about the lagoon'"),
]
for _a, _start, _b, _where, _anchor, _why in BLOCK_MOVES:
    _blk = [b for b in _by[_a]['blocks'] if b.get('text', '').startswith(_start)]
    if len(_blk) != 1:
        raise SystemExit(f'BLOCK_MOVES: {_start!r} found {len(_blk)} times at {_a}')
    _by[_a]['blocks'].remove(_blk[0])
    _k = [i for i, b in enumerate(_by[_b]['blocks']) if b.get('text', '').startswith(_anchor)]
    if len(_k) != 1:
        raise SystemExit(f'BLOCK_MOVES: anchor {_anchor!r} found {len(_k)} times at {_b}')
    _by[_b]['blocks'].insert(_k[0] + (1 if _where == 'after' else 0), _blk[0])
# Her red answer on "One clean list", 7 Dec 2026 (19:30Z): the Marianists sentence becomes the first paragraph of Walk VIII stop 15.
_MAR = 'In 1922, the Marianists acquired the ‘ili of Kalaepōhaku ‘the stone protrusion,’ from the Princess Bernice Pauahi Bishop Estate.'
_b15 = _by['VIII-15']['blocks']
_hit = [b for b in _b15 if b.get('text', '').endswith(' ' + _MAR)]
if len(_hit) != 1:
    raise SystemExit(f'MARIANISTS: sentence found {len(_hit)} times at VIII-15')
_hit[0]['text'] = _hit[0]['text'][:-len(_MAR) - 1]
_b15.insert(0, {'kind': 'p', 'text': _MAR})
# Veneeta by email 'walk VIII Kaimukī', 7 Dec 2026: photos to the stop they belong to, one new paragraph, plain subtitles.
PHOTO_MOVES_VIII = {'p2-52-214.jpg': ('VIII-03', 'VIII-02', "the fire station photo, 'move to stop 2'"),
                    'p2-54-216.jpg': ('VIII-11', 'VIII-09', "'Photo at stop 11 should be at stop 9'"),
                    'p2-57-219.jpg': ('VIII-18', 'VIII-15', "'Move photo from 18 to stop 15'"),
                    'p2-58-220.jpg': ('VIII-21', 'VIII-20', "'Move photo from 21 to 20'"),
                    'p2-59-222.jpg': ('VIII-22', 'VIII-21', "'Move 2nd photo of stop 22 \"dream come true\" to stop 21'"),
                    'p2-60-224.jpg': ('VIII-23', 'VIII-24', "'Move 2nd photo Puu o Kaimukī in stop 23 to stop 24'"),
                    'p2-63-227.jpg': ('VIII-31', 'VIII-30', "'Move 2nd photo in 31 to stop 30'"),
                    # Her first note said 'Move photo in stop 25 to stop 28'; her reply later the same day: 'Move 28 to 25. No photo at 28'.
                    'p2-62-225.jpg': ('VIII-28', 'VIII-25', "reply 'RE: walk VIII Kaimukī', 7 Dec 2026: 'Move 28 to 25. No photo at 28'")}
for _f, (_a, _b, _why) in PHOTO_MOVES_VIII.items():
    _ph = [ph for ph in _by[_a].get('photos', []) if _f in json.dumps(ph)]
    if not _ph:
        raise SystemExit(f'PHOTO_MOVES_VIII: {_f} not found at {_a}')
    _by[_a]['photos'] = [ph for ph in _by[_a]['photos'] if ph not in _ph]
    _by[_b]['photos'] = _by[_b].get('photos', []) + _ph
_k = [i for i, b in enumerate(_by['VIII-14']['blocks']) if b.get('text', '').startswith('May everyone, from the old men and women')]
if len(_k) != 1:
    raise SystemExit('VIII-14: translation paragraph not found')
_by['VIII-14']['blocks'].insert(_k[0] + 1, {'kind': 'p', 'text': 'Take a moment to read the history of City Mill through the brightly colored mural on Wai‘alae Avenue.'})
for _id in ('VIII-08', 'VIII-09', 'VIII-15'):
    _by[_id]['subtitlePlain'] = True  # her 7 Dec email: Winam Avenue in regular type; Mokihana Street and Kalaepōhaku on a line of their own, regular type

# Veneeta by email, 10 Dec 2026 ('Walk X Mānoa', 'Da Ono and Haili').
_W10 = "Veneeta by email, 10 Dec 2026"
def _one(sid, start):
    _k = [i for i, b in enumerate(_by[sid]['blocks']) if b.get('text', '').startswith(start)]
    if len(_k) != 1:
        raise SystemExit(f'DEC10: {start!r} found {len(_k)} times at {sid}')
    return _k[0]
# Haili's is gone: its stop becomes the Hon Kau Lei Bldg., in her words (Walk VIII stop 7, Walk XII stop 10). Da ‘Ono stays.
_HKL = 'Notice the beautifully renovated 1953 rounded pink building with the wrap-around glass windows at the ‘Ewa intersection of Kapahulu, Winam, and Palani avenues. Palani is the transliteration of Frank, a developer.'
for _sid in ('VIII-07', 'XII-10'):
    _by[_sid]['title'] = 'Hon Kau Lei Bldg.'
    _by[_sid]['blocks'][_one(_sid, 'Haili’s Hawaiian food')] = {'kind': 'p', 'text': _HKL}
# Walk X titles: each stop lists its places in the title, one per line.
_TITLES_X = {'X-36': 'Kūka‘ō‘ō Heiau', 'X-37': 'Kawapopo Heiau\nWoolsey Poi Factory\nKa‘aipū Dairy',
             'X-39': 'Queen Ka‘ahumanu\nPuka‘ōma‘o\nKa‘aipū'}
for _sid, _sub in _TITLES_X.items():
    _by[_sid]['subtitle'] = _sub
    _by[_sid]['subtitlePlain'] = True
    _tg = [i for i, b in enumerate(_by[_sid]['blocks']) if b.get('kind') == 'tagline' and i == 0]
    if len(_tg) != 1:
        raise SystemExit(f'DEC10: no tagline at top of {_sid}')
    _by[_sid]['blocks'].pop(0)
_by['X-44']['subtitlePlain'] = True
# Stop 38: 'Delete "E." from the title'.
if 'E. Mānoa Road' not in (_by['X-38'].get('subtitle') or ''):
    raise SystemExit('DEC10: X-38 subtitle changed')
_by['X-38']['subtitle'] = _by['X-38']['subtitle'].replace('E. Mānoa Road', 'Mānoa Road')
# Stop 35: delete "only" in the last line.
_b = _by['X-35']['blocks'][-1]
if 'surrounded only the 1911 house' not in _b['text']:
    raise SystemExit('DEC10: X-35 last line changed')
_b['text'] = _b['text'].replace('surrounded only the 1911 house', 'surrounded the 1911 house')
# Stop 36: the Starbucks corner photo goes to 36A.
_ph = [ph for ph in _by['X-36']['photos'] if ph['file'] == 'p3-22-295.jpg']
if len(_ph) != 1:
    raise SystemExit('DEC10: Starbucks photo not at X-36')
_by['X-36']['photos'].remove(_ph[0])
_by['X-36']['blocks'].insert(_one('X-36', '36A Mānoa Marketplace') + 1, {'kind': 'photo', 'text': _ph[0].get('caption', ''), 'file': _ph[0]['file'], 'w': _ph[0]['w'], 'h': _ph[0]['h']})
# "E." written out as "East" throughout Walk X, so the reader says "East".
_EAST = re.compile(r'\bE\. (?=M[aā]noa)')
for _st in [w for w in walks if w['id'] == 'X'][0]['stops']:
    for _key in ('title', 'subtitle'):
        if _st.get(_key):
            _st[_key] = _EAST.sub('East ', _st[_key])
    for _b in _st['blocks']:
        _b['text'] = _EAST.sub('East ', _b['text'])
    for _p in _st.get('photos', []):
        if _p.get('caption'):
            _p['caption'] = _EAST.sub('East ', _p['caption'])
# Nick, 11 Dec 2026: the book map's legend ("* Suggested reading on a bench") had run onto the end of Walk I's introduction.
_wI = [w for w in walks if w['id'] == 'I'][0]
_hit = [b for b in _wI['intro'] if b['text'].endswith(' * Suggested reading on a bench')]
if len(_hit) != 1:
    raise SystemExit('BENCH: legend not found in Walk I intro')
_hit[0]['text'] = _hit[0]['text'][:-len(' * Suggested reading on a bench')]
# Veneeta by email 'Walk V ‘Āinahau and Hamohamo', 10 Dec 2026.
_wV = [w for w in walks if w['id'] == 'V'][0]
def _fix(blocks, old, new, where):
    _h = [b for b in blocks if old in b.get('text', '')]
    if len(_h) != 1:
        raise SystemExit(f'WALK V: {old[:40]!r} found {len(_h)} times at {where}')
    _h[0]['text'] = _h[0]['text'].replace(old, new)
def _drop(sid, start):
    _by[sid]['blocks'].pop(_one(sid, start))
def _move_photo(f, a, b):
    _ph = [ph for ph in _by[a].get('photos', []) if ph['file'] == f]
    if len(_ph) != 1:
        raise SystemExit(f'WALK V: photo {f} not at {a}')
    _by[a]['photos'].remove(_ph[0])
    _by[b]['photos'] = _by[b].get('photos', []) + _ph
def _title_from_tagline(sid, sub):
    if _by[sid]['blocks'][0].get('kind') != 'tagline':
        raise SystemExit(f'WALK V: no tagline at top of {sid}')
    _by[sid]['blocks'].pop(0)
    _by[sid]['subtitle'] = sub
    _by[sid]['subtitlePlain'] = True
_fix(_wV['intro'], 'Hawaiians called this area ‘Au‘aukai, ‘Au‘aukai, meaning', 'Hawaiians called this area ‘Au‘aukai, meaning', 'V intro')
_drop('V-02', 'Look up into the trees to see if you can spot the carved peacock.')
_drop('V-07', 'John Cummins Mebane in his novel')
_move_photo('p2-11-165.jpg', 'V-10', 'V-13')
_title_from_tagline('V-11', 'Hamohamo')
_fix(_by['V-11']['blocks'], 'between Paoakalani Street and Wai Nani (‘beautiful water’) Way.', 'between Paoakalani Street and Wai Nani (‘beautiful water’) Way. The Queen referred to this, her principal home, as her “pretty seaside cottage.”', 'V-11')
_title_from_tagline('V-12', 'Kuekaunahi Stream')
_drop('V-12', 'Paoakalani and ‘Ōhua have unobstructed mountain views.')
_fix(_by['V-13']['blocks'], ' principal home, which she referred to as her “pretty seaside cottage.”', ' principal home.', 'V-13')
_b13 = _by['V-13']['blocks']
_b13[0]['text'] = _b13[0]['text'] + ' ' + _b13.pop(1)['text']  # "close up the two paragraphs"
_move_photo('p2-13-167.jpg', 'V-15', 'V-14')
_move_photo('p2-14-169.jpg', 'V-18', 'V-17')
_move_photo('p2-15-170.jpg', 'V-20', 'V-19')
_title_from_tagline('V-20', 'Uluniu\nLīloa (Ka Paepae Kapu a Līloa)')
_k = _one('V-20', 'Ka Paepae Kapu a Līloa is the sacred/')
_b20 = _by['V-20']['blocks']
_b20[_k] = {'kind': 'p', 'text': 'Ka Paepae Kapu a Līloa is the sacred/' + _b20.pop(_k + 1)['text']}  # one paragraph, as in the book

# Veneeta 12 Dec 2026: Walk I and Walk II photo moves (her numbers are stop numbers).
def _del_photo(f, sid):
    _ph = [ph for ph in _by[sid].get('photos', []) if ph['file'] == f]
    if len(_ph) != 1:
        raise SystemExit(f'DEC12: photo {f} not at {sid}')
    _by[sid]['photos'].remove(_ph[0])
_del_photo('p1-26-66.jpg', 'I-03')  # same picture twice; keep the one captioned ‘Āpuakēhau Stream
for _f, _a, _b in [('p1-27-68.jpg', 'I-06', 'I-04'), ('p1-28-69.jpg', 'I-08', 'I-06'),
                   ('p1-29-70.jpg', 'I-10', 'I-09'), ('p1-30-72.jpg', 'I-11', 'I-12'),
                   ('p1-34-75.jpg', 'I-20', 'I-17'), ('p1-35-76.jpg', 'I-22', 'I-09'),
                   ('p1-36-77.jpg', 'I-27', 'I-23'), ('p1-37-79.jpg', 'I-31', 'I-32'),
                   ('p1-38-80.jpg', 'I-34', 'I-38'),
                   ('p1-52-98.jpg', 'II-14', 'II-15'), ('p1-57-103.jpg', 'II-20', 'II-14')]:
    _move_photo(_f, _a, _b)
_del_photo('p1-32-73.jpg', 'I-14')
_del_photo('p1-43-87.jpg', 'II-01')  # duck ponds

# Veneeta 15 Dec 2026: emails 'Walk VIII Kaimukī' and 'RE: App update: a tour of the walk screen and walk XI' (stop numbers are app numbers).
def _sub(sid, sub, plain):
    _by[sid]['subtitle'] = sub
    _by[sid]['subtitlePlain'] = plain
def _tag_to_sub(sid, sub, plain):
    if _by[sid]['blocks'][0].get('kind') != 'tagline':
        raise SystemExit(f'DEC15: no tagline at top of {sid}')
    _by[sid]['blocks'].pop(0)
    _sub(sid, sub, plain)
def _cut(sid, start):
    _k = [i for i, b in enumerate(_by[sid]['blocks']) if b.get('text', '').startswith(start)]
    if len(_k) != 1:
        raise SystemExit(f'DEC15: {start[:40]!r} found {len(_k)} times at {sid}')
    _by[sid]['blocks'].pop(_k[0])
# Walk VIII
_by['VIII-21']['title'] = '12th Avenue'
_by['VIII-21']['blocks'][_one('VIII-21', 'Non-descript 12th Avenue')]['text'] = 'Once known as “Bakery Row,” 12th Avenue’s bakery shops are slowly being replaced with restaurants.'
_fix(_by['VIII-21']['blocks'], 'At 3613-3617 Wai‘alae', 'At 3617 • 3613 Wai‘alae', 'VIII-21')
_by['VIII-21']['blocks'].append({'kind': 'p', 'text': 'Diagonally across is a goodwill store, chockfull of Hawaiian fashions. Try on a mu’umu’u or Aloha shirt.'})
_b = _by['VIII-22']['blocks'][0]
_i = _b['text'].index('If you are able')
_b['text'] = 'As you turn makai on Koko Head Avenue, observe Queen Lydia Lili‘uokalani Elementary School, which, due to changing demographics, no longer functions as a school. On April 12, 1912, the Queen dedicated the school herself! Sadly, 5 years later, she passed away. ' + _b['text'][_i:]
_fix(_by['VIII-23']['blocks'], ' The vent for the lava cone that built up the area and Kaimukī Hill is clearly visible behind the fire station on the Koko Head side.', '', 'VIII-23')
_k = _one('VIII-24', '• Telegraph Hill')
_by['VIII-24']['blocks'].insert(_k + 1, {'kind': 'p', 'text': 'In 2021, Hawai‘i’s artist, Solomon Enos painted Navigation and Stargazing themed designs in honor of this Pu‘u’s history: starlight, star movements, individual star patterns…'})
_fix(_by['VIII-25']['blocks'], 'toward Kahala.', 'toward Kāhala.', 'VIII-25')
_del_photo('p2-63-228.jpg', 'VIII-31')
# Walk XI photos
_move_photo('p3-40-329.jpg', 'XI-04', 'XI-06')
_move_photo('p3-41-332.jpg', 'XI-06', 'XI-04')
_move_photo('p3-41-333.jpg', 'XI-06', 'XI-05')
_move_photo('p3-41-334.jpg', 'XI-06', 'XI-07')
_move_photo('p3-44-342.jpg', 'XI-09', 'XI-10')
_del_photo('p3-46-348.jpg', 'XI-12')
_move_photo('p3-48-352.jpg', 'XI-18', 'XI-15')
_move_photo('p3-49-355.jpg', 'XI-20', 'XI-18')
_del_photo('p3-51-358.jpg', 'XI-23')
_move_photo('p3-52-360.jpg', 'XI-25', 'XI-23')
_move_photo('p3-54-364.jpg', 'XI-29', 'XI-27')
_move_photo('p3-57-367.jpg', 'XI-39', 'XI-35')
_move_photo('p3-59-370.jpg', 'XI-45', 'XI-40')
# Walk XI titles
_sub('XI-04', 'Mō‘ili‘ili Fence', False)
_sub('XI-10', 'Theophilus Metcalf', True)
_tag_to_sub('XI-19', '‘Ili of Pilipili', False)
_sub('XI-25', 'Life Sciences Building', True)
_tag_to_sub('XI-26', 'East-West Center\n‘Ili of Puahia', True)
_sub('XI-33', 'Gate of Hope', True)
_tag_to_sub('XI-40', 'Former Engineering Buildings', True)
# Walk XI stop 22: the Energy House side trip (22A) comes out
for _st in ['Follow the purple line Energy House.', 'In 2010, the Energy House was lovingly restored', 'When you arrive, you will see why it is called the Energy House',
            'Follow the pathway to the Diamond Head side of the small building', 'Walk mauka through for the Biomedical Science Building. Continue, snaking',
            'Please don’t pick any of the vegetation.', 'To return to the main walk, take the road Diamond Head of the Energy House']:
    _cut('XI-22', _st)
# Veneeta 16 Dec 2026: emails 'ANSWERS TO YOUR QUESTIONS...', 'walk XI UH' and 'X Mānoa' (stop numbers are app numbers).
# Her answers: stop 4 photo = the aerial (right), 'photo 25' = the tern (right), delete the leftover Maile Way directions and "Stop 22A",
# bring back the Koko Head Avenue line at VIII-21, the VIII-24 sentence continues (she did not say how; left with her "…").
_fix(_by['VIII-21']['blocks'], 'being replaced with restaurants.', 'being replaced with restaurants. Stop in for a locally baked goodie, then return to Wai‘alae Avenue to continue one more block before turning makai at Koko Head Avenue to the crater.', 'VIII-21')
_cut('XI-22', 'Continue across Maile Way')
_cut('XI-22', 'John Plant Science Laboratory building')
for _b in _by['XI-22']['blocks']:
    if '(Stop 22A )' in _b.get('text', ''):
        _b['text'] = _b['text'].replace(' (Stop 22A )', '')
# Walk XI
_move_photo('p3-45-345.jpg', 'XI-11', 'XI-40')  # old campus photo (the "quad" in 1926) and its caption
_by['XI-16']['blocks'].append({'kind': 'p', 'text': 'The mall has undergone major renovations since 2025.'})
_by['XI-43']['blocks'].insert(_one('XI-43', 'The building on the ‘Ewa side of the path is Sinclair') + 1, {'kind': 'p', 'text': 'Kūlia I ka Nu‘u (Strive for the Highest) Student Success Center is a student-centered study and gathering place, offering academic support. Historically, this was Queen Kapi‘olani’s personal motto.'})
# Walk X
_by['X-16']['title'] = 'Halekula Way'
_del_photo('p3-16-284.jpg', 'X-25')  # the house photo
_sub('X-27', 'Mānoa Valley Inn\nSeaview Tract', False)
_fix(_by['X-27']['blocks'], ' – one of his orchid houses is still on the property.', '', 'X-27')
_fix(_by['X-27']['blocks'], 'After the curve Diamond Head, notice the native Cotton, ma‘o, tree on the mauka side. You will pass these interestingly named streets:', 'After the curve Diamond Head direction, you will pass these interestingly named streets:', 'X-27')
_sub('X-31', 'Harold St. John residence', True)
_tag_to_sub('X-33', 'Terrance Drive\nGhost golf course', True)
_del_photo('p3-23-296.jpg', 'X-36')
# X-39: the sepia valley picture is in the book twice, which pushed the captions one place off. One copy goes; each caption goes back with its picture.
_p39 = {p['file']: p for p in _by['X-39']['photos']}
_cap39 = {f: p.get('caption') for f, p in _p39.items()}
_by['X-39']['photos'] = [_p39['p3-24-299.jpg'], _p39['p3-24-300.jpg'], _p39['p3-25-302.jpg'], _p39['p3-25-301.jpg'], _p39['p3-25-304.jpg'], _p39['p3-26-306.jpg']]
for _ph, _c in zip(_by['X-39']['photos'], [_cap39['p3-24-299.jpg'], _cap39['p3-24-300.jpg'], _cap39['p3-25-301.jpg'], _cap39['p3-25-302.jpg'], _cap39['p3-25-303.jpg'], _cap39['p3-25-304.jpg']]):
    _ph['caption'] = _c
# Veneeta 22 Dec 2026: email 'Walk IV Kalākaua Ave'. Her stop numbers are the numbers before her switches
# (renumber.json: printed 2 and 3, 6 and 7 trade places), so Great Streets is app stop 3, Nāmāhana 2, Kālaimoku 6, Storyteller 7.
_wIV = [w for w in walks if w['id'] == 'IV'][0]
def _iv_photo(f):
    _h = [(st, ph) for st in _wIV['stops'] for ph in st.get('photos', []) if ph['file'] == f]
    if len(_h) != 1:
        raise SystemExit(f'DEC22: photo {f} found {len(_h)} times in Walk IV')
    return _h[0]
def _iv_move(f, sid, caption=None):
    st, ph = _iv_photo(f)
    st['photos'].remove(ph)
    if caption is not None:
        ph['caption'] = caption
    _by[sid]['photos'] = _by[sid].get('photos', []) + [ph]
def _iv_del(f):
    st, ph = _iv_photo(f)
    st['photos'].remove(ph)
def _iv_kind(sid, start, kind):
    _by[sid]['blocks'][_one(sid, start)]['kind'] = kind
# Photos
_iv_del('p1-75-130.jpg'); _wIV['cover'] = 'p1-75-130.jpg'  # streetcar on Waikīkī Road opens the walk
_iv_move('p1-82-139.jpg', 'IV-15')  # Waikīkī Theater courtyard: was the walk's opening picture and at Macy's
_iv_move('p1-75-129.jpg', 'IV-04')  # ‘Olohana
_iv_move('p1-76-131.jpg', 'IV-05')  # Brothers in Valor
_iv_move('p1-77-132.jpg', 'IV-06'); _iv_move('p1-77-133.jpg', 'IV-06')  # Kālaimoku Street, ‘Ōpala
_iv_move('p1-78-134.jpg', 'IV-09'); _iv_move('p1-78-135.jpg', 'IV-09')  # Gump Building
_iv_move('p1-79-136.jpg', 'IV-22')  # ‘Āpuakēhau Stream
_iv_del('p1-81-138.jpg')
_iv_move('p1-90-147.jpg', 'IV-23', 'Pualeilani’s luxurious grounds rivaled that of ‘Āinahau (Walk V). King Kalākaua and Queen Kapi‘olani lived at Pualeilani I. (Hawai‘i State Archives)')
# Text
_by['IV-03']['blocks'].append({'kind': 'p', 'text': 'On the makai side of Kalākaua Avenue is the Kālia Theater, home of an open air, authentic Lū‘au.'})
_fix(_by['IV-05']['blocks'], 'This very moving sculpture by Honolulu artist Bumpei Akaji, a 442nd Infantry veteran, honors World War II veterans.', 'On the makai side of Kalākaua Avenue sits a very moving sculpture by Honolulu artist Bumpei Akaji, a 442nd Infantry veteran, that honors World War II veterans.', 'IV-05')
_b = _by['IV-07']['blocks'][_one('IV-07', 'On the mauka corner of Kalākaua Avenue and Kālaimoku Street')]
_b['text'] = _b['text'].rstrip() + ' Notice her ‘ilima lei.'
_fix(_by['IV-09']['blocks'], ' roof diagonally across on the mauka', ' roof on the mauka', 'IV-09')
_by['IV-10']['subtitlePlain'] = True
_fix(_by['IV-13']['blocks'], 'Three smaller shopping areas', 'Two smaller shopping areas', 'IV-13')
_fix(_by['IV-13']['blocks'], '• Waikīkī Galleria Tower • Waikīkī Shopping Plaza', '• Waikīkī Shopping Plaza', 'IV-13')
_cut('IV-14', 'As you walk, admire the stylized crosswalk')
_cut('IV-14', 'Once you cross over diagonally at Seaside Avenue')
_k = _one('IV-14', 'Follow the purple line if you are interested in pre-war architecture.')
_by['IV-14']['blocks'][_k:_k + 2] = [
    {'kind': 'p', 'text': 'Follow the purple line if you are interested in architecture.'},
    {'kind': 'p', 'text': 'Cross Kūhiō Avenue.'},
    {'kind': 'p', 'text': '• On the ‘Ewa side is a beautiful pre-war building at 334 Seaside Avenue. '
                          '• Continue mauka to 413 Seaside Avenue, with the Moongate entryway. This 1938 Art Deco building, which is listed on the Historic Register, was built of concrete bricks and Philippine mahogany. '
                          '• Along the way, you will pass Lau‘ula ‘red leaf’ Street and '
                          '• Waikolu ‘3 waterways’ Way. Waikolu Way commemorate the 3 rivers that historically entered Waikīkī Beach but were lost to history when the Ala Wai Canal was built in the 1920s. '
                          '• Centennial park at Aloha Drive, lovingly reimagined by our local Rotary Club. It is an “oasis of tropical beauty” that includes many local plants, such as Ti plants and Queen Emma spider lily plants.'}]
if not _by['IV-14']['blocks'][_k + 3]['text'].startswith('Return to walk Diamond Head'):
    raise SystemExit('DEC22: IV-14 side trip end moved')
_tag_to_sub('IV-18', 'Kaluaokau', True)
_by['IV-20']['subtitlePlain'] = True
_fix(_by['IV-21']['blocks'], 'to revive the ancient Hawaiian sport', 'to revive the Hawaiian sport', 'IV-21')
_cut('IV-23', 'The hotel lobby and second floor complete the Hawaiian connection')
_fix(_by['IV-24']['blocks'], 'The royal home, Pualeilani, was located nearby.', 'Prince Kūhiō’s home, Pualeilani II was located nearby.', 'IV-24')
_iv_kind('IV-27', 'Paoakalani Avenue - Paoakalani', 'p')
_tag_to_sub('IV-28', 'Pualeilani', False)
_iv_kind('IV-28', 'Kūhiō Beach Park is named for Prince Kūhiō', 'p')
_by['IV-29']['subtitlePlain'] = True
_b29 = _by['IV-29']['blocks']
for _st in ('Pualeilani’s luxurious grounds rivaled', 'King Kalākaua and Queen Kapi‘olani, as well as Prince Kūhiō,', 'lived at Pualeilani. (Hawai‘i State Archives)'):
    _cut('IV-29', _st)
_iv_kind('IV-29', 'Makai side of Kalākaua Avenue, starting at the Saratoga Road', 'p')
for _st in ('MAUKA - mountain side', 'PAU - finished'):  # one word under another
    _b = _b29[_one('IV-29', _st)]
    _t = _b['text']
    _tail = ''
    if '*Mahalo' in _t:
        _t, _tail = _t.split(' *Mahalo', 1)
        _tail = '*Mahalo' + _tail
    _items = re.split(r'\s+(?=[A-Z‘ĀĒĪŌŪ][A-Z‘ĀĒĪŌŪ‘]+\s+[-–])', _t.strip())
    _b['text'] = '\n'.join(_items)
    if _tail:
        _b29.insert(_b29.index(_b) + 1, {'kind': 'p', 'text': _tail})
# Same email, checked again 22 Dec evening: the book prints the Waikīkī Theater picture once (page 60);
# p1-82-140 at Macy's is a second copy from the PDF, so "17 move photo to 15" leaves Macy's without it.
_iv_del('p1-82-140.jpg')
# The crosswalk caption belonged to the stop 14 photo she deleted, and it split the theater paragraph in two.
_cut('IV-15', 'This crosswalk design is based on the Mo‘olelo Kaha')
_b15 = _by['IV-15']['blocks']; _a = _one('IV-15', 'The Art Deco movie theater was designed')
if not _b15[_a + 1]['text'].startswith('Theater held the world premiere'):
    raise SystemExit('DEC22b: IV-15 paragraph order changed')
_b15[_a]['text'] = _b15[_a]['text'].rstrip() + ' ' + _b15[_a + 1]['text'].lstrip(); del _b15[_a + 1]
# Caption lines that repeat the caption already under their photo.
_cut('IV-13', 'The opening lines of a dance chant')
_cut('IV-28', 'Prince Kūhiō in Waikīkī (Hawai‘i State Archives)')
# Veneeta 25 and 27 Dec 2026, collected in docs/MOM_PENDING.md while Nick was away; applied 29 Dec at Nick's word.
# Emails: 'RE: A few photos to check, and two small updates' (25 and 27 Dec), 'walk III' (25 Dec),
# 'Walk VI Titles and photos and wording for stops 10 and 11' (27 Dec). Her stop numbers are app numbers.
def _cap(f, sid):
    _h = [ph for ph in _by[sid].get('photos', []) if ph['file'] == f]
    if len(_h) != 1:
        raise SystemExit(f'DEC25: photo {f} not at {sid}')
    return _h[0]
def _cap_from_block(f, sid, start):
    _by_ph = [(s2, ph) for s2 in _by for ph in _by[s2].get('photos', []) if ph['file'] == f]
    if len(_by_ph) != 1:
        raise SystemExit(f'DEC25: photo {f} found {len(_by_ph)} times')
    _k = _one(sid, start)
    if _by[sid]['blocks'][_k].get('kind') != 'caption':
        raise SystemExit(f'DEC25: {start!r} at {sid} is not a caption')
    _by_ph[0][1]['caption'] = _by[sid]['blocks'].pop(_k)['text']
# Walk VIII: "The photos are fine: the captions need to be switched. Nothing to stop 1."
_c214, _c215 = _cap('p2-52-214.jpg', 'VIII-02'), _cap('p2-52-215.jpg', 'VIII-03')
_c214['caption'], _c215['caption'] = _c215['caption'], _c214['caption']
# Walk XII
_move_photo('p3-64-379.jpg', 'XII-03', 'XII-02')  # E Pluribus Unum
_del_photo('p3-64-377.jpg', 'XII-01')  # the same sculpture, cut off at the top (the whole one is now at stop 2)
_del_photo('p3-64-378.jpg', 'XII-03')  # 1939 quarry photo: it already opens the walk
_move_photo('p3-63-376.jpg', 'XII-01', 'XII-18')  # Hale at the Center for Hawaiian Studies (her YES, 27 Dec)
_move_photo('p3-73-398.jpg', 'XII-22', 'XII-23')  # garden, lower level of the Athletic Center
# Walk VII
_move_photo('p2-40-202.jpg', 'VII-11', 'VII-10')  # Castle Estate pilings: "2 photos at stop 10"
# Walk X: delete the 1924 valley photo from stop 1 (it still opens the walk); Wa‘ahila Ridge, now whole, to stop 28
_del_photo('p3-7-267.jpg', 'X-01')
_move_photo('p3-1-257.jpg', 'X-01', 'X-28')
# Walk XI
_fix(_by['XI-39']['blocks'], 'The bottom portion of the counter is from the Ficus that once grew where the Rec Center stands today! (Read the artwork in the store).',
     'The outside counter is from the Ficus that once grew where the Rec Center stands today! (Read the artwork next to it).', 'XI-39')
_fix(_by['XI-10']['blocks'], 'the pink brick sandstone building, which might be undergoing renovations.', 'the pink brick sandstone building.', 'XI-10')
# Walk III
_tag_to_sub('III-02', 'Helumoa', True)
_move_photo('p1-61-111.jpg', 'III-02', 'III-03')
_cap_from_block('p1-61-111.jpg', 'III-03', 'This Hau tree provides the only shade on the beach.')
_move_photo('p1-60-109.jpg', 'III-02', 'III-01')  # Gabby Pahinui ("Move 1st photo – of Gabby Pahinui to stop 1")
_cap_from_block('p1-63-113.jpg', 'III-05', 'The Royal Hawaiian Hotel on the ocean.')
_move_photo('p1-64-114.jpg', 'III-04', 'III-05')
_move_photo('p1-65-115.jpg', 'III-04', 'III-06')  # drawing, now shown whole (the bottom was cut off)
_move_photo('p1-66-116.jpg', 'III-04', 'III-07'); _move_photo('p1-66-117.jpg', 'III-04', 'III-07')
_b5 = _by['III-05']['blocks']
if _b5[0].get('kind') != 'tagline' or not _b5[0]['text'].startswith('‘Āpuakēhau Stream, a wide freshwater'):
    raise SystemExit('DEC25: III-05 first line changed')
_b5[1]['text'] = _b5.pop(0)['text'] + ' ' + _b5[0]['text']
if _by['III-11']['blocks'][0].get('text') != 'The Stones of Life':
    raise SystemExit('DEC25: III-11 heading changed')
_by['III-11']['blocks'].pop(0)
_sub('III-11', 'Nā Pōhaku Ola Kapaemāhū ā Kapuni\nThe Stones of Life', True)
if [b['text'] for b in _by['III-14']['blocks'][:2]] != ['Uluniu', 'King’s Coconut Grove']:
    raise SystemExit('DEC25: III-14 taglines changed')
del _by['III-14']['blocks'][:2]
_sub('III-14', 'Uluniu\nKing’s Coconut Grove', True)
_by['III-14']['blocks'][_one('III-14', 'King Kalākaua’s land and home were left to Prince Kūhiō.')] = {'kind': 'p', 'text':
    'King Kalākaua and Queen Kapi‘olani’s home, known as Pualeilani ‘heavenly flower lei,’ was left to Prince Kūhiō. Prince Kūhiō, the last royal to live here until his death in 1922, also called his home Pualeilani. In turn, the land was left to Kapi‘olani Medical Center for Women and Children, named in memory and in honor of Queen Kapi‘olani.'}
# Walk VI (the zoo signpost opens the walk: see the cover list above)
_tag_to_sub('VI-01', 'Kāhi Hāli‘a Aloha', True)
_move_photo('p2-19-177.jpg', 'VI-02', 'VI-01')
_move_photo('p2-20-180.jpg', 'VI-04', 'VI-03')
_move_photo('p2-21-181.jpg', 'VI-04', 'VI-05')
_del_photo('p2-21-182.jpg', 'VI-04')  # "Photo 4 is a duplicate of 3"
_move_photo('p2-22-183.jpg', 'VI-06', 'VI-07')
_move_photo('p2-23-184.jpg', 'VI-08', 'VI-10')
_by['VI-09']['subtitlePlain'] = True
_k = _one('VI-10', 'Stroll away from the beach, diagonally across the park toward the Waikīkī Shell')
_by['VI-10']['blocks'][_k:_k + 1] = [
    {'kind': 'direction', 'text': 'Stroll away from the beach, diagonally across the park toward the back of Waikīkī shell, taking pleasure watching the picnickers, athletes, and strollers as they enjoy the park with you!'},
    {'kind': 'p', 'text': 'Although the entrance to the amphitheater is on Monsarrat Avenue, which we will visit, a little bit of history awaits you on the way there.'}]
_by['VI-11']['blocks'].insert(0, {'kind': 'p', 'text': 'In the area behind the theater, is a long forgotten remnant of the streams that once flowed through Waikīkī. In the late 1990s, loving hands turned this vestige into Kāneloa natural habitat and cultural gardens. This nearly two-acre site served as a living view of the past with native Hawaiian coastal and wetland plants, including Hawaiian sedge, ‘ākulikuli, and ‘ae‘ae. Perhaps someone else will take up the gauntlet and revive this well-deserved site.'})
_by['VI-11']['blocks'][_one('VI-11', 'Walk around the back of the Waikīkī Shell')] = {'kind': 'direction', 'text': 'Now walk ‘Ewa on Paki Avenue to the garden on the corner at Monsarrat Avenue.'}
_cut('VI-11', 'In fact, this IS the largest and best zoo')  # the signpost photo's caption; the photo now opens the walk
# Veneeta 29 Dec 2026: emails 'Walk XI UH campus stops 5-25 plus 39 & 40' and 'Walk X'. Applied 30 Dec at Nick's word.
from PIL import Image as _PILImage
def _setcap(f, sid, text):
    _cap(f, sid)['caption'] = text
def _rep(sid, start, new):
    _by[sid]['blocks'][_one(sid, start)]['text'] = new
# Walk XI
_move_photo('p3-45-345.jpg', 'XI-40', 'XI-39')  # "Stop 40 photo #2 should be moved to stop 39"
_cut('XI-01', 'Mall at the University of Hawai‘i')
_mw, _mh = _PILImage.open(f'{IMG_DIR}/p3-39-mall.jpg').size
_by['XI-16'].setdefault('photos', []).insert(0, {'file': 'p3-39-mall.jpg', 'w': _mw, 'h': _mh, 'caption': 'Mall at the University of Hawai‘i'})
_del_photo('p3-41-331.jpg', 'XI-04')  # the gate photo
_by['XI-04']['subtitlePlain'] = False  # "Mō‘ili‘ili Fence same font under Algaroba Street"
_fix(_by['XI-05']['blocks'], 'the 2 main east-west thoroughfares', 'the 2 main thoroughfares', 'XI-05')
_k = _one('XI-05', 'The downtown Honolulu portion of the H1 freeway')
_by['XI-05']['blocks'][_k]['text'] = 'After chuckling at the sign, continue across the second McCully bridge. The first McCully bridge was over the canal. ' + _by['XI-05']['blocks'][_k]['text']
_by['XI-06']['subtitlePlain'] = True
_fix(_by['XI-06']['blocks'], 'Notice the older homes that still exist', 'Notice the older plantation-style homes that still exist', 'XI-06')
_fix(_by['XI-06']['blocks'], ' However, on earlier maps, this street is labeled Kapa‘akea, who was father to King Kalākaua and Queen Lili‘uokalani. There is a small street by that name in Mō‘ili‘ili. Kapa‘akea can refer to a coral or limestone surface.', '', 'XI-06')
_k = _one('XI-06', 'At the intersection with Wilder Avenue, cross Dole Street')
_fix(_by['XI-06']['blocks'], 'Continue up Dole Street, cross Ho‘onanea – ‘relax’ – Street, and go past the University of Hawai‘i Children’s Center.',
     'Continue up Dole Street, passing Farrington, Griffiths, and Ho‘onanea streets.', 'XI-06')
_by['XI-06']['blocks'][_k + 1:_k + 1] = [
    {'kind': 'p', 'text': 'Wallace Farrington was governor of the Territory of Hawai‘i and publisher of the Honolulu Star-Bulletin (predecessor of the Honolulu Star-Advertiser) in the 1920s and 30s.'},
    {'kind': 'p', 'text': 'Griffiths Street was named after a principal of Punahou School in the early 20th century.'},
    {'kind': 'p', 'text': 'Ho‘onanea, one of my favorite named streets, means ‘to relax,’ perhaps due to the relaxing views of the landscape and ocean – before houses were built.'}]
_cut('XI-06', 'If Dole Street and/or Wilder Avenue are under construction')
_k = [i for i, b in enumerate(_by['XI-06']['blocks']) if b.get('text') == '1967']
if len(_k) != 1:
    raise SystemExit('DEC29: XI-06 1967 line')
_by['XI-06']['blocks'].pop(_k[0])
_setcap('p3-41-334.jpg', 'XI-07', 'The Founders’ Gates welcome you to the University of Hawai‘i at Mānoa.')
_cut('XI-07', '1923 photo with the mountains of Mānoa in the background.')
_move_photo('p3-43-340.jpg', 'XI-08', 'XI-07')
_fix(_by['XI-08']['blocks'], ' Castle Memorial is part of the secured pre-school and is not visitable.', '', 'XI-08')
_k = _one('XI-08', 'The Tamarind tree on the corner at RISE')
_by['XI-09']['blocks'].append(_by['XI-08']['blocks'].pop(_k))
_rep('XI-09', 'As you walk Diamond Head from University Avenue, you are entering', 'At Metcalf Street, turn Diamond Head from University Avenue. You are entering the ‘ili of Pilipili, perhaps named after a kind of grass that grew here.')
_move_photo('p3-46-346.jpg', 'XI-11', 'XI-12')
_fix(_by['XI-17']['blocks'], ' The Kukui trees surrounding the seal are symbolic of enlightenment, such as the learning through higher studies.', '', 'XI-17')
_setcap('p3-52-359.jpg', 'XI-23', _cap('p3-52-361.jpg', 'XI-25')['caption'])
_del_photo('p3-52-361.jpg', 'XI-25')  # the same plaque again
# Walk X
_bx = _by['X-07']
if _bx['blocks'][0].get('kind') != 'tagline' or not _bx['blocks'][0]['text'].startswith('‘Ili of Kapa‘akea'):
    raise SystemExit('DEC29: X-07 tagline changed')
_bx['blocks'].pop(0)
_bx['title'] = 'Dole Street'
_sub('X-07', 'Metcalf Street\n‘Ili of Kapa‘akea\n‘Ili of Punahou', True)
_sub('X-15', 'Bachelot Memorial Hall', False)
_fix(_by['X-15']['blocks'], 'The church and adjacent buildings are on the National Register of Historic Places.',
     'The church and adjacent buildings are on the National Register of Historic Places. Bachelot Memorial Hall, originally a dormitory for nuns, was renovated in 2024 and is now used as meeting hall.', 'X-15')
_fix(_by['X-18']['blocks'], 'If you are interested in waterways,', 'If you are interested in these waterways,', 'X-18')
_fix(_by['X-27']['blocks'], 'College Hills, the first suburban development in the valley,', 'College Hills, one of the early suburban developments in the valley,', 'X-27')
_k = [i for i, b in enumerate(_by['X-27']['blocks']) if b.get('kind') == 'heading' and b.get('text') == 'Seaview Tract']
if len(_k) != 1:
    raise SystemExit('DEC29: X-27 Seaview heading')
_by['X-27']['blocks'].pop(_k[0])
_by['X-29']['title'] = 'Ka‘ala Way'
_sub('X-29', 'Ka‘ala Street', False)
_fix(_by['X-29']['blocks'], 'The first street, Ka‘ala Way/Street is named', 'The first streets, Ka‘ala Way and Ka‘ala Street, are named', 'X-29')
_fix(_by['X-29']['blocks'], 'just after Ka‘ala Way/ Street,', 'just after Ka‘ala Way and Ka‘ala Street,', 'X-29')
_move_photo('p3-18-288.jpg', 'X-31', 'X-29')
_fix(_by['X-32']['blocks'], ' The Foo Dogs (actually lions) guard the temple and its people.', '', 'X-32')
_move_photo('p3-19-290.jpg', 'X-34', 'X-35')
_rep('X-35', 'After Cooper Road, follow the lava wall to the Mānoa Heritage Center.', 'After Cooper Road, follow the interesting lichen-encrusted lava wall to the Mānoa Heritage Center.')
# "Did you know?" boxes: College Hills in her new words; the Lyon Arboretum one goes
for _f in facts:
    if _f['stopId'] == 'X-27' and _f['text'].startswith('College Hills, the first suburban development'):
        _f['text'] = 'College Hills, one of the early suburban developments in the valley, is named after O‘ahu College (now Punahou School), not the University of Hawai‘i.'
_nf = len(facts)
facts[:] = [_f for _f in facts if not _f['text'].startswith('The area was transferred to the University of Hawai‘i in 1953')]
if len(facts) != _nf - 1:
    raise SystemExit('DEC29: Lyon fact not found')
json.dump(facts, open(f'{OUT}/facts.json', 'w'), ensure_ascii=False, indent=1)
_routes = json.load(open(f'{OUT}/routes.json')) if os.path.exists(f'{OUT}/routes.json') else {}
for w in walks:
    for i, st in enumerate(w['stops']):
        st.pop('line', None)
        got = _spot_on_line(w['stops'], _routes.get(w['id'], {}), i)
        if got and w['id'] == 'VIII' and st['n'] in (7, 8, 15, 16, 22, 28):  # Veneeta, 15 Dec 2026: these sit on her line
            st['lat'], st['lng'] = got[1]
            got = None
        if got:
            st['line'] = {'lat': got[1][0], 'lng': got[1][1]}
json.dump(walks, open(f'{OUT}/walks.json', 'w'), ensure_ascii=False, indent=1)
with open(f'{ROOT}/review/stops_review.csv', 'w', newline='') as fh:
    wr = csv.DictWriter(fh, fieldnames=list(review[0].keys()))
    wr.writeheader()
    wr.writerows(review)

conf = {}
for r in review:
    conf[r['confidence']] = conf.get(r['confidence'], 0) + 1
print('walks', len(walks), 'stops', sum(len(w['stops']) for w in walks), 'images', len(images_used), 'facts', len(facts), 'glossary', len(gloss))
print('pin confidence', conf)
