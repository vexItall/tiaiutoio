let S;
try{S=JSON.parse(localStorage.getItem('sod')||'null')}catch(e){S=null}
S=Object.assign({},FRESH,S||{});
S.favorites=Array.isArray(S.favorites)?S.favorites:[];
S.selectedGroup=S.groups.some(g=>g.n===S.selectedGroup)?S.selectedGroup:S.groups[0]?.n;
function save(){try{localStorage.setItem('sod',JSON.stringify(S))}catch(e){}}
const $=id=>document.getElementById(id);
const labName=id=>(LABS.find(l=>l.id===id)||{}).n||'';
let rating=0;
let labQuery='';
let labFilter='all';

function renderLabCards(){
 const q=labQuery.trim().toLocaleLowerCase('it');
 const visible=LABS.filter(l=>{
  const matchesText=!q||`${l.n} ${l.d}`.toLocaleLowerCase('it').includes(q);
  const matchesFilter=labFilter==='all'||(labFilter==='free'&&!S.busy[l.id])||(labFilter==='favorites'&&S.favorites.includes(l.id));
  return matchesText&&matchesFilter;
 });
 $('lab-results').innerHTML=visible.length?visible.map(l=>`<article class="card lab-card"><div class="row"><strong>${l.n}</strong><div class="lab-actions"><span class="pill lab-status ${S.busy[l.id]?'is-busy':'is-free'}">${S.busy[l.id]?'Occupato':'Libero'}</span><button class="favorite ${S.favorites.includes(l.id)?'is-favorite':''}" data-favorite="${l.id}" aria-label="${S.favorites.includes(l.id)?'Rimuovi dai':'Aggiungi ai'} preferiti" aria-pressed="${S.favorites.includes(l.id)}">${S.favorites.includes(l.id)?'★':'☆'}</button></div></div><p class="mute lab-description">${l.d}</p></article>`).join(''):'<div class="card empty-state">Nessun laboratorio corrisponde alla ricerca.</div>';
}

function home(){
 const total=S.visitors;
 const group=S.groups.find(g=>g.n===S.selectedGroup)||S.groups[0];
 $('v-home').innerHTML=`
 <h1>Smart Open Day</h1>
 <p class="mute intro">Un unico portale per visitatori, studenti e organizzatori.</p>
 <div class="card home-checkin">
  <div class="row"><div><div class="big">${total}</div><p class="mute">visitatori presenti oggi</p></div>
  <button class="primary" id="ci" ${S.pass?'disabled':''}>${S.pass?'Check-in fatto':'Fai il check-in'}</button></div>
 </div>
 <h2>Il tuo gruppo</h2>
 <label class="field-label" for="group-select">Seleziona un gruppo dimostrativo</label>
 <select id="group-select">${S.groups.map(g=>`<option value="${g.n}" ${g.n===group.n?'selected':''}>Gruppo ${g.n}</option>`).join('')}</select>
 <div class="card group-card"><div class="row"><div><strong>Gruppo ${group.n}</strong><p class="mute lab-description">Accompagnatore: ${group.guide}</p></div><span class="pill s-${group.s}">${STATI[group.s]}</span></div><p class="group-location">Tappa dimostrativa: ${group.lab?labName(group.lab):'da definire'}</p><p class="mute demo-caption">Esempio: orari e percorso saranno inseriti quando disponibili.</p></div>
 <h2>Esplora i laboratori</h2>
 <label class="sr-only" for="lab-search">Cerca un laboratorio</label><input id="lab-search" class="lab-search" type="search" placeholder="Cerca per nome o attività">
 <div class="filter-list" role="group" aria-label="Filtra i laboratori"><button class="filter-button ${labFilter==='all'?'is-active':''}" data-filter="all" aria-pressed="${labFilter==='all'}">Tutti</button><button class="filter-button ${labFilter==='free'?'is-active':''}" data-filter="free" aria-pressed="${labFilter==='free'}">Disponibili</button><button class="filter-button ${labFilter==='favorites'?'is-active':''}" data-filter="favorites" aria-pressed="${labFilter==='favorites'}">Preferiti (${S.favorites.length})</button></div>
 <div id="lab-results" aria-live="polite"></div>
 <h2>Informazioni utili</h2>
 <div class="card practical-info"><p><strong>Prima di arrivare</strong><br>Consulta il programma ufficiale e gli eventuali avvisi della scuola.</p><p><strong>Punto di ritrovo</strong><br>Da definire con gli organizzatori.</p><p><strong>Serve aiuto?</strong><br>Rivolgiti allo staff presente all’ingresso.</p><p class="mute demo-caption">Queste indicazioni sono generiche e andranno adattate all’evento.</p></div>
 <h2>Com’è andata la visita?</h2>
 <div class="card">
  <div class="stars" id="stars" role="group" aria-label="Voto da 1 a 5">${[1,2,3,4,5].map(i=>`<button data-r="${i}" class="${i<=rating?'on':''}" aria-label="${i} stelle">★</button>`).join('')}</div>
  <textarea id="fbt" class="feedback-text" rows="3" placeholder="Scrivi un commento (facoltativo)"></textarea>
  <button class="primary" id="fbs">Invia feedback</button>
 </div>`;
 renderLabCards();
 $('lab-search').value=labQuery;
 $('group-select').onchange=e=>{S.selectedGroup=Number(e.target.value);save();home()};
 $('lab-search').oninput=e=>{labQuery=e.target.value;renderLabCards()};
 $('v-home').onclick=e=>{
  const filter=e.target.dataset.filter;
  const favorite=e.target.dataset.favorite;
  if(filter){labFilter=filter;home();return}
  if(favorite){S.favorites=S.favorites.includes(favorite)?S.favorites.filter(id=>id!==favorite):[...S.favorites,favorite];save();home()}
 };
 $('ci').onclick=()=>{S.visitors++;S.pass=true;save();home();toast('Check-in registrato. Benvenuto!')};
 $('stars').onclick=e=>{const r=e.target.dataset.r;if(r){rating=+r;[...$('stars').children].forEach((b,i)=>b.classList.toggle('on',i<rating))}};
 $('fbs').onclick=()=>{if(!rating){toast('Scegli un voto da 1 a 5.');return}S.feedback.push({r:rating,t:$('fbt').value.trim()});rating=0;save();home();toast('Grazie per il tuo feedback!')};
}

function map(){
 const rooms=LABS.map(l=>`<g><rect class="room ${S.busy[l.id]?'occ':'free'}" x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" rx="8" data-l="${l.id}" tabindex="0" role="button" aria-label="${l.n}: ${S.busy[l.id]?'occupato':'libero'}"/><text x="${l.x+l.w/2}" y="${l.y+l.h/2}" text-anchor="middle">${l.n}</text></g>`).join('');
 $('v-map').innerHTML=`<h1>Mappa</h1><p class="mute map-intro">Tocca un ambiente per i dettagli. Verde: libero. Rosso: occupato.</p>
 <svg class="map" viewBox="0 0 450 270" role="img" aria-label="Pianta della scuola"><rect class="hall" x="10" y="108" width="430" height="54" rx="6"/><text class="map-hall-label" x="225" y="139" text-anchor="middle">Corridoio principale</text>${rooms}</svg>
 <div id="info" class="card map-info"><p class="mute">Nessun ambiente selezionato.</p></div>`;
 const show=id=>{const l=LABS.find(x=>x.id===id);$('info').innerHTML=`<div class="row"><strong>${l.n}</strong><span class="pill lab-status ${S.busy[id]?'is-busy':'is-free'}">${S.busy[id]?'Occupato':'Libero'}</span></div><p class="detail-description">${l.d}</p>`};
 const svg=$('v-map').querySelector('svg');
 svg.onclick=e=>{if(e.target.dataset.l)show(e.target.dataset.l)};
 svg.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.l){e.preventDefault();show(e.target.dataset.l)}};
}

function sfida(){
 const n=S.visited.length,N=LABS.length,done=n>=4;
 $('v-sfida').innerHTML=`<h1>Open Day Challenge</h1><p class="mute challenge-intro">Visita almeno 4 laboratori e scansiona il QR di ognuno per ottenere l’attestato.</p>
 <div class="card"><div class="row"><strong>${n} di ${N} laboratori</strong><span class="mute">${n*10} punti</span></div><div class="bar progress"><i class="progress-value" style="width:${n/N*100}%"></i></div></div>
 <button class="primary full-width scan-button" id="scan">Scansiona QR del laboratorio</button><div id="scanbox" class="hide card"><button class="primary full-width" id="allow">Consenti la fotocamera</button><video id="vid" class="hide scan-video" playsinline muted></video><p class="mute scan-message" id="scanmsg">Tocca il pulsante e accetta la richiesta del browser.</p><label class="mute scanner-label">Oppure scatta una foto al QR<input type="file" accept="image/*" capture="environment" id="ph"></label><div class="grid2"><input id="man" placeholder="Oppure scrivi il codice" aria-label="Codice QR"><button id="mb">Conferma codice</button></div><button class="scanner-close" id="sc">Chiudi fotocamera</button></div>${LABS.map(l=>{const v=S.visited.includes(l.id);return `<div class="card row"><strong>${l.n}</strong>${v?'<span class="pill s-visita">Visitato</span>':'<span class="mute">Da visitare</span>'}</div>`}).join('')}
 ${done?`<div class="card certificate"><strong>Attestato digitale</strong><p class="certificate-copy">Hai completato la sfida con ${n*10} punti. Grazie per aver esplorato la nostra scuola!</p></div>`:''}
 ${n?'<button class="challenge-reset" id="rs">Azzera la sfida</button>':''}
 <p class="mute challenge-note">I QR da stampare e affiggere in ogni laboratorio sono nell’area Staff.</p>`;
 $('v-sfida').onchange=async e=>{if(e.target.id!=='ph'||!e.target.files[0])return;const msg=$('scanmsg');let txt=null;try{const bm=await createImageBitmap(e.target.files[0]);const cv=document.createElement('canvas');cv.width=bm.width;cv.height=bm.height;const cx=cv.getContext('2d');cx.drawImage(bm,0,0);if('BarcodeDetector' in window){const r=await new BarcodeDetector({formats:['qr_code']}).detect(cv);if(r[0])txt=r[0].rawValue}if(!txt&&window.jsQR){const d=cx.getImageData(0,0,cv.width,cv.height);const q=jsQR(d.data,d.width,d.height);if(q)txt=q.data}}catch(err){}if(!txt||!handleCode(txt))msg.textContent='Nessun QR valido nella foto. Riprova da più vicino.'};
$('v-sfida').onclick=e=>{const id=e.target.id;if(id==='scan')$('scanbox').classList.remove('hide');if(id==='allow')startScan();if(id==='sc')stopScan();if(id==='mb'&&!handleCode($('man').value))toast('Codice non valido.');if(id==='rs'){stopScan();S.visited=[];save();sfida()}};
}

let stream=null,raf=0;
function stopScan(){cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}const b=$('scanbox');if(b)b.classList.add('hide');const a=$('allow');if(a)a.classList.remove('hide');const vd=$('vid');if(vd)vd.classList.add('hide')}
function handleCode(txt){const m=/^SOD:(\w+)$/i.exec((txt||'').trim());const l=m&&LABS.find(x=>x.id===m[1].toLowerCase());if(!l)return false;stopScan();if(S.visited.includes(l.id)){toast('Hai già visitato '+l.n+'.');return true}S.visited.push(l.id);save();sfida();toast('+10 punti: '+l.n);return true}
async function startScan(){
 $('scanbox').classList.remove('hide');const msg=$('scanmsg'),vid=$('vid');
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){msg.textContent=e.name==='NotAllowedError'?'Accesso negato. Consenti la fotocamera nelle impostazioni del browser, oppure scatta una foto al QR qui sotto.':'Fotocamera non disponibile. Scatta una foto al QR qui sotto oppure scrivi il codice.';return}
 vid.srcObject=stream;vid.classList.remove('hide');$('allow').classList.add('hide');msg.textContent='Inquadra il QR affisso nel laboratorio.';await vid.play();
 const det='BarcodeDetector' in window?new BarcodeDetector({formats:['qr_code']}):null;
 const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 const tick=async()=>{if(!stream)return;if(vid.readyState>=2){let txt=null;try{if(det){const r=await det.detect(vid);if(r[0])txt=r[0].rawValue}else if(window.jsQR){cv.width=vid.videoWidth;cv.height=vid.videoHeight;cx.drawImage(vid,0,0);const d=cx.getImageData(0,0,cv.width,cv.height);const q=jsQR(d.data,d.width,d.height);if(q)txt=q.data}}catch(e){}
  if(txt){if(handleCode(txt))return;msg.textContent='QR non riconosciuto. Inquadra un QR di Smart Open Day.'}}
  raf=requestAnimationFrame(tick)};
 tick();
}
let auth=false;
function staff(){
 if(!auth){
  $('v-staff').innerHTML=`<h1>Area organizzatori</h1><p class="mute staff-intro">Inserisci il PIN per gestire gruppi e laboratori. PIN demo: 2026.</p><input id="pin" type="password" inputmode="numeric" placeholder="PIN" aria-label="PIN"><button class="primary staff-entry" id="go">Entra</button>`;
  $('go').onclick=()=>{if($('pin').value==='2026'){auth=true;staff()}else toast('PIN non corretto. Riprova.')};return;
 }
 const avg=S.feedback.length?(S.feedback.reduce((a,f)=>a+f.r,0)/S.feedback.length).toFixed(1):'–';
 $('v-staff').innerHTML=`<h1>Dashboard</h1>
 <div class="grid2 staff-stats"><div class="card"><div class="big">${S.visitors}</div><p class="mute">visitatori</p></div><div class="card"><div class="big">${avg}</div><p class="mute">voto medio (${S.feedback.length})</p></div></div>
 <h2>Gruppi</h2>
 ${S.groups.map((g,i)=>`<div class="card"><div class="row"><strong>Gruppo ${g.n}</strong><span class="mute">${g.guide}</span></div>
  <div class="grid2 staff-controls"><select data-gs="${i}" aria-label="Stato gruppo ${g.n}">${Object.keys(STATI).map(k=>`<option value="${k}" ${g.s===k?'selected':''}>${STATI[k]}</option>`).join('')}</select>
  <select data-gl="${i}" aria-label="Luogo gruppo ${g.n}"><option value="">Nessun luogo</option>${LABS.map(l=>`<option value="${l.id}" ${g.lab===l.id?'selected':''}>${l.n}</option>`).join('')}</select></div></div>`).join('')}
 <h2>Occupazione laboratori</h2>
 <div class="card">${LABS.map(l=>`<label class="row occupancy-label"><span>${l.n}</span><input type="checkbox" data-b="${l.id}" ${S.busy[l.id]?'checked':''} aria-label="${l.n} occupato"></label>`).join('')}</div>
 <h2>Avviso ai visitatori</h2>
 <div class="card"><input id="nt" value="${S.notice.replace(/"/g,'&quot;')}" placeholder="Es. Il Gruppo 2 parte alle 10:30"><div class="grid2 staff-controls"><button class="primary" id="np">Pubblica avviso</button><button id="nc">Rimuovi avviso</button></div></div>
 <h2>Contatore</h2><div class="card row"><span>Visitatori registrati</span><span><button id="vm" aria-label="Meno uno">−</button> <button id="vp" aria-label="Più uno">+</button></span></div>
 <h2>QR dei laboratori</h2><p class="mute qr-instruction">Stampa e affiggi un QR in ogni aula.</p>
 <div class="grid2">${LABS.map(l=>{let h='';try{const q=qrcode(0,'M');q.addData('SOD:'+l.id);q.make();h=q.createSvgTag({scalable:true,margin:2})}catch(e){h='<p>QR non disponibile</p>'}return `<div class="card qr-card"><div class="qr-code">${h}</div><strong>${l.n}</strong></div>`}).join('')}</div>
 <button class="staff-logout" id="lo">Esci</button>`;
 const v=$('v-staff');
 v.onchange=e=>{const t=e.target.dataset;if(t.gs!==undefined)S.groups[t.gs].s=e.target.value;if(t.gl!==undefined)S.groups[t.gl].lab=e.target.value;if(t.b)S.busy[t.b]=e.target.checked;save();paint()};
 v.onclick=e=>{const id=e.target.id;
  if(id==='np'){S.notice=$('nt').value.trim();save();paint();toast('Avviso pubblicato.')}
  if(id==='nc'){S.notice='';save();staff();paint()}
  if(id==='vp'){S.visitors++;save();staff()}
  if(id==='vm'){S.visitors=Math.max(0,S.visitors-1);save();staff()}
  if(id==='lo'){auth=false;staff()}};
}

function banner(){const b=$('banner');b.textContent=S.notice;b.classList.toggle('on',!!S.notice)}
let tt;function toast(m){const b=$('banner');b.textContent=m;b.classList.add('on');clearTimeout(tt);tt=setTimeout(banner,2500)}
function paint(){banner();home();map();sfida()}
paint();staff();

document.querySelector('nav').onclick=e=>{const v=e.target.dataset.v;if(!v)return;
 ['home','map','sfida','staff'].forEach(k=>$('v-'+k).classList.toggle('hide',k!==v));
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));scrollTo(0,0);if(v!=='sfida')stopScan()};
