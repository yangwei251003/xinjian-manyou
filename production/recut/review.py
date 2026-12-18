from pathlib import Path
import json

root = Path(__file__).resolve().parent
episodes = json.loads((root/'episodes.json').read_text(encoding='utf-8'))
output = root.parents[1]/'content/shot-review'
output.mkdir(exist_ok=True)
names = []
for i, chapter in enumerate(episodes):
    names.append(chapter['displayTitle'])
    shots = [{k: shot[k] for k in ('start','end','heading','text','kind','transition','action')}
             for shot in chapter['shots']]
    (output/f'{i}.json').write_text(json.dumps(shots, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
(output/'list.json').write_text(json.dumps(names,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
