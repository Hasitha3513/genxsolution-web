/* Project gallery. All inputs, calculations and exports stay on the device. */
(()=>{
'use strict';
const stage=$('#projects'),body=$('#px-app'),poster=$('#px-photo'),pickers=all('[data-concept]'),choose=k=>pickers.find(b=>b.dataset.concept===k);
const silent=()=>ui.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:1}),money=n=>'Rs. '+number(n);
const glyph=d=>'<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+d+'"/></svg>';
const save=glyph('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5');
const reset=glyph('M4 11a8 8 0 1 1 2 6M4 5v6h6');
const header=(title,tag)=>`<div class="px-row px-head"><strong>${title}</strong><small>${tag}</small><button class="px-icon" data-act="reset" aria-label="Reset this demo" title="Reset this demo">${reset}</button></div>`;
const saveBtn=(text,disabled=false)=>`<button data-act="save" class="px-primary" ${disabled?'disabled':''}>${save}${text}</button>`;
const segment=(key,label,choices,index)=>`<div class="px-segment" role="group" aria-label="${label}">${choices.map((val,i)=>`<button data-act="${key}" data-val="${i}" aria-pressed="${i===index}">${val}</button>`).join('')}</div>`;
const counter=(key,name,value,min,max,unit='',idx=0)=>`<div class="px-qty"><button data-act="${key}" data-val="-1" data-index="${idx}" aria-label="Decrease ${name}" ${value===min?'disabled':''}>−</button><b>${value}${unit}</b><button data-act="${key}" data-val="1" data-index="${idx}" aria-label="Increase ${name}" ${value===max?'disabled':''}>+</button></div>`;
const summary=(key,val)=>`<div class="px-row px-total"><span>${key}</span><strong>${val}</strong></div>`;
const goods=[['Ceylon black tea',1250,18],['Cinnamon quills',870,14],['Black pepper',650,12]];
const rooms=['Living room','Suite','Pool'],times=['2 PM','5 PM','8 PM'],railTimes=['08:30','11:15','14:40'],occupied=[[2,7,10,11],[0,5,8,9,15],[1,4,6,14]];
const systems=projectSystems({$,all,header,segment,counter,summary,icon,number,money,notice,render,say,save});
const factory={
 villa:()=>({lights:[true,true,true],temperature:24,brightness:100}),
 rail:()=>({time:0,seats:[[4,5],[],[]]}),
 ...systems.initial,
 solar:()=>({panels:12,hours:4.5}),
 retail:()=>({qty:[1,1,0]}),
 booking:()=>({room:0,slot:1}),
 fleet:()=>({step:0})
};
const memory={};
let key,state,noticeTimer,photoToken=0,lastGoal='';
function say(text){$('#px-status').textContent=text}
function notice(message,link=''){
 clearTimeout(noticeTimer);const el=$('#px-notice');el.textContent=message;
 if(link){const field=document.createElement('input');field.readOnly=true;field.value=link;field.setAttribute('aria-label','Project URL');el.append(field);field.select()}
 noticeTimer=setTimeout(()=>el.replaceChildren(),link?13000:3200)
}
function canonical(k){return new URL('/projects/'+k+'/',location.href).href}
$('#px-share').onclick=async()=>{
 const link=canonical(key);
 try{await navigator.clipboard.writeText(link);notice('Project link copied')}catch{notice('Copy this project link',link)}
};
$('#px-brief').addEventListener('click',()=>{
 if(form.elements.goal.value.trim()&&form.elements.goal.value!==lastGoal)return;
 lastGoal='I’d like to build a project like the '+choose(key).dataset.title+' demo. ';
 form.elements.goal.value=lastGoal;form.elements.goal.setCustomValidity('');
});
function backdrop(k){
 const token=++photoToken,src='/assets/projects/'+k+'.webp',old=poster.querySelector('img');
 if(old.getAttribute('src')===src)return;
 const img=new Image();img.alt='';img.src=src;
 img.decode().catch(()=>{}).then(()=>{
  if(token!==photoToken)return;
  old.replaceWith(img);
  if(!silent())img.animate([{opacity:.23},{opacity:1}],{duration:540,easing:'ease-out'})
 })
}
stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||silent())return;
 const r=stage.getBoundingClientRect();
 stage.style.setProperty('--px-x',(0.5-(e.clientX-r.left)/r.width)*18+'px');
 stage.style.setProperty('--px-y',(0.5-(e.clientY-r.top)/r.height)*14+'px')
},{passive:true});
const release=()=>{stage.style.removeProperty('--px-x');stage.style.removeProperty('--px-y')};
stage.addEventListener('pointerleave',release);window.addEventListener('motionchange',release);
function select(k,update=true){
 const b=choose(k==='inbox'?'hr':k)||pickers[0],d=b.dataset;
 if(key===d.concept)return;
 if(roomView.open)roomView.close();
 if($('#px-race').open)$('#px-race').close();
 const changed=!!key;key=d.concept;state=memory[key]??=factory[key]();
 $('#px-notice').replaceChildren();stage.dataset.active=key;stage.style.setProperty('--hue',d.accent);
 $('#px-title').textContent=d.title;$('#px-n').textContent=String(pickers.indexOf(b)+1).padStart(2,'0');
 $('#px-intro').textContent=d.intro;$('#px-category').textContent=d.category;
 $('#px-brief').dataset.projectType=d.type;
 $('#px-open').href=canonical(key);$('#px-open').textContent=key==='game'?'Play all 5 games ↗':'Open full demo ↗';
 const bank=Math.floor(pickers.indexOf(b)/8);
 banks.forEach((el,i)=>el.setAttribute('aria-pressed',i===bank));
 recent[bank]=key;
 pickers.forEach((el,i)=>{el.hidden=Math.floor(i/8)!==bank;el.setAttribute('aria-pressed',b===el)});
 catalogue.forEach(el=>el.setAttribute('aria-current',el.dataset.pick===key));
 backdrop(key);render();
 if(update){const u=new URL(location.href);u.searchParams.set('project',key);history.replaceState(history.state,'',u)}
 if(changed&&!silent())for(const el of [$('.px-copy'),$('.px-panel')])el.animate([{transform:'translateY(13px)',opacity:.25},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.17,.7,.2,1)'});
 if(changed)say(d.title+'. '+d.intro)
}
window.renderExample=select;
const banks=all('[data-bank]'),recent=[pickers[0].dataset.concept,pickers[8].dataset.concept],library=$('#px-library'),catalogue=all('[data-pick]');
banks.forEach((btn,i)=>btn.onclick=()=>select(recent[i]));
$('#px-all').onclick=()=>library.showModal();

pickers.forEach((button,n)=>{
 button.onclick=()=>select(button.dataset.concept);
 button.onkeydown=e=>{
  const offset={ArrowLeft:-1,ArrowRight:1,Home:-n,End:pickers.length-1-n}[e.key];
  if(offset===undefined)return;
  e.preventDefault();const next=pickers[(n+offset+pickers.length)%pickers.length];select(next.dataset.concept);next.focus({preventScroll:true})
 }
});
window.addEventListener('popstate',()=>select(new URLSearchParams(location.search).get('project'),false));
const cinema=$('#px-cinema'),film=cinema.querySelector('video'),chapters=all('.px-chapters button');
const which=()=>Math.min(pickers.length-1,Math.floor(film.currentTime/4));
function markChapter(){
 chapters.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===which()));
 $('#px-try').firstChild.textContent='Try '+pickers[which()].dataset.title+' '
}
function view(n){
 film.currentTime=n*4;markChapter();film.play().catch(()=>{})
}
$('#px-watch').onclick=()=>{cinema.showModal();view(0)};
cinema.onclose=()=>film.pause();
film.ontimeupdate=markChapter;
chapters.forEach((btn,i)=>btn.onclick=()=>view(i));
$('#px-try').onclick=()=>location.assign(canonical(pickers[which()].dataset.concept));
const roomView=$('#px-villa'),dimmer=$('#px-dimmer'),presets=[[[true,true,true],100],[[false,true,false],45],[[false,false,false],100]];
function adjust(){
 const {lights,temperature,brightness}=state;
 const watts=Math.round(lights.reduce((w,on,j)=>w+on*[80,40,120][j],0)*brightness/100+460+(30-temperature)*57);
 lights.forEach((on,i)=>{
  for(const el of [$('.px-'+i),$('.px-zone-'+i)]){el.style.opacity=on ? .85*(1-brightness/100):.87}
  $('[data-zone="'+i+'"]').setAttribute('aria-checked',on);
  body.querySelectorAll('.px-switch')[i]?.setAttribute('aria-checked',on)
 });
 dimmer.value=brightness;dimmer.disabled=!lights.some(Boolean);
 $('#px-percent').textContent=dimmer.disabled?'Off':brightness+'%';
 $('#px-use').textContent=number(watts)+' W';
 all('[data-light]').forEach((el,i)=>{
  const [v,b]=presets[i];el.setAttribute('aria-pressed',v.every((a,j)=>a===lights[j])&&(i===2||brightness===b))
 });
 return $('#px-use').textContent
}
function roomUpdate(){
 const value=adjust();body.querySelector('.px-total strong').textContent=value;
 say('Estimated power '+value);
}
all('[data-zone]').forEach((el,i)=>el.onclick=()=>{state.lights[i]=!state.lights[i];roomUpdate()});
all('[data-light]').forEach((el,i)=>el.onclick=()=>{
 const [lights,brightness]=presets[i];state.lights=lights.slice();state.brightness=brightness;roomUpdate()
});
dimmer.oninput=()=>{state.brightness=+dimmer.value;roomUpdate()};
function villa(){
 const {lights,temperature}=state;
 const value=adjust();
 const paths=['M6 13V8a6 6 0 1 1 12 0v5l-3 3v2H9v-2ZM10 21h4','M3 18v-5h18v5M5 13V6h14v7M8 13v-3h8v3M3 18v2m18-2v2','M2 13q2 2 5 0t5 0 5 0 5 0M2 18q2 2 5 0t5 0 5 0 5 0M6 11V6a2 2 0 0 1 4 0m4 5V6a2 2 0 0 1 4 0M6 9h8'];
 return header('Villa controls','Simulation')+`<div class="px-temp">
  <div class="px-dial" style="--level:${(temperature-18)/12*258}deg"><span>${temperature}°</span></div>
  <div><small>Air conditioning</small>${counter('temp','temperature',temperature,18,30,'°C')}<button class="px-view" data-act="view" aria-haspopup="dialog">${glyph('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')}Room view</button></div></div>
  <div class="px-house">${rooms.map((r,i)=>`<button class="px-switch" data-act="light" data-val="${i}" role="switch" aria-checked="${lights[i]}">${glyph(paths[i])}${r}<i></i></button>`).join('')}</div>
  ${summary('Estimated power',value)}`
}
const seatName=i=>'ABCD'[Math.floor(i/4)]+(i%4+1);
function rail(){
 const {time,seats}=state,list=seats[time];
 return header('Kandy – Ella','Demo')+segment('train','Departure',railTimes,time)+
 `<div class="px-seats" role="group" aria-label="Coach seats">${Array.from({length:16},(_,i)=>`<button data-act="seat" data-val="${i}" aria-pressed="${list.includes(i)}" ${occupied[time].includes(i)?'disabled':''}>${seatName(i)}</button>`).join('')}</div>`+
 summary(list.length+' seat'+(list.length===1?'':'s')+' × Rs. 1,500',money(list.length*1500))+saveBtn('Save demo ticket',!list.length)
}
function retail(){
 return header('New sale','Sample data')+goods.map(([name,cost,total],j)=>`<div class="px-row px-sale"><div>${name}<small>${money(cost)} · ${total-state.qty[j]} left</small></div>${counter('qty',name,state.qty[j],0,total,'',j)}</div>`).join('')+
 summary('Order total',money(order()))+saveBtn('Save receipt',!order())
}
const order=()=>state.qty.reduce((sum,n,i)=>sum+n*goods[i][1],0);
const bill=()=>3200+state.room*2300+state.slot*500;
const session=()=>times[state.slot].split(' ')[0]+' – '+[4,7,10][state.slot]+' PM';
function booking(){
 const {room,slot}=state;
 return header('Cinema lounge','Demo')+`<div class="px-roompick">${['Duo','Family'].map((name,i)=>`<button data-act="room" data-val="${i}" aria-pressed="${i===room}"><span class="px-chair">${icon('tiles').repeat(i?3:1)}</span><strong>${name}</strong><small>${[2,6][i]} guests</small></button>`).join('')}</div>`+
 segment('slot','Screening time',times,slot)+summary(session()+' · 2 hours',money(bill()))+saveBtn('Save demo pass')
}
function fleet(){
 const s=state.step;
 return header('Delivery GX-204','Simulation')+`<div class="px-map"><svg viewBox="0 0 320 138" aria-hidden="true">
 <defs><pattern id="px-grid" width="70" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width="70" height="40" fill="#223348"/><path d="M0 0h70v40H0Z M22 0v40m30-40v40M0 21h70" fill="none" stroke="#3e5365" stroke-width="2"/></pattern></defs>
 <rect width="320" height="138" fill="url(#px-grid)"/><path fill="#0e263a" d="M0 116Q46 105 52 98 T90 104 T156 129 T223 123 T320 91V138H0Z"/>
 <path d="M29 82L97 48L139 76L211 76L245 45H293" fill="none" stroke="#fff7" stroke-width="4" stroke-dasharray="5 3"/>
 <path id="px-path" d="M29 82L97 48L139 76L211 76L245 45H293" fill="none" stroke="var(--hue)" pathLength="100" stroke-width="4" stroke-dasharray="100" stroke-dashoffset="${[100,50,0][s]}"/>
 <g fill="var(--hue)"><circle cx="29" cy="82" r="5"/><circle cx="293" cy="45" r="5"/></g>
 <g fill="#fff" font-family="DM" font-size="12"><text x="14" y="62">Depot</text><text x="258" y="27">Shop</text></g>
 <g id="px-truck" transform="translate(${[29,166,293][s]} ${[82,76,45][s]})"><circle r="18" fill="#b1f3ff"/><path d="${paths.truck}" transform="translate(-12 -12)" fill="none" stroke-width="1.8" stroke="#0b2035"/></g></svg></div>
 <div class="px-trip">${['Packed','In transit','Delivered'].map((txt,i)=>`<span class="${s>=i?'reached':''}">${txt}<small>${s>=i?['9:10 AM','10:35 AM','11:20 AM'][i]:'Pending'}</small></span>`).join('')}</div>
 <button class="px-primary" data-act="advance">${['Dispatch order','Mark as delivered','Restart demo'][s]}</button>`
}
function drive(){
 if(silent()||!state.step)return;
 const line=$('#px-path'),truck=$('#px-truck'),length=line.getTotalLength(),start=(state.step-1)*50,points=[];
 for(let n=0;n<=50;n++){const {x,y}=line.getPointAtLength((start+n)*length/100);points.push({transform:'translate('+x+'px,'+y+'px)'})}
 const duration=1150;
 line.animate([{strokeDashoffset:String(100-start)},{strokeDashoffset:String(50-start)}],{duration,easing:'ease-in-out'});
 truck.animate(points,{duration,easing:'ease-in-out',fill:'forwards'})
}

function solar(){
 return header('Solar output','Estimate')+`<div class="px-output"><strong id="px-kwh"></strong><span>kWh / month</span>
 <div aria-hidden="true" id="px-sun">${'<i></i>'.repeat(28)}</div></div>
 <label for="px-panels">450 W panels<b id="px-watts"></b></label>
 <input type="range" id="px-panels" min="1" max="32" value="${state.panels}">
 <label for="px-hours">Peak sun hours per day<b id="px-duration"></b></label>
 <input type="range" id="px-hours" min="1" max="8" step=".25" value="${state.hours}">
 <small id="px-formula"></small>`
}
function solarUpdate(){
 const panels=state.panels=+$('#px-panels').value,h=state.hours=+$('#px-hours').value,capacity=panels*.45;
 const value=number(capacity*h*30*.8);
 $('#px-watts').textContent=panels+' panels';$('#px-duration').textContent=h+' h';$('#px-kwh').textContent=value;
 $('#px-formula').textContent=Number(capacity.toFixed(2))+' kW × '+h+' h × 30 days × 80% efficiency';
 all('#px-sun i').forEach((el,i)=>el.style.height=4+Math.pow(Math.sin(i/27*Math.PI),5-h*.51)*(24+panels*2.23)+'%');
 say(value+' kilowatt hours per month')
}
// Draw a portable souvenir. Never generate a live ticket, payment or booking reference.
function ticket(){
 const paper=document.createElement('canvas');paper.width=1080;paper.height=1350;
 const c=paper.getContext('2d'),rail=key==='rail',sale=key==='retail';
 const rows=rail?[['Departure',railTimes[state.time]],['Coach','A'],['Seats',state.seats[state.time].map(seatName).join('  ')],['Sample total',money(1500*state.seats[state.time].length)]]:
 sale?[...goods.flatMap(([title,price],i)=>state.qty[i]?[[state.qty[i]+' × '+title,money(state.qty[i]*price)]]:[]),['Sample total',money(order())]]:
 [['Room',state.room?'Family':'Duo'],['Guests',state.room?'6':'2'],['Screening',session()],['Sample total',money(bill())]];
 c.fillStyle='#111825';c.fillRect(0,0,1080,1350);
 const photo=choose(key).querySelector('img');if(photo.naturalWidth)c.drawImage(photo,0,-33,1080,607);
 const fade=c.createLinearGradient(0,20,0,572);fade.addColorStop(0,'#11182522');fade.addColorStop(1,'#111825');c.fillStyle=fade;c.fillRect(0,0,1080,575);
 function text(t,x,y,size,face,color,max=930,align='left'){
  c.fillStyle=color;c.font=size+'px '+face;c.textAlign=align;c.fillText(t,x,y,max)
 }
 text('GENX     /     CONCEPT     '+$('#px-n').textContent,64,91,32,'Mono','#fff');
 text(rail?'Kandy – Ella':sale?'Tea shop receipt':'Private cinema',64,536,93,'DM','#fff');
 rows.forEach(([k,v],i)=>{const y=680+i*116;c.fillStyle='#ffffff40';c.fillRect(64,y+40,952,2);text(k,64,y,39,'DM','#dbdee6',510);text(v,1016,y,43,'DM','#fff',k==='Seats'?775:445,'right')});
 text(sale?'SAMPLE ONLY   /   NO PAYMENT MADE':rail?'DEMO   /   NOT VALID FOR TRAVEL':'DEMO   /   NOT VALID FOR ADMISSION',64,1235,37,'Mono','#ffbf74');
 saveCanvas(paper,'genx-'+key+'-demo.png')
}
function saveCanvas(canvas,file){
 canvas.toBlob(blob=>{
  if(!blob){notice('Unable to export this image.');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),45000);notice('PNG ready')
 },'image/png')
}
function render(){
 const focused=document.activeElement,act=focused?.dataset.act;
 body.innerHTML=({villa,rail,solar,retail,booking,fleet,...systems.views})[key](state);
 if(key==='solar')solarUpdate();
 if(key==='game')systems.after();
 if(act){
  const match=all('#px-app button:not(:disabled)').filter(n=>n.dataset.act===act&&n.dataset.index===focused.dataset.index);
  (match.find(n=>n.dataset.val===focused.dataset.val)||match[0])?.focus({preventScroll:true})
 }
 const total=body.querySelector('.px-total');if(total)say([...total.children].map(el=>el.textContent).join(', '))
}
body.oninput=e=>{
 if(key==='solar')solarUpdate();
};
body.onclick=e=>{
 const btn=e.target.closest('[data-act]');if(!btn||btn.disabled)return;
 const {act,val,index}=btn.dataset,n=Number(val);
 switch(act){
  case 'reset':
   state=memory[key]=factory[key]();break;
  case 'view':roomView.showModal();return;
  case 'light':state.lights[n]=!state.lights[n];roomUpdate();return;
  case 'temp':state.temperature+=n;break;
  case 'train':state.time=n;break;
  case 'seat':{
   const list=state.seats[state.time];
   if(list.includes(n))list.splice(list.indexOf(n),1);else{list.push(n);list.sort((a,b)=>a-b)}
   break
  }
  case 'qty':state.qty[index]+=n;break;
  case 'slot':case 'room':state[act]=n;break;
  case 'advance':state.step=(state.step+1)%3;break;
  case 'save':ticket();return;
  default:systems.act(key,state,act,n,+index);return
 }
 render();
 if(act==='advance'){drive();say(['Packed','In transit','Delivered'][state.step])}
};
select(new URLSearchParams(location.search).get('project'),false);
})();
