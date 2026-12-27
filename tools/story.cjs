// One illustrative story shared by every page with the main GenX navigation.
const scenes=[
 ['Data gathering','The morning rush.','We count orders at a busy bakery and ask customers what slows them down. Everyone waits in the same queue.'],
 ['Planning','A quicker pickup.','The baker helps us sketch a simpler way to order. Choose a pastry, pay online and pick a time.'],
 ['Coding','The last croissant.','We connect the app to the till. When the last croissant sells in the shop, it disappears from the app.'],
 ['Deployment','Opening day.','We launch online orders before breakfast. The first order lands on the baker’s screen.'],
 ['Aftercare','A missing alert.','The baker calls about a silent order alert. We fix it and test the next notification together.'],
 ['Customer benefits','Skip the queue.','A customer walks in, picks up a warm pastry and still has time to catch the train.'],
 ['Marketing','Word gets around.','We share a breakfast offer with the neighbourhood and track how many visits turn into orders.']
];
module.exports=(brand,services)=>`<footer class="gx-end">
  <section class="gx-story" id="story" aria-label="A bakery’s story with GenX">
    <div class="gx-illustration" aria-hidden="true"></div>
    <div class="wrap gx-script">
      <div class="gx-captions">${scenes.map(([phase,title,copy],i)=>`
        <div class="gx-chapter"${i?' hidden':''}>
          <div class="gx-phase">${phase}</div>
          <h2>${title}</h2><p>${copy}</p>
        </div>`).join('')}
      </div>
      <div class="gx-playback" hidden>
        <button type="button" class="gx-toggle" aria-label="Pause story">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path class="gx-pause" d="M6 5h4v14H6zM14 5h4v14h-4z"/><path class="gx-play" d="M7 4l13 8-13 8z"/></svg>
        </button>
        <div class="gx-tracks" role="group" aria-label="Choose a chapter">${scenes.map(([phase],i)=>
         `<button type="button" aria-label="${phase}"${i===0?' aria-current="step"':''}><span aria-hidden="true">${phase}</span></button>`).join('')}</div>
      </div>
    </div>
  </section>
  <div class="wrap foot">${brand}${services?`<a href="/services/">${services}</a>`:''}<a href="#${services?'top':'home'}">Back to top</a></div>
</footer>
<script src="/story.js" defer></script>`;
