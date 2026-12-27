/* Rolling one-step model selection on local numeric input. No remote model calls. */
function forecastSales(values,compare=false){
 const average=a=>a.reduce((s,v)=>s+v,0)/a.length;
 const models=[
  ['Linear regression',a=>{
   const m=(a.length-1)/2,mu=average(a);
   const rate=a.reduce((s,v,i)=>s+(i-m)*(v-mu),0)/a.reduce((s,_,i)=>s+(i-m)**2,0);
   return Math.max(0,mu+rate*(a.length-m))
  }],
  ['Nearest neighbours',a=>{
   // Two-week lag vectors. The closest historical matches vote on the next value.
   const rows=a.slice(2).map((v,i)=>[Math.hypot(a[i]-a.at(-2),a[i+1]-a.at(-1)),v]).sort((a,b)=>a[0]-b[0]).slice(0,3);
   if(rows[0][0]===0)return average(rows.filter(r=>r[0]===0).map(r=>r[1]));
   const w=rows.map(r=>1/r[0]);return rows.reduce((s,r,i)=>s+w[i]*r[1],0)/w.reduce((s,v)=>s+v,0)
  }]
 ];
 const test=Math.min(5,Math.floor(values.length/3));
 const ranked=models.map(([name,fn])=>{
  const errors=values.slice(-test).map((v,i)=>Math.abs(v-fn(values.slice(0,values.length-test+i))));
  return {name,value:fn(values),error:average(errors),test}
 }).sort((a,b)=>a.error-b.error);
 return compare?ranked:ranked[0]
}
function projectSystems({$,all,header,segment,counter,summary,icon,number,money,notice,render,say,save}){
 const dishes=[['Pepper steak',3100],['House salad',950],['Lime soda',450]];
 const suites=[['Garden room',12500],['Ocean suite',21500],['Penthouse',38000]];
 const items=['Tea tins','Spices','Coffee'];
 const vehicles=['Van 01','Car 02','Truck 03'];
 const visitTypes=['Standard','Full','Inspection'];
 const serviceDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const displayDate=iso=>new Date(iso+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
 const beds=['Basil','Lettuce','Mint'];
 const lines=[['Line A',60,90],['Line B',72,85]];
 const sales=[[42,48,53,49,56,61,65,70],[84,46,82,45,84,46,82,45]];
 const initial={
  game:()=>({}),
  hr:()=>({person:0,leave:[12,8,10],days:[2,1,3],pending:[false,true,false]}),
  restaurant:()=>({table:0,orders:[[1,1,1],[0,2,2],[0,0,0]],phases:[0,1,0],revenue:0,bills:0}),
  hotel:()=>({room:0,stages:[0,1,2],nights:[2,3,1],revenue:0}),
  analytics:()=>({dataset:0,data:sales[0],editing:false}),
  stock:()=>({item:0,warehouse:[62,26,84],store:[4,13,8],amount:5,log:'Reorder point · 8 units'}),
  vehicles:()=>({vehicle:0,km:[45000,23800,71600],due:[45000,25000,71000],booked:[null,null,{date:serviceDate(),kind:1}],history:[[],[],[]],panel:'main',draft:null}),
  farm:()=>({bed:0,moisture:[34,58,42],target:[60,55,60],litres:[0,0,0],last:['','','']}),
  factory:()=>({line:0,hours:8,orders:[500,350],made:[0,0]}),
  clinic:()=>({desk:0,waiting:[[12,13,14],[6,7]],next:[15,8],serving:[11,5],completed:[0,0],issued:['','']})
 };
 const action=(id,text,disabled=false)=>`<button class="px-primary" data-act="${id}" ${disabled?'disabled':''}>${text}</button>`;
 const tabs=(type,labels,value)=>segment('pick',type,labels,value);
 const info=(a,b)=>`<div class="gx-line"><span>${a}</span><b>${b}</b></div>`;
 const badge=(top,value,sub)=>`<div class="gx-metric"><small>${top}</small><strong>${value}</strong><small>${sub}</small></div>`;
 const note=t=>`<small class="gx-note">${t}</small>`;
 const bars=(title,f,cap)=>`<div class="gx-bar" role="img" aria-label="${title}"><span style="width:${Math.min(100,100*f/cap)}%"></span></div>`;
 const selectKey={hr:"person",restaurant:'table',hotel:'room',stock:'item',vehicles:'vehicle',farm:'bed',factory:'line',clinic:'desk'};
 const restaurantTotal=s=>s.orders[s.table].reduce((t,n,i)=>t+n*dishes[i][1],0);
 function hr(s){
  const i=s.person,left=s.leave[i],q=s.pending[i],d=s.days[i];
  return header('Annual leave','HR demo')+tabs('Team member',['Amaya','Ravi','Nila'],i)+
   info('Available',left+' days')+bars('Leave remaining',left,14)+
   '<div class="px-row gx-dish">Days requested'+(q?'<b>'+d+'</b>':left?counter('days','days',d,1,left):'—')+'</div>'+
   summary('After approval',Math.max(left-d,0)+' days')+action('leave',q?'Approve leave':'Send request',!left)+
   note(q?'Awaiting manager approval':left?'Employee view':'No annual leave remaining')
 }
 function restaurant(s){
  const i=s.table,phase=s.phases[i],qty=s.orders[i],total=restaurantTotal(s);
  const phaseNames=['New order','In kitchen','Ready to serve','Served'];
  const ticket=dishes.map(([name,cost],j)=>`<div class="px-row gx-dish"><div>${name}<small>${money(cost)}</small></div>${phase?'× '+qty[j]:counter('dish',name,qty[j],0,12,'',j)}</div>`).join('');
  return header('Table service','Demo')+tabs('Dining table',['Table 1','Table 2','Table 3'],i)+ticket+
   summary(phaseNames[phase],money(total))+action('course',['Send to kitchen','Mark order ready','Serve table','Close bill'][phase],!total)+
   note(s.bills+(s.bills===1?' bill closed · ':' bills closed · ')+money(s.revenue)+' collected')
 }
 function hotel(s){
  const i=s.room,[name,rate]=suites[i],stage=s.stages[i],n=s.nights[i];
  const occupancy=s.stages.filter(n=>n===2).length;
  return header('Front desk','Demo')+tabs('Hotel room',['101','202','303'],i)+
   `<div class="gx-record"><small>${['Available','Reserved','Checked in','Cleaning'][stage]}</small><b>${name}</b><small>${money(rate)} per night</small></div>`+
   `<div class="px-row gx-dish">Nights ${stage?'× '+n:counter('nights','nights',n,1,30)}</div>`+
   summary(stage===3?'Paid at checkout':'Stay total',money(n*rate))+
   action('stay',['Reserve room','Check in','Check out','Finish cleaning'][stage])+note(occupancy+' of 3 rooms occupied · '+money(s.revenue)+' paid')
 }
 function stock(s){
  const i=s.item,w=s.warehouse[i],q=s.store[i],v=s.amount;
  return header('Inventory','Demo')+tabs('Stock item',items,i)+
   `<div class="gx-split">${badge('Warehouse',w,'units')}${badge('Shop',q,q<=8?'Low stock':'In stock')}</div>`+
   `<div class="px-row gx-dish">Units ${counter('amount','units',v,1,20)}</div>`+
   `<div class="gx-pair"><button data-act="receive">Receive ${v}</button><button data-act="sell" ${q<v?'disabled':''}>Sell ${v}</button></div>`+
   action('transfer','Move '+v+' to shop',w<v)+note(s.log)
 }
 function garage(s){
  const i=s.vehicle,km=s.km[i],delta=s.due[i]-km,service=s.booked[i],list=s.history[i];
  const status=delta<=0?delta===0?'Service due now':number(-delta)+' km overdue':number(delta)+' km to service';
  const head=header('Maintenance','Sample fleet')+tabs('Vehicle',vehicles,i);
  if(s.panel==='plan')return head+
   `<label for="gx-date" class="gx-date">Workshop date</label><input type="date" id="gx-date" required min="${serviceDate()}" max="9999-12-31" value="${s.draft.date}"><div class="gx-date">Service type</div>`+
   segment('kind','Type of service',visitTypes,s.draft.kind)+action('confirmVisit','Confirm appointment')+'<button data-act="back" class="gx-back">Cancel</button>';
  if(s.panel==='history')return head+'<div class="gx-record"><b>Service history</b></div>'+
   `<div class="gx-ledger">${list.length?list.slice().reverse().map(v=>`<div class="gx-line"><span>${visitTypes[v.kind]}<small>${displayDate(v.date)}</small></span><b>${number(v.km)} km</b></div>`).join(''):note('No completed visits for this vehicle.')}</div>`+
   action('back','Back to vehicle');
  return head+
   badge('Odometer',number(km)+' km',status)+bars('Service interval used',Math.max(0,5000-delta),5000)+
   info('Service at',number(s.due[i])+' km')+
   `<div class="gx-pair"><button data-act="trip">Log 500 km trip</button><button data-act="history">History (${list.length})</button></div>`+
   action('service',service?'Complete service':'Schedule service')+
   (service?`<button data-act="reschedule" class="gx-back">${visitTypes[service.kind]} · ${displayDate(service.date)} · Edit</button>`:note(list.length?'Last service at '+number(list.at(-1).km)+' km':'No workshop visit scheduled'))
 }
 function farm(s){
  const i=s.bed,moisture=s.moisture[i],target=s.target[i];
  return header('Irrigation','Simulation')+tabs('Plant bed',beds,i)+
   `<div class="gx-split">${badge('Moisture',moisture+'%',moisture<target?'Pump needed':'Target met')}${badge('Water used',number(s.litres[i])+' L','This bed')}</div>`+
   bars('Moisture',moisture,100)+`<div class="px-row gx-dish">Target ${counter('target','target moisture',target,20,90,'%')}</div>`+
   action('cycle','Run hourly cycle')+note(s.last[i]||'Simulated loss of 4 percentage points per hour')
 }
 function capacity(s){const [,rate,eff]=lines[s.line];return Math.floor(s.hours*rate*eff/100)}
 function production(s){
  const i=s.line,[name,rate,eff]=lines[i],due=s.orders[i]-s.made[i],cap=capacity(s),expected=Math.min(due,cap);
  return header('Shift planner','Demo')+tabs('Assembly line',lines.map(l=>l[0]),i)+
   info('Order progress',s.made[i]+' / '+s.orders[i])+bars('Order progress',s.made[i],s.orders[i])+
   `<div class="px-row gx-dish">Shift hours ${counter('hours','shift hours',s.hours,1,12)}</div>`+
   info('Rate',rate+' units/h · '+eff+'%')+summary('Expected output',expected+' units')+
   action('produce',due?'Run shift':'Order complete',!due)+note('After shift · '+(due-expected)+' units remaining')
 }
 const token=(i,n)=>n?'AB'[i]+'–'+String(n).padStart(3,'0'):'Idle';
 function clinic(s){
  const i=s.desk,list=s.waiting[i];
  return header('Reception','Simulation')+tabs('Reception desk',['Desk A','Desk B'],i)+
   `<div class="gx-split">${badge('Serving',token(i,s.serving[i]),s.completed[i]+' completed')}${badge('Waiting',list.length,'Est. '+(list.length+(s.serving[i]?1:0))*10+' min for new arrivals')}</div>`+
   info('Up next',token(i,list[0]))+`<button class="gx-secondary" data-act="token" ${list.length>=12?'disabled':''}>${list.length===12?'Queue full':'Issue ticket'}</button>`+
   action('call',s.serving[i]?(list.length?'Finish & call next':'Finish visit'):'Call next',!list.length&&!s.serving[i])+
   note((s.issued[i]?'Last ticket '+s.issued[i]+' · ':'')+'10 min per visit')
 }
 function analytics(s){
  const title=header('Sales forecast','Local ML');
  if(s.editing)return title+`<label for="gx-data">Weekly sales in units</label><textarea id="gx-data" rows="4" maxlength="700" spellcheck="false">${s.data.join(', ')}</textarea>
  <small>Paste 6–52 whole numbers, oldest first. Use commas, spaces or line breaks.</small>
  <div class="gx-error" role="alert" id="gx-error"></div>${action('fit','Train & forecast')}<button class="gx-secondary" data-act="cancel">Cancel</button>`;
  const a=s.data,{name,value,error,test}=forecastSales(a),prediction=Math.round(value),series=[...a,prediction],max=Math.max(1,...series);
  const pts=series.map((v,i)=>[6+308*i/(series.length-1),90-82*v/max]);
  const change=prediction-a.at(-1);
  const trend=change===0?'Level with last week':number(Math.abs(change))+' '+(Math.abs(change)===1?'unit':'units')+(change>0?' above':' below')+' last week';
  const p=pts.at(-1),line=pts.slice(0,-1).map(pair=>pair.join(',')).join(' ');
  return title+segment('series','Sales data',['Growth','Seasonal','My data'],s.dataset)+
   `<div class="gx-forecast"><div>Next week</div><strong>${number(prediction)} units</strong></div><small class="gx-trend">${trend}</small>
   <svg class="gx-chart" viewBox="0 0 320 100" role="img" aria-label="Previous ${a.length} weeks of sales, followed by the forecast of ${prediction} units">
   <defs><linearGradient id="gx-shade" x2="0" y2="1"><stop stop-color="var(--hue)" stop-opacity=".45"/><stop offset="1" stop-color="var(--hue)" stop-opacity="0"/></linearGradient></defs>
   <path d="M6 90 H314 M6 49 H314 M6 8 H314" stroke="#ffffff24"/>
   <polygon points="6,94 ${line} ${pts.at(-2)[0]},94" fill="url(#gx-shade)"/>
   <polyline class="gx-curve" stroke-width="2.6" stroke-linejoin="round" points="${line}" fill="none" stroke="var(--hue)" pathLength="1"/>
   <path d="M${pts.at(-2).join(' ')} L${p.join(' ')}" stroke="#fff" stroke-dasharray="4 4" stroke-width="2.5"/>
   <circle cx="${p[0]}" cy="${p[1]}" r="5" fill="white"/></svg>`+
   info('Model',name)+note('Average error on the last '+test+' weeks · '+number(error)+' units')+
   `<div class="gx-pair"><button data-act="edit">Edit data</button><button data-act="csv">${save}Save CSV</button></div>`
 }
 function csv(s){
  const f=forecastSales(s.data);
  const rows=['Week,Actual units,Forecast units',...s.data.map((v,i)=>(i+1)+','+v+','),(s.data.length+1)+',,'+Math.round(f.value)];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv'}));a.download='genx-weekly-forecast.csv';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);notice('Forecast CSV ready')
 }
 const race=Tide.bind({$,all,icon});
 function game(){
  return `<div class="px-row px-head"><strong>Game development</strong><small>30 seconds</small></div>
   <button class="gx-preview" data-act="play" aria-label="Race on the ocean course"><canvas width="720" height="405" id="gx-screen"></canvas></button>`+
   info('Personal best','<span id="gx-best">'+race.best()+' pts</span>')+
   action('play',icon('play')+'Play Tide Rush')+note('20 gates · Chain hits for bonus points')
 }
 function act(key,s,id,n,index){
  const field=selectKey[key],i=s[field];
  switch(id){
   case 'days':s.days[i]+=n;break;
   case 'leave':
    if(s.pending[i]){s.leave[i]-=s.days[i];s.days[i]=1}
    s.pending[i]=!s.pending[i];break;
   case 'play':race.open();return;
   case 'pick':s[field]=n;if(key==='vehicles')s.panel='main';if(key==='stock')s.log='Reorder point · 8 units';break;
   case 'dish':s.orders[i][index]+=n;break;
   case 'course':if(++s.phases[i]===4){s.bills++;s.revenue+=restaurantTotal(s);s.phases[i]=0;s.orders[i].fill(0)}break;
   case 'nights':s.nights[i]+=n;break;
   case 'stay':
    if(s.stages[i]===2)s.revenue+=suites[i][1]*s.nights[i];
    s.stages[i]=(s.stages[i]+1)%4;if(!s.stages[i])s.nights[i]=1;break;
   case 'amount':s.amount+=n;break;
   case 'receive':s.warehouse[i]+=s.amount;s.log='Received '+s.amount+' at warehouse';break;
   case 'sell':if(s.store[i]>=s.amount){s.store[i]-=s.amount;s.log='Sold '+s.amount+' from shop'}break;
   case 'transfer':if(s.warehouse[i]>=s.amount){s.store[i]+=s.amount;s.warehouse[i]-=s.amount;s.log='Transferred '+s.amount+' to shop'}break;
   case 'trip':s.km[i]+=500;break;
   case 'service':
    if(s.booked[i]){
     s.history[i].push({...s.booked[i],km:s.km[i]});if(s.booked[i].kind!==2)s.due[i]=s.km[i]+5000;
     s.booked[i]=null;break
    }
    s.draft={kind:0,date:serviceDate()};s.panel='plan';break;
   case 'reschedule':s.draft={...s.booked[i]};s.panel='plan';break;
   case 'kind':s.draft.kind=n;s.draft.date=$('#gx-date').value;break;
   case 'confirmVisit':
    if(!$('#gx-date').reportValidity())return;
    s.booked[i]={date:$('#gx-date').value,kind:s.draft.kind};s.panel='main';break;
   case 'history':s.panel='history';break;
   case 'back':s.panel='main';break;
   case 'target':s.target[i]=Math.max(20,Math.min(90,s.target[i]+n*5));break;
   case 'cycle':{
    const moisture=Math.max(0,s.moisture[i]-4),gain=Math.max(0,Math.min(15,s.target[i]-moisture));
    s.moisture[i]=moisture+gain;s.litres[i]+=gain*.2;s.last[i]=gain?'Pump ran · '+number(gain*.2)+' L delivered':'Pump stayed off · No water used';break
   }
   case 'hours':s.hours+=n;break;
   case 'produce':s.made[i]=Math.min(s.made[i]+capacity(s),s.orders[i]);break;
   case 'token':s.waiting[i].push(s.next[i]);s.issued[i]=token(i,s.next[i]++);break;
   case 'call':if(s.serving[i])s.completed[i]++;s.serving[i]=s.waiting[i].shift()||0;break;
   case 'series':
    if(n===2){s.editing=true;if(s.custom)s.data=s.custom.slice()}
    else{s.dataset=n;s.data=sales[n]}
    break;
   case 'edit':s.editing=true;break;
   case 'fit':{
    const input=$('#gx-data').value.trim(),data=input.split(/[\s,]+/);
    if(!/^[\d\s,]+$/.test(input)||/,\s*,|^,|,$/.test(input)||data.length<6||data.length>52||!data.every(v=>/^\d{1,7}$/.test(v))){
     $('#gx-error').textContent='Enter 6–52 values from 0 to 9,999,999. Check for missing weeks.';return
    }
    s.custom=s.data=data.map(Number);s.dataset=2;s.editing=false;break
   }
   case 'cancel':s.editing=false;s.data=s.dataset===2?s.custom:sales[s.dataset];break;
   case 'csv':csv(s);return;
   default:return
  }
  render();if(s.editing)$('#gx-data').focus({preventScroll:true});
  else say($('#px-app').innerText.replaceAll('\n',' '))
 }
 return {initial,views:{game,hr,restaurant,hotel,stock,vehicles:garage,farm,factory:production,clinic,analytics},act,after:()=>race.preview($('#gx-screen'))}
}
if(typeof module!=='undefined')module.exports={forecastSales,projectSystems};
