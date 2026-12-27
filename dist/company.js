(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(document.body.classList.contains('gx-company')){
    const hero=$('.gx-hero');
    const change=()=>$('#header').classList.toggle('scrolled',scrollY>20);
    change();addEventListener('scroll',change,{passive:true});
    if(hero&&!reduced.matches){
      hero.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse')return;
        hero.style.setProperty('--shift-x',(e.clientX/innerWidth-.5)*-24+'px');
        hero.style.setProperty('--shift-y',(e.clientY/innerHeight-.5)*-17+'px');
      });
      hero.addEventListener('pointerleave',()=>{
        hero.style.removeProperty('--shift-x');hero.style.removeProperty('--shift-y');
      });
    }
  }
  const tabs=all('.gx-switch button');
  const panes=all('.gx-pane');
  tabs.forEach((tab,i)=>{
    const activate=()=>{
      if(tab.getAttribute('aria-pressed')==='true')return;
      tabs.forEach((item,j)=>{item.setAttribute('aria-pressed',i===j);panes[j].hidden=i!==j});
    };
    tab.onclick=activate;tab.onfocus=activate;
    tab.onpointerenter=e=>{if(e.pointerType==='mouse')activate()};
    tab.onkeydown=e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();tabs[(i+(e.key==='ArrowDown'?1:-1)+tabs.length)%tabs.length].focus();
    };
  });
  const search=$('#find-tool');
  if(!search)return;
  const buttons=all('#catalogue .gx-filters button'),jump=$('#gx-jump');
  const normalize=text=>text.toLowerCase().trim().replace(/[\s._-]+/g,' ');
  const compact=text=>text.replaceAll(' ','');
  const test=(text,q)=>{
    if(q.length<=2)return text.split(/[, /]+/).includes(q);
    return text.includes(q)||compact(text).includes(compact(q));
  };
  const areas=all('#categories article').map(el=>({
    el,group:el.dataset.group,expanded:false,more:el.querySelector('.gx-more'),
    title:normalize(el.querySelector('h3').textContent),
    related:el.querySelector('.gx-related'),
    tools:Array.from(el.querySelectorAll('.gx-tool'),node=>({
      node,text:normalize(node.textContent+' '+(node.dataset.alias||'')),
    }))
  }));
  const exactNames=new Set(areas.flatMap(area=>area.tools.map(t=>normalize(t.node.textContent))));
  const mobile=matchMedia('(max-width:700px)');
  let active=buttons[0];
  function draw(area,q){
    const {el,title,group,related,more,tools}=area;
    el.hidden=active!==buttons[0]&&active.textContent!==group;
    if(el.hidden)return 0;
    const byTitle=q.length>1&&test(title,q);
    const byRelated=q.length>=2&&!exactNames.has(q)&&related&&test(normalize(related.textContent),q);
    const matches=q?tools.filter(t=>test(t.text,q)):[];
    const whole=!q||(!matches.length&&(byTitle||byRelated));
    el.hidden=!whole&&!matches.length;
    if(el.hidden)return 0;
    const limit=mobile.matches?6:9;
    const foldable=whole&&!q&&tools.length>limit+1;
    const take=foldable&&!area.expanded?limit:tools.length;
    tools.forEach((tool,index)=>{
      tool.node.hidden=whole?index>=take:!matches.includes(tool);
    });
    if(related)related.hidden=!!q&&!byRelated;
    more.hidden=!foldable;
    if(foldable){
      more.textContent=area.expanded?'Show fewer':'+ '+(tools.length-limit)+' more';
      more.setAttribute('aria-expanded',String(area.expanded));
      more.setAttribute('aria-label',more.textContent+' in '+el.querySelector('h3').textContent);
    }
    return whole?tools.length:matches.length;
  }
  function filter(){
    const term=normalize(search.value);
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===active));
    let count=0,tools=0;
    for(const area of areas){
      const hits=draw(area,term);
      if(hits){count++;tools+=hits}
    }
    $('#no-tools').hidden=!!count;
    $('#matches').textContent=tools+(tools===1?' technology':' technologies')+' · '+count+(count===1?' area':' areas');
  }
  function forgetTarget(){
    if(location.hash&&location.hash!=='#catalogue')history.replaceState(null,'','#catalogue');
  }
  function reset(){
    active=buttons[0];search.value='';
    areas.forEach(a=>a.expanded=false);
  }
  function reveal(){
    const target=document.getElementById(location.hash.slice(1));
    const article=target?.closest('#categories article');
    if(!article)return;
    reset();
    const area=areas.find(a=>a.el===article);
    if(target.classList.contains('gx-tool')||target.id==='aws')area.expanded=true;
    filter();
    requestAnimationFrame(()=>{
      const rect=target.getBoundingClientRect();
      const destination=article.getBoundingClientRect();
      if(rect.top-destination.top>innerHeight*.58)target.scrollIntoView({block:'center',behavior:'instant'});
      else article.scrollIntoView({block:'start',behavior:'instant'});
    });
  }
  areas.forEach(area=>area.more.onclick=()=>{
    const y=area.more.getBoundingClientRect().top;
    area.expanded=!area.expanded;
    draw(area,'');
    if(!area.expanded){
      const next=area.more.getBoundingClientRect().top;
      if(next<90)window.scrollBy({top:next-y,behavior:'instant'});
    }
  });
  search.addEventListener('input',()=>{forgetTarget();filter()});
  buttons.forEach(button=>button.onclick=()=>{forgetTarget();active=button;filter()});
  $('#reset-tools').onclick=()=>{forgetTarget();reset();filter();search.focus()};
  jump.onchange=()=>{
    if(jump.value){
      const hash='#'+jump.value;jump.value='';
      if(hash===location.hash)reveal();else location.hash=hash;
    }
  };
  all('.gx-featured a').forEach(a=>a.onclick=e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&a.hash===location.hash){e.preventDefault();reveal()}
  });
  mobile.addEventListener('change',filter);
  addEventListener('hashchange',reveal);
  filter();
  if(location.hash)reveal();
})();
