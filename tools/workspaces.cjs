const {concepts,gallery}=require('./projects.cjs'),flows=require('./flows.cjs');
const race=gallery.match(/<dialog id="px-race"[\s\S]*?<\/dialog>/)[0].replace('<i data-i="x"></i>','×');
const escape=s=>s.replaceAll('&','&amp;');
const grid='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z"/></svg>';
const play='<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M2.5 1v14L15 8z"/></svg>';
module.exports=({label,project},meta)=>{
 const [k,,,,,sector,accent]=project,game=k==='game',[,a,b,c,hint]=flows[k];
 const img='/assets/projects/'+k+'.webp',back='/?project='+k+'#projects';
 const links=concepts.map(([key],i)=>`<a href="/projects/${key}/" ${k===key?'aria-current="page"':''}><img src="/assets/projects/${key}.webp" loading="lazy" alt=""><span>${String(i+1).padStart(2,'0')}</span><b>${escape(flows[key][0])}</b></a>`).join('');
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${meta}
<link rel="stylesheet" href="/main.css"><link rel="stylesheet" href="/projects.css"><link rel="stylesheet" href="/work.css">
</head><body data-app="${k}" style="--tone:${accent}">
<header class="mast"><div class="bound">
 <a class="brand" href="/"><img src="/assets/genx.png" alt="GenX Solutions" width="1050" height="146"></a>
 <a class="back" href="${back}">← <span>Gallery</span></a>
 <button class="switcher" id="choose" aria-haspopup="dialog">${grid} All projects</button>
</div></header>
<main>
 <section class="cover"><img id="scene" src="${img}" fetchpriority="high" alt="">
 <div class="bound"><div class="kicker"><i></i>${escape(sector)} <span>/</span> ${game?'5 playable games':'Interactive demo'}</div>
 <h1>${escape(label)}</h1>
 <p>${escape(hint)}</p>
 <button id="watch" aria-haspopup="dialog">${play} Watch preview <span>0:08</span></button></div></section>
 <div class="bound workspace"><div id="bench"><h2>${a}</h2><p>${b}. ${c}.</p><noscript>Enable JavaScript to use this interactive demo.</noscript></div>
 <div class="base"><span id="save-note">${game?'Personal bests are saved on this device.':'Sample data saved in this browser only. Please use fictional details.'}</span>${game?'':'<button id="clear">Reset demo</button>'}</div>
 </div>
</main>
<footer class="bound"><a href="${back}">← Back to gallery</a><a href="/services/">Explore services ↗</a></footer>
<dialog id="project-list" aria-label="Switch project"><div class="dlg-bar"><b>All projects</b><button data-close aria-label="Close project list">×</button></div><div class="switch-grid">${links}</div></dialog>
<dialog id="film" aria-label="${label} preview"><div class="dlg-bar"><b>${label}</b><button data-close aria-label="Close preview">×</button></div>
 <video playsinline muted controls preload="none" aria-label="${a}. ${b}. ${c}." poster="${img}" src="/media/projects/${k}.mp4"></video>
 <p>${a} → ${b} → ${c}</p></dialog>
<dialog id="ask" aria-label="Confirm reset"><h2>Reset this demo?</h2><p>All changes and activity for ${label} will be cleared on this device.</p><div class="inline"><button class="btnw" data-close>Cancel</button><button class="btnw prime" id="confirm">Reset demo</button></div></dialog>
<div role="status" id="toast"></div>
${game?race+`<dialog id="console" aria-label="Arcade game"><div class="dlg-bar"><b id="gamename"></b><span id="score"></span><button id="pause" aria-label="Pause game">Ⅱ</button><button data-close aria-label="Exit game">×</button></div>
<div class="playfield"><canvas width="960" height="540" id="display" tabindex="0"></canvas><div id="end" hidden><b></b><span></span><button class="play" id="again">Resume</button></div></div>
<p id="how"></p></dialog><script src="/tide.js"></script>`:''}
${k==='analytics'?'<script src="/systems.js"></script>':''}
<script src="/work.js"></script><script src="/${game?'arcade':'operations'}.js"></script></body></html>`
}
