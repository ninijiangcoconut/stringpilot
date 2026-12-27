import {openWallet,review,exampleSession} from './wallet.js';
const $=id=>document.getElementById(id);
const data=[
 ['reward.claim','Claim {count} gems'],
 ['reward.bonus','Get 50 bonus coins'],
 ['reward.player','Well done, {player}!'],
 ['reward.pass','Open Star Pass'],
 ['reward.daily','Daily chest'],
 ['reward.next','Play again']
];
const locales={
 'pt-BR':[
 ['Resgatar todas as gemas agora mesmo','Coletar {count} gemas','Pegar {count} gemas'],
 ['Ganhe 500 moedas extras','Ganhe 50 moedas extras','Receba 50 moedas extras'],
 ['Parabéns, {name}!','Parabéns, {player}!','Mandou bem, {player}!'],
 ['Abrir Passe Estrela','Abrir Passe Estelar','Ver Passe Estelar','Passe Estelar'],
 ['Baú diário','Baú diário','Baú do dia'],
 ['Jogar de novo','Jogar de novo','Jogar novamente']],
 'es-MX':[
 ['Reclama todas tus gemas ahora mismo','Obtener {count} gemas','Recibe {count} gemas'],
 ['Gana 5 monedas extra','Gana 50 monedas extra','Recibe 50 monedas extra'],
 ['¡Bien hecho!','¡Bien hecho, {player}!','¡Muy bien, {player}!'],
 ['Abrir Pase Solar','Abrir Pase Estelar','Ver Pase Estelar','Pase Estelar'],
 ['Cofre diario','Cofre diario','Cofre del día'],
 ['Volver a jugar','Volver a jugar','Jugar de nuevo']],
 'id-ID':[
 ['Ambil semua permata hadiah sekarang','Klaim {count} permata','Ambil {count} permata'],
 ['Dapat 500 koin bonus','Dapat 50 koin bonus','Ambil 50 koin bonus'],
 ['Bagus, {name}!','Bagus, {player}!','Hebat, {player}!'],
 ['Buka Tiket Cahaya','Buka Tiket Bintang','Lihat Tiket Bintang','Tiket Bintang'],
 ['Peti harian','Peti harian','Peti hari ini'],
 ['Main lagi','Main lagi','Bermain lagi']]
};
const state={}, measure=document.createElement('span');measure.id='measure';measure.setAttribute('aria-hidden','true');const meter=document.createElement('div');meter.style='position:fixed;inset:0;overflow:hidden;pointer-events:none;visibility:hidden';meter.append(measure);document.body.append(meter);
let locale='pt-BR',index=0,width=375,filter='all',client,controller,proposal;
const rows=()=>state[locale]??=locales[locale].map(([initial,fix,example,term],i)=>({id:data[i][0],source:data[i][1],value:initial,fix,example,term,history:[]}));
const current=()=>rows()[index],rendered=s=>s.replaceAll('{count}','120').replaceAll('{player}','Nova');
const budget=()=>width-140;
const matches=(s,re)=>(s.match(re)||[]).sort().join('|');
function inspect(r,value=r.value){
 const issues=[];measure.textContent=rendered(value);const px=Math.ceil(measure.getBoundingClientRect().width);
 if(!value.trim())issues.push('Empty translation');
 if(/[\r\n]/.test(value))issues.push('Line break');
 if(matches(r.source,/\{[^{}]*\}/g)!==matches(value,/\{[^{}]*\}/g)||/[{}]/.test(value.replace(/\{[^{}]*\}/g,'')))issues.push('Expected '+(matches(r.source,/\{[^{}]*\}/g)||'no tokens'));
 if(matches(r.source,/\d+/g)!==matches(value,/\d+/g))issues.push('Check number '+matches(r.source,/\d+/g));
 if(r.term&&!value.includes(r.term))issues.push('Use “'+r.term+'”');
 const over=Math.max(0,px-budget());const hard=issues.length;
 if(over)issues.push('Too wide by '+over+' px');
 return {issues,px,over,hard,status:hard?'bad':over?'warn':'pass'};
}
function showQueue(scroll=false){
 const list=rows().map(r=>inspect(r)),n=list.filter(c=>!c.issues.length).length;
 $('count').textContent=n+' / 6 passed';$('progress').style.width=n*100/6+'%';
 $('next').textContent=n===6?'All passed':'Next flagged';$('next').disabled=n===6||n===5&&list[index].issues.length>0;
 $('flag').textContent='Flagged '+(6-n);$('pass').textContent='Passed '+n;
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.id===filter);
 const q=$('queue');const old=q.scrollLeft;q.replaceChildren();
 rows().forEach((r,i)=>{
  const c=list[i],len=c.issues.length;
  if(filter==='flag'&&!len||filter==='pass'&&len)return;
  const b=document.createElement('button');b.className='item';b.setAttribute('aria-current',index===i);
  const title=document.createElement('span'),id=document.createElement('span'),badge=document.createElement('b');
  id.className='code';id.textContent=r.id;title.append(id,r.source);badge.className='pill '+c.status;
  badge.textContent=len?(len===1?'1 issue':len+' issues'):'Passed';b.append(title,badge);b.onclick=()=>{index=i;render(true)};q.append(b);
 });
 if(!q.children.length){const d=document.createElement('div');d.className='blank';d.textContent=filter==='flag'?'No flagged strings.':'No strings passed yet.';q.append(d)}
 q.scrollLeft=old;const active=q.querySelector('[aria-current=true]');if(scroll&&active&&q.scrollWidth>q.clientWidth)q.scrollLeft=active.offsetLeft-q.offsetLeft;
}
function sizeFrame(){
 const s=Math.min(1,($('scene').clientWidth-10)/width);
 $('frame').style.width=width+'px';$('frame').style.transform='scaleX('+s+')';$('game').style.transform='scaleY('+s+')';
 $('frame').style.marginInline=(width*(s-1)/2)+'px';
}
function fixFor(r){
 const compact={'pt-BR':'Bônus: 50 moedas','es-MX':'Bono: 50 monedas','id-ID':'Bonus 50 koin'};
 return r.id==='reward.bonus'&&inspect(r,r.fix).over ? compact[locale] : r.fix;
}
function render(scroll=false){
 const r=current(),c=inspect(r);showQueue(scroll);
 for(const b of $('sizes').querySelectorAll('button'))b.setAttribute('aria-pressed',Number(b.dataset.w)===width);
 $('source').textContent=r.source;$('key').textContent=r.id+'  /  '+locale;
 if($('target').value!==r.value)$('target').value=r.value;
 $('target').lang=locale;$('caption').lang=locale;$('caption').textContent=rendered(r.value)||'\u00a0';$('game').style.width=budget()+32+'px';$('game').classList.toggle('over',!!c.over);sizeFrame();
 $('budget').textContent=c.px+' / '+budget()+' px · 17 px bold';$('fit').textContent=c.over?'Clipped by '+c.over+' px':'Fits button';$('fit').className=c.over?'warn':'pass';
 $('checks').replaceChildren();
 for(const t of c.issues.length?c.issues:['Passed local checks']){
 const x=document.createElement('span');x.textContent=(c.issues.length?'!  ':'✓  ')+t;x.className=!c.issues.length?'pass':t.startsWith('Too wide')?'warn':'bad';$('checks').append(x)}
 const fix=fixFor(r);$('hint').hidden=!c.issues.length||r.value===fix||!!inspect(r,fix).issues.length;$('suggest').textContent=fix;$('undo').disabled=!r.history.length;
 $('review').disabled=!r.value.trim();
}
function edit(v){const r=current();if(v===r.value)return;r.history.push(r.value);if(r.history.length>100)r.history.shift();r.value=v;render()}
$('apply').onclick=()=>edit(fixFor(current()));
$('undo').onclick=()=>{const r=current();if(r.history.length){r.value=r.history.pop();render(true)}};
$('target').oninput=e=>edit(e.target.value);
$('locale').onchange=e=>{locale=e.target.value;index=0;filter='all';render(true)};
for(const b of $('tabs').children)b.onclick=()=>{filter=b.id;const match=r=>filter==='all'||(inspect(r).status==='pass')===(filter==='pass');if(!match(current())){let i=rows().findIndex(match);if(i>=0)index=i}render(true)};
for(const b of $('sizes').querySelectorAll('button'))b.onclick=()=>{width=+b.dataset.w;render()};
$('next').onclick=()=>{for(let k=1;k<=6;k++){let i=(index+k)%6;if(inspect(rows()[i]).issues.length){index=i;if(filter==='pass')filter='all';render(true);break}}};
$('reset').onclick=()=>$('resetBox').showModal();$('confirm').onclick=()=>{delete state[locale];index=0;filter='all';render(true)};
$('help').onclick=()=>$('about').showModal();
$('export').onclick=()=>{
 const report={project:'Starfall / Daily rewards',locale,viewport:width,font:'bold 17px Arial, sans-serif',budget:budget(),sampleValues:{count:120,player:'Nova'},strings:rows().map(r=>({key:r.id,source:r.source,translation:r.value,glossary:r.term,...inspect(r)}))};
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));link.download='Starfall-'+locale+'-'+width+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
};
function pair(){const r=current();return {source:r.source,translation:r.value,locale,context:'Daily reward button, mobile game',maxWidthPx:budget(),exampleValues:{count:120,player:'Nova'},glossary:r.term?{'Star Pass':r.term}:undefined}}
function wallet(s){
 const active=s.status==='connected',busy=!!controller;
 $('connect').hidden=active||s.status==='noWallet';$('connect').disabled=busy||['connecting','checking'].includes(s.status);
 $('install').hidden=s.status!=='noWallet';$('send').hidden=!active||busy;$('stop').hidden=!busy;
 $('disconnect').hidden=!active||busy;$('example').disabled=busy;
 $('status').textContent=active?'Connected · '+[s.providerName,s.model].filter(Boolean).join(' · '):({checking:'Looking for AI Wallet…',noWallet:'Wallet not detected. Install it and reload to connect.',disconnected:'No site approval active.',connecting:'Waiting for wallet approval…',error:'Connection unavailable. Unlock your wallet and retry, or use the example.'})[s.status]||'Waiting for AI Wallet';
}
$('review').onclick=()=>{
 $('result').textContent='';$('accept').hidden=true;$('brief').textContent=current().source+' · '+locale;$('payload').textContent=JSON.stringify(pair(),null,2);$('modal').showModal();
 try{client??=openWallet(wallet);wallet(client.state)}catch{wallet({status:'noWallet'})}
};
$('connect').onclick=async()=>{try{await client.connect()}catch{wallet({status:'error'})}};
$('disconnect').onclick=async()=>{try{await client.disconnect();wallet(client.state)}catch{$('status').textContent='Could not disconnect. Switch this site off in AI Wallet.'}};
function stop(){if(controller){controller.abort();controller=null;$('result').textContent='Review stopped.';wallet(client?.state||{status:'noWallet'})}}
$('stop').onclick=stop;$('modal').onclose=stop;
async function run(local){
 if(controller)return;const session=local?exampleSession(inspect(current(),current().example).over?fixFor(current()):current().example):client?.state.session;if(!session)return;
 const op=controller=new AbortController();wallet(client?.state||{status:'noWallet'});$('accept').hidden=true;$('result').textContent='Reviewing…';
 const timer=setTimeout(()=>op.abort(),45000);
 try{
 const result=await review(session,pair(),op.signal);if(op!==controller)return;
 proposal=result;const c=inspect(current(),result);
 $('result').textContent=(local?'Scripted example':'AI Wallet suggestion')+' · '+c.px+' px\n'+proposal+'\n'+(c.issues.join(' · ')||'Passed local checks');
 $('accept').hidden=!!c.issues.length||proposal===current().value;
 }catch{if(op===controller)$('result').textContent=op.signal.aborted?'Request timed out. Try again.':'No usable response. Check your wallet or try the example.'}
 finally{clearTimeout(timer);if(op===controller){controller=null;wallet(client?.state||{status:'noWallet'});$('result').scrollIntoView({block:'nearest'});if(!$('accept').hidden)$('accept').scrollIntoView({block:'nearest'})}}
}
$('send').onclick=()=>run(false);$('example').onclick=()=>run(true);$('accept').onclick=()=>{edit(proposal);$('modal').close()};
window.addEventListener('resize',sizeFrame);render();
