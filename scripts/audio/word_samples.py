"""Sample clips of Hawaiian words, respelled, for Veneeta to check. Run on a machine that can reach Gemini.
Usage: python word_samples.py WORDS_JSON OUT_DIR   (WORDS_JSON: list of {word, say} or {text, name}).
Writes OUT_DIR/<name>.wav (24 kHz mono). Key: ~/.config/waikiki/gemini.key (never committed)."""
import base64, json, os, sys, urllib.request, wave
KEY = open(os.path.expanduser('~/.config/waikiki/gemini.key')).read().strip()
MODEL = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
VOICE = os.environ.get('TTS_VOICE', 'Sulafat')

def speak(text, out):
    body = {"contents": [{"role": "user", "parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                 data=json.dumps(body).encode(), headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=180))
    part = d['candidates'][0]['content']['parts'][0]['inlineData']
    pcm = base64.b64decode(part['data'])
    rate = 24000
    for t in part.get('mimeType', '').split(';'):
        if t.strip().startswith('rate='): rate = int(t.split('=')[1])
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)

if __name__ == '__main__':
    jobs = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for j in jobs:
        f = os.path.join(out, j['name'] + '.wav')
        if os.path.exists(f): continue
        speak(j['text'], f); print('ok', f, flush=True)
