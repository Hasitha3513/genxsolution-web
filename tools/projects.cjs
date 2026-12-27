// Shared order for the interactive gallery, deep links and project film.
const concepts=[
 ['game','Game dev','Tide Rush','Game development','Race a speedboat through glowing gates. Try Tide Rush here, or open the arcade to choose from five games.','Game development','#77edff','Race the coast'],
 ['restaurant','Restaurant','Restaurant POS','Business system','Take orders for three tables, send dishes to the kitchen and close each bill when the guests finish.','Restaurant management','#ffab70','Run dinner service'],
 ['hotel','Hotel','Hotel desk','Business system','Reserve a room, check guests in and track housekeeping between stays. Each room has its own bill.','Hotel management','#ffd192','Manage a stay'],
 ['analytics','AI analytics','AI analytics','AI & automation','Fit a forecasting model to weekly sales. Try the sample data or enter your own figures. Your data stays in this browser.','Machine learning','#6af1d0','Forecast sales'],
 ['stock','Stock','Stock control','Business system','Move inventory between branches. Follow a low-stock alert from the first sale to the next delivery.','Inventory management','#ffca74','Replenish stock'],
 ['vehicles','Vehicles','Vehicle care','Custom software','Track mileage across three vehicles. Schedule maintenance and record completed service in each vehicle’s history.','Fleet maintenance','#ff9796','Schedule a service'],
 ['farm','Smart farm','Smart farm','IoT solution','Choose a greenhouse bed and change its moisture target. Run a cycle to see when the pump switches on.','Irrigation control','#b2ee84','Water a crop'],
 ['factory','Factory','Factory floor','Business system','Plan a shift against an order deadline. Compare line capacity, expected output and unfinished units before starting a run.','Production planning','#ffb26b','Plan a shift'],
 ['villa','Villa','Smart villa','IoT solution','Set the temperature and switch the lights in a coastal villa. Watch the house change as you go.','Home automation','#ffbc68','Set the mood'],
 ['rail','Rail','Hill country rail','Mobile app','Pick a train from Kandy to Ella, choose your seats and save a sample ticket.','Seat reservations','#a8d9ff','Choose a seat'],
 ['hr','HR','HR Management','Business system','Choose a team member, request annual leave and review the new balance after approval.','Human resources','#cbb6ff','Review leave'],
 ['solar','Solar','Solar planner','Custom software','Adjust the array size and daily sunlight to estimate how much energy a rooftop can generate.','Energy modelling','#ffce68','Model an array'],
 ['retail','Retail','Tea shop POS','Business system','Ring up a sale, watch the stock count change and take home an itemised sample receipt.','Retail software','#eec784','Ring up a sale'],
 ['booking','Cinema','Private cinema','Web application','Choose a screening room and a start time. Check the price and save a sample pass.','Cinema booking','#ffaaa0','Book a screening'],
 ['fleet','Logistics','Fleet tracker','Mobile app','Dispatch a delivery, follow its route and see the same updates a customer would receive.','Delivery tracking','#a8dfed','Track a delivery'],
 ['clinic','Clinic','Clinic queue','Web application','Issue anonymous tokens at reception, call the next visitor and track the waiting time at each desk.','Queue management','#a2f0e2','Call the next visitor']
];
const safe=t=>t.replaceAll('&','&amp;');
const gallery=`<section id="projects" class="showroom" aria-label="Interactive project concepts" data-active="game">
 <div class="px-backdrop" aria-hidden="true">
   <div class="px-pan">
    <div id="px-photo"><img src="/assets/projects/game.webp" alt="" width="1672" height="941" loading="lazy"><i class="px-room px-0"></i><i class="px-room px-1"></i><i class="px-room px-2"></i></div>
   </div>
 </div>
 <div class="wrap px-layout">
  <div class="px-label"><span class="slashes"></span>Interactive project concepts</div>
  <div class="px-tools">
   <button id="px-watch" aria-haspopup="dialog"><i data-i="play"></i>Play film <span>1:04</span></button>
   <button id="px-share" aria-label="Copy project link" title="Copy project link"><svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-linecap="round"><path d="m10 14 4-4m-4 0 4-4a4.24 4.24 0 0 1 6 6l-4 4m-2-2-4 4a4.24 4.24 0 0 1-6-6l4-4" transform="rotate(-7 12 12)"/></svg></button>
   <output id="px-notice"></output>
  </div>
  <div class="px-copy">
   <div class="px-category"><span id="px-n">01</span><i></i><span id="px-category">Game development</span></div>
   <h2 id="px-title">Tide Rush</h2>
   <p id="px-intro">${concepts[0][4]}</p>
   <div class="px-actions"><a id="px-open" href="/projects/game/">Play all 5 games ↗</a><button id="px-brief" data-brief data-project-type="Game development">Plan a similar project <i data-i="plus"></i></button></div>
  </div>
  <div class="px-panel">
   <div id="px-app"></div>
   <span id="px-status" class="sr" role="status"></span>
  </div>
  <div class="px-shelf">
  <div class="px-banks" role="group" aria-label="Project collections"><button data-bank="0" aria-pressed="true">Featured</button><button data-bank="1" aria-pressed="false">More projects</button><button id="px-all" aria-haspopup="dialog"><i data-i="tiles"></i>All 16</button></div>
  <div class="px-picks" role="group" aria-label="Choose a project">${concepts.map(([key,label,title,type,intro,category,hue],i)=>`
   <button ${i>=8?'hidden ':''}data-concept="${key}" data-title="${title}" data-type="${safe(type)}" data-intro="${intro}" data-category="${category}" data-accent="${hue}" aria-pressed="${!i}" aria-controls="px-app">
    <img src="/assets/projects/${key}.webp" loading="lazy" width="190" height="128" alt=""><span>${label}</span>
   </button>`).join('')}
  </div>
  </div>
 </div>
 </section>
 <dialog id="px-library" aria-label="All project concepts"><div>
  <div class="dlg-bar"><strong>All projects</strong><button class="circle" data-close aria-label="Close project list"><i data-i="x"></i></button></div>
  <div class="px-catalogue">${concepts.map(([k,,name,,,industry])=>`<a href="/projects/${k}/" data-pick="${k}"><img src="/assets/projects/${k}.webp" loading="lazy" alt=""><strong>${k==='game'?'Game arcade':name}</strong><small>${industry}</small></a>`).join('')}</div>
 </div></dialog>
 <dialog id="px-race" aria-label="Tide Rush speedboat race"><div>
  <div class="dlg-bar"><strong>Tide Rush</strong><span id="tr-clock">30 s</span><span id="tr-score">0 pts</span><button class="circle" id="tr-pause" aria-label="Pause game"><i data-i="pause"></i></button><button class="circle" data-close aria-label="Exit race"><i data-i="x"></i></button></div>
  <div class="tr-scene"><canvas id="tr-track" width="1152" height="648" aria-label="Ocean course with three lanes. Steer through the bright gates."></canvas>
   <div id="tr-message"><strong id="tr-result"></strong><span id="tr-caption"></span><button id="tr-resume">Start race</button></div>
  </div>
  <div class="tr-keys" role="group" aria-label="Steering"><button data-lane="-1">Left</button><button data-lane="0">Centre</button><button data-lane="1">Right</button></div>
  <p>Tap a lane or steer with A and D. Use Space to pause.</p>
  <div class="sr" role="status" id="tr-speak"></div>
 </div></dialog>
 <dialog id="px-villa" aria-label="Smart villa room view">
  <div>
   <div class="dlg-bar"><strong>Smart villa <span> / Room view</span></strong><button class="circle" aria-label="Close room view" data-close><i data-i="x"></i></button></div>
   <div class="px-scene">
    <div class="px-property">
     <img src="/assets/projects/villa.webp" loading="lazy" width="1672" height="941" alt="Coastal villa at dusk, with an upstairs suite and a living room overlooking the pool">
     ${['Living room','Suite','Pool'].map((name,i)=>`<i class="px-room px-zone-${i}"></i><button class="px-spot" data-zone="${i}" role="switch" aria-checked="true"><i></i>${name}</button>`).join('')}
    </div>
   </div>
   <div class="px-controlbar">
    <div class="px-segment" role="group" aria-label="Lighting preset"><button data-light="0">Evening</button><button data-light="1">Night</button><button data-light="2">Away</button></div>
    <label for="px-dimmer">Brightness <span id="px-percent"></span></label>
    <input type="range" step="5" min="10" max="100" value="100" id="px-dimmer">
    <div class="px-reading">Estimated power <strong id="px-use" aria-live="polite"></strong></div>
   </div>
  </div>
 </dialog>
 <dialog id="px-cinema" aria-label="Project concept film"><div>
  <div class="dlg-bar"><b>GenX &nbsp; / &nbsp; Project concepts</b><button class="circle" aria-label="Close project film" data-close><i data-i="x"></i></button></div>
  <video src="/media/project-reel.mp4" poster="/assets/projects/game.webp" aria-label="Sixteen animated examples of GenX software, without audio" playsinline muted preload="none" controls width="1280" height="720"></video>
  <div class="px-chapters" role="group" aria-label="Film chapters">${concepts.map(([,label])=>`<button>${label}</button>`).join('')}</div>
  <button id="px-try">Try this project <i data-i="tap"></i></button>
 </div></dialog>`;
module.exports={concepts,gallery};
