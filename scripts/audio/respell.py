"""Respell a Hawaiian word for the English TTS voice, by the rules in the book's pronunciation guide.
One sound per vowel (a ah, e eh, i ee, o oh, u oo); a kahakō vowel is long and stressed (capitals, held);
in a diphthong (ai au ae ao ei eu oi ou iu) the first vowel is accented; an ‘okina is a short break;
w is v after e or i, else w. OVERRIDES holds the readings Veneeta gave in words (‘Ewa, Pu‘u).
The app still shows her spelling; only the voice sees this text."""
import re

OVERRIDES = {'‘ewa': 'eh vah', 'pu‘u': 'pou ou',
             # Veneeta's own spellings, 18 Dec 2026 (clip words-1, red then yellow corrections): one stress per word, ai said "aee"
             'aikanaka': 'aee kah NAH kah', 'ala wai': 'ah lah wae', 'haukulu': 'haoo KOO loo', 'akāka': 'ah KAH kah', 'hamohamo': 'hah moh HAH moh',
             'kaimukī': 'kaee moo KEE', 'kainalu': 'kaee NAH loo', 'kaio‘o': 'kaee OH oh',
             'kalaepōhaku': 'kah laeh poh HA koo', 'kalehuawehe': 'kah leh hoo ah VEH heh'}
SHORT = {'a': 'ah', 'e': 'eh', 'i': 'ee', 'o': 'oh', 'u': 'oo'}
LONG = {'ā': 'AAH', 'ē': 'EHH', 'ī': 'EEE', 'ō': 'OHH', 'ū': 'OOO'}
DIPH = {'ai', 'au', 'ae', 'ao', 'ei', 'eu', 'oi', 'ou', 'iu'}
OKINA = '‘ʻ’\''
VOWELS = 'aeiouāēīōū'


def _syllables(w):
    out, i = [], 0
    while i < len(w):
        c = w[i]
        if c in OKINA:
            out.append(('break', ''))
            i += 1
            continue
        cons = ''
        if c not in VOWELS:
            cons = c
            i += 1
            if i >= len(w):
                out.append(('syl', cons))
                break
            c = w[i]
        if c not in VOWELS:
            out.append(('syl', cons))
            continue
        v = c
        i += 1
        if v in SHORT and i < len(w) and (v + w[i]) in DIPH:
            v, i = v + w[i], i + 1
        out.append(('syl', cons, v))
    return out


def respell(word):
    w = word.lower().strip()
    if w in OVERRIDES:
        return OVERRIDES[w]
    if ' ' in w:
        return ' '.join(respell(x) for x in w.split())
    if w in OVERRIDES:
        return OVERRIDES[w]
    parts, cur = [], []
    prev = ''
    for s in _syllables(w):
        if s[0] == 'break':
            if cur:
                parts.append('-'.join(cur))
            cur, prev = [], ''
            continue
        if len(s) == 2:
            cur.append(s[1])
            continue
        _, cons, v = s
        c = cons
        if c == 'w' and prev in ('e', 'i'):
            c = 'v'
        if len(v) == 2:
            sound = SHORT[v[0]].upper() + '-' + SHORT[v[1]]
        elif v in LONG:
            sound = LONG[v]
        else:
            sound = SHORT[v]
        cur.append(c + sound)
        prev = v[-1]
    if cur:
        parts.append('-'.join(cur))
    return ' '.join(parts)


if __name__ == '__main__':
    import sys
    for a in sys.argv[1:]:
        print(a, '->', respell(a))
