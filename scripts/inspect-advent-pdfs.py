from pathlib import Path
import json, subprocess, re
import pdfplumber
from pypdf import PdfReader
from PIL import Image, ImageDraw

qa = Path('output/qa/advent-2027')
qa.mkdir(parents=True, exist_ok=True)
results = []
for kind in ['practice-workbook', 'workplace-guide']:
    pdf = Path('output/pdf') / f'smarter-work-2027-{kind}.pdf'
    reader = PdfReader(pdf)
    texts = [p.extract_text() or '' for p in reader.pages]
    assert all(len(t.strip()) > 100 for t in texts), 'Unexpected empty page'
    joined = re.sub(r'\s+', ' ', ' '.join(texts))
    assert 'Smarter Work' in joined and '2027' in joined
    for day in range(1, 25):
        assert f'DAY {day:02d} / 2027' in joined, f'Missing day {day}'
    render = Path('tmp/pdfs/advent-2027') / kind
    render.mkdir(parents=True, exist_ok=True)
    for old in render.glob('page-*.png'):
        old.unlink()
    subprocess.run(['pdftoppm', '-scale-to', '900', '-png', str(pdf), str(render / 'page')], check=True, capture_output=True)
    bad = []
    with pdfplumber.open(pdf) as parsed:
        for index, page in enumerate(parsed.pages, 1):
            for char in page.chars:
                bounds = [float(char[x]) * 25.4 / 72 for x in ['x0', 'top', 'x1', 'bottom']]
                if bounds[0] < 19 or bounds[2] > 191 or bounds[1] < 9 or bounds[3] > 290:
                    bad.append([index, char['text'], bounds])
    assert not bad, f'Out of bounds text: {bad[:3]}'
    images = sorted(render.glob('page-*.png'))
    assert len(images) == len(reader.pages)
    for start in range(0, len(images), 12):
        contact = Image.new('RGB', (960, 1360), '#dce2e8')
        draw = ImageDraw.Draw(contact)
        for pos, path in enumerate(images[start:start + 12]):
            im = Image.open(path).convert('RGB')
            im.thumbnail((300, 305))
            x, y = (pos % 3) * 320 + 10, (pos // 3) * 340 + 22
            contact.paste(im, (x, y))
            draw.text((x, y - 15), f'{kind} page {start + pos + 1}', fill='black')
        contact.save(qa / f'{kind}-contact-{start // 12 + 1}.png')
    results.append({'file': str(pdf), 'pages': len(reader.pages), 'rendered': len(images), 'out_of_bounds_words': len(bad), 'characters': sum(map(len, texts))})
(qa / 'inspection.json').write_text(json.dumps(results, indent=2))
print(json.dumps(results, indent=2))
