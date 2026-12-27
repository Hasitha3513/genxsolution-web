// Generate crawlable pages, metadata and the routes checked by the heatmap.
const fs=require('node:fs'),path=require('node:path'),catalog=require('./tools/catalog.cjs');
const lab=require('./tools/labs.cjs');
const order=[9,3,6,1,7,8,0,2,4,5];
const featured=order.map(i=>catalog[i]);
const company=require('./tools/company.cjs');
const home=fs.readFileSync('tools/home.html','utf8').replace('<!-- service options -->',featured.map(d=>'<option>'+esc(d.type)+'</option>').join(''));
const origin='https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site';
function esc(s){return s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')}
const media=d=>'/media/'+d.id;
const route=d=>'/services/'+d.id+'/';
const scenes=require('./tools/scenes.cjs')(catalog,esc,route);
const pages=[{path:'/',label:'Home',title:'GenX Solutions | Software, AI, IoT, Games & Marketing',desc:'GenX Solutions builds custom software, mobile apps, AI systems, connected devices and games. Explore our technology and digital marketing services.'},
 {path:'/services/',label:'Services',title:'Technology & Digital Marketing Services | GenX Solutions',desc:'Explore ten GenX services, including custom software, AI, IoT, mobile apps, games, digital marketing, web, cloud, business systems and UX design.'},
 ...catalog.map(d=>({path:route(d),label:d.name,title:d.title+' | GenX Solutions',desc:d.lead,service:d}))];
const flows=require('./tools/flows.cjs');
for(const project of require('./tools/projects.cjs').concepts){
 const key=project[0],[label,,,,hint]=flows[key];
 pages.push({project,label,path:'/projects/'+key+'/',title:label+' Demo | GenX Solutions',desc:hint+' Explore this interactive '+project[5].toLowerCase()+' demo by GenX Solutions.'})
}
pages.push(...company.pages);
function write(location,content){
 const file=path.join('dist',location,location.endsWith('/')?'index.html':'');
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,content.trim()+'\n')
}
function metadata(page){
 const {path:url,title,desc,service:d}=page,canonical=origin+url,cover=origin+(page.cover?page.cover:page.project?'/assets/projects/'+page.project[0]+'.webp':d?media(d)+'.webp':url==='/'?'/assets/stories/technology.webp':media(catalog[0])+'.webp');
 const org={'@type':'Organization','@id':origin+'/#company',name:'GenX Solutions (Pvt) Ltd.',url:origin+'/',logo:origin+'/assets/genx.png',knowsAbout:catalog.map(d=>d.title)};
 const site={'@type':'WebSite','@id':origin+'/#site',name:'GenX Solutions',url:origin+'/',publisher:{'@id':org['@id']}};
 const info={'@type':page.company||page===pages[1]?'CollectionPage':'WebPage','@id':canonical+'#page',name:title,url:canonical,description:desc,inLanguage:'en',isPartOf:{'@id':site['@id']}};
 const graph=[org,site,info];
 if(url!=='/'){
  const trail=page.company||page.project?[pages[0],page]:d?[pages[0],pages[1],page]:pages.slice(0,2);
  graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:trail.map((entry,i)=>({'@type':'ListItem',position:i+1,name:entry.label,item:origin+entry.path}))});
  info.breadcrumb={'@id':canonical+'#breadcrumb'};
 }
 if(d){
  info.mainEntity={'@id':canonical+'#service'};
  graph.push({'@type':'Service','@id':canonical+'#service',name:d.name,serviceType:d.title,description:desc,url:canonical,provider:{'@id':org['@id']}},
   {'@type':'VideoObject','@id':canonical+'#demo',name:d.film,description:d.summary,thumbnailUrl:cover,uploadDate:'2026-12-27T09:15:00+05:30',duration:'PT9S',contentUrl:origin+media(d)+'.mp4',about:info.mainEntity});
  info.video={'@id':canonical+'#demo'};
 }else if(page.project){
  info.video={'@id':canonical+'#tour'};
  graph.push({'@type':'VideoObject','@id':canonical+'#tour',name:page.label+' walkthrough',description:desc,thumbnailUrl:cover,uploadDate:'2026-12-27T14:30:00+05:30',duration:'PT8S',contentUrl:origin+'/media/projects/'+page.project[0]+'.mp4',about:{'@id':info['@id']}});
 }else if(url==='/services/'){
  info.mainEntity={'@type':'ItemList',itemListElement:catalog.map((o,i)=>({'@type':'ListItem',position:i+1,name:o.name,url:origin+route(o)}))};
 }
 return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GenX Solutions">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${cover}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script>`
}
const brand=`<a href="/" class="brand"><img src="/assets/genx.png" width="1050" height="146" alt="GenX Solutions (Pvt) Ltd. home"></a>`;
const header=home.match(/<header[\s\S]*?<\/header>/)[0].replace('class="top lightbar"','class="top"')
 .replace(/<a href="#home".*<\/a>/,brand).replace('href="/services/"','href="/services/" class="current" aria-current="true"').replace(/href="#(projects|process|about)"/g,'href="/#$1"');
const brief=home.match(/<dialog id="brief"[\s\S]*?<\/dialog>/)[0];
const flag=s=>`<div class="eyebrow"><span class="slashes"></span>${esc(s)}</div>`;
function shell(p,html){
 const d=p.service;
 return `<!doctype html>
<html lang="en" data-mode="ion" style="--acc:${d?.color||catalog[0].color}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${d?.color||'#f4f4f1'}">
${metadata(p)}
<link rel="icon" type="image/svg+xml" href="/assets/icon.svg">
<link rel="preload" as="font" href="/assets/type/manrope.woff" crossorigin>
<link rel="stylesheet" href="/main.css">
<link rel="stylesheet" href="/services.css">
<link rel="stylesheet" href="/cinema.css">
<link rel="stylesheet" href="/signal.css">
<link rel="stylesheet" href="/technology.css">
<script>
const ui=document.documentElement;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)ui.classList.add('still');
</script>
<script src="/shared.js" defer></script>
<script src="/services.js" defer></script>
<script src="/alloy.js" defer></script>
<script src="/scene.js" defer></script>
<script src="/signal.js" defer></script>
${d?.id==='game-development'?'<script src="/flight.js" defer></script>':''}
${d?'<script src="/labs.js" defer></script>':''}
</head>
<body id="top" class="${d?'detail':'directory'}" data-service="${d?.id||'all'}">
<a class="skip" href="#main">Skip to content</a>
${header}
${scenes.drawer}
<main id="main">
${html}
</main>
<footer><div class="wrap foot">${brand}<a href="/services/">All services</a><a href="/careers/">Careers</a><a href="/technologies/">Technologies</a><a href="#top">Back to top</a></div></footer>
${d?brief.replace('<option>'+esc(d.type)+'</option>','<option selected>'+esc(d.type)+'</option>'):brief}
</body></html>`;
}
function companyPage(p){
 let top=header.replace(' class="current" aria-current="true"','');
 if(p.company!=='technologies')top=top.replace('href="/careers/"','href="/careers/" class="current" aria-current="page"');
 return `<!doctype html>
<html lang="en" data-mode="ion">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0b0d">
${metadata(p)}
<link rel="icon" type="image/svg+xml" href="/assets/icon.svg">
<link rel="preload" as="font" href="/assets/type/sans.woff" crossorigin>
<link rel="stylesheet" href="/main.css">
<link rel="stylesheet" href="/cinema.css">
<link rel="stylesheet" href="/signal.css">
<link rel="stylesheet" href="/technology.css">
<link rel="stylesheet" href="/company.css">
<script src="/shared.js" defer></script>
<script src="/company.js" defer></script>
${p.company==='technologies'?'':'<script src="/careers.js" defer></script>'}
</head>
<body id="top" class="gx-company gx-${p.company}-page">
<a class="skip" href="#main">Skip to content</a>
${top}
${scenes.drawer}
<main id="main">${company.content(p)}</main>
<footer><div class="wrap foot">${brand}<a href="/services/">Services</a><a href="/careers/">Careers</a><a href="/technologies/">Technologies</a><a href="#top">Back to top</a></div></footer>
${brief}
</body></html>`;
}
function player(d){
 const src=media(d);
 return `<figure class="cinema" aria-label="Product demonstration">
  <div class="screen">
   <video id="reel" muted loop playsinline preload="none" controls width="1280" height="960" src="${src}.mp4" poster="${src}.webp" aria-label="${esc(d.film)}" aria-describedby="transcript"></video>
   <div class="reflection" aria-hidden="true"></div>
  </div>
  <div class="transport" hidden>
   <button id="play" aria-label="Play video"><i data-i="play"></i></button>
   <button id="restart" aria-label="Replay video"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/></svg></button>
   <input type="range" min="0" max="9" step="0.01" value="0" aria-label="Video position in seconds" id="seek">
   <span class="counter">0:00 / 0:09</span>
   <button id="expand" aria-label="Expand video"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></button>
  </div>
  <figcaption>
   <details><summary><span id="film-title">${esc(d.film)}</span></summary>
    <p id="transcript">${esc(d.summary)}</p>
   </details>
   <span hidden id="playback-issue" role="status">Video unavailable. Open the description above to read the demo.</span>
  </figcaption>
 </figure>`
}
function link(d,preview=false){
 const attr=preview?` data-source="${media(d)}" data-color="${d.color}" data-title="${esc(d.film)}" data-caption="${esc(d.summary)}"`:'';
 return `<a class="rowlink" href="${route(d)}" style="--tone:${d.color}"${attr}><i data-i="${d.icon}"></i><span>${esc(d.name)}<small>${esc(d.short)}</small></span></a>`
}
function cta(text){
 return `<section class="closer" style="--paint:var(--acc)"><div class="wrap block closing reveal paper"><div><h2>${esc(text)}</h2><p>Tell us about your audience, your goals and your timeline.</p></div><button class="btn solid" data-brief>Start a project <i data-i="plus"></i></button></div></section>`
}
function directory(){
 return `<section class="collection paper" data-layout="network">
 <div class="wrap">
  <div class="catalog-heading">
   <h1>Our services.</h1>
   <div class="browse-controls"><div role="group" aria-label="Service layout">
    <button data-layout="network" aria-pressed="true"><i data-i="spark"></i> Network</button>
    <button data-layout="grid" aria-pressed="false"><i data-i="tiles"></i> Grid</button>
   </div><a class="btn hollow" href="#films"><i data-i="play"></i> Demos</a></div>
  </div>
  ${scenes.network()}
  <div class="covers">${catalog.map((d,i)=>`<a class="cover" href="${route(d)}" style="--paint:${d.color}">
   <div class="cover-art"><img alt="" width="850" height="850" src="/assets/form-${i+1}.webp"></div>
   <div><h2>${esc(d.name)}</h2><p>${esc(d.short)}</p></div>
  </a>`).join('\n')}</div>
 </div>
 </section>
 <section id="films" class="wrap mast">
 <div class="intro">
 ${flag('Product demos')}
 <h2>See it in <em>action.</em></h2>
 <div class="choices">${catalog.map(d=>link(d,true)).join('\n')}</div>
 </div>
 <div class="preview-reel">${player(catalog[0])}</div>
</section>
${cta('Where should we start?')}`
}
function service(d){
 const [noun,...rest]=d.name.replace(' & ','\u00A0& ').split(' '),[what,why,mode,result]=d.exception;
 const shape=catalog.indexOf(d)+1;
 return `<section class="sequence" style="--paint:${d.color};--axis:${[37,54,50.5,36,45,47.5,43,40,43,46][shape-1]}%">
 <div class="service-pin">
  <div class="etched" aria-hidden="true">${scenes.lines}</div>
  <div class="wrap print">
   <div class="print-copy paper">
    <a class="eyebrow back" href="/services/"><i data-i="tiles"></i>All services</a>
    <h1>${esc(noun)} <br>${esc(rest.join(' '))}.</h1>
    <p>${esc(d.lead)}</p>
    <div class="actions">${d.id==='game-development'?'<a class="btn solid" href="/projects/game/"><i data-i="game"></i>Play 5 games</a><a class="btn hollow" href="#film">Watch demo</a>':'<a class="btn solid" href="#film"><i data-i="play"></i>Watch demo</a><button class="btn hollow" data-brief>Start a project <i data-i="plus"></i></button>'}</div>
   </div>
  </div>
  <div class="echo" style="--echo-size:${[8.4,12,8.18,9.1,7.0,11.25,10.7,7.6,8.5,8.4][shape-1]}vw" aria-hidden="true"><span>${esc(noun)}</span> <span>${esc(rest.join(' '))}</span></div>
  <button class="artifact" data-form="${shape}" aria-label="Rotate the 3D ${esc(d.name)} model by dragging or using the arrow keys. Press Home to reset.">
   <img alt="" width="850" height="850" fetchpriority="high" src="/assets/form-${shape}.webp"><canvas aria-hidden="true"></canvas>
  </button>
  <div class="wrap commands paper">
    <a class="scroll" href="#film"><span class="mouse"></span>Scroll to explore</a>
    <span class="gesture">Drag to rotate</span>
    <div class="orbit-controls"><button class="circle" id="toggle-art" aria-label="Pause motion"><i data-i="pause"></i></button></div>
  </div>
 </div>
</section>
<section class="wrap mast" id="film">
 <div class="intro">
  ${flag('Demo film')}
  <h2>${esc(d.film)}.</h2>
  <p>${esc(d.summary)}</p>
  <div class="actions"><a class="btn solid" href="#hands-on">${d.id==='game-development'?'Play the game':'Try it yourself'} <i data-i="${d.icon}"></i></a><a class="btn hollow" href="#workflow">How it works</a></div>
 </div>
 <div class="preview-reel">${player(d)}</div>
</section>
${lab(d)}
<section id="workflow" class="band">
 <div class="wrap block">
  ${flag('Inside the workflow')}
  <h2 class="prompt reveal">${esc(d.prompt)}</h2>
  <div class="flow">
   <div class="pin">
    <div class="circuit" aria-hidden="true">
     <canvas id="signal"></canvas>
     <div class="readout"><span id="phase">${esc(d.steps[0][2])}</span><strong id="event">${esc(d.steps[0][3])}</strong></div>
    </div>
    <div class="nodes" aria-label="Workflow stages">${d.steps.map(([s],i)=>`<a href="#step-${i}" aria-label="${esc(s)}"><i data-i="${[d.icon,'layers','check'][i]}"></i></a>`).join('')}</div>
   </div>
   <div class="explain">${d.steps.map(([s,body,tag,event],i)=>`<article id="step-${i}" data-label="${esc(tag)}" data-value="${esc(event)}"><h3>${esc(s)}</h3><p>${esc(body)}</p></article>`).join('\n')}
   <details class="edge" data-label="${esc(mode)}" data-value="${esc(result)}"><summary>${esc(what)}</summary><p>${esc(why)}</p></details></div>
  </div>
 </div>
</section>
<section class="wrap block split-info reveal">
 <h2>What you <em>get.</em></h2>
 <ul class="scope">${d.deliver.map(s=>`<li><i data-i="check"></i>${esc(s)}</li>`).join('')}</ul>
</section>
<section class="wrap block split-info reveal">
 <h2>Common <em>questions.</em></h2>
 <div class="listing">${d.faq.map(([q,ans])=>`<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('')}</div>
</section>
${scenes.next(d)}
${cta('Tell us about your project.')}`
}
const detailLinks=featured.map((d,i)=>`<details data-shape="${order[i]}"${i===0?' open':''}><summary><i data-i="${d.icon}"></i>${esc(d.name)}</summary><p>${esc(d.lead)}<a class="detail-link" href="${route(d)}">Explore ${esc(d.name)}</a></p></details>`).join('\n      ');
write('/',home.replace('<!-- stack -->',company.stack).replace('<!-- landscape -->',scenes.hero).replace('<!-- projects -->',require('./tools/projects.cjs').gallery).replace('<!-- service network -->',scenes.network(true)).replace('<!-- site menu -->',scenes.drawer).replace('<!-- metadata -->',metadata(pages[0])).replace('<!-- home services -->',detailLinks));
for(const page of pages.slice(1))write(page.path,page.company?companyPage(page):page.project?require("./tools/workspaces.cjs")(page,metadata(page)):shell(page,page.service?service(page.service):directory()));
write('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p=>`  <url><loc>${origin+p.path}</loc></url>`).join('\n')}
</urlset>`);
write('/robots.txt',`User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml`);
write('/routes.json',JSON.stringify({origin,pages:pages.map(({path,label,service,project})=>({path,label,kind:project?'WebPage':service?'Service':path==='/'?'WebSite':'CollectionPage'}))},null,2));
console.log('Built',pages.length,'site pages.');
