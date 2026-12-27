/* Render a silent, four-second chapter for each project with node tools/project-film.cjs */
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {concepts}=require('../src/content/projects.js');
for(const face of ['sans','bold','mono'])GlobalFonts.registerFromPath('public/assets/type/'+face+'.woff','Gen'+face);
const W=1280,H=720,FPS=24,canvas=createCanvas(W,H),c=canvas.getContext('2d');
const white='#fff',grey='#d1d5de',ink='#101523',dim='#ffffff21';
const smooth=x=>Math.min(1,Math.max(x,0))**2*(3-2*Math.min(1,Math.max(x,0)));
const box=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const txt=(s,x,y,size,col=white,face='sans',align='left',width=980)=>{c.font=size+'px Gen'+face;c.fillStyle=col;c.textAlign=align;c.fillText(s,x,y,width)};
const dot=(x,y,r,col)=>box(x-r,y-r,2*r,2*r,r,col);
const line=(x,y,w,h,col=dim)=>box(x,y,w,h,0,col);
const tide=require('../src/graphics/tide.js').default,water=createCanvas(640,360);
function screen(i,t,a,pic){
 const id=concepts[i][0];
 let k=smooth((t-.6)/2.6);
 c.save();c.translate(806,160+35*(1-smooth((t-.22)/.7)));c.globalAlpha*=smooth((t-.22)/.62);
 box(0,0,394,400,32,'#09101af0');box(0,0,394,1,0,'#ffffff40');
 dot(36,40,5,a);txt(concepts[i][7],54,48,22,white,'bold');line(28,81,338,1);
 if(id==='game'){
  c.save();c.beginPath();c.roundRect(20,107,354,199,16);c.clip();
  const z=smooth((t-2.75)/.86);
  tide.render(water,t,z,0,[0,1,-1,1]);c.drawImage(water,20,107,354,199);c.restore();
  txt('Tide Rush',28,356,24);txt(t>2.6?'100 pts':'0 pts',363,356,23,a,'mono','right')
 }else if(['restaurant','hotel','vehicles','clinic'].includes(id)){
  const [topic,rows,amount]={
   restaurant:['Table 01',['Pepper steak','House salad','Lime soda'],'Rs. 4,500'],
   hotel:['Ocean suite',['Reserved','Checked in','Checked out'],'2 nights'],
   vehicles:['Van 01',['Service due','Booked','Serviced'],'45,000 km'],
   clinic:['Desk 01',['Ticket issued','In queue','Now serving'],'A–014']
  }[id];txt(topic,30,140,28);txt(amount,361,140,20,a,'mono','right');
  rows.forEach((s,n)=>{const y=200+n*65,u=smooth((t-.48-n*.63)/.65);box(29,y-26,336,54,12,dim);txt(s,45,y+8,19);if(u>0){dot(336,y,14*u,a);if(u>.85)txt('✓',336,y+7,17,ink,'sans','center')}})
 }else if(id==='analytics'){
  const amounts=[42,48,53,49,56,61,65,70,74,78];
  txt('Next week',30,145,21);txt(Math.round(78*k)+' units',360,154,39,a,'sans','right');
  for(let n=0;n<amounts.length;n++){
   const h=amounts[n]*1.8*smooth((t-.45-n*.18)/.76);
   if(h>0)box(31+n*34,325-h,24,h,5,n<8?grey:a)
  }
  txt('Weekly sales',31,362,18,grey);txt('Forecast',362,362,18,a,'sans','right')
 }else if(['farm','stock','factory'].includes(id)){
  const [topic,label,from,to,suffix]={
   stock:['Main warehouse','Units on hand',12,62,''],
   farm:['Basil bed','Soil moisture',34,62,'%'],
   factory:['Assembly line','Shift output',0,432,' units']
  }[id];
  txt(topic,30,142,25);txt(Math.round(from+(to-from)*k)+suffix,30,236,55,a);
  for(let n=0;n<30;n++)box(31+n*11.15,266,7,45,3,n<(from+(to-from)*k)/to*30?a:dim);
  txt(label,30,358,19,grey)
 }else if(id==='villa'){
  const arc=(n,stroke)=>{c.beginPath();c.arc(197,226,98,.75*Math.PI,Math.PI*(.75+1.5*n));c.lineWidth=12;c.strokeStyle=stroke;c.lineCap='round';c.stroke()};
  arc(1,dim);arc(.15+k*.55,a);
  txt(Math.round(18+k*6)+'°',197,249,67,white,'sans','center');
  txt('SUITE    /    COOLING',197,353,16,a,'mono','center')
 }else if(id==='rail'||id==='booking'){
  const cinema=id==='booking';
  for(let n=0;n<16;n++){
   const on=cinema?[4,5,6,7,9,10]:[6,7],active=on.includes(n)&&k>(on.indexOf(n)+1)*.145;
   const x=49+n%4*73+(n%4>1?26:0),y=111+Math.floor(n/4)*53;
   box(x,y,52,40,10,active?a:dim);txt('ABCD'[n>>2]+(n%4+1),x+26,y+26,17,active?ink:white,'mono','center');
  }
  txt(cinema?'Family  /  8 PM':'Kandy  /  Ella',30,360,21);
  txt(cinema?'6 guests':'2 seats',362,360,20,a,'bold','right')
 }else if(id==='hr'){
  txt('Amaya Fernando',30,145,27);txt('Annual leave   /   2 days',30,187,20,grey);
  txt(Math.round(12-2*k)+' days left',30,268,44,a);
  box(30,318,334,52,16,t<2.3?dim:a);txt(t<2.3?'Awaiting review':'Leave approved',197,351,21,t<2.3?white:ink,'bold','center')
 }else if(id==='solar'){
  txt(Math.round(648*k)+' kWh',29,159,46);txt('Estimated monthly output',31,191,19,grey);
  for(let n=0;n<21;n++){const h=4+Math.pow(Math.sin(n/20*Math.PI),1.9)*123*smooth((t-.45-n*.07)/1.15);box(32+n*16,359-h,10,h,5,a)}
 }else if(id==='retail'){
  let qty=1+Math.floor(k*2.8);
  ['Black tea','Cinnamon','Pepper'].forEach((s,n)=>{let y=139+n*69;txt(s,31,y,22);txt('× '+(n||qty),360,y,24,a,'mono','right');line(31,y+25,329,1)});
  txt('Total',31,352,24);txt('Rs. '+(qty*1250+2170).toLocaleString('en-US'),360,353,31,white,'bold','right')
 }else{
  const route=z=>[52+z*290,217+Math.sin(1.96*Math.PI*z+.4)*55-(z-.5)*77];
  for(let x=0;x<301;x++)dot(...route(x/300),2,x/300<=k?a:grey);
  [0,.5,1].forEach(x=>dot(...route(x),7,white));
  dot(...route(k),22,a+'44');dot(...route(k),11,a);
  txt('GX-204',30,360,21,grey,'mono');txt(k>=.999?'Delivered':k?'In transit':'Packed',363,360,22,a,'bold','right')
 }
 c.restore()
}
function frame(i,t,pic){
 const [key,label,name,type,body,category,a]=concepts[i];
 c.globalAlpha=1;c.fillStyle=ink;c.fillRect(0,0,W,H);
 c.globalAlpha=Math.min(.25+.75*smooth(t/.32),1-smooth((t-3.68)/.32));
 const w=W*1.04;c.drawImage(pic,-22,0,w,H);
 const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#030713ce');g.addColorStop(.64,'#08091223');g.addColorStop(1,'#060a1342');c.fillStyle=g;c.fillRect(0,0,W,H);
 const enter=smooth(t/.73);
 c.save();c.translate(80,38*(1-enter));c.globalAlpha*=enter;
 txt('GENX    /    PROJECTS                                      '+String(i+1).padStart(2,'0')+'  OF  '+concepts.length,0,103,17,white,'mono');
 txt(category.toUpperCase(),3,305,21,a,'mono');txt(name,0,405,89,white,'sans','left',665);
 line(4,451,204,3,'#ffffff66');line(4,451,204*t/4,3,a);c.restore();
 screen(i,t,a,pic);
 for(let n=0;n<concepts.length;n++)box(80+n*70,641,64,3,1,n===i?a:n<i?'#fff9':'#fff4');
}
const flows=require('../src/content/flows.js').default;
function tour(i,t,pic){
 const [id,,,,,cat,a]=concepts[i],data=flows[id];
 if(t<4){frame(i,t,pic);return}
 c.globalAlpha=1;c.fillStyle=ink;c.fillRect(0,0,W,H);
 c.globalAlpha=smooth((t-4)*2.5);c.drawImage(pic,0,0,W,H);
 const v=c.createLinearGradient(0,0,W,0);v.addColorStop(0,'#050914fc');v.addColorStop(.5,'#090e18cf');v.addColorStop(1,'#03132025');c.fillStyle=v;c.fillRect(0,0,W,H);
 txt('GENX  /  '+cat.toUpperCase(),82,116,21,a,'mono');
 txt(data[0],78,217,68,white,'sans','left',820);
 for(let j=1;j<=3;j++){
  const k=smooth((t-4.05-(j-1)*.72)/.58);
  c.save();c.globalAlpha*=k;c.translate(80+25*(1-k),244+j*97);
  dot(26,-12,26,a);txt(String(j),26,-4,22,ink,'bold','center');txt(data[j],84,0,37);c.restore()
 }
 line(80,625,1120,3,dim);line(80,625,1120*(t-4)/4,3,a)
}
require('fs').mkdirSync('public/media/projects',{recursive:true});
(async()=>{
 const encode=out=>spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(FPS),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-threads','3','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const encoder=encode('public/media/project-reel.mp4');
 const done=once(encoder,'close');
 for(const [i,[key]] of concepts.entries()){
  const pic=await loadImage('public/assets/projects/'+key+'.webp');
  const film=encode('public/media/projects/'+key+'.mp4'),finish=once(film,'close');
  for(let n=0;n<FPS*8;n++){
   tour(i,n/FPS,pic);const buf=Buffer.from(canvas.data());
   if(n<FPS*4&&!encoder.stdin.write(buf))await once(encoder.stdin,'drain');
   if(!film.stdin.write(buf))await once(film.stdin,'drain')
  }
  film.stdin.end();if((await finish)[0])throw Error(key);console.log(key)

 }
 encoder.stdin.end();if((await done)[0])throw Error('Project film did not encode');
 require('./arcade-film.cjs');
})().catch(e=>{console.error(e);process.exit(1)});
