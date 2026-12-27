const areas=require('./technologies.cjs');
const marks=require('./technology-marks.json');
const total=areas.reduce((count,area)=>count+area.tools.length,0);
const byKey=key=>areas.find(a=>a.key===key);
const groups=['All','Development','AI & data','Cloud & security','Engineering','Products & media'];
const intro=['languages','tools','ai','security','cloud','devices'].map(byKey);
const shortcuts=['AWS','ChatGPT','Claude','Gemini','DeepSeek','Microsoft Copilot','GitHub Copilot'];
const names={'AWS':'Amazon Web Services','ChatGPT':'OpenAI Chat GPT','OpenAI API':'Open AI','Claude':'Anthropic Claude','Gemini':'Google Gemini','GitHub Copilot':'Github Copilot','Microsoft Copilot':'MS Copilot','VS Code':'Visual Studio Code','Grok':'xAI','Microsoft Azure':'Azure cloud','Google Cloud':'GCP Google Cloud Platform','Power BI':'Microsoft Power BI','C++':'cpp cplusplus','C#':'csharp c sharp','F#':'fsharp f sharp','Google Analytics 4':'GA4','Google Tag Manager':'GTM','Google Search Console':'GSC','Node.js':'nodejs','JavaScript':'JS','TypeScript':'TS','PostgreSQL':'postgres','ESP32':'Espressif','Microsoft SQL Server':'MSSQL','Go':'Golang','AWS IAM':'identity and access management','Cloud Run':'GCP Google Cloud Run','Codex':'OpenAI Codex','Claude Code':'Anthropic Claude Code','GitHub Actions':'CI CD','OWASP ZAP':'Zed Attack Proxy'};
const esc=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function logo(name){
  const mark=marks[name];
  if(!mark)throw new Error('Missing SVG for '+name);
  return `<svg class="gx-brand" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use width="24" height="24" href="/assets/marks/${mark.group}.svg#${mark.id}"></use></svg>`;
}
const destination=name=>name==='AWS'?'aws':marks[name].id;
function preview(name){
  return `<a class="gx-preview-logo" href="/technologies/#${destination(name)}">${logo(name)}${esc(name)}</a>`;
}
function stack(flag,icon){
  return `<section id="technologies" class="gx-light">
    <div class="wrap gx-split">
      <div>${flag('Technologies')}<h2>Our tech stack.</h2>
        <div class="gx-switch" aria-label="Technology categories">${intro.map(({key,label,icon:ic,tools},i)=>`<button type="button" aria-controls="panel-${key}" aria-pressed="${!i}">${icon(ic)}${esc(label)}<i class="gx-trio" aria-hidden="true">${tools.slice(0,3).map(logo).join('')}</i><span aria-hidden="true">${icon('check')}</span></button>`).join('')}</div>
        <a class="gx-btn" href="/technologies/">Explore all technologies</a>
      </div>
      <div class="gx-exhibit">${intro.map(({key,label,photo,tools},i)=>`<article class="gx-pane" id="panel-${key}" ${i?'hidden':''}>
        <img loading="lazy" alt="" src="/assets/${photo}.webp"><div><h3>${esc(label)}</h3>
        <div class="gx-panel-logos">${tools.slice(0,6).map(preview).join('')}</div>
        <a class="gx-see" href="/technologies/#${key}">See all ${tools.length} in this area</a></div></article>`).join('')}</div>
    </div>
  </section>`;
}
const featured=`<div class="gx-featured" aria-label="Featured technologies">${shortcuts.map(t=>`<a href="#${destination(t)}">${logo(t)}${esc(t)}</a>`).join('')}</div>`;
function tool(name,key){
 const alias=[names[name],['ai','assistants','creative-ai','ml'].includes(key)?'AI':'',key==='aws'?`AWS ${name.replace(/^(Amazon|AWS) /,'')} Amazon Web Services`:'',key==='cloud-services'&&!name.startsWith('Azure')?'Google Cloud GCP':''].filter(Boolean).join(' ');
 return `<span class="gx-tool" id="${marks[name].id}"${alias?' data-alias="'+esc(alias)+'"':''}>${logo(name)}${esc(name)}</span>`;
}
function catalogue(icon){
 return `<section class="gx-light" id="catalogue"><div class="wrap gx-section">
   <div class="gx-between"><h2>Technology areas</h2><div class="gx-finder">
      <label class="gx-search">${icon('search')}<input id="find-tool" type="search" placeholder="Search tools or languages" aria-label="Search tools or languages" maxlength="120" spellcheck="false" autocomplete="off"></label>
      <select id="gx-jump" aria-label="Jump to technology area"><option value="">Jump to area</option>${areas.map(({key,label})=>`<option value="${key}">${esc(label)}</option>`).join('')}</select>
   </div></div>
   <div class="gx-filters" role="group" aria-label="Filter technology areas">${groups.map((name,i)=>`<button type="button" aria-pressed="${!i}">${esc(name)}</button>`).join('')}<span id="matches" role="status">${total} technologies · ${areas.length} areas</span></div>
   <div id="categories">${areas.map(({key,label,icon:ic,photo,tools,related,example,service,group})=>`<article id="${key}" data-group="${esc(group)}">
     <div class="gx-category">${icon(ic)}<h3>${esc(label)}</h3></div>
     <div class="gx-example"><div class="gx-tags" id="tools-${key}">${tools.map(name=>tool(name,key)).join('')}</div>
      <button hidden type="button" class="gx-more" aria-expanded="false" aria-controls="tools-${key}"></button>${related?`<p class="gx-related">${esc(related)}</p>`:''}
      <p>${esc(example)}</p><a href="/services/${service}/">Explore service</a></div>
     <img loading="lazy" alt="" width="320" height="220" src="/assets/${photo}.webp">
   </article>`).join('')}</div>
   <div hidden id="no-tools"><p>No matches in this category. Try another term or clear the filters.</p><button class="gx-btn" id="reset-tools">Clear filters</button></div>
  </div></section>`;
}
module.exports={stack,featured,catalogue,total,count:areas.length};
