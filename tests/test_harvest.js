const H=require('../src/js/motori/12-harvest-valley.js');let fails=0;
for(const n of [2,3,4,5])for(let g=0;g<200;g++){let s=H.newGame(n,Array.from({length:n},(_,i)=>'P'+i),{});let k=0;
 while(!s.over&&k++<200){const opts=[];const farm=s.farms[s.cur]>0;
  const sp=H.spots(s);const tries=[];
  s.market.forEach((c,i)=>{if(c.k==='weeds'){H.covers(s).forEach(q=>tries.push({t:'place',src:'m'+i,x:q[0],y:q[1]}))}else if(c.k==='tractor'){H.covers(s).forEach(q=>H.dests(s,...q).forEach(d=>tries.push({t:'place',src:'m'+i,x:q[0],y:q[1],to:d})))}else sp.forEach(q=>tries.push({t:'place',src:'m'+i,x:q[0],y:q[1]}))});
  if(farm)sp.forEach(q=>tries.push({t:'place',src:'farm',x:q[0],y:q[1]}));
  if(!tries.length){console.log('NO MOVES',n,s.market,Object.keys(s.grid).length);fails++;break}
  const a=tries[Math.floor(Math.random()*tries.length)];const r=H.act(s,a);if(r.err){console.log('ERR',r.err,a);fails++;break}s=r.s}
 if(!s.over){fails++;console.log('no end',n,k)}
 else if(g===0)console.log(n,'cells',Object.keys(s.grid).length,'/',s.cap,'scores',s.over.scores,'deck',s.deck.length)}
// --- cornice della valle, anteprima dei punti, conservazione delle carte, bot che guarda i punti contro casuale ---
const assert=require('assert'),R=require('./carica.js').rng(17);H.setRnd(R);
const mosse=s=>{const o=[],sp=H.spots(s);s.market.forEach((c,i)=>{const src='m'+i;if(c.k==='weeds')H.covers(s).forEach(([x,y])=>o.push({t:'place',src,x,y}));else if(c.k==='tractor')H.covers(s).forEach(([x,y])=>H.dests(s,x,y).forEach(to=>o.push({t:'place',src,x,y,to})));else sp.forEach(([x,y])=>o.push({t:'place',src,x,y}))});
 if(s.farms[s.cur]>0)sp.forEach(([x,y])=>o.push({t:'place',src:'farm',x,y}));return o};
const tot=H.deckList().length;let vb=0,part=0;
for(const n of [2,3,4,5])for(let g=0;g<30;g++){let s=H.newGame(n,Array.from({length:n},(_,i)=>'P'+i));
 while(!s.over){const occ=Object.keys(s.grid);
  for(const largo of [true,false]){const q=H.cornice(s,largo),poss=new Set([...q.certe,...q.forse]),dentro=k=>{const[x,y]=k.split(',').map(Number);return x>=q.x0&&x<q.x0+q.cols&&y>=q.y0&&y<q.y0+q.rows};
   assert(occ.every(k=>q.certe.includes(k)&&dentro(k)),'le tessere posate stanno nella valle disegnata');assert(H.spots(s).every(p=>poss.has(p.join(','))&&dentro(p.join(','))),'ogni casella legale è disegnata');
   assert(q.cols*q.rows>=s.cap&&q.cols<=8&&q.rows<=8,'cornice intera e non enorme');
   if(q.cols*q.rows===s.cap&&q.certe.length===s.cap)assert(!Object.values(q.mobile).some(Boolean),'valle fissata: nessun lato mobile')}
  const o=mosse(s),pr=H.punti(s),qui=JSON.stringify(s);let a=o[Math.floor(R()*o.length)];
  if(s.cur===0){let m=-1e9;for(const x of o){const d=H.anteprima(s,x,pr),v=d[0]-Math.max(...d.slice(1))*.5+R()*.01;if(v>m){m=v;a=x}}}
  const d=H.anteprima(s,a,pr);assert.strictEqual(JSON.stringify(s),qui,'l’anteprima non cambia lo stato');s=H.act(s,a).s;
  const dopo=s.over?s.over.scores:H.punti(s);assert.deepStrictEqual(d,dopo.map((v,i)=>v-pr[i]),'anteprima = punti veri');
  const terra=Object.values(s.grid).filter(c=>c.k!=='farm').length;assert(terra+s.market.length+s.deck.length<=tot,'nessuna carta inventata');const ids=[...Object.values(s.grid),...s.market,...s.deck].map(c=>c.id);assert.strictEqual(new Set(ids).size,ids.length,'nessun doppione')}
 part++;if(s.over.win===0)vb++}
console.log('bot che guarda i punti:',vb+'/'+part,'vittorie contro casuali');if(vb<part*.5)fails++;
console.log(fails?'FAILS '+fails:'ALL OK');
process.exit(fails?1:0)
