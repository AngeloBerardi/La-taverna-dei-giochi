// Armonie: le 32 carte animale restano quelle del gioco di riferimento (conteggi per colore del cubetto, schemi tutti
// diversi, tracce crescenti, forme ammesse), così una modifica a caso non le sposta senza che si veda.
const A=require('../src/js/motori/38-accordi.js'),assert=require('assert');
const carte=Object.values(A.CARDS).filter(c=>c.k==='a'&&c.set==='base');
assert.strictEqual(carte.length,32,'32 carte base');
const gira=([q,r,n])=>[-r,q+r,n];
function forma(c){let v=c.pat,out=[];for(let i=0;i<6;i++){out.push(v.map((x,j)=>x.join(',')+(j?'':'*')).sort().join(';'));v=v.map(gira)}return out.sort()[0]}
assert.strictEqual(new Set(carte.map(forma)).size,32,'schemi tutti diversi, anche girandoli');
const colori={};let cubi=0,somma=0;
for(const c of carte){const t=A.topC(c.pat[0][2]);colori[t]=(colori[t]||0)+1;cubi+=c.pts.length;somma+=c.pts[c.pts.length-1];
 assert(c.pts.length>=2&&c.pts.length<=5,c.id+': da 2 a 5 cubetti');
 for(let i=1;i<c.pts.length;i++)assert(c.pts[i]>c.pts[i-1],c.id+': la traccia deve crescere');
 const celle=c.pat.map(x=>x[0]+','+x[1]);assert(c.pat[0][0]===0&&c.pat[0][1]===0,c.id+': il cubetto è la prima casella');
 assert(c.pat.length>=2&&c.pat.length<=4&&new Set(celle).size===celle.length,c.id+': da 2 a 4 caselle diverse');
 for(const[q,r]of c.pat.slice(1))assert(c.pat.some(([x,y])=>(x!==q||y!==r)&&A.DIRS.some(([a,b])=>x+a===q&&y+b===r)),c.id+': schema connesso')}
assert.deepStrictEqual(colori,{b:7,y:6,v:8,r:5,g:6},'carte per colore della casella del cubetto');
assert.strictEqual(cubi,96,'cubetti in tutto');assert.strictEqual(somma,467,'somma dei massimi');
console.log('Armonie carte: 32 schemi, '+cubi+' cubetti ALL OK');
