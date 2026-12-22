// Grenn je BREK : kontè prive (pa pou piblik la).
// Pa gen IP, pa gen non, pa gen cookie : sèlman yon nimewo sesyon o aza, paj la, peyi a.
// Bezwen yon D1 binding ki rele GJ (Cloudflare Pages > Settings > Bindings). San li, tout bagay rete an silans.
const KLE_HASH = '3ca200ad82eaf164d1e6b081e7d8382de331a26563a9df751d1201050d887e82';
let pare = false;
async function prepare(db) {
  if (pare) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS ses (id TEXT, kind TEXT, path TEXT, country TEXT, day TEXT, first INTEGER, last INTEGER, PRIMARY KEY (id, kind))"),
    db.prepare("CREATE TABLE IF NOT EXISTS hits (day TEXT, path TEXT, n INTEGER, PRIMARY KEY (day, path))"),
    db.prepare("CREATE INDEX IF NOT EXISTS ses_last ON ses(last)"),
    db.prepare("CREATE INDEX IF NOT EXISTS ses_day ON ses(day, kind)"),
  ]);
  pare = true;
}
const jou = (t) => new Date(t - 5 * 3600e3).toISOString().slice(0, 10); // lè Ayiti (UTC-5)
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

export async function onRequestPost({ request, env }) {
  const db = env.GJ;
  if (!db) return new Response(null, { status: 204 });
  try {
    const b = await request.json();
    const id = String(b.s || '').slice(0, 40), kind = ['site', 'radio', 'tv'].includes(b.k) ? b.k : 'site';
    const path = String(b.p || '/').slice(0, 120), e = b.e;
    if (!/^[a-z0-9]{8,40}$/.test(id)) return new Response(null, { status: 204 });
    const now = Date.now(), d = jou(now), c = (request.cf && request.cf.country) || '??';
    await prepare(db);
    const q = [db.prepare("INSERT INTO ses (id,kind,path,country,day,first,last) VALUES (?1,?2,?3,?4,?5,?6,?6) ON CONFLICT(id,kind) DO UPDATE SET last=?6, path=?3").bind(id, kind, path, c, d, now)];
    if (e === 'view') q.push(db.prepare("INSERT INTO hits (day,path,n) VALUES (?1,?2,1) ON CONFLICT(day,path) DO UPDATE SET n=n+1").bind(d, path));
    await db.batch(q);
  } catch (_) {}
  return new Response(null, { status: 204 });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if ((await sha(url.searchParams.get('k') || '')) !== KLE_HASH) return J({ error: 'non' }, 403);
  const db = env.GJ;
  if (!db) return J({ error: 'D1 GJ pa konekte' }, 503);
  await prepare(db);
  const now = Date.now(), d = jou(now), live = now - 4 * 60e3;
  const all = (sql, ...a) => db.prepare(sql).bind(...a).all().then((r) => r.results);
  const [kounye, jodi, semenn, paj, peyi, dire, total] = await Promise.all([
    all("SELECT kind, COUNT(*) n FROM ses WHERE last > ?1 GROUP BY kind", live),
    all("SELECT kind, COUNT(*) n FROM ses WHERE day = ?1 GROUP BY kind", d),
    all("SELECT day, kind, COUNT(*) n FROM ses WHERE day >= ?1 GROUP BY day, kind ORDER BY day", jou(now - 13 * 864e5)),
    all("SELECT path, n FROM hits WHERE day = ?1 ORDER BY n DESC LIMIT 15", d),
    all("SELECT country, COUNT(*) n FROM ses WHERE day = ?1 GROUP BY country ORDER BY n DESC LIMIT 12", d),
    all("SELECT kind, SUM(last-first) ms, COUNT(*) n FROM ses WHERE day = ?1 GROUP BY kind", d),
    all("SELECT kind, COUNT(*) n FROM ses GROUP BY kind"),
  ]);
  const ann = await all("SELECT kind, path, country, last FROM ses WHERE last > ?1 ORDER BY last DESC LIMIT 30", live);
  return J({ jou: d, kounye, jodi, semenn, paj, peyi, dire, total, ann });
}
