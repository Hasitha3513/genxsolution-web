const tech=require('./technology-ui.cjs');
const icon=n=>n==='lock'?'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3m-5 5v2"/></svg>':`<i data-i="${n}"></i>`;
const flag=s=>`<div class="eyebrow"><span class="slashes"></span>${s}</div>`;
const stack=tech.stack(flag,icon);
const pages=[
  {company:'careers',path:'/careers/',label:'Careers',title:'Careers & Job Openings | GenX Solutions',cover:'/assets/projects/hr.webp',desc:'Explore careers at GenX Solutions, check open positions and send your CV for a specific vacancy or a general application.'},
  {company:'technologies',path:'/technologies/',label:'Technologies',title:'Technologies, AI Tools & Cybersecurity | GenX Solutions',cover:'/assets/projects/circuits.webp',desc:'Explore programming languages, AI tools, cybersecurity, cloud platforms and connected devices, with examples of how each fits into a GenX project.'}
];
const {careers:careersSection}=require('./careers.cjs');
function content(p){
  const careers=p.company==='careers';
  return `<section class="gx-hero">
    <img src="${p.cover}" fetchpriority="high" alt="">
    <div class="wrap">${flag(careers?'Join the team':'Technologies')}
    <h1>${careers?'Careers at GenX.':'Our tech stack.'}</h1>
    <p>${careers?'Build software, train models or design a game’s first level. Explore where your skills could take you at GenX.':`Explore ${tech.total} languages, tools and platforms across ${tech.count} areas, from game development to AI and cloud infrastructure.`}</p>
    <a class="gx-btn" href="#${careers?'openings':'catalogue'}">${careers?'View openings':'Browse technologies'} </a>${careers?'':tech.featured}
    </div></section>
    ${careers?careersSection(flag,icon):tech.catalogue(icon)}`;
}
module.exports={pages,stack,content};
