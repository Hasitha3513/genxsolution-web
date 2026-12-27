/* Shared navigation and device-local state for standalone project demos. */
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),app=document.body.dataset.app;
const openFilm=()=>{$('#film').showModal();const v=$('#film video');v.currentTime=0;v.play().catch(()=>{})};
$('#film').onclose=()=>$('#film video').pause();
$('#watch').onclick=openFilm;
$('#choose').onclick=()=>$('#project-list').showModal();
for(const el of all('[data-close]'))el.onclick=()=>el.closest('dialog').close();
for(const dlg of all('dialog'))dlg.addEventListener('click',e=>{if(e.target===dlg&&(e.clientX<dlg.getBoundingClientRect().left||e.clientX>dlg.getBoundingClientRect().right))dlg.close()});
if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 $('.cover').onpointermove=e=>$('#scene').style.translate=12*(e.clientX/innerWidth-.5)+'px 0';
 $('.cover').onpointerleave=()=>$('#scene').style.translate='0px 0'
}
const storeKey='gx-demo-2-'+app;
let alertTimer;
function toast(msg){
 const el=$('#toast');el.textContent=msg;el.classList.add('shown');
 clearTimeout(alertTimer);alertTimer=setTimeout(()=>el.classList.remove('shown'),3000)
}
function download(name,body,mime='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:mime+';charset=utf-8'}));a.download='GenX-demo-'+name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const csv=(name,rows)=>download(name+'.csv',rows.map(row=>row.map(v=>'"'+String(v).replace(/^(?=[\s]*[=+@-])/,"'").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv');
const e=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2}),rs=n=>'Rs. '+fmt(n),sum=arr=>arr.reduce((a,b)=>a+b,0),range=n=>Array.from({length:n},(_,i)=>i);
const today=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const date=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const picture=(id,alt='')=>`<img src="/assets/projects/${id}.webp" alt="${e(alt)}">`;
const button=(text,action,id='',cls='',off=false,aria='')=>`<button class="btnw ${cls}" type="button" data-do="${action}" data-id="${id}" ${off?'disabled':''} ${aria?'aria-label="'+e(aria)+'"':''}>${text}</button>`;
const mainBtn=(txt,act,id='',off=false)=>button(txt,act,id,'prime',off);
const badge=(title,kind='')=>`<span class="tag ${kind}">${title}</span>`;
const intro=t=>`<p class="muted">${t}</p>`;
const line=(a,b,c='')=>`<div class="entry ${c}"><div>${a}</div><div>${b}</div></div>`;
const field=(txt,name,value='',type='text',extra='')=>`<label>${txt}<input name="${name}" type="${type}" value="${e(value)}" required ${type==='text'?'maxlength="42" pattern=".*\\S.*"':''} ${extra}></label>`;
const num=(txt,name,v,min=1,max=10000,step=1)=>field(txt,name,v,'number',`min="${min}" max="${max}" step="${step}"`);
const select=(txt,name,opts,i=0)=>`<label>${txt}<select name="${name}">${opts.map((o,n)=>`<option value="${n}" ${n===i?'selected':''}>${e(o)}</option>`).join('')}</select></label>`;
const form=(act,inputs,submit,disabled=false)=>`<form data-submit="${act}">${inputs}<button class="btnw prime" ${disabled?'disabled':''}>${submit}</button></form>`;
const flex=(...arr)=>'<div class="inline">'+arr.join('')+'</div>';
const btns=(labels,current,act='pick')=>`<div class="options">${labels.map((l,i)=>button(l,act,i,i===current?'picked':'')).join('')}</div>`;
const card=(title,body,extra='')=>`<section class="block"><div class="b-head"><h2>${title}</h2>${extra}</div>${body}</section>`;
const split=(a,b)=>`<div class="panes"><div>${a}</div><div>${b}</div></div>`;
const empty=txt=>`<div class="empty">${txt}</div>`;
const stats=(...pairs)=>`<div class="metrics">${pairs.map(([key,val])=>`<div><span>${key}</span><b>${val}</b></div>`).join('')}</div>`;
const meter=(part,total)=>`<div class="meter"><span style="width:${Math.min(100,100*part/(total||1))}%"></span></div>`;
const steps=(labels,index)=>`<div class="steps">${labels.map((label,i)=>`<span class="${i<=index?'done':''}">${label}</span>`).join('')}</div>`;
const row=(i,title,note,end,active,icon='',act='pick')=>`<button data-do="${act}" data-id="${i}" aria-pressed="${active}" class="selectrow">${icon}<span><b>${title}</b><small>${note}</small></span>${end}</button>`;
const initials=name=>`<i class="face">${e(name.split(/\s+/).map(o=>o[0]).slice(0,2).join('').toUpperCase())}</i>`;
function launch(demo){
 const out=$('#bench');
 let s;
 const fresh=()=>({tab:0,i:0,log:[],...demo.initial()});
 function remember(){
  try{localStorage.setItem(storeKey,JSON.stringify(s))}
  catch{$('#save-note').textContent='Changes last for this page visit only.'}
 }
 function write(text){
  s.log.unshift([new Date().toLocaleString('en-GB'),text]);s.log.length=Math.min(200,s.log.length);toast(text)
 }
 function load(){
  try{s=JSON.parse(localStorage.getItem(storeKey));if(!s?.log)s=fresh();render()}catch{s=fresh();render()}
 }
 function render(){
  const t=s.tab,names=[...demo.tabs,'Activity'];
  const feed=()=>card('Activity log',s.log.map(([time,message])=>line(e(message),'<small>'+e(time)+'</small>')).join('')||empty('Actions in this demo will appear here.'),button('Export CSV ↓','export-log','','',!s.log.length));
  const scroll=$('.tabsw')?.scrollLeft||0;
  out.innerHTML=`<div class="tabsw" role="group" aria-label="Workspace views">${names.map((n,i)=>`<button data-do="tab" data-id="${i}" aria-pressed="${i===t}">${n}${i===names.length-1&&s.log.length?' <sup>'+s.log.length+'</sup>':''}</button>`).join('')}</div><div id="panel">${t===names.length-1?feed():demo.draw(s,t,s.i)}</div>`;
  const tabs=$('.tabsw'),current=$('.tabsw [aria-pressed=true]');tabs.scrollLeft=scroll;
  if(current.offsetLeft<scroll||current.offsetLeft+current.offsetWidth>scroll+tabs.clientWidth)tabs.scrollLeft=current.offsetLeft-16;
 }
 function act(a,id='',values={},focus){
  if(a==='export-log')return csv(app+'-activity',[['Local time','Action'],...s.log]);
  if(a==='pick')s.i=+id;
  else if(a==='tab')s.tab=+id;
  else if(demo.act(s,a,+id,values,write)===false)return;
  remember();render();
  const target=focus&&all('#bench [data-do]').find(b=>b.dataset.do===a&&b.dataset.id===id&&!b.disabled);
  if(target&&focus?.matches(':focus-visible'))target.focus({preventScroll:true});
  if((a==='tab'||a==='pick'&&matchMedia('(max-width:760px)').matches)&&focus){
   const p=a==='tab'?$('.tabsw'):$('.panes>div:last-child');
   if(p&&(p.getBoundingClientRect().top<0||p.getBoundingClientRect().top>innerHeight*.8))p.scrollIntoView({block:'start'})
  }
 }
 out.onclick=ev=>{let b=ev.target.closest('button[data-do]');if(b&&!b.disabled)act(b.dataset.do,b.dataset.id,{},b)};
 out.onsubmit=ev=>{
  ev.preventDefault();const f=ev.target;
  const data=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()]));
  act(f.dataset.submit,'',data)
 };
 out.oninput=ev=>{const x=ev.target;if(x.type==='search')for(const r of all('.selectrow'))r.hidden=!r.textContent.toLowerCase().includes(x.value.trim().toLowerCase())};
 $('#clear').onclick=()=>$('#ask').showModal();
 $('#confirm').onclick=()=>{$('#ask').close();s=fresh();render();remember();toast('Demo reset')};
 window.addEventListener('storage',ev=>{if(ev.key===storeKey)load()});
 load()
}
function sampleImage(title,id,rows){
 const paper=document.createElement('canvas'),g=paper.getContext('2d'),image=$('#scene');
 paper.width=1080;paper.height=720+rows.length*90;const h=paper.height;
 g.fillStyle='#0d1422';g.fillRect(0,0,1080,h);
 if(image.naturalWidth)g.drawImage(image,0,-54,1080,608);
 const fog=g.createLinearGradient(0,0,0,550);fog.addColorStop(0,'#0d142262');fog.addColorStop(1,'#0d1422');g.fillStyle=fog;g.fillRect(0,0,1080,555);
 const text=(s,y,size,color='#fff',font='DM')=>{g.font=size+'px '+font;g.fillStyle=color;g.fillText(s,66,y,946)};
 text('GENX  /  SAMPLE  '+id,88,34,'#fff','Mono');text(title,510,76);
 rows.forEach((v,i)=>{text(v,616+i*90,40);g.fillStyle='#ffffff30';g.fillRect(66,643+i*90,946,2)});
 text('DEMO ONLY  /  '+(app==='retail'?'NO PAYMENT MADE':'NOT VALID FOR ADMISSION OR TRAVEL'),h-65,29,'#ffda92','Mono');
 paper.toBlob(blob=>{if(blob)download(app+'-'+id+'.png',blob,'image/png');else toast('Image export unavailable')},'image/png')
}
