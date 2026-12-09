"""Record each Hawaiian word in the book's glossary with Gemini TTS, in the narration voice, for "Hear it".
Usage: python3 -I scripts/audio/make_words.py AUDIO_DIR [VOICE]   (the same folder as the narration, WW_AUDIO_DIR)
Writes OUT_DIR/words/<n>.mp3 (n = index in src/data/glossary.json) and OUT_DIR/words/manifest.json.
Re-runs skip words already recorded from the same text. Key: ~/.config/waikiki/gemini.key (never committed)."""
import hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
src = open(f'{HERE}/make_narration.py').read().split("\nif __name__")[0]
mn = {'__file__': f'{HERE}/make_narration.py'}
exec(compile(src, 'make_narration', 'exec'), mn)

# The word alone: a spoken direction before it ("Say this Hawaiian word...") gets read aloud too.
def text(word):
    return word + '.'

if __name__ == '__main__':
    out = os.path.join(sys.argv[1], 'words')
    voice = sys.argv[2] if len(sys.argv) > 2 else 'Sulafat'
    os.makedirs(out, exist_ok=True)
    words = json.load(open(f'{ROOT}/src/data/glossary.json'))
    mpath = f'{out}/manifest.json'
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    only = set(os.environ.get('ONLY', '').split(',')) - {''}
    for i, g in enumerate(words):
        if only and g['word'] not in only:
            continue
        h = hashlib.sha1((voice + text(g['word'])).encode()).hexdigest()[:12]
        f = f'{out}/{i:03d}.mp3'
        if man.get(g['word'], {}).get('hash') == h and os.path.exists(f):
            continue
        mn['speak'](text(g['word']), voice, f)
        man[g['word']] = {'file': f'{i:03d}.mp3', 'hash': h, 'seconds': round(mn['duration'](f), 2)}
        json.dump(man, open(mpath, 'w'), ensure_ascii=False, indent=1)
        print(i, g['word'], man[g['word']]['seconds'], flush=True)
