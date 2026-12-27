/* GenX — project scenes, map navigation and motion controls. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const quiet=()=>ui.classList.contains('still')||reduce.matches;
 const landing=$('.panorama'),map=$('.network'),layout=$('.collection');
 if(landing){
  const photos=all('.pan-photo'),slides=all('.pan-message'),cards=all('.still-card'),tabs=all('[data-shot]');
  const controls=all('[data-scene-link]'),pause=$('#scene-pause'),clock=$('.pan-window');
  let index=0,elapsed=0,hold=false,focused=false,viewable=false,paused=quiet()||navigator.connection?.saveData||false;
  let timer=0,previous=0,manual=false;
  const duration=14500;
  const banks=all('.banks button'),primary=$('#main-action'),showcase=$('#showreel'),reel=showcase.querySelector('video'),chapters=all('.reel-chapters button');
  let activeChapter=0;
  const spot=$('.spot-actions');
  spot.onpointerenter=e=>{if(e.pointerType==='mouse'){hold=true;refresh()}};
  spot.onpointerleave=()=>{hold=false;refresh()};
  function chapter(n){
   activeChapter=n;
   const info=chapters[n].dataset;
   chapters.forEach((el,i)=>el.setAttribute('aria-pressed',n===i));
   $('#reel-description').textContent=info.description;
   $('#reel-service').textContent='Explore '+chapters[n].textContent;
   $('#reel-service').href=info.route;
   reel.poster=info.asset+'.webp';reel.src=info.asset+'.mp4';
   reel.setAttribute('aria-label',chapters[n].textContent+' demo');
   reel.play().catch(()=>{})
  }
  chapters.forEach((btn,n)=>btn.onclick=()=>chapter(n));
  $('#watch-show').onclick=()=>{showcase.showModal();chapter([0,1,2,3,4,3,7,5,6,2][index])};
  showcase.onclose=()=>{reel.pause();reel.removeAttribute('src');reel.load()};
  reel.onended=()=>{if(activeChapter<chapters.length-1&&showcase.open)chapter(activeChapter+1)};
  const activateDemo=k=>{if(['retail','booking','fleet','villa','game'].includes(k))renderExample(k,true)};
  primary.onclick=()=>activateDemo(tabs[index].dataset.shot);
  banks.forEach((el,i)=>el.onclick=()=>{if(i!==Number(index>=5))show(i?5:0)});
  function refresh(){
   clearInterval(timer);
   const label=paused?'Play slideshow':'Pause slideshow';
   pause.title=label;pause.setAttribute('aria-label',label);pause.innerHTML=icon(paused?'play':'pause');
   const stopped=paused||hold||focused||document.hidden||!viewable||!!$('dialog[open]');
   clock.classList.toggle('rest',stopped);
   if(stopped)return;
   previous=performance.now();
   timer=setInterval(()=>{
    const now=performance.now();
    elapsed+=Math.min(now-previous,350);previous=now;
    if(elapsed>duration)show((index+1)%photos.length,false);
    clock.style.setProperty('--elapsed',elapsed/duration)
   },65)
  }
  function show(n,chosen=true){
   if(n===index)return;
   index=n;elapsed=0;
   clock.dataset.slide=tabs[n].dataset.shot;
   clock.classList.toggle('in-projects',n>4);
   primary.href=controls[n].getAttribute('href');
   primary.querySelector('span').textContent=controls[n].getAttribute('aria-label');
   primary.querySelector('svg').outerHTML=icon(n===3||n>=5?'play':'tiles');
   banks.forEach((el,i)=>el.setAttribute('aria-pressed',i===Number(n>=5)));
   clock.style.setProperty('--elapsed',0);
   photos.forEach((el,i)=>{
     const on=i===n;
     cards[i].hidden=(i<5)!==(n<5);
     el.classList.toggle('live',on);
     cards[i].classList.toggle('picked',on);
     tabs[i].setAttribute('aria-pressed',on);
     controls[i].tabIndex=on?0:-1;
     slides[i].classList.toggle('live',on);
     slides[i].setAttribute('aria-hidden',!on);
   });
   if(chosen){
    $('#pan-status').textContent=slides[n].textContent.trim();
    paused=true;manual=true;refresh()
   }
  }
  tabs.forEach((btn,i)=>{
   btn.onclick=()=>show(i);
   btn.onkeydown=e=>{
    const dir={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!dir)return;
    e.preventDefault();
    const next=(index+dir+tabs.length)%tabs.length;
    show(next);tabs[next].focus({preventScroll:true})
   };
   controls[i].onclick=e=>{
    if(index!==i){e.preventDefault();show(i);return}
    activateDemo(e.currentTarget.dataset.sceneLink)
   }
  });
  pause.onclick=()=>{manual=true;paused=!paused;refresh()};
  const scan=()=>{if(quiet()||!manual)paused=quiet();refresh()};
  reduce.addEventListener('change',scan);
  addEventListener('motionchange',scan);
  $(".deck").onpointerenter=e=>{if(e.pointerType==='mouse'){hold=true;refresh()}};
  $(".deck").onpointerleave=()=>{hold=false;refresh()};
  clock.onfocusin=e=>{focused=e.target!==pause;refresh()};
  clock.onfocusout=e=>{if(!clock.contains(e.relatedTarget)){focused=false;refresh()}};
  document.addEventListener('visibilitychange',refresh);
  const observer=new MutationObserver(refresh);
  all('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  new IntersectionObserver(([entry])=>{viewable=entry.intersectionRatio>.4;refresh()},{threshold:[0,.4]}).observe(landing);
  let touch;
  clock.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  clock.addEventListener('touchend',e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
   if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.6)show((index+(dx<0?1:-1)+tabs.length)%tabs.length);
   touch=null
  },{passive:true});
  const scrub=()=>{
   if(!viewable||quiet())return;
   const p=Math.max(0,Math.min(1,scrollY/landing.offsetHeight));
   clock.style.setProperty('--offset',p*11+'%');
   clock.style.setProperty('--lower',p*5+'svh')
  };
  addEventListener('scroll',scrub,{passive:true});
  landing.onpointermove=e=>{
   if(quiet()||e.pointerType!=='mouse')return;
   clock.style.setProperty('--mx',(.5-e.clientX/innerWidth)*16+'px');
   clock.style.setProperty('--my',(.5-e.clientY/innerHeight)*12+'px')
  };
  refresh();
 }
 if(map){
  const stops=all('.junction'),lanes=all('.net-board .rail'),note=$('.net-note'),initial=note.textContent;
  function illuminate(index){
   lanes.forEach((lane,j)=>lane.classList.toggle('passing',Number(lane.dataset.wire)===index));
   note.textContent=index<0?initial:stops[index].dataset.caption;
   map.classList.toggle('transmitting',index>=0)
  }
  stops.forEach((node,i)=>{
   node.onpointerenter=()=>illuminate(i);
   node.onfocus=()=>illuminate(i);
   node.onblur=node.onpointerleave=()=>illuminate(-1);
   node.querySelector('img').style.viewTransitionName='gx-model-'+(i+1)
  });
  const observe=new IntersectionObserver(([e])=>map.classList.toggle('visible',e.isIntersecting));
  observe.observe(map);
 }
 if(layout){
   const picks=all('button[data-layout]'),board=$('.hub-net'),grid=$('.covers');
   picks.forEach(btn=>btn.onclick=()=>{
    if(layout.dataset.layout===btn.dataset.layout)return;
    layout.dataset.layout=btn.dataset.layout;
    picks.forEach(n=>n.setAttribute('aria-pressed',btn===n));
    const surface=btn.dataset.layout==='grid'?grid:board;
    if(!quiet())surface.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:540,easing:'cubic-bezier(.17,.9,.2,1)'});
    dispatchEvent(new Event('scroll'))
   })
 }
 const related=all('.reel-link');
 related.forEach(btn=>{
   const select=()=>related.forEach(other=>other.classList.toggle('focus',other===btn));
   btn.onfocus=select;
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')select()}
 });
 const process=$('#process');
 if(process){
   const move=()=>{
    const r=process.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight)return;
    const amount=quiet()?1:Math.max(0,Math.min(1,(innerHeight*.76-r.top)/(r.height*.72)));
    process.style.setProperty('--draw',amount);
    [...process.querySelectorAll('article')].forEach((item,i)=>item.classList.toggle('shown',amount>i/4))
   };
   addEventListener('scroll',move,{passive:true});addEventListener('motionchange',move);addEventListener('resize',move);move()
 }
})();
