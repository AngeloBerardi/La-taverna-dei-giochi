"""Stati di prova e misure delle viste di gioco, sui due formati (telefono 390x844, computer 1366x768).
  python3 tools/test-browser/viste.py scatti CARTELLA [gioco…]   scatti di ogni gioco nei due formati (a metà partita)
  python3 tools/test-browser/viste.py stati [gioco…]             rigenera gli stati di prova in stati/ (se cambia un motore)
Lo scenario `viste` di run.py usa le stesse misure: niente scorrimento di pagina, niente sbordi, mano e comandi visibili, nomi interi."""
import asyncio, json, os, random, sys
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
STATI = os.path.join(QUI, 'stati')
FORMATI = {'telefono': (390, 844), 'computer': (1366, 768)}
NOMI = ['Anna', 'Bartolomeo', 'Carla', 'Domenico', 'Elisabetta', 'Fabio', 'Giovanna', 'Ugo', 'Massimiliano', 'Lia']
POSTI = {'regicide': 3, 'briscola': 2, 'scopa': 2, 'burraco': 2, 'gang': 4, 'island': 1, 'mind': 3, 'mindx': 3, 'harvest': 3, 'valle': 3, 'accordi': 2, 'forgia': 3,
         'discesa': 1, 'perudo': 4, 'kittens': 4, 'catan': 4, 'coloniduello': 2, 'pets': 4, 'uno': 4, 'spie': 4, 'quiz': 3, 'zucca': 2, 'fantasma': 4, 'trono': 3, 'scoundrel': 1,
         'machiavelli': 3, 'azul': 3, 'saboteur': 5, 'regix': 3, 'rlegacy': 2}

# apre una partita salvata: il posto di turno è su questo schermo, gli altri altrove
APRI = """async(st)=>{const s=JSON.parse(JSON.stringify(st.s));localStorage.setItem('rg-intro','1');
 ['asv','hsel','hpick','ssel','vtile','vtk','vspot','azs','acp','fgp','fgf','ucs','udbl','fsel','cmode','msel','isel','sheet','gspec','yc','vgoal'].forEach(k=>{ui[k]=null});ui.msel=[];
 R.offSeats=s.names.map((n,i)=>({dev:i===st.io?ME.dev:'altro'+i,k:'m',name:n}));R.offGame={id:s.g,opts:st.opts||{}};
 Object.assign(ui,{screen:'game',story:false,shown:st.io,modal:null,rules:null,err:'',anim:false,busy:false,sel:[],tsel:[]});G=null;fxDone=null;await Q;pushState(s,false);await Q;
 document.querySelectorAll('#fx>*,#toast>*').forEach(e=>e.remove());render();await new Promise(r=>setTimeout(r,350));return!!G}"""
# partita nuova col massimo dei giocatori, sempre uguale (Math.random con seme)
MASSIMO = """async(a)=>{const[id,nomi]=a,g=GAMES.find(x=>x.id===id);let n=12;while(n>1&&!g.ok(n))n--;let x=7;const vero=Math.random;
 Math.random=()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296};let s;
 try{s=ENG[id].newGame(n,nomi.slice(0,n),Object.assign(defOpts(id),id==='mindx'?{x:1}:id==='rlegacy'?{camp:RLV.campFor()}:{}))}finally{Math.random=vero}
 s.g=id;s.gid='prova';return{s:JSON.parse(JSON.stringify(s)),io:Math.max(0,s.cur),opts:{}}}"""
MISURE = """()=>{const d=document.documentElement,W=innerWidth,H=innerHeight,app=document.getElementById('app'),R=e=>e.getBoundingClientRect(),fuori=[],
  vis=e=>{const r=R(e);return r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden'},nome=e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||e.tagName)+'|'+(e.dataset.a||e.textContent.trim().slice(0,18));
 /* parte visibile di un elemento: rettangolo tagliato da schermo e contenitori */
 const taglio=(e,scorri)=>{const r=R(e);let[l,t,b,g]=[r.left,r.top,r.right,r.bottom];for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const c=getComputedStyle(p);if(c.display==='contents')continue;if(c.overflowX==='visible'&&c.overflowY==='visible')continue;
   if(scorri&&(c.overflowY==='auto'||c.overflowX==='auto'||c.overflowY==='scroll')&&(p.scrollHeight>p.clientHeight+1||p.scrollWidth>p.clientWidth+1))return 1;
   const q=R(p);l=Math.max(l,q.left);t=Math.max(t,q.top);b=Math.min(b,q.right);g=Math.min(g,q.bottom)}
  l=Math.max(l,0);t=Math.max(t,0);b=Math.min(b,W);g=Math.min(g,H);return Math.max(0,b-l)*Math.max(0,g-t)/(r.width*r.height)};
 const mano=[...app.querySelectorAll('#hand .card,.fanrow>*,.mhand>*:not(.muted),.phand>*,.pmine .die,.chand>*')].filter(vis);
 const com=[...app.querySelectorAll('.b,.ib,.fxt,.h2-tab button,[data-a]')].filter(e=>vis(e)&&!e.closest('.modal,.fmw,.info'));
 const testo=[...app.querySelectorAll('*')].filter(e=>vis(e)&&!e.closest('svg,.card,.mcd,.pc,.uc,.kc,.tc,.modal')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)*(e.currentCSSZoom||1)<10.9);
 const nomi=[...app.querySelectorAll('.h2-n b')].filter(vis);
 return{pagina:[d.scrollWidth-W,Math.max(d.scrollHeight-H,app.scrollHeight-app.clientHeight)],nmano:mano.length,mano:mano.filter(e=>taglio(e)<.6).map(nome).slice(0,4),
  comandi:com.filter(e=>taglio(e,1)<.75).map(nome).slice(0,5),nomi:nomi.filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2).map(nome),nposti:nomi.length,
  testo:[...new Set(testo.map(nome))].slice(0,6),io:local().length}}"""

def problemi(m):
    p = {}
    if m['pagina'][0] > 0: p['larga'] = f"{m['pagina'][0]}px"
    if m['pagina'][1] > 4: p['lunga'] = f"{m['pagina'][1]}px"
    for k in ('mano', 'comandi', 'nomi', 'testo'):
        if m[k]: p[k] = m[k]
    return p

def stato(gid): return json.load(open(os.path.join(STATI, gid + '.json')))

async def formato(pg, f):
    w, h = FORMATI[f]; await pg.set_viewport_size({'width': w, 'height': h}); await pg.evaluate("dispatchEvent(new Event('resize'))"); await pg.wait_for_timeout(120)

# una mossa a caso tra ciò che si può toccare (con preferenza per i pulsanti principali)
MOSSA = """(r)=>{const no=/^(rules|cfg|story|m-story|askstop|askstopx|nostop|tolobby|rematch|tasti|fxsheet|mus|sfx|chat|hguide|gcard|vgoal|cscr|fzoom)/;
 const els=[...document.querySelectorAll('#app [data-a]')].filter(e=>{if(e.disabled||no.test(e.dataset.a)||/annulla|chiudi/i.test(e.textContent))return false;const q=e.getBoundingClientRect();return q.width>0&&q.height>0});
 if(!els.length)return null;const pr=els.filter(e=>/\\b(play|gold)\\b/.test(e.getAttribute('class')||''));const l=pr.length&&r<.45?pr:els;const e=l[Math.floor((r*7919)%1*l.length)];
 e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return e.dataset.a}"""
async def genera(b, srv, gid, mosse=26, seme=7):
    from run import new_context, page
    rnd = random.Random(seme); ctx = await new_context(b, srv.port, name='Anna'); pg = await page(ctx, srv.url, 1200)
    await pg.evaluate("""async([g,n])=>{const S=n.map((x,i)=>({dev:ME.dev,k:i?'g'+i:'m',name:x}));await startGame(g,S,defOpts(g));ui.story=false;__rg.SP=.04;await Q;render()}""", [gid, NOMI[:POSTI[gid]]])
    buono = None; fatte = 0; ult = None
    for _ in range(mosse * 16):
        st = await pg.evaluate("G?[G.evn,G.phase,!!G.over,ui.anim||ui.busy]:null")
        if not st or st[2] or fatte >= mosse: break
        if st[3]: await pg.wait_for_timeout(120); continue
        if (st[0], st[1]) != ult:
            ult = (st[0], st[1]); fatte += 1
            if st[1] not in ('summary', 'round', 'gold'): buono = await pg.evaluate("({s:G,io:G.cur>=0?G.cur:0,opts:(R.offGame||{}).opts||{}})")
        az = await pg.evaluate("ui.spw=['fiume','torre','vento'][G.evn%3]") and await pg.evaluate(MOSSA, rnd.random()); await pg.wait_for_timeout(25)
        if os.environ.get('TRACCIA'): print(gid, st, az)
        if az is None: await pg.wait_for_timeout(200)
    await ctx.close()
    if buono: json.dump(buono, open(os.path.join(STATI, gid + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    return f'{gid}: {fatte} mosse'

async def scatti(b, srv, out, gid):
    from run import new_context, page
    ctx = await new_context(b, srv.port, name='Anna'); pg = await page(ctx, srv.url, 1500); st = stato(gid); os.makedirs(out, exist_ok=True); r = []
    casi = [('', st)]
    if os.environ.get('MASSIMO'): casi.append(('-max', await pg.evaluate(MASSIMO, [gid, NOMI])))
    for suff, s in casi:
        for f in FORMATI:
            await formato(pg, f); await pg.evaluate(APRI, s); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'{out}/{gid}{suff}-{f}.png'); r.append(f"{gid}{suff} {f}: {json.dumps(problemi(await pg.evaluate(MISURE)), ensure_ascii=False)}")
    if pg.errs: r.append(f'{gid} ERRORI {pg.errs[:2]}')
    await ctx.close(); return '\n'.join(r)

async def main(cosa, arg):
    from run import Server, DIST, async_playwright
    out = arg.pop(0) if cosa == 'scatti' else None; ids = arg or list(POSTI); srv = Server(DIST); os.makedirs(STATI, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(); sem = asyncio.Semaphore(3)
        async def uno(g):
            async with sem:
                try: print(await (scatti(b, srv, out, g) if out else genera(b, srv, g)), flush=True)
                except Exception as e: print(g, 'ECCEZIONE', str(e)[:200], flush=True)
        await asyncio.gather(*[uno(g) for g in ids]); await b.close()
    srv.stop()
if __name__ == '__main__': asyncio.run(main(sys.argv[1], sys.argv[2:]))
