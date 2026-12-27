/* A single camera follows native scrolling. All controls work without a wheel. */
(()=>{
 const root=document.documentElement,bar=$('#header'),home=$('.journey'),sequence=home||$('.sequence');
 const quiet=()=>root.classList.contains('still');
 const clamp=n=>Math.max(0,Math.min(1,n));
 const smooth=(a,b,x)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const css=(el,key,value)=>el.style.setProperty('--'+key,value);
 const theme=$('meta[name=theme-color]'),paper=theme.content;
 function header(light){
  if(!home)light=false;
  bar.classList.toggle('lightbar',light);
  theme.content=light?paper:'#08090a';
 }
 if(!sequence){
  const covers=all('.cover'),collection=$('.collection');
  covers.forEach((el,i)=>el.querySelector('.cover-art').style.viewTransitionName='gx-model-'+(i+1));
  const scroll=()=>{
   header(collection.getBoundingClientRect().bottom>45);
   if(quiet())return;
   for(const el of covers){
    const box=el.getBoundingClientRect();
    if(box.bottom<0||box.top>innerHeight)continue;
    const pos=clamp((innerHeight-box.top)/(innerHeight+box.height))-.5;
    css(el,'tilt',pos*19+'deg');css(el,'rise',-pos*11+'%')
   }
  };
  for(const el of covers){
   el.onpointermove=e=>{
    if(e.pointerType!=='mouse'||quiet())return;
    const b=el.getBoundingClientRect();
    css(el,'dx',((e.clientX-b.left)/b.width-.5)*19+'deg');
    css(el,'dy',((e.clientY-b.top)/b.height-.5)*-16+'deg');
   };
   el.onpointerleave=()=>{css(el,'dx','0deg');css(el,'dy','0deg')};
  }
  addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);scroll();
  return
 }
 const stage=home?$('#studio'):$('.service-pin'),model=$('.artifact'),canvas=$('.artifact canvas');
 const img=$('.artifact img'),id=Number(model.dataset.form),opening=home?$('.intro-type'):$('.print-copy');
 const copy=$('.main-net'),buttons=$('.tools'),commands=$('.commands');
 let draw=null,locked=false,travel=1,progress=0,goal=0,playing=0,first=true;
 let dragging=null,moved=false,tilt=0,turn=0,hoverX=0,hoverY=0,ax=0,ay=0,dirty=true;
 let settle=0,prev=0,time=0,request=0,last=-1,onscreen=true;
 const save=navigator.connection?.saveData;
 function queue(){
   if(!request&&!document.hidden&&!locked)request=requestAnimationFrame(paint)
 }
 function setup(){
  if(save)return;
  try{draw=Alloy.attach(canvas,id)}catch{draw=null}
  dirty=true;queue()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;model.classList.remove('gpu');queue()});
 canvas.addEventListener('webglcontextrestored',setup);
 // If WebGL is unavailable, exact offline renders of this turntable keep the
 // scroll sequence functional. Only the current model's frames are requested.
 const frames=new Map([[0,img]]),base=img.src;
 let desired=0,old=0,warming=false;
 // Warm the cache in small batches, prioritising the first transition.
 function warm(){
   if(warming||save||quiet()||draw)return;
   warming=true;
   let i=1;
   const batch=()=>{
     if(save||quiet()||!onscreen||draw){warming=false;return}
     for(let j=0;j<3&&i<36;j++)load(i++);
     if(i<36)setTimeout(batch,115)
   };
   batch()
 }
 function load(i){
   if(frames.has(i))return;
   const f=new Image();frames.set(i,f);
   f.onload=()=>{if(desired===i){img.src=f.src;old=i}};
   f.src='/assets/spin/'+id+'-'+i+'.webp'
 }
 function fallback(p){
   const f=Math.round(((p+turn/6.283+tilt/11)%1+1)%1*36)%36;
   desired=f;
   if(f!==old){
    if(f===0){img.src=base;old=0}
    else if(frames.get(f)?.naturalWidth){img.src=frames.get(f).src;old=f}
    else load(f)
   }
   if(!quiet()&&!save){
    if(f||p>0){load((f+1)%36);load((f+35)%36);warm()}
    if(!f&&p===0)img.style.transform='perspective(900px) rotateY('+ay*8+'deg) rotateX('+ax*8+'deg)';
    else img.style.transform=''
   }
 }
 function compose(p){
   const fade=home?smooth(.052,.27,p):smooth(.12,.35,p);
   const land=home?smooth(.625,.925,p):smooth(.65,.94,p);
   const panel=smooth(.23,.37,p)*(1-smooth(.51,.625,p));
   const seam=home?smooth(.535,.787,p):smooth(.32,.755,p);
   const value=(key,n)=>css(stage,key,n);
   value('wipe',(1-seam)*100+'%');value('fade',1-fade);value('pull',fade);
   value('middle',panel);value('arrive',land);value('shift',smooth(home?0:.16,.415,p));
   value('shadow',(1-fade)*.24);value('echo',smooth(.66,.89,p));
   header(!home&&quiet()?sequence.getBoundingClientRect().bottom>45:seam<.91);
   opening.inert=fade>.65;commands.inert=fade>.65;
   if(home){
     copy.inert=buttons.inert=land<.44;
     const start=p<.83;
     if(stage.hasAttribute('data-intro')!==start){
       stage.toggleAttribute('data-intro',start);
       if(!start)resizeField()
     }
   }
 }
 function measure(){
   travel=Math.max(1,sequence.offsetHeight-stage.offsetHeight);
   const res=Math.min(2,devicePixelRatio||1);
   const wide=innerWidth>740;
   const px=Math.round(Math.min(wide?1080:790,Math.max(380,Math.max(model.offsetWidth,Math.min(innerWidth*.8,innerHeight*.81))*res)));
   if(canvas.width!==px){canvas.width=canvas.height=px}
   dirty=true;track()
 }
 function track(){
   const rect=sequence.getBoundingClientRect();
   onscreen=rect.bottom>0&&rect.top<=innerHeight;
   goal=clamp(-rect.top/travel);
   if(quiet())goal=home&&goal>=.5?1:0;
   if(first||quiet()||!onscreen){progress=goal;first=false}
   if(!onscreen)compose(progress);
   queue()
 }
 function paint(stamp){
   request=0;if(locked||document.hidden||!onscreen)return;
   const still=quiet();
   if(!dirty&&stamp-prev<1000/55&&Math.abs(goal-progress)<.001){queue();return}
   const dt=Math.min(.085,(stamp-prev)/1000);prev=stamp;
   const alpha=still?1:1-Math.exp(-dt*12);
   progress=Math.abs(progress-goal)<.0006?goal:mix(progress,goal,alpha);
   if(progress!==last||dirty){compose(progress);last=progress}
   if(!still)time+=dt;
   ax=mix(ax,still?0:hoverX,alpha);ay=mix(ay,still?0:hoverY,alpha);
   let t=progress;
   if(playing){const phase=clamp((stamp-playing)/2750);t=smooth(0,1,phase);if(phase>=1)playing=0}
   const [x,y,z,zoom,gap]=Alloy.dial(id,t);
   const protect=1-.2*smooth(.15,1,Math.abs(tilt));
   const bob=still?0:Math.sin(time*1.15)*.012;
   css(model,'float',bob*70+'%');
   if(draw){
    const idle=still?0:1;
    if(draw(x+tilt+ax*.16+idle*Math.sin(time*.94)*.061,
       y+turn+ay*.26+idle*Math.sin(time*.68)*.117,z+bob,zoom*protect,gap)){
      model.classList.add('gpu')
    }
   }else fallback(t);
   dirty=false;
   if(!still)queue()
 }
 function reset(){tilt=turn=hoverX=hoverY=0;playing=0;dirty=true;queue()}
 model.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  model.setPointerCapture(e.pointerId);playing=0;moved=false;
  dragging={i:e.pointerId,x:e.clientX,y:e.clientY,u:turn,v:tilt}
 };
 stage.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return;
  if(dragging&&dragging.i===e.pointerId){
   const gain=5/Math.max(200,model.offsetWidth);
   const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
   moved=moved||Math.abs(dx)+Math.abs(dy)>4;
   turn=dragging.u-dx*gain;tilt=dragging.v+dy*gain;
   dirty=true;queue()
  }else if(!quiet()&&e.pointerType==='mouse'){
   hoverY=.5-e.clientX/innerWidth;hoverX=e.clientY/innerHeight-.5
  }
 });
 stage.onpointerleave=()=>{hoverX=hoverY=0};
 model.onpointerup=model.onpointercancel=model.onlostpointercapture=()=>{dragging=null};
 model.onkeydown=e=>{
  if(e.key==='Home'){e.preventDefault();reset()}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();playing=0;
   if(e.key==='ArrowRight')turn-=.3;
   if(e.key==='ArrowLeft')turn+=.3;
   if(e.key==='ArrowDown')tilt+=.28;
   if(e.key==='ArrowUp')tilt-=.28;
   dirty=true;queue()
  }
 };
 function play(){reset();if(!quiet()){playing=performance.now();queue()}}
 model.onclick=e=>{if(!e.detail||!moved)play()};
 if(home){
   $('#replay').onclick=play;
   const enter=()=>{
    const target=scrollY+sequence.getBoundingClientRect().top+travel;
    const focus=()=>{if(!copy.inert)copy.querySelector('h2').focus({preventScroll:true})};
    if(!quiet())window.addEventListener('scrollend',focus,{once:true});
    window.scrollTo({top:target,behavior:quiet()?'instant':'smooth'});
    if(quiet()){track();compose(progress);focus()}
   };
   $('#explore').onclick=enter;
   $('#skip').onclick=e=>{e.preventDefault();$('.pan-message.live .pan-title').setAttribute('tabindex','-1');$('.pan-message.live .pan-title').focus()};
 }else{
  const pause=$('#toggle-art'),sync=()=>{
   pause.innerHTML=icon(quiet()?'play':'pause');
   pause.setAttribute('aria-label',quiet()?'Play motion':'Pause motion')
  };
  pause.onclick=()=>{root.classList.toggle('still');dispatchEvent(new Event('motionchange'))};
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',()=>dispatchEvent(new Event('motionchange')));
  addEventListener('motionchange',sync);sync()
 }
 addEventListener('motionchange',()=>{reset();measure()});
 addEventListener('resize',measure);
 addEventListener('scroll',()=>{
   playing=0;clearTimeout(settle);track();
   if(!quiet()&&goal>0&&goal<1){
    // Leave the document where the reader stopped. Ease the title and
    // camera into a legible pose on short wheel or trackpad gestures.
    const p=goal;
    settle=setTimeout(()=>{
     if(p!==goal||dragging||quiet())return;
     goal=home?(p<.14?0:p<.646?.475:1):(p<.20?0:p<.37?.46:p<.65?p:1);queue()
    },245)
   }
 },{passive:true});
 document.addEventListener('visibilitychange',queue);
 const dialogState=()=>{locked=!!$('dialog[open]');if(!locked)queue()};
 const observer=new MutationObserver(dialogState);
 all('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
 root.classList.add('motion-ready');measure();setup();dialogState();
 if(!draw)setTimeout(warm,900);
 // Use the card artwork as the shared element during same-origin page transitions.
 if(!home)model.style.viewTransitionName='gx-model-'+id;
 new ResizeObserver(measure).observe(stage);
})();
