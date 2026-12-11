"""legal/PRIVACY.md and legal/TERMS.md -> src/data/legalText.json for the in-app reader. Run after editing either file."""
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
out = {}
for key, name in (('privacy', 'PRIVACY.md'), ('terms', 'TERMS.md')):
    lines = (root / 'legal' / name).read_text().strip().split('\n\n')
    title = re.sub(r'^# |\s*\(draft.*\)$', '', lines[0])
    paras = []
    for p in lines[1:]:
        m = re.match(r'\*\*(.+?)\*\*\s*(.*)', p, re.S)
        paras.append({'head': m.group(1).rstrip('.'), 'text': m.group(2)} if m else {'text': p})
    out[key] = {'title': title, 'paras': paras}
(root / 'src' / 'data' / 'legalText.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
print('wrote src/data/legalText.json')
