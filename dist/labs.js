// Only the current page's example is initialised. No sample data leaves this page.
(()=>{
 const panel=$('#hands-on');
 if(!panel)return;
 const button=$('#run-lab'),answer=$('#answer'),value=id=>Number($(id).value);
 const out=s=>{answer.textContent=s},price=n=>'Rs. '+n.toLocaleString('en-US');
 let changed=false,tries=0,result='';
 const fields=all('.experiment input,.experiment select');
 const toggle=(off,on)=>{button.textContent=changed?on:off};
 const models={
  'web-applications'(){
    out((changed?'Held for review · ':'Total · ')+price(value('#room')+value('#hour')));
    fields.forEach(el=>el.disabled=changed);
    toggle('Hold session','Release hold');
  },
  'business-systems'(){
   $('#stock').disabled=changed;
   out((60-(changed?value('#stock'):0))+' available · '+(changed?value('#stock'):0)+' reserved');
   toggle('Reserve units','Cancel reservation')
  },
  'mobile-apps'(){
   if(changed&&$('#connected').checked)result='Delivered · Proof synced';
   out(changed?result||'Delivered · Waiting to sync':'In transit · Proof pending');
   toggle('Complete delivery','Restart delivery')
  },
  'ai-automation'(){
    const i=$('#request').selectedIndex;
    const drafts=['Would you prefer Friday morning or afternoon? I can check availability.','Could you share your order reference so we can check its delivery status?','I’ll ask our billing team to check both transactions before we take further action.'];
    $('#draft').textContent=drafts[i];
    out(result||['Reschedule · Review draft','Order status · Review draft','Billing · Review draft'][i]);
    button.textContent=result?'Start again':'Approve draft';
    $('#escalate').disabled=!!result;
  },
  'cloud-integrations'(){
    out(tries+(tries===1?' attempt':' attempts')+' · '+(tries?'1 ERP record':'0 ERP records')+(tries>1?' · Duplicate ignored':''));
    button.textContent=tries?'Retry order':'Send order'
  },
  'ui-ux-design'(){
    $('#ticket').style.fontSize=value('#scale')/100+'rem';
    button.style.fontSize=value('#scale')/100+'rem';
    out(changed?'One day pass selected':'No pass selected');toggle('Select pass','Remove pass')
  },
  'iot-solutions'(){
    let high=value('#degrees')>=30,online=$('#connected').checked;
    out((high?'Fan on':'Fan off')+' · '+(online?'Cloud synced':'Local control')+' · 30°C threshold');
    button.textContent=high?'Cool greenhouse':'Simulate heatwave'
  },
  'digital-marketing'(){
    let n=value('#leads');
    out('Page B · '+(n/5).toFixed(1)+'% · '+(n===20?'Equal rates':Math.abs(n-20)+(n>20?' more':' fewer')+' leads'))
  },
  'custom-software'(){
    $('#hours').disabled=changed;
    out(price(value('#hours')*600)+(changed?' · Pending approval':' · Draft'));
    toggle('Request approval','Edit quote')
  }
 };
 const id=panel.dataset.lab;
 function update(){
   all('[data-meter]').forEach(b=>{const id=b.dataset.meter;b.textContent=value('#'+id)+({scale:'%',degrees:'°C'}[id]||'')});
   models[id]()
 }
 if(id!=='game-development'){
  fields.forEach(el=>el.oninput=()=>{if(id==='ai-automation')result='';update()});
  button.onclick=()=>{
    changed=!changed;
    if(id==='iot-solutions')$('#degrees').value=value('#degrees')>=30?'26':'32';
    if(id==='digital-marketing')$('#leads').value='35';
    if(id==='mobile-apps'&&!changed)result='';
    if(id==='ai-automation')result=result?'':'Approved · Ready for the agent';
    if(id==='cloud-integrations')tries++;
    update()
  };
  if($('#escalate'))$('#escalate').onclick=()=>{result='Escalated · Manager review';update()};
  if($('#reset-lab'))$('#reset-lab').onclick=()=>{tries=0;update()};
  update();return
 }
 const canvas=$('#course'),ctx=canvas.getContext('2d'),lanes=all('[data-lane]'),{course,draw}=window.GenXFlight;
 let elapsed=0,x=0,target=0,score=0,crossed=0,stamp=0,phase='ready',frame=0,drag=null;
 const clamp=v=>Math.min(.96,Math.max(-.96,v));
 function steer(pos){
   target=clamp(pos);
   lanes.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.lane)===Math.round(target/.64)));
   if(phase==='ready'){x=target;draw(ctx,0,x,0,0)}
 }
 function setPhase(v){
   phase=v;
   button.textContent={run:'Pause flight',ready:'Start flight',paused:'Resume flight',done:'Fly again'}[v];
   out(v==='done'?score+' of 3 gates cleared':v==='run'?'Flying · '+score+' gates cleared':v==='paused'?'Flight paused':'Ready for takeoff')
 }
 function tick(now){
   if(phase!=='run')return;
   const dt=Math.max(0,Math.min(.064,(now-stamp)/1000));stamp=now;
   elapsed+=dt;
   x+=(target-x)*(1-Math.exp(-dt*7.8));
   if(crossed<3&&elapsed>=(crossed+1)*2.5){
     const hit=Math.abs(x-course[crossed])<.295;crossed++;
     if(hit)score++;
     out('Gate '+crossed+(hit?' cleared':' missed')+' · Score '+score)
   }
   if(elapsed>=8.1)setPhase('done');
   draw(ctx,elapsed,x,(target-x)*1.6,score,phase==='done');
   if(phase==='run')frame=requestAnimationFrame(tick)
 }
 function pause(){if(phase==='run'){cancelAnimationFrame(frame);setPhase('paused')}}
 button.onclick=()=>{
   if(phase==='run')return pause();
   if(phase==='done'){elapsed=x=score=crossed=0;steer(0)}
   setPhase('run');stamp=performance.now();frame=requestAnimationFrame(tick);
   canvas.focus({preventScroll:true})
 };
 lanes.forEach(b=>b.onclick=()=>steer(.64*Number(b.dataset.lane)));
 panel.addEventListener('keydown',e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)steer(Math.max(-1,Math.min(1,Math.round(target/.64)+(e.key==='ArrowRight'?1:-1)))*.64)}
 });
 function follow(e){const r=canvas.getBoundingClientRect();steer(((e.clientX-r.left)/r.width-.5)*960/334)}
 canvas.onpointerdown=e=>{drag=e.pointerId;canvas.setPointerCapture(drag);follow(e)};
 canvas.onpointermove=e=>{if(drag===e.pointerId)follow(e)};
 canvas.onlostpointercapture=()=>drag=null;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)pause()}).observe(canvas);
 const watch=new MutationObserver(()=>{if($('dialog[open]'))pause()});
 all('dialog').forEach(d=>watch.observe(d,{attributes:true,attributeFilter:['open']}));
 steer(0);setPhase('ready')
})();
