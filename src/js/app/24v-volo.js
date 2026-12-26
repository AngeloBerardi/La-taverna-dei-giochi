/* ---- Taverna in volo: la Taverna senza internet, servita dal telefono di uno del gruppo (app in android-volo/, guida docs/VOLO.md) ----
   Il server dell'app mette window.VOLO_SRV nella pagina: sul sito normale VOLO.on è falso e qui non succede nulla.
   Le stanze restano quelle di sempre (oggetto RT, 24m): cambia solo l'SDK sotto, che invece di Firebase parla in WebSocket
   con il telefono che ospita. Ogni telefono tiene una copia completa dei dati (sono pochi) e il server gli manda le modifiche. */
const VOLO = {
  on: !!window.VOLO_SRV,
  app: (location.hostname === '127.0.0.1' && window.VoloApp) || null, // ponte con l'app, solo sul telefono che ospita
  info: {},
  base() {
    const u = (VOLO.info.urls || [])[0];
    return (u || location.origin) + '/';
  },
  async leggi() {
    try {
      const r = await fetch('/volo/info', { cache: 'no-store' }),
        t = await r.text();
      if (t === VOLO.ult) return;
      VOLO.ult = t;
      const prima = VOLO.info.rete;
      VOLO.info = JSON.parse(t);
      // la rete si è spenta da sola: chi ospita rivede subito il pulsante per riaccenderla
      if (VOLO.app && prima === 'accesa' && VOLO.info.rete === 'spenta') ui.volo = true;
      if (ui.volo) render();
    } catch (e) {
      // il telefono che ospita non risponde: ci pensa la riconnessione
    }
  },
  wifi() {
    const x = s => String(s).replace(/([\\;,:"])/g, '\\$1'),
      i = VOLO.info;
    return `WIFI:T:WPA;S:${x(i.ssid)};P:${x(i.pw)};;`;
  },
  html() {
    const i = VOLO.info,
      u = (i.urls || [])[0],
      host = !!VOLO.app,
      b = (v, t, c) => `<button class="b ${c || ''}" data-a="volo" data-v="${v}">${t}</button>`,
      qr = t => `<div class="tvm-qr vl-qr">${QR.svg(t)}</div>`,
      passo = (t, corpo) => `<div class="vl-p"><h3>${t}</h3>${corpo}</div>`,
      altri = (i.urls || []).slice(1),
      indirizzo = () => `${qr(u)}<p><b>${esc(u)}</b>${altri.length ? '<br>Se non si apre: ' + altri.map(esc).join(' oppure ') : ''}</p>`,
      chi = R.on ? members().map(m => esc(m.name || '?')) : [],
      stato = R.on
        ? `<p class="vl-st on">Al tavolo adesso: <b>${chi.join(', ')}</b></p>`
        : `<p class="vl-st">${ME.name ? 'Questo telefono non è ancora collegato: riprovo da solo…' : 'Entra per vedere chi è collegato.'}</p>`,
      contatti = host ? `<p class="vl-st ${i.n ? 'on' : ''}">${i.n ? 'Telefoni arrivati fin qui: <b>' + i.n + '</b>' : 'Nessun telefono è ancora arrivato fin qui.'}</p>` : '';
    let h;
    if (host && i.rete === 'attesa') h = '<p class="muted">Accendo la rete… può volerci mezzo minuto.</p>';
    else if (host && i.rete !== 'accesa')
      h = `<p class="muted">Ospita uno solo: il suo telefono crea la rete e tutti gli altri si collegano a lui.</p>
${b('accendi', 'Ospito io: crea la rete', 'gold')}${b('cerca', 'Entro da un amico che ospita')}
${b('hotspot', 'Uso l’hotspot del telefono', 'sm')}${u ? passo('Siete già sulla stessa rete?', indirizzo()) : ''}${b('chiudi', 'Gioca solo su questo telefono', 'sm')}`;
    else if (!u) h = '<p class="muted">Preparo l’indirizzo…</p>';
    else
      h = `${passo('1. Collegati al wifi', i.ssid ? `${qr(VOLO.wifi())}<p>Rete <b>${esc(i.ssid)}</b><br>Password <b>${esc(i.pw)}</b></p>` : '<p>La stessa rete del telefono che ospita.</p>')}
${passo('2. Apri la Taverna', indirizzo())}${contatti}${stato}
<p class="muted">Modalità aereo, poi wifi riacceso. Nelle impostazioni wifi deve risultare collegata questa rete, anche se dice «nessuna connessione a internet».</p>
${b('chiudi', 'Entra nella Taverna', 'gold')}${host ? b('cambia', 'Non si collegano? Prova un’altra rete', 'sm') : ''}`;
    return `<div class="modal"><div class="box col vl"><h2>Taverna in volo</h2>
${i.err ? `<p class="err" role="alert">${esc(i.err)}</p>` : ''}${h}</div></div>`;
  },
  act(v) {
    if (['accendi', 'cambia', 'cerca'].includes(v)) {
      VOLO.app[v]();
      VOLO.info = { ...VOLO.info, err: v === 'cerca' ? 'Cerco la Taverna del tuo amico…' : '', ...(v === 'cerca' ? {} : { rete: 'attesa' }) };
      VOLO.ult = '';
      setTimeout(VOLO.leggi, 1200);
      return render();
    }
    if (v === 'hotspot') VOLO.app.impostazioni();
    else if (v === 'spegni') return VOLO.app.chiudi();
    else if (v === 'casa') return window.VoloApp.casa();
    else if (v === 'chiudi') {
      ui.volo = false;
      ui.inroom = true;
    } else {
      Plancia.chiudi();
      ui.volo = true;
    }
    VOLO.leggi();
    render();
  },
  // il posto al tavolo è legato al nome: se la rete riparte con un altro indirizzo il browser dimentica tutto, ma con lo stesso nome si torna seduti
  dev() {
    const n = String(ME.name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    return n.replace(/-/g, '') ? 'v-' + n : 'd' + rid() + rid();
  },
  // appena collegati: se quel nome è già seduto da un ALTRO telefono collegato adesso si diventa «Nome 2», altrimenti si sarebbe la stessa persona
  posto() {
    if (VOLO.seduto || ui.tv || !ME.dev) return;
    VOLO.seduto = true;
    const base = ME.dev,
      nome = ME.name,
      preso = d => {
        const k = [...VSDK.dati.keys()].find(x => x.endsWith('/p/' + d)),
          m = k && VSDK.dati.get(k.replace('/p/', '/m/'));
        return !!m && DIST.de(JSON.parse(m.v)).cid !== VOLO.cid;
      };
    for (let i = 2; i < 20 && preso(ME.dev); i++) {
      ME.dev = base + '-' + i;
      ME.name = R.mine.name = nome.slice(0, 11) + ' ' + i;
      ST('rg-dev', ME.dev);
      ST('rg-name', ME.name);
    }
  },
};

/* L'SDK del Realtime Database ridotto a ciò che usa RT (24m), sopra il server del telefono che ospita (ServerVolo.java: lì i messaggi) */
const VSDK = {
  ws: null,
  su: false,
  spento: false,
  dati: new Map(), // percorso -> { v: testo JSON, n: versione }
  copia: null, // copia completa in arrivo
  asc: new Set(),
  att: new Map(), // scritture senza risposta: si rimandano dopo una riconnessione (il server riconosce i doppioni dal numero)
  sve: [],
  n: 0,
  id: Math.random().toString(36).slice(2),
  visto: 0,
  scarto: 0,
  prove: 0, // tentativi falliti di fila: ogni due si cambia strada (WebSocket <-> HTTP)
  apri() {
    if (VSDK.spento || VSDK.ws) return;
    let w = null;
    try {
      if (VSDK.prove % 4 < 2) w = new WebSocket('ws://' + location.host + '/ws');
    } catch (e) {
      ERR.n(e, 'volo');
    }
    w = VSDK.ws = w || new VHttp();
    VSDK.visto = Date.now();
    w.onmessage = e => w === VSDK.ws && VSDK.arriva(e.data);
    w.onclose = () => w === VSDK.ws && VSDK.cade();
  },
  cade() {
    const w = VSDK.ws;
    VSDK.ws = null;
    VSDK.copia = null;
    if (w) w.close();
    if (VSDK.su) {
      VSDK.su = false;
      VSDK.avvisa('.info/connected');
    } else VSDK.prove++;
    clearTimeout(VSDK.t);
    if (!VSDK.spento) VSDK.t = setTimeout(VSDK.apri, 700);
  },
  arriva(m) {
    VSDK.visto = Date.now();
    const op = m[0];
    if (op === 'p') return VSDK.ws instanceof VHttp ? 0 : VSDK.ws.send('p');
    if (op === 'D') {
      VSDK.scarto = +m.slice(2) - Date.now();
      VSDK.copia = new Map();
    } else if (op === 'T') {
      const a = m.indexOf('\n', 2),
        b = m.indexOf('\n', a + 1),
        p = m.slice(2, a),
        v = m.slice(b + 1),
        dove = VSDK.copia || VSDK.dati;
      if (v) dove.set(p, { v, n: +m.slice(a + 1, b) });
      else dove.delete(p);
      if (!VSDK.copia) VSDK.avvisa(p);
    } else if (op === 'E') {
      VSDK.dati = VSDK.copia;
      VSDK.copia = null;
      VSDK.su = true;
      VSDK.att.forEach(x => VSDK.ws.send(x.m));
      VSDK.sve.splice(0).forEach(f => f());
      VSDK.avvisa(null);
    } else {
      const id = m.slice(2),
        x = VSDK.att.get(id);
      if (!x) return;
      VSDK.att.delete(id);
      x.ok(op === 'k');
    }
  },
  // p = percorso cambiato, null = tutto
  avvisa(p) {
    for (const l of [...VSDK.asc])
      if (VSDK.asc.has(l) && (p === null || p === l.p || p.startsWith(l.p + '/'))) VSDK.chiama(l);
  },
  chiama(l) {
    try {
      l.f(VSDK.foto(l.p));
    } catch (e) {
      ERR.n(e, 'volo');
    }
  },
  foto(p) {
    if (p === '.info/connected') return { key: 'connected', val: () => VSDK.su };
    const d = VSDK.dati.get(p);
    return {
      key: p.split('/').pop(),
      val: () => (d ? JSON.parse(d.v) : null),
      forEach(f) {
        for (const k of [...VSDK.dati.keys()].sort())
          if (k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')) f(VSDK.foto(k));
      },
    };
  },
  pronto: () => (VSDK.su ? Promise.resolve() : new Promise(r => VSDK.sve.push(r))),
  manda(op, ...a) {
    const id = VSDK.id + '-' + ++VSDK.n,
      m = [op, id, ...a].join('\n');
    return new Promise(ok => {
      VSDK.att.set(id, { m, ok });
      if (VSDK.su) VSDK.ws.send(m);
    });
  },
  // -- ciò che RT chiama --
  ref: (db, p) => p,
  serverTimestamp: () => Date.now() + VSDK.scarto,
  get: async p => (await VSDK.pronto(), VSDK.foto(p)),
  set: (p, v) => VSDK.manda('s', p, JSON.stringify(v)),
  remove: p => VSDK.manda('r', p),
  onValue(p, f) {
    const l = { p, f };
    VSDK.asc.add(l);
    if (VSDK.su || p[0] === '.') setTimeout(() => VSDK.asc.has(l) && VSDK.chiama(l));
    return () => VSDK.asc.delete(l);
  },
  async runTransaction(p, fn) {
    for (let k = 0; k < 40; k++) {
      await VSDK.pronto();
      const d = VSDK.dati.get(p),
        v = fn(d ? JSON.parse(d.v) : null);
      if (v === undefined) return { committed: false };
      if (await VSDK.manda('c', p, d ? d.n : 0, JSON.stringify(v))) return { committed: true };
    }
    throw Object.assign(new Error('conflitto'), { code: 'conflitto' });
  },
  onDisconnect: p => ({
    remove: async () => VSDK.su && VSDK.ws.send('d\n-\n' + p),
    cancel: async () => VSDK.su && VSDK.ws.send('x\n-\n' + p),
  }),
  goOffline() {
    VSDK.spento = true;
    VSDK.cade();
  },
  goOnline() {
    VSDK.spento = false;
    VSDK.apri();
  },
};

/* Gli stessi messaggi in HTTP, con l'aspetto di un WebSocket: serve ai telefoni o alle reti dove il WebSocket non passa */
class VHttp {
  constructor() {
    this.id = VSDK.id + '-h' + (VHttp.n = (VHttp.n || 0) + 1);
    this.vivo = true;
    this.coda = [];
    this.ascolta();
  }
  async ascolta() {
    try {
      for (let q = '&n=1'; this.vivo; q = '') {
        const r = await fetch('/volo/ascolta?c=' + this.id + q, { cache: 'no-store' });
        if (!r.ok) throw new Error('scaduta');
        const t = await r.text();
        for (const m of t.split('\x1e')) if (this.vivo && m) this.onmessage({ data: m });
      }
    } catch (e) {
      this.fine();
    }
  }
  async send(m) {
    this.coda.push(m);
    if (this.invia) return;
    this.invia = true;
    try {
      while (this.coda.length) {
        const r = await fetch('/volo/manda?c=' + this.id, { method: 'POST', body: this.coda.splice(0).join('\x1e') });
        if (!r.ok) throw new Error('scaduta');
      }
    } catch (e) {
      this.fine();
    }
    this.invia = false;
  }
  close() {
    this.vivo = false;
  }
  fine() {
    if (!this.vivo) return;
    this.vivo = false;
    this.onclose();
  }
}

if (VOLO.on) {
  RT.prova = async ms => {
    RT.m = VSDK;
    RT.db = {};
    VSDK.apri();
    RT.avvia();
    for (const t0 = Date.now(); !RT.on && Date.now() - t0 < ms; ) await new Promise(r => setTimeout(r, 50));
    if (RT.on) VOLO.posto();
    return RT.on;
  };
  RT.claim = async () => {}; // niente profili: chi è sulla rete è un amico
  RT.errore = async () => {};
  // niente Firebase: profilo, monete e classifiche restano sul sito
  FB.start = () => Promise.resolve();
  FB.matchEnd = () => {};
  FB.cfgH = () => '<p class="muted" style="margin:0">Taverna in volo: monete e classifiche restano sul sito.</p>';
  PWA.apkH = () => '';
  PWA.cfgH = () =>
    VOLO.app
      ? '<button class="b sm" data-a="volo" data-v="spegni">Spegni la rete e chiudi l’app</button>'
      : window.VoloApp
        ? '<button class="b sm" data-a="volo" data-v="casa">Esci da questa Taverna</button>'
        : '';
  VOLO.cid = ST('rg-cid') || VSDK.id;
  ST('rg-cid', VOLO.cid);
  // rete caduta senza preavviso (telefono in tasca, wifi cambiato): il server manda un ping ogni 8 s, dopo 20 s di silenzio si riparte
  const sveglia = ms => VSDK.ws && Date.now() - VSDK.visto > (VSDK.su ? ms : 5000) && VSDK.cade();
  setInterval(() => sveglia(20000), 1500);
  // mai restare soli senza accorgersene: se all'ingresso il telefono che ospita non ha risposto, si riprova da soli
  setInterval(() => R.net === 'off' && !R.on && ui.screen === 'room' && retryNet(), 4000);
  document.addEventListener('visibilitychange', () => !document.hidden && sveglia(9000));
  setInterval(() => VOLO.leggi(), 2500);
  VOLO.leggi();
  ui.inroom = true; // si entra subito al tavolo comune, senza la pagina personale
  ui.volo = !!VOLO.app; // chi ospita parte dalla rete da accendere
}
