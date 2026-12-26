#!/usr/bin/env python3
"""Prova della Taverna in volo sul PC: il server vero (Java) e sei telefoni finti in Chromium, senza internet.
  npm run build && python3 tools/volo/prova.py [cartella per gli screenshot]
Servono java/javac e playwright. Esce con codice 1 se qualcosa fallisce."""
import asyncio, os, subprocess, sys, tempfile, time
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
FOTO = sys.argv[1] if len(sys.argv) > 1 else None
PORTA = 8093
CASA = f'http://127.0.0.1:{PORTA}/'  # il telefono che ospita
# gli amici: questo indirizzo per il browser è un contesto non sicuro (http), come l'indirizzo di rete sull'aereo
URL = f'http://0.0.0.0:{PORTA}/'
esiti = []

def check(ok, msg):
    print(('  OK   ' if ok else '  FAIL ') + msg, flush=True); esiti.append(bool(ok))

class Server:
    def __init__(self):
        self.d = tempfile.mkdtemp()
        subprocess.run(['javac', '-d', self.d, os.path.join(ROOT, 'android-volo/app/src/main/java/app/web/latavernadeigiochi/volo/ServerVolo.java'),
                        os.path.join(ROOT, 'tools/volo/ProvaServer.java')], check=True, stderr=subprocess.DEVNULL)
        self.su()
    def su(self):
        self.p = subprocess.Popen(['java', '-cp', self.d, 'ProvaServer', os.path.join(ROOT, 'dist'), str(PORTA), os.path.join(self.d, 'stanze.txt')],
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        assert str(PORTA) in self.p.stdout.readline()
    def giu(self): self.p.kill(); self.p.wait()

async def finche(pg, js, ms=15000):
    t = time.time()
    while (time.time() - t) * 1000 < ms:
        try:
            if await pg.evaluate(js): return True
        except Exception: pass
        await asyncio.sleep(.1)
    return False

async def telefono(b, nome, ospita=False, senza_ws=False):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    await ctx.add_init_script("localStorage.setItem('rg-lb','iso');localStorage.setItem('rg-isola','no');localStorage.setItem('rg-intro','1');"
                              + ("window.VoloApp={accendi(){window.__acceso=1},impostazioni(){}};" if ospita else '')
                              + ("window.WebSocket=class{constructor(){throw new Error('bloccato')}};" if senza_ws else ''))
    fuori = []
    async def filtro(r):
        if r.request.url.startswith((URL, CASA)): return await r.continue_()
        fuori.append(r.request.url); await r.abort()
    await ctx.route('**/*', filtro)
    pg = await ctx.new_page(); pg.errori = []; pg.fuori = fuori
    pg.on('pageerror', lambda e: pg.errori.append(str(e)))
    await pg.goto(CASA if ospita else URL)
    if ospita:
        await pg.wait_for_selector('.vl-qr svg')
        if FOTO: await pg.screenshot(path=FOTO + '/1-invito.png', full_page=False)
        await pg.click('[data-v=chiudi]')
    await pg.fill('#myname', nome); await pg.click('[data-a=setname]')
    return pg

async def main():
    s = Server()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        nomi = ['Angelo', 'Luigi', 'Valerio', 'Daniele', 'Luca', 'Dario']
        T = [await telefono(b, n, i == 0, i == 2) for i, n in enumerate(nomi)]  # il terzo non può usare i WebSocket
        check(all([await finche(t, '__rg.R.on&&__rg.lobbyN()===6') for t in T]), 'sei telefoni nella stessa stanza, senza internet')
        check(await T[1].evaluate('__rg.R.mode') == 'rt' and await T[4].evaluate('__rg.ME.dev') == 'v-luca', 'il posto è legato al nome')
        check(await T[2].evaluate('VSDK.ws instanceof VHttp') and not await T[1].evaluate('VSDK.ws instanceof VHttp'), 'dove il WebSocket non passa si va in HTTP')
        # camminare: la posizione di uno arriva a tutti
        await T[2].evaluate("R.mine.pos3={a:'loc',x:3,z:4,sit:false,t:Date.now()};savePos()")
        check(all([await finche(t, "(R.pos['v-valerio']||{}).x===3&&R.members.some(m=>m.id==='v-valerio'&&m.pos3)", 3000) for t in T]), 'chi cammina si vede muovere su tutti i telefoni')
        g = await telefono(b, 'Luca')
        check(await finche(g, "__rg.R.on&&__rg.ME.dev==='v-luca-2'&&__rg.lobbyN()===7") and await T[4].evaluate('__rg.ME.dev') == 'v-luca', 'due con lo stesso nome restano due persone')
        await g.context.close(); await finche(T[0], '__rg.lobbyN()===6', 40000)
        # Safari prova in https: il server deve chiudere subito, non lasciarlo appeso
        t0 = time.time(); r_, w_ = await asyncio.open_connection('127.0.0.1', PORTA); w_.write(bytes([0x16, 3, 1, 2, 0])); fine = await r_.read(10); w_.close()
        check(fine == b'' and time.time() - t0 < 1, 'un tentativo in https viene chiuso subito')
        if FOTO: await T[1].screenshot(path=FOTO + '/2-lobby.png')
        # partita: tutti nello stesso stato, mosse a turno
        await T[0].evaluate("startGame('uno',lobbySeats().map(x=>({...x})),{})")
        check(all([await finche(t, "__rg.G&&__rg.G.g==='uno'&&__rg.G.n===6") for t in T]), 'la partita parte su tutti i telefoni')
        await asyncio.sleep(1.5)
        if FOTO: await T[2].screenshot(path=FOTO + '/3-partita.png')
        tempi = []
        for k in range(12):
            chi = await T[0].evaluate('__rg.G.cur'); t = T[chi]; await finche(t, 'myTurn()'); r0 = await T[0].evaluate('__rg.R.rev')
            t0 = time.time()
            await t.evaluate("""()=>{const s=__rg.G;for(const a of [...s.hands[s.cur].map(c=>({t:'play',c,color:UNO.COLORS[0]})),{t:'draw'},{t:'pass'},{t:'accept'},{t:'swap',to:(s.cur+1)%6}]){
              const r=ENG[s.g].act(JSON.parse(JSON.stringify(s)),a);if(!r.err){__rg.dispatch(a);return}}}""")
            ok = all([await finche(x, f'__rg.R.rev>{r0}', 4000) for x in T]); tempi.append(time.time() - t0)
            if not ok: break
        check(ok and k == 11, f'dodici mosse viste da tutti (in media {sum(tempi) / len(tempi) * 1000:.0f} ms)')
        stati = {await t.evaluate('JSON.stringify(R.doc.s)') for t in T}
        check(len(stati) == 1, 'lo stato è identico ovunque')
        # scritture insieme da tutti i telefoni: nessuna si perde
        await asyncio.gather(*[t.evaluate("(async()=>{for(let i=0;i<20;i++)await VSDK.runTransaction('prova/x',v=>(v||0)+1)})()") for t in T])
        check(await T[2].evaluate("VSDK.get('prova/x').then(s=>s.val())") == 120, 'centoventi scritture contemporanee, nessuna persa')
        # un amico chiude il browser e rientra da zero con lo stesso nome (come se fosse cambiato l'indirizzo della rete)
        await T[3].context.close(); T[3] = await telefono(b, 'Daniele')
        check(await finche(T[3], "__rg.ui.screen==='game'&&__rg.G&&__rg.local().length===1"), 'chi rientra con lo stesso nome ritrova il suo posto')
        # il telefono che ospita si riavvia: gli altri si ricollegano da soli e la partita è ancora lì
        prima = await T[0].evaluate('JSON.stringify(R.doc.s)'); await asyncio.sleep(1.5); s.giu(); await asyncio.sleep(1); s.su()
        check(all([await finche(t, 'VSDK.su&&RT.on') for t in T]), 'dopo il riavvio del server tutti si ricollegano da soli')
        check(await T[5].evaluate('JSON.stringify(R.doc.s)') == prima, 'la partita è rimasta quella')
        await T[0].evaluate('toLobby()')
        check(all([await finche(t, "__rg.ui.screen==='room'") for t in T]), 'ritorno alla taverna per tutti')
        # presenza: chi se ne va sparisce dall'elenco
        await T[5].context.close()
        check(await finche(T[0], '__rg.lobbyN()===5', 40000), 'chi se ne va esce dall’elenco')
        # ogni gioco parte con il numero di giocatori adatto
        rotti = []
        for g in await T[0].evaluate('GAMES.filter(g=>g.ok(5)).map(g=>g.id)'):
            await T[0].evaluate(f"startGame('{g}',lobbySeats().map(x=>({{...x}})),{{}})")
            if not all([await finche(t, f"__rg.ui.screen==='game'&&__rg.G&&__rg.G.g==='{g}'", 8000) for t in T[:5]]): rotti.append(g)
            await T[0].evaluate('toLobby()')
            await asyncio.gather(*[finche(t, "__rg.ui.screen==='room'", 5000) for t in T[:5]])
        check(not rotti, 'tutti i giochi da cinque partono' + (': no ' + ', '.join(rotti) if rotti else ''))
        err = [e for t in T for e in t.errori]; fuori = {u for t in T for u in t.fuori}
        check(not err, 'nessun errore nelle pagine ' + str(err[:3] or ''))
        check(not fuori, 'nessuna richiesta verso internet ' + str(sorted(fuori)[:5] or ''))
        await b.close()
    s.giu(); sys.exit(0 if all(esiti) else 1)

asyncio.run(main())
