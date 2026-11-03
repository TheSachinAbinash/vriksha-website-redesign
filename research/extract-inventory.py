"""Extract public catalogue data from saved HTML; no network or backend access."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, parse_qs, unquote
import json, re, csv

ROOT = Path(__file__).resolve().parent
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.images, self.text, self.styles, self.scripts = [], [], [], [], []
        self.skip = False
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag in ('script','style'): self.skip = True
        if tag == 'a' and d.get('href'): self.links.append(d['href'])
        if tag == 'img': self.images.append(d)
        if tag == 'source' and d.get('srcset'): self.images.append({'src':d['srcset']})
        if tag == 'script' and d.get('src'): self.scripts.append(d['src'])
        if tag == 'link' and d.get('rel') == 'stylesheet': self.styles.append(d['href'])
    def handle_endtag(self, tag):
        if tag in ('script','style'): self.skip = False
    def handle_data(self, data):
        if not self.skip and data.strip(): self.text.append(data.strip())

pages, products, assets = [], {}, set()
for file in sorted((ROOT/'live-snapshot').glob('*.html')):
    html = file.read_text()
    page = Page(); page.feed(html)
    slug = file.stem.replace('--','/')
    route = '/' if slug == 'home' else ('/search?q=ganesha' if slug == 'search-ganesha' else ('/' + slug if slug in ('products','contact') else '/products/'+slug))
    items = []
    for match in re.finditer(r'self\.__next_f\.push\((.*?)\)</script>', html):
        payload = json.loads(match[1])
        if len(payload)<2 or not isinstance(payload[1],str): continue
        for found in re.finditer(r'"products":(\[)',payload[1]):
            array, _ = json.JSONDecoder().raw_decode(payload[1][found.start(1):])
            for item in array:
                item['sourcePage'] = 'https://www.vriksha.co.in'+route
                if item.get('zoomImg')=='$undefined': item['zoomImg']=None
                if 'id' not in item: continue  # Collection navigation, not product records.
                products[item['id']] = item
                items.append(item['id'])
    for image in page.images:
        src = image.get('src','')
        if src.startswith('/_next/image?'): src=parse_qs(urlsplit(src).query)['url'][0]
        if src.startswith('/'): assets.add(src)
    pages.append({'route':route,'sourceFile':str(file.relative_to(ROOT)), 'productCount':len(items),'productIds':items,'links':page.links,'images':page.images,'text':page.text,'styles':page.styles,'scripts':page.scripts})
for file in (ROOT/'live-snapshot').glob('*.js'):
    assets.update(re.findall(r'"(/[^"\s]+\.(?:webp|png|jpg|jpeg))"',file.read_text()))
for product in products.values():
    assets.add(product['img'])
    if product.get('zoomImg'): assets.add(product['zoomImg'])
(ROOT/'page-inventory.json').write_text(json.dumps(pages,indent=2,ensure_ascii=False))
(ROOT/'catalogue.json').write_text(json.dumps(list(products.values()),indent=2,ensure_ascii=False))
(ROOT/'asset-manifest.json').write_text(json.dumps([{'path':s,'url':'https://www.vriksha.co.in'+s} for s in sorted(assets)],indent=2))
with (ROOT/'catalogue.csv').open('w',newline='') as output:
    fields=['id','title','categorySlug','subcategorySlug','sortOrder','img','zoomImg','sourcePage']
    writer=csv.DictWriter(output,fieldnames=fields,extrasaction='ignore');writer.writeheader();writer.writerows(products.values())
print(json.dumps({'pages':len(pages),'products':len(products),'imageReferences':len(assets),'collections':[(p['route'],p['productCount']) for p in pages if p['productCount']]},indent=2))
