/* Independent, local particle renderer. Every star lives in model space.
   Both the keyboard and pointer controls turn the same 3D camera. */
(()=>{
 'use strict';
 const root=document.documentElement,el=s=>document.querySelector(s);
 const quiet=()=>root.classList.contains('still');
 const tau=2*Math.PI, {sin,cos,pow,abs,min,max}=Math;
 const clamp=x=>min(1,max(0,x)),smooth=(a,b,x)=>{const p=clamp((x-a)/(b-a));return p*p*(3-2*p)};
 const mix=(a,b,t)=>a+(b-a)*t;
 let seed=171532;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
 const normal=()=>rand()+rand()+rand()-1.5;
 const fadeColor=(rgb,a)=>'rgba('+rgb+','+a+')';
 // Reuse small, pre-rendered point spread functions instead of making a gradient per star.
 function brush(rgb,flare=false){
   const c=document.createElement('canvas'),sz=flare?144:48;
   c.width=c.height=sz;
   const g=c.getContext('2d'),h=sz/2;
   const halo=g.createRadialGradient(h,h,0,h,h,h);
   for(const [offset,alpha] of [[0,1],[.07,1],[.13,.89],[.2,.46],[.32,.16],[.55,.058],[1,0]])
     halo.addColorStop(offset,fadeColor(offset<.08&&flare?'255,255,255':rgb,alpha));
   g.fillStyle=halo;g.fillRect(0,0,sz,sz);
   if(flare){
     g.globalCompositeOperation='lighter';
     g.translate(h,h);
     for(let i=0;i<2;i++){
       const k=g.createLinearGradient(-h,0,h,0);k.addColorStop(0,fadeColor(rgb,0));k.addColorStop(.5,fadeColor(rgb,.96));k.addColorStop(1,fadeColor(rgb,0));
       g.fillStyle=k;g.beginPath();g.moveTo(-h,0);g.lineTo(0,-2.3);g.lineTo(h,0);g.lineTo(0,2.3);g.fill();
       g.rotate(Math.PI/2);g.scale(.88,.75)
     }
   }
   return c;
 }
 const palette=['200,255,46','244,255,182','188,227,255','255,255,255','226,255,127','255,219,157'];
 const paint=palette.map(rgb=>brush(rgb)),sparks=palette.map(rgb=>brush(rgb,true));
 const haze=document.createElement('canvas');haze.width=haze.height=160;
 const hazeCtx=haze.getContext('2d'),air=hazeCtx.createRadialGradient(80,80,0,80,80,80);
 air.addColorStop(0,'#f6ffd2');air.addColorStop(.22,'#c7ff6f6e');air.addColorStop(.52,'#b9f34722');air.addColorStop(1,'#a3e6ab00');hazeCtx.fillStyle=air;hazeCtx.fillRect(0,0,160,160);
 function pathSampler(paths){
   const parts=[];let total=0;
   for(const chain of paths){
     for(let j=1;j<chain.length;j++){
       const a=chain[j-1],b=chain[j],size=Math.hypot(b[0]-a[0],b[1]-a[1],(b[2]||0)-(a[2]||0));
       if(size>0){parts.push({a,b,start:total,size});total+=size}
     }
   }
   return u=>{
     const v=u*total;
     const part=parts.find(s=>v<=s.start+s.size)||parts[parts.length-1],{a,b}=part;
     const f=(v-part.start)/part.size;
     return [mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2]||0,b[2]||0,f)]
   }
 }
 function outline(points){return points.concat([points[0]])}
 const boxes=(x,y,z=0,r=.065)=>{
   const points=[];
   [[x-r,y-r],[-x+r,y-r],[-x+r,-y+r],[x-r,-y+r]].forEach(([cx,cy],i)=>{
    for(let j=0;j<=7;j++){const t=(i+j/7)*tau/4;points.push([cx+r*cos(t),cy+r*sin(t),z])}
   });return outline(points)
 };
 const ring=(a,b,f)=>Array.from({length:97},(_,i)=>f(a+(b-a)*i/96));
 const shapes=[
  pathSampler([boxes(.93,.61),[[-.93,-.41],[.93,-.41]],[[-.81,-.51],[-.78,-.51]],[[-.68,-.51],[-.65,-.51]],[[-.55,-.51],[-.52,-.51]],
   [[-.24,-.11,.04],[-.47,.10,.04],[-.24,.31,.04]],[[.24,-.11,.04],[.47,.10,.04],[.24,.31,.04]],[[.087,-.19,.045],[-.087,.39,.045]]]),
  pathSampler([boxes(.446,.869,.07,.12),boxes(.446,.869,-.07,.12),[[-.12,-.755,.07],[.12,-.755,.07]],[[-.14,.74,.07],[.14,.74,.07]],boxes(.162,.162,.084,.038)]),
  pathSampler([-.36,0,.36].map(offset=>outline([[-.98,offset,0],[0,offset-.36,-.65],[.98,offset,0],[0,offset+.36,.65]]))),
  pathSampler(Array.from({length:4},(_,i)=>ring(0,tau,t=>{const a=i*tau/8;return [.94*cos(t)*cos(a)-.32*sin(t)*sin(a),.94*cos(t)*sin(a)+.32*sin(t)*cos(a),sin(t)*.47]}))),
  pathSampler([[[-.60,.52],...ring(1.57,4.75,t=>[-.61+.34*cos(t),.18+.34*sin(t)]),...ring(-3.05,-.20,t=>[-.065+.551*cos(t),-.096+.52*sin(t)]),...ring(-1.89,1.57,t=>[.588+.38*cos(t),.14+.38*sin(t)]),[-.60,.52]]]),
  pathSampler([boxes(.88,.68),[[-.88,-.44],[.88,-.44]],[[-.38,-.44],[-.38,.68]],[[.06,-.18,.06],[.64,.06,.06],[.37,.16,.06],[.59,.42,.06],[.48,.5,.06],[.25,.24,.06],[.13,.41,.06],[.06,-.18,.06]]]),
  pathSampler([boxes(.71,.71),...[-1,1].flatMap(k=>[-.46,-.23,0,.23,.46].flatMap(t=>[[[t,k*.71],[t,k*.87]],[[k*.71,t],[k*.87,t]]])),...[.14,.32,.51].map(r=>ring(-1,1,t=>[r*sin(t),.22-r*cos(t),.05]))]),
  pathSampler([outline([[-.98,.52],[-.81,-.43],[-.57,-.58],[.57,-.58],[.81,-.43],[.98,.52],[.74,.63],[.36,.22],[-.36,.22],[-.74,.63]]),[[-.68,-.12],[-.24,-.12]],[[-.46,-.34],[-.46,.1]],...[0,1,2,3].map(j=>ring(0,tau,t=>[.46+.19*sin(j*tau/4)+.075*sin(t),-.12+.19*cos(j*tau/4)+.075*cos(t)]))]),
  pathSampler([outline([[-.82,-.46],[-.34,-.46],[.52,-.86],[.52,.46],[-.34,.06],[-.82,.06]]),outline([[-.69,.06],[-.37,.06],[-.17,.74],[-.48,.74]]),...[-1,0,1].map(k=>[[.65,-.2+k*.21],[.95,-.2+k*.39]])]),
  pathSampler([-1,1].flatMap(x=>[-1,1].map(y=>boxes(.34,.34,x*y*.18).map(([u,v,z])=>[u+x*.41,v+y*.41,z]))))
 ];
 const loop=u=>{const a=u*tau;return [1.17*cos(a),.515*sin(2*a),.32*sin(a)]};
 function makePoint(i,type){
   const u=rand(),kind=rand(),b=rand();
   const phase=rand()*tau,flow=rand(),spread=pow(i%37/36,4);
   let loc,amount,depth,colour,flare;
   loc=type==='loop'?loop(u):shapes[0](u);
   amount=.018+.084*spread;depth=.062;
   const v=rand();colour=v<.30?0:v<.47?4:v<.66?1:v<.80?2:v<.956?3:5;
   flare=b>.991;
   if(flare&&colour===0)colour=1;
   return {u,phase,flow,loc,ox:normal()*amount,oy:normal()*amount,oz:normal()*depth,
     light:.24+rand()*.65,size:.62+1.21*rand()+pow(b,9)*4.4+(flare?1.65:0),colour,flare,
     launch:rand(),spiral:tau*rand(),dist:rand()*.84+1.07,speed:rand()*.9+.7}
 }
 let dirty=true,changed=true,queued=0,tPrev=0,hidden=false;
 const sceneList=[];
 function invalidate(){dirty=true;start()}
 function start(){if(!queued&&!document.hidden&&!hidden)queued=requestAnimationFrame(tick)}
 class Scene{
   constructor(id,type,count){
    this.canvas=el(id);this.surface=this.canvas.parentNode;this.type=type;
    this.ctx=this.canvas.getContext('2d',{alpha:true});
    this.live=false;this.w=0;this.h=0;this.yaw=this.pitch=this.vx=this.vy=0;
    this.atX=this.atY=this.hoverX=this.hoverY=0;
    this.active=-1;this.t=0;this.play=2.7;this.morphTime=0;this.selected=0;
    this.points=Array.from({length:count},(_,i)=>makePoint(i,type));
    this.bind();sceneList.push(this);
    new ResizeObserver(()=>{changed=true;invalidate()}).observe(this.surface);
    new IntersectionObserver(([e])=>{this.live=e.isIntersecting;invalidate()},{rootMargin:'55px'}).observe(this.surface);
   }
   dimensions(){
    const {width:w,height:h}=this.surface.getBoundingClientRect();
    if(!w||!h)return;
    const res=min(devicePixelRatio||1,w<640?1.75:1.45);
    this.w=w;this.h=h;
    if(this.canvas.width!==Math.round(w*res)||this.canvas.height!==Math.round(h*res)){
     this.canvas.width=Math.round(w*res);this.canvas.height=Math.round(h*res);
     this.ctx.setTransform(res,0,0,res,0,0)
    }
   }
   reset(replay=false){
    this.yaw=this.pitch=this.vx=this.vy=this.atX=this.atY=this.hoverX=this.hoverY=0;
    if(replay)this.play=0;
    invalidate()
   }
   bind(){
    const btn=this.surface;
    btn.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     btn.setPointerCapture(e.pointerId);this.active=e.pointerId;
     this.px=e.clientX;this.py=e.clientY;this.last=e.timeStamp;this.vx=this.vy=0
    });
    btn.addEventListener('pointermove',e=>{
     if(!e.isPrimary)return;
     if(this.active===e.pointerId){
      const dx=(e.clientX-this.px)*4.2/min(this.w,this.h),dy=(e.clientY-this.py)*3.6/min(this.w,this.h);
      const ms=max(10,e.timeStamp-this.last);
      this.yaw+=dx;this.pitch-=dy;
      this.vx=dx*600/ms;this.vy=-dy*600/ms;
      this.last=e.timeStamp;this.px=e.clientX;this.py=e.clientY;this.play=3;invalidate()
     }else if(!quiet()&&e.pointerType!=='touch'){
      const rect=btn.getBoundingClientRect();
      this.atX=(e.clientX-rect.left)/this.w-.5;this.atY=(e.clientY-rect.top)/this.h-.5;
     }
    });
    const up=e=>{
     if(this.active!==e.pointerId)return;
     this.active=-1;
     if(quiet()||e.timeStamp-this.last>80||e.type==='pointercancel')this.vx=this.vy=0;
     invalidate()
    };
    ['pointercancel','pointerup','lostpointercapture'].forEach(s=>btn.addEventListener(s,up));
    btn.addEventListener('pointerleave',()=>{this.atX=this.atY=0});
    btn.addEventListener('keydown',e=>{
     const turn={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
     if(turn){e.preventDefault();this.play=3;this.yaw+=turn[0]*.24;this.pitch+=turn[1]*.24;this.vx=this.vy=0;invalidate()}
     if(e.key==='Home'){e.preventDefault();this.reset()}
    });
    btn.addEventListener('click',e=>{if(e.detail===0)this.reset(!quiet())});
    btn.addEventListener('dblclick',()=>this.reset())
   }
   select(index){
    if(this.selected===index)return;
    this.selected=index;this.morphTime=quiet()?1:0;
    for(const p of this.points){
     p.from=p.loc.slice();
     p.to=shapes[index](p.u);
     if(quiet())p.loc=p.to.slice()
    }
    this.reset()
   }
   render(dt){
    const {ctx:g,w,h,points}=this,inf=this.type==='loop';
    if(!w||!h||!this.live)return;
    this.t+=dt;this.play+=dt;
    const t=this.t,still=quiet();
    if(this.active<0&&!still){
     this.yaw+=min(3,max(-3,this.vx))*dt;this.pitch+=min(3,max(-3,this.vy))*dt;
     this.vx*=Math.exp(-5.2*dt);this.vy*=Math.exp(-5.2*dt)
    }
    this.hoverX+=(this.atX-this.hoverX)*min(1,dt*5.3);
    this.hoverY+=(this.atY-this.hoverY)*min(1,dt*5.3);
    const yaw=this.yaw+.31*sin(t*.52)+this.hoverX*.37;
    const pitch=this.pitch+.129*cos(t*.71)+this.hoverY*.24;
    const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
    const radius=min(w*(inf?.344:.445),h*(inf?.71:.465)),midX=w/2,midY=h/2;
    const scale=min(1.32,max(.39,pow(radius/322,.71)));
    g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
    const blending=this.morphTime<1&&this.type==='service';
    if(blending)this.morphTime=still?1:min(1,this.morphTime+dt*1.15);
    const n=points.length;
    const sweep=(t*.093)%1;
    for(let i=0;i<n;i++){
     const p=points[i];
     if(blending&&p.from){
      const f=smooth(p.launch*.21,.75+p.launch*.23,this.morphTime);
      for(let j=0;j<3;j++)p.loc[j]=mix(p.from[j],p.to[j],f);
     }
     let [x,y,z]=p.loc;
     if(inf){
      const phi=p.u*tau+t*.26;x=1.17*cos(phi);y=.515*sin(2*phi);z=.32*sin(phi)
     }
     const oscillation=sin(p.phase+t*p.speed),spark=cos(p.phase+t*p.speed*.67);
     x+=p.ox+oscillation*.006;y+=p.oy+spark*.005;z+=p.oz+oscillation*.019;
     const rotX=x*ca+z*sa,z1=z*ca-x*sa;
     const rotY=y*cb-z1*sb,depth=y*sb+z1*cb;
     const perspective=3.85/(3.85-depth);
     const xx=midX+rotX*radius*perspective,yy=midY+rotY*radius*perspective;
     if(xx< -32||xx>w+32||yy< -32||yy>h+32)continue;
     const offset=abs(p.u-sweep);
     const pulse=max(0,1-min(offset,1-offset)*29);
     const scint=.78+.22*oscillation;
     const size=scale*perspective*p.size*(scint+pulse*.34);
     const alpha=clamp(p.light*(1.05+depth*.45+pulse*.54)*(.8+.2*spark));
     if(p.flare){
       g.globalAlpha=.115*alpha;let fog=size*14;
       g.drawImage(haze,xx-fog/2,yy-fog/2,fog,fog)
     }
     g.globalAlpha=alpha;
     const width=size*5.6;
     g.drawImage(p.flare?sparks[p.colour]:paint[p.colour],xx-width/2,yy-width/2,width,width)
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
   }
 }
 const illustration=new Scene('#serviceArt','service',2350);
 new Scene('#aboutArt','loop',1800);
 const details=[...document.querySelectorAll('.listing details')];
 details.forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open)illustration.select(Number(d.dataset.shape))}));
 illustration.select(Number(details[0].dataset.shape));
 function tick(now){
  queued=0;
  if(hidden||document.hidden)return;
  if(changed){sceneList.forEach(s=>s.dimensions());changed=false}
  const elapsed=now-tPrev;
  if(!dirty&&elapsed<1000/52){start();return}
  const dt=quiet()?0:min(.065,elapsed/1000);
  dirty=false;tPrev=now;
  for(const scene of sceneList)if(scene.live)scene.render(dt);
  if(!quiet()&&sceneList.some(s=>s.live))start()
 }
 window.addEventListener('motionchange',invalidate);
 window.addEventListener('resize',()=>{changed=true;invalidate()});
 document.addEventListener('visibilitychange',invalidate);
 const syncDialogs=()=>{hidden=!!document.querySelector('dialog[open]');if(!hidden)invalidate()};
 const observer=new MutationObserver(syncDialogs);
 document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
 syncDialogs();
})();
