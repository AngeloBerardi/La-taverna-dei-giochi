/* ================= VALLE DEL RACCOLTO (disegni) =================
   Ogni tessera è un pezzo di campagna reso in Blender (tools/raccolto3d/, immagini in assets/raccolto/): la casella è il quadrato centrale di un'immagine
   più grande, così alberi e tetti escono verso l'alto e l'orlo d'erba si fonde col prato. hvFig(carta) = nome dell'immagine, hvTess(carta) = i suoi strati
   (il grano ha terra e piante separate, per ondeggiare; hcr = anche gli stadi di crescita), hvIco(k) = icona piccola per punti e testi. */
const hvUrl=n=>'/assets/raccolto/'+n+'.webp';
const hvVar=c=>+(String(c.id||'').replace(/\D/g,'')[0]||0)%2?'b':'a';
const hvFig=c=>c.gone?(c.k==='veg'?'rovina':'f'+c.v+'-r'):({veg:'o'+c.v+hvVar(c),fruit:'f'+c.v,wheat:'g-p'+hvVar(c),pond:'stagno',crow:'corvo',boar:'cinghiale',weeds:'erbacce',tractor:'trattore',farm:'casa'+(c.o||0)})[c.k];
/* due stadi prima del disegno finito: terra coi germogli, piante a metà (per la fattoria: fondamenta, muri col ponteggio) */
const hvStadi=c=>({veg:['o'+c.v+'-0','o'+c.v+'-1'],fruit:['f'+c.v+'-0','f'+c.v+'-1'],wheat:['g-0','g-1'],weeds:['erbacce-0','erbacce-1'],farm:['casa-0','casa-1']})[c.k]||[];
const hvImg=(n,cls='')=>`<img class="hvt ${cls}" src="${hvUrl(n)}" alt="" draggable="false" decoding="sync">`;
const hvTess=(c,cresce)=>(c.k==='wheat'?hvImg('g-t','hvf'):'')+(cresce?hvStadi(c).map((n,i)=>hvImg(n,'hs hs'+i)).join(''):'')+hvImg(hvFig(c),'hvf'+(c.k==='wheat'?' hvo':''))+(c.k==='farm'?'<i class="hvfu"></i>':'');
const hvIco=k=>`<img class="hvi" src="${hvUrl('i-'+k)}" alt="" draggable="false">`;
/* le immagini si scaricano all'apertura della partita e restano decodificate: una tessera nuova non compare mai vuota */
let hvPronte=0;const hvTieni=[];
function hvPrecarica(){if(hvPronte||typeof Image==='undefined')return;hvPronte=1;
 const l=['prato','stagno','corvo','cinghiale','trattore','rovina','erbacce','erbacce-0','erbacce-1','g-t','g-pa','g-pb','g-0','g-1','casa-0','casa-1','corsa','volo','marcia-r','marcia-u','marcia-d','polvere','fumo'];
 for(const v of[1,2,3])l.push(`o${v}a`,`o${v}b`,`o${v}-0`,`o${v}-1`);for(const v of[2,3,4])l.push('f'+v,`f${v}-r`,`f${v}-0`,`f${v}-1`);for(let i=0;i<5;i++)l.push('casa'+i);
 l.forEach(n=>{const i=new Image();i.src=hvUrl(n);if(i.decode)i.decode().catch(()=>{});hvTieni.push(i)})}
/* il paese intorno alla valle: siepe e staccionata sui lati fissati, paletti con la corda su quelli che possono ancora spostarsi, bosco, mulino e campi ai fianchi */
const hvPaese=m=>'<i class="hfas n"></i><i class="hfas s"></i>'+['o','e'].map(l=>`<div class="hfia ${l}">${l==='o'?'<i class="hpale"></i>':''}</div>`).join('')+['n','o','e','s'].map(l=>`<i class="hrec ${l} ${m[l]?'corda':''}"></i>`).join('')
 +['no','ne','so','se'].map(a=>m[a[0]]&&m[a[1]]?'':`<i class="hang ${a}"></i>`).join('');
/* vita lenta sopra la valle: ombre di nuvole e uccelli; tutto con sole trasformazioni, fermo se si chiede meno movimento */
const hvCielo=()=>RM?'':`<div class="hcielo" aria-hidden="true"><i class="hvnu n1"></i><i class="hvnu n2"></i>${[0,1,2].map(i=>`<i class="huc u${i}"><svg viewBox="0 0 40 16" width="22" height="9"><path d="M1 6Q9 -1 20 9Q31 -1 39 6Q30 4 20 14Q10 4 1 6Z" fill="#2b2a38"/></svg></i>`).join('')}</div>`;
