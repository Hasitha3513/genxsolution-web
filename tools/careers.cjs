const vacancies=require('./vacancies.json');
const recipient='generationxsolutions3513@gmail.com';
const general='General application';
const fields=['title','location','department','contract','arrangement','description','requirements'];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function checkedJobs(entries){
 const ids=new Set();
 return entries.map(job=>{
  if(!job||typeof job.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(job.id)||ids.has(job.id))throw Error('Expected a unique vacancy id such as software-engineer');
  ids.add(job.id);
  for(const field of fields){
   if(typeof job[field]!=='string'||!job[field].trim())throw Error('Missing '+field+' for '+job.id);
  }
  const deadline=job.deadline??'';
  if(deadline&&(!/^\d{4}-\d\d-\d\d$/.test(deadline)||!Number.isFinite(Date.parse(deadline))||new Date(deadline).toISOString().slice(0,10)!==deadline))throw Error('Invalid closing date for '+job.id);
  if(job.salary!=null&&typeof job.salary!=='string')throw Error('Salary should be text');
  return {...job,deadline};
 });
}
const displayDate=date=>new Date(date+'T00:00:00+05:30').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Colombo'});
function card(j){
 return `<article class="gx-job" id="job-${j.id}" data-job="${j.id}" data-deadline="${j.deadline}">
  <div class="gx-job-intro"><span class="gx-caption">${escape(j.department)}</span>
    <h3>${escape(j.title)}</h3>
    <p>${[j.location,j.arrangement,j.contract,j.salary].filter(Boolean).map(escape).join(' · ')}</p>
    ${j.deadline?`<p>Apply by <time datetime="${j.deadline}">${displayDate(j.deadline)}</time> · Sri Lanka time</p>`:''}
  </div>
  <a class="gx-btn" data-apply="${j.id}" href="#apply">Apply for this role</a>
  <details class="gx-role-details"><summary>Role details</summary><h4>What you’ll do</h4><p>${escape(j.description)}</p><h4>What you’ll need</h4><p>${escape(j.requirements)}</p></details>
 </article>`;
}
function careers(flag,icon,entries=vacancies){
 const jobs=checkedJobs(entries);
 return `<section id="openings" class="gx-light"><div class="wrap gx-section">
   <div class="gx-between"><h2>Open positions</h2><a class="gx-cv-link" href="#apply">Send your CV</a></div>
   <div id="vacancies">${jobs.map(card).join('\n')}</div>
   <div class="gx-empty" id="no-roles"${jobs.length?' hidden':''}>${icon('file')}<div><h3>No current openings</h3><p>Interested in joining GenX? Send your CV for consideration when a suitable role opens.</p></div><a class="gx-text" href="/#projects">Explore projects</a></div>
   <p id="expired-role" role="status" hidden>This position has closed. You can still send a general application.</p>
 </div></section>
 <section id="apply" class="wrap gx-section gx-apply">
   <div class="gx-apply-copy">${flag('Applications')}<h2>Send your CV.</h2>
    <p>Choose an opening or send a general application. Tell us what you’d like to work on and share a project you’re proud of.</p>
    <a class="gx-text" href="/technologies/">Explore our technologies</a>
    <div class="gx-mailbox">${icon('message')}<span>Need help applying?</span><a href="mailto:${recipient}">${recipient}</a></div>
   </div>
   <div class="gx-cv">
    <div id="submission-result" role="status" tabindex="-1" hidden><h3>Thank you for applying.</h3><p>FormSubmit has accepted your submission. Our team can contact you at the email address you provided.</p><a class="gx-text" href="/careers/#apply">Send another application</a></div>
    <form class="gx-form" id="cv-form" action="https://formsubmit.co/${recipient}" method="post" enctype="multipart/form-data">
      <input type="hidden" name="_subject" value="GenX Careers | General application">
      <input type="hidden" name="_template" value="table">
      <input type="text" name="_honey" tabindex="-1" autocomplete="off" hidden>
      <label class="wide">Position<select name="Position" id="position" required>
       <option value="${general}" data-role="">${general}</option>
       ${jobs.map(j=>`<option data-role="${j.id}" value="${escape(j.title)} [${j.id}]">${escape(j.title)} · ${escape(j.location)}</option>`).join('\n')}
      </select></label>
      <label>Full name<input name="name" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
      <label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
      <label>Phone <span>(optional)</span><input type="tel" name="Phone" autocomplete="tel" maxlength="32"></label>
      <label>Portfolio <span>(optional)</span><input type="url" name="Portfolio" autocomplete="url" maxlength="500" placeholder="https://" pattern="https://.+"></label>
      <label class="wide">About your work <span>(optional)</span><textarea name="Message" rows="4" maxlength="1800" placeholder="Tell us about your experience and interests."></textarea></label>
      <div class="wide">
       <label class="gx-drop" for="cv">${icon('file')}<span><strong id="cv-label">Choose your CV</strong><small id="cv-hint">Drop a PDF here or browse files · Up to 5 MB</small></span><b id="cv-pick">Browse</b>
        <input type="file" name="attachment" id="cv" accept=".pdf,application/pdf" aria-label="Attach CV as a PDF" aria-describedby="cv-hint cv-error" required>
       </label>
       <button id="remove-cv" type="button" class="gx-text" hidden>Remove file</button>
       <p id="cv-error" role="alert" class="gx-error"></p>
      </div>
      <p class="gx-muted wide gx-disclosure">FormSubmit forwards your details and CV to GenX Solutions by email. It keeps the form text for 30 days and excludes uploaded files from its archive. Please leave out sensitive information such as ID numbers.</p>
      <label class="wide gx-check"><input type="checkbox" name="Consent" value="Agreed" required><span>I agree to send my details and CV through FormSubmit to GenX Solutions for recruitment.</span></label>
      <div class="wide gx-form-end">
       <button type="submit" class="gx-btn">Submit application ${icon('check')}</button>
       <p>Complete the verification on FormSubmit to finish.</p>
      </div>
    </form>
   </div>
 </section>`.replace(/^[ \t]+$/gm,'');
}
module.exports={careers,checkedJobs,recipient};
