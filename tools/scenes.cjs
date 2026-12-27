/* Shared visual navigation for the homepage, catalogue and detail pages. */
module.exports=(catalog,esc,route)=>{
 const scenes=[
  ['technology','GenX','layers','Software, AI','and IoT','We build software, mobile apps and games. We also connect devices and run digital marketing campaigns.','/services/','Explore services'],
  ['intelligence','AI','spark','AI for your','team','Turn a customer message into a draft reply. Your team decides what to send.','/services/ai-automation/','Explore AI solutions'],
  ['devices','IoT','sensor','Connected','devices','See what your equipment is doing and let local controls respond, even when the network drops.','/services/iot-solutions/','Explore IoT solutions'],
  ['play','Games','game','Games for','web & mobile','Race a speedboat, blast asteroids or challenge the computer at air hockey. Choose from five original games.','/projects/game/','Play 5 games'],
  ['launch','Marketing','speaker','Digital','marketing','Launch a product with search, social and paid campaigns. Follow each enquiry through to a sale.','/services/digital-marketing/','Explore marketing'],
  ['game','Tide Rush','game','Race the','waves','Steer a speedboat through the glowing gates in Tide Rush, our 30-second racing game.','#projects','Play Tide Rush'],
  ['retail','Retail','box','From shelf','to sale','Connect your checkout and inventory so every sale updates the stock count.','#projects','Try retail demo'],
  ['fleet','Logistics','truck','From dispatch','to doorstep','Give drivers and dispatchers a shared view of every delivery.','#projects','Try logistics demo'],
  ['booking','Booking','calendar','A seat for','every guest','Let guests choose a room, find a time and see the price before they book.','#projects','Try booking demo'],
  ['villa','Villa','sensor','Control your','villa','Control the lights and set the temperature from one smart home dashboard.','#projects','Try smart villa']
 ];
 const hero=`<section class="panorama" aria-label="GenX services and project concepts" aria-roledescription="carousel">
  <div class="pan-window" data-slide="technology">
   <div class="pan-photos" aria-hidden="true">${scenes.map(([key],i)=>`<img class="pan-photo${i?'':' live'}" src="/assets/${['villa','game'].includes(key)?'projects':'stories'}/${key}.webp" alt="" width="${i&&i!==5&&key!=='villa'?833:1672}" height="${i&&i!==5&&key!=='villa'?467:941}" ${i?'fetchpriority="low"':'fetchpriority="high"'}>`).join('')}</div>
   <div class="pan-copy">
    ${scenes.map(([key,name,icon,line,end,intro],i)=>`<div class="pan-message${i?'':' live'}" id="scene-${key}" ${i?'aria-hidden="true"':''}>
     <${i?'div':'h1'} class="pan-title"${i?' role="heading" aria-level="1"':''}><span><b>${esc(line)}</b></span> <span><b>${esc(end)}<i>.</i></b></span></${i?'div':'h1'}>
     <p>${esc(intro)}</p>
    </div>`).join('')}
   </div>
   <div class="pan-bottom">
    <div class="pan-buttons">
     <button class="circle" id="scene-pause" aria-label="Pause slideshow"><i data-i="pause"></i></button>
     <a class="scroll" href="#identity"><span class="mouse"></span>Scroll to explore</a>
    </div>
    <div class="deck">
     <div class="banks" role="group" aria-label="Slideshow collection"><button aria-pressed="true">Solutions</button><button aria-pressed="false">Projects</button></div>
     <div class="stills" role="group" aria-label="Choose a scene">${scenes.map(([key,name,icon,line,end,intro,href,cta],i)=>`
     <div class="still-card${i?'':' picked'}" ${i>4?'hidden':''}>
      <button class="choose-shot" data-shot="${key}" aria-label="Show ${name} scene" aria-controls="scene-${key}" aria-pressed="${i===0}">
       <img src="/assets/${['villa','game'].includes(key)?'projects':'stories'}/${key}.webp" alt="" width="150" height="150" fetchpriority="low">
       <span><i data-i="${icon}"></i>${name}</span>
      </button>
      <div class="still-info"><span><i data-i="${icon}"></i>${name}</span>
       <a href="${href}" data-scene-link="${key}" aria-label="${esc(cta)}" ${i?'tabindex="-1"':''}>${i===0?'Services':i===3?'Play':i===5?'Play':i>5?'Try demo':'Explore'} <i data-i="${i===3||i>=5?'play':'tiles'}"></i></a></div>
      <div class="clock" aria-hidden="true"></div>
     </div>`).join('')}
     </div>
    </div>
   </div>
   <div class="spot-actions"><a id="main-action" class="btn solid" href="/services/"><i data-i="tiles"></i><span>Explore services</span></a><button class="watch-show" id="watch-show"><span><i data-i="play"></i></span>Showreel</button></div>
   <div id="pan-status" class="sr" role="status"></div>
  </div>
 </section>
 <dialog id="showreel" aria-label="GenX showreel">
  <div class="dlg-content"><div class="dlg-bar"><h2>GenX showreel</h2><button data-close class="circle" aria-label="Close showreel"><i data-i="x"></i></button></div>
   <div class="film-body">
    <div class="reel-stage"><video controls muted playsinline src="/media/custom-software.mp4" poster="/media/custom-software.webp" preload="none" aria-label="Selected demonstration" aria-describedby="reel-description" width="1280" height="960"></video><p id="reel-description"></p><a href="/services/" id="reel-service">Explore service</a></div>
    <div class="reel-chapters" role="group" aria-label="Select a demo">${[9,3,6,7,8,1,0,2,4,5].map(i=>`<button data-asset="/media/${catalog[i].id}" data-description="${esc(catalog[i].summary)}" data-route="${route(catalog[i])}"><i data-i="${catalog[i].icon}"></i>${esc(catalog[i].name)}</button>`).join('')}</div>
   </div>
  </div>
 </dialog>`;
 const drawer=`<dialog id="sitemap" aria-label="Explore GenX">
  <div class="dlg-content">
   <div class="dlg-bar"><a class="brand" href="/"><img alt="GenX Solutions home" width="1050" height="146" src="/assets/genx.png"></a><button class="circle" data-close aria-label="Close menu"><i data-i="x"></i></button></div>
   <div class="sitemap-grid">
    <div class="big-links"><a href="/">Home</a><a href="/services/">Services</a><a href="/#projects">Projects</a><a href="/#process">Process</a><a href="/#about">About</a><a href="/careers/">Careers</a><a href="/technologies/">Technologies</a></div>
    <div class="deep-links">${catalog.map((d,i)=>`<a href="${route(d)}"><img loading="lazy" width="60" height="60" alt="" src="/assets/form-${i+1}.webp">${esc(d.name)}</a>`).join('')}</div>
   </div>
   <button class="btn solid" data-brief>Start a project<i data-i="plus"></i></button>
  </div>
 </dialog>`;
 // Coordinates are shared by the animated traces and the active links.
 const locations=[[11,51],[33,15],[11,85],[66,15],[34,85],[66,85],[89,15],[89,51],[89,85],[11,15]];
 const traces=mobile=>catalog.map((d,i)=>{
   const index=[9,0,1,2,5,3,6,7,8,4].indexOf(i);
   const [x,y]=mobile?[index<5?18:82,10+index%5*20]:locations[i];
   const mid=(50+x)*5,dy=(y-50)*6,s=Math.sign(dy),k=Math.sign(x-50);
   const path=Math.abs(dy)<12?`M500 300L${x*10} ${y*6}`:`M500 300H${mid-18*k}Q${mid} 300 ${mid} ${300+18*s}V${y*6-18*s}Q${mid} ${y*6} ${mid+18*k} ${y*6}H${x*10}`;
   return `<g class="rail" data-wire="${i}" style="--lag:${-i*.74}s"><path d="${path}" vector-effect="non-scaling-stroke"/><path class="spark" d="${path}" pathLength="1" vector-effect="non-scaling-stroke"/></g>`
 }).join('');
 const lines=`<svg class="railway" aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="none"><g class="large-wires">${traces(false)}</g><g class="small-wires">${traces(true)}</g></svg>`;
 function network(front=false){
  return `<div class="network${front?' main-net':' hub-net'}" ${front?'inert':''}>
    <div class="net-title">${front?'<h2 tabindex="-1">Our services<span>.</span></h2>':''}</div>
    <div class="net-board">
     ${lines}
     <div aria-hidden="true" class="core">${front?'':'<img src="/assets/form-0.webp" width="340" height="340" alt="">'}</div>
     ${catalog.map((d,i)=>`<a class="junction" data-port="${i}" href="${route(d)}" style="--x:${locations[i][0]}%;--y:${locations[i][1]}%;--row:${10+([9,0,1,2,5,3,6,7,8,4].indexOf(i)%5)*20}%;--col:${[9,0,1,2,5].includes(i)?18:82}%;--lag:${-i*1.174}s;--gem:${d.color}" data-caption="${esc(d.short)}">
       <img src="/assets/form-${i+1}.webp" alt="" width="154" height="154" loading="lazy">
       <span>${esc(d.name)}</span>
     </a>`).join('')}
     <div class="net-note" aria-hidden="true">Choose a service to explore</div>
    </div>
  </div>`
 }
 function next(d){
  return `<section class="rail-section"><div class="wrap block">
   <h2>Explore more services<span>.</span></h2>
   <div class="reel-links">${[...new Set([...d.related,9,6,8,7,3,...catalog.map((_,i)=>i)])].filter(i=>catalog[i]!==d).slice(0,5).map((i,j)=>{
     const item=catalog[i];
     return `<a class="reel-link${j===0?' focus':''}" href="${route(item)}" style="--gem:${item.color}">
      <img alt="" src="/assets/form-${i+1}.webp" width="300" height="300" loading="lazy"><span>${esc(item.name)}</span><small>${esc(item.short)}</small></a>`
   }).join('')}</div>
  <a class="all-related" href="/services/">View all services <i data-i="tiles"></i></a></div></section>`
 }
 return {hero,drawer,network,next,lines};
}
