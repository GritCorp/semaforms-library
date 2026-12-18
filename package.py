"""Build individual study, family and full JUCE source archives with Python 3."""
from pathlib import Path
import json
import re
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
out = root / 'release'
out.mkdir(exist_ok=True)
source = (root / 'juce/SemaformsElements.h').read_text()
groups = json.loads((root / 'families.json').read_text())
ids = [key for group in groups.values() for key in group]
entry = re.compile(r'^    \{"([^"]+)",.*?\n', re.M)
drawing = re.compile(r'^    if\(id=="([^"]+)"\)\{.*?^    \}\n', re.M | re.S)
for pattern in (entry, drawing):
    assert sorted(pattern.findall(source)) == sorted(ids)
assert len(set(ids)) == len(ids) == 144

def build(name, selected):
    def keep(match):
        return match.group() if match[1] in selected else ''
    code = drawing.sub(keep, entry.sub(keep, source))
    assert set(drawing.findall(code)) == set(entry.findall(code)) == set(selected)
    if 'CTL-01' not in selected:
        code = code.replace('pad { "CTL-01" }', 'pad { "'+selected[0]+'" }')
    with ZipFile(out / (name+'.zip'), 'w', ZIP_DEFLATED) as z:
        z.writestr('SemaformsElements.h', code)
        z.write(root / 'LICENSE', 'LICENSE')
        z.writestr('README.txt', 'SEMAFORMS / '+name+' by Gritcorp\n\nUse this header alone in a C++17 JUCE project with juce_gui_basics.\nUse the full header for multiple families. Preview data only. Host integration unverified.\n\nStudy IDs\n'+'\n'.join(selected)+'\n')

for group, members in groups.items():
    build('family-'+group, members)
    for key in members:
        build('study-'+key, [key])
build('Semaforms-JUCE', ids)
with ZipFile(out / 'Semaforms-GlyphButton.zip','w',ZIP_DEFLATED) as z:
    z.write(root/'juce/SemaformsGlyphButton.h','SemaformsGlyphButton.h')
    z.write(root/'LICENSE','LICENSE')
for svg in (root/'svg').glob('*.svg'):
    with ZipFile(out / ('svg-'+svg.stem+'.zip'),'w',ZIP_DEFLATED) as z:
        z.write(svg,svg.name)
        for file in ['svg/LICENSE.txt','ATTRIBUTION.md','LICENSE']:
            z.write(root/file,file)
