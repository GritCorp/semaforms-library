"""Populate local HTML and worklets for a source checkout. The shipped ZIP is ready to run."""
from pathlib import Path
import zipfile
base=Path(__file__).resolve().parent
archive=base/'Presque-Studio-Mac-03.zip'
assets=['Presque.html','runtime/chaotic-worklet.js','runtime/spectral-worklet.js']
if archive.is_file():
    with zipfile.ZipFile(archive) as z:
        for name in assets:(base/name).write_bytes(z.read('Presque Studio/Presque Data/'+name))
else:
    canvas=base.parents[1]/'canvas'
    html=(canvas/'index.html').read_text()
    assert '<html lang="en">' in html
    (base/'Presque.html').write_text(html.replace('<html lang="en">','<html data-presque lang="en">',1))
    for name in assets[1:]:(base/name).write_bytes((canvas/Path(name).name).read_bytes())
