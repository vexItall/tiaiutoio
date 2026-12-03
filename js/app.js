const STORAGE_KEY='smart-open-day-v3';
let S;
try{S=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')}catch(e){S=null}
S=Object.assign({},FRESH,S||{});
S.favorites=Array.isArray(S.favorites)?S.favorites:[];
S.itinerary=Array.isArray(S.itinerary)?S.itinerary.filter(id=>LABS.some(lab=>lab.id===id)):[];
S.completedStops=Array.isArray(S.completedStops)?S.completedStops.filter(id=>LABS.some(lab=>lab.id===id)):[];
S.gpsCalibration=S.gpsCalibration&&typeof S.gpsCalibration==='object'?S.gpsCalibration:{};
S.selectedGroup=S.groups.some(g=>g.n===S.selectedGroup)?S.selectedGroup:S.groups[0]?.n;
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(S))}catch(e){}}
const $=id=>document.getElementById(id);
const labName=id=>(LABS.find(l=>l.id===id)||{}).n||'';
let rating=0;
let labQuery='';
let labFilter='all';
const requestedLabId=new URL(window.location.href).searchParams.get('lab');
const requestedFloorId=new URL(window.location.href).searchParams.get('floor');
const initialLab=LABS.find(lab=>lab.id===requestedLabId);
let selectedFloorId=FLOORS.some(floor=>floor.id===initialLab?.floorId)
 ?initialLab.floorId
 :FLOORS.some(floor=>floor.id===requestedFloorId)?requestedFloorId:FLOORS[0].id;
let mapMarker=null;
let locationNotice={kind:'info',text:'Seleziona il piano manualmente, poi chiedi al GPS di stimare il lato del corridoio.'};
let activeLabId=initialLab?requestedLabId:null;

function labDetailUrl(lab){
 const url=new URL(window.location.href);
 url.search='';
 url.hash='';
 url.searchParams.set('lab',lab.id);
 return url.href;
}

function floorMapUrl(floor){
 const url=new URL(window.location.href);
 url.search='';
 url.hash='';
 url.searchParams.set('floor',floor.id);
 return url.href;
}

function labDetailCard(lab){
 const floor=FLOORS.find(item=>item.id===lab.floorId);
 const hours=lab.openFrom&&lab.openTo?`${lab.openFrom}–${lab.openTo}`:'Da definire';
 const teachers=lab.teachers?.length?lab.teachers.join(', '):'Da definire';
 return `<section class="card lab-detail" aria-labelledby="lab-detail-title"><div class="row"><div><p class="eyebrow">Scheda laboratorio</p><h2 id="lab-detail-title">${lab.n}</h2></div><button id="close-lab-detail" aria-label="Chiudi scheda laboratorio">Chiudi</button></div><p>${lab.d}</p><dl class="lab-facts"><div><dt>Piano</dt><dd>${floor?.name||'Da definire'}</dd></div><div><dt>Orario</dt><dd>${hours}</dd></div><div><dt>Docenti presenti</dt><dd>${teachers}</dd></div></dl><p class="mute demo-caption">Orari, docenti e descrizione sono informazioni da confermare con la scuola.</p><button class="route-add" data-plan-lab="${lab.id}" ${S.itinerary.includes(lab.id)?'disabled':''}>${S.itinerary.includes(lab.id)?'Già nel mio percorso':'Aggiungi al mio percorso'}</button></section>`;
}

function renderLabCards(){
 const q=labQuery.trim().toLocaleLowerCase('it');
 const visible=LABS.filter(l=>{
  const matchesText=!q||`${l.n} ${l.d}`.toLocaleLowerCase('it').includes(q);
  const matchesFilter=labFilter==='all'||(labFilter==='free'&&!S.busy[l.id])||(labFilter==='favorites'&&S.favorites.includes(l.id));
  return matchesText&&matchesFilter;
 });
 $('lab-results').innerHTML=visible.length?visible.map(l=>`<article class="card lab-card"><div class="row"><strong>${l.n}</strong><div class="lab-actions"><span class="pill lab-status ${S.busy[l.id]?'is-busy':'is-free'}">${S.busy[l.id]?'Occupato':'Libero'}</span><button class="favorite ${S.favorites.includes(l.id)?'is-favorite':''}" data-favorite="${l.id}" aria-label="${S.favorites.includes(l.id)?'Rimuovi dai':'Aggiungi ai'} preferiti" aria-pressed="${S.favorites.includes(l.id)}">${S.favorites.includes(l.id)?'★':'☆'}</button></div></div><p class="mute lab-description">${l.d}</p><button class="route-add" data-plan-lab="${l.id}" ${S.itinerary.includes(l.id)?'disabled':''}>${S.itinerary.includes(l.id)?'Già nel mio percorso':'Aggiungi al mio percorso'}</button></article>`).join(''):'<div class="card empty-state">Nessun laboratorio corrisponde alla ricerca.</div>';
}

function addToItinerary(id){
 if(!LABS.some(lab=>lab.id===id)||S.itinerary.includes(id))return;
 S.itinerary.push(id);
 save();
 home();
 route();
 toast('Tappa aggiunta al tuo percorso.');
}

function route(){
 const stops=S.itinerary.map(id=>LABS.find(lab=>lab.id===id)).filter(Boolean);
 const doneCount=stops.filter(lab=>S.completedStops.includes(lab.id)||S.visited.includes(lab.id)).length;
 $('v-percorso').innerHTML=`<h1>Il mio percorso</h1><p class="mute route-intro">Scegli i laboratori che vuoi visitare, mettili nell’ordine che preferisci e spunta le tappe completate. Il percorso resta salvato su questo dispositivo.</p>
 ${stops.length?`<div class="card route-progress"><div class="row"><strong>${doneCount} di ${stops.length} tappe completate</strong><span class="mute">${stops.length} selezionate</span></div><div class="bar progress"><i style="width:${doneCount/stops.length*100}%"></i></div></div><ol class="route-list">${stops.map((lab,index)=>{const floor=FLOORS.find(item=>item.id===lab.floorId);const completed=S.completedStops.includes(lab.id)||S.visited.includes(lab.id);const scanned=S.visited.includes(lab.id);return `<li class="card route-stop ${completed?'is-complete':''}"><div class="route-stop-main"><span class="route-number">${index+1}</span><div class="route-stop-copy"><button class="route-title" data-open-lab="${lab.id}">${lab.n}</button><p class="mute">${floor?.name||'Piano da definire'}</p><span class="route-status">${completed?(scanned?'Visitata con QR':'Completata'):'Da visitare'}</span></div></div><div class="route-actions"><button data-move="up" data-id="${lab.id}" aria-label="Sposta ${lab.n} in alto" ${index===0?'disabled':''}>↑</button><button data-move="down" data-id="${lab.id}" aria-label="Sposta ${lab.n} in basso" ${index===stops.length-1?'disabled':''}>↓</button><button data-complete="${lab.id}" ${scanned?'disabled':''}>${S.completedStops.includes(lab.id)?'Annulla':'Segna visitato'}</button><button data-remove="${lab.id}" aria-label="Rimuovi ${lab.n} dal percorso">Rimuovi</button></div></li>`}).join('')}</ol><button id="clear-route" class="route-clear">Svuota percorso</button>`:`<div class="card empty-state"><strong>Il percorso è vuoto.</strong><p class="route-empty-copy">Aggiungi i laboratori che vuoi vedere dalla sezione Esplora.</p><button class="primary" id="browse-labs">Esplora i laboratori</button></div>`}
 <p class="mute route-note">Gli orari reali e i tempi di spostamento non sono ancora disponibili; per ora puoi organizzare le tappe manualmente.</p>`;
 $('v-percorso').onclick=e=>{
  const {move,id,complete,remove}=e.target.dataset;
  if(move&&id){const index=S.itinerary.indexOf(id),next=index+(move==='up'?-1:1);if(index>=0&&next>=0&&next<S.itinerary.length){[S.itinerary[index],S.itinerary[next]]=[S.itinerary[next],S.itinerary[index]];save();route()}return}
  if(complete){if(S.completedStops.includes(complete))S.completedStops=S.completedStops.filter(item=>item!==complete);else S.completedStops.push(complete);save();route();return}
  if(remove){S.itinerary=S.itinerary.filter(item=>item!==remove);S.completedStops=S.completedStops.filter(item=>item!==remove);save();route();return}
  if(e.target.id==='clear-route'){S.itinerary=[];S.completedStops=[];save();route();return}
  if(e.target.id==='browse-labs')openHomeLabs();
  if(e.target.dataset.openLab)openLabInfo(e.target.dataset.openLab);
 };
}

function openHomeLabs(){
 ['home','map','percorso','sfida','staff'].forEach(key=>$('v-'+key).classList.toggle('hide',key!=='home'));
 document.querySelectorAll('nav button').forEach(button=>button.setAttribute('aria-current',button.dataset.v==='home'));
 home();
 scrollTo(0,0);
}

function home(){
 const total=S.visitors;
 const group=S.groups.find(g=>g.n===S.selectedGroup)||S.groups[0];
 $('v-home').innerHTML=`
 <h1>Smart Open Day</h1>
 <p class="mute intro">Un unico portale per visitatori, studenti e organizzatori.</p>
 ${activeLabId?labDetailCard(LABS.find(lab=>lab.id===activeLabId)):''}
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
  if(e.target.id==='close-lab-detail'){
   activeLabId=null;
   const url=new URL(window.location.href);url.searchParams.delete('lab');history.replaceState(null,'',url);
   home();return;
  }
  const filter=e.target.dataset.filter;
  const favorite=e.target.dataset.favorite;
  const planLab=e.target.dataset.planLab;
  if(filter){labFilter=filter;home();return}
  if(planLab){addToItinerary(planLab);return}
  if(favorite){S.favorites=S.favorites.includes(favorite)?S.favorites.filter(id=>id!==favorite):[...S.favorites,favorite];save();home()}
 };
 $('ci').onclick=()=>{S.visitors++;S.pass=true;save();home();toast('Check-in registrato. Benvenuto!')};
 $('stars').onclick=e=>{const r=e.target.dataset.r;if(r){rating=+r;[...$('stars').children].forEach((b,i)=>b.classList.toggle('on',i<rating))}};
 $('fbs').onclick=()=>{if(!rating){toast('Scegli un voto da 1 a 5.');return}S.feedback.push({r:rating,t:$('fbt').value.trim()});rating=0;save();home();toast('Grazie per il tuo feedback!')};
}

function renderFloorDiagram(floor,marker=null){
 const sideRooms= floor.layout==='sides-only'?3:5;
 const yPositions=Array.from({length:sideRooms},(_,i)=>floor.layout==='sides-only'?235+i*70:90+i*72);
 const marks=[];
 let number=1;
 const addMark=(x1,y1,x2,y2,labelX,labelY,anchor)=>{
  marks.push(`<g class="classroom-mark"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><text x="${labelX}" y="${labelY}" text-anchor="${anchor}">${String(number++).padStart(2,'0')}</text></g>`);
 };
 if(floor.layout==='sides-only'){
  yPositions.forEach(y=>addMark(76,y,120,y,68,y+4,'end'));
  yPositions.forEach(y=>addMark(640,y,684,y,692,y+4,'start'));
 }else{
  yPositions.forEach(y=>addMark(76,y,120,y,68,y+4,'end'));
  yPositions.forEach(y=>addMark(120,y,164,y,172,y+4,'start'));
  yPositions.forEach(y=>addMark(596,y,640,y,588,y+4,'end'));
  yPositions.forEach(y=>addMark(640,y,684,y,692,y+4,'start'));
  const bottomCount=Math.max(0,floor.classrooms-number+1);
  const perSide=bottomCount/2;
  const bottomPositions=Array.from({length:perSide},(_,i)=>220+i*(320/Math.max(1,perSide-1)));
  bottomPositions.forEach(x=>addMark(x,476,x,520,x,466,'middle'));
  bottomPositions.forEach(x=>addMark(x,520,x,564,x,580,'middle'));
 }
 const rooms=marks.join('');
 const markerMarkup=marker?`<circle class="device-marker-halo" cx="${marker.x}" cy="${marker.y}" r="16"/><circle class="device-marker" cx="${marker.x}" cy="${marker.y}" r="7"/>`:'';
 const classroomDescription=floor.classrooms?`${floor.classrooms} aule di esempio`:'aule da definire';
 return `<svg class="floor-map" viewBox="0 0 760 610" role="img" aria-label="Schema indicativo orientato a nord del ${floor.name}, ${classroomDescription}"><path class="corridor" d="M120 60 V500 Q120 520 140 520 H620 Q640 520 640 500 V60"/><text class="corridor-label" x="380" y="600" text-anchor="middle">Corridoio · schema non in scala</text>${rooms}${markerMarkup}</svg>`;
}

function projectPosition(position,calibration){
 const radius=6371000;
 const lat0=calibration.anchor.lat*Math.PI/180;
 const lat=position.coords.latitude*Math.PI/180;
 const dLat=lat-lat0;
 const dLon=(position.coords.longitude-calibration.anchor.lon)*Math.PI/180;
 const east=radius*dLon*Math.cos((lat+lat0)/2);
 const north=radius*dLat;
 const bearing=calibration.northBearingDeg*Math.PI/180;
 const scale=calibration.metersPerSvgUnit;
 return {
  x:calibration.anchorMap.x+(east*Math.cos(bearing)-north*Math.sin(bearing))/scale,
  y:calibration.anchorMap.y+(-east*Math.sin(bearing)-north*Math.cos(bearing))/scale
 };
}

function findNearestCorridor(point){
 const points=[{x:120,y:60},{x:120,y:500},{x:140,y:520},{x:620,y:520},{x:640,y:500},{x:640,y:60}];
 const segments=[];
 for(let index=0;index<points.length-1;index++){
  segments.push([points[index],points[index+1]]);
 }
 let best=null;
 for(const [a,b] of segments){
  const dx=b.x-a.x,dy=b.y-a.y;
  const lengthSquared=dx*dx+dy*dy;
  const ratio=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/lengthSquared));
  const nearest={x:a.x+ratio*dx,y:a.y+ratio*dy};
  const distance=Math.hypot(point.x-nearest.x,point.y-nearest.y);
  if(!best||distance<best.distance)best={nearest,distance,dx,dy};
 }
 return best;
}

function activeCalibration(floorId){
 const configured=FLOOR_CALIBRATION[floorId];
 const saved=S.gpsCalibration[floorId];
 return saved?.anchor&&saved?.anchorMap&&Number(saved.metersPerSvgUnit)>0
  ?saved:configured;
}

function renderLocationNotice(){
 const el=$('location-status');
 if(!el)return;
 el.className=`location-status ${locationNotice.kind}`;
 el.textContent=locationNotice.text;
}

function locateVisitor(){
 if(!navigator.geolocation){
  locationNotice={kind:'warning',text:'Questo browser non offre la geolocalizzazione.'};
  renderLocationNotice();
  return;
 }
 const button=$('locate');
 button.disabled=true;
 mapMarker=null;
 locationNotice={kind:'info',text:'Richiesta della posizione al dispositivo…'};
 renderLocationNotice();
 navigator.geolocation.getCurrentPosition(position=>{
  button.disabled=false;
  const accuracy=position.coords.accuracy;
  if(accuracy>POSITION_ACCURACY_LIMIT_METERS){
   locationNotice={kind:'warning',text:`Precisione GPS circa ${Math.round(accuracy)} m: è troppo bassa per distinguere in modo affidabile il lato del corridoio. Prova vicino a una finestra o usa la mappa manualmente.`};
   map();
   return;
  }
  const calibration=activeCalibration(selectedFloorId);
  if(!calibration||!calibration.anchor||!calibration.anchorMap||!calibration.metersPerSvgUnit||typeof calibration.northBearingDeg!=='number'){
  locationNotice={kind:'warning',text:`Piano selezionato manualmente. GPS acquisito con accuratezza di circa ${Math.round(accuracy)} m, ma per stimare il lato serve un riferimento GPS e la scala di questo piano.`};
   map();
   return;
  }
  const totalUncertainty=Math.hypot(accuracy,Number(calibration.accuracyMeters)||0);
  if(totalUncertainty>POSITION_ACCURACY_LIMIT_METERS){
   locationNotice={kind:'warning',text:`L’incertezza combinata della posizione e della calibrazione è circa ${Math.round(totalUncertainty)} m: supera la soglia utile per distinguere il lato del corridoio.`};
   map();
   return;
  }
  const projected=projectPosition(position,calibration);
  if(projected.x<20||projected.x>740||projected.y<20||projected.y>570){
   locationNotice={kind:'warning',text:`Accuratezza GPS circa ${Math.round(accuracy)} m, ma la posizione risulta fuori dallo schema del piano selezionato.`};
   map();
   return;
  }
  const nearest=findNearestCorridor(projected);
  const distanceMeters=nearest.distance*calibration.metersPerSvgUnit;
  if(distanceMeters<=totalUncertainty){
   locationNotice={kind:'warning',text:`Incertezza circa ${Math.round(totalUncertainty)} m: il margine d’errore attraversa il corridoio, quindi non è possibile stabilire da quale lato ti trovi.`};
   map();
   return;
  }
  const side=Math.abs(nearest.dx)>Math.abs(nearest.dy)
   ?(projected.y<nearest.nearest.y?'lato nord':'lato sud')
   :(projected.x<nearest.nearest.x?'lato ovest':'lato est');
  locationNotice={kind:'success',text:`Stima: ${side} del corridoio, a circa ${distanceMeters.toFixed(1)} m. Accuratezza GPS dichiarata: ${Math.round(accuracy)} m. Nord in alto; indicazione approssimativa.`};
  mapMarker=projected;
  map();
 },error=>{
  button.disabled=false;
  const message=error.code===1?'Permesso posizione negato.':error.code===2?'Posizione non disponibile.':'Richiesta posizione scaduta.';
  locationNotice={kind:'warning',text:`${message} Puoi comunque consultare la pianta scegliendo il piano.`};
  renderLocationNotice();
 },{enableHighAccuracy:true,maximumAge:0,timeout:12000});
}

function map(marker=null){
 if(marker===null)marker=mapMarker;
 const floor=FLOORS.find(item=>item.id===selectedFloorId)||FLOORS[0];
 $('v-map').innerHTML=`<h1>Mappa della scuola</h1><p class="mute map-intro">${floor.mapNote} Disegno indicativo, non in scala.</p>
 <label class="field-label" for="floor-select">Piano da visualizzare</label><select id="floor-select">${FLOORS.map(item=>`<option value="${item.id}" ${item.id===floor.id?'selected':''}>${item.name}</option>`).join('')}</select>
 <div class="card floor-summary"><div class="row"><strong>${floor.name}</strong><span class="pill floor-count">${floor.countLabel}</span></div>${floor.labs.length?`<div class="floor-labs"><strong>Laboratori</strong>${floor.labs.map(id=>{const lab=LABS.find(item=>item.id===id);return `<div class="floor-lab-link"><span>${lab.n}</span><button data-open-lab="${lab.id}">Apri scheda</button></div>`}).join('')}</div>`:'<p class="floor-lab">Nessun laboratorio assegnato a questo piano.</p>'}<p class="mute demo-caption">Le aule sono numerate per il prototipo; associazioni e quantità precise si aggiornano con la planimetria definitiva.</p></div>
 ${renderFloorDiagram(floor,marker)}
 <div class="map-legend"><span><i class="legend-corridor"></i>Corridoio</span><span><i class="legend-classroom"></i>Aula numerata come esempio</span></div>
 <div class="card positioning-card"><div class="row"><div><strong>Lato del corridoio</strong><p class="mute positioning-copy">Scegli il piano da questo menu. Il GPS stima solo il lato, non il piano. Nord in alto come nel disegno.</p></div><button class="primary locate-button" id="locate">Stima lato con GPS</button></div><div id="location-status" class="location-status" role="status" aria-live="polite"></div></div>
 <p class="mute map-footnote">Il telefono fornisce la posizione live tramite il servizio di localizzazione del browser (GPS/GNSS e, se disponibili, reti Wi-Fi o cellulari). Il piano si sceglie manualmente. La stima del lato funziona solo dopo la calibrazione sul posto e quando l’accuratezza è sufficiente; al chiuso il GPS può non distinguere i lati del corridoio.</p>`;
 renderLocationNotice();
 $('floor-select').onchange=e=>{
  selectedFloorId=e.target.value;
  mapMarker=null;
  locationNotice={kind:'info',text:'Piano cambiato. Seleziona “Stima lato con GPS” per una nuova stima.'};
  map();
 };
 $('v-map').onclick=e=>{const id=e.target.dataset.openLab;if(id)openLabInfo(id)};
 $('locate').onclick=locateVisitor;
}

function openLabInfo(id){
 const lab=LABS.find(item=>item.id===id);
 if(!lab)return;
 activeLabId=id;
 selectedFloorId=lab.floorId;
 const url=new URL(window.location.href);
 url.searchParams.set('lab',id);
 history.replaceState(null,'',url);
 ['home','map','percorso','sfida','staff'].forEach(key=>$('v-'+key).classList.toggle('hide',key!=='home'));
 document.querySelectorAll('nav button').forEach(button=>button.setAttribute('aria-current',button.dataset.v==='home'));
 home();
 scrollTo(0,0);
}

function openFloorMap(id){
 const floor=FLOORS.find(item=>item.id===id);
 if(!floor)return;
 selectedFloorId=id;
 activeLabId=null;
 mapMarker=null;
 locationNotice={kind:'info',text:`Sei sulla mappa del ${floor.name}. Il QR seleziona il piano, non calibra la posizione GPS.`};
 const url=new URL(window.location.href);
 url.search='';
 url.searchParams.set('floor',id);
 history.replaceState(null,'',url);
 ['home','map','percorso','sfida','staff'].forEach(key=>$('v-'+key).classList.toggle('hide',key!=='map'));
 document.querySelectorAll('nav button').forEach(button=>button.setAttribute('aria-current',button.dataset.v==='map'));
 map();
 scrollTo(0,0);
}

function sfida(){
 const n=S.visited.length,N=LABS.length,done=n>=4;
 $('v-sfida').innerHTML=`<h1>Open Day Challenge</h1><p class="mute challenge-intro">Visita almeno 4 laboratori e scansiona il QR di ognuno per ottenere l’attestato.</p>
 <div class="card"><div class="row"><strong>${n} di ${N} laboratori</strong><span class="mute">${n*10} punti</span></div><div class="bar progress"><i class="progress-value" style="width:${n/N*100}%"></i></div></div>
 <button class="primary full-width scan-button" id="scan">Scansiona QR del laboratorio</button><div id="scanbox" class="hide card"><button class="primary full-width" id="allow">Consenti la fotocamera</button><video id="vid" class="hide scan-video" playsinline muted></video><p class="mute scan-message" id="scanmsg">Tocca il pulsante e accetta la richiesta del browser.</p><label class="mute scanner-label">Oppure scatta una foto al QR<input type="file" accept="image/*" capture="environment" id="ph"></label><div class="grid2"><input id="man" placeholder="Oppure scrivi il codice" aria-label="Codice QR"><button id="mb">Conferma codice</button></div><button class="scanner-close" id="sc">Chiudi fotocamera</button></div>${LABS.map(l=>{const v=S.visited.includes(l.id);return `<div class="card row"><strong>${l.n}</strong>${v?'<span class="pill s-visita">Visitato</span>':'<span class="mute">Da visitare</span>'}</div>`}).join('')}
 ${done?`<div class="card certificate"><strong>Attestato digitale</strong><p class="certificate-copy">Hai completato la sfida con ${n*10} punti. Grazie per aver esplorato la nostra scuola!</p></div>`:''}
 ${n?'<button class="challenge-reset" id="rs">Azzera la sfida</button>':''}
 <p class="mute challenge-note">I QR da stampare e affiggere in ogni laboratorio sono nell’area Staff.</p>`;
 $('v-sfida').onchange=async e=>{
  if(e.target.id!=='ph'||!e.target.files[0])return;
  const msg=$('scanmsg');
  let bitmap=null,txt=null;
  try{bitmap=await createImageBitmap(e.target.files[0]);txt=await decodeQr(bitmap)}catch(error){}
  if(bitmap?.close)bitmap.close();
  if(!txt||!handleCode(txt))msg.textContent='Nessun QR Smart Open Day valido nella foto. Avvicina il codice e riprova.';
 };
$('v-sfida').onclick=e=>{const id=e.target.id;if(id==='scan')$('scanbox').classList.remove('hide');if(id==='allow')startScan();if(id==='sc')stopScan();if(id==='mb'&&!handleCode($('man').value))toast('Codice non valido.');if(id==='rs'){stopScan();S.visited=[];save();sfida()}};
}

let stream=null,raf=0;
let qrDetector=null,qrDetectorChecked=false;
function getQrDetector(){
 if(qrDetectorChecked)return qrDetector;
 qrDetectorChecked=true;
 if('BarcodeDetector' in window){try{qrDetector=new BarcodeDetector({formats:['qr_code']})}catch(error){qrDetector=null}}
 return qrDetector;
}
async function decodeQr(source){
 const detector=getQrDetector();
 if(detector){try{const found=await detector.detect(source);if(found[0]?.rawValue)return found[0].rawValue}catch(error){}}
 if(!window.jsQR)return null;
 const width=source.videoWidth||source.width,height=source.videoHeight||source.height;
 if(!width||!height)return null;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const context=canvas.getContext('2d',{willReadFrequently:true});
 if(!context)return null;
 try{
  context.drawImage(source,0,0,width,height);
  const pixels=context.getImageData(0,0,width,height);
  return jsQR(pixels.data,pixels.width,pixels.height)?.data||null;
 }catch(error){return null}
}
function stopScan(){cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}const b=$('scanbox');if(b)b.classList.add('hide');const a=$('allow');if(a)a.classList.remove('hide');const vd=$('vid');if(vd)vd.classList.add('hide')}
function handleCode(txt){
 const raw=(txt||'').trim();
 let labId=null,floorId=null,opensDetail=false;
 const challengeCode=/^SOD:([\w-]+)$/i.exec(raw);
 if(challengeCode)labId=challengeCode[1].toLowerCase();
 else{
  try{
   const url=new URL(raw,window.location.href);
   if(url.origin===window.location.origin&&url.pathname===window.location.pathname){
    labId=url.searchParams.get('lab');
    floorId=url.searchParams.get('floor');
    opensDetail=!!labId;
   }
  }catch(error){}
 }
 if(FLOORS.some(item=>item.id===floorId)){stopScan();openFloorMap(floorId);toast(`Piano selezionato: ${FLOORS.find(item=>item.id===floorId).name}`);return true}
 const lab=LABS.find(item=>item.id===labId);
 if(!lab)return false;
 stopScan();
 const alreadyVisited=S.visited.includes(lab.id);
 if(!alreadyVisited){S.visited.push(lab.id);save()}
 if(opensDetail){openLabInfo(lab.id);toast(alreadyVisited?'Scheda di '+lab.n:'Visita registrata: '+lab.n);return true}
 sfida();
 toast(alreadyVisited?`Hai già visitato ${lab.n}.`:`+10 punti: ${lab.n}`);
 return true;
}
async function startScan(){
 $('scanbox').classList.remove('hide');const msg=$('scanmsg'),vid=$('vid');
 if(!navigator.mediaDevices?.getUserMedia){msg.textContent='Fotocamera non disponibile in questo browser o contesto. Usa una foto o inserisci il codice manualmente.';return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}})}catch(e){msg.textContent=e.name==='NotAllowedError'?'Accesso negato. Consenti la fotocamera nelle impostazioni del browser, oppure scatta una foto al QR qui sotto.':'Fotocamera non disponibile. Scatta una foto al QR qui sotto oppure scrivi il codice.';return}
 vid.srcObject=stream;vid.classList.remove('hide');$('allow').classList.add('hide');msg.textContent='Inquadra il QR affisso nel laboratorio.';
 try{await vid.play()}catch(error){msg.textContent='Impossibile avviare l’anteprima. Usa una foto o inserisci il codice manualmente.';stopScan();return}
 let lastScanAt=0;
 const tick=async(now)=>{
  if(!stream)return;
  if(now-lastScanAt>=140&&vid.readyState>=2){
   lastScanAt=now;
   const txt=await decodeQr(vid);
   if(txt){if(handleCode(txt))return;msg.textContent='QR non riconosciuto. Inquadra un QR Smart Open Day.'}
  }
  if(stream)raf=requestAnimationFrame(tick);
 };
 raf=requestAnimationFrame(tick);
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
 <h2>QR dei laboratori</h2><p class="mute qr-instruction">Ogni codice apre la scheda del laboratorio. Generali dopo aver pubblicato la pagina sul web; poi stampa e affiggi il QR nella sede corretta.</p>
 <div class="grid2">${LABS.map(l=>{const floor=FLOORS.find(item=>item.id===l.floorId);let h='';try{const q=qrcode(0,'M');q.addData(labDetailUrl(l));q.make();h=q.createSvgTag({scalable:true,margin:2})}catch(e){h='<p>QR non disponibile</p>'}return `<div class="card qr-card"><div class="qr-code">${h}</div><strong>${l.n}</strong><p class="qr-floor">${floor?.name||'Piano da definire'}</p><p class="qr-meta">Orario e docenti: da definire</p></div>`}).join('')}</div>
 <h2>QR di accesso ai piani</h2><p class="mute qr-instruction">Da esporre vicino alle scale o all’ascensore: apre direttamente la mappa del piano. Identifica il livello, non la posizione precisa nel corridoio.</p>
 <div class="grid2">${FLOORS.map(floor=>{let h='';try{const q=qrcode(0,'M');q.addData(floorMapUrl(floor));q.make();h=q.createSvgTag({scalable:true,margin:2})}catch(e){h='<p>QR non disponibile</p>'}return `<div class="card qr-card"><div class="qr-code">${h}</div><strong>${floor.name}</strong><p class="qr-meta">Selezione piano</p></div>`}).join('')}</div>
 <h2>Calibrazione posizione GPS</h2>
 <div class="card gps-calibration"><p class="mute">Da fare sul posto, per ogni piano. Scegli un punto riconoscibile sulla planimetria, inserisci le sue coordinate nel disegno (viewBox 760 × 610) e la scala misurata in metri per unità SVG. Poi acquisisci la posizione del dispositivo mentre sei esattamente lì.</p>
 <label class="field-label" for="gps-floor">Piano da calibrare</label><select id="gps-floor">${FLOORS.map(floor=>`<option value="${floor.id}">${floor.name}</option>`).join('')}</select>
 <div class="grid2 gps-map-coordinates"><label>Coordinata X sulla pianta<input id="gps-map-x" type="number" min="0" max="760" step="0.1" value="380"></label><label>Coordinata Y sulla pianta<input id="gps-map-y" type="number" min="0" max="610" step="0.1" value="520"></label></div>
 <label class="field-label" for="gps-scale">Scala misurata (metri per unità della pianta)</label><input id="gps-scale" type="number" min="0.001" step="0.001" placeholder="es. 0,08">
 <button class="primary full-width" id="gps-anchor">Acquisisci il punto GPS qui</button><p class="mute gps-calibration-status" id="gps-calibration-status" role="status">${Object.keys(S.gpsCalibration).length?`Calibrazioni salvate su questo dispositivo: ${Object.keys(S.gpsCalibration).length}.`:'Nessuna calibrazione salvata.'}</p>
 <button id="gps-export">Mostra configurazione da pubblicare</button><textarea id="gps-export-output" class="gps-export-output hide" rows="12" readonly aria-label="Configurazione GPS da copiare nel progetto"></textarea>
 <p class="mute">Il salvataggio qui vale su questo dispositivo. Per distribuirlo ai visitatori, copia la configurazione generata in <code>js/data.js</code> e ripubblica il sito. Le coordinate precise dei visitatori non vengono salvate.</p></div>
 <button class="staff-logout" id="lo">Esci</button>`;
 const v=$('v-staff');
 v.onchange=e=>{const t=e.target.dataset;if(t.gs!==undefined)S.groups[t.gs].s=e.target.value;if(t.gl!==undefined)S.groups[t.gl].lab=e.target.value;if(t.b)S.busy[t.b]=e.target.checked;save();paint()};
 v.onclick=e=>{const id=e.target.id;
  if(id==='np'){S.notice=$('nt').value.trim();save();paint();toast('Avviso pubblicato.')}
  if(id==='nc'){S.notice='';save();staff();paint()}
  if(id==='vp'){S.visitors++;save();staff()}
  if(id==='vm'){S.visitors=Math.max(0,S.visitors-1);save();staff()}
  if(id==='gps-anchor'){
   const floorId=$('gps-floor').value,x=Number($('gps-map-x').value),y=Number($('gps-map-y').value),scale=Number($('gps-scale').value),status=$('gps-calibration-status');
   if(!Number.isFinite(x)||x<0||x>760||!Number.isFinite(y)||y<0||y>610||!Number.isFinite(scale)||scale<=0){status.textContent='Inserisci coordinate della pianta valide e una scala reale maggiore di zero.';return}
   if(!navigator.geolocation){status.textContent='Questo browser non offre la geolocalizzazione.';return}
   status.textContent='Acquisizione della posizione live… Tieni fermo il dispositivo nel punto segnato.';
   navigator.geolocation.getCurrentPosition(position=>{
    const accuracy=position.coords.accuracy;
    if(accuracy>POSITION_ACCURACY_LIMIT_METERS){status.textContent=`Posizione acquisita, ma l’accuratezza è circa ${Math.round(accuracy)} m: è troppo ampia per salvare un riferimento utile. Riprova in un punto con visuale più libera del cielo.`;return}
    S.gpsCalibration[floorId]={anchor:{lat:position.coords.latitude,lon:position.coords.longitude},anchorMap:{x,y},metersPerSvgUnit:scale,northBearingDeg:0,accuracyMeters:accuracy};save();
    status.textContent=`Riferimento salvato per ${FLOORS.find(f=>f.id===floorId)?.name}. Accuratezza dichiarata: circa ${Math.round(accuracy)} m.`;
   },error=>{status.textContent=error.code===1?'Permesso di posizione negato. Consenti la posizione nelle impostazioni del browser.':error.code===2?'Posizione non disponibile. Prova vicino a una finestra o all’esterno.':'Richiesta GPS scaduta: riprova.'},{enableHighAccuracy:true,maximumAge:0,timeout:20000});
  }
  if(id==='gps-export'){
   const config=Object.fromEntries(FLOORS.map(floor=>[floor.id,activeCalibration(floor.id)||{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0}]));
   const output=$('gps-export-output');output.value=`const FLOOR_CALIBRATION=${JSON.stringify(config,null,2)};`;output.classList.remove('hide');output.focus();output.select();
  }
  if(id==='lo'){auth=false;staff()}};
}

function banner(){const b=$('banner');b.textContent=S.notice;b.classList.toggle('on',!!S.notice)}
let tt;function toast(m){const b=$('banner');b.textContent=m;b.classList.add('on');clearTimeout(tt);tt=setTimeout(banner,2500)}
function paint(){banner();home();map();route();sfida()}
paint();staff();

document.querySelector('nav').onclick=e=>{const v=e.target.dataset.v;if(!v)return;
 ['home','map','percorso','sfida','staff'].forEach(k=>$('v-'+k).classList.toggle('hide',k!==v));
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));scrollTo(0,0);if(v!=='sfida')stopScan()};
if(!activeLabId&&FLOORS.some(floor=>floor.id===requestedFloorId))openFloorMap(requestedFloorId);
