import{connect,signIn,signOutNow,userName}from'./store.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FP={k:'fp',n:'Fiziksel Programlama'};
const CL=[{k:'9',id:'9-fen-a',n:'9-Fen A',cs:[{k:'mha',n:'Model Hava Araçları'},FP]},{k:'10',id:'10-fen-a',n:'10-Fen A',cs:[{k:'web',n:'Web Programlama'},FP]},{k:'11',id:'11-fen-a',n:'11-Fen A',cs:[{k:'em',n:'Endüstri ve Mühendislik'}]}];
const EX=[['y1','1. yazılı'],['y2','2. yazılı'],['s','Sözlü']];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const mo=new Date().getMonth();
let cl=CL.find(c=>'#'+c.id===location.hash)||CL.find(c=>c.id===store.get('cl'))||CL[0],crs={},term=store.get('trm')||(mo>=1&&mo<=7?'2':'1');
for(const c of CL)crs[c.id]=c.cs.find(x=>x.k===store.get('crs-'+c.id))?.k||c.cs[0].k;
let db=null,roster=null,fresh=false,G={},gReady=false,pend={},busy={},undo=[],failed=false,savedAt=null,timer={},bad=null,dead=false;

const terms=()=>term==='all'?['1','2']:[term];
const cur=()=>crs[cl.id];
const val=(no,c,k)=>pend[no]?.[c]&&k in pend[no][c]?pend[no][c][k]:G[no]?.[c]?.[k]??null;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const tAvg=(no,c,t)=>{const v=EX.map(e=>val(no,c,'d'+t+e[0])).filter(x=>x!=null);return{v:mean(v),full:v.length===3}};
const yAvg=(no,c)=>{const a=tAvg(no,c,'1'),b=tAvg(no,c,'2');return a.v==null||b.v==null?{v:null}:{v:(a.v+b.v)/2,full:a.full&&b.full}};
const f=v=>v==null?'–':String(Math.round(v*100)/100).replace('.',',');
const nice=s=>s.toLocaleLowerCase('tr').replace(/(^|[\s-])(\S)/g,(m,a,b)=>a+b.toLocaleUpperCase('tr'));
const fold=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const list=(c=cl)=>[...(roster?.[c.id]||[])].sort((a,b)=>a.no-b.no);
const keys=()=>terms().flatMap(t=>EX.map(e=>'d'+t+e[0]));

function pics(){
 const ink='var(--ink)',w='var(--bg)',st=`stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
 const gear=(x,y,r,n,fill)=>{let d='';for(let i=0;i<n*4;i++){const a=(i-.5)*Math.PI/(n*2),R=i%4<2?r:r*.78;d+=(i?'L':'M')+(x+R*Math.cos(a)).toFixed(1)+' '+(y+R*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${fill}" ${st}/><circle cx="${x}" cy="${y}" r="${r*.3}" fill="var(--c)" ${st}/>`};
 return{
 '9':`<path d="M10 158Q90 140 130 150T310 128" fill="none" ${st} stroke-dasharray="2 12"/><g transform="rotate(-9 160 90)"><path d="M60 82L36 40H62L98 78Z" fill="${w}" ${st}/><path d="M52 80Q150 56 240 72Q268 78 270 90Q266 104 236 106Q130 110 52 92Z" fill="${w}" ${st}/><path d="M188 71Q204 50 226 71Z" fill="${ink}"/><path d="M128 88H204L172 146H140Z" fill="${ink}"/><path d="M50 88H92L74 104H42Z" fill="${ink}"/><path d="M276 58V122" ${st}/><circle cx="276" cy="90" r="6" fill="${ink}"/><path d="M214 106L222 126" ${st}/><circle cx="224" cy="132" r="9" fill="${w}" ${st}/></g>`,
 '10':`<rect x="24" y="16" width="190" height="126" rx="10" fill="${w}" ${st}/><path d="M24 44H214" ${st}/><circle cx="42" cy="30" r="4" fill="${ink}"/><circle cx="57" cy="30" r="4" fill="${ink}"/><path d="M82 72L58 93L82 114M156 72L180 93L156 114M130 64L108 122" fill="none" ${st} stroke-width="7"/><path d="M214 100H240V122" fill="none" ${st}/><rect x="196" y="122" width="106" height="46" rx="6" fill="${ink}"/><path d="M212 134h8m8 0h8m8 0h8M212 156h8m8 0h8m8 0h8" stroke="${w}" stroke-width="5"/><path d="M276 122V84M290 122V84" ${st}/><path d="M266 84V62a17 17 0 0 1 34 0V84Z" fill="${w}" ${st}/><path d="M283 34V22M308 44l8-9M258 44l-8-9" ${st}/>`,
 '11':gear(112,92,72,12,w)+gear(226,62,46,8,ink)+gear(236,142,32,7,w)}
}
const P=pics();

function shell(){
 document.body.dataset.c=cl.k;
 $('tabs').innerHTML=CL.map(c=>`<button data-k="${c.k}" id="tab${c.k}" aria-pressed="${c===cl}">${c.n}<small>${roster?list(c).length+' öğrenci':'&nbsp;'}</small></button>`).join('');
 $('ttl').textContent=cl.n;$('pic').innerHTML=P[cl.k];
 $('crs').innerHTML=cl.cs.map(c=>`<button data-k="${c.k}" id="c-${c.k}" aria-pressed="${c.k===cur()}">${c.n}</button>`).join('');
 $('trm').innerHTML=[['1','1. dönem'],['2','2. dönem'],['all','Tüm yıl']].map(([k,n])=>`<button data-k="${k}" id="t-${k}" aria-pressed="${k===term}">${n}</button>`).join('');
 $('sub').textContent=cl.cs.find(c=>c.k===cur()).n+', '+(term==='all'?'tüm yıl':term+'. dönem');
 $('avgl').textContent=term==='all'?'Yıl sonu ortalaması':'Sınıf ortalaması';
}
function table(){
 shell();
 const ok=roster&&gReady;
 $('wrap').hidden=!ok;if(!ok)return;
 const q=fold($('q').value.trim()),c=cur(),ks=keys(),all=list();
 const rows=all.filter(s=>(!q||fold(s.name).includes(q)||String(s.no)===q)&&(!$('miss').checked||ks.some(k=>val(s.no,c,k)==null)));
 $('msg').hidden=rows.length>0;
 $('msg').textContent=!all.length?'Bu sınıfta öğrenci yok. Aşağıdaki “Sınıf listesini düzenle” bölümünden Excel listeni yükle.':'Bu filtreye uyan öğrenci yok.';
 $('wrap').hidden=!rows.length;
 $('wrap').className='scroll'+(term==='all'?' full':'');
 const T=terms();
 $('t').innerHTML=`<thead>${T.length>1?`<tr><th class="grp name"></th>${T.map(t=>`<th class="grp" colspan="4">${t}. dönem</th>`).join('')}<th class="grp"></th></tr>`:''}<tr><th class="name" scope="col">Öğrenci</th>${T.map(()=>EX.map(e=>`<th scope="col">${e[1]}</th>`).join('')+'<th scope="col">Ort.</th>').join('')}${T.length>1?'<th scope="col">Yıl sonu</th>':''}</tr></thead><tbody>${rows.map((s,r)=>`<tr data-no="${esc(s.no)}"><th class="name" scope="row"><i>${esc(s.no)}</i>${esc(nice(s.name))}</th>${T.map(t=>EX.map(e=>`<td><input id="g-${esc(s.no)}-d${t}${e[0]}" data-k="d${t}${e[0]}" inputmode="decimal" autocomplete="off" maxlength="6" aria-label="${esc(nice(s.name))}, ${t}. dönem ${e[1]}"></td>`).join('')+`<td class="a" data-a="${t}"></td>`).join('')}${T.length>1?'<td class="a" data-a="y"></td>':''}</tr>`).join('')}</tbody><tfoot><tr><th class="name" scope="row">Sınıf ortalaması</th>${T.map(t=>EX.map(e=>`<td data-f="d${t}${e[0]}"></td>`).join('')+`<td data-f="${t}"></td>`).join('')}${T.length>1?'<td data-f="y"></td>':''}</tr></tfoot>`;
 $('rsel').innerHTML=all.map(s=>`<option value="${esc(s.no)}">${esc(s.no)} – ${esc(nice(s.name))}</option>`).join('');
 paint();
}
function paint(){
 if(!roster||!gReady)return;
 const c=cur(),put=(td,a)=>{td.textContent=f(a.v);td.className='a'+(a.v!=null&&!a.full?' part':'')+(a.v!=null&&a.full&&a.v<50?' low':'')};
 for(const tr of $('t').querySelectorAll('tbody tr')){const no=tr.dataset.no;
  for(const i of tr.querySelectorAll('input')){const v=val(no,c,i.dataset.k);
   if(i!==document.activeElement&&i.getAttribute('aria-invalid')!=='true'){const s=v==null?'':f(v);if(i.value!==s)i.value=s}
   i.classList.toggle('low',v!=null&&v<50)}
  for(const td of tr.querySelectorAll('[data-a]'))put(td,td.dataset.a==='y'?yAvg(no,c):tAvg(no,c,td.dataset.a))}
 const L=list(),vals=g=>L.map(g).filter(v=>v!=null);
 for(const td of $('t').querySelectorAll('[data-f]')){const k=td.dataset.f;td.textContent=f(mean(vals(s=>k==='y'?yAvg(s.no,c).v:k.length===1?tAvg(s.no,c,k).v:val(s.no,c,k))))}
 const av=vals(s=>term==='all'?yAvg(s.no,c).v:tAvg(s.no,c,term).v),ks=keys();
 $('avg').textContent=f(mean(av));
 $('cnt').textContent=L.reduce((n,s)=>n+ks.filter(k=>val(s.no,c,k)!=null).length,0)+' / '+L.length*ks.length;
 $('low').textContent=av.length?av.filter(v=>v<50).length:'–';
 $('undo').disabled=!undo.length;
}
function status(){
 const s=$('st');s.className='';s.textContent='';
 if(bad){s.className='bad';s.textContent=bad;return}
 if(failed){s.className='bad';s.textContent='Bazı notlar kaydedilemedi. ';const b=document.createElement('button');b.textContent='Yeniden dene';b.onclick=()=>{failed=false;Object.keys(pend).forEach(flush)};s.append(b);return}
 if(Object.keys(pend).length)s.textContent=navigator.onLine?'Kaydediliyor…':'İnternet yok. Sayfayı kapatma, bağlantı gelince kaydedilecek.';
 else if(savedAt)s.textContent='Kaydedildi '+savedAt.toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'});
}
const parse=t=>{t=t.trim().replace(',','.');if(!t)return null;return /^\d{1,3}(\.\d{1,2})?$/.test(t)&&+t<=100?+t:undefined};
// Bir öğrencinin tüm notları tek belgede; değişiklikler sırayla yazılır.
function put(no,c,k,v){((pend[no]??={})[c]??={})[k]=v;clearTimeout(timer[no]);timer[no]=setTimeout(()=>flush(no),500)}
async function flush(no){
 if(busy[no]||!pend[no])return;
 if(!db||dead){failed=true;return status()}
 busy[no]=true;const sent=JSON.parse(JSON.stringify(pend[no]));status();
 try{const d=db.doc('grades/'+no);
  await d.merge(sent);
  G={...G,[no]:{...G[no]}};
  for(const c in sent)for(const k in sent[c]){G[no][c]={...G[no][c],[k]:sent[c][k]};if(pend[no][c]?.[k]===sent[c][k])delete pend[no][c][k];if(pend[no][c]&&!Object.keys(pend[no][c]).length)delete pend[no][c]}
  if(!Object.keys(pend[no]).length)delete pend[no];
  savedAt=new Date();failed=false;
 }catch(e){failed=true}
 busy[no]=false;status();if(pend[no]&&!failed)flush(no);
}
let ses=null; // odaktaki kutunun ilk değeri, geri alma için
const T=$('t');
const at=i=>({no:i.closest('tr').dataset.no,k:i.dataset.k});
T.addEventListener('focusin',e=>{if(e.target.matches('input')){const{no,k}=at(e.target);ses={no,c:cur(),k,old:val(no,cur(),k)};e.target.select()}});
T.addEventListener('input',e=>{const i=e.target,{no,k}=at(i),v=parse(i.value);
 if(v===undefined){i.setAttribute('aria-invalid','true');bad='Not 0 ile 100 arasında olmalı. Bu kutu kaydedilmedi.';return status()}
 i.removeAttribute('aria-invalid');bad=T.querySelector('[aria-invalid]')?bad:null;
 if(v!==val(no,cur(),k))put(no,cur(),k,v);
 paint();status()});
T.addEventListener('focusout',()=>{if(ses){const n=val(ses.no,ses.c,ses.k);if(n!==ses.old)undo.push([ses]);ses=null;setTimeout(paint)}});
const cell=(r,k)=>T.querySelectorAll('tbody tr')[r]?.querySelector(`[data-k="${k}"]`);
T.addEventListener('keydown',e=>{const i=e.target;if(!i.matches('input'))return;const d={Enter:e.shiftKey?-1:1,ArrowDown:1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const n=cell([...T.querySelectorAll('tbody tr')].indexOf(i.closest('tr'))+d,i.dataset.k);if(n)n.focus();else if(e.key==='Enter')i.blur()});
T.addEventListener('paste',e=>{const x=e.clipboardData.getData('text').replace(/\r/g,'').replace(/\n+$/,'');if(!/[\n\t]/.test(x))return;e.preventDefault();
 const i=e.target,r0=[...T.querySelectorAll('tbody tr')].indexOf(i.closest('tr')),ks=keys(),c0=ks.indexOf(i.dataset.k),c=cur(),batch=[];let skip=0;
 x.split('\n').forEach((l,r)=>l.split('\t').forEach((t,j)=>{if(!t.trim())return;const v=parse(t),k=ks[c0+j],n=k&&cell(r0+r,k);if(!n||v===undefined){skip++;return}
  const no=at(n).no,old=val(no,c,k);n.removeAttribute('aria-invalid');if(old!==v){batch.push({no,c,k,old});put(no,c,k,v)}}));
 ses=null;i.blur();if(batch.length)undo.push(batch);bad=skip?skip+' değer yapıştırılamadı (tablo dışında veya 0–100 arası değil).':null;paint();status()});
$('undo').onclick=()=>{const b=undo.pop();if(!b)return;for(const x of b)put(x.no,x.c,x.k,x.old);paint();status()};

function go(c){cl=c;store.set('cl',c.id);bad=null;$('q').value='';table();status()}
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=b.id;fn(b.dataset.k);$(i)?.focus()});
pick('tabs',k=>{const c=CL.find(x=>x.k===k);history.replaceState(null,'','#'+c.id);go(c)});
pick('crs',k=>{crs[cl.id]=k;store.set('crs-'+cl.id,k);bad=null;table();status()});
pick('trm',k=>{term=k;store.set('trm',k);bad=null;table();status()});
addEventListener('hashchange',()=>{const c=CL.find(c=>'#'+c.id===location.hash);if(c&&c!==cl)go(c)});
$('q').oninput=table;$('miss').onchange=table;

async function saveRoster(arr,ok,c=cl){
 if(!db||!fresh){bad='Liste henüz sunucudan doğrulanmadı, birazdan yeniden dene.';return status()}
 try{await db.doc('classes/'+c.id).set({name:c.n,students:arr});bad=null;status();$('st').textContent=ok;return true}catch{bad='Liste kaydedilemedi, yeniden dene.';status()}
}
$('add').onsubmit=async e=>{e.preventDefault();const no=$('ano').value.trim(),name=$('aname').value.trim().toLocaleUpperCase('tr');
 if(!/^\d{1,6}$/.test(no)||!name){bad='Öğrenci numarası yalnızca rakamlardan oluşmalı.';return status()}
 const c=CL.find(c=>list(c).some(s=>s.no===+no));if(c){bad=no+' numarası '+c.n+' sınıfında kayıtlı.';return status()}
 if(await saveRoster([...list(),{no:+no,name}],nice(name)+' eklendi.'))e.target.reset()};
$('rem').onsubmit=e=>{e.preventDefault();const s=list().find(s=>s.no===+$('rsel').value);if(s)saveRoster(list().filter(x=>x!==s),nice(s.name)+' listeden çıkarıldı.')};

const xl=()=>window.XLSX?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';s.onload=r;s.onerror=j;document.head.append(s)});
$('xls').onclick=async()=>{const b=$('xls');b.disabled=true;b.textContent='Hazırlanıyor…';
 try{await xl();
  const wb=XLSX.utils.book_new(),r2=v=>v==null?null:Math.round(v*100)/100;
  for(const c of CL)for(const d of c.cs){const h=['No','Ad soyad'];for(const t of[1,2])h.push(...EX.map(e=>t+'. dönem '+e[1].toLocaleLowerCase('tr')),t+'. dönem ortalaması');h.push('Yıl sonu');
   const ws=XLSX.utils.aoa_to_sheet([h,...list(c).map(s=>[s.no,s.name,...['1','2'].flatMap(t=>[...EX.map(e=>val(s.no,d.k,'d'+t+e[0])),r2(tAvg(s.no,d.k,t).v)]),r2(yAvg(s.no,d.k).v)])]);
   ws['!cols']=h.map((x,i)=>({wch:i===1?30:i?20:6}));XLSX.utils.book_append_sheet(wb,ws,(c.n+' '+d.n).slice(0,31))}
  XLSX.writeFile(wb,'Not cizelgesi.xlsx');
 }catch{bad='Excel dosyası indirilemedi.';status()}
 b.disabled=false;b.textContent='Excel indir'};


// Excel'den yükleme: okulun öğrenci listesi ya da bu panelden indirilen çizelge.
let imp=null;
const plain=x=>fold(String(x??'')).replace(/[^a-z0-9]/g,'');
function readBook(wb){
 const lists={},marks=[];let skip=0;
 for(const sn of wb.SheetNames){
  const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null}),h=(rows[0]||[]).map(plain);
  const no=h.indexOf('ogrencino'),nm=h.indexOf('adisoyadi'),kl=h.indexOf('sinifi');
  if(no>=0&&nm>=0&&kl>=0){for(const r of rows.slice(1)){if(r[no]==null)continue;const c=CL.find(c=>plain(c.n)===plain(r[kl]));if(!c||!/^\d+$/.test(String(r[no]).trim())||!r[nm]){skip++;continue}(lists[c.id]??=new Map()).set(+r[no],String(r[nm]).trim())}continue}
  for(const c of CL)for(const d of c.cs)if((c.n+' '+d.n).slice(0,31)===sn&&h[0]==='no')for(const r of rows.slice(1)){
   if(!/^\d+$/.test(String(r[0]??'').trim())||!r[1])continue;(lists[c.id]??=new Map()).set(+r[0],String(r[1]).trim());
   ['d1y1','d1y2','d1s',null,'d2y1','d2y2','d2s'].forEach((k,j)=>{const x=r[j+2];if(!k||x==null||x==='')return;const v=parse(String(x));v===undefined?skip++:marks.push([+r[0],d.k,k,v])})}
 }
 return{lists,marks,skip}
}
$('file').onchange=async e=>{const file=e.target.files[0];$('prev').hidden=true;imp=null;if(!file)return;
 try{await xl();const x=readBook(XLSX.read(await file.arrayBuffer()));const cs=CL.filter(c=>x.lists[c.id]);
  $('prev').hidden=false;$('pyes').hidden=!cs.length;
  if(!cs.length){$('ptxt').textContent='Bu dosyada 9, 10 veya 11-Fen A öğrenci listesi bulunamadı.';return}
  imp=x;$('ptxt').textContent='Şu sınıfların listesi dosyadakiyle değiştirilecek: '+cs.map(c=>c.n+' ('+x.lists[c.id].size+' öğrenci)').join(', ')+'.'+(x.marks.length?'\n'+x.marks.length+' not da yüklenecek; aynı kutudaki notların yerine geçer.':'\nGirilmiş notlar silinmez.')+(x.skip?'\n'+x.skip+' satır veya değer okunamadı, atlanacak.':'');
 }catch{$('prev').hidden=false;$('pyes').hidden=true;$('ptxt').textContent='Dosya okunamadı. Excel (.xlsx) dosyası olduğundan emin ol.'}};
const closeImp=()=>{imp=null;$('prev').hidden=true;$('file').value=''};
$('pno').onclick=closeImp;
$('pyes').onclick=async()=>{const x=imp;if(!x)return;$('pyes').disabled=true;let ok=true;
 for(const c of CL)if(ok&&x.lists[c.id])ok=await saveRoster([...x.lists[c.id]].map(([no,name])=>({no,name})).sort((a,b)=>a.no-b.no),c.n+' yüklendi.',c);
 $('pyes').disabled=false;if(!ok)return;
 for(const[no,c,k,v]of x.marks)if(val(no,c,k)!==v)put(no,c,k,v);
 closeImp();paint();if(x.marks.length)status()};

addEventListener('online',status);addEventListener('offline',status);
addEventListener('beforeunload',e=>{if(Object.keys(pend).length)e.preventDefault()});

function open(store){
 db=store;$('gate').hidden=true;$('app').hidden=false;$('xls').hidden=false;table();
 const slow=setTimeout(()=>{if(!roster||!gReady)$('msg').textContent='Kayıtlara henüz ulaşılamadı. Bağlantını kontrol et, sayfa denemeyi sürdürüyor.'},10000);
 const err=e=>{clearTimeout(slow);dead=true;$('wrap').hidden=true;$('msg').hidden=false;$('msg').textContent=e.code==='permission-denied'?'Firestore bu hesaba izin vermedi. firestore.rules dosyasındaki kuralların yayımlandığını kontrol et.':'Kayıt bağlantısı kesildi. Sayfayı yenile.'};
 db.listen('classes',s=>{if(s.metadata.fromCache&&s.empty)return;fresh=!s.metadata.fromCache;
  const n={};s.docs.forEach(d=>n[d.id]=d.data().students||[]);
  if(JSON.stringify(n)!==JSON.stringify(roster)){roster=n;table()}if(gReady)clearTimeout(slow)},err);
 db.listen('grades',s=>{if(s.metadata.fromCache&&s.empty)return;
  const n={};s.docs.forEach(d=>n[d.id]=d.data());G=n;
  if(!gReady){gReady=true;table()}else paint();if(roster)clearTimeout(slow)},err);
}
$('login').onsubmit=async e=>{e.preventDefault();$('enter').disabled=true;const m=await signIn($('user').value,$('pass').value);$('pass').value='';if(m){$('gmsg').textContent=m;$('pass').focus()}$('enter').disabled=false};
$('logout').onclick=async()=>{if(Object.keys(pend).length){bad='Kaydedilmeyi bekleyen not var, birazdan yeniden dene.';status();return}await signOutNow();location.reload()};
connect({
 noConfig(){$('gmsg').textContent='Firebase ayarı eksik. firebase-config.js dosyasına kendi projenin bilgilerini yapıştır; adımlar README dosyasında.'},
 out(){$('gmsg').textContent='Notlarını görmek için giriş yap.';$('login').hidden=false},
 in(user,store){$('mail').textContent=userName(user);open(store)}
});
