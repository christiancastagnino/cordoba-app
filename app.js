const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const F={n:'Nombre',cat:'Categoría',disp:'Disponibilidad',prep:'Preparación',q:'Cantidad',who:'Responsable',pri:'Prioridad',est:'Estado',price:'Precio estimado',real:'Precio real (total)',date:'Fecha',store:'Comercio',amt:'Importe',cur:'Moneda',method:'Medio de pago',payer:'Pagó',split:'% a cargo de la persona 1',paid:'Situación',eco:'Económico (ARS)',com:'Cómodo (ARS)',lib:'Mayor libertad (ARS)',usd:'USD',from:'Ingreso',to:'Salida',sem:'Pareja/noche hábil',fin:'Pareja/noche finde o feriado',agua:'Agua caliente de mañana',luz:'Electricidad',rio:'Acceso al río',info:'Información',url:'Enlace',tel:'Teléfono',fav:'Favorito',km:'Km totales',tank:'Costo del tanque',aut:'Autonomía (km)',mar:'Margen %',start:'Inicio',end:'Regreso',esc:'Escenario',nota:'Notas'};
const who=['ambos','Persona 1','Persona 2'],yn=['pendiente de confirmar','sí','no','limitado'];
const T={eq:['n','cat',['disp','por revisar','disponible','falta comprar','comprar en destino','no necesario'],['prep','sin preparar','preparado','cargado'],'q',['who',...who],['pri','normal','alta','baja'],'nota'],
auto:['n',['est','pendiente','hecho'],'nota'],
shop:['n',['cat','antes de salir','en Córdoba','reponer'],['est','pendiente','comprado','disponible'],'q','price','real','date','store',['who',...who],'nota'],
meal:['n','date','nota'],
exp:['n','date',['cat','alojamiento','combustible','comidas y compras','actividades','equipamiento','imprevistos','otros'],'amt',['cur','ARS','USD'],'method',['payer','Persona 1','Persona 2'],'split',['paid','pagado','adeudado'],'nota'],
bud:['n','eco','com','lib','usd'],
stay:['n',['est','investigado','contactado','esperando respuesta','confirmado','reservado','ocupado','actual','descartado'],'from','to','sem','fin',['agua',...yn],['luz',...yn],['rio',...yn],'info','url','tel','nota'],
place:['n','cat',['est','pendiente','visitado','descartado'],['fav','no','sí'],'date','info','url','nota'],
day:['n','date','nota'],tel:['n','tel','info','url','nota'],
trip:['n','start','end',['esc','lib','com','eco'],'km','tank','aut','mar']};
let S={v:1,items:[]},tab='Inicio',sub={Preparar:'eq',Viaje:'day','Más':'tel'},q='',DB;
const all=t=>S.items.filter(x=>x.t===t&&!x.del),one=id=>S.items.find(x=>x.id===id),money=(n,c='ARS')=>c+' '+Number(n||0).toLocaleString('es-AR',{maximumFractionDigits:2});
const dmy=d=>d?d.split('-').reverse().join('/'):'';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}).format(new Date());
const save=()=>new Promise((ok,no)=>{const x=DB.transaction('kv','readwrite');x.objectStore('kv').put(S,'db');x.oncomplete=ok;x.onabort=()=>{alert('No se pudo guardar. Liberá espacio y exportá un respaldo.');no(x.error)}});
function put(o){o.u=Date.now();const i=S.items.findIndex(x=>x.id===o.id);i<0?S.items.push(o):S.items[i]=o}
function fuel(t){return t.km>0&&t.tank>0&&t.aut>0?t.km*t.tank/t.aut*(1+(+t.mar||0)/100):0}
function lodge(s){if(!s.from||!s.to||s.sem===''||s.sem==null)return null;let c=0,n=0;for(let d=new Date(s.from+'T12:00Z');d<new Date(s.to+'T12:00Z')&&n<60;d.setUTCDate(d.getUTCDate()+1),n++)c+=+([0,6].includes(d.getUTCDay())&&s.fin?s.fin:s.sem);return[n,c]}
function sum(x){const m=all('exp').filter(e=>e.cur===x&&e.paid==='pagado');let tot=0,debe=0;for(const e of m){const c=Math.round(e.amt*100),p=(e.split===''||e.split==null?50:+e.split)/100;tot+=c;debe+=e.payer===who[1]?c*(1-p):-c*p}return[tot/100,Math.round(debe)/100]}
function sub_(x){const k={eq:[x.cat,x.disp,x.prep,x.who],shop:[x.cat,x.est,x.q,x.real?money(x.real):x.price?'≈ '+money(x.price):''],exp:[dmy(x.date),money(x.amt,x.cur),x.cat,x.payer,x.paid],stay:[x.est,'agua de mañana: '+x.agua,lodge(x)?lodge(x)[0]+' noches: '+money(lodge(x)[1]):''],place:[x.cat,x.est,x.fav==='sí'?'★ favorito':'',dmy(x.date)],bud:['eco','com','lib','usd'].map(k=>k===(one('trip')||{}).esc||k==='usd'&&x.usd?(x[k]===''||x[k]==null?'Pendiente':money(x[k],k==='usd'?'USD':'ARS')):'')}[x.t]||[dmy(x.date),x.est,x.tel];return k.filter(Boolean).join(', ')}
const card=x=>`<button class="c" data-e="${esc(x.id)}">${esc(x.n)}<small>${esc(sub_(x))}</small></button>`;
function list(t,title,sort){let a=all(t).filter(x=>JSON.stringify(x).toLowerCase().includes(q));if(sort)a.sort(sort);return `<h2>${title}</h2><button class="b" data-new="${t}">Agregar</button>${a.map(card).join('')||'<p>No hay registros.</p>'}`}
const search=()=>`<input id="q" aria-label="Buscar o filtrar" placeholder="Buscar o filtrar (ej. falta comprar, río, sí)" value="${esc(q)}">`;
const tabs=(a)=>a.map(([k,l])=>`<button class="b ${sub[tab]===k?'':'s'}" data-sub="${k}">${l}</button>`).join('');
const bar=(l,a,f)=>{const n=a.filter(f).length;return `<div class="c">${l}: ${n} de ${a.length}<progress aria-label="${l}" max="${a.length||1}" value="${n}"></progress></div>`};
function view(){const tr=one('trip');if(tr){who[1]=tr.p1||who[1];who[2]=tr.p2||who[2];T.exp.find(f=>f[0]==='payer').splice(1,2,who[1],who[2])}if(!tr)return `<h2>Cargá el viaje</h2><p>Elegí el archivo privado viaje-cordoba-2027.json. Queda guardado solo en este celular.</p>${io()}`;
if(tab==='Inicio'){const d=Math.round((Date.parse(tr.start)-Date.parse(today()))/864e5),len=(Date.parse(tr.end)-Date.parse(tr.start))/864e5+1,[ars]=sum('ARS'),[usd]=sum('USD'),B=k=>all('bud').reduce((s,b)=>s+(+b[k]||0),0),last=all('exp').sort((a,b)=>b.u-a.u)[0],neq=all('eq').filter(x=>x.disp!=='no necesario');
return `<p class="big">${d>0?'Faltan '+d+' días':-d<len?'Día '+(1-d)+' de '+len:'Viaje terminado'}</p><small>${dmy(tr.start)} al ${dmy(tr.end)}. ${navigator.onLine?'Con conexión':'Sin conexión'}. Último respaldo exportado: ${esc(localStorage.bk||'nunca')}</small>
${bar('Equipaje cargado en el auto',neq,x=>x.prep==='cargado')}${bar('Compras resueltas',all('shop'),x=>x.est!=='pendiente')}${bar('Revisión del auto',all('auto'),x=>x.est==='hecho')}
<div class="c">Saldo ARS: ${money(B(tr.esc)-ars)}<small>Presupuesto parcial ${money(B(tr.esc))}, gastado ${money(ars)}. USD: ${money(B('usd')-usd,'USD')} de ${money(B('usd'),'USD')}. Sin turismo, equipamiento ni imprevistos.</small></div>
<h2>Alojamiento y próximos pasos</h2>${all('stay').filter(x=>['actual','reservado'].includes(x.est)).map(card).join('')}${all('day').filter(x=>x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,2).map(card).join('')}
${last?'<h2>Último gasto</h2>'+card(last):''}<h2>Favoritos</h2>${all('place').filter(x=>x.fav==='sí').map(card).join('')||'<p>Marcalos en Explorar.</p>'}<button class="b" id="chk">Comprobar modo sin conexión</button>`}
if(tab==='Preparar'){const k=sub[tab];let h=tabs([['eq','Equipaje'],['auto','Auto'],['shop','Compras'],['meal','Comidas']])+search();
if(k==='shop'){const miss=all('eq').filter(x=>['falta comprar','comprar en destino'].includes(x.disp));h+='<h2>Equipamiento que falta</h2>'+(miss.map(x=>card(x)+`<button class="b" data-buy="${esc(x.id)}">Ya lo compré</button>`).join('')||'<p>Nada marcado como faltante.</p>')}
return h+list(k,{eq:'Equipaje',auto:'Revisión del auto',shop:'Compras',meal:'Ideas y menú opcional'}[k],k==='eq'?(a,b)=>a.cat.localeCompare(b.cat):k==='meal'?(a,b)=>(a.date||'9').localeCompare(b.date||'9'):0)}
if(tab==='Explorar')return search()+list('place','Lugares',(a,b)=>(b.fav==='sí')-(a.fav==='sí'))+'<small>Información orientativa. Confirmá accesos, precios y estado antes de ir.</small>';
if(tab==='Viaje'){const k=sub[tab];let h=tabs([['day','Agenda y diario'],['stay','Alojamiento'],['exp','Gastos'],['bud','Presupuesto']]);
if(k==='exp'){const s=['ARS','USD'].map(c=>{const[t,d]=sum(c);return `<div class="c">Gastado ${money(t,c)}<small>${d?(d>0?who[2]+' le debe a '+who[1]+' ':who[1]+' le debe a '+who[2]+' ')+money(Math.abs(d),c):'Sin saldo entre ustedes'}</small></div>`}).join('');return h+s+'<button class="b s" id="csv">Exportar CSV</button>'+search()+list('exp','Gastos',(a,b)=>(b.date||'').localeCompare(a.date||''))}
if(k==='bud')return h+`<div class="c">Combustible calculado: ${money(fuel(tr))}<small>${tr.km} km, margen ${tr.mar}%</small></div><button class="b s" data-e="trip">Editar viaje, escenario y combustible</button>`+list('bud','Presupuesto por rubro');
return h+list(k,k==='day'?'Agenda flexible':'Alojamientos',k==='day'?(a,b)=>(a.date||'').localeCompare(b.date||''):0)}
return list('tel','Seguridad y contactos')+`<div class="c">Ante tormentas o crecidas seguí a las autoridades y al camping, no acampes junto a cauces ni cruces agua. Sin conexión no hay pronóstico actualizado.</div><h2>Respaldo y sincronización manual</h2>${io()}`}
const io=()=>`<label>Importar o combinar archivo JSON<input type="file" id="imp" accept=".json,application/json"></label>${one('trip')?'<button class="b" id="exp">Exportar respaldo</button>':''}`;
function render(){$('#m').innerHTML=view();$('#n').innerHTML=['Inicio','Preparar','Explorar','Viaje','Más'].map(t=>`<button data-tab="${t}" ${t===tab?'aria-current="page"':''}>${t}</button>`).join('')}
function edit(t,x){const o=x||{id:t+'-'+crypto.randomUUID(),t,split:50,date:t==='exp'?today():''};
$('#d').innerHTML=`<form method="dialog">${T[t].map(f=>{const[k,...op]=[].concat(f),v=esc(o[k]??''),ty=['date','from','to','start','end'].includes(k)?'date':['q','price','real','amt','split','eco','com','lib','usd','sem','fin','km','tank','aut','mar'].includes(k)?'number':'text';return `<label>${F[k]}${op.length?`<select name="${k}">${op.map(a=>`<option ${a===o[k]?'selected':''}>${esc(a)}</option>`).join('')}</select>`:['nota','info'].includes(k)?`<textarea name="${k}" rows="3">${v}</textarea>`:`<input name="${k}" type="${ty}" ${ty==='number'?'min="0" step="any"':''} ${k==='n'||k==='amt'?'required':''} value="${v}">`}</label>`}).join('')}
${/^https?:\/\//.test(o.url)?`<a class="b s" target="_blank" rel="noopener" href="${esc(o.url)}">Abrir enlace</a>`:''}${o.tel?`<a class="b s" href="tel:${esc(String(o.tel).replace(/[^\d+]/g,''))}">Llamar</a>`:''}<button class="b" value="ok">Guardar</button><button class="b s" value="no" formnovalidate>Cancelar</button>${x&&t!=='trip'?'<button class="b s" value="del" formnovalidate>Eliminar</button>':''}</form>`;
const d=$('#d');d.returnValue='';d.showModal();d.onclose=async()=>{const r=d.returnValue;if(r==='del'){if(!confirm('¿Eliminar?'))return;o.del=1}else if(r!=='ok')return;else Object.assign(o,Object.fromEntries(new FormData(d.firstElementChild)));
put(o);if(t==='shop'){const id='x-'+o.id,old=one(id);if(!o.del&&o.est==='comprado'&&o.real>0)put({split:50,payer:who[1],paid:'pagado',method:'',...old,del:0,id,t:'exp',n:o.n,cat:'comidas y compras',amt:o.real,cur:'ARS',date:o.date||today()});else if(old){old.del=1;put(old)}}await save();render()}}
function down(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
async function imp(f){try{if(f.size>5e6)throw 0;const j=JSON.parse(await f.text());if(j.v!==1||!j.items.every(x=>T[x.t]&&typeof x.id==='string'))throw 0;
const add=j.items.filter(x=>!one(x.id)),up=j.items.filter(x=>one(x.id)&&x.u>one(x.id).u);
if(!confirm(`Nuevos: ${add.length}. A reemplazar por una versión más reciente: ${up.length}\n${up.slice(0,15).map(x=>x.n+(x.del?' (eliminado)':'')).join('\n')}\n¿Combinar?`))return;
for(const x of [...add,...up]){const i=S.items.findIndex(y=>y.id===x.id);i<0?S.items.push(x):S.items[i]=x}await save();render()}catch{alert('Archivo no válido. No se cambió nada.')}}
document.onclick=async e=>{const b=e.target.closest('button');if(!b||b.closest('dialog'))return;const d=b.dataset;
if(d.tab){tab=d.tab;q='';render()}else if(d.sub){sub[tab]=d.sub;q='';render()}else if(d.new)edit(d.new);else if(d.e)edit(one(d.e).t,{...one(d.e)});
else if(d.buy){put({...one(d.buy),disp:'disponible'});await save();render()}
else if(b.id==='exp'){down('respaldo-cordoba-'+today()+'.json',JSON.stringify(S),'application/json');localStorage.bk=dmy(today());render()}
else if(b.id==='csv'){const k=['date','n','cat','amt','cur','method','payer','split','paid','nota'];down('gastos.csv','\ufeff'+[k.map(x=>F[x]),...all('exp').map(e=>k.map(x=>e[x]??''))].map(r=>r.map(v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(';')).join('\n'),'text/csv')}
else if(b.id==='chk'){const ok=navigator.serviceWorker?.controller&&(await Promise.all(['./','app.js','manifest.webmanifest'].map(u=>caches.match(u)))).every(Boolean);alert((ok?'App guardada para usar sin conexión.':'La app todavía NO está guardada: abrila con internet y recargá.')+'\nDatos del viaje: cargados.\nMapa: no incluido, descargalo en tu app de mapas.')}};
document.onchange=e=>{if(e.target.id==='imp')imp(e.target.files[0])};
document.oninput=e=>{if(e.target.id==='q'){q=e.target.value.toLowerCase();render();const i=$('#q');i.focus();i.setSelectionRange(q.length,q.length)}};
const r=indexedDB.open('cordoba',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');
r.onsuccess=()=>{DB=r.result;const g=DB.transaction('kv').objectStore('kv').get('db');g.onsuccess=()=>{S=g.result||S;render()}};
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();
