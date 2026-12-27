'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const paths={
 sensor:'M7 4h10q3 0 3 3v10q0 3-3 3H7q-3 0-3-3V7q0-3 3-3ZM8 2v2m8-2v2M8 20v2m8-2v2M2 8h2m-2 8h2M20 8h2m-2 8h2M7 10q5-5 10 0m-8 3q3-3 6 0m-3 3h.1',
 game:'M8 5h8c3 0 4 2 5 6l1 6c.5 3-2 4-4 2l-3-4H9l-3 4c-2 2-4.5 1-4-2l1-6c1-4 2-6 5-6ZM6 10h4m-2-2v4m7-1h.2m2-2h.2',
 speaker:'M3 9v6h5l9 4V5L8 9H3ZM8 9v6m-3 0 2 6h3l-2-6m12-6q3 3 0 6',
 blocks:'M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7zM14 6.5h7m-3.5-3.5v7',
 menu:'M2 8h20M2 16h20',x:'m5 5 14 14M19 5 5 19',message:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 3v-3a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2ZM7 9h10M7 13h6',
 plus:'M5 12h14M12 5v14',tiles:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',split:'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM12 4v16',pause:'M8.5 5v14M15.5 5v14',play:'M7 4l12 8-12 8z',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',bars:'M5 20V9M12 20V4M19 20V12',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',check:'m5 12 4 4L19 6',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',phone:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM10.5 18.5h3',
 spark:'M10 4Q11 13 19 13 11 14 10 22 9 14 1 13 9 12 10 4ZM19 1v6M16 4h6',cloud:'M6 18a5 5 0 1 1 .6-10A7 7 0 0 1 20 11a3.5 3.5 0 0 1-1 7Z',
 search:'M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM15.5 15.5l6 6',pen:'M4 15 17 2l5 5-13 13-6 1zM14 5l5 5M4 15l5 5',launch:'M13 5c3-3 6-3 9-3 0 3 0 6-3 9l-7 7-6-6zM13 5 6 6l-4 4 4 2m13-1-1 7-4 4-2-4M7 17l-4 4M16 7a1 1 0 1 1-1 1 1 1 0 0 1 1-1Z',
 file:'M6 3h9l5 5v13H5V3ZM14 3v6h6M9 13h7M9 17h5',copy:'M8 8h12v13H8ZM4 15V3h12',desktop:'M3 4h18v13H3zM12 17v4M8 21h8',tap:'M5 4l15 7-6 2 4 6-3 2-4-6-4 4Z',calendar:'M3 5h18v16H3zM7 2v6m10-6v6M3 11h18M8 15h2m4 0h2',truck:'M2 6h13v11H8M4 17H2V6m13 3h4l3 4v4h-1m-5 0h-1M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M21 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
};
function icon(name){return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>'}
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const directoryMenu=$('#sitemap');
$('#menu').onclick=()=>{directoryMenu.showModal();$('#menu').setAttribute('aria-expanded','true')};
directoryMenu.onclose=()=>$('#menu').setAttribute('aria-expanded','false');
directoryMenu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>directoryMenu.close()));
const form=$('#builder'),brief=$('#brief');
all('dialog').forEach(d=>{
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
all('[data-brief]').forEach(b=>b.onclick=()=>{
 if(directoryMenu.open)directoryMenu.close();
 if(b.dataset.projectType)form.elements.type.value=b.dataset.projectType;
 $('#message').textContent='';$('#manual').hidden=true;brief.showModal();
});
form.oninput=()=>{$('#message').textContent='';$('#manual').hidden=true;form.elements.goal.setCustomValidity('')};
function getBrief(){
 const fields=new FormData(form),goal=fields.get('goal').trim();
 form.elements.goal.setCustomValidity(goal?'':'Please describe the project goal.');
 if(!form.reportValidity())return null;
 return ['GenX Solutions (Pvt) Ltd.','Project brief','',fields.get('type'),'',goal,'','Ideal launch date — '+(fields.get('when')||'Flexible')].join('\n')
}
form.onsubmit=e=>{
 e.preventDefault();const data=getBrief();if(!data)return;
 const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='GenX-Project-Brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);$('#message').textContent='Your brief is ready. Check your downloads.';
};
$('#copy').onclick=async()=>{const text=getBrief();if(!text)return;
 try{await navigator.clipboard.writeText(text);$('#message').textContent='Brief copied to your clipboard.'}
 catch{$('#message').textContent='Select and copy your brief below.';$('#manual').hidden=false;$('#manual').value=text;$('#manual').select()}
};
