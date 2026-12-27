// Native multipart POST. Applicant data stays in the form until the user submits.
(()=>{
 const MAX_BYTES=5*1024*1024;
 const today=date=>new Date(date.getTime()+19800000).toISOString().slice(0,10);
 async function validateCV(file){
   if(!file)return 'Please choose a PDF of your CV.';
   if(!/\.pdf$/i.test(file.name)||file.type&&file.type!=='application/pdf')return 'Please use a PDF file.';
   if(!file.size)return 'The file is empty. Choose another PDF.';
   if(file.size>MAX_BYTES)return 'Your CV must be 5 MB or smaller.';
   try{
     if((await file.slice(0,5).text())!=='%PDF-')return 'This file does not appear to be a PDF. Export your CV as a PDF and try again.';
   }catch{return 'Unable to read this file. Please choose it again.'}
   return '';
 }
 if(typeof document==='undefined'){module.exports={today,validateCV};return}
 const get=id=>document.getElementById(id);
 const form=get('cv-form'),role=get('position'),file=get('cv'),error=get('cv-error');
 const submit=form.querySelector('button[type="submit"]'),remove=get('remove-cv');
 const label=get('cv-label'),hint=get('cv-hint'),guide=hint.textContent;
 const jobs=[...document.querySelectorAll('[data-job]')];
 const selected=()=>role.selectedOptions[0]?.dataset.role||'';
 function closeExpired(){
   const date=today(new Date());
   for(const job of jobs){
     const deadline=job.dataset.deadline;
     const closed=Boolean(deadline&&deadline<date);
     job.hidden=closed;
     const option=[...role.options].find(o=>o.dataset.role===job.dataset.job);
     option.disabled=option.hidden=closed;
   }
   get('no-roles').hidden=jobs.some(job=>!job.hidden);
 }
 function setSubject(){
   form.elements._subject.value='GenX Careers | '+role.value;
   role.setCustomValidity('');
 }
 function choose(id){
   closeExpired();
   const option=[...role.options].find(o=>o.dataset.role===id&&!o.disabled);
   get('expired-role').hidden=!!option;
   if(!option){role.selectedIndex=0;setSubject();return false}
   role.value=option.value;setSubject();return true;
 }
 function navigate(){
   const hash=location.hash;
   const success=hash==='#submitted';
   get('submission-result').hidden=!success;form.hidden=success;
   if(success){
     form.reset();resetCV();setSubject();
     get('submission-result').focus();
     get('apply').scrollIntoView({block:'start'});
     return;
   }
   if(hash.startsWith('#job-')){
     const id=hash.slice(5);
     if(!choose(id)){get('openings').scrollIntoView({block:'start'});return}
     get('job-'+id).querySelector('details').open=true;
   }
 }
 for(const a of document.querySelectorAll('[data-apply]')){
   a.addEventListener('click',e=>{
     if(!choose(a.dataset.apply)){e.preventDefault();return}
     form.hidden=false;
     get('submission-result').hidden=true;
     form.elements.namedItem('name').focus({preventScroll:true});
   });
 }
 role.addEventListener('change',setSubject);
 const drop=file.closest('label');
 let last=0,validated=null;
 function resetCV(){
   last++;file.value='';file.setCustomValidity('');
   validated=null;remove.hidden=true;error.textContent='';submit.disabled=false;
   label.textContent='Choose your CV';hint.textContent=guide;get('cv-pick').textContent='Browse';
   drop.classList.remove('ready','dragging');
 }
 async function checkFile(){
   const item=file.files[0],mark=++last;
   if(!item){resetCV();return}
   validated=null;submit.disabled=true;
   drop.classList.remove('ready','dragging');label.textContent=item.name;
   hint.textContent='Checking PDF…';remove.hidden=false;get('cv-pick').textContent='Replace';
   const problem=await validateCV(item);
   if(mark!==last)return;
   error.textContent=problem;file.setCustomValidity(problem);submit.disabled=false;
   if(problem){hint.textContent=guide;return}
   validated=item;drop.classList.add('ready');
   hint.textContent='PDF · '+(item.size<1024*1024?Math.ceil(item.size/1024)+' KB':(item.size/(1024*1024)).toFixed(1)+' MB');
 }
 file.addEventListener('change',checkFile);
 remove.addEventListener('click',()=>{resetCV();file.focus()});
 file.addEventListener('dragenter',()=>drop.classList.add('dragging'));
 for(const event of ['dragleave','drop','dragend'])file.addEventListener(event,()=>drop.classList.remove('dragging'));
 file.addEventListener('drop',e=>{
   if(e.dataTransfer?.files.length!==1){
     e.preventDefault();resetCV();error.textContent='Choose one PDF file at a time.';
   }
 });
 form.addEventListener('submit',event=>{
   const id=selected();
   closeExpired();
   if(id&&!jobs.some(j=>j.dataset.job===id&&!j.hidden)){
     event.preventDefault();role.selectedIndex=0;
     role.setCustomValidity('This role has closed. Please confirm another position.');
     role.reportValidity();return;
   }
   if(!validated||file.files[0]!==validated){
     event.preventDefault();checkFile();return;
   }
   if(form.elements._honey.value){event.preventDefault();return}
   setSubject();
   submit.disabled=true;
   // Re-enable if navigation is cancelled. Only FormSubmit may report acceptance.
   setTimeout(()=>{submit.disabled=false},10000);
 });
 const next=document.createElement('input');
 next.type='hidden';next.name='_next';next.value=new URL('/careers/#submitted',location.origin).href;
 form.appendChild(next);
 addEventListener('hashchange',navigate);
 addEventListener('pageshow',()=>{
   submit.disabled=false;
   closeExpired();if(file.files[0])checkFile();
   if(location.hash==='#submitted')navigate();
 });
 closeExpired();setSubject();navigate();
})();
