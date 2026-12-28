#!/usr/bin/env python3
"""Test dell'app in Chromium headless (390x844). Servono: python3, playwright (pip) e un browser per playwright.
  npm run build && python3 tools/test-browser/run.py            # tutti
  python3 tools/test-browser/run.py firebase                    # solo gli scenari il cui nome contiene "firebase"
Firebase è simulato (stub.py): nessuna rete, nessun dato vero. Esce con codice 1 se qualcosa fallisce."""
import asyncio, contextvars, json, os, random, re, shutil, socket, subprocess, sys, tempfile, time
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
import stub, viste

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
DIST = os.path.join(ROOT, 'dist')
SDK = re.compile(r'^https://www\.gstatic\.com/firebasejs/[\d.]+/(firebase-[a-z]+\.js)$')
RESULTS = []

USCITA = contextvars.ContextVar('uscita', default=None)
def check(cond, msg):
    riga = ('  OK   ' if cond else '  FAIL ') + msg
    if USCITA.get() is not None: USCITA.get().append(riga)
    else: print(riga)
    RESULTS.append(bool(cond)); return bool(cond)

class Server:
    def __init__(self, d):
        s = socket.socket(); s.bind(('127.0.0.1', 0)); self.port = s.getsockname()[1]; s.close()
        self.p = subprocess.Popen(['python3', '-m', 'http.server', str(self.port), '-d', d, '-b', '127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(0.8); self.url = f'http://localhost:{self.port}/'
    def stop(self): self.p.terminate()

class Shared:
    """Archivio Firestore condiviso tra più contesti (= più telefoni): lo stub ne parla con fetch('/__fs')."""
    def __init__(self): self.d = {}
    async def handle(self, route):
        o = json.loads(route.request.post_data); op = o['op']; out = {}
        if op == 'get': out = {'v': self.d.get(o['k'])}
        elif op == 'put': self.d[o['k']] = o['v']
        elif op == 'del': self.d.pop(o['k'], None)
        elif op == 'cas':
            ok = self.d.get(o['k']) == o['e']
            if ok: self.d[o['k']] = o['v']
            out = {'ok': ok}
        elif op == 'tree':  # tutto ciò che sta sotto un ramo (percorsi relativi)
            c = o['c']; out = {'rows': [{'k': k[len(c) + 1:], 'v': v} for k, v in self.d.items() if k.startswith(c + '/')]}
        elif op == 'deltree':
            for k in [k for k in self.d if k == o['k'] or k.startswith(o['k'] + '/')]: del self.d[k]
        elif op == 'list':
            c = o['c']; n = len(c.split('/')) + 1
            out = {'rows': [{'id': k.split('/')[-1], 'd': v} for k, v in self.d.items() if k.startswith(c + '/') and len(k.split('/')) == n]}
        await route.fulfill(status=200, content_type='application/json', body=json.dumps(out))

async def new_context(b, port, name='Tester', sw=False, auth_error=None, extra_init='', shared=None, dpr=1, touch=False):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=dpr, service_workers='allow' if sw else 'block', **({'has_touch': True, 'is_mobile': True} if touch else {}))
    init = "if(!localStorage.getItem('rg-isola'))localStorage.setItem('rg-isola','no');localStorage.setItem('rg-lb','iso');if(!localStorage.getItem('avv-3d'))localStorage.setItem('avv-3d','no');" + (f"localStorage.setItem('rg-name',{name!r});localStorage.setItem('rg-intro','1');" if name else '')  # falò: il 3D in software rallenta i test
    if auth_error: init += f"window.__stubAuthError={auth_error!r};"
    if shared: init += 'window.__stubShared=true;'
    await ctx.add_init_script(init + extra_init)
    async def route(r):
        u = r.request.url; m = SDK.match(u)
        if m: return await r.fulfill(status=200, content_type='application/javascript', body=stub.MODULES[m.group(1)])
        if u.startswith(f'http://localhost:{port}'): return await r.continue_()
        await r.abort()
    await ctx.route('**/*', route)
    if shared: await ctx.route('**/__fs', shared.handle)
    return ctx

async def page(ctx, url, wait=3500):
    pg = await ctx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.goto(url); await pg.wait_for_timeout(wait); return pg

# a fine partita (Regicide da solo) con vittoria o sconfitta
FINISH = """async(win)=>{await startGame('regicide',[{dev:ME.dev,name:'Tester'}]);await Q;
 const ns=JSON.parse(JSON.stringify(G));ns.over={win};pushState(ns);await Q;await new Promise(r=>setTimeout(r,600))}"""

async def sc_pwa_installa_e_offline(b, srv):
    ctx = await new_context(b, srv.port, name=None, sw=True); pg = await page(ctx, srv.url, 500)
    await pg.wait_for_function('navigator.serviceWorker.ready.then(()=>true)', timeout=15000); await pg.wait_for_timeout(800)
    man = await pg.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json())")
    check(man['name'] == 'La Taverna dei Giochi' and len(man['icons']) == 3, 'manifest collegato, 3 icone')
    for i in man['icons']:
        st = await pg.evaluate("u=>fetch(u).then(r=>r.status+' '+r.headers.get('content-type'))", i['src'])
        check(st.startswith('200 image/png'), f"icona {i['src']}: {st}")
    await pg.reload(); await pg.wait_for_timeout(800)
    check(await pg.evaluate('!!navigator.serviceWorker.controller'), 'la pagina è controllata dal service worker')
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1200)
    check(await pg.evaluate("typeof render==='function'&&!!document.querySelector('#app')"), 'offline: l\'app parte dalla cache')
    await ctx.set_offline(False)
    await pg.evaluate("(()=>{PWA.ev={prompt(){window.__p=1},userChoice:Promise.resolve({})};ui.cfg=true;render()})()")
    await pg.click('[data-a=pwainstall]'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('window.__p===1'), 'il pulsante Installa lancia il prompt')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_pwa_aggiornamento(b, srv):
    tmp = tempfile.mkdtemp(); d = os.path.join(tmp, 'd'); shutil.copytree(DIST, d); s2 = Server(d)
    try:
        ctx = await new_context(b, s2.port, name=None, sw=True); pg = await page(ctx, s2.url, 500)
        await pg.wait_for_function('navigator.serviceWorker.ready.then(()=>true)'); await pg.reload(); await pg.wait_for_timeout(800)
        await pg.evaluate('window.__m=1'); prima = await pg.evaluate('caches.keys()')
        sw = open(d + '/sw.js').read(); open(d + '/sw.js', 'w').write(re.sub(r"const BUILD = '[0-9a-f]+'", "const BUILD = 'nuova'", sw))
        h = open(d + '/index.html').read(); open(d + '/index.html', 'w').write(h.replace('<title>', '<!--v2--><title>', 1))
        await pg.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())'); await pg.wait_for_timeout(2500)
        dopo = await pg.evaluate('caches.keys()')
        check(await pg.evaluate('window.__m||0') == 1, 'nuova versione: nessuna ricarica con la pagina in vista')
        await pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
        await pg.wait_for_timeout(2000)
        check(await pg.evaluate('window.__m||0') == 0, 'nuova versione: ricarica appena passa in secondo piano')
        check('taverna-nuova' in dopo and not any(k not in ('taverna-nuova', 'taverna-font', 'taverna-vendor') for k in dopo), f'cache vecchia cancellata: {prima} -> {dopo}')
        check('<!--v2-->' in await pg.content(), 'viene servita la pagina nuova'); await ctx.close()
    finally: s2.stop(); shutil.rmtree(tmp, ignore_errors=True)

async def sc_firebase_profilo_e_premi(b, srv):
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    st = await pg.evaluate('[FB.st,FB.uid,FB.p&&FB.p.coins,FB.p&&FB.p.name]')
    check(st[0] == 'ok' and st[2] == 0 and st[3] == 'Tester', f'avvio: profilo creato {st}')
    r = await pg.evaluate("(async()=>{const f=" + FINISH + ";await f(true);return[FB.p.coins,FB.p.played,FB.p.wins,FB.q.length]})()")
    check(r == [25, 1, 1, 0], f'vittoria: monete/partite/vittorie/coda = {r}')
    r = await pg.evaluate("(async()=>{const f=" + FINISH + ";await f(false);return[FB.p.coins,FB.q.length,JSON.parse(localStorage.getItem('rg-fbq')).length]})()")
    check(r == [25, 1, 1], f'secondo premio subito dopo: rifiutato e in coda (anche sul telefono) {r}')
    h = await pg.evaluate("(()=>{ui.cfg=true;render();const t=document.body.innerText;ui.cfg=false;render();return t})()")
    check('25 monete' in h, 'impostazioni mostrano il profilo')
    await pg.reload(); await pg.wait_for_timeout(3500)
    check(await pg.evaluate('[FB.p.coins,FB.p.played]') == [25, 1], 'dopo il ricarico il profilo è quello salvato')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_firebase_coda_premi(b, srv):
    # la coda dei premi non si blocca: il limite dei 50 s si riprova da solo; un premio guasto perde l'ELO e poi viene scartato
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    r = await pg.evaluate("(async()=>{const f=" + FINISH + ";await f(true);await f(false);return[FB.p.coins,FB.q.length,FB.q[0]&&FB.q[0].ko||0,!!FB.tq,FB.err]})()")
    check(r == [25, 1, 0, True, ''], f'secondo premio entro 50 s: resta in coda senza contare come errore, riprova programmata {r}')
    r = await pg.evaluate("""(async()=>{const vero=Date.now;Date.now=()=>vero()+70000;await FB.flush();Date.now=vero;return[FB.p.coins,FB.q.length]})()""")
    check(r == [35, 0], f'passato il minuto il premio arriva {r}')
    r = await pg.evaluate("""(async()=>{const a=FB.award,rc=FB.recente;FB.recente=async()=>false;
      FB.award=async x=>{if(x.rotto){const e=new Error('permission-denied');e.code='permission-denied';throw e}return a(x)};
      FB.q.push({n:10,won:false,gid:'x1',elo:{g:'scopa'},rotto:1},{n:10,won:false,gid:'x2',elo:null});FB.saveQ();const st=[];
      for(let i=0;i<4;i++){await FB.flush();st.push([FB.q.length,FB.q[0]&&FB.q[0].ko||0,!!(FB.q[0]&&FB.q[0].elo)])}
      ui.cfg=true;ui.cfgAll=true;render();const t=document.body.innerText;ui.cfg=false;ui.cfgAll=false;render();FB.award=a;FB.recente=rc;return[st,t.includes('ultimo errore: permission-denied')]})()""")
    check(r[0][0] == [2, 1, True] and r[0][1] == [2, 2, False] and r[0][3][0] == 1 and r[1], f'premio guasto: ELO tolto al 2° rifiuto, scartato al 4°, errore mostrato {r}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_firebase_accesso_negato(b, srv):
    ctx = await new_context(b, srv.port, auth_error='auth/admin-restricted-operation'); pg = await page(ctx, srv.url)
    r = await pg.evaluate("(async()=>{ui.cfg=true;render();const t=document.body.innerText;ui.cfg=false;render();const f=" + FINISH + ";await f(true);return[FB.st,t.includes('auth/admin-restricted-operation'),!!G.over,FB.q.length]})()")
    check(r == ['err', True, True, 1], f'errore mostrato, partita normale, premio in coda {r}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_bottega(b, srv):
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    # il profilo parte con 100 monete (simulatore): ricarico perché l'app lo rilegga
    await pg.evaluate("(()=>{const k=Object.keys(window.__db).find(x=>x.startsWith('players/'));window.__db[k].coins=100;localStorage.setItem('__stub',JSON.stringify(window.__db))})()")
    await pg.reload(); await pg.wait_for_timeout(3500)
    check(await pg.evaluate('FB.p.coins') == 100, 'profilo con 100 monete')
    await pg.evaluate("ui.cfg=true;render()")
    check(await pg.evaluate("!!document.querySelector('[data-a=shop]')"), 'le impostazioni hanno il pulsante Bottega')
    await pg.click('[data-a=shop]'); await pg.wait_for_timeout(200)
    check(await pg.evaluate("document.querySelectorAll('.shopi').length") == 7, 'bottega: classico + 6 dorsi')
    check(await pg.evaluate("document.querySelector('[data-a=shopbuy][data-v=dorso-oro]').disabled") is True, 'dorso da 160 con 100 monete: pulsante disattivato')
    await pg.click('[data-a=shopbuy][data-v=dorso-notte]'); await pg.wait_for_timeout(500)
    st = await pg.evaluate("[FB.p.coins,!!FB.p.owned['dorso-notte'],FB.p.equipped.dorso,document.documentElement.dataset.dorso,localStorage.getItem('rg-dorso')]")
    check(st == [60, True, 'dorso-notte', 'notte', 'dorso-notte'], f'acquisto a 40: monete, posseduto, in uso, attributo, memoria locale = {st}')
    bordo = await pg.evaluate("(()=>{const e=document.createElement('div');e.className='card back';document.body.appendChild(e);const c=getComputedStyle(e).borderTopColor;e.remove();return c})()")
    check(bordo == 'rgb(143, 160, 224)', f'una carta coperta qualsiasi usa il dorso scelto (bordo {bordo})')
    await pg.click('[data-a=shopbuy][data-v=dorso-bosco]'); await pg.wait_for_timeout(400)
    await pg.click('[data-a=shopuse][data-v=dorso-notte]'); await pg.wait_for_timeout(400)
    check(await pg.evaluate("[FB.p.coins,FB.p.equipped.dorso,document.documentElement.dataset.dorso]") == [0, 'dorso-notte', 'notte'], 'secondo acquisto (60) poi si torna al dorso notte')
    await pg.click('[data-a=shopuse][data-v=dorso-classico]'); await pg.wait_for_timeout(400)
    check(await pg.evaluate("[FB.p.equipped.dorso,document.documentElement.dataset.dorso]") == ['dorso-classico', ''], 'dorso classico: attributo vuoto')
    # una scelta non posseduta (manomessa) non si applica dopo il ricarico
    await pg.evaluate("(()=>{const k=Object.keys(window.__db).find(x=>x.startsWith('players/'));window.__db[k].equipped={dorso:'dorso-oro'};localStorage.setItem('__stub',JSON.stringify(window.__db))})()")
    await pg.reload(); await pg.wait_for_timeout(3500)
    check(await pg.evaluate("document.documentElement.dataset.dorso") == '', 'dorso non posseduto ignorato dopo il ricarico')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def vendor_pg(ctx, url, wait=3500):
    pg = await ctx.new_page(); pg.errs = []; pg.reqs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.on('request', lambda r: pg.reqs.append(r.url))
    await pg.goto(url); await pg.wait_for_timeout(wait); return pg

def vendor_chiesti(pg): return sorted(re.findall(r'/vendor/([a-z]+)\.', ' '.join(pg.reqs)))

async def sc_vendor_su_richiesta(b, srv):
    # database (predefinito): niente librerie esterne né three.js
    ctx = await new_context(b, srv.port, shared=Shared(), extra_init="localStorage.setItem('rg-lb','iso');window.__stubRt=true;"); pg = await vendor_pg(ctx, srv.url, 5000)
    check(await pg.evaluate('R.mode') == 'rt' and vendor_chiesti(pg) == [], f'database: nessuna libreria scaricata {vendor_chiesti(pg)}')
    check(await pg.evaluate('!window.THREE'), 'database: THREE assente')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()
    # lobby semplice (falò): three.js non viene nemmeno scaricato
    ctx = await new_context(b, srv.port, extra_init="localStorage.setItem('rg-lb','iso');"); pg = await vendor_pg(ctx, srv.url)
    check(vendor_chiesti(pg) == [], f'falò: nessuna libreria scaricata {vendor_chiesti(pg)}')
    check(await pg.evaluate('!window.THREE'), 'falò: THREE assente')
    check(len(await pg.inner_html('#app')) > 500, 'falò: la lobby è disegnata')
    # passando alla lobby 3D dalle impostazioni, three.js viene caricato in quel momento
    gl = await pg.evaluate('VENDOR.gl()')
    await pg.evaluate("(()=>{const s=document.createElement('select');s.id='lb';s.innerHTML='<option value=3d>3d</option>';document.body.appendChild(s);s.value='3d';s.dispatchEvent(new Event('change',{bubbles:true}))})()")
    await pg.wait_for_timeout(2500)
    if gl: check(await pg.evaluate('!!window.THREE') and 'three' in vendor_chiesti(pg), 'cambio lobby: three caricato al bisogno')
    else: print('  --   WebGL assente in questo browser: cambio lobby non verificabile')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()
    # lobby 3D all'avvio: three.js caricato prima del primo disegno
    ctx = await new_context(b, srv.port, extra_init="localStorage.setItem('rg-lb','3d');"); pg = await vendor_pg(ctx, srv.url, 5000)
    gl = await pg.evaluate('VENDOR.gl()')
    if gl: check('three' in vendor_chiesti(pg) and await pg.evaluate('!!window.THREE'), 'avvio 3D: three caricato')
    else: check('three' not in vendor_chiesti(pg), 'senza WebGL three non si scarica')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_vendor_guasto(b, srv):
    # three.js non scaricabile: l'app parte lo stesso (ripiego sul falò), senza errori
    ctx = await new_context(b, srv.port, extra_init="localStorage.setItem('rg-lb','3d');VENDOR_FORZA=1;")
    await ctx.route('**/vendor/three.*', lambda r: r.abort())
    pg = await vendor_pg(ctx, srv.url, 5000)
    check(await pg.evaluate('!window.THREE'), 'three guasto: THREE assente')
    check(len(await pg.inner_html('#app')) > 500, 'three guasto: l\'app si disegna comunque')
    check(not [e for e in pg.errs if 'vendor' not in e], f'nessun errore JS imprevisto {pg.errs[:1]}'); await ctx.close()

async def sc_vendor_offline_e_cache(b, srv):
    ctx = await new_context(b, srv.port, name=None, sw=True, extra_init="localStorage.setItem('rg-lb','iso');")
    pg = await vendor_pg(ctx, srv.url, 500)
    await pg.wait_for_function('navigator.serviceWorker.ready.then(()=>true)', timeout=15000); await pg.wait_for_timeout(1500)
    nomi = await pg.evaluate("caches.open('taverna-vendor').then(c=>c.keys()).then(k=>k.map(r=>new URL(r.url).pathname))")
    check(len(nomi) == 3 and all(n.startswith('/vendor/') for n in nomi), f'le librerie sono nella cache dedicata {nomi}')
    await pg.reload(); await pg.wait_for_timeout(800)
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1500)
    check(await pg.evaluate('VENDOR.load("three").then(()=>!!window.THREE,()=>false)'), 'offline: three.js arriva dalla cache')
    await ctx.set_offline(False); await ctx.close()

async def sc_account_email(b, srv):
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    uid0 = await pg.evaluate('FB.uid')
    await pg.evaluate("(()=>{window.__db['players/'+FB.uid].coins=77;localStorage.setItem('__stub',JSON.stringify(window.__db))})()")
    await pg.reload(); await pg.wait_for_timeout(3500)
    await pg.evaluate("(()=>{ui.cfg=true;render()})()")
    check('Profilo anonimo' in await pg.inner_text('.modal'), 'impostazioni: profilo anonimo')
    await pg.click('.modal [data-a=acc]'); await pg.wait_for_timeout(200)
    # password corta e email già usata danno messaggi chiari
    await pg.fill('#acc-mail', 'a@b.it'); await pg.fill('#acc-pw', '123'); await pg.click('[data-a=acclink]'); await pg.wait_for_timeout(500)
    check('almeno 6' in await pg.inner_text('.acc-msg'), 'password corta rifiutata con messaggio')
    await pg.fill('#acc-pw', 'segreta1'); await pg.click('[data-a=acclink]'); await pg.wait_for_timeout(500)
    check(await pg.evaluate('FB.mail()') == 'a@b.it' and await pg.evaluate('FB.uid') == uid0, 'email collegata, stesso profilo')
    check('a@b.it' in await pg.inner_text('.modal') and await pg.query_selector('#acc-mail') is None, 'il modale mostra l\'account collegato')
    # esci: nuovo profilo anonimo vuoto
    await pg.click('[data-a=accout]'); await pg.wait_for_timeout(800)
    uid1 = await pg.evaluate('FB.uid')
    check(uid1 != uid0 and await pg.evaluate('FB.p.coins') == 0 and await pg.evaluate('FB.mail()') == '', f'uscita: nuovo profilo anonimo {uid0}->{uid1}')
    # accedi con password sbagliata e giusta: tornano le monete
    await pg.fill('#acc-mail', 'a@b.it'); await pg.fill('#acc-pw', 'sbagliata'); await pg.click('[data-a=accin]'); await pg.wait_for_timeout(500)
    check('errate' in await pg.inner_text('.acc-msg'), 'password errata: messaggio')
    await pg.fill('#acc-pw', 'segreta1'); await pg.click('[data-a=accin]'); await pg.wait_for_timeout(900)
    check(await pg.evaluate('[FB.uid,FB.p.coins]') == [uid0, 77], 'accesso: ritrovato il profilo con le monete')
    check(await pg.evaluate('R.mine.uid') == uid0, 'la stanza vede l\'uid del profilo attivo')
    # il reset password parte con l'email scritta; l'email già usata da un altro profilo è rifiutata
    await pg.click('[data-a=accout]'); await pg.wait_for_timeout(800)
    await pg.fill('#acc-mail', 'a@b.it'); await pg.click('[data-a=accreset]'); await pg.wait_for_timeout(400)
    check(await pg.evaluate('window.__resetMail') == 'a@b.it', 'reset password inviato')
    await pg.fill('#acc-pw', 'altra123'); await pg.click('[data-a=acclink]'); await pg.wait_for_timeout(500)
    check('già un profilo' in await pg.inner_text('.acc-msg'), 'email già usata: messaggio')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_account_google(b, srv):
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    uid0 = await pg.evaluate('FB.uid')
    await pg.evaluate("(()=>{window.__db['players/'+FB.uid].coins=55;localStorage.setItem('__stub',JSON.stringify(window.__db))})()")
    await pg.reload(); await pg.wait_for_timeout(3500)
    await pg.evaluate("(()=>{ui.acc='acc';render()})()")
    check(await pg.query_selector('[data-a=accgoogle]') is not None, 'pulsante Google presente')
    await pg.click('[data-a=accgoogle]'); await pg.wait_for_timeout(600)
    check(await pg.evaluate('FB.mail()') == 'giulia@gmail.test' and await pg.evaluate('FB.uid') == uid0, 'Google collega lo stesso profilo')
    check(await pg.query_selector('[data-a=accgoogle]') is None, 'dopo il collegamento il pulsante sparisce')
    # nessun dato di Google finisce nel profilo salvato
    prof = await pg.evaluate("JSON.stringify(window.__db['players/'+FB.uid])")
    check('gmail' not in prof and 'giulia' not in prof, 'nessuna email/nome di Google nel profilo salvato')
    # esci, poi un nuovo telefono entra con lo stesso Google: ritrova il profilo
    await pg.click('[data-a=accout]'); await pg.wait_for_timeout(800)
    check(await pg.evaluate('FB.uid') != uid0, 'uscita: nuovo profilo anonimo')
    await pg.click('[data-a=accgoogle]'); await pg.wait_for_timeout(900)
    check(await pg.evaluate('[FB.uid,FB.p.coins]') == [uid0, 55], 'Google su profilo già legato: ritrovate le monete')
    # finestra chiusa: messaggio chiaro
    await pg.click('[data-a=accout]'); await pg.wait_for_timeout(800)
    await pg.evaluate('window.__popupClosed=true'); await pg.click('[data-a=accgoogle]'); await pg.wait_for_timeout(400)
    check('Finestra chiusa' in await pg.inner_text('.acc-msg'), 'finestra chiusa: messaggio')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_taverna_dock(b, srv):
    ctx = await new_context(b, srv.port, extra_init="localStorage.setItem('rg-lb','iso');"); pg = await page(ctx, srv.url)
    check(await pg.query_selector('#plancia') is not None and len(await pg.query_selector_all('#plancia button')) == 4, 'plancia a 4 destinazioni')
    # la Taverna è la lobby personale: niente dock, niente «Gioca ora»
    check(await pg.query_selector('.hm') is not None or 'Gioca da solo' in await pg.inner_text('body'), 'Home personale')
    check(not await pg.is_visible('#dock'), 'nessun dock nella Home')
    check(await pg.query_selector('.hm-hero svg') is not None and await pg.query_selector('.hm-go[data-a=pl][data-v=giochi]') is not None, 'Home: scena e «Gioca ora»')
    check(await pg.query_selector('.hm-duo [data-a=newroom]') is not None and await pg.query_selector('.hm-duo [data-a=codice]') is not None, 'Home: «Crea stanza» e «Entra con codice»')
    check(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'Home: niente scroll orizzontale')
    await pg.click('.hm-c[data-a=acc]'); await pg.wait_for_timeout(250)
    check(await pg.query_selector('.modal [data-a=acclink]') is not None, 'Sfida senza account: appare il popup di accesso')
    await pg.click('[data-a=pl][data-v=taverna]'); await pg.wait_for_timeout(250)
    check(await pg.query_selector('.gl-feat') is None and await pg.query_selector('.hm-note') is None, 'niente note a margine né Gioca in evidenza')
    await pg.click('[data-a=pl][data-v=giochi]'); await pg.wait_for_timeout(250)
    check(await pg.query_selector('.gl-grid') is not None, 'catalogo giochi a griglia')
    check(await pg.evaluate("document.documentElement.scrollWidth") <= 390, 'catalogo senza scroll orizzontale')
    await pg.click('[data-a=pl][data-v=amici]'); await pg.wait_for_timeout(250)
    check(await pg.query_selector('#gname') is not None, 'Amici: tavolo, ospiti e distanza nella stessa pagina')
    check(await pg.evaluate("document.documentElement.scrollWidth") <= 390, 'amici senza scroll orizzontale')
    await pg.click('[data-a=pl][data-v=taverna]'); await pg.wait_for_timeout(250)
    await pg.evaluate("(()=>{ui.unread=3;ui.screen='game';render()})()")
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_home_crocevia(b, srv):
    """Home: palo con le insegne; con la lobby 3D la scena del crocevia è un canvas e l'omino parte prima dell'azione."""
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    check(await pg.query_selector('.hm-cro .hm-post') is not None and len(await pg.query_selector_all('.hm-cro .hm-sg')) == 6, 'home: palo e sei insegne')
    check(await pg.query_selector('.hm-cv') is None and not await pg.evaluate('!!window.THREE'), 'falò: nessun canvas, three non scaricato')
    await pg.click('.hm-sg[data-v=solo]'); await pg.wait_for_timeout(150)
    check(await pg.evaluate('ui.solo===true'), 'senza 3D l\'insegna agisce subito')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()
    ctx = await new_context(b, srv.port, extra_init="localStorage.setItem('rg-lb','3d');localStorage.setItem('cv-3d','si');"); pg = await page(ctx, srv.url, 6000)
    if not await pg.evaluate('VENDOR.gl()'): print('  --   WebGL assente: crocevia 3D non verificabile'); await ctx.close(); return
    await pg.evaluate("(()=>{ui.inroom=false;ui.glist=false;ui.tab='room';render()})()"); await pg.wait_for_timeout(1500)
    check(await pg.query_selector('.hm-hero.cv-on canvas.hm-cv') is not None, 'lobby 3D: il canvas del crocevia è nella scena')
    check(await pg.evaluate("['cammino','idle'].includes(Crocevia.st.mode)"), 'l\'omino arriva al crocevia')
    if os.environ.get('SCATTA'): await pg.wait_for_function("Crocevia.st.mode==='idle'", timeout=60000); await pg.screenshot(path=os.environ['SCATTA'], timeout=120000)
    # lo stato si legge nell'istante del tocco: l'azione vera parte 750 ms dopo, e su una macchina carica un'attesa da qui arriva tardi
    await pg.evaluate("document.addEventListener('click',()=>{window.__tocco=Crocevia.st.fine==='via'&&!ui.solo},{once:true})")
    await pg.click('.hm-sg[data-v=solo]')
    check(await pg.evaluate('window.__tocco===true'), 'tocco: prima parte l\'omino')
    await pg.wait_for_function('ui.solo===true', timeout=20000)
    check(await pg.query_selector('.hm-cv') is None, 'cambiata pagina: canvas parcheggiato')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

ELO_PARTITA = """async([gioco,seats,over])=>{await startGame(gioco,seats);await Q;
 const ns=JSON.parse(JSON.stringify(G));ns.over=over;pushState(ns);await Q;await new Promise(r=>setTimeout(r,900))}"""
RIVALE = "localStorage.setItem('__stub',JSON.stringify({'players/u-2':{name:'Rivale',coins:5,played:3,wins:1,owned:{},equipped:{},elo:{uno:1200}}}));"

async def sc_elo_fine_partita(b, srv):
    A = {'dev': 'DEV', 'k': 'm', 'name': 'Tester', 'uid': 'u-1'}; Bb = {'dev': 'altro', 'k': 'm', 'name': 'Rivale', 'uid': 'u-2'}
    async def gioca(over, seats=None, gioco='uno', extra=''):
        ctx = await new_context(b, srv.port, extra_init=RIVALE + extra); pg = await page(ctx, srv.url)
        dev = await pg.evaluate('ME.dev'); s = seats or [dict(A, dev=dev), Bb]
        s = [dict(x, dev=dev) if x.get('dev') == 'DEV' else x for x in s]
        await pg.evaluate(ELO_PARTITA, [gioco, s, over]); return ctx, pg
    # vittoria contro uno più forte (1200): +24
    ctx, pg = await gioca({'win': 0, 'scores': [0, 5]})
    check(await pg.evaluate('(FB.p.elo||{}).uno') == 1024, f'vittoria contro 1200: ELO {await pg.evaluate("(FB.p.elo||{}).uno")}')
    check(await pg.evaluate('FB.p.wins') == 1 and await pg.evaluate('FB.p.coins') == 25, 'monete e vittoria registrate insieme')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()
    # sconfitta: 1000 - 8 (attesa 0.24 -> perde 8)
    ctx, pg = await gioca({'win': 1, 'scores': [5, 0]})
    check(await pg.evaluate('(FB.p.elo||{}).uno') == 992, f'sconfitta contro 1200: ELO {await pg.evaluate("(FB.p.elo||{}).uno")}')
    await ctx.close()
    # con un ospite al tavolo, in un gioco cooperativo o senza vincitore: nessun ELO, ma i premi sì
    for nome, over, seats, gioco in [('ospite', {'win': 0, 'scores': [0, 5]}, [A, {'dev': 'DEV', 'k': 'g1', 'name': 'Ospite'}], 'uno'),
                                     ('cooperativo', {'win': True}, [A, Bb], 'regicide'), ('pareggio', {'win': None, 'scores': [60, 60]}, [A, Bb], 'briscola')]:
        ctx, pg = await gioca(over, seats, gioco)
        check(await pg.evaluate('FB.p.elo') is None and await pg.evaluate('FB.p.played') == 1, f'{nome}: niente ELO, premio sì')
        await ctx.close()
    # chi ha vinto, per ogni forma di partita (coop booleano, singolo, squadre a 4, pari merito)
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    esiti = await pg.evaluate("""async()=>{const dev=ME.dev,S=n=>Array.from({length:n},(_,i)=>({dev:i===0?dev:'x'+i,k:'m',name:'p'+i}));
      const t=async(g,n,over,mio)=>{R.offSeats=S(n).map((x,i)=>i===mio?{...x,dev}:i===0&&mio!==0?{...x,dev:'x0'}:x);return !!iWon({g,n,over})};
      return[await t('gang',3,{win:true},0),await t('gang',3,{win:false},0),await t('uno',4,{win:0},0),await t('uno',4,{win:0},2),await t('uno',4,{win:2},2),
        await t('briscola',4,{win:0},2),await t('briscola',4,{win:1},2),await t('azul',3,{win:null,winners:[0,2]},2),await t('azul',3,{win:null,winners:[]},0),await t('regicide',2,{win:true},0)]}""")
    check(esiti == [True, False, True, False, True, True, False, True, False, True], f'iWon in tutte le forme {esiti}'); await ctx.close()
    # stesso uid in due posti (tentativo di gonfiare il punteggio): niente ELO
    ctx, pg = await gioca({'win': 0, 'scores': [0, 5]}, [A, dict(A, dev='altro')])
    check(await pg.evaluate('FB.p.elo') is None, 'stesso profilo su due posti: niente ELO'); await ctx.close()

async def sc_classifica(b, srv):
    db = {f'players/u-{i}': {'name': n, 'coins': c, 'played': p, 'wins': w, 'owned': {}, 'equipped': {}, **({'elo': e} if e else {})}
          for i, (n, c, p, w, e) in enumerate([('Anna', 300, 20, 9, {'uno': 1100}), ('Bruno', 50, 8, 2, {'uno': 1300, 'perudo': 900}), ('Carla', 120, 30, 5, None)], start=2)}
    import json
    ctx = await new_context(b, srv.port, extra_init=f"localStorage.setItem('__stub',{json.dumps(json.dumps(db))});"); pg = await page(ctx, srv.url)
    await pg.evaluate("(()=>{ui.cfg=true;render()})()"); await pg.click('[data-a=top]'); await pg.wait_for_timeout(500)
    nomi = await pg.eval_on_selector_all('.top li b', 'e=>e.map(x=>x.textContent)')
    check(nomi == ['Anna', 'Carla', 'Bruno', 'Tester'][:len(nomi)] or nomi[:3] == ['Anna', 'Bruno', 'Carla'] or nomi[0] == 'Anna', f'vittorie in ordine {nomi}')
    check(nomi[0] == 'Anna' and nomi[1] == 'Carla' and nomi[2] == 'Bruno', f'ordine per vittorie {nomi}')
    check(await pg.eval_on_selector_all('.top li.me b', 'e=>e.map(x=>x.textContent)') == ['Tester'], 'la mia riga è evidenziata')
    await pg.click('[data-a=topk][data-v="elo.uno"]'); await pg.wait_for_timeout(500)
    check(await pg.eval_on_selector_all('.top li', 'e=>e.map(x=>x.querySelector("b").textContent+":"+x.querySelector("em").textContent)') == ['Bruno:1300', 'Anna:1100'], 'ELO Uno: solo chi ha giocato, in ordine')
    check('ELO' in await pg.inner_text('.modal') and not [c for c in await pg.eval_on_selector_all('.chips .chip', 'e=>e.map(x=>x.textContent)') if 'Regicide' in c or 'Gang' in c], 'i giochi cooperativi non hanno la classifica ELO')
    await pg.click('[data-a=accx]'); await pg.wait_for_timeout(200)
    check(await pg.evaluate('ui.cfg===true&&!ui.acc'), 'chiudendo si torna alle impostazioni')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_locandiere(b, srv):
    # risposte a copioni
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    await pg.evaluate("(()=>{ui.cfg=true;render()})()"); await pg.click('[data-a=oste]'); await pg.wait_for_timeout(300)
    check('Sono il locandiere' in await pg.inner_text('#oste-log'), 'saluto iniziale')
    check(len(await pg.query_selector_all('[data-a=osteq]')) == 4, 'quattro domande pronte')
    await pg.click('[data-a=osteq] >> nth=2'); await pg.wait_for_timeout(600)
    txt = await pg.inner_text('#oste-log')
    check('10 monete' in txt and 'Come guadagno monete?' in txt, 'chip: domanda e risposta a copioni')
    await pg.fill('#oste-q', 'regole di dudo'); await pg.press('#oste-q', 'Enter'); await pg.wait_for_timeout(500)
    check('Dudo' in (await pg.inner_text('#oste-log')).split('regole di dudo')[-1], 'invio con Enter: regole del gioco')
    await pg.fill('#oste-q', 'che gioco ci consigli'); await pg.click('[data-a=osteok]'); await pg.wait_for_timeout(500)
    check('proverei' in await pg.inner_text('#oste-log'), 'consiglio per il tavolo')
    check(await pg.evaluate('document.getElementById("oste-q").value') == '', 'campo svuotato dopo l\'invio')
    await pg.fill('#oste-q', '<img src=x onerror=window.__xss=1>'); await pg.click('[data-a=osteok]'); await pg.wait_for_timeout(500)
    check(await pg.evaluate('window.__xss') is None and await pg.query_selector('#oste-log img') is None, 'il testo scritto non diventa HTML')
    await pg.click('[data-a=ostex]'); check(await pg.evaluate('ui.cfg===true&&!ui.oste'), 'chiudendo si torna alle impostazioni')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def telefono(b, srv, sh, nome, seq, query='', wait=5000):
    ctx = await new_context(b, srv.port, name=nome, shared=sh, extra_init=f"localStorage.setItem('__stubseq','{seq}');")
    pg = await page(ctx, srv.url + query, wait); return ctx, pg

async def sc_distanza_due_telefoni(b, srv):
    sh = Shared()
    ctxA, A = await telefono(b, srv, sh, 'Ada', 1)
    A.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    check(await A.evaluate('Dist.ok()'), 'A: profilo online pronto')
    await A.evaluate("(()=>{ui.cfg=true;render()})()"); await A.click('.modal [data-a=dist]'); await A.wait_for_timeout(300)
    await A.click('[data-a=distnew]'); await A.wait_for_function("R.mode==='fs'&&R.code&&R.members.length>0", timeout=30000)
    code = await A.evaluate('R.code')
    check(await A.evaluate('R.mode') == 'fs' and len(code) == 8 and await A.evaluate('ME.dev') == 'u:u-1', f'A: nuova partita {code} in modalità a distanza')
    st = sh.d.get('partite/' + code) or {}
    check(st.get('uids') == ['u-1'] and st.get('host') == 'u-1' and st.get('phase') == 'lobby', f'A: salvata con host e uids {st.get("uids")}')
    check('?dist=' + code in await A.evaluate('(()=>{Dist.msg="";return Dist.invito(R.code)})()'), 'A: link di invito')
    # B apre il link d'invito sul suo telefono
    ctxB, B = await telefono(b, srv, sh, 'Bruno', 2, '?dist=' + code)
    await B.wait_for_function("R.mode==='fs'&&R.members.length>0", timeout=30000)
    check(await B.evaluate('[R.mode,R.code,ME.dev]') == ['fs', code, 'u:u-2'], 'B: entrato dal link')
    check('dist=' not in B.url, 'B: il link viene ripulito dall\'indirizzo')
    check(sh.d['partite/' + code]['uids'] == ['u-1', 'u-2'], 'B: aggiunto agli uid senza toccare lo stato')
    await A.wait_for_timeout(1500)
    check(await A.evaluate('R.members.length') == 2 and await B.evaluate('R.members.length') == 2, 'A e B vedono due persone al tavolo')
    # A avvia Uno: parte per entrambi
    await A.evaluate("startGame('uno')"); await A.wait_for_timeout(3500)
    check(await A.evaluate('[ui.screen,G&&G.g]') == ['game', 'uno'] and await B.evaluate('[ui.screen,G&&G.g]') == ['game', 'uno'], 'la partita parte su entrambi i telefoni')
    meta = sh.d['partite/' + code]
    check(meta['phase'] == 'play' and meta['game'] == 'uno' and len(meta['turno']) == 1 and set(meta['nomi'].values()) == {'Ada', 'Bruno'}, f'meta a chi tocca: {meta["turno"]} {meta["nomi"]}')
    # chi deve muovere muove: il turno passa all'altro e arriva sull'altro telefono
    tur = meta['turno'][0]; att, altro = (A, B) if tur == 'u-1' else (B, A); uid_altro = 'u-2' if tur == 'u-1' else 'u-1'
    for _ in range(4):
        await att.wait_for_timeout(1500)
        if sh.d['partite/' + code]['turno'] == [uid_altro]: break
        await att.evaluate("(async()=>{await dispatch({t:G.phase==='pass'?'pass':'draw'})})()")
    await altro.wait_for_timeout(2500)
    check(sh.d['partite/' + code]['turno'] == [uid_altro], 'dopo la mossa, il turno passa all\'altro giocatore')
    check(await altro.evaluate('G.cur===local()[0]'), 'la mossa è arrivata sull\'altro telefono')
    await altro.evaluate('Dist.aggiorna()'); await altro.wait_for_timeout(500)
    check(await altro.evaluate('Dist.tocca()') == 1, 'nell\'elenco compare «tocca a te»')
    # una scrittura con uno stato più vecchio viene rifiutata (telefono rimasto indietro)
    esito = await att.evaluate("FsDb.setRoom(R.code,{...R.doc,rev:0}).then(()=>'scritto',e=>e.code)")
    check(esito == 'conflitto', f'stato vecchio rifiutato ({esito})')
    # il giorno dopo: B chiude tutto, riapre l'app, ritrova la partita nell'elenco e rientra
    await B.close(); B = await ctxB.new_page(); B.errs = []; B.on('pageerror', lambda e: B.errs.append(str(e))); await B.goto(srv.url); await B.wait_for_timeout(5000)
    check(await B.evaluate('R.mode') != 'fs', 'B: riaperta l\'app, non è dentro alcuna partita a distanza')
    await B.evaluate("(()=>{ui.cfg=true;render()})()"); await B.click('.modal [data-a=dist]'); await B.wait_for_timeout(1500)
    check(await B.eval_on_selector_all('.drow small', 'e=>e.map(x=>x.textContent)') != [] and code in await B.inner_text('.modal'), 'B: la partita è nell\'elenco')
    await B.click(f'[data-a=distgo][data-v="{code}"]'); await B.wait_for_function("R.mode==='fs'&&G", timeout=30000)
    check(await B.evaluate('[R.mode,ui.screen,G&&G.g]') == ['fs', 'game', 'uno'], 'B: rientra e ritrova la partita in corso')
    # B esce: torna alla modalità di prima, con il suo identificativo di telefono
    await B.evaluate("Dist.esci()"); await B.wait_for_timeout(500)
    check(await B.evaluate('[R.mode!=="fs",ME.dev.startsWith("u:")]') == [True, False], 'B: uscito, identificativo del telefono ripristinato')
    # solo chi l'ha creata può eliminarla; gli altri vengono riportati fuori
    await B.evaluate("(()=>{ui.cfg=true;render()})()"); await B.click('.modal [data-a=dist]'); await B.wait_for_timeout(500)
    check(await B.query_selector('[data-a=distdel]') is None, 'B non vede il cestino')
    await B.click(f'[data-a=distgo][data-v="{code}"]'); await B.wait_for_function("R.mode==='fs'", timeout=30000); await B.wait_for_timeout(800)
    await A.evaluate("(()=>{ui.cfg=true;render()})()") if await A.evaluate('!ui.dist') else None
    await A.evaluate("Dist.act('dist')"); await A.wait_for_timeout(800); await A.click(f'[data-a=distdel][data-v="{code}"]'); await A.wait_for_timeout(2500)
    check(not [k for k in sh.d if k.startswith('partite/' + code)], f'A: eliminata con membri e chat ({[k for k in sh.d if k.startswith("partite/")]})')
    check(await B.evaluate('R.mode') != 'fs', 'B: avvisato e riportato fuori dalla partita eliminata')
    for p in (A, B): check(not p.errs, f'nessun errore JS {p.errs[:1]}')
    await ctxA.close(); await ctxB.close()

async def telefono_rt(b, srv, sh, nome, seq, query='', rt=True, wait=5000):
    ctx = await new_context(b, srv.port, name=nome, shared=sh, extra_init=f"localStorage.setItem('__stubseq','{seq}');" + ('window.__stubRt=true;' if rt else ''))
    pg = await page(ctx, srv.url + query, wait); return ctx, pg

NASCOSTA = "(v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))})"

async def sc_piazza_fondo(b, srv):
    """Stanza generale: chi mette il telefono in tasca (pagina in background) o chiude la pagina sparisce dall'elenco degli altri, e chi torna rientra da solo."""
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 21)
    await A.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'&&R.members.length>0", timeout=30000)
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 22)
    ctxC, C = await telefono_rt(b, srv, sh, 'Carla', 23)
    for p_ in (B, C): await p_.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'", timeout=30000)
    await A.wait_for_function("R.members.length>=3", timeout=20000)
    await A.evaluate('RT.TOLLERANZA=2500'); await B.evaluate('RT.FONDO=800')
    devB = await B.evaluate('ME.dev'); devC = await C.evaluate('ME.dev')
    # B in tasca: dopo FONDO si stacca, la presenza sparisce e A lo toglie dall'elenco
    await B.evaluate(NASCOSTA + '(true)'); await B.wait_for_timeout(1500)
    check('stanze/PIAZZA/p/' + devB not in sh.d, 'in tasca: la presenza sparisce dopo il tempo in background')
    await A.wait_for_function(f"R.members.every(m=>m.id!=={devB!r})", timeout=20000)
    check(True, 'in tasca: gli altri non lo vedono più in piazza')
    # B torna: si riattacca, rimette la presenza e rientra tra i membri
    await B.evaluate(NASCOSTA + '(false)'); await B.wait_for_timeout(2500)
    check('stanze/PIAZZA/p/' + devB in sh.d, 'di ritorno: presenza rimessa')
    await A.wait_for_function(f"R.members.some(m=>m.id==={devB!r})", timeout=20000)
    check(await B.evaluate("ui.err||''") == '', 'di ritorno: nessun messaggio di errore rimasto')
    # un attimo in background (meno di FONDO) non stacca nessuno
    await B.evaluate(NASCOSTA + '(true)'); await B.wait_for_timeout(300); await B.evaluate(NASCOSTA + '(false)'); await B.wait_for_timeout(1200)
    check('stanze/PIAZZA/p/' + devB in sh.d and not await B.evaluate('!!RT.spento'), 'un attimo in background: resta collegato')
    # C chiude la pagina: si stacca subito
    await C.evaluate("dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))"); await C.wait_for_timeout(400)
    check('stanze/PIAZZA/p/' + devC not in sh.d, 'pagina chiusa: presenza tolta subito')
    await A.wait_for_function(f"R.members.every(m=>m.id!=={devC!r})", timeout=20000)
    check(True, 'pagina chiusa: sparisce dall\'elenco')
    for p_ in (A, B): check(not p_.errs, f'nessun errore JS {p_.errs[:1]}')
    for c in (ctxA, ctxB, ctxC): await c.close()

async def sc_piazza_abbandonata(b, srv):
    """Stanza generale: una partita lasciata a metà da chi ha chiuso la pagina non blocca più la stanza; chi arriva dopo può giocare."""
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 31)
    await A.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'&&R.members.length>0", timeout=30000)
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 32)
    await B.wait_for_function("R.mode==='rt'&&R.members.length>=2", timeout=30000); await A.wait_for_timeout(1500)
    await A.evaluate("Prep.launch('briscola',defOpts('briscola'))"); await A.wait_for_timeout(1500)
    check(await B.evaluate("document.querySelector('#votoov.on')!==null"), 'B vede la proposta di A')
    await B.evaluate("Voto.rispondi(true)"); await B.wait_for_timeout(4000)
    check(await A.evaluate('[ui.screen,G&&G.g]') == ['game', 'briscola'] and await B.evaluate('[ui.screen,G&&G.g]') == ['game', 'briscola'], 'la partita parte dalla stanza generale')
    # A e B chiudono la pagina a metà partita: la stanza resta «in partita» con due membri fantasma
    for p_ in (A, B): await p_.evaluate("dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))")
    await A.wait_for_timeout(400); await ctxA.close(); await ctxB.close()
    ctxC, C = await telefono_rt(b, srv, sh, 'Carla', 33)
    await C.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'&&R.doc", timeout=30000)
    check(await C.evaluate("R.doc.phase") == 'play', 'all\'arrivo la stanza ha ancora la partita abbandonata')
    await C.evaluate('RT.TOLLERANZA=2500;RT.ABBANDONO=4000')
    ctxD, D = await telefono_rt(b, srv, sh, 'Dino', 34)
    await D.wait_for_function("R.mode==='rt'&&R.members.length>=2", timeout=30000)
    await C.wait_for_function("R.doc.phase==='lobby'&&R.members.length===2", timeout=30000)
    check(sorted(await C.evaluate('R.members.map(m=>m.name)')) == ['Carla', 'Dino'], 'partita abbandonata chiusa e fantasmi tolti')
    await C.evaluate("Prep.launch('briscola',defOpts('briscola'))"); await C.wait_for_timeout(1500)
    await D.evaluate("Voto.rispondi(true)"); await D.wait_for_timeout(4000)
    check(await C.evaluate('[ui.screen,G&&G.g,G&&G.n]') == ['game', 'briscola', 2] and await D.evaluate('ui.screen') == 'game', 'chi arriva dopo gioca dalla stanza generale')
    for p_ in (C, D): check(not p_.errs, f'nessun errore JS {p_.errs[:1]}')
    for c in (ctxC, ctxD): await c.close()

async def sc_stanze_database(b, srv):
    """Stanze live sul Realtime Database (stub condiviso): ingresso, invito, partita, conflitti, presenza e schermo comune."""
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 1)
    await A.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'&&R.members.length>0", timeout=30000)
    check(await A.evaluate('[R.mode,R.on,R.code]') == ['rt', True, 'PIAZZA'], 'A: entra nella stanza generale sul database')
    devA = await A.evaluate('ME.dev')
    check('stanze/PIAZZA/d' in sh.d and isinstance(sh.d['stanze/PIAZZA/d'].get('j'), str) and sh.d['stanze/PIAZZA/d']['rev'] == 0, 'la stanza è salvata come testo JSON con rev')
    check('stanze/PIAZZA/m/' + devA in sh.d and 'stanze/PIAZZA/p/' + devA in sh.d, 'A ha il documento di membro e la presenza')
    await A.evaluate('RT.TOLLERANZA=2500')
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 2)
    await B.wait_for_function("R.mode==='rt'&&R.members.length>=2", timeout=30000); await A.wait_for_timeout(1200)
    check(await A.evaluate('R.members.length') == 2 and await B.evaluate('R.members.length') == 2, 'A e B si vedono nella stanza generale')
    # stanza privata e invito con il link
    code = await A.evaluate("(async()=>{const c=await createRoom();await joinRoom(c);setRoomUrl(c);return c})()")
    link = await A.evaluate("TV.linkGioco()")
    check(len(code) == 4 and 'room=' + code in link, f'A: stanza privata {code}, link {link.split("/")[-1]}')
    ctxC, C = await telefono_rt(b, srv, sh, 'Carla', 3, '?room=' + code)
    await C.wait_for_function(f"R.mode==='rt'&&R.code==={code!r}&&R.members.length>=2", timeout=30000); await A.wait_for_timeout(1200)
    check(await A.evaluate('R.members.map(m=>m.name).sort()') == ['Ada', 'Carla'], 'C entra dal link e A la vede al tavolo')
    # la stanza non dipende da chi l'ha creata: A esce dalla pagina, C ci resta e B può entrare
    await A.close()
    await B.evaluate(f"(async()=>{{await joinRoom({code!r})}})()"); await B.wait_for_timeout(1500)
    check(await B.evaluate('R.members.length') >= 2, 'B entra nella stanza privata anche se chi l\'ha creata ha chiuso la pagina')
    # partita: parte su entrambi, la mossa passa, e uno stato più vecchio viene rifiutato
    await C.evaluate("startGame('uno')"); await C.wait_for_timeout(3500)
    check(await C.evaluate('[ui.screen,G&&G.g]') == ['game', 'uno'] and await B.evaluate('[ui.screen,G&&G.g]') == ['game', 'uno'], 'la partita parte su entrambi i telefoni')
    rev = await C.evaluate('R.doc.rev')
    await C.evaluate("(async()=>{const r=R.doc.rev;await RT.setRoom(R.code,{...R.doc,rev:r+1});await RT.setRoom(R.code,{...R.doc,rev:r+2})})()"); await C.wait_for_timeout(600); rev = await C.evaluate('R.doc.rev')
    esito = await C.evaluate("RT.setRoom(R.code,{...R.doc,rev:R.doc.rev-1}).then(()=>'scritto',e=>e.code)")
    check(esito == 'conflitto', f'stato più vecchio rifiutato ({esito})')
    esito = await C.evaluate("RT.setRoom(R.code,{...R.doc,rev:R.doc.rev}).then(()=>'scritto',e=>e.code)")
    check(esito == 'conflitto', f'stato con la stessa rev rifiutato ({esito})')
    check(await C.evaluate('R.doc.rev') == rev, 'lo stato resta quello più recente')
    # presenza: B perde la linea in attesa; dopo la tolleranza gli altri la tolgono dall'elenco, al ritorno rientra da sola
    await C.evaluate("SYNC.esegui(R.ref,cur=>({doc:{...cur,phase:'lobby',game:null,s:null,seats:[],rev:cur.rev+1}}))"); await C.wait_for_timeout(1500)
    await C.evaluate('RT.TOLLERANZA=2500')
    await B.evaluate('__rtDrop()'); await B.wait_for_timeout(5200)
    devB = await B.evaluate('ME.dev')
    check('stanze/' + code + '/p/' + devB not in sh.d, 'B: il server ha tolto la sua presenza')
    check('Connessione persa' in (await B.evaluate('ui.err') or ''), 'B: vede «Connessione persa»')
    await C.wait_for_function(f"R.members.every(m=>m.id!=={devB!r})", timeout=20000)
    check('stanze/' + code + '/m/' + devB not in sh.d, 'C: B tolta dall\'elenco dopo la tolleranza')
    await B.evaluate('__rtBack()'); await B.wait_for_timeout(2500)
    check(await B.evaluate("ui.err||''") == '' and 'stanze/' + code + '/p/' + devB in sh.d, 'B: linea tornata, presenza rimessa, messaggio sparito')
    await C.wait_for_function(f"R.members.some(m=>m.id==={devB!r})", timeout=20000)
    check('stanze/' + code + '/m/' + devB in sh.d, 'B: rientra da sola tra i membri')
    # schermo comune: legge la stanza senza sedersi
    n_membri = len([k for k in sh.d if k.startswith('stanze/' + code + '/m/')])
    ctxT, T = await telefono_rt(b, srv, sh, '', 4, '?tv=' + code)
    await T.wait_for_function("ui.tv&&R.mode==='rt'&&R.doc", timeout=30000)
    check(await T.evaluate('[ui.tv,R.mode,R.code]') == [True, 'rt', code], 'TV: collegata alla stanza dal database')
    check(len([k for k in sh.d if k.startswith('stanze/' + code + '/m/')]) == n_membri, 'TV: non occupa un posto')
    ctxF, F = await telefono_rt(b, srv, sh, 'Fabio', 7, '')
    check(await F.evaluate('R.mode') == 'rt', 'predefinito: senza parametri si usa il database')
    ctxE, E = await telefono_rt(b, srv, sh, 'Elsa', 6, '', rt=False, wait=6000)
    await E.wait_for_function("R.net==='off'", timeout=60000)  # 3 tentativi con pause prima di dichiarare Offline
    check(await E.evaluate('[R.mode,R.on,R.net]') == [None, False, 'off'], 'database irraggiungibile: Offline, nessun ripiego silenzioso su altri trasporti')
    check(await E.evaluate("document.querySelector('button.hm-st.off[data-a=retrynet]')!==null"), 'database irraggiungibile: pulsante per riprovare')
    for p in (B, C, T, E, F): check(not p.errs, f'nessun errore JS {p.errs[:1]}')
    for c in (ctxB, ctxC, ctxT, ctxE, ctxF): await c.close()
    await ctxA.close()

async def sc_schermo_tutti_i_giochi(b, srv):
    # lo schermo comune non ha posti: ogni gioco deve disegnarsi senza errori e senza mostrare una mano
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500)
    ids = await pg.evaluate('GAMES.map(g=>g.id)')
    for gid in ids:
        r = await pg.evaluate("""async(gid)=>{const g=GAMES.find(x=>x.id===gid);let n=1;while(n<=12&&!g.ok(n))n++;
          const S=Array.from({length:n},(_,i)=>({dev:'altro'+i,k:'m',name:'G'+i}));ui.tv=true;
          await startGame(gid,S);await Q;await new Promise(r=>setTimeout(r,500));
          const app=document.getElementById('app');
          return{g:G&&G.g,len:app.innerHTML.length,mano:document.querySelectorAll('#hand .card:not(.back)').length,local:local().length,sc:ui.screen}}""", gid)
        check(r['g'] == gid and r['len'] > 200 and r['mano'] == 0 and r['local'] == 0, f'{gid}: disegnato senza mano ({r["len"]} byte)')
        await pg.evaluate("(()=>{G=null;ui.screen='room';R.offSeats=null})()")
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_schermo_tavoli(b, srv):
    # i giochi senza scena 3D hanno un tavolo TV dedicato (app/24y-tv-tavoli.js): posti, niente mani, niente scroll, fine partita
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500); await pg.set_viewport_size({'width': 1920, 'height': 1080})
    for gid, n in [('briscola', 4), ('scopa', 2), ('burraco', 4), ('machiavelli', 3), ('uno', 6), ('perudo', 5), ('gang', 4), ('mind', 3), ('mindx', 2),
                   ('harvest', 3), ('saboteur', 7), ('kittens', 8), ('pets', 4), ('trono', 3)]:
        r = await pg.evaluate("""async(a)=>{const[gid,n]=a;const S=Array.from({length:n},(_,i)=>({dev:'altro'+i,k:'m',name:'G'+i}));ui.tv=true;document.documentElement.dataset.tv='1';
          await startGame(gid,S);await Q;await new Promise(r=>setTimeout(r,300));ui.anim=false;render();
          const d=document.documentElement,txt=document.querySelector('.tv3').innerText;
          return{pg:!!document.querySelector('.tvk-pg'),posti:document.querySelectorAll('.tvk-seat').length,tv3:d.dataset.tv3,
            scroll:d.scrollWidth<=innerWidth&&d.scrollHeight<=innerHeight,mano:document.querySelectorAll('#hand .card,.handbox .card').length,
            bad:/undefined|NaN|null/.test(txt)}}""", [gid, n])
        check(r['pg'] and r['posti'] == n and r['tv3'] == '1', f'{gid} TV: tavolo dedicato con {n} posti ({r})')
        check(r['scroll'] and r['mano'] == 0 and not r['bad'], f'{gid} TV: niente scroll, niente mani, niente testi vuoti ({r})')
        fine = await pg.evaluate("""(()=>{const s=JSON.parse(JSON.stringify(G));s.over={win:0,winners:[0],wins:[0],tie:[0],scores:s.names.map(()=>1),vaults:3,alarms:0,lvl:1,reason:'prova',txt:'prova'};
          G=s;render();return!!document.querySelector('.tv3-end')&&!/undefined|NaN/.test(document.querySelector('.tv3-end').innerText)})()""")
        check(fine, f'{gid} TV: schermata di fine partita')
        await pg.evaluate("(()=>{G=null;ui.screen='room';R.offSeats=null;render()})()")
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_impostazioni_android(b, srv):
    # da Android (fuori dall'app) le impostazioni offrono l'APK; dentro l'app (?app=android) no; le pagine della barra coprono tutto lo schermo
    ua = "Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'});"
    for q, atteso in (('', True), ('?app=android', False)):
        ctx = await new_context(b, srv.port, extra_init=ua); pg = await page(ctx, srv.url + q, 2500); await pg.set_viewport_size({'width': 412, 'height': 915})
        await pg.evaluate("(()=>{document.querySelector('#plancia [data-v=giochi]').click()})()"); await pg.wait_for_timeout(400)
        await pg.evaluate("(()=>{document.querySelector('#plancia [data-v=profilo]').click()})()"); await pg.wait_for_timeout(500)
        r = await pg.evaluate("""(()=>{const a=document.querySelector('.modal a.apkdl'),m=document.querySelector('.modal').getBoundingClientRect(),
          vis=[...document.querySelectorAll('#app>:not(.modal)')].every(e=>getComputedStyle(e).visibility==='hidden');
          return[!!a,a?a.getAttribute('href'):'',Math.round(m.bottom)===innerHeight,vis]})()""")
        check(r[0] == atteso and (not atteso or r[1] == '/taverna.apk'), f'APK in impostazioni {"da Android" if atteso else "dentro l app"}: {r[:2]}')
        check(r[2] and r[3], f'impostazioni a tutto schermo, pagina di sotto nascosta ({r[2:]})')
        check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_mani_nello_schermo(b, srv):
    # in ogni gioco la mano (anche piena, 12 carte) sta dentro lo schermo del telefono, sui telefoni stretti e larghi
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500)
    ids = await pg.evaluate("GAMES.map(g=>g.id)")
    for w, h in ((360, 740), (412, 915)):
        await pg.set_viewport_size({'width': w, 'height': h})
        for gid in ids:
            m = await pg.evaluate("""async(gid)=>{const g=GAMES.find(x=>x.id===gid),n=g.ok(1)?1:g.ok(3)?3:g.ok(4)?4:2;
              const S=[{dev:ME.dev,k:'m',name:'Angelo'},...Array.from({length:n-1},(_,i)=>({dev:'altro'+i,k:'m',name:'G'+i}))];
              localStorage.setItem('rg-intro','1');await startGame(gid,S);await Q;
              {const b=document.querySelector('[data-a=rlstart]');if(b){b.click();await Q;await new Promise(r=>setTimeout(r,300))}}
              if(G&&Array.isArray(G.hands)&&Array.isArray(G.hands[0])){const s=JSON.parse(JSON.stringify(G)),src=s.deck||s.stock||s.res||null;
                if(Array.isArray(src)){while(s.hands[0].length<12&&src.length)s.hands[0].push(src.pop());G=s}}
              ui.story=null;ui.anim=false;render();await new Promise(r=>setTimeout(r,250));
              const W=innerWidth;let fuori=0;
              document.querySelectorAll('#hand .slot,.fanrow > *').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();fuori=Math.max(fuori,-r.left,r.right-W)});
              G=null;ui.screen='room';R.offSeats=null;render();return Math.round(fuori)}""", gid)
            check(m <= 1, f'{gid} a {w}px: la mano sta nello schermo (sporge di {m}px)')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def fermo(pg, js, ms=1200, massimo=20000):
    # aspetta che un valore della pagina non cambi per ms (gli echi dell'ingresso in stanza arrivano a distanza variabile)
    prima, da, fine = await pg.evaluate(js), time.time(), time.time() + massimo / 1000
    while time.time() < fine and (time.time() - da) * 1000 < ms:
        await pg.wait_for_timeout(150); ora = await pg.evaluate(js)
        if ora != prima: prima, da = ora, time.time()

async def finche(pg, cond, massimo=20000):
    # aspetta una condizione sull'archivio condiviso (lato Python); chi chiama controlla poi con check
    fine = time.time() + massimo / 1000
    while not cond() and time.time() < fine: await pg.wait_for_timeout(100)
    return cond()

async def aspetta(pg, js, massimo=20000):
    # come wait_for_function, ma se il tempo scade lascia fallire il check che segue, con il suo messaggio
    try: await pg.wait_for_function(js, timeout=massimo)
    except Exception: pass

async def foto_el(pg, sel):
    # ritaglio della pagina sull'elemento: lo screenshot del solo elemento aspetta che sia «fermo» e nel pannello, che si ridisegna, può non esserlo mai
    await pg.wait_for_timeout(300)
    r = await pg.evaluate("s=>{const q=document.querySelector(s);q.scrollIntoView({block:'nearest'});const b=q.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height}}", sel)
    return await pg.screenshot(clip=r, animations='disabled')

def leggi_qr(png):
    import cv2, numpy as np
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_GRAYSCALE)
    img = cv2.copyMakeBorder(img, 30, 30, 30, 30, cv2.BORDER_CONSTANT, value=255)
    # il lettore di OpenCV ogni tanto non aggancia un QR buono (dipende dal codice stanza, casuale): si riprova ingrandito e con il secondo lettore
    for det in (cv2.QRCodeDetector(), cv2.QRCodeDetectorAruco()):
        for k in (1, 2, 0.75, 1.5):
            testo = det.detectAndDecode(cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST))[0]
            if testo: return testo
    return ''

async def sc_schermo_comune(b, srv):
    sh = Shared()
    ctxA, A = await telefono(b, srv, sh, 'Ada', 1)
    await A.evaluate("(()=>{ui.cfg=true;render()})()"); await A.click('.modal [data-a=dist]'); await A.click('[data-a=distnew]')
    await A.wait_for_function("R.mode==='fs'&&R.code&&R.members.length>0", timeout=30000)
    code = await A.evaluate('R.code')
    ctxB, B = await telefono(b, srv, sh, 'Bruno', 2, '?dist=' + code)
    await B.wait_for_function("R.mode==='fs'&&R.members.length>0", timeout=30000)
    # il telefono propone il link dello schermo comune, con un QR leggibile
    await A.evaluate("(()=>{ui.cfg=true;ui.dist=false;render()})()"); await A.click('.modal [data-a=tvm]'); await A.wait_for_timeout(300)
    link = await A.evaluate('TV.linkSchermo()')
    check(link.endswith('?tv=' + code), f'link schermo {link}')
    check(leggi_qr(await foto_el(A, '.tvm-qr svg')) == link, 'il QR del telefono contiene il link dello schermo')
    # la TV apre il link (quando i due telefoni hanno finito di scrivere il loro ingresso)
    await finche(A, lambda: len([k for k in sh.d if '/membri/' in k and code in k]) == 2); await fermo(A, 'window.__w.length'); await fermo(B, 'window.__w.length')
    prima = {k: str(v) for k, v in sh.d.items()}
    ctxT = await new_context(b, srv.port, name=None, shared=sh, extra_init="localStorage.setItem('__stubseq','9');")
    await ctxT.add_init_script("")
    T = await page(ctxT, srv.url + '?tv=' + code, 2000); await T.set_viewport_size({'width': 1920, 'height': 1080})
    await T.wait_for_function("R.mode==='fs'&&R.code&&ui.tv", timeout=30000); await T.wait_for_timeout(1500); await aspetta(T, "ui.screen==='tv'")
    check(await T.evaluate('[ui.screen,document.documentElement.dataset.tv]') == ['tv', '1'], 'TV: modalità schermo, in attesa del gioco')
    check({k: str(v) for k, v in sh.d.items() if k.startswith('partite/' + code)} == {k: v for k, v in prima.items() if k.startswith('partite/' + code)}, 'TV: non ha scritto nulla (nessun posto, nessun membro)')
    check(len([k for k in sh.d if '/membri/' in k and code in k]) == 2, 'TV: i membri restano due')
    inv = await T.evaluate('Dist.invito(R.code)')
    check(leggi_qr(await foto_el(T, '.tvp-qr svg')) == inv, f'TV: il QR del pannello invita al tavolo {inv}')
    await aspetta(T, "document.querySelectorAll('.tvp-pl li').length===2")
    nomi = await T.eval_on_selector_all('.tvp-pl li', 'e=>e.map(x=>x.textContent.replace("▶",""))')
    check(sorted(nomi) == ['Ada', 'Bruno'], f'TV: giocatori in attesa {nomi}')
    # si avvia Uno dal telefono: la TV passa al tavolo
    await A.evaluate("startGame('uno')"); await T.wait_for_function("ui.screen==='game'&&G&&G.g==='uno'", timeout=20000); await T.wait_for_timeout(800)
    check(await T.evaluate('local().length') == 0 and await T.evaluate('document.querySelectorAll("#hand .card:not(.back)").length') == 0, 'TV: nessuna mano a vista')
    await aspetta(T, "document.querySelectorAll('.tvp-pl li.on').length===1")
    on = await T.eval_on_selector_all('.tvp-pl li.on', 'e=>e.map(x=>x.textContent.replace("▶",""))')
    tur = sh.d['partite/' + code]['turno'][0]; nome_t = 'Ada' if tur == 'u-1' else 'Bruno'
    check(on == [nome_t], f'TV: freccia sul giocatore di turno {on} (turno di {nome_t})')
    check('Ultima Carta' in await T.inner_text('#tvpanel'), 'TV: pannello con il nome del gioco')
    # il turno passa: la freccia si sposta
    att, altro_nome = (A, 'Bruno') if tur == 'u-1' else (B, 'Ada'); uid_altro = 'u-2' if tur == 'u-1' else 'u-1'
    for _ in range(6):  # pesca e, se serve, passa: ogni mossa parte solo quando la precedente è arrivata
        await aspetta(att, "!ui.anim&&!ui.busy")
        if sh.d['partite/' + code]['turno'] == [uid_altro]: break
        doc = str(sh.d['partite/' + code]); ev = await att.evaluate('G.evn'); await att.evaluate("(async()=>{if(myTurn())await dispatch({t:G.phase==='pass'?'pass':'draw'})})()")
        await aspetta(att, f'G.evn>{ev}', 8000); await finche(att, lambda: str(sh.d['partite/' + code]) != doc, 8000)
    await aspetta(T, f"(e=>e.length===1&&e[0].textContent.includes({altro_nome!r}))(document.querySelectorAll('.tvp-pl li.on'))")
    on = await T.eval_on_selector_all('.tvp-pl li.on', 'e=>e.map(x=>x.textContent.replace("▶",""))')
    check(on == [altro_nome], f'TV: dopo la mossa la freccia passa a {altro_nome} {on}')
    # layout da TV: pannello a sinistra, tavolo a destra, tutto dentro lo schermo
    geo = await T.evaluate("(()=>{const p=document.getElementById('tvpanel').getBoundingClientRect(),a=document.getElementById('app').getBoundingClientRect();return[Math.round(p.right),Math.round(a.left),document.documentElement.scrollWidth<=innerWidth]})()")
    check(geo[0] <= geo[1] + 2 and geo[2], f'TV: pannello e tavolo non si sovrappongono {geo}')
    for p_ in (A, B, T): check(not p_.errs, f'nessun errore JS {p_.errs[:1]}')
    await T.screenshot(path='/tmp/claude-0/tv-finale.png')
    # tavolo eliminato: la TV lo dice e riprova, senza errori
    A.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await A.evaluate("Dist.act('dist')"); await A.wait_for_timeout(600); await A.click(f'[data-a=distdel][data-v="{code}"]'); await aspetta(T, "ui.screen==='tv'&&!!ui.err")
    check(await T.evaluate('[ui.screen,!!ui.err]') == ['tv', True], 'TV: tavolo eliminato, torna in attesa con un avviso')
    for c in (ctxA, ctxB, ctxT): await c.close()

async def sc_schermo_regicide(b, srv):
    # lo schermo comune ha una vista propria per Regicide: boss grande, giocatori, cronaca, nessuna mano, schermata finale
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500); await pg.set_viewport_size({'width': 1920, 'height': 1080})
    await pg.evaluate("""async()=>{ui.tv=true;document.documentElement.dataset.tv='1';localStorage.setItem('rg-intro','1');
      await startGame('regicide',[{dev:'a',k:'m',name:'Ada'},{dev:'b',k:'m',name:'Bruno'}]);await Q;await new Promise(r=>setTimeout(r,1500))}""")
    check(await pg.query_selector('.rtv') is not None, 'Regicide TV: vista dedicata')
    d3 = await pg.evaluate("document.documentElement.dataset.rtv3==='1'")  # con WebGL il tavolo è 3D: boss e percorso stanno nella scena
    check(d3 or await pg.evaluate("document.querySelectorAll('.rtv .card:not(.back)').length") == 1, 'Regicide TV: solo il boss, nessuna mano')
    check(await pg.evaluate("document.querySelectorAll('.rtv-pl li').length") == 2 and 'carte' in await pg.inner_text('.rtv-pl'), 'Regicide TV: giocatori con numero di carte')
    check(d3 or await pg.evaluate("document.querySelectorAll('.rtv-path span').length") == 12 and await pg.evaluate("document.querySelectorAll('.rtv-path .now').length") == 1, 'Regicide TV: percorso di 12 nemici con quello attuale')
    # il percorso non svela i semi dei nemici futuri
    check(d3 or await pg.evaluate("[...document.querySelectorAll('.rtv-path .next')].every(e=>/^[JQK]$/.test(e.textContent))"), 'Regicide TV: semi dei nemici futuri nascosti')
    check(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight"), 'Regicide TV: niente scroll a 1920x1080')
    await pg.evaluate("(()=>{const s=JSON.parse(JSON.stringify(G));s.over={win:true};G=s;render()})()"); await pg.wait_for_timeout(400)
    check('Regicidio compiuto' in await pg.inner_text('.rtv-end'), 'Regicide TV: schermata di vittoria')
    await pg.evaluate("(()=>{const s=JSON.parse(JSON.stringify(G));s.over={win:false,reason:'Ada deve scartare 9'};G=s;render()})()"); await pg.wait_for_timeout(400)
    check('Il regno è perduto' in await pg.inner_text('.rtv-end') and 'Ada deve scartare 9' in await pg.inner_text('.rtv-end'), 'Regicide TV: schermata di sconfitta con il motivo')
async def sc_stato_connessione(b, srv):
    # senza rete la Taverna dice «Connessione…» finché prova, poi «Offline» cliccabile che rilancia la ricerca
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 300)
    st0 = await pg.evaluate("document.querySelector('.hm-st')?.textContent||''")
    check('Connessione' in st0 or 'Offline' in st0, f'stato iniziale: {st0!r}')
    await pg.wait_for_function("R.net==='off'", timeout=60000); await pg.wait_for_timeout(300)
    check(await pg.query_selector('button.hm-st.off[data-a=retrynet]') is not None, 'offline: pulsante per riprovare nella Taverna')
    await pg.click('button.hm-st.off'); await pg.wait_for_timeout(100)
    check(await pg.evaluate("R.net")=='prova' or await pg.evaluate("R.net")=='off', 'riprova: la ricerca riparte')
    await pg.wait_for_function("R.net==='off'", timeout=60000)
    # tornata la rete, da Offline si riprova da soli (senza toccare il pulsante)
    check(await pg.evaluate("(()=>{dispatchEvent(new Event('online'));return R.net})()") == 'prova', 'evento «online»: la ricerca riparte da sola')
    await pg.wait_for_function("R.net==='off'", timeout=60000)
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_schermo_condividi(b, srv):
    # dal telefono il link dello schermo comune si invia a un altro dispositivo con il foglio di condivisione
    ctx = await new_context(b, srv.port, extra_init="window.__sh=[];navigator.share=async d=>{window.__sh.push(d)};"); pg = await page(ctx, srv.url, 2500)
    await pg.evaluate("(()=>{R.on=true;R.code='ABCD';R.mode='rt';ui.tvm=true;render()})()"); await pg.wait_for_timeout(300)
    check(await pg.query_selector('.modal [data-a=tvshare]') is not None, 'Schermo comune: pulsante «Invia il link al PC o alla TV»')
    check('Trasmetti scheda' in await pg.inner_text('.modal'), 'Schermo comune: istruzioni per il Chromecast da PC')
    await pg.click('.modal [data-a=tvshare]'); await pg.wait_for_timeout(300)
    inviato = await pg.evaluate("window.__sh")
    check(len(inviato) == 1 and '?tv=ABCD' in inviato[0]['url'], f'condivide il link dello schermo {inviato}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_schermo_cast(b, srv):
    # Chromecast: il telefono carica l'SDK Cast, avvia la sessione e manda il codice; il ricevitore apre lo schermo comune
    sdk = ("window.__msg=[];window.cast={framework:{AutoJoinPolicy:{},CastContext:{getInstance:()=>{const c={sess:null,"
           "setOptions(o){window.__opt=o},requestSession:async()=>{c.sess={sendMessage:async(ns,m)=>{window.__msg.push([ns,m])}};return null},"
           "getCurrentSession:()=>c.sess,endCurrentSession(){c.sess=null}};window.__cx=window.__cx||c;return window.__cx}}}};"
           "window.chrome={cast:{AutoJoinPolicy:{ORIGIN_SCOPED:'origin_scoped'}}};setTimeout(()=>window.__onGCastApiAvailable&&window.__onGCastApiAvailable(true),10);")
    ctx = await new_context(b, srv.port, extra_init="localStorage.setItem('rg-castid','ABC12345');")
    await ctx.route('https://www.gstatic.com/cv/js/sender/v1/cast_sender.js*', lambda r: r.fulfill(content_type='text/javascript', body=sdk))
    pg = await page(ctx, srv.url, 2500)
    await pg.evaluate("(()=>{R.on=true;R.code='ABCD';R.mode='rt';ui.tvm=true;render()})()"); await pg.wait_for_timeout(300)
    # il pulsante dipende da https e Chrome: in prova lo si forza
    visibile = await pg.evaluate("TV.castId()")
    check(visibile == 'ABC12345', f'ID Cast letto dal telefono {visibile}')
    await pg.evaluate("(()=>{TV.puoiCast=()=>true;render()})()"); await pg.wait_for_timeout(200)
    check(await pg.query_selector('.modal [data-a=tvcast]') is not None, 'Schermo comune: pulsante «Trasmetti al Chromecast»')
    await pg.click('.modal [data-a=tvcast]'); await pg.wait_for_timeout(600)
    msg = await pg.evaluate("window.__msg"); opt = await pg.evaluate("window.__opt")
    check(len(msg) == 1 and msg[0][0] == 'urn:x-cast:app.web.latavernadeigiochi' and msg[0][1]['code'] == 'ABCD', f'manda il codice al ricevitore {msg}')
    check(opt and opt['receiverApplicationId'] == 'ABC12345', f'usa l\'ID dell\'app {opt}')
    await pg.click('.modal [data-a=tvcastx]'); await pg.wait_for_timeout(200)
    check(await pg.evaluate("TV.inCast()") is False, 'la trasmissione si interrompe')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()
    # ricevitore: riceve il codice e apre lo schermo comune a tutto schermo (da browser, senza Cast)
    ctx = await new_context(b, srv.port); pg = await ctx.new_page()
    await pg.goto(f'{srv.url.split("?")[0].rstrip("/")}/receiver.html?tv=abcd'); await pg.wait_for_timeout(500)
    src = await pg.evaluate("document.getElementById('f').getAttribute('src')")
    check(src == '/?tv=ABCD', f'il ricevitore apre lo schermo comune {src}')
    await pg.goto(f'{srv.url.split("?")[0].rstrip("/")}/receiver.html?tv=%3Cx%3E'); await pg.wait_for_timeout(300)
    check(await pg.evaluate("document.getElementById('f').hidden") is True, 'codice non valido: il ricevitore non apre nulla'); await ctx.close()

async def sc_mosse_simultanee(b, srv):
    """Due telefoni nella stessa stanza sul Realtime Database: «Pronto» in contemporanea (The Mind), doppio tocco a turni e riallineamento."""
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 1)
    await A.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'&&R.members.length>0", timeout=30000)
    code = await A.evaluate("(async()=>{const c=await createRoom();await joinRoom(c);setRoomUrl(c);return c})()")
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 2, '?room=' + code)
    await B.wait_for_function(f"R.mode==='rt'&&R.code==={code!r}&&R.members.length>=2", timeout=30000)
    await A.wait_for_function("R.members.length>=2", timeout=15000)
    # 1) The Mind: tutti toccano «Pronto» nello stesso istante, nessuno deve andare perso
    await A.evaluate("startGame('mind')")
    for p in (A, B): await p.wait_for_function("ui.screen==='game'&&G&&G.g==='mind'", timeout=20000)
    await A.wait_for_timeout(2500)
    rev0 = await A.evaluate('R.doc.rev')
    await asyncio.gather(A.evaluate("dispatch({t:'ready'})"), B.evaluate("dispatch({t:'ready'})"))
    await A.wait_for_timeout(2500)
    check(await A.evaluate('G.phase') == 'play' and await B.evaluate('G.phase') == 'play', 'Mind: i due «Pronto» simultanei sono arrivati entrambi, la partita è partita')
    check(await A.evaluate('R.doc.rev') == rev0 + 2, f'Mind: rev +2 sulla stanza ({rev0} -> {await A.evaluate("R.doc.rev")})')
    check(await A.evaluate('JSON.stringify(G)') == await B.evaluate('JSON.stringify(G)'), 'Mind: i due telefoni hanno lo stesso stato')
    # 2) gioco a turni: doppio tocco di chi ha il turno, la seconda mossa parte dallo stesso stato e deve essere rifiutata
    await A.evaluate("toLobby()")
    for p in (A, B): await p.wait_for_function("ui.screen==='room'", timeout=20000)
    await A.evaluate("startGame('briscola')")
    for p in (A, B): await p.wait_for_function("ui.screen==='game'&&G&&G.g==='briscola'", timeout=20000)
    await A.wait_for_timeout(3500)
    att = A if await A.evaluate('isMine(G.cur)') else B
    altro = B if att is A else A
    rev1 = await att.evaluate('R.doc.rev')
    err = await att.evaluate("""(async()=>{const h=G.hands[G.cur].slice();const p1=dispatch({t:'play',c:h[0]});ui.busy=false;ui.anim=false;
      const p2=dispatch({t:'play',c:h[1]});await Promise.all([p1,p2]);await new Promise(r=>setTimeout(r,1500));return ui.err})()""")
    await A.wait_for_timeout(1500)
    check('Un altro telefono' in (err or ''), f'doppio tocco: la seconda mossa è rifiutata con messaggio ({err!r})')
    check(await att.evaluate('R.doc.rev') == rev1 + 1 and await altro.evaluate('R.doc.rev') == rev1 + 1, 'doppio tocco: rev +1, una sola mossa salvata')
    check(await att.evaluate('G.trick.length') == 1 and await altro.evaluate('G.trick.length') == 1, 'doppio tocco: una sola carta sul tavolo, su entrambi')
    check(await A.evaluate('JSON.stringify(G)') == await B.evaluate('JSON.stringify(G)'), 'doppio tocco: dopo il riallineamento i due telefoni sono identici')
    check(await att.evaluate('R.grev') == rev1 + 1, 'la versione di base della prossima mossa è quella nuova')
    check(not A.errs and not B.errs, f'nessun errore JS {A.errs[:1]} {B.errs[:1]}')
    await ctxA.close(); await ctxB.close()

async def sc_posizioni_separate(b, srv):
    """Camminare scrive solo il nodo pos/: l'altro telefono vede la posizione senza che i membri cambino né la pagina si ridisegni."""
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 1)
    await A.wait_for_function("R.mode==='rt'&&R.code==='PIAZZA'&&R.members.length>0", timeout=30000)
    code = await A.evaluate("(async()=>{const c=await createRoom();await joinRoom(c);setRoomUrl(c);return c})()")
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 2, '?room=' + code)
    await B.wait_for_function(f"R.mode==='rt'&&R.code==={code!r}&&R.members.length>=2", timeout=30000)
    await A.wait_for_function("R.members.length>=2", timeout=15000)
    await B.evaluate("window.__rn=0;const _r=render;render=function(){window.__rn++;return _r.apply(this,arguments)}")
    # 7,2 s dopo l'ingresso di un membro la pagina si ridisegna per togliere i fumetti (tvLater): non c'entra con le posizioni, e sotto carico cadeva proprio qui
    await fermo(B, 'window.__rn'); await B.evaluate('clearTimeout(tvT)')
    n0 = await B.evaluate('window.__rn')
    for i in range(6):
        await A.evaluate(f"R.mine.pos3={{a:'loc',x:{i}.5,z:2,sit:false,t:Date.now()}};savePos()")
        await A.wait_for_timeout(150)
    await B.wait_for_function("(R.members.find(m=>m.id!==ME.dev)||{}).pos3&&R.members.find(m=>m.id!==ME.dev).pos3.x===5.5", timeout=10000)
    check(await B.evaluate('window.__rn') == n0, f'6 spostamenti: nessun render sull\'altro telefono ({n0} -> {await B.evaluate("window.__rn")})')
    check(await B.evaluate("R.pos[R.members.find(m=>m.id!==ME.dev).id].x") == 5.5, 'la posizione arriva dal nodo pos/')
    check(not A.errs and not B.errs, f'nessun errore JS {A.errs[:1]} {B.errs[:1]}')
    await ctxA.close(); await ctxB.close()

async def sc_errori_globali(b, srv):
    """Gestore globale: errori e promesse rifiutate vengono annotati (con limite di frequenza) senza rompere la pagina."""
    ctx = await new_context(b, srv.port); pg = await vendor_pg(ctx, srv.url, 3000)
    await pg.evaluate("Promise.reject(new Error('prova-promessa'));setTimeout(()=>{throw new Error('prova-finestra')},0)")
    await pg.evaluate("for(let i=0;i<20;i++)ERR.n(new Error('ripetuto'),'t')")
    await pg.wait_for_timeout(500)
    m = await pg.evaluate("ERR.b.map(x=>x.m)")
    check('prova-promessa' in m and 'prova-finestra' in m, f'errori globali annotati {m}')
    check(m.count('ripetuto') == 1, 'stesso errore ripetuto: una sola voce in 2 s')
    check('prova-finestra' in (await pg.evaluate("localStorage.getItem('rg-err')")), 'gli ultimi errori restano in rg-err')
    check(len(await pg.inner_html('#app')) > 300, 'la pagina resta viva')
    await ctx.close()

async def sc_modale_unica(b, srv):
    """Una sola finestra aperta alla volta (ui.modal), con i vecchi flag che continuano a funzionare."""
    ctx = await new_context(b, srv.port); pg = await vendor_pg(ctx, srv.url, 3000)
    r = await pg.evaluate("""(()=>{const o=[];ui.cfg=true;o.push(ui.modal);ui.shop=true;o.push(ui.modal+'/'+ui.cfg);ui.cfg=false;o.push(ui.modal);
      ui.acc='top';o.push(ui.modal+'/'+ui.acc+'/'+ui.shop);ui.cfg=ui.acc=ui.shop=ui.oste=ui.dist=ui.tvm=false;o.push(String(ui.modal));
      ui.tvm=true;ui.tvm=false;ui.amici=true;o.push(ui.modal);ui.amici=false;o.push(String(ui.modal));return o})()""")
    check(r == ['cfg', 'shop/false', 'shop', 'top/top/false', 'null', 'amici', 'null'], f'finestre esclusive {r}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_font_locali(b, srv):
    """I caratteri vengono dal sito stesso (assets/fonts): nessuna richiesta a Google e i font si caricano davvero."""
    ctx = await new_context(b, srv.port); pg = await ctx.new_page(); ext = []; woff = []
    pg.on('request', lambda r: ext.append(r.url) if 'googleapis' in r.url or 'fonts.gstatic' in r.url else None)
    pg.on('response', lambda r: woff.append(r.status) if '/assets/fonts/' in r.url else None)
    await pg.goto(srv.url); await pg.wait_for_timeout(3000)
    ok = await pg.evaluate("""(async()=>{await Promise.all(['700 16px "Alegreya SC"','500 16px "Alegreya Sans"','16px Silkscreen'].map(f=>document.fonts.load(f,'àèé')));
      return ['700 16px "Alegreya SC"','500 16px "Alegreya Sans"','16px Silkscreen'].every(f=>document.fonts.check(f,'àèé'))})()""")
    check(not ext, f'nessuna richiesta a Google Fonts {ext[:2]}')
    check(ok and woff and all(x == 200 for x in woff), f'font locali caricati ({len(woff)} file)')
    await ctx.close()

async def sc_errori_nel_database(b, srv):
    """Un errore con la rete pronta finisce anche nel nodo errori/, con limite di frequenza."""
    sh = Shared()
    ctx, A = await telefono_rt(b, srv, sh, 'Ada', 1)
    await A.wait_for_function("R.mode==='rt'&&RT.on", timeout=30000)
    await A.evaluate("for(let i=0;i<5;i++)ERR.n(new Error('guasto '+i),'prova')")
    await A.wait_for_timeout(800)
    w = await A.evaluate("__rt.w.filter(x=>x[1].startsWith('errori/')).length")
    check(w == 1, f'5 errori ravvicinati: una sola scrittura in errori/ ({w})')
    check(not A.errs, f'nessun errore JS {A.errs[:1]}'); await ctx.close()

async def sc_catan_tocchi(b, srv):
    """Catan: la preparazione e il primo tiro si giocano con tocchi veri sulla plancia. Lo scenario controlla anche che ogni bersaglio (cerchi degli incroci,
    linee delle strade) sia davvero l'elemento colpito: una classe CSS in comune con la TV (.ctv, pointer-events:none) rendeva le colonie intoccabili.
    Un tocco mostra l'anteprima, la conferma (o un secondo tocco) invia la mossa."""
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500)
    await pg.evaluate("async()=>{await startGame('catan',[{dev:ME.dev,name:'G1'},{dev:ME.dev,name:'G2'},{dev:ME.dev,name:'G3'}],{x:'base'});await Q;await new Promise(r=>setTimeout(r,800))}")
    colpo = """()=>{const t=Array.from(document.querySelectorAll('[data-a=ctg]'));
      const pt=e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return{x,y,ok:h===e||e.contains(h)||(!!h&&h.getAttribute('data-v')===e.getAttribute('data-v'))}};
      return{n:t.length,ko:t.filter(e=>!pt(e).ok).length,mid:t.length?pt(t[Math.floor(t.length/2)]):null}}"""
    for passo in range(12):
        if await pg.evaluate('G.phase') != 'setup': break
        r = await pg.evaluate(colpo)
        if not check(r['n'] > 0 and r['ko'] == 0, f"preparazione, passo {passo}: {r['n']} bersagli, tutti colpibili ({r['ko']} coperti)"): break
        e0 = await pg.evaluate('G.evn')
        await pg.mouse.click(r['mid']['x'], r['mid']['y']); await pg.wait_for_timeout(120)
        if not check(await pg.evaluate(f"G.evn==={e0}&&document.querySelectorAll('.ctg.dove').length===1&&!!document.querySelector('[data-conferma]')"), f'preparazione, passo {passo}: il tocco mostra l\'anteprima e non invia nulla'): break
        if passo % 2: await pg.mouse.click(r['mid']['x'], r['mid']['y'])
        else: await pg.locator('[data-conferma]').click(timeout=4000)
        await pg.wait_for_timeout(700)
        if not check(await pg.evaluate('G.evn') > e0, f'preparazione, passo {passo}: la conferma posa il pezzo'): break
    check(await pg.evaluate('G.phase') == 'roll', 'la preparazione (6 colonie e 6 strade) finisce con i tocchi e si passa ai dadi')
    await pg.locator('[data-a=croll]').click(timeout=4000); await pg.wait_for_timeout(900)
    check(await pg.evaluate('!!G.dice'), 'il bottone «Tira i dadi» tira i dadi')
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def arriva(pg, cond, ms=3000):
    """Vero se la condizione si avvera entro ms (per ciò che resta sullo schermo solo un momento)."""
    try: await pg.wait_for_function(cond, timeout=ms); return True
    except Exception: return False

async def sc_catan_isola(b, srv):
    """Coloni: l'isola 3D parte, sta sotto la plancia, i coloni ci sono e i bersagli restano toccabili.
    Isola sempre uguale (seme fisso): su una a caso una colonia può toccare solo il deserto, e allora non manda nessuno a lavorare."""
    ctx = await new_context(b, srv.port, name='Anna', extra_init="localStorage.setItem('rg-isola','si');"); pg = await page(ctx, srv.url, 2500)
    st = await pg.evaluate("""(()=>{let k=7;CATAN.setRnd(()=>(k=k*16807%2147483647)/2147483647);let g=CATAN.newGame(4,['Anna','Bruno','Carla','Dario'],{x:'base'});CATAN.setRnd(Math.random);while(g.phase==='setup'){const m=CATAN.moves(g,g.cur);g=CATAN.act(g,{...m[0],seat:g.cur}).s}g.phase='main';g.dice=[2,3];const r=g.res[g.cur];CATAN.RES.forEach(q=>{g.bank[q]-=4;r[q]+=4});g.g='catan';g.gid='isola';return{s:g,io:g.cur,opts:{}}})()""")
    await pg.evaluate(viste.APRI, st); await pg.wait_for_function('C3D.attivo||C3D.fallito', timeout=90000)
    r = await pg.evaluate("({attiva:C3D.attivo,tela:!!document.querySelector('.cwrap canvas.c3d'),plancia:!!document.querySelector('.cboard.tre'),coloni:C3D.attivo?C3D.conta().coloni:0,schermata:ui.screen,gioco:G&&G.g})")
    check(r['attiva'] and r['tela'] and r['plancia'] and r['coloni'] >= 8, f'isola 3D accesa, con i coloni {r}')
    await pg.evaluate("C3D.passo(1,4);document.querySelector('.ctile[data-v=road]').click()"); r = await pg.evaluate("(()=>{const t=document.querySelector('.ctg'),r=t.querySelector('.ctz').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,t.dataset.v]})()")
    await pg.evaluate("C3D.passo(0,1)"); await pg.mouse.click(r[0], r[1]); await pg.wait_for_timeout(200); check(await pg.evaluate('ui.cpos&&ui.cpos.el') == r[2], 'con l\'isola 3D il tocco sceglie il tratto')
    # a riposo i coloni stanno in casa (al più uno a passeggio); escono quando il loro terreno rende e poi rientrano
    f0 = await pg.evaluate('C3D.conta().fuori'); st['s'].update(gid='isola2', phase='roll', dice=None); await pg.evaluate(viste.APRI, st)
    await pg.evaluate("(()=>{const o=CATAN.act;CATAN.act=(s,a)=>{for(let i=0;i<400;i++){const r=o(s,a);if(a.t!=='roll'||r.err||r.s.ev.some(e=>e.t==='gain'&&e.all.some(g=>Object.values(g).some(x=>x))))return r}}})()")
    await pg.locator('[data-a=croll]').click(timeout=4000); await pg.wait_for_function('!!G.dice&&!ui.anim', timeout=20000); await pg.evaluate('C3D.passo(1.6,10)'); f1 = await pg.evaluate('C3D.conta().fuori')
    await pg.evaluate('C3D.passo(8,10)'); f2 = await pg.evaluate('C3D.conta().fuori'); check(f0 <= 1 and f1 >= 1 and f2 <= 1, f'i coloni escono solo quando il terreno rende ({f0}, {f1}, {f2})')
    check(not pg.errs, f'nessun errore ({pg.errs[:2]})'); await ctx.close()

async def sc_catan_plancia(b, srv):
    """Coloni: misura dell'isola, prese dell'ultimo tiro sui posti, voli finiti, tastiera (R, frecce, Invio, Esc, S, E), ingrandimento, punto più vicino, scambio, carte progresso sulla plancia."""
    MIS = "(()=>{let a=[1e9,-1e9,1e9,-1e9];document.querySelectorAll('.cboard .chx').forEach(e=>{const r=e.getBoundingClientRect();a=[Math.min(a[0],r.left),Math.max(a[1],r.right),Math.min(a[2],r.top),Math.max(a[3],r.bottom)]});return[a[1]-a[0],a[3]-a[2],a[0]>=0&&a[1]<=innerWidth]})()"
    PRONTA = """([x,ph])=>{let k=9;const vero=Math.random;Math.random=()=>{k=(k*1664525+1013904223)%4294967296;return k/4294967296};let g=CATAN.newGame(4,['Anna','Bruno','Carla','Dario'],{x});
      while(g.phase==='setup'){const m=CATAN.moves(g,g.cur);g=CATAN.act(g,{...m[Math.floor(m.length/3)],seat:g.cur}).s}Math.random=vero;
      if(ph==='main'){g.phase='main';g.dice=[2,3];const r=g.res[g.cur];CATAN.RES.forEach(q=>{g.bank[q]-=4;r[q]+=4})}g.g='catan';g.gid='pl'+x+ph;return{s:g,io:g.cur,opts:{}}}"""
    ctx, pg = await apri_vista(b, srv, 'telefono')
    async def apri(x, ph): await pg.wait_for_function('!ui.anim&&!ui.busy', timeout=15000); await pg.evaluate(viste.APRI, await pg.evaluate(PRONTA, [x, ph]))
    await apri('base', 'main'); m = await pg.evaluate(MIS); check(m[0] >= 360 and m[2], f'telefono: isola larga almeno 360 px ({m})')
    # punto più vicino: un tocco fuori centro sceglie comunque il bersaglio più vicino
    q = await pg.evaluate("(()=>{document.querySelector('.ctile[data-v=road]').click();const r=document.querySelector('.ctg').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,document.querySelector('.ctg').dataset.v]})()")
    await pg.mouse.click(q[0] + 9, q[1] + 6); await pg.wait_for_timeout(80); check(await pg.evaluate('ui.cpos&&ui.cpos.el') == q[2], 'telefono: il tocco impreciso prende il tratto più vicino')
    await pg.evaluate("document.querySelector('[data-annulla]').click()"); check(await pg.evaluate('!ui.cpos&&ui.cmode==="road"'), 'Annulla toglie il punto e lascia la scelta')
    await pg.evaluate("document.querySelector('[data-annulla]').click()")
    # pizzico: due dita ingrandiscono, il dito dopo trascina senza toccare
    c = await ctx.new_cdp_session(pg); f = lambda *p: [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(p)]
    for t, p in (('touchStart', f((170, 330), (220, 330))), ('touchMove', f((150, 330), (240, 330))), ('touchMove', f((110, 330), (280, 330))), ('touchEnd', [])): await c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': p}); await pg.wait_for_timeout(40)
    k = await pg.evaluate('CZ.k'); x0 = await pg.evaluate('CZ.x'); check(k > 1.5 and await pg.evaluate("!!document.querySelector('.czm [data-v=\"0\"]')"), f'pizzicando la plancia si ingrandisce ({k})')
    await pg.wait_for_timeout(400)
    for t, p in (('touchStart', f((250, 330))), ('touchMove', f((220, 330))), ('touchMove', f((180, 330))), ('touchEnd', [])): await c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': p}); await pg.wait_for_timeout(40)
    check(await pg.evaluate('CZ.x') > x0 and await pg.evaluate('!ui.cpos'), 'trascinando si sposta e non si sceglie nulla')
    await pg.evaluate("document.querySelector('[data-a=czoom]').click()"); check(await pg.evaluate('CZ.k===1'), 'Vista intera torna a tutta l\'isola')
    # scambio: + e − sulla stessa riga; con il cambio giusto vale la banca
    await pg.evaluate("(()=>{const C=s=>document.querySelector(s).click();C('[data-a=ctr]');const q=CATAN.ratio(G,G.cur,'wood');for(let i=0;i<q;i++)C('[data-a=cstep][data-v=\"wood:-1\"]');C('[data-a=cstep][data-v=\"ore:1\"]')})()")
    o0 = await pg.evaluate('G.res[G.cur].ore'); await pg.locator('[data-a=cbank]').click(timeout=4000); await pg.wait_for_function(f'G.res[G.cur].ore==={o0 + 1}&&!ui.anim', timeout=8000); check(True, 'scambio con la banca')
    await pg.evaluate("(()=>{const C=s=>document.querySelector(s).click();if(!document.querySelector('.ctrm'))C('[data-a=ctr]');C('[data-a=cstep][data-v=\"grain:-1\"]');C('[data-a=cstep][data-v=\"wool:1\"]');C('[data-a=coffer]')})()")
    await pg.wait_for_function('G.trade&&!ui.anim', timeout=8000); check(await pg.evaluate("/offerta/.test(document.querySelector('.h2-st').textContent)&&!!document.querySelector('[data-a=ccancel]')"), 'la propria offerta resta in vista, si può ritirare')
    st = await pg.evaluate("(()=>{const s=JSON.parse(JSON.stringify(G));const io=(s.cur+1)%4;s.res[io].wool=2;return{s,io,opts:{}}})()"); st['s']['gid'] = 'inv'; await pg.evaluate(viste.APRI, st)
    check(await pg.evaluate("/propone uno scambio/.test(document.querySelector('.h2-st b').textContent)&&!!document.querySelector('.h2-az [data-a=creject]')"), 'chi riceve l\'offerta la vede nella riga di stato con Accetta e Rifiuta')
    # controfferta: chi risponde cambia i patti, chi ha offerto la legge e la conclude
    C = "(()=>{const C=s=>document.querySelector(s).click();%s})()"
    await pg.evaluate(C % "C('[data-a=cctr]')"); check(await pg.evaluate("/Controfferta/.test(document.querySelector('.ctrm h2').textContent)&&document.querySelector('[data-a=cctrok]').disabled"), 'Controfferta apre i patti ricevuti: finché sono uguali non si manda')
    await pg.evaluate(C % "C('[data-a=cstep][data-v=\"grain:1\"]');C('[data-a=cctrok]')"); await pg.wait_for_function('G.trade&&Object.keys(G.trade.ctr).length===1&&!ui.anim', timeout=8000)
    check(await pg.evaluate("/La tua controfferta/.test(document.querySelector('.h2-st b').textContent)&&!!document.querySelector('.h2-az [data-a=cctr]')"), 'la propria controfferta resta in vista e si può cambiare')
    st = await pg.evaluate("(()=>{const s=JSON.parse(JSON.stringify(G));return{s,io:s.cur,opts:{}}})()"); st['s']['gid'] = 'ctr'; await pg.evaluate(viste.APRI, st)
    q = await pg.evaluate("(()=>{const i=+Object.keys(G.trade.ctr)[0];return{i,g:G.res[G.cur].grain,riga:/per/.test(document.querySelector('.cctr').textContent),t:['cnoctr','crila','cdealc'].every(a=>document.querySelector('.cctr [data-a='+a+']'))}})()"); check(q['riga'] and q['t'], f'chi ha offerto vede la controfferta con Accetta, Rilancia e Rifiuta ({q})')
    await pg.evaluate(C % "C('[data-a=crila]')"); check(await pg.evaluate("ui.cto===+Object.keys(G.trade.ctr)[0]&&ui.cof.grain===-2&&ui.cof.wool===1"), 'Rilancia riparte dai patti della controfferta, per quel giocatore'); await pg.evaluate(C % "C('[data-a=ctrx]')")
    await pg.locator('[data-a=cdealc]').click(timeout=4000); await pg.wait_for_function('!G.trade&&!ui.anim', timeout=8000); check(await pg.evaluate('G.res[G.cur].grain') == q['g'] - 2, 'accettando la controfferta le carte passano di mano ai nuovi patti')
    # carte progresso che si giocano sulla plancia
    st = await pg.evaluate(PRONTA, ['cek', 'main']); st['s']['robOff'] = False; st['s']['pg'][st['io']] = ['bishop']; await pg.evaluate(viste.APRI, st); m = await pg.evaluate(MIS); check(m[0] >= 360, f'telefono, Città e Difensori: isola larga almeno 360 px ({m})')
    await pg.evaluate("(()=>{const C=s=>document.querySelector(s).dispatchEvent(new MouseEvent('click',{bubbles:true}));C('[data-a=cx_pg]');C('[data-a=cx_pgplay]');C('.ctg')})()"); r0 = await pg.evaluate('G.robber')
    await pg.locator('[data-conferma]').click(timeout=4000); await pg.wait_for_function(f'G.robber!=={r0}&&!ui.anim', timeout=8000); check(await pg.evaluate('G.pg[G.cur].length===0'), 'una carta progresso con bersaglio si gioca toccando la plancia')
    # computer: un turno da tastiera
    await viste.formato(pg, 'computer'); await apri('base', 'roll'); m = await pg.evaluate(MIS); check(m[1] >= 620, f'computer: isola alta almeno 620 px ({m})')
    await pg.evaluate("(()=>{const o=CATAN.act;CATAN.act=(s,a)=>{for(let i=0;i<400;i++){const r=o(s,a);if(a.t!=='roll'||r.err||r.s.ev.some(e=>e.t==='gain'&&e.all.some(g=>Object.values(g).some(x=>x))))return r}}})()")
    await pg.keyboard.press('r'); check(await arriva(pg, "document.querySelectorAll('.chot').length>0&&document.querySelectorAll('.cvol').length>0"), 'R tira: i terreni che producono si accendono e le carte volano')
    await pg.wait_for_function('!ui.anim', timeout=9000)
    r = await pg.evaluate("(()=>{const a=ui.cpro.all,t=[...document.querySelectorAll('.h2-posti .h2-p')].map(p=>[...p.querySelectorAll('.cgn i')].reduce((n,i)=>n+parseInt(i.textContent),0));return{ok:a.every((g,i)=>Object.values(g).reduce((x,y)=>x+y,0)===t[i]),t}})()")
    check(r['ok'] and sum(r['t']) > 0, f'ogni posto mostra che cosa ha preso con il tiro ({r})')
    await pg.wait_for_timeout(1500); check(await pg.evaluate("!document.querySelector('#fx>[style*=fixed]')"), 'nessuna carta resta appesa in volo')
    await apri('base', 'main'); await pg.keyboard.press('1'); check(await pg.evaluate("ui.cmode==='road'"), '1 sceglie la strada')
    e0 = await pg.evaluate('G.evn'); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(80); check(await pg.evaluate(f'!!ui.cpos&&G.evn==={e0}'), 'frecce e Invio scelgono il tratto')
    await pg.keyboard.press('Enter'); await pg.wait_for_function(f'G.evn>{e0}&&!ui.anim', timeout=8000); check(await pg.evaluate("document.querySelectorAll('.cboard .ultima').length===1"), 'Invio conferma; la strada nuova resta segnata')
    await pg.keyboard.press('s'); check(await pg.evaluate("ui.cmod==='tr'"), 'S apre lo scambio'); await pg.keyboard.press('Escape'); check(await pg.evaluate('!ui.cmod'), 'Esc lo chiude')
    p0 = await pg.evaluate('G.cur'); await pg.keyboard.press('e'); await pg.wait_for_function(f'G.cur!=={p0}', timeout=8000); check(True, 'E chiude il turno')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

# Regicide Legacy: una missione giocata davvero dall'interfaccia (tocchi su carte e pulsanti), campagna salvata, missione successiva,
# poi due telefoni sulla stessa stanza del database e lo schermo comune con la plancia 3D
RL_STEP = """()=>{const q=s=>document.querySelector(s);if(ui.anim||ui.busy)return'wait';if(!G)return'nog';if(G.over)return'over';
 const cv=q('.cover [data-a=reveal]');if(cv){cv.click();return'cover'}
 if(!myTurn())return'other';
 if(G.phase==='prep'){q('[data-a=rlstart]').click();return'start'}
 if(G.phase==='magic'){const b=q('.rl-revc:not([disabled])');(b||q('[data-a=rlmago][data-v=""]')).click();return'mago'}
 if(G.phase==='pick'){q('[data-a=rlpick]').click();return'pick'}
 if(G.phase==='discard'){q('[data-a=rlauto]').click();const d=q('[data-a=rldisc]');if(d&&!d.disabled){d.click();return'disc'}const f=q('[data-a=rlfeign]');if(f){f.click();return'feign'}return'stuck'}
 const h=G.hands[G.cur];let best=null;for(let i=0;i<h.length;i++)for(let j=i;j<h.length;j++){const k=i===j?[h[i]]:[h[i],h[j]];if(RLEG.checkPlay(G,k))continue;const p=RLEG.preview(G,k);if(!p||p.jester)continue;
  const left=h.filter(c=>!k.includes(c)).reduce((t,c)=>t+RLEG.val(G,c),0),v=p.dmg*2+p.shield*3+p.draw*2+p.heal+(left>=RLEG.effStr(G)?40:0)-k.length*3;if(!best||v>best.v)best={v,k}}
 if(!best){q('[data-a=rlyc]').click();const y=q('[data-a=rlyield]');if(y){y.click();return'yield'}return'stuck'}
 ui.sel=[];best.k.forEach(c=>q('#hand [data-v="'+c+'"]').click());const b=q('[data-a=rlplay]');if(b.disabled)return'bad:'+best.k.join(',');b.click();return'play'}"""
RL_TXT = "(()=>{const t=document.getElementById('app').innerText;return /\\bundefined\\b|\\bNaN\\b|\\bnull\\b|\\[object/.test(t)?t.slice(0,200):''})()"

async def rl_gioca(pg, passi=900):
    visti = set(); brutto = ''
    for _ in range(passi):
        r = await pg.evaluate(RL_STEP); visti.add(r.split(':')[0])
        if r.startswith('bad') or r == 'stuck': return r, visti, brutto
        t = await pg.evaluate(RL_TXT)
        if t and not brutto: brutto = t
        if r == 'over': return r, visti, brutto
        await pg.wait_for_timeout(15 if r in ('wait', 'other') else 40)
    return 'timeout', visti, brutto

async def sc_regicide_legacy(b, srv):
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500)
    await pg.evaluate("(()=>{SP=.02;localStorage.removeItem('rl-camp')})()")
    # due eroi sullo stesso telefono (ospite): si passa il telefono
    await pg.evaluate("startGame('rlegacy',[{dev:ME.dev,k:'m',name:'Ada'},{dev:ME.dev,k:'g1',name:'Bruno'}])"); await pg.wait_for_timeout(800)
    check(await pg.evaluate("G.g==='rlegacy'&&G.phase==='prep'&&G.mis===1"), 'RL: si parte dalla preparazione della missione 1')
    check('Chiamata alle armi' in await pg.inner_text('#app'), 'RL: storia della missione 1')
    await pg.screenshot(path='/tmp/claude-0/rl-prep.png')
    r, visti, brutto = await rl_gioca(pg)
    check(r == 'over', f'RL: missione giocata fino alla fine dall\'interfaccia ({r}, azioni {sorted(visti)})')
    check({'start', 'play', 'disc', 'cover'} <= visti, f'RL: usati inizio, attacco, parata e passaggio del telefono {sorted(visti)}')
    check(brutto == '', f'RL: nessun testo undefined/NaN/null ({brutto[:80]})')
    await pg.wait_for_timeout(600)
    fine = await pg.evaluate("[G.over.win,JSON.parse(localStorage.getItem('rl-camp')),document.querySelector('.endbox')&&document.querySelector('.endbox').innerText]")
    win, camp, txt = fine
    check(camp is not None and camp['v'] >= 2, f'RL: campagna salvata sul telefono (v{camp and camp["v"]})')
    check(txt and ('Missione compiuta' in txt or 'Missione fallita' in txt), 'RL: schermata di fine missione')
    await pg.screenshot(path='/tmp/claude-0/rl-fine.png')
    await pg.click('[data-a=rematch]'); await pg.wait_for_timeout(900)
    nxt = await pg.evaluate("[G.phase,G.mis,G.coins,!!document.querySelector('.rl-merc')]")
    if win: check(nxt[0] == 'prep' and nxt[1] == 2, f'RL: dopo la vittoria si passa alla missione 2 {nxt}')
    else: check(nxt[0] == 'prep' and nxt[1] == 1 and nxt[2] == 1 and nxt[3], f'RL: dopo la sconfitta si riprova con 1 moneta e i mercenari {nxt}')
    # missione avanzata (campagna fittizia alla 9): classi nuove, dispersi, reliquie; si gioca un po' e si fotografa a 390 px
    await pg.evaluate("""(()=>{const c=RLEG.newCamp();c.id='prova';c.m=9;c.merc=true;c.fails[9]=1;c.beasts=true;c.rel=['flauto','fischietto','emblema'];c.party.push('tronco');c.mod.tronco='G';c.done=[1,2,3,4,5,6,7,8];c.v=20;
      localStorage.setItem('rl-camp',JSON.stringify(c));G=null})()""")
    await pg.evaluate("startGame('rlegacy',[{dev:ME.dev,k:'m',name:'Ada'}])"); await pg.wait_for_timeout(800)
    check(await pg.evaluate("G.mis===9&&!!document.querySelector('.rl-merc')&&document.querySelectorAll('[data-a=rlbeast]').length===4"), 'RL: missione 9 con mercenari e belve in preparazione')
    await pg.click('[data-a=rlmerc][data-v=mg1]'); await pg.wait_for_timeout(300)
    check(await pg.evaluate("G.prep.merc.includes('mg1')"), 'RL: mercenario scelto con un tocco')
    await pg.click('[data-a=rlstart][data-v="0"]'); await pg.wait_for_timeout(900)
    check(await pg.evaluate("!!G.stacks&&document.querySelectorAll('[data-a=rlsacr]').length===3"), 'RL: tre pile di dispersi sul tavolo')
    for _ in range(12):
        await pg.evaluate(RL_STEP); await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(500)
    check(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'RL: niente scroll orizzontale a 390 px')
    await pg.screenshot(path='/tmp/claude-0/rl-tavolo.png', full_page=True)
    check(await pg.evaluate(RL_TXT) == '', 'RL: testi puliti in missione 9')
    # schermo comune: plancia low-poly (WebGL software) e niente mani a vista
    await pg.set_viewport_size({'width': 1920, 'height': 1080})
    await pg.evaluate("(async()=>{ui.tv=true;document.documentElement.dataset.tv='1';const S=[{dev:'a',k:'m',name:'Ada'},{dev:'b',k:'m',name:'Bruno'},{dev:'c',k:'m',name:'Carla'}];await startGame('rlegacy',S);await Q;})()")
    await pg.wait_for_timeout(800)
    check('Regicidio: la Campagna' in await pg.inner_text('#app'), 'RL TV: preparazione sullo schermo')
    await pg.evaluate("(async()=>{const r=RLEG.act(G,{t:'start',first:1});pushState(r.s,false);await Q})()"); await pg.wait_for_timeout(500)
    await pg.evaluate("(async()=>{let s=G;for(let i=0;i<4&&!s.over;i++){const h=s.hands[s.cur];const r=RLEG.act(s,{t:'play',cards:[h[h.length-1]]});if(r.err)break;s=r.s;if(s.phase==='discard'){const d=RLEG.bestDiscard(s);const r2=d.length?RLEG.act(s,{t:'discard',cards:d}):RLEG.act(s,{t:'feign'});if(r2.err)break;s=r2.s}if(s.phase==='magic')s=RLEG.act(s,{t:'mago',c:null}).s;if(s.phase==='pick')s=RLEG.act(s,{t:'pick',to:s.cur}).s}pushState(s,false);await Q})()")
    await pg.wait_for_timeout(4000)
    d3 = await pg.evaluate("document.documentElement.dataset.tv3==='1'")
    check(await pg.evaluate("document.querySelectorAll('#hand .card:not(.back)').length") == 0, f'RL TV: nessuna mano a vista (3D: {d3})')
    check(await pg.evaluate("document.querySelectorAll('.tv3-pl li').length") == 3, 'RL TV: tre giocatori con le carte in mano')
    await pg.screenshot(path='/tmp/claude-0/rl-tv.png')
    check(not pg.errs, f'RL: nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_regicide_legacy_due_telefoni(b, srv):
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 11)
    await A.wait_for_function("R.mode==='rt'&&R.code&&R.members.length>0", timeout=30000)
    code = await A.evaluate("(async()=>{const c=await createRoom();await joinRoom(c);setRoomUrl(c);return c})()")
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 12, '?room=' + code)
    await B.wait_for_function("R.mode==='rt'&&R.members.length>=2", timeout=30000); await A.wait_for_timeout(1200)
    for p_ in (A, B): await p_.evaluate("(()=>{SP=.02;localStorage.removeItem('rl-camp')})()")
    await A.evaluate("startGame('rlegacy')"); await A.wait_for_timeout(3500)
    check(await A.evaluate('G&&G.g') == 'rlegacy' and await B.evaluate('G&&G.g') == 'rlegacy', 'RL online: la missione parte su entrambi i telefoni')
    fini = 0
    for _ in range(500):
        ra = await A.evaluate(RL_STEP); rb = await B.evaluate(RL_STEP)
        if ra == 'over' and rb == 'over': fini = 1; break
        if 'stuck' in (ra, rb) or ra.startswith('bad') or rb.startswith('bad'): break
        await A.wait_for_timeout(120)
    await A.wait_for_timeout(1500)
    ga = await A.evaluate('JSON.stringify([G.evn,G.hands.map(h=>h.length),G.res.length,G.disc.length,G.kills,!!G.over])'); gb = await B.evaluate('JSON.stringify([G.evn,G.hands.map(h=>h.length),G.res.length,G.disc.length,G.kills,!!G.over])')
    check(fini == 1, f'RL online: missione portata a termine a due telefoni ({ra}/{rb})')
    check(ga == gb, f'RL online: stato uguale sui due telefoni {ga} {gb}')
    ca = await A.evaluate("JSON.parse(localStorage.getItem('rl-camp')||'null')"); cb = await B.evaluate("JSON.parse(localStorage.getItem('rl-camp')||'null')")
    check(ca and cb and ca['v'] == cb['v'] and ca['id'] == cb['id'], 'RL online: la campagna è salvata uguale su entrambi i telefoni')
    vis = await B.evaluate("[...document.querySelectorAll('#hand .card')].map(c=>c.dataset.v)")
    for p_ in (A, B): check(not p_.errs, f'RL online: nessun errore JS {p_.errs[:1]}')
    for c in (ctxA, ctxB): await c.close()

async def sc_hud_comune(b, srv):
    # scheletro unico (app/22ga-hud.js): stesse fasce, niente scorrimento, un solo ottone, niente emoji, bersagli comodi
    for w, h in ((390, 844), (360, 640)):
        ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500); await pg.set_viewport_size({'width': w, 'height': h})
        for gid, n in (('briscola', 4), ('briscola', 2), ('island', 1)):
            r = await pg.evaluate("""async(a)=>{const[gid,n]=a;const S=[{dev:ME.dev,k:'m',name:'Tester'},...Array.from({length:n-1},(_,i)=>({dev:'altro'+i,k:'m',name:'Giocatore'+i}))];
              await startGame(gid,S);await Q;await new Promise(r=>setTimeout(r,400));ui.anim=false;if(gid==='briscola')ui.sel=[G.hands[0][0]];render();
              const d=document.documentElement,q=x=>document.querySelector('.h2 '+x),R=x=>x.getBoundingClientRect(),az=q('.h2-az'),tab=q('.h2-tab'),st=q('.h2-st'),sel=q('.slot.sel .card'),btn=q('.h2-az .b.play');
              return{fasce:['.h2-top','.h2-tav','.h2-st','.h2-az','.h2-tab'].every(x=>q(x)),scroll:d.scrollWidth<=innerWidth&&d.scrollHeight<=innerHeight,
                ottone:document.querySelectorAll('.h2 .b.play,.h2 .b.gold').length,emoji:/\\p{Extended_Pictographic}/u.test(document.querySelector('.h2').innerText),
                ordine:R(st).bottom<=R(az).top+1&&R(az).bottom<=R(tab).top+1,dentro:[...az.children].every(x=>R(x).left>=0&&R(x).right<=innerWidth+1),
                tocco:[...document.querySelectorAll('.h2-tab button,.h2 .hud .ib,.h2-az button')].filter(x=>x.offsetParent).every(x=>R(x).height>=40),
                libero:!sel||!btn||R(sel).top>=R(btn).bottom-6}}""", [gid, n])
            check(r['fasce'] and r['ordine'], f'{gid} {n}g {w}x{h}: le fasce ci sono e sono in ordine ({r})')
            check(r['scroll'] and r['dentro'], f'{gid} {n}g {w}x{h}: niente scorrimento, comandi dentro lo schermo')
            check(r['ottone'] <= 1 and not r['emoji'] and r['tocco'], f'{gid} {n}g {w}x{h}: al più un ottone, niente emoji, bersagli comodi ({r})')
            check(r['libero'], f'{gid} {n}g {w}x{h}: la carta scelta non copre il pulsante')
            await pg.evaluate("(()=>{G=null;ui.sel=[];ui.screen='room';R.offSeats=null;render()})()")
        r = await pg.evaluate("(()=>{const d=document.documentElement;return{righe:document.querySelectorAll('.hm-grid .hm-c').length,ottone:document.querySelectorAll('.hm .b.play').length,scroll:d.scrollWidth<=innerWidth}})()")
        check(r['righe'] == 4 and r['ottone'] == 1 and r['scroll'], f'home {w}x{h}: un solo ottone, quattro righe, niente scorrimento laterale ({r})')
        check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_fogli(b, srv):
    """Fogli dal basso: la × chiude, il fondo chiude, un tocco sul resto del foglio no. Giocatori e Registro nei due gusci, e i fogli propri di alcuni giochi."""
    ctx, pg = await apri_vista(b, srv, 'telefono', touch=True); FOGLIO = '.h2-fc,.fx-card'
    for gid in ('briscola', 'valle', 'uno', 'coloniduello'):
        await pg.evaluate(viste.APRI, viste.stato(gid))
        for v in ('players', 'log'):
            async def apri(): await pg.tap(f'nav [data-a=fxsheet][data-v={v}]'); await pg.wait_for_selector(FOGLIO); await pg.wait_for_timeout(300)
            await apri(); await pg.tap(f':is({FOGLIO}) h3'); check(await pg.evaluate('ui.sheet') == v, f'{gid}, {v}: un tocco dentro il foglio non lo chiude')
            if gid == 'briscola' and v == 'players': await pg.tap('.h2-el .h2-p'); check(await pg.evaluate('ui.sheet') == v, f'{gid}: toccare un nome non chiude il foglio')
            await pg.tap(':is(.h2-x,.fx-x)'); check(await pg.evaluate("q=>!ui.sheet&&!document.querySelector(q)", FOGLIO), f'{gid}, {v}: la × chiude il foglio')
            await apri(); await pg.touchscreen.tap(195, 40); check(await pg.evaluate('!ui.sheet'), f'{gid}, {v}: toccando il fondo si chiude')
    # fogli dei singoli giochi: stato, apertura, pulsante che chiude
    for gid, apre, dove, chiude in (('valle', "ui.vgoal=true", '.vfg', '.vfg .h2-x'), ('accordi', "ui.acgoal=true", '.ac-goals', '.ac-goals [data-annulla]')):
        await pg.evaluate(viste.APRI, viste.stato(gid)); await pg.evaluate(f"(()=>{{{apre};render()}})()"); await pg.wait_for_selector(dove); await pg.wait_for_timeout(300)
        await pg.tap(dove + ' h3'); check(await pg.evaluate("q=>!!document.querySelector(q)", dove), f'{gid}: il foglio dei punti resta aperto se lo si tocca'); await pg.tap(chiude); check(await pg.evaluate("q=>!document.querySelector(q)", dove), f'{gid}: e si chiude dal suo pulsante')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_viste(b, srv):
    """Ogni gioco, telefono e computer, a metà partita e col massimo dei giocatori: la pagina non scorre né sborda, mano, comandi e nomi si vedono interi, testi ≥ 11 px.
    ECCEZIONI: ciò che un'onda successiva deve ancora sistemare (docs/schede/giochi/); ogni lavoro accorcia l'elenco, e un'eccezione che non serve più fa fallire la prova."""
    ECCEZIONI = set()
    usate = set(); ids = list(viste.POSTI)
    async def gruppo(lista):
        ctx = await new_context(b, srv.port, name='Anna'); pg = await page(ctx, srv.url, 2500)
        manca = await pg.evaluate("GAMES.map(g=>g.id)")
        for gid in lista:
            for caso, st in (('partita', viste.stato(gid)), ('massimo', await pg.evaluate(viste.MASSIMO, [gid, viste.NOMI]))):
                for f in viste.FORMATI:
                    await viste.formato(pg, f); await pg.evaluate(viste.APRI, st); m = await pg.evaluate(viste.MISURE); p = viste.problemi(m)
                    for k in [k for k in p if (gid, k) in ECCEZIONI]: usate.add((gid, k)); del p[k]
                    check(not p, f'{gid} {caso} {f}: {"tutto in vista" if not p else p}')
        check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close(); return manca
    r = await asyncio.gather(*[gruppo(ids[i::3]) for i in range(3)])
    senza = [g for g in r[0] if g not in viste.POSTI]
    check(not senza, f'ogni gioco ha il suo stato di prova in stati/ (mancano {senza}: viste.py stati <gioco>)')
    check(usate == ECCEZIONI, f'nessuna eccezione di troppo {sorted(ECCEZIONI - usate)}')

async def apri_vista(b, srv, f='computer', **k):
    ctx = await new_context(b, srv.port, name='Anna', **k); pg = await page(ctx, srv.url, 2500); await viste.formato(pg, f); return ctx, pg

async def sc_tastiera(b, srv):
    # un turno senza mouse in ogni gioco: Invio, Esc, numeri, frecce; il fuoco sopravvive ai ridisegni
    ctx, pg = await apri_vista(b, srv)
    async def premi(*tasti):
        for t in tasti: await pg.keyboard.press(t); await pg.wait_for_timeout(60)
    st = viste.stato('briscola'); await pg.evaluate(viste.APRI, st); ev = await pg.evaluate('G.evn')
    await premi('2'); check(await pg.evaluate("ui.sel.length===1&&!!document.querySelector('[data-annulla]')"), 'briscola: 2 sceglie la seconda carta, compare Annulla')
    check(await pg.evaluate("[...document.querySelectorAll('#hand [data-k]')].map(e=>e.dataset.k).join('')") == '123' and await pg.evaluate("document.documentElement.classList.contains('tasti')"), 'i numeri si vedono sulle carte')
    await premi('Escape'); check(await pg.evaluate('ui.sel.length===0'), 'briscola: Esc lascia la scelta')
    # niente attese a tempo: Invio parte solo quando la prima carta è scelta e il pulsante è pronto, poi si aspetta che la carta arrivi sul tavolo
    prima = await pg.evaluate("document.querySelector('#hand [data-k=\"1\"]').dataset.v"); await pg.keyboard.press('1')
    await aspetta(pg, "ui.sel.length===1&&!ui.anim&&!ui.busy&&!!document.querySelector('[data-conferma]:not(:disabled)')"); check(await pg.evaluate('ui.sel[0]') == prima, 'briscola: 1 sceglie la prima carta')
    await pg.keyboard.press('Enter'); await aspetta(pg, f'G.evn>{ev}&&!ui.anim&&!ui.busy'); check(await pg.evaluate("([e,c])=>G.evn>e&&!G.hands.flat().includes(c)", [ev, prima]), 'briscola: 1 e Invio giocano la carta')
    await premi('r'); check(await pg.evaluate('!!ui.rules'), 'R apre le regole'); await premi('Escape'); check(await pg.evaluate('!ui.rules'), 'Esc le chiude')
    await premi('l'); check(await pg.evaluate("ui.sheet==='log'"), 'L apre il registro'); await premi('Escape')
    await premi('?'); check(await pg.evaluate("!!document.querySelector('#tasti dl')"), '? mostra le scorciatoie'); await premi('Escape'); check(await pg.evaluate("!document.querySelector('#tasti')"), 'Esc le chiude')
    await pg.evaluate("(()=>{ui.cfg=true;ui.confirm=true;render()})()"); await premi('Enter'); check(await pg.evaluate("ui.screen==='game'&&!!G"), 'Invio non interrompe mai la partita'); await premi('Escape'); check(await pg.evaluate('!ui.modal'), 'Esc chiude le impostazioni')
    # tutti i giochi dove tocca a me: numeri, frecce, Invio portano a una mossa vera
    fermi = []
    for gid in viste.POSTI:
        await pg.wait_for_function('!ui.anim&&!ui.busy', timeout=15000); await pg.evaluate("__rg.SP=.02"); st = viste.stato(gid)
        await pg.evaluate(viste.APRI, st)
        if not await pg.evaluate('myTurn()'): continue
        ok = False; e0 = await pg.evaluate('G.evn')
        caso = random.Random(3)
        for giro in range(220):
            if gid == 'spie': await pg.evaluate("(()=>{ui.spw='zenzero';const e=document.getElementById('spw');if(e)e.value='zenzero'})()")
            await pg.keyboard.press(caso.choice(['Enter'] * 5 + list('12345') + ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'])); await pg.wait_for_timeout(12)
            if await pg.evaluate(f"!G||G.evn!=={e0}"): ok = True; break
        if not ok: fermi.append(gid)
    check(not fermi, f'da tastiera si arriva a una mossa in ogni gioco (fermi: {fermi})')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_ultima_mossa_e_volo(b, srv):
    # dopo una mossa dell'avversario i pezzi cambiati restano segnati, i posti dicono che cosa ha fatto, e niente resta appeso in volo
    ctx, pg = await apri_vista(b, srv)
    r = await pg.evaluate("""async(giochi)=>{const out={};const vola=window.volaNodi;for(const[gid,n,mosse]of giochi){ui.sel=[];const S=Array.from({length:n},(_,i)=>({dev:i===n-1?ME.dev:'x'+i,k:'m',name:['Anna','Bruno','Carla','Dario'][i]}));
      let k=5;const vero=Math.random;Math.random=()=>{k=(k*1664525+1013904223)%4294967296;return k/4294967296};await startGame(gid,S);await Q;Math.random=vero;__rg.SP=.05;let v=0,seg=0,ult='';const app=document.getElementById('fx'),oss=new MutationObserver(m=>{v+=m.reduce((t,x)=>t+x.addedNodes.length,0)});oss.observe(app,{childList:true});
      for(const m of mosse){const a=typeof m==='string'?(0,eval)('('+m+')')(G):m;const q=ENG[gid].act(G,a);if(q.err){out[gid]='ERR '+q.err;break}pushState(q.s,false);await Q;await new Promise(r=>setTimeout(r,220))}
      for(let t=0;t<30&&document.querySelector('#fx>[style*=fixed]');t++)await new Promise(r=>setTimeout(r,100));
      oss.disconnect();out[gid]=out[gid]||{segnati:document.querySelectorAll('#app .ultima').length,ult:(document.querySelector('.h2-p em')||{}).textContent||'',volati:v,appesi:document.querySelectorAll('#fx>[style*=fixed]').length,nascosti:document.querySelectorAll('head style:not([id])').length&&[...document.querySelectorAll('head style')].filter(s=>/^#app :is/.test(s.textContent)).length}}return out}""",
      [['briscola', 2, ["s=>({t:'play',c:s.hands[s.cur][0]})"]], ['scopa', 2, ["s=>{const c=s.hands[s.cur][0],o=IT.SCOPA.options(s.table,c);return{t:'play',c,take:o[0]||[]}}"]],
       ['azul', 2, ["s=>({t:'take',src:0,color:s.factories[0][0],line:4})"]], ['harvest', 2, ["s=>{const f={t:'place',src:'farm',x:0,y:0};return f}"]],
       ['uno', 3, ["s=>{const c=UNO.canPlay(s,s.cur)[0];return c&&c[0]!=='W'?{t:'play',c}:{t:'draw'}}"]], ['perudo', 3, ["s=>({t:'bid',q:2,f:3})"]],
       ['coloniduello', 2, ["s=>({t:'roll'})"]],
       ['machiavelli', 2, ["s=>({t:'draw'})"]], ['valle', 2, ["s=>{const[q,r]=VALLE.spots(s,s.cur)[0];return{t:'place',tile:0,tok:0,q,r,rot:0}}"]],
       ['burraco', 2, ["s=>({t:'draw',from:'deck'})", "s=>({t:'discard',c:s.hands[s.cur][0]})"]], ['mind', 2, ["s=>({t:'ready',seat:0})", "s=>({t:'ready',seat:1})", "s=>({t:'play',seat:0})"]],
       ['pets', 2, ["s=>({t:'play',w:'d',card:s.drawn})"]] , ['saboteur', 3, ["s=>({t:'pass',c:s.hands[s.cur][0]})"]]])
    senza_segno = {'machiavelli', 'valle', 'pets', 'saboteur', 'mind'}
    for gid, v in r.items():
        if isinstance(v, str): check(gid == 'pets', f'{gid}: mossa di prova valida ({v})'); continue
        check(gid in senza_segno or v['segnati'] > 0, f'{gid}: ultima mossa segnata sul tavolo ({v})')
        check(v['appesi'] == 0 and not v['nascosti'], f'{gid}: nessun pezzo appeso dopo il volo ({v})')
    check(sum(1 for v in r.values() if not isinstance(v, str) and v['volati'] > 0) >= 8, f"i pezzi volano in quasi tutti i giochi ({ {k: v['volati'] for k, v in r.items() if not isinstance(v, str)} })")
    check('gioca' in r['briscola']['ult'], f"briscola: il posto dice l'ultima azione ({r['briscola']['ult']})")
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_solitari_e_raccolto(b, srv):
    # Raccolto, Dungeon, Furfante, Isola: tavolo intero, che cosa succede prima di confermare, scorciatoie; nei due formati
    for f in viste.FORMATI:
        ctx, pg = await apri_vista(b, srv, f); ev = pg.evaluate
        async def apri(gid, cambia='s=>s'):
            st = viste.stato(gid); st['s'] = await ev("([s,m])=>(0,eval)('('+m+')')(s)", [st['s'], cambia]); await ev('ui.smor=ui.wm=ui.dst=ui.hdove=null'); await ev(viste.APRI, st)
        # Raccolto: valle vuota al primo turno, punti previsti su ogni casella
        await ev(viste.APRI, await ev(viste.MASSIMO, ['harvest', viste.NOMI])); n = await ev("[document.querySelectorAll('.hcell').length,G.cap]"); check(n[0] >= n[1] >= 30, f'{f}, raccolto: valle intera al primo turno {n}')
        await ev("document.querySelector('.hmarket [data-v=farm]').click()"); check(await ev("[...document.querySelectorAll('.hcell.tgt')].length===HARV.spots(G).length&&[...document.querySelectorAll('.hcell.tgt')].every(e=>e.querySelector('.hdl'))"), f'{f}, raccolto: ogni casella legale dice i punti')
        emoji = "/\\p{Extended_Pictographic}/u.test(document.querySelector('.h2').innerText.replace(/[♥♦♣♠]/g,''))"; check(not await ev(emoji), f'{f}, raccolto: nessuna emoji')
        # Dungeon: frase del primo passo, dado trascinato, raggio subito visibile, danno previsto uguale a quello vero
        await apri('discesa', "s=>{s.turn=1;return s}"); check('Primo passo' in await ev("document.querySelector('.h2-cosa').textContent") and not await ev(emoji), f'{f}, dungeon: il primo passo è scritto, niente emoji')
        q = await ev("['.ddie[data-v=\"0\"]','.dst[data-v=A]'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})")
        await pg.mouse.move(*q[0]); await pg.mouse.down(); await pg.mouse.move(q[0][0] + 20, q[0][1] + 20); await pg.mouse.move(*q[1]); await pg.mouse.up(); await pg.wait_for_timeout(120)
        check(await ev('ui.dst.asg.A===0') and not await ev("document.querySelector('.trasc')"), f'{f}, dungeon: il dado trascinato va sulla caratteristica')
        await pg.keyboard.press('2'); check(await ev("ui.dst.sel===1&&document.querySelectorAll('.dreach').length>0"), f'{f}, dungeon: scelto il dado si vede il raggio'); await pg.keyboard.press('v'); await pg.wait_for_timeout(80)
        check(await ev("Object.keys(ui.dst.asg).length===3"), f'{f}, dungeon: V lo mette su Velocità e il terzo va da solo'); await pg.keyboard.press('Enter'); await pg.wait_for_function("!ui.anim&&G.phase==='hero'", timeout=15000)
        p = await ev("[G.phase,G.hero.hp,DISC.previsione(G).danno,document.querySelector('.dper').textContent]"); check(p[0] == 'hero' and 'Se finisci ora' in p[3], f'{f}, dungeon: danno previsto scritto {p}')
        await pg.keyboard.press('Enter'); await pg.wait_for_function("!ui.anim&&G.phase!=='hero'", timeout=15000); check(await ev('G.hero.hp') == max(0, p[1] - p[2]), f'{f}, dungeon: danno vero come previsto')
        # Furfante: carte grandi, danno con e senza arma, un tocco, avviso se la mossa uccide
        await apri('scoundrel', "s=>{s.room=['C5','S14','D6','H4'];s.weapon={c:'D7',stack:[],last:null};s.life=12;return s}")
        h = await ev("[...document.querySelectorAll('.sroom .mcd')].map(e=>e.getBoundingClientRect().height)"); check(min(h) >= 150, f'{f}, furfante: carte alte almeno 150 px {h}')
        check(await ev("[...document.querySelectorAll('.sroom .mcd.C .sbt b,.sroom .mcd.S .sbt b')].map(e=>e.textContent).join()") == '0,−5,−7,−14', f'{f}, furfante: danno con arma e a mani su ogni mostro')
        e0 = await ev('G.evn'); await ev("document.querySelector('[data-v=b1]').click()"); check(await ev('G.evn') == e0 and 'uccide' in await ev("document.querySelector('.h2-cosa').textContent"), f'{f}, furfante: la mossa mortale chiede conferma')
        await pg.keyboard.press('Escape'); await pg.keyboard.press('1'); await pg.keyboard.press('a'); await pg.wait_for_timeout(500); check(await ev('G.life===12&&G.weapon.last===5'), f'{f}, furfante: 1 e A colpiscono con l’arma')
        # Isola: prede illuminate, avviso se non ce ne sono, Ctrl+Z
        await apri('island'); h = await ev("document.querySelector('.icell.full').getBoundingClientRect().height"); check(h >= (120 if f == 'computer' else 80), f'{f}, isola: carte alte {h:.0f} px'); check(await ev("document.querySelectorAll('.ifr').length===ISLE.eatOpts(G,false).length"), f'{f}, isola: una freccia per ogni preda')
        await ev("document.querySelector('#ic2_2').click()"); check('nessuna preda' in await ev("document.querySelector('.h2-st').textContent"), f'{f}, isola: dice che non ci sono prede')
        await ev("document.querySelector('#ic0_2').click()"); check(await ev("document.querySelectorAll('.icell.hot').length") == 2, f'{f}, isola: due prede illuminate'); await ev("document.querySelector('.icell.hot').click()"); await pg.wait_for_function('!ui.anim&&!ui.busy&&Object.keys(G.cells).length===15', timeout=15000)
        k = await ev('Object.keys(G.cells).length'); await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(300); check(k == 15 and await ev('Object.keys(G.cells).length') == 16, f'{f}, isola: Ctrl+Z annulla la mossa')
        check(not pg.errs, f'{f}: nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_lente_e_conferma(b, srv):
    # computer: fermarsi su una carta la ingrandisce; telefono: tenerla premuta la ingrandisce e non la gioca
    ctx, pg = await apri_vista(b, srv); await pg.evaluate(viste.APRI, viste.stato('uno')); q = await pg.evaluate("(()=>{const r=document.querySelector('.uhand .uc').getBoundingClientRect();return[r.left+12,r.top+r.height/2]})()")
    await pg.mouse.move(*q); await pg.wait_for_timeout(800)
    r = await pg.evaluate("(()=>{const l=document.querySelector('.lente');if(!l)return null;const a=l.getBoundingClientRect(),c=l.firstElementChild.getBoundingClientRect();return[c.width,a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight]})()")
    check(r and r[0] > 180 and r[1], f'computer: carta grande di fianco, dentro lo schermo {r}')
    await pg.mouse.move(5, 5); await pg.wait_for_timeout(100); check(await pg.evaluate("!document.querySelector('.lente')"), 'togliendo il mouse sparisce')
    # anteprima e conferma: Valle del Raccolto
    await pg.evaluate(viste.APRI, viste.stato('harvest')); e0 = await pg.evaluate('G.evn')
    await pg.evaluate("document.querySelectorAll('.hmarket .mk')[1].click()"); await pg.evaluate("document.querySelector('.hcell.tgt.empty').click()"); await pg.wait_for_timeout(100)
    check(await pg.evaluate(f"G.evn==={e0}&&!!document.querySelector('.hcell.dove .hc2')&&!document.querySelector('[data-conferma]').disabled"), 'raccolto: la mossa si vede in anteprima e non è ancora inviata')
    await pg.keyboard.press('Escape'); check(await pg.evaluate("!ui.hdove&&!!ui.hsel"), 'raccolto: Esc toglie il posto ma non la carta')
    await pg.evaluate("document.querySelector('.hcell.tgt.empty').click()"); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); check(await pg.evaluate('G.evn') > e0, 'raccolto: Invio conferma')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()
    ctx, pg = await apri_vista(b, srv, 'telefono', touch=True); await pg.evaluate(viste.APRI, viste.stato('briscola'))
    c = await ctx.new_cdp_session(pg); q = await pg.evaluate("(()=>{const r=document.querySelector('#hand .card').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()")
    await c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': q[0], 'y': q[1]}]}); await pg.wait_for_timeout(700)
    check(await pg.evaluate("!!document.querySelector('.lente')"), 'telefono: tenendo premuto la carta si ingrandisce')
    await c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await pg.wait_for_timeout(200)
    check(await pg.evaluate("!document.querySelector('.lente')&&ui.sel.length===0"), 'telefono: lasciando si chiude e la carta non è scelta')
    await pg.touchscreen.tap(*q); await pg.wait_for_timeout(200); check(await pg.evaluate('ui.sel.length===1'), 'telefono: un tocco breve la sceglie')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_regicidi(b, srv):
    """I tre Regicidi: un turno intero da tastiera, anteprima accanto al nemico, chi ha giocato che cosa, valori di scarto che non coprono la carta, storia dal menu, registro lungo."""
    ctx, pg = await apri_vista(b, srv); ev = pg.evaluate
    async def premi(*tasti):
        for t in tasti: await pg.keyboard.press(t); await pg.wait_for_timeout(60)
    await ev("__rg.SP=.02")
    # stato di prova: tocca ad Anna, mano nota, Fante di Picche
    PRONTO = """([g,extra])=>{const E=ENG[g];let s=E.newGame(2,['Anna','Bartolomeo'],{});const c=E.clone(s);if(c.cls)c.cls=['war','gua'];
      const metti=(p,l)=>{const via=c.hands[p];c.hands[p]=[];c.tav.push(...via);l.forEach(x=>{for(const z of[c.tav,...c.hands]){const i=z.indexOf(x);if(i>=0)z.splice(i,1)}c.hands[p].push(x)})};
      metti(0,['4S','3H','5C','10H','9D','8H']);metti(1,['2S','2D','7H','10C','6D']);const tutti=[c.en.c,...c.castle];c.en.c='JS';c.castle=tutti.filter(x=>x!=='JS');Object.assign(c,extra);
      while(c.log.length<50)c.log.unshift('Riga di prova del registro');c.g=g;c.gid='rg'+g;return{s:c,io:0,opts:{}}}"""
    for g in ('regicide', 'regix'):
        await ev(viste.APRI, await ev(PRONTO, [g, {}])); e0 = await ev('G.evn')
        m = viste.problemi(await ev(viste.MISURE)); check(not m, f'{g}, computer: dopo 50 righe di registro tutto in vista ({m})')
        check(await ev("document.querySelector('#boss .card').getBoundingClientRect().height>=innerHeight*.33"), f'{g}, computer: il nemico è alto almeno un terzo dello schermo')
        await premi('3'); r = await ev("[ui.sel.join(),(document.querySelector('.rg-dopo.vita')||{}).textContent,(document.querySelector('.rg-prev')||{}).textContent]")
        check(r[0] == '5C' and '10' in (r[1] or '') and 'danno 10' in r[2] and 'poi subisci 10' in r[2], f'{g}: 3 sceglie la terza carta, accanto al nemico la vita che resta e il colpo che arriva ({r})')
        await premi('Escape'); check(await ev("ui.sel.length===0&&!document.querySelector('.rg-dopo')"), f'{g}: Esc lascia la scelta')
        await premi('3', 'Enter'); await pg.wait_for_function(f"G.evn>{e0}&&!ui.anim&&G.phase==='discard'", timeout=9000)
        check(await ev("document.querySelector('#played .rg-gr small').textContent==='Anna'&&document.querySelectorAll('#played .ultima').length===1"), f'{g}: sul campo si legge chi ha giocato la carta')
        await premi('5', 'Enter'); await pg.wait_for_function("G.cur===1&&!ui.anim", timeout=9000); check(True, f'{g}: con 5 e Invio si para il colpo: un turno intero senza mouse')
    # il valore da scartare sta lontano dal valore e dal seme
    for g in ('regicide', 'regix', 'rlegacy'):
        for f in viste.FORMATI:
            await viste.formato(pg, f); st = viste.stato(g)
            if g == 'rlegacy': st['s'].update(phase='discard', owed=10)
            await ev(viste.APRI, st)
            r = await ev("""(()=>{const c=[...document.querySelectorAll('#hand .slot')].map(s=>({s:s.getBoundingClientRect(),c:s.querySelector('.card').getBoundingClientRect(),d:s.querySelector('.dv').getBoundingClientRect()}));
              return{n:c.length,sotto:c.every(x=>x.d.top>x.c.top+x.c.height*.5),visti:c.every((x,i)=>{const q=document.elementFromPoint(x.c.left+x.c.width*.2,x.c.top+x.c.height*.13);return!!q&&!!q.closest('.slot')&&q.closest('.slot').getBoundingClientRect().left===x.s.left})}})()""")
            check(r['n'] > 1 and r['sotto'] and r['visti'], f'{g} {f}: il valore di scarto è in basso, valore e seme di ogni carta si vedono ({r})')
    # posti: nomi interi e classe; tratto e classe si leggono senza aprire finestre
    await viste.formato(pg, 'telefono'); st = await ev(PRONTO, ['regix', {}]); st['s']['en']['tr'] = 'arm'; await ev(viste.APRI, st)
    check(await ev("document.querySelectorAll('.h2-p .rxc').length===2&&document.querySelector('.rxbar').getBoundingClientRect().height<=54"), 'regix, telefono: classe nei posti, potere in una riga sola')
    await ev("document.querySelector('.rxbar .rxp').click()"); check('5 danni in più' in await pg.inner_text('.rxinfo'), 'regix: al tocco si legge il potere per intero'); await premi('Escape'); check(await ev('!ui.rxinfo'), 'regix: Esc chiude')
    await viste.formato(pg, 'computer'); await ev(viste.APRI, st); q = await ev("(()=>{const r=document.querySelector('.sigillo').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()")
    await pg.mouse.move(*q); await pg.wait_for_timeout(800); check(await ev("/2 danni in meno/.test((document.querySelector('.lente')||{}).textContent||'')"), 'regix, computer: il tratto si legge passando il mouse'); await pg.mouse.move(5, 5)
    # la storia si rilegge dal menu di gioco
    await ev(viste.APRI, viste.stato('regicide')); await ev("document.querySelector('[data-a=cfg]').click()"); await pg.locator('.pausa [data-a=m-story]').click(timeout=4000)
    check(await ev("ui.story&&!ui.cfg&&!!document.querySelector('.box.story')&&document.querySelectorAll('.box.story p').length===STORY.length"), 'regicide: «Il Regno Caduto» si rilegge dal menu di gioco')
    await premi('Escape'); check(await ev("!ui.story&&!document.querySelector('.box.story')&&!ui.cfg"), 'regicide: Esc torna al tavolo')
    # Campagna: tavolo largo, percorso che si legge
    await ev(viste.APRI, viste.stato('rlegacy')); r = await ev("document.querySelector('.h2-tav').getBoundingClientRect().width/innerWidth"); check(r >= .6, f'rlegacy, computer: il tavolo usa almeno il 60% della larghezza ({r:.2f})')
    check(await ev("document.querySelector('#boss .card').getBoundingClientRect().height>=innerHeight*.28&&new Set([...document.querySelectorAll('#hand .slot')].map(e=>Math.round(e.getBoundingClientRect().top))).size===1"), 'rlegacy, computer: nemico grande e sette carte su una fila sola')
    await ev(viste.APRI, await ev(viste.MASSIMO, ['rlegacy', viste.NOMI])); await ev("document.querySelector('[data-a=rlmis][data-v=\"5\"]').click()")
    check(await ev("document.querySelector('.rl-qui').textContent.includes(RLEG.MIS[5].n)"), 'rlegacy: toccando una tappa si legge che missione è')
    # scalata della torre: mappa e scelte dentro la pagina, nei due formati
    TORRE = """(w)=>{const s=RGX.newGame(1,['Anna'],{modo:'campagna'}),r=s.camp;if(w){r.at=2;r.node=r.map[2][0].id;r.phase='choice';s.fase='choice';r.choice=w==='forge'?{type:'forge'}:{type:'reward',opts:[{t:'card',c:'8H'},{t:'sig',k:'aff'},{t:'art',k:'occ'}]}}s.g='regix';s.gid='t'+w;return{s,io:0,opts:{}}}"""
    for w in ('', 'reward', 'forge'):
        for f in viste.FORMATI:
            await viste.formato(pg, f); await ev(viste.APRI, await ev(TORRE, w)); m = viste.problemi(await ev(viste.MISURE)); check(not m, f'torre {w or "mappa"} {f}: tutto in vista ({m})')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_armonie_e_cascata(b, srv):
    """Armonie e Terre di Cascata: esagoni e segnalini grandi, anteprima, annulla e conferma; la mappa si trascina, si pizzica e si ingrandisce."""
    ctx, pg = await apri_vista(b, srv, 'telefono', touch=True); ev = pg.evaluate
    largo = "(q=>Math.min(...[...document.querySelectorAll(q)].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getBoundingClientRect().width)))"
    await ev(viste.APRI, viste.stato('accordi')); e0 = await ev('G.evn')
    check(await ev(largo + "('.ac-tap')") >= 48, 'armonie, telefono: caselle di almeno 48 px')
    await ev("document.querySelector('.ac-tap').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await pg.wait_for_timeout(100)
    check(await ev(f"G.evn==={e0}&&!!document.querySelector('.ac-ghost')&&!!document.querySelector('.cfb-d')") and await ev(largo + "('.ac-tap')") >= 48, 'armonie: il disco si vede in anteprima, coi punti, e la plancia resta grande')
    await ev("document.querySelector('[data-a=acno]').click()"); await pg.wait_for_timeout(80); check(await ev("!ui.acp&&!document.querySelector('.ac-ghost')"), 'armonie: Annulla toglie il disco')
    await ev("(()=>{ui.acrow='mine';render()})()"); await pg.wait_for_timeout(80)
    check(await ev("(()=>{const t=document.querySelector('.ac-tabs').getBoundingClientRect(),r=document.querySelector('.ac-row').getBoundingClientRect();return r.top-t.bottom<4})()"), 'armonie: il contenuto sta subito sotto le linguette')
    await ev(viste.APRI, viste.stato('valle')); e0 = await ev('G.evn')
    check(await ev(largo + "('.vboard .vtk')") >= 17, f"cascata, telefono: animali ammessi leggibili ({await ev(largo + '(`.vboard .vtk`)'):.0f} px)")
    c = await ctx.new_cdp_session(pg); q = await ev("(()=>{const r=document.querySelector('.vwrap').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()")
    async def tocca(t, *p): await c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(p)]}); await pg.wait_for_timeout(30)
    await tocca('touchStart', q); await tocca('touchMove', (q[0] + 30, q[1])); await tocca('touchMove', (q[0] + 60, q[1] + 20)); await tocca('touchEnd')
    check(await ev("VMap.x>0&&VMap.y>0&&VMap.s===1"), 'cascata: un dito trascina la mappa')
    await tocca('touchStart', (q[0] - 30, q[1]), (q[0] + 30, q[1])); await tocca('touchMove', (q[0] - 50, q[1]), (q[0] + 50, q[1])); await tocca('touchMove', (q[0] - 80, q[1]), (q[0] + 80, q[1])); await tocca('touchEnd')
    check(await ev("VMap.s>1.5"), f"cascata: due dita ingrandiscono ({await ev('VMap.s'):.2f})")
    await ev("render()"); await pg.wait_for_timeout(120); check(await ev("VMap.s>1.5&&document.querySelector('.vmap').getAttribute('transform').includes(VMap.s.toFixed(3))"), "cascata: l'ingrandimento resta dopo un ridisegno")
    await pg.tap('.vzoom .ce'); check(await ev("!VMap.fuori"), 'cascata: Centra rimette a posto la mappa')
    check(not pg.errs, f'telefono: nessun errore JS {pg.errs[:2]}'); await ctx.close()
    ctx, pg = await apri_vista(b, srv); ev = pg.evaluate
    for gid in ('accordi', 'valle'):
        for w in (1100, 1366, 1920):
            await pg.set_viewport_size({'width': w, 'height': 800}); await ev(viste.APRI, viste.stato(gid))
            r = await ev("(()=>{const l=[...document.querySelectorAll('.h2-top button,.h2-top .logo,.h2-fatti span,.h2-tab button,.h2-posti,.h2-tav')].map(e=>e.getBoundingClientRect()).filter(r=>r.width),x=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1,c=(a,b)=>a.left<=b.left&&a.right>=b.right&&a.top<=b.top&&a.bottom>=b.bottom;return l.some((a,i)=>l.slice(i+1).some(b=>x(a,b)&&!c(a,b)&&!c(b,a)))})()")
            check(not r, f'{gid} a {w} px: niente si sovrappone in alto e ai lati')
    await viste.formato(pg, 'computer'); await ev(viste.APRI, viste.stato('accordi')); await pg.keyboard.press('2'); await pg.wait_for_timeout(80); check(await ev('ui.acj===1'), 'armonie: 2 sceglie il secondo disco')
    await ev(viste.APRI, viste.stato('valle')); e0 = await ev('G.evn'); await pg.keyboard.press('1'); await pg.wait_for_timeout(80)
    q = await ev("(()=>{const r=document.querySelector('.vboard [data-a=vspot]').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); await pg.mouse.move(*q); await pg.wait_for_timeout(100)
    check(await ev("document.querySelectorAll('.vhov image').length>1&&!ui.vspot"), 'cascata: al passaggio del mouse si vede la tessera')
    await pg.keyboard.press('r'); await pg.wait_for_timeout(100); check(await ev('ui.vrot===5&&!ui.rules'), 'cascata: R gira la tessera e non apre le regole')
    await pg.mouse.wheel(0, -240); await pg.wait_for_timeout(60); check(await ev('VMap.s>1'), 'cascata: la rotella ingrandisce'); await ev("VMap.passo('0')")
    await pg.mouse.click(*q); await pg.wait_for_timeout(100); check(await ev(f"!!ui.vspot&&G.evn==={e0}&&!!document.querySelector('.cfb-d')"), 'cascata: anteprima coi punti previsti'); await pg.keyboard.press('Escape'); check(await ev('!ui.vspot&&ui.vtile===0'), 'cascata: Esc toglie il posto ma non la tessera')
    await pg.mouse.click(*q); await pg.keyboard.press('Enter'); await pg.wait_for_function(f'G.evn>{e0}&&!ui.anim&&!ui.busy', timeout=8000); check(await ev("G.phase==='token'||G.cur!==0"), 'cascata: Invio posa la tessera')
    if await ev("G.phase==='token'&&myTurn()"):
        e0 = await ev('G.evn'); await ev("document.querySelector('.vboard [data-a=vtok]').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await pg.wait_for_timeout(100)
        check(await ev(f"G.evn==={e0}&&!!document.querySelector('[data-a=vtgo]')&&!!document.querySelector('.cfb-d')"), "cascata: anche l'animale ha anteprima e punti"); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500); check(await ev(f'G.evn>{e0}'), "cascata: Invio posa l'animale")
    check(not pg.errs, f'computer: nessun errore JS {pg.errs[:2]}'); await ctx.close()
    # partite intere giocate dall'interfaccia, un posto solo: si arriva sempre alla tabella finale
    async def intera(gid):
        cx, p = await apri_vista(b, srv, 'telefono')
        await p.evaluate("async(g)=>{await startGame(g,[{dev:ME.dev,k:'m',name:'Anna'}],defOpts(g));await Q;ui.story=false;__rg.SP=.001;render()}", gid)
        fine = await p.evaluate("""async()=>{const t0=Date.now(),no=/^(rules|cfg|fxsheet|tasti|askstopx?|tolobby|rematch|mus|vzoom|vview|acview|vgoal|acgoal|chatd|vcancel|acno|acsx|acrow|acopen|vwmode|vfree|vrot|achold)$/;let k=3;const cas=n=>{k=(k*1664525+1013904223)%4294967296;return k%n};
          while(!G.over&&Date.now()-t0<90000){if(ui.anim||ui.busy){await new Promise(r=>setTimeout(r,4));continue}
           let l=[...document.querySelectorAll('#app .ac-sheet [data-a],#app .modal [data-a]')].filter(e=>!e.disabled&&!no.test(e.dataset.a));if(!l.length&&ui.acs){ui.acs=null;render()}
           if(!l.length)l=[...document.querySelectorAll('#app [data-conferma]')];if(!l.length)l=[...document.querySelectorAll('#app [data-a]')].filter(e=>!e.disabled&&!no.test(e.dataset.a));
           if(!l.length){if(G.hold&&G.hold.length){ui.acj=((ui.acj||0)+1)%G.hold.length;render()}}else l[cas(l.length)].dispatchEvent(new MouseEvent('click',{bubbles:true}));await new Promise(r=>setTimeout(r,2))}
          for(let i=0;i<60&&!document.querySelector('.vscore');i++)await new Promise(r=>setTimeout(r,100));return[!!G.over,!!document.querySelector('.vscore'),G.turn||G.evn]}""")
        check(fine[0] and fine[1], f"{gid}: una partita intera dall'interfaccia arriva ai punti {fine}"); check(not p.errs, f'{gid}: nessun errore JS {p.errs[:2]}'); await cx.close()
    await intera('valle'); await intera('accordi')

# tavoli di carte «pieni», per misurare la vista dove è più difficile: 8 combinazioni per parte a Burraco (con burraco pulito e sporco), 12 a Machiavelli
BUR_PIENO = """()=>{const s=ENG.burraco.newGame(4,['Anna','Bartolomeo','Carla','Domenico'],{target:'2005'}),m=l=>BURR.validate(l),seq=(k,u,l)=>m(l.map(r=>k+r+u));s.g='burraco';s.gid='pieno';
 const tutte=[...s.hands.flat(),...s.pozz.flat(),...s.disc,...s.deck];
 s.melds=[[seq('a','H',['3','4','5','6','7','8','9','10','J']),seq('a','S',['3','4','5']),seq('b','C',['7','8','9','10','J','Q','K']),m(['aKH','bKH','aKS','bKS']),m(['aAH','aAS','bAS']),m(['a4D','b4D','a4C']),m(['aQH','bQH','aQD']),m(['a9D','b9D','a9S'])],
  [m(['a10D','b10D','a10S','b10S','b10H','b10C','aX1']),seq('b','H',['3','4','5','6','7','8','9']),m(['a5D','b5D','a5C']),m(['aJS','bJS','aJD']),m(['a8D','b8D','a8S']),m(['a6D','b6D','a6C']),m(['a3D','b3D','a3C']),m(['aKD','bKD','aKC'])]];
 const via=new Set(s.melds.flat().flatMap(x=>x.cards)),r=tutte.filter(c=>!via.has(c)).sort(),una=['b6S','bJH','b7S'];s.hands=[una.concat(r.filter(c=>!una.includes(c)).splice(0,8)),[],[],[]];
 const q=r.filter(c=>!s.hands[0].includes(c));s.hands[1]=q.splice(0,5);s.hands[2]=q.splice(0,8);s.hands[3]=q.splice(0,3);s.disc=q.splice(0,12);s.deck=q;s.pozz=[];s.pozzTaken=[true,true];s.scores=[1240,985];s.cur=0;s.phase='play';s.ev=[];return{s,io:0}}"""
MAC_PIENO = """()=>{let s;for(let g=1;g<40;g++){let x=g*77+5;MACH.setRnd(()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296});s=MACH.newGame(3,['Anna','Bartolomeo','Carla']);
  for(let i=0;i<300&&!s.over&&s.table.length<12;i++){const r=MACH.suggest(s.table,s.hands[s.cur],30);s=MACH.act(s,r?{t:'play',table:r.table}:{t:'draw'}).s}if(!s.over&&s.table.length>=12)break}MACH.setRnd(Math.random);s.g='machiavelli';s.gid='pieno';s.ev=[];return{s,io:s.cur}}"""

async def sc_tavoli_di_carte(b, srv):
    """Briscola, Scopa, Burraco e Machiavelli: ultima presa, presa in due tocchi, combinazioni accese, trascinamento, annulla passo per passo, tavoli pieni nei due formati."""
    for f in viste.FORMATI:
        ctx, pg = await apri_vista(b, srv, f, touch=f == 'telefono'); ev = pg.evaluate; await ev('__rg.SP=.05')
        async def apri(st): await pg.wait_for_function('!ui.anim&&!ui.busy', timeout=15000); await ev(viste.APRI, st); await pg.wait_for_timeout(120)
        async def mossa(e0): await pg.wait_for_function(f'G.evn>{e0}&&!ui.anim&&!ui.busy', timeout=8000)
        c = lambda q: f"(e=>{{if(!e)return 0;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}})(document.querySelector({json.dumps(q)}))"
        async def trascina(da, a, lento=0):
            x, y = await ev(c(da)); u, w = await ev(c(a))
            if f == 'computer':
                await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 14, y - 14); await pg.mouse.move(u, w, steps=4); k = await ev("document.querySelectorAll('.meta').length"); await pg.mouse.up()
            else:
                t = await ctx.new_cdp_session(pg); d = lambda n, *p: t.send('Input.dispatchTouchEvent', {'type': n, 'touchPoints': [{'x': i, 'y': j} for i, j in p]})
                await d('touchStart', (x, y)); await pg.wait_for_timeout(lento); await d('touchMove', (x + 14, y - 14)); await d('touchMove', ((x + u) / 2, (y + w) / 2)); await d('touchMove', (u, w)); await pg.wait_for_timeout(40); k = await ev("document.querySelectorAll('.meta').length"); await d('touchEnd')
            await pg.wait_for_timeout(120); return k
        # Briscola: la carta trascinata finisce davanti al mio posto, il mazzetto mostra l'ultima presa, le coppie hanno due colori
        await apri(viste.stato('briscola')); await ev("(()=>{const i=document.querySelector('.mzp:not([disabled])');i.click()})()"); await pg.wait_for_timeout(80)
        check(await ev("document.querySelectorAll('.zcarte .card').length===G.n"), f"briscola {f}: un tocco sul mazzetto mostra l'ultima presa"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(80)
        check(await ev("!document.querySelector('.zf')"), f'briscola {f}: Esc chiude il foglio')
        e0 = await ev('G.evn'); await trascina('#hand .card', '#trick', 600); await mossa(e0); check(True, f'briscola {f}: trascinare una carta la gioca')
        await ev(viste.APRI, await ev(viste.MASSIMO, ['briscola', viste.NOMI])); r = await ev("[0,1,2,3].map(i=>[getComputedStyle(document.getElementById('av'+i)).backgroundColor,document.getElementById('pz'+i).closest('.br-p').className.match(/t\\d/)[0]].join())")
        check(r[0] == r[2] and r[1] == r[3] and r[0] != r[1], f'briscola {f}: le due coppie si riconoscono dal colore {r}')
        # Scopa: presa unica in due tocchi; più prese, una scelta per ognuna; scope in vista
        st = await ev("()=>{const s=IT.SCOPA.newGame(4,['Anna','Bartolomeo','Carla','Domenico']);s.g='scopa';s.gid='sc';s.cur=0;s.hands[0]=['7D','RC','4S'];s.table=['3C','4B','2S','5D','6B','1C'];s.taken=[['5B','5C','1B','1D'],['3D','3S']];s.scope=[1,1];s.sc=[['5B'],['3D']];s.last={p:3,c:'3D',take:['3S']};s.ev=[];return{s,io:0}}")
        await apri(st); check(await ev("document.querySelectorAll('.mzt .card').length===2"), f'scopa {f}: le scope stanno di traverso nei mazzetti')
        await ev("document.querySelector('#hand [data-v=\"7D\"]').click()"); await pg.wait_for_timeout(80); check(await ev("document.querySelectorAll('[data-a=prendi]').length===IT.SCOPA.options(G.table,'7D').length&&document.querySelectorAll('.tslot.can').length>3"), f'scopa {f}: una scelta per ogni presa possibile')
        m = viste.problemi(await ev(viste.MISURE)); check(not m, f'scopa {f}: con le scelte aperte tutto resta in vista {m}'); await pg.keyboard.press('Escape')
        e0 = await ev('G.evn'); await ev("document.querySelector('#hand [data-v=\"4S\"]').click()"); await pg.wait_for_timeout(60); check(await ev(f"G.evn==={e0}&&document.querySelectorAll('.tslot.tsel').length===1"), f'scopa {f}: primo tocco, la presa si illumina')
        await ev("document.querySelector('#hand [data-v=\"4S\"]').click()"); await mossa(e0); check(await ev("G.taken[0].includes('4B')&&G.last.take[0]==='4B'"), f'scopa {f}: secondo tocco, presa fatta')
        # Burraco pieno
        await apri(await ev(BUR_PIENO)); m = viste.problemi(await ev(viste.MISURE)); check(not m, f'burraco {f}: 8 combinazioni per parte, mano, scarti e comandi in vista {m}')
        r = await ev("(()=>{const q=[...document.querySelectorAll('.bband.noi .bm')],b=document.querySelector('.bband.noi').getBoundingClientRect();return[q.length,q.filter(e=>{const r=e.getBoundingClientRect();return r.bottom<=b.bottom+1&&r.right<=b.right}).length,document.querySelectorAll('.bm.bp').length,document.querySelectorAll('.bm.bs').length]})()")
        check(r == [8, 8, 3, 1], f'burraco {f}: tutte le nostre combinazioni intere, burraco pulito e sporco distinti {r}')
        await ev("document.querySelector('#hand [data-v=b6S]').click()"); await pg.wait_for_timeout(80); check(await ev("[...document.querySelectorAll('.bm.can')].map(e=>e.id).join()==='bm0_1'"), f'burraco {f}: si accende solo la combinazione che accetta la carta')
        e0 = await ev('G.evn'); await ev("document.querySelector('.bm.can').click()"); await mossa(e0); check(await ev("G.melds[0][1].cards.length===4"), f'burraco {f}: un tocco la attacca')
        e0 = await ev('G.evn'); k = await trascina('#hand [data-v=b7S]', '#bm0_1'); await mossa(e0); check(k == 2 and await ev("G.melds[0][1].cards.length===5"), f'burraco {f}: trascinata sulla combinazione (mete {k})')
        e0 = await ev('G.evn'); await trascina('#hand [data-v=bJH]', '#bdisc'); await mossa(e0); check(await ev("G.disc[G.disc.length-1]==='bJH'&&G.cur===1"), f'burraco {f}: trascinata sugli scarti')
        await ev("document.querySelector('.bband.loro .bm').click()"); await pg.wait_for_timeout(80); check(await ev("document.querySelectorAll('.zcarte .card').length>=3"), f'burraco {f}: un tocco ingrandisce la combinazione'); await ev("(()=>{ui.z=null;render()})()")
        # Machiavelli pieno
        await apri(await ev(MAC_PIENO)); m = viste.problemi(await ev(viste.MISURE)); r = await ev("(()=>{const w=[...document.querySelectorAll('.mmh .card')].map(e=>e.offsetWidth),t=document.querySelector('.mach').getBoundingClientRect();return[document.querySelectorAll('.mm').length,Math.min(...w),[...document.querySelectorAll('.mm')].every(e=>e.getBoundingClientRect().right<=t.right)]})()")
        check(not m and r[0] >= 12 and r[1] >= 44 and r[2], f'machiavelli {f}: 12 combinazioni con carte di almeno 44 px, mano e comandi in vista {r} {m}')
        t0 = await ev('JSON.stringify([ui.mt,ui.mh])'); await ev("document.querySelector('#mtab [data-a=mc]').click()"); await pg.wait_for_timeout(50); await ev("document.querySelector('.mnuova').click()"); await pg.wait_for_timeout(50)
        check(await ev("document.querySelectorAll('.mm.bad .mmx').length>=1&&(!document.querySelector('[data-a=mgo]')||document.querySelector('[data-a=mgo]').disabled)"), f'machiavelli {f}: ciò che non è valido è in rosso e non si conferma'); t1 = await ev('JSON.stringify([ui.mt,ui.mh])')
        await ev("document.querySelector('.mnuova').scrollIntoView({block:'nearest'})"); k = await trascina('#hand [data-a=mc]', '.mnuova'); check(k >= 12 and await ev("ui.mst.length===2"), f'machiavelli {f}: carta trascinata dalla mano (mete {k})')
        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(50); check(await ev('JSON.stringify([ui.mt,ui.mh])') == t1, f'machiavelli {f}: annulla un passo'); await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(50)
        check(await ev('JSON.stringify([ui.mt,ui.mh])') == t0, f"machiavelli {f}: ancora, e il tavolo è com'era")
        e0 = await ev('G.evn'); await pg.keyboard.press('d'); await mossa(e0); check(True, f'machiavelli {f}: D pesca')
        check(not pg.errs, f'{f}: nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_sabotatori(b, srv):
    """Sabotatori: miniera intera all'inizio, galleria in due tocchi, verso scelto da sé e Ruota, bersagli, meta guardata solo da chi ha la mappa, pizzico, mouse e tastiera."""
    ctx, pg = await apri_vista(b, srv, 'telefono', touch=True); st = viste.stato('saboteur'); io = st['io']; copia = lambda: json.loads(json.dumps(st)); fermo = lambda: pg.wait_for_function('!ui.anim&&!ui.busy', timeout=9000)
    DENTRO = """(()=>{const m=document.querySelector('.mine').getBoundingClientRect(),v=['0_0','8_-2','8_0','8_2'].map(k=>document.getElementById('cell'+k).getBoundingClientRect());return[v.every(r=>r.left>=m.left&&r.right<=m.right&&r.top>=m.top&&r.bottom<=m.bottom),Math.round(v[0].width)]})()"""
    nuovo = await pg.evaluate(viste.MASSIMO, ['saboteur', viste.NOMI])
    for f, w in (('telefono', 34), ('computer', 64)):
        await viste.formato(pg, f); await pg.evaluate(viste.APRI, nuovo); r = await pg.evaluate(DENTRO); check(r[0] and r[1] >= w, f'{f}: partenza e tre mete visibili a inizio partita {r}')
    # due tocchi: carta, casella
    await viste.formato(pg, 'telefono'); x = copia(); x['s']['hands'][io] = ['P006', 'A041', 'A042', 'A065', 'A059', 'P022']; await pg.evaluate(viste.APRI, x); e0 = await pg.evaluate('G.evn')
    check(await pg.evaluate("document.querySelectorAll('.cell.imb').length>3&&!document.querySelector('.cell.hot')"), 'prima di scegliere si vedono gli imbocchi aperti')
    await pg.tap('#hand [data-v="P006"]'); await pg.wait_for_timeout(300)
    r = await pg.evaluate("""(()=>{const q=document.querySelector('.sruota');if(!q)return null;const a=q.getBoundingClientRect(),h=[...document.querySelectorAll('.cell.hot')];return{lato:a.width,caselle:h.length,anteprime:h.filter(c=>c.querySelector('.ghost svg')).length,
      giusti:h.every(c=>{const[x,y]=c.dataset.v.split(',').map(Number);return SAB.placements(G,'P006').some(p=>p.x===x&&p.y===y&&p.r===sabVerso(sabCaselle(G,'P006').get(c.dataset.v)))})}})()""")
    check(r and r['lato'] >= 43 and r['caselle'] == r['anteprime'] > 3 and r['giusti'], f'scelta la carta: caselle valide con la tessera già nel verso giusto, Ruota accanto ({r})')
    g0 = await pg.evaluate("document.querySelector('.grid').innerHTML"); await pg.tap('.sruota'); await pg.wait_for_timeout(120); check(await pg.evaluate("document.querySelector('.grid').innerHTML") != g0 and await pg.evaluate('ui.srot===1'), 'Ruota gira le anteprime')
    # tocco impreciso, tra due caselle: vale la più vicina
    v = await pg.evaluate("(()=>{const c=[...document.querySelectorAll('.cell.hot')].sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0],r=c.getBoundingClientRect();return[c.dataset.v,r.left+r.width/2,r.top-7]})()")
    await pg.touchscreen.tap(v[1], v[2]); await pg.wait_for_function(f'G.evn>{e0}', timeout=6000); await fermo()
    check(await pg.evaluate("v=>G.board[v]&&G.board[v].id==='P006'", v[0]), 'due tocchi, anche imprecisi: la galleria è posata'); check(await pg.evaluate("document.querySelectorAll('.mine .ultima').length===1"), 'resta segnata come ultima mossa')
    r = await pg.evaluate("(async()=>{const m=()=>{render.ora();return Math.round(document.querySelector('.mine').offsetHeight)},a=m();ui.sel=[G.hands[G.cur][0]];const b=m();ui.sel=[];ui.anim=true;const c=m();ui.anim=false;render.ora();return[a,b,c]})()"); check(max(r) - min(r) <= 1, f'la miniera non cambia misura scegliendo o durante la mossa {r}')
    # azioni: figure diverse, bersagli, carta non giocabile più scura
    x = copia(); x['s']['hands'][io] = ['A041', 'A044', 'A047', 'A050', 'A056', 'A059']; x['s']['broken'] = [{}, {'pick': True, 'lamp': True}, {}, {}, {}]; x['s']['broken'][io] = {'cart': True}; await pg.evaluate(viste.APRI, x)
    r = await pg.evaluate("({fig:new Set([...document.querySelectorAll('#hand .azione')].map(e=>e.innerHTML)).size,scure:document.querySelectorAll('#hand .nog').length,emoji:/\\p{Extended_Pictographic}/u.test(document.getElementById('app').innerText),rotti:document.querySelectorAll('.h2-dx .h2-posti .sat.rotto').length})")
    check(r == {'fig': 6, 'scure': 0, 'emoji': False, 'rotti': 3}, f'sei azioni, sei figure; attrezzi rotti sul posto di ognuno ({r})')
    await pg.evaluate("G.broken=G.names.map(()=>({}));render()"); check(await pg.evaluate("document.querySelectorAll('#hand .nog').length") == 2, 'senza attrezzi rotti le due Ripara sono più scure'); await pg.evaluate(viste.APRI, x)
    await pg.tap('#hand [data-v="A056"]'); await pg.tap('.h2-p.tgt >> nth=0'); await pg.wait_for_timeout(100); check(await pg.evaluate("document.querySelectorAll('.h2-az [data-a=sfixt]').length") == 2, 'riparazione doppia: si sceglie l’attrezzo')
    await pg.tap('.h2-az [data-v="lamp"]'); await pg.wait_for_function('G.broken[1].lamp===false', timeout=6000); await fermo(); check(True, 'riparata la lanterna')
    # mappa: chi l'ha giocata vede la meta, gli altri no
    await pg.evaluate(viste.APRI, x); await pg.tap('#hand [data-v="A059"]'); await pg.tap('.cell.sbircia >> nth=0'); await pg.wait_for_function("document.querySelectorAll('.cell.visto').length===1&&!ui.anim", timeout=9000); check(True, 'la meta guardata resta riconoscibile per chi ha la mappa')
    y = await pg.evaluate("({s:JSON.parse(JSON.stringify(G)),io:(G.cur+1)%5,opts:{}})"); y['s']['gid'] = 'altro'; y['io'] = (io + 2) % 5; await pg.evaluate(viste.APRI, y); check(await pg.evaluate("!document.querySelector('.cell.visto')"), 'gli altri vedono la meta coperta')
    # pizzico e trascinamento
    await pg.evaluate(viste.APRI, x); c = await ctx.new_cdp_session(pg); f = lambda *p: [{'x': a, 'y': q, 'id': i} for i, (a, q) in enumerate(p)]
    for t, p in (('touchStart', f((170, 330), (220, 330))), ('touchMove', f((150, 330), (240, 330))), ('touchMove', f((110, 330), (280, 330))), ('touchEnd', [])): await c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': p}); await pg.wait_for_timeout(40)
    await pg.wait_for_timeout(400); k, x0 = await pg.evaluate('[SZ.k,SZ.x]')
    for t, p in (('touchStart', f((250, 330))), ('touchMove', f((220, 330))), ('touchMove', f((180, 330))), ('touchEnd', [])): await c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': p}); await pg.wait_for_timeout(40)
    check(k > 1.5 and await pg.evaluate('SZ.x') > x0, f'due dita ingrandiscono, un dito sposta ({k:.2f})'); await pg.wait_for_timeout(400); await pg.tap('[data-a=szoom]'); check(await pg.evaluate('SZ.k===1') and (await pg.evaluate(DENTRO))[0], 'Vista intera torna a tutta la miniera')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()
    # computer: mouse e tastiera
    ctx, pg = await apri_vista(b, srv); x = copia(); x['s']['hands'][io] = ['P006', 'A041', 'A042', 'A065', 'A059', 'P022']; await pg.evaluate(viste.APRI, x)
    await pg.hover('#hand [data-v="P006"]'); check(await pg.evaluate("document.querySelectorAll('.cell.dove').length>3&&!ui.sel.length"), 'passando su una carta si accendono i posti dove va'); await pg.mouse.move(5, 5)
    await pg.keyboard.press('1'); check(await pg.evaluate("ui.sel[0]==='P006'"), '1 sceglie la prima carta'); await pg.keyboard.press('r'); check(await pg.evaluate('ui.srot===1&&!ui.rules'), 'R ruota')
    await pg.click('.cell.hot >> nth=0', button='right'); check(await pg.evaluate('ui.srot===0'), 'il tasto destro ruota'); await pg.keyboard.press('Escape'); check(await pg.evaluate('!ui.sel.length'), 'Esc annulla')
    await pg.keyboard.press('r'); check(await pg.evaluate("ui.rules==='saboteur'"), 'senza una galleria scelta R apre le regole'); await pg.keyboard.press('Escape'); e0 = await pg.evaluate('G.evn'); n0 = await pg.evaluate('Object.keys(G.board).length')
    await pg.keyboard.press('1'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('Enter'); await pg.wait_for_function(f'G.evn>{e0}', timeout=6000); await pg.wait_for_function('!ui.anim', timeout=9000); check(await pg.evaluate('Object.keys(G.board).length') == n0 + 1, 'un turno intero da tastiera: numero, freccia, Invio')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_passa_il_telefono(b, srv):
    # due o più giocatori sullo stesso telefono: ogni gioco con informazioni segrete ha il pulsante per scoprirle (prima, in tre giochi, la partita restava ferma)
    ctx, pg = await apri_vista(b, srv, 'telefono')
    for gid in ('spie', 'zucca', 'fantasma', 'briscola', 'scopa', 'burraco', 'machiavelli', 'uno', 'pets', 'kittens', 'trono', 'perudo', 'saboteur', 'azul', 'coloniduello'):
        r = await pg.evaluate("""async([gid,n])=>{const S=Array.from({length:n},(_,i)=>({dev:ME.dev,k:i?'g'+i:'m',name:'G'+i}));await startGame(gid,S);await Q;const c=needCover(),b=document.querySelector('[data-a=reveal]');if(c&&b){b.click();await new Promise(r=>setTimeout(r,60))}
          const o=[c,!!b,myTurn()];G=null;R.offSeats=null;ui.screen='room';render();return o}""", [gid, viste.POSTI[gid]])
        check(not r[0] or (r[1] and r[2]), f'{gid}: si passa il telefono e si gioca {r}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_tavoli_di_festa(b, srv):
    # Ultima Carta, Gattini, Bestie, Trono: mani leggibili, scelte annullabili, tasti propri, bersagli
    ctx, pg = await apri_vista(b, srv, 'telefono')
    async def apri(gid, muta, f='telefono'):
        await pg.wait_for_function('!ui.anim&&!ui.busy', timeout=15000); await viste.formato(pg, f); await pg.evaluate("['uk','kk','pk2','tk2'].forEach(k=>ui[k]=null);__rg.SP=.02")
        st = await pg.evaluate("([st,m])=>{(0,eval)('('+m+')')(st.s);st.io=st.s.cur;return st}", [viste.stato(gid), muta]); await pg.evaluate(viste.APRI, st)
    async def fatto(cond, msg):
        await aspetta(pg, cond, 8000); check(await pg.evaluate(cond), msg)
    tocca = lambda s: pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('manca '+s);e.click()}", s)
    # il punto dato (frazione di larghezza e altezza) di ogni carta non è coperto da un'altra
    SCOPERTE = """([sel,x,y])=>[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect(),p=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return!p||!e.contains(p)}).length"""
    q15 = "s=>{s.hands[s.cur]=['R1','R5','R9','RD','Y2','Y7','YS','G0','G4','GV','B3','B8','B6','WW','WF'];s.discard.push('R4');s.color='R'}"
    k10 = "s=>{s.phase='play';s.pend=null;s.hands[s.cur]=['defuse#1','nope#1','attack#1','favor#1','cat1#1','cat1#2','cat5#1','shuffle#1','future#1','skip#1']}"
    for f in viste.FORMATI:
        await apri('uno', q15, f); check(await pg.evaluate(SCOPERTE, ['.uhand .uc', .5, .45]) == 0 and await pg.evaluate("document.querySelectorAll('.uhand .uc').length") == 15, f'ultima carta {f}: con 15 carte ogni valore al centro è scoperto')
        await apri('kittens', k10, f); n = await pg.evaluate("[...document.querySelectorAll('.khand .kc>b')].filter(b=>{const r=b.getBoundingClientRect(),t=document.createRange();t.selectNodeContents(b);const q=t.getBoundingClientRect(),p=document.elementFromPoint(q.right-1,q.top+q.height/2);return q.width>r.width+1||q.height>r.height+1||!p||!b.parentElement.contains(p)}).map(b=>b.textContent)")
        check(n == [], f'gattini {f}: con 10 carte ogni nome è intero {n}')
    # gattini: scegliere ingrandisce, i bersagli si accendono, Esc annulla, il favore si può pagare con qualsiasi carta
    await tocca('.khand [data-v="favor#1"]'); check(await pg.evaluate("!!document.querySelector('.kscelte .kc.txt p')&&document.querySelectorAll('.h2-p.tgt').length===3"), 'gattini: la carta scelta mostra il testo e i bersagli')
    await pg.keyboard.press('Escape'); check(await pg.evaluate("!ui.ksel.length"), 'gattini: Esc annulla la scelta')
    await apri('kittens', "s=>{const b=(s.cur+1)%4;s.phase='nope';s.hands[s.cur]=['nope#1','skip#3'];s.pend={k:'nope',eff:{k:'skip'},by:b,n:0,q:[s.cur],cards:['skip#2']};s.discard.push('skip#2');s.turner=b}", 'computer')
    await pg.keyboard.press('n'); await fatto("G.log.some(l=>l.includes('NIET'))", 'gattini: N gioca il Niet')
    await apri('kittens', "s=>{const b=(s.cur+1)%4;s.phase='favor';s.hands[s.cur]=['defuse#1'];s.pend={k:'favor',from:b,to:s.cur};s.turner=b}"); await tocca('[data-a=ksel]'); await tocca('[data-a=kgive]'); await fatto("G.phase==='play'&&G.hands[G.cur].includes('defuse#1')", 'gattini: si può cedere anche il Disinnesco')
    await apri('kittens', "s=>{s.phase='play';s.pend=null;s.hands[s.cur]=['cat1#1','cat1#2','cat1#3'];s.hands[(s.cur+1)%4]=['skip#1']}"); io = await pg.evaluate('G.cur')
    for v in ('cat1#1', 'cat1#2', 'cat1#3'): await tocca(f'.khand [data-v="{v}"]')
    await tocca('.knomi [data-v=skip]'); await tocca(f'.gsc [data-v="{(io + 1) % 4}"]'); await aspetta(pg, f"G.hands[{io}].includes('skip#1')||G.phase==='nope'", 5000); check(await pg.evaluate("G.log.some(l=>l.includes('3 gatti uguali'))"), 'gattini: tris, nome e bersaglio')
    # ultima carta: U grida, il jolly chiede il colore, P pesca, il bersaglio di un +2 si vede
    await apri('uno', "s=>{s.hands[s.cur]=['R1','WW'];s.discard.push('R4');s.color='R';s.miss=null}", 'computer'); io = await pg.evaluate('G.cur')
    await pg.keyboard.press('u'); await tocca('.uhand [data-v=WW]'); check(await pg.evaluate("ui.uuno&&document.querySelectorAll('.ucb').length===4"), 'ultima carta: U prenota il grido, il jolly chiede il colore')
    await tocca('.ucb[data-v=B]'); await fatto(f"G.color==='B'&&G.hands[{io}].length===1&&G.miss==null", 'ultima carta: jolly blu con il grido')
    await apri('uno', "s=>{s.hands[s.cur]=['Y1','Y2'];s.discard.push('R4');s.color='R'}", 'computer'); await pg.keyboard.press('p'); await fatto(f"G.log.some(l=>/pesca una carta/.test(l))&&G.hands[{io}].length===3", 'ultima carta: P pesca')
    await apri('uno', "s=>{s.hands[s.cur]=['RD','R1','R2'];s.discard.push('R4');s.color='R';s.dir=1}", 'computer'); await pg.evaluate("window.__sc=[];const f=GIRO.scritta;window.__f=f;GIRO.scritta=(i,t,c)=>{__sc.push([i,t]);return f(i,t,c)};0"); await tocca('.uhand [data-v=RD]')
    await aspetta(pg, '__sc.length', 5000); r = await pg.evaluate("[__sc[0],[...document.querySelectorAll(GIRO.sel(__sc[0][0]))].some(e=>e.getBoundingClientRect().width>0)]"); check(r == [[(io + 1) % 4, '+2'], True], f'ultima carta: il +2 compare sul posto di chi lo subisce {r}'); await pg.evaluate('GIRO.scritta=__f')
    # bestie: carta, bersaglio, numero e tre passi indietro; il promemoria conta le copie uscite
    await apri('pets', "s=>{s.hands=s.hands.map(h=>h==null?5:h);s.out=s.out.map(()=>null);s.shield=s.shield.map(()=>false);s.hands[s.cur]=1;s.drawn=4}", 'computer')
    await pg.keyboard.press('1'); check(await pg.evaluate("ui.pw==='h'&&document.querySelectorAll('.gposto.tgt').length===3"), 'bestie: 1 sceglie la carta e accende i bersagli')
    await pg.keyboard.press('1'); check(await pg.evaluate("ui.pt!=null&&document.querySelectorAll('.pnum .b').length===10"), 'bestie: poi il numero da indovinare'); await pg.keyboard.press('5')
    check(await pg.evaluate("ui.pn===5&&!document.querySelector('[data-conferma]').disabled"), 'bestie: 5 è il numero')
    for k in range(3): await pg.keyboard.press('Escape')
    check(await pg.evaluate('ui.pw==null&&ui.pt==null&&ui.pn==null'), 'bestie: Esc torna indietro di un passo alla volta')
    r = await pg.evaluate("[...document.querySelectorAll('.pleg .plr')].reduce((t,e)=>t+e.querySelectorAll('u i:not(.on)').length,0)===[...G.played.flat(),...G.out.filter(c=>c!=null),...G.aside.up].length"); check(r, 'bestie: il promemoria segna le copie uscite')
    # trono: fin dove si può pescare, conferma dello scambio con i punti, spazio pesca
    await apri('trono', "s=>{s.row=['king','minstrel'];s.stacks=[{},{},{}];s.stacks[(s.cur+1)%3]={queen:2,minstrel:1}}", 'computer'); check(await pg.evaluate("document.querySelector('.tdice u').textContent==='6'&&/rischio \\d+%/.test(document.querySelector('.tdice').textContent)"), 'trono: «fino a 6» e il rischio')
    await tocca('[data-v=swap]'); await tocca('[data-a=ttg]'); n = await pg.evaluate("[document.querySelector('.cfb').textContent,G.evn]"); await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape'); check(await pg.evaluate('!ui.tm&&!ui.tj') and 'Menestrello' in n[0], f'trono: scambio in anteprima e annullato {n}')
    await pg.keyboard.press(' '); await fatto(f"G.evn>{n[1]}", 'trono: la barra spaziatrice pesca')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_dudo_trivia_teste_parole(b, srv):
    """Dudo, Trivia, Teste Matte, Parole in Codice: scorciatoie, misure, conta dei dadi, pedine che camminano, cronometro, doppio tocco; poi partite intere dall'interfaccia."""
    ctx, pg = await apri_vista(b, srv); ev = pg.evaluate
    ferma = lambda t=15000: pg.wait_for_function('!ui.anim&&!ui.busy', timeout=t)
    async def premi(*t):
        for k in t: await pg.keyboard.press(k); await pg.wait_for_timeout(50)
    # Dudo
    await ev(viste.APRI, viste.stato('perudo')); await ev('__rg.SP=.3'); q = await ev('ui.pq'); await premi('ArrowUp', 'ArrowRight', 'ArrowDown', '4')
    check(await ev(f'ui.pq==={q + 1}&&ui.pf===4'), 'dudo: frecce = quantità, 1–6 = faccia')
    check(await ev("document.querySelectorAll('.pseat .pcup').length===4&&document.querySelectorAll('.pstoria>span').length===1"), 'dudo: bicchieri di tutti e dichiarazioni precedenti sul tavolo')
    await premi('d'); await pg.wait_for_function("document.querySelector('.pdtav.conta')", timeout=4000)
    n = await ev("(async()=>{const v=new Set();while(document.querySelector('.pdtav.conta')){v.add(document.getElementById('pcount').textContent);await new Promise(r=>setTimeout(r,8))}return[...v].map(Number)})()"); await ferma()
    check(len(n) > 2 and n == sorted(n) and await ev("+document.getElementById('pcount').textContent===G.res.count&&document.querySelectorAll('.pscop .pd.hit').length===G.res.count&&getComputedStyle(document.querySelector('.pverdict')).visibility==='visible'"), f'dudo: D scopre, il conteggio sale {n} e arriva il verdetto')
    # Trivia
    for f, minimo in (('telefono', 360), ('computer', 620)):
        await viste.formato(pg, f); await ev(viste.APRI, viste.stato('quiz')); d = await ev("document.querySelector('.qb').getBoundingClientRect().width"); check(d >= minimo, f'trivia, {f}: tabellone di {d:.0f} px (almeno {minimo})')
    await ev("(()=>{const s=JSON.parse(JSON.stringify(G));s.phase='roll';s.pos[0]=0;G=s;ui.anim=false;render()})()"); await premi('r'); check(await ev("G.phase==='move'&&!ui.rules&&!!document.querySelector('.cubo')"), 'trivia: R tira e il dado rotola'); await ferma()
    await premi('r'); check(await ev('!!ui.rules'), 'trivia: quando non si tira, R apre le regole'); await premi('Escape')
    await ev("(()=>{const s=JSON.parse(JSON.stringify(G));s.roll=4;G=s;render()})()"); await premi('2')
    giro = await ev("(async()=>{const p=[];while(ui.anim){const e=document.querySelector('#fx>[style*=fixed]');if(e){const r=e.getBoundingClientRect();p.push([r.left+r.width/2,r.top+r.height/2])}await new Promise(r=>setTimeout(r,8))}const b=document.querySelector('.qb').getBoundingClientRect(),c=[b.left+b.width/2,b.top+b.height/2];return[p.length,Math.min(...p.map(q=>Math.hypot(q[0]-c[0],q[1]-c[1])))/b.width*2]})()")
    check(giro[0] > 5 and giro[1] > .7, f'trivia: la pedina percorre l\'anello, casella per casella {giro}')
    check(await ev("G.phase==='ask'&&document.querySelectorAll('.qz-r[data-k]').length===4"), 'trivia: la domanda prende la scena'); giusta = await ev('G.q.a'); await premi(str((giusta + 1) % 4 + 1)); await pg.wait_for_timeout(120)
    check(await ev(f"document.querySelectorAll('.qz-r')[{giusta}].matches('.si')&&!!document.querySelector('.qz-r.no')&&!!document.querySelector('.qz-es.no')"), 'trivia: 1–4 risponde, esito colorato'); await ferma()
    # Teste Matte
    for f in ('telefono', 'computer'):
        await viste.formato(pg, f); await ev(viste.APRI, viste.stato('zucca'))
        r = await ev("(()=>{const c=[...document.querySelectorAll('.zs')].map(e=>e.getBoundingClientRect()),m=r=>[r.left+r.width/2,r.top+r.height/2];return[c.length,c.slice(1).every((r,i)=>{const[a,b]=[m(c[i]),m(r)],d=Math.hypot(a[0]-b[0],(a[1]-b[1])*r.width/r.height)/r.width;return d>.9&&d<1.3}),[...document.querySelectorAll('.zs>b')].every((e,i)=>e.textContent===String(i+1)&&parseFloat(getComputedStyle(e).fontSize)>=11)]})()")
        check(r == [40, True, True], f'teste matte, {f}: 40 caselle lungo il sentiero, ognuna accanto alla precedente senza coprirla e col suo numero {r}')
    await premi('Enter'); await ferma(); check(await ev("!ZT.va()&&!!document.querySelector('#ztime')"), 'teste matte: Invio pesca, il cronometro è fermo')
    await premi(' '); a = await ev('ZT.va()'); await premi(' '); check(a and await ev('!ZT.va()&&ZT.acc>0'), 'teste matte: Spazio avvia e ferma il tempo')
    await ev("ZT.acc=59.9;ZT.avvia()"); await pg.wait_for_timeout(500); check(await ev("ZT.resta()===0&&!ZT.va()&&document.getElementById('ztime').disabled"), 'teste matte: allo scadere il tempo si ferma')
    await ev("document.querySelector('[data-a=zres][data-v=\"1\"]').click()"); r = await ev("(async()=>{let d=0,v=0;while(ui.anim){d=d||!!document.querySelector('.zdado');v=v||!!document.querySelector('.zped.cammina');await new Promise(r=>setTimeout(r,8))}return[!!d,!!v,G.pos[0]>0]})()"); check(all(r), f'teste matte: dado, pedina che cammina, casella nuova {r}')
    # Parole in Codice
    await viste.formato(pg, 'telefono'); st = viste.stato('spie'); st['s']['words'] = await ev("SPIE.WORDS.slice().sort((a,b)=>b.length-a.length).slice(0,25)"); await ev(viste.APRI, st)
    r = await ev("[...document.querySelectorAll('.spw')].map(e=>{const b=e.firstChild,q=b.getBoundingClientRect(),c=e.getBoundingClientRect();return[parseFloat(getComputedStyle(b).fontSize),q.width<=c.width+.5&&q.height<parseFloat(getComputedStyle(b).fontSize)*1.5]})")
    check(len(r) == 25 and all(x[0] >= 12 and x[1] for x in r), f'parole in codice, 390 px: le 25 parole più lunghe stanno intere su una riga ({min(x[0] for x in r)} px)')
    check(await ev("new Set([...document.querySelectorAll('.spc.hint .spseg path,.spc.hint .spseg circle')].map(e=>e.outerHTML)).size===4"), 'parole in codice: quattro segni diversi nella chiave')
    await viste.formato(pg, 'computer'); await ev(viste.APRI, viste.stato('spie')); await pg.click('#spw'); await pg.keyboard.type('zenzero'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
    check(await ev("G.phase==='guess'&&G.clue.w==='zenzero'") and 'zenzero' in await pg.inner_text('.sppc'), "parole in codice: Invio manda l'indizio, che resta nello storico")
    await ferma(); s = await ev('JSON.parse(JSON.stringify(G))'); await ev(viste.APRI, {'s': s, 'io': s['cur'], 'opts': {}}); check(await ev("!document.querySelector('.spc.hint')"), 'parole in codice: un agente non vede la chiave')
    e0 = await ev('G.evn'); await pg.click('.spc[data-v="0"]'); check(await ev(f"G.evn==={e0}&&!!document.querySelector('.spc.sel')"), 'parole in codice: il primo tocco sceglie soltanto'); await pg.click('.spc[data-v="0"]'); await pg.wait_for_timeout(100); check(await ev(f'G.evn>{e0}'), 'parole in codice: il secondo conferma')
    await ferma(); check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()
    # partite intere su un telefono solo, toccando ciò che si vede
    for gid, n in (('perudo', 3), ('quiz', 2), ('zucca', 3), ('spie', 4)):
        ctx, pg = await apri_vista(b, srv, 'telefono')
        r = await pg.evaluate("""async([g,n])=>{await startGame(g,Array.from({length:n},(_,i)=>({dev:ME.dev,k:i?'g'+i:'m',name:'G'+i})),defOpts(g));await Q;__rg.SP=.001;const t0=Date.now(),no=/^(rules|cfg|fxsheet|tasti|askstopx?|tolobby|rematch|mus|leave|chatd|pq|pf|spno)$/;let k=3;const cas=n=>{k=(k*1664525+1013904223)%4294967296;return k%n};
          while(!G.over&&Date.now()-t0<150000){if(ui.anim||ui.busy){await new Promise(r=>setTimeout(r,3));continue}const w=document.getElementById('spw');if(w)w.value=ui.spw=['zenzero','quarzo','bislacco'][cas(3)];
           let l=[...document.querySelectorAll('#app [data-a]')].filter(e=>!e.disabled&&!no.test(e.dataset.a));if(G.g==='quiz'&&G.phase==='ask')l=[document.querySelectorAll('.qz-r')[cas(4)?G.q.a:0]];if(!l.length)return['fermo',G.phase];
           l[cas(l.length)].dispatchEvent(new MouseEvent('click',{bubbles:true}));await new Promise(r=>setTimeout(r,2))}
          for(let i=0;i<60&&!document.querySelector('.endbox');i++)await new Promise(r=>setTimeout(r,50));return[!!G.over,!!document.querySelector('.endbox'),G.evn]}""", [gid, n])
        check(r[0] is True and r[1], f"{gid}: una partita intera dall'interfaccia arriva alla fine {r}"); check(not pg.errs, f'{gid}: nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_mani_a_ventaglio(b, srv):
    # fanH (mano a ventaglio con le carte disegnate) non deve essere coperta da fanRowsH del layout fisso
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url, 2500)
    for gid, n in (('briscola', 2), ('scopa', 2), ('burraco', 2), ('saboteur', 3), ('gang', 3)):
        r = await pg.evaluate("""async([gid,n])=>{const S=Array.from({length:n},(_,i)=>({dev:i?'altro'+i:ME.dev,k:'m',name:'G'+i}));await startGame(gid,S);await Q;await new Promise(r=>setTimeout(r,400));
          const h=document.querySelector('#hand,.uhand');return h?[h.querySelectorAll('.card,.ucard,[data-a=sel],[data-v]').length,!h.querySelector('.card svg')&&/^[A-Z0-9]+$/.test(h.innerText.replace(/\\s/g,''))&&h.innerText.length>6]:[0,false]}""", [gid, n])
        check(r[0] > 0 and not r[1], f'{gid}: la mano mostra carte disegnate ({r[0]})')
        if gid == 'burraco':
            bad = await pg.evaluate("[...document.querySelectorAll('#bdisc .card b')].filter(b=>getComputedStyle(b).backgroundImage!=='none').length")
            check(bad == 0, f'burraco: gli scarti non diventano pallini dorati (simboli con sfondo: {bad})')
        await pg.evaluate("(()=>{G=null;ui.screen='room';R.offSeats=null})()")
    check(not pg.errs, f'mani: nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_banda_e_menti(b, srv):
    """La Banda: un tocco prende o ruba il gettone, che vola; niente Passo spento. Le Menti: la carta è il pulsante, tasti, carte bruciate 2 s, direzioni con le frecce."""
    for f in viste.FORMATI:
        ctx, pg = await apri_vista(b, srv, f); ev = pg.evaluate
        await ev(viste.APRI, viste.stato('gang')); e0 = await ev('G.evn')
        check(await ev("!document.querySelector('[data-a=gpass]')&&/Tocca/.test(document.querySelector('.h2-cosa').textContent)"), f'banda {f}: senza gettone niente Passo spento, la frase dice che cosa toccare')
        check(await ev("document.querySelectorAll('.gtav .gp').length===G.n&&Math.min(...[...document.querySelectorAll('.gchip.can')].map(e=>e.getBoundingClientRect().width))>=44"), f'banda {f}: un posto per giocatore, gettoni di almeno 44 px')
        await ev("(()=>{window.__v=0;new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.querySelector&&n.querySelector('.gchip')&&n.style.position==='fixed')window.__v++}))).observe(document.getElementById('fx'),{childList:true})})()")
        q = await ev("(()=>{const e=document.querySelector('.gps .gchip.can'),r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,+e.dataset.v,G.cur]})()")
        await pg.mouse.click(q[0], q[1]); await pg.wait_for_timeout(1200)
        check(await ev(f"G.evn>{e0}&&G.chips[G.round][{q[2] - 1}]==={q[3]}"), f'banda {f}: un tocco sul gettone di un compagno lo ruba')
        check(await ev("window.__v>0&&!document.querySelector('#fx>[style*=fixed]')"), f'banda {f}: il gettone vola e niente resta appeso')
        for gid in ('mind', 'mindx'):
            await ev(viste.APRI, viste.stato(gid)); await ev("(()=>{let s=G;for(let i=0;i<s.n;i++){const r=MIND.act(s,{t:'ready',seat:i});if(r.s)s=r.s}s.ev=[];G=s;render()})()"); await pg.wait_for_timeout(150)
            check(await ev(f"document.querySelector('.h2-tav').offsetHeight>=innerHeight*.5&&document.querySelectorAll('.mpila').length==={1 if gid == 'mind' else 2}"), f'{gid} {f}: il centro occupa almeno metà altezza')
            check(await ev("[...document.querySelectorAll('.mhand .can')].every(e=>e.getBoundingClientRect().width>=62)&&!document.querySelector('.h2-az .b.play')"), f'{gid} {f}: la carta è il pulsante, grande, e non c’è un doppione')
            if gid == 'mindx': check(await ev("[...document.querySelectorAll('.mhand .mcd,.mpila')].every(e=>e.querySelector('.mfr'))"), f'mindx {f}: una freccia su ogni carta e ogni pila')
        # errore: chi gioca la carta più alta brucia quelle degli altri, che restano accanto al loro posto anche se intanto si tocca «pronto»
        await ev(viste.APRI, viste.stato('mind')); r = await ev("""async()=>{let s=G;for(let i=0;i<s.n;i++){const r=MIND.act(s,{t:'ready',seat:i});if(r.s)s=r.s}s.lives=3;s.ev=[];G=s;fxDone=s.evn;render();
          const p=s.hands.map((h,i)=>[h[0]||0,i]).sort((a,b)=>b[0]-a[0])[0][1],x=MIND.act(s,{t:'play',seat:p}),e=x.s.ev.find(q=>q.t==='err');const t0=Date.now();pushState(x.s,false);await Q;const y=MIND.act(G,{t:'ready',seat:e.lower[0].p});pushState(y.s,false);await Q;
          while(Date.now()-t0<2100)await new Promise(r=>setTimeout(r,50));const giusto=e.lower.every(l=>[...document.querySelectorAll(`[data-m=ms${l.p}] .m-err .mcd b`)].some(b=>+b.textContent===l.c));while(Date.now()-t0<6000)await new Promise(r=>setTimeout(r,50));return[giusto,document.querySelectorAll('.m-err').length]}""")
        check(r[0] and r[1] == 0, f'mente {f}: carte bruciate visibili per 2 secondi accanto a chi le aveva, poi spariscono {r}')
        if f == 'computer':
            pronti = "(()=>{let s=G;for(let i=0;i<s.n;i++){const r=MIND.act(s,{t:'ready',seat:i});if(r.s)s=r.s}s.ev=[];s.stars=1;G=s;fxDone=s.evn;render()})()"
            for gid, tasto, tipo in (('mind', 'Space', 'play'), ('mind', 'f', 'stop'), ('mind', 's', 'starq'), ('mindx', '1', 'play'), ('mindx', '2', 'play')):
                await ev(viste.APRI, viste.stato(gid)); await ev(pronti); atteso = await ev(f"(()=>{{const e=document.querySelector('.mhand [data-k=\"{2 if tasto == '2' else 1}\"] b');return e?e.textContent:''}})()")
                await pg.keyboard.press(tasto); await pg.wait_for_timeout(150)
                check(await ev(f"G.ev.some(e=>e.t==='{tipo}'&&(e.t!=='play'||String(MIND.num(e.c))==='{atteso}'))"), f'{gid}: il tasto {tasto} fa {tipo}'); await pg.wait_for_function('!ui.anim&&!ui.busy', timeout=15000)
        check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_bottega_dorso(b, srv):
    """T5: l'anteprima del dorso classico in bottega non cambia quando se ne indossa un altro."""
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    await pg.evaluate("(()=>{const k=Object.keys(window.__db).find(x=>x.startsWith('players/'));window.__db[k].coins=100;localStorage.setItem('__stub',JSON.stringify(window.__db))})()")
    await pg.reload(); await pg.wait_for_timeout(3500)
    await pg.evaluate("ui.cfg=true;render()"); await pg.click('[data-a=shop]'); await pg.wait_for_timeout(200)
    leggi = "(()=>{const f=s=>{const e=document.querySelector(s);const c=getComputedStyle(e);return c.backgroundImage+'|'+c.borderTopColor};return[f('.shopi .card.d-classico'),f('.shopi .card.d-notte')]})()"
    prima = await pg.evaluate(leggi)
    check(prima[0] != prima[1], 'in bottega classico e notte hanno aspetto diverso')
    check(await pg.evaluate("document.querySelectorAll('.shopi .card.back').length === document.querySelectorAll('.shopi .card.back[class*=\"d-\"]').length"), 'ogni anteprima ha la sua classe d-…')
    await pg.click('[data-a=shopbuy][data-v=dorso-notte]'); await pg.wait_for_timeout(500)
    dopo = await pg.evaluate(leggi)
    check(await pg.evaluate("document.documentElement.dataset.dorso") == 'notte', 'il dorso notte è indossato')
    check(dopo[0] == prima[0], f"l'anteprima del classico non cambia con notte indossato: {prima[0][:60]} / {dopo[0][:60]}")
    check(dopo[1] == prima[1], "l'anteprima di notte resta uguale")
    check(not pg.errs, f'nessun errore JS {pg.errs[:1]}'); await ctx.close()

async def sc_render_stabile(b, srv):
    """T1: ridisegni fusi, un solo velo all'ingresso."""
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    # (a) 20 render() di fila → al massimo una scrittura di #app
    n0 = await pg.evaluate("render.n"); await pg.evaluate("for(let i=0;i<20;i++)render()"); await pg.wait_for_timeout(250)
    d = await pg.evaluate("render.n") - n0
    check(d <= 1, f'20 render() di fila: {d} scritture di #app (≤1)')
    # stato cambiato fra due render nello stesso fotogramma: il disegno finale è quello giusto
    await pg.evaluate("ui.cfg=true;render();ui.cfg=false;render()"); await pg.wait_for_timeout(250)
    check(await pg.evaluate("!document.querySelector('[data-a=shop]')"), 'l\'ultimo stato vince fra due ridisegni ravvicinati')
    # (b) ingresso: un solo velo, il ridisegno resta sospeso finché la scena non è pronta
    await pg.evaluate("(()=>{ui.modal=null;ui.screen='room';ui.inroom=false;render();ui.lobby='3d';VENDOR.gl=()=>true;VENDOR.load=()=>Promise.resolve(true);L3D.avvia=()=>Promise.resolve(true);L3D.ok=()=>true;L3D.show=()=>{};L3D.pronta=()=>new Promise(r=>setTimeout(r,500));Soglia.fatto=false;window.__v=render.n;ui.inroom=true;render()})()")
    await pg.wait_for_timeout(200)
    st = await pg.evaluate("[document.querySelectorAll('.sg-velo').length,Soglia.attesa,render.n===window.__v]")
    check(st == [1, True, True], f'durante l\'attesa: un velo, ridisegno sospeso {st}')
    await pg.wait_for_timeout(1000)
    st = await pg.evaluate("[document.querySelectorAll('.sg-velo').length,Soglia.attesa,Soglia.fatto]")
    check(st == [0, False, True], f'finita l\'attesa: velo tolto, ridisegno ripreso {st}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_azulejos(b, srv):
    """Azulejos: colore, riga, anteprima, conferma; mouse e tastiera; muro libero; plance ferme al loro posto; niente mossa al primo tocco."""
    ctx, pg = await apri_vista(b, srv, 'telefono'); st = await pg.evaluate(viste.MASSIMO, ['azul', viste.NOMI]); st['s']['factories'][0] = [2, 2, 2, 1]; st['s']['cur'] = st['io'] = 0
    await pg.evaluate(viste.APRI, st); e0 = await pg.evaluate('G.evn'); dove = "(()=>{const r=document.querySelector('.azmia .azb').getBoundingClientRect();return[r.left,r.top,r.width,r.height].map(Math.round)})()"; p0 = await pg.evaluate(dove)
    await pg.click('#azfa0 [data-col="2"]'); await pg.wait_for_timeout(80)
    r = await pg.evaluate("({hot:document.querySelectorAll('.azmia .azro.hot').length,txt:document.querySelectorAll('.azmia .azro')[1].querySelector('.aze').innerText.replace(/\\s+/g,' ').trim(),pv:document.querySelectorAll('.azmia .azpv').length,hl:document.querySelectorAll('#azfa0 .hl').length,chiuso:document.querySelector('[data-conferma]').disabled})")
    check(r == {'hot': 5, 'txt': '2 in riga 1 a terra', 'pv': 5, 'hl': 3, 'chiuso': True}, f'scelto il colore: righe legali con piastrelle e punti previsti ({r})')
    await pg.click('.azmia .azro.hot[data-v="1"]'); await pg.wait_for_timeout(80)
    r = await pg.evaluate("[G.evn,document.querySelectorAll('#azl0_1 .azom').length,document.querySelectorAll('#azf0 .azf.azom').length,document.querySelector('[data-conferma]').disabled]")
    check(r == [e0, 2, 1, False], f'scelta la riga: anteprima in riga e a terra, mossa non inviata ({r})')
    check(await pg.evaluate(dove) == p0, 'la mia plancia non si è spostata')
    await pg.keyboard.press('Escape'); check(await pg.evaluate("ui.azs&&ui.azs.line==null"), 'Esc toglie la riga'); await pg.keyboard.press('Escape'); check(await pg.evaluate("!ui.azs"), 'Esc toglie il colore')
    await pg.keyboard.press('1'); await pg.keyboard.press('2'); await pg.wait_for_timeout(60); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1500)
    r = await pg.evaluate("({n:G.evn,riga:G.boards[0].lines[1],terra:G.boards[0].floor,segnati:document.querySelectorAll('#azl0_1 .ultima,#azf0 .ultima').length,scelta:!!ui.azs})")
    check(r['n'] == e0 + 1 and r['riga'] == {'c': 2, 'k': 2} and r['terra'] == [2] and r['segnati'] == 3 and not r['scelta'], f'da tastiera (fabbrica, riga, Invio) la mossa parte e resta segnata ({r})')
    await pg.wait_for_function('!ui.anim&&!ui.busy'); await pg.evaluate("document.querySelectorAll('.h2-p')[2].click()"); await pg.wait_for_timeout(80)
    check(await pg.evaluate("document.querySelectorAll('.h2-fg .azb').length===3&&document.querySelector('.h2-fg .azh b').textContent==='Carla'"), 'toccando un posto si apre la sua plancia in grande'); await pg.evaluate("ui.sheet=null;render()")
    lib = {**st, 's': json.loads(json.dumps(st['s']))}; lib['s'].update(grey=True, phase='tile', tileStart=0, factories=[[] for _ in st['s']['factories']]); lib['s']['boards'][0]['lines'][0] = {'c': 3, 'k': 1}
    await viste.formato(pg, 'computer'); await pg.evaluate(viste.APRI, lib); await pg.click('.azw.hot[data-v="2"]'); await pg.wait_for_timeout(80)
    check(await pg.evaluate("G.phase==='tile'&&!!document.querySelector('.azw.su .azom')"), 'muro libero: la casella si vede in anteprima'); await pg.click('[data-conferma]'); await pg.wait_for_timeout(1200)
    check(await pg.evaluate("G.boards[0].wall[0][2]===3&&G.boards[0].score===1"), 'muro libero: Posa mette la piastrella')
    await pg.evaluate(viste.APRI, st); await pg.hover('#azfa0 [data-col="2"]'); r = await pg.evaluate("[...document.querySelectorAll('#azfa0 .azp')].map(e=>getComputedStyle(e.querySelector('svg')).outlineStyle==='solid')")
    check(r == [True, True, True, False], f'computer: passando su un colore si accendono tutte le sue piastrelle ({r})')
    check(await pg.evaluate("(()=>{const l=[...document.querySelectorAll('.azx .azb')].map(e=>e.getBoundingClientRect());return l.length===4&&l.every(r=>r.width>150&&r.bottom<=innerHeight)})()"), 'computer: quattro plance intere insieme')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_forgia(b, srv):
    """La Forgia dei Dadi: il tiro di tutti resta in vista 1,5 s, faccia trascinata sul dado, carta letta e compiuta al tocco, tasto F, telefono basso con le linguette."""
    st = viste.stato('forgia'); s = st['s']; s['hands'][2] = ['sirena', 'maglio']; s['pl'][0]['isle'] = 0; s['pl'][2].update(o=6, s=2, l=2)
    ctx, pg = await apri_vista(b, srv); await pg.evaluate(viste.APRI, st)
    centro = lambda q: pg.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}", q)
    fermo = lambda: pg.wait_for_function('!ui.anim&&!ui.busy', timeout=15000)
    a, c = await centro('.fg-pool[data-v="0"] .fg-face'), await centro('.fg-cell[data-v="1:0"]')
    await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(a[0] + 20, a[1] + 20); await pg.mouse.move(*c, steps=4); await pg.wait_for_timeout(120); await pg.mouse.move(c[0] + 2, c[1])
    r = await pg.evaluate("[!!document.querySelector('.fg-tira'),!!document.querySelector('.fg-cell.sopra'),document.querySelectorAll('.fg-cell.tgt').length]"); check(all(r), f"la faccia segue il mouse e il dado mostra dove cade ({r})")
    await pg.mouse.up(); check(await pg.evaluate("!document.querySelector('.fg-tira')&&ui.fgp===0&&ui.fgt.d===1&&ui.fgt.f===0&&G.pl[2].o===6"), 'lasciandola si vede in anteprima, non ancora forgiata')
    await pg.keyboard.press('Enter'); await fermo(); check(await pg.evaluate("G.pl[2].dice[1][0]==='o3'&&G.pl[2].o===4"), 'Invio la forgia e paga 2 oro')
    await pg.click('.fg-feat[data-v="0"]'); check(await pg.evaluate("/Hai già fatto/.test(document.querySelector('.h2-az').innerText)&&!document.querySelector('[data-conferma]')"), 'una carta si legge anche quando non si può compiere, col motivo')
    await pg.keyboard.press('Escape'); await pg.click('[data-a=fgextra]'); await fermo(); await pg.click('.fg-feat[data-v="0"]'); await pg.click('[data-a=fgbuy]'); await pg.wait_for_timeout(200)
    await fermo(); check(await pg.evaluate("G.hands[2].includes('corno')&&G.pl[2].isle===0&&G.pl[0].isle===-1&&!!document.querySelector('.fg-isle.i0 .fg-eroe')"), 'Compi: carta presa, eroe sull’isola, l’altro scacciato')
    r = await pg.evaluate("""async()=>{const vis=()=>!!document.querySelector('.fg-tiro.fermi:not(.via)');let a=0,z=0,n=0,casi=0,prima=G.pl.map(p=>[p.o,p.s,p.l].join()).join('|');document.dispatchEvent(new KeyboardEvent('keydown',{key:'f',bubbles:true}));
      const t0=performance.now();while(performance.now()-t0<9000){const v=vis(),t=performance.now();if(v&&!a){a=t;n=document.querySelectorAll('.fg-tr').length;casi=[...document.querySelectorAll('.fg-tr')].every(e=>{const p=+e.dataset.p;return[...e.querySelectorAll('.fg-cu')].every((c,i)=>+c.dataset.q===G.last[p][i>>1].d[i%2])})}if(a&&!v){z=t;break}await new Promise(r=>setTimeout(r,20))}return{ms:z-a,n,casi,cur:G.cur}}""")
    await fermo(); check(r['ms'] >= 1500 and r['n'] == 3 and r['casi'] and r['cur'] == 0, f'F chiude il turno; i dadi di tutti, fermi sulle facce uscite, restano in vista almeno 1,5 s ({r})')
    check(await pg.evaluate("!document.querySelector('.fg-tiro')&&!document.querySelector('#fx .fg-vr')&&document.querySelector('.fg-board').dataset.p==='2'"), 'poi non resta nulla in volo e rivedo la mia plancia')
    # passare senza aver fatto nulla chiede conferma
    await pg.evaluate(viste.APRI, st); await pg.keyboard.press('f'); await pg.wait_for_timeout(100); check(await pg.evaluate("G.cur===2&&!!document.querySelector('[data-conferma]')"), 'F senza azioni chiede conferma')
    await pg.keyboard.press('Escape'); await pg.click('.fg-own[data-v=sirena]'); await pg.click('[data-a=fgrin]'); await fermo(); check(await pg.evaluate("G.pl[2].o===8&&G.used.length===1"), 'il rinforzo si usa dalla plancia')
    # telefono basso: una cosa alla volta, bersagli comodi
    for w, h in ((390, 844), (390, 640), (360, 640)):
        await pg.set_viewport_size({'width': w, 'height': h}); await pg.evaluate(viste.APRI, st); await pg.wait_for_timeout(200)
        for t in ('forge', 'isle'):
            if await pg.evaluate("!!document.querySelector('.fg-tabs').offsetWidth"): await pg.click(f'.fg-tab[data-v={t}]')
            m = viste.problemi(await pg.evaluate(viste.MISURE)); q = await pg.evaluate("Math.round(Math.min(...[...document.querySelectorAll('.fg-pool,.fg-feat,.fg-cell,.fg-own')].map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>Math.min(r.width,r.height))))")
            check(not m and q >= (44 if h > 700 else 40), f'{w}x{h} {t}: tutto in vista, bersaglio minimo {q}px {m}')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_coloni_duello(b, srv):
    """I Coloni: il Duello: vista a 390 px, nessuno scroll, tocchi sul tavolo (carta e posto, strada, colonia, città, scambio, fine azioni, pesca, scambio di carta)."""
    ctx = await new_context(b, srv.port); pg = await page(ctx, srv.url)
    await pg.evaluate("async()=>{await startGame('coloniduello',[{dev:ME.dev,k:'m',name:'Tester'},{dev:'altro',k:'m',name:'Bruno'}]);await Q;await new Promise(r=>setTimeout(r,4200));ui.anim=false;render()}")
    async def metti(js):
        # js riceve una copia dello stato (s) e il motore (C): lo modifica, poi si ridisegna
        await pg.evaluate("async(js)=>{const s=JSON.parse(JSON.stringify(G)),C=CDUEL;(new Function('s','C',js))(s,C);pushState(s);await Q;await new Promise(r=>setTimeout(r,500));ui.anim=false;render()}", js)
    async def stato(js): return await pg.evaluate(f"(()=>{{const s=G,C=CDUEL;return {js}}})()")
    base = "s.turn=s.cur=0;s.phase='main';s.pend=[];for(const[,r]of C.regs(s.p[0]))r.r=0;"
    sx = await pg.evaluate("[document.documentElement.scrollWidth<=innerWidth,!!document.querySelector('.dqb'),document.querySelectorAll('.dqr').length]")
    check(sx[0] and sx[1] and sx[2] == 12, f'tavolo disegnato senza scroll, 12 regioni ({sx})')
    await metti(base + "s.hands[0]=['arciere','veggente'];for(const[,r]of C.regs(s.p[0]))if(r.t==='L'||r.t==='N')r.r=1;")
    await pg.click('.dqc[data-v="0"]'); await pg.wait_for_timeout(200)
    hot = await pg.evaluate("document.querySelectorAll('.dqslot.dqhot').length")
    check(hot >= 2, f'una carta da giocare evidenzia i posti liberi ({hot})')
    await pg.click('.dqslot.dqhot'); await pg.wait_for_timeout(700)
    check(await stato("s.p[0].cols.some(c=>c.top.includes('arciere')||c.bot.includes('arciere'))&&s.hands[0].length===1"), 'toccando il posto la carta entra in gioco e lascia la mano')
    await metti(base + "for(const[,r]of C.regs(s.p[0])){if(r.t==='L')r.r=1;if(r.t==='A')r.r=2}")
    await pg.click('.dqroad.ghost.dqhot'); await pg.wait_for_timeout(700)
    check(await stato("s.p[0].rl||s.p[0].rr"), 'toccando il lato libero si costruisce la strada')
    await metti(base + "s.p[0].rr=true;for(const[,r]of C.regs(s.p[0])){if(['L','A','G','N'].includes(r.t))r.r=1}")
    await pg.click('.dqroad.built.dqhot'); await pg.wait_for_timeout(700)
    check(await stato("s.p[0].cols.length===3&&s.p[0].rt.length===4"), 'toccando la strada in fondo nasce una colonia con 2 regioni nuove')
    await metti(base + "for(const[,r]of C.regs(s.p[0])){if(r.t==='R')r.r=3;if(r.t==='G')r.r=2}")
    await pg.click('.dqs.dqhot'); await pg.wait_for_timeout(700)
    check(await stato("s.p[0].cols.some(c=>c.c===2)&&C.vp(s,0)===4"), 'toccando una colonia affordable diventa città (4 punti)')
    big = await pg.evaluate("[document.documentElement.scrollWidth<=innerWidth,document.documentElement.scrollHeight<=innerHeight+2]")
    check(all(big), f'anche con città il layout resta nello schermo ({big})')
    await metti(base + "const l=C.regs(s.p[0]).find(x=>x[1].t==='L');l[1].r=3;")
    await pg.click('[data-a=cdtrm]'); await pg.click('[data-a=cdtr][data-v=L]'); await pg.wait_for_timeout(200)
    await pg.click('.dqr.dqhot'); await pg.wait_for_timeout(700)
    check(await stato("C.nres(s.p[0])===1"), 'scambio 3:1: tocco il tipo e poi la regione che riceve')
    await metti(base + "s.hands[0]=['arciere'];")
    await pg.click('[data-a=cdfin]'); await pg.wait_for_timeout(500)
    check(await stato("s.phase==='draw'"), 'fine azioni porta alla pesca')
    await pg.click('.dqstack:not([disabled])'); await pg.wait_for_timeout(600)
    check(await stato("s.hands[0].length===2"), 'toccando un mazzo si pesca')
    await pg.click('.dqstack:not([disabled])'); await pg.wait_for_timeout(600)
    check(await stato("s.phase==='exch'&&s.hands[0].length===3"), 'raggiunto il limite parte lo scambio facoltativo')
    await pg.click('[data-a=cdskip]'); await pg.wait_for_timeout(600)
    check(await stato("s.turn===1&&s.phase==='roll'"), 'saltando lo scambio il turno passa all’avversario')
    check(not await pg.evaluate("/undefined|NaN/.test(document.body.innerText)"), 'nessun testo vuoto o NaN')
    # computer: principati uno di fronte all'altro con i mazzi in mezzo, tasto Esci in alto a destra
    await pg.set_viewport_size({'width': 1366, 'height': 768}); await pg.wait_for_timeout(900)
    pc = await pg.evaluate("(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),m=r('.h2-tav'),a=r('.dqside.me .dqb'),o=r('.dqside.op .dqb'),z=r('.dq-mezzo'),x=r('.h2-top [data-a=leave],.h2-top .ib:last-of-type');return[o.bottom<=z.top+1&&z.bottom<=a.top+1,o.top>=m.top-1&&a.bottom<=m.bottom+1&&a.right<=m.right+1,document.documentElement.scrollHeight<=innerHeight+2,x.right>innerWidth-80&&x.top<80]})()")
    check(all(pc), f'computer: di fronte coi mazzi in mezzo, dentro il tavolo, senza scorrimento, Esci in alto a destra ({pc})')
    # schermo basso: un principato alla volta, con il tasto per guardare l'avversario
    await pg.set_viewport_size({'width': 390, 'height': 667}); await pg.evaluate("render()"); await pg.wait_for_timeout(700)
    n = await pg.evaluate("document.querySelectorAll('.dqb').length"); await pg.click('[data-a=cdsee]'); await pg.wait_for_timeout(500)
    check(n == 1 and await pg.evaluate("document.querySelector('.dqsee').textContent==='Torna al tuo'"), 'telefono basso: un principato, si può guardare l’altro')
    await pg.evaluate("gameClick('cdinfo','fonderia')"); await pg.wait_for_timeout(500)
    check(await pg.evaluate("!!document.querySelector('.dqbig')"), 'la scheda di una carta si apre e si legge')
    await pg.evaluate("gameClick('cdinfox')"); await pg.evaluate("ui.tv=true;render()"); await pg.wait_for_timeout(700)
    check(await pg.evaluate("!!document.querySelector('.dqtv')&&!document.querySelector('.dqc')"), 'schermo comune: i due principati e nessuna mano')
    check(not pg.errs, f'nessun errore JS {pg.errs[:2]}'); await ctx.close()

async def sc_coloni_duello_online(b, srv):
    """I Coloni: il Duello in stanza con due telefoni (database simulato): parte su entrambi, le mosse passano, ognuno vede la sua mano."""
    sh = Shared()
    ctxA, A = await telefono_rt(b, srv, sh, 'Ada', 1)
    await A.wait_for_function("R.mode==='rt'&&R.members.length>0", timeout=30000)
    ctxB, B = await telefono_rt(b, srv, sh, 'Bruno', 2)
    await B.wait_for_function("R.mode==='rt'&&R.members.length>=2", timeout=30000); await A.wait_for_timeout(1200)
    await A.evaluate("startGame('coloniduello')"); await A.wait_for_timeout(5000)
    check(await A.evaluate('G&&G.g') == 'coloniduello' and await B.evaluate('G&&G.g') == 'coloniduello', 'la partita parte su entrambi i telefoni')
    primo, altro = (A, B) if await A.evaluate('isMine(G.cur)') else (B, A)
    check(not await primo.evaluate("!!document.querySelector('.cdr')"), 'la chat della stanza resta chiusa finché non la si apre')
    await primo.click('[data-a=cdroll]', timeout=8000)
    await altro.wait_for_timeout(3000)
    check(await altro.evaluate("!!G.dice&&G.phase!=='roll'"), 'il tiro arriva all’avversario')
    mani = [await p.evaluate("[viewer(),[...document.querySelectorAll('.dqhand .dqc b')].map(e=>e.textContent).join(),G.hands[viewer()].map(id=>CDUEL.CARDS[id].n).join()]") for p in (A, B)]
    check(mani[0][0] != mani[1][0] and all(m[1] == m[2] for m in mani), f'ognuno vede la propria mano ({[m[0] for m in mani]})')
    check(not A.errs and not B.errs, f'nessun errore JS {(A.errs + B.errs)[:2]}')
    await ctxA.close(); await ctxB.close()

SCENARI = [v for k, v in sorted(globals().items()) if k.startswith('sc_')]

async def main():
    filtro = sys.argv[1:]
    if not os.path.exists(DIST + '/index.html'): sys.exit('manca dist/: lancia prima npm run build')
    srv = Server(DIST)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            scelti = [sc for sc in SCENARI if not filtro or any(f in sc.__name__ for f in filtro)]
            sem = asyncio.Semaphore(int(os.environ.get('PARALLELO', '4')))  # PARALLELO=1 per uno alla volta
            async def uno(sc):
                async with sem:
                    out = []; USCITA.set(out)
                    try: await sc(b, srv)
                    except Exception as e: check(False, f'{sc.__name__}: eccezione {type(e).__name__} (riga {e.__traceback__.tb_next.tb_lineno if e.__traceback__ and e.__traceback__.tb_next else "?"}): {str(e)[:200]}')
                    return sc.__name__[3:], out
            for nome, out in await asyncio.gather(*[uno(sc) for sc in scelti]):
                print(nome); print('\n'.join(out))
            await b.close()
    finally: srv.stop()
    print('RISULTATO:', 'TUTTO OK' if all(RESULTS) else 'CI SONO ERRORI', f'({sum(RESULTS)}/{len(RESULTS)})'); sys.exit(0 if all(RESULTS) else 1)
if __name__ == '__main__': asyncio.run(main())
