"""使い方: python3 tools/update.py 新しい記事.json
記事の配列 [{cat, source, title, date, body: [文, ...], url}] を確かめ、
前回の news.json に無い url に新着の印を付けて news.json を書き換える。"""
import json, sys, pathlib
from datetime import datetime, timedelta, timezone
CATS = ['it', 'general', 'sns', 'a11y']
root = pathlib.Path(__file__).resolve().parent.parent
items = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
old_file = root / 'news.json'
old = {i['url'] for i in json.loads(old_file.read_text(encoding='utf-8'))['items']} if old_file.exists() else None
assert items, '記事がありません'
urls = set()
for i in items:
    assert i['cat'] in CATS, i
    assert i['source'] and i['title'] and i['url'].startswith('https://'), i
    assert i['body'] and all(isinstance(t, str) and t.strip() for t in i['body']), i
    assert i['url'] not in urls, 'urlが重複: ' + i['url']
    urls.add(i['url'])
    i['isNew'] = old is not None and i['url'] not in old
items.sort(key=lambda i: (CATS.index(i['cat']), not i['isNew']))
n = datetime.now(timezone(timedelta(hours=9)))
out = {'updated': f'{n.month}月{n.day}日、{n.hour}時{n.minute}分', 'items': items}
old_file.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
for c in CATS:
    print(c, sum(i['cat'] == c for i in items), '本、新着', sum(i['cat'] == c and i['isNew'] for i in items))
