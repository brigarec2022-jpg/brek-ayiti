#!/usr/bin/env python3
"""Génère feed.xml (RSS 2.0) à partir de publications.json et des balises og: de chaque page.
Usage : python3 tools/make-feed.py   (depuis la racine du dépôt)"""
import json, re, os, subprocess, html
from email.utils import format_datetime
from datetime import datetime, timezone

SITE = 'https://brek-ayiti.pages.dev'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def meta(page, prop):
    m = re.search(r'<meta[^>]+(?:property|name)="%s"[^>]+content="([^"]*)"' % re.escape(prop), page)
    return html.unescape(m.group(1)) if m else ''

def first_commit_date(rel):
    out = subprocess.run(['git', 'log', '--diff-filter=A', '--follow', '--format=%aI', '--', rel],
                         cwd=ROOT, capture_output=True, text=True).stdout.split()
    if out:
        return datetime.fromisoformat(out[-1])
    return datetime.fromtimestamp(os.path.getmtime(os.path.join(ROOT, rel)), timezone.utc)

def esc(s):
    return html.escape(s, quote=False)

items = []
for p in json.load(open(os.path.join(ROOT, 'publications.json')))[:40]:
    path = p['path']
    if not path.startswith('/') or '#' in path:
        continue
    rel = path.strip('/') + '/index.html'
    f = os.path.join(ROOT, rel)
    if not os.path.exists(f):
        continue
    page = open(f, encoding='utf-8').read()
    title = p.get('title') or meta(page, 'og:title')
    desc = meta(page, 'og:description') or meta(page, 'description')
    img = meta(page, 'og:image')
    if img and img.startswith('/'):
        img = SITE + img
    link = SITE + path
    d = first_commit_date(rel)
    enc = ''
    if img:
        ext = img.rsplit('.', 1)[-1].lower()
        typ = 'image/png' if ext == 'png' else 'image/jpeg'
        enc = f'<enclosure url="{esc(img)}" type="{typ}" length="0"/><media:content url="{esc(img)}" medium="image"/>'
    items.append(f'<item><title>{esc(title)}</title><link>{link}</link><guid isPermaLink="true">{link}</guid>'
                 f'<pubDate>{format_datetime(d)}</pubDate><description>{esc(desc)}</description>{enc}</item>')

now = format_datetime(datetime.now(timezone.utc))
xml = f'''<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>BREK-AYITI</title>
<link>{SITE}/</link>
<atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Publications de BREK-AYITI, Brigade de la Révolution Classique : éditoriaux, notes de presse, actualités.</description>
<language>fr</language>
<lastBuildDate>{now}</lastBuildDate>
{chr(10).join(items)}
</channel>
</rss>
'''
open(os.path.join(ROOT, 'feed.xml'), 'w', encoding='utf-8').write(xml)
print(len(items), 'articles dans feed.xml')
