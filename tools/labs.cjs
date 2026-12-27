// Each page pairs a demonstration with a working, local example.
const labs={
 'web-applications':['booking','Plan a screening','Choose a room and a start time. See the duration, capacity and total before making a reservation.','Screening room',
   '<label>Room<select id="room"><option value="3200">Duo · 2 seats</option><option value="5500">Family · 6 seats</option></select></label><label>Session<select id="hour"><option value="0">2 PM – 4 PM</option><option value="500">5 PM – 7 PM</option><option value="1000">8 PM – 10 PM</option></select></label>','Hold session'],
 'mobile-apps':['fleet','Deliver offline','Switch off the simulated network, mark a delivery complete and reconnect. The app keeps proof on the phone until it can sync.','Driver app','<label class="toggle"><input id="connected" type="checkbox" checked>Network available</label><div class="stub">GX-204 · Park Street</div>','Complete delivery'],
 'business-systems':['retail','Reserve stock','Allocate an order, then cancel it to release the units. See what the next customer can buy.','Warehouse',
  '<label>Order size <b data-meter="stock"></b><input id="stock" type="range" min="1" max="60" value="12"></label>','Reserve units'],
 'ai-automation':['intelligence','Review the draft','Pick a sample request and review a suggested reply. This simulation uses prepared examples to show where a person makes the decision.','Support inbox',
  '<label>Customer message<select id="request"><option>Can I move to Friday?</option><option>Where is my order?</option><option>I was charged twice.</option></select></label><div class="stub" id="draft"></div>','Approve draft'],
 'cloud-integrations':['studio','Retry a delivery','Send an order to the ERP. Then retry with the same order reference. Check how many records exist after each attempt.','Orders API',
  '<div class="stub">Order GX-204 · 12 items</div>','Send order'],
 'ui-ux-design':['workspace','Test a ticket layout','Switch the type size and check whether the ticket information and purchase action remain easy to read.','Type preview',
  '<label>Text size <b data-meter="scale"></b><input type="range" id="scale" min="100" max="200" step="10" value="110"></label><div id="ticket"><strong>Design forum</strong><span>Saturday · Day pass</span></div>','Select pass'],
 'iot-solutions':['devices','Control the climate','Change the simulated temperature. Disconnect the gateway to see the local fan rule keep working without the cloud.','Glasshouse 04',
  '<label>Temperature <b data-meter="degrees"></b><input id="degrees" type="range" min="16" max="40" value="24"></label><label class="toggle"><input id="connected" type="checkbox" checked>Cloud connected</label>','Simulate heatwave'],
 'game-development':['play','Fly the canyon','Steer through three gates. Use the left and right keys, drag across the course or tap a lane to line up your craft.','Canyon flight',
  '<canvas id="course" width="960" height="720" tabindex="0" aria-label="Canyon flight. Use left and right arrow keys to change lanes."></canvas><div class="steer" role="group" aria-label="Flight lane"><button data-lane="-1">Left</button><button data-lane="0">Centre</button><button data-lane="1">Right</button></div>','Start flight'],
 'digital-marketing':['launch','Compare conversions','Each version gets 500 visits. Adjust the number of leads on page B to compare conversion rates with page A.','Campaign comparison',
  '<label>Page B leads <b data-meter="leads"></b><input id="leads" type="range" min="0" max="100" value="35"></label><div id="baseline" class="stub">Page A · 20 leads · 4%</div>','Reset comparison'],
 'custom-software':['workspace','Price a booking','Choose a duration and prepare a quote at Rs. 600 per hour. Send it for simulated approval to lock the price.','Studio hire',
  '<label>Hours <b data-meter="hours"></b><input id="hours" type="range" min="1" max="12" value="2"></label>','Request approval']
};
module.exports=(d)=>{
 const [image,title,guide,label,fields,action]=labs[d.id];
 return `<section id="hands-on" class="hands-on" data-lab="${d.id}">
   <img loading="lazy" class="lab-image" alt="" src="/assets/stories/${image}.webp">
   <div class="wrap block lab-content">
    <div class="lab-title"><div class="eyebrow"><span class="slashes"></span>Interactive example</div>
     <h2>${title}.</h2><p>${guide}</p>${d.id==='game-development'?'<a class="btn hollow" href="/projects/game/">Play all 5 arcade games <i data-i="game"></i></a>':'<a class="btn hollow" href="#workflow">How it works</a>'}</div>
    <div class="experiment">
     <div class="sample-title"><b>${label}</b><small>${d.id==='game-development'?'Playable demo':'Sample data'}</small></div>
     ${fields}
     <output id="answer" aria-live="polite"></output>
     <div class="lab-actions"><button id="run-lab">${action}</button>${d.id==='ai-automation'?'<button id="escalate">Escalate</button>':d.id==='cloud-integrations'?'<button id="reset-lab">Reset</button>':''}</div>
    </div>
   </div>
  </section>`
}
