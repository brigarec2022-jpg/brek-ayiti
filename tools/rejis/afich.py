#!/usr/bin/env python3
"""Génère les affiches du registre électoral à partir de news/rejis-elektoral/data.json.
Usage : python3 tools/rejis/afich.py   (depuis la racine du dépôt)"""
import json, asyncio, os, subprocess, pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2]; T=pathlib.Path(__file__).resolve().parent
OUT=ROOT/'news/rejis-elektoral'; D=json.load(open(OUT/'data.json'))
R=D['releves'][-1]; deps=sorted(R['departements'],key=lambda x:-x[2]); mx=deps[0][2]
MHT=['','janvye','fevriye','mas','avril','me','jen','jiyè','out','septanm','oktòb','novanm','desanm']
MFR=['','janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
def dt(s,M):y,m,d=map(int,s.split('-'));return f"{d}{'er' if d==1 and M is MFR else ''} {M[m]} {y}"
n=lambda v:f"{v:,}".replace(',',' ')
part=R['total']*100/6_000_000
L={'ht':dict(lbl='BREK-AYITI · Pwosesis elektoral',t='Rejis elektoral la',u=f"elektè enskri<br>nan dat {dt(R['date'],MHT)}",
  sub='Plis pase 6 milyon moun gen laj pou vote. Mwens pase 1 sou 5 enskri.' if part<20 else 'Plis pase 6 milyon moun gen laj pou vote.',
  k='Yon vòt pa konte si w pa enskri. Chak vwa konte.',c1='Ou gen CIN ou? Ou enskri?',c2='Al enskri nan Sant enskripsyon<br>ak vòt ki pi pre w la.',
  s=f"Sous: CEP · tablo ofisyèl la, {dt(R['date'],MHT)}",d='Ayiti dabò, Ayiti toujou!',i=1),
 'fr':dict(lbl='BREK-AYITI · Processus électoral',t='Le registre électoral',u=f"électeurs inscrits<br>au {dt(R['date'],MFR)}",
  sub="Plus de 6 millions d’Haïtiens en âge de voter. Moins d’un sur cinq est inscrit." if part<20 else "Plus de 6 millions d’Haïtiens en âge de voter.",
  k='Un vote ne compte pas si vous n’êtes pas inscrit. Chaque voix compte.',c1='Êtes-vous inscrit ?',c2='Avec votre CIN, au Centre d’inscription<br>et de vote le plus proche.',
  s=f"Source : CEP · tableau officiel, {dt(R['date'],MFR)}",d='Ayiti d’abord, Ayiti toujours !',i=0)}
CSS=open(T/'style.css').read()
def page(l):
  x=L[l];rows=''.join(f'<div class="r"><span>{d[x["i"]]}</span><div class="bar"><i style="width:{d[2]/mx*100:.1f}%"></i></div><span class="n">{n(d[2])}</span></div>' for d in deps)
  return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="p"></div><div class="fr"></div><div class="in">
<div class="top"><img src="logo512.png"><div><div class="lbl">{x['lbl']}</div><h1 class="gold">{x['t']}</h1></div></div>
<div class="big"><b class="gold">{n(R['total'])}</b><span>{x['u']}</span></div><div class="sub">{x['sub']}</div><div class="rows">{rows}</div>
<div class="sub" style="margin:28px 0 22px;text-align:center;font-size:30px">{x['k']}</div>
<div class="cta"><b>{x['c1']}</b><span>{x['c2']}</span></div><div class="src"><span>{x['s']}</span><span>{x['d']}</span></div></div></body></html>'''
def og():
  return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}
body{{width:1200px;height:630px}}.in{{inset:40px 56px;justify-content:center}}.big{{margin:22px 0}}.big b{{font-size:150px}}h1{{font-size:58px}}</style></head><body><div class="p"></div><div class="fr"></div><div class="in">
<div class="top"><img src="logo512.png"><div><div class="lbl">BREK-AYITI · Rejis elektoral · Registre électoral</div><h1 class="gold">Ou enskri? Êtes-vous inscrit ?</h1></div></div>
<div class="big"><b class="gold">{n(R['total'])}</b><span>elektè enskri<br>{dt(R['date'],MHT)}</span></div>
<div class="sub" style="margin:0">Plis pase 6 milyon moun gen laj pou vote. · Source : CEP</div></div></body></html>'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for name,html,w,h in [('affiche-ht',page('ht'),1080,1350),('affiche-fr',page('fr'),1080,1350),('partage',og(),1200,630)]:
      f=T/f'_{name}.html';f.write_text(html);pg=await b.new_page(viewport={'width':w,'height':h})
      await pg.goto(f.as_uri());await pg.wait_for_timeout(700)
      await pg.screenshot(path=str(OUT/f'{name}.jpg'),type='jpeg',quality=90);await pg.close();f.unlink()
      if name!='partage':__import__('PIL.Image',fromlist=['x']).open(OUT/f'{name}.jpg').save(OUT/f'{name}.webp',quality=86)
    await b.close()
asyncio.run(main());print('ok',R['date'],R['total'])
