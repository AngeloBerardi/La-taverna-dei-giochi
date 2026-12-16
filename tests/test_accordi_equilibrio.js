// Armonie: equilibrio dei valori delle carte animale. Ogni carta deve rendere, per cubetto e per scarsità dei dischi che chiede,
// quanto le altre (fascia 1,4–1,85): una carta fuori fascia è troppo facile o troppo avara.
const A=require('../src/js/motori/38-accordi.js'),assert=require('assert');
const sup={b:23,g:23,m:21,v:19,y:19,r:15},w=c=>120/(sup[c]*6);
const costo=n=>n==='b'||n==='y'?w(n):/^g+$/.test(n)?n.length*w('g'):n==='H'?w('g')*.4+w('m')*.3+w('r'):((n.match(/m/g)||[]).length*w('m')+w('v'));
const fuori=[];let n=0;
for(const c of Object.values(A.CARDS)){if(c.k!=='a'||c.set!=='base')continue;n++;
 const D=c.pat.reduce((a,p)=>a+costo(p[2]),0),N=c.pts.length,M=c.pts[N-1],eff=M/N/D;
 for(let i=1;i<N;i++)assert(c.pts[i]>c.pts[i-1],c.id+': la traccia deve crescere');
 if(eff<1.4||eff>1.85)fuori.push(c.id+' '+eff.toFixed(2))}
assert(n>=30,'carte base trovate: '+n);
assert(!fuori.length,'carte fuori equilibrio: '+fuori.join(', '));
console.log('Armonie equilibrio: '+n+' animali base nella fascia 1,4–1,85 ALL OK');
