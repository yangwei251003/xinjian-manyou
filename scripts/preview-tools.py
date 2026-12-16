# Only the browser previews, cleared fonts and script fields go to Pages.
from pathlib import Path
import json
import shutil

root = Path(__file__).resolve().parents[1] / 'production'
out = root.parent / '_site' / 'production'
for pattern in ('director-cuts/capture.html', 'director-cuts/drawing.mjs',
                'director-cuts/film-plan.mjs', 'director-cuts/shots/*.mjs',
                'director-cuts/assets/*.woff2', 'director-cuts/assets/*-OFL.txt',
                'director-cuts/assets/fonts.json', 'narrative/films.html',
                'narrative/film-index.json', 'recut/watch.html'):
    sources = list(root.glob(pattern))
    assert sources, pattern
    for file in sources:
        target = out / file.relative_to(root)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(file, target)
episodes = json.loads((root/'recut/episodes.json').read_text('utf-8'))
scripts = []
for episode in episodes:
    entry = {k: episode[k] for k in ['id','title','displayTitle','sources']}
    entry['scriptOnly'] = True
    entry['shots'] = [{k: s[k] for k in ['start','end','heading','text','en']} for s in episode['shots']]
    scripts.append(entry)
(out/'recut/episodes.json').write_text(json.dumps(scripts, ensure_ascii=False), encoding='utf-8')
