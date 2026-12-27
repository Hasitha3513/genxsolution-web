/* Original silent product films. Run node tools/films.cjs [slug ...] with
   @napi-rs/canvas and ffmpeg (libx264). --stills only renders posters. */
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),{once}=require('node:events'),fs=require('node:fs');
const {sin,cos,PI}=Math,TAU=PI*2,FPS=24,SEC=9,W=1280,H=960;
const films={
  'web-applications':['#d1fc3c',booking,2.9],
  'mobile-apps':['#79ceff',delivery,3.3],
  'business-systems':['#ffc370',inventory,4.6],
  'ai-automation':['#c3a1ff',inbox,4.6],
  'cloud-integrations':['#59f3cd',events,4.7],
  'ui-ux-design':['#ff987d',prototype,4.18],
  'iot-solutions':['#5df7d4',telemetry,5.15],
  'game-development':['#9eb1ff',race,4.7],
  'digital-marketing':['#ffa977',campaign,6.9],
  'custom-software':['#8bd7ff',quote,3.46]
};
for(const face of ['sans','bold','mono']) GlobalFonts.registerFromPath('public/assets/type/'+face+'.woff','Gen'+face);
const canvas=createCanvas(W,H),c=canvas.getContext('2d');
let a,t,theta;
const white='#f6f7fa',muted='#a8b0ba',line='#ffffff27',dark='#0b0d10';
function box(x,y,w,h,r,f,b,l=1.5){
 c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
}
function dot(x,y,r,f){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
function arc(x,y,r,p,col,l=3){c.beginPath();c.arc(x,y,r,-PI/2,p*TAU-PI/2);c.lineWidth=l;c.strokeStyle=col;c.stroke()}
function text(str,x,y,size=21,col=white,font='sans',align='left'){
 c.fillStyle=col;c.font=size+'px Gen'+font;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function path(coords,col,width=2){
 c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function check(x,y,r,col=dark){path([x-r,y,x-r*.32,y+r*.64,x+r,y-r*.75],col,r*.29)}
function layer(alpha,fn,dy=0,dx=0){
 if(alpha<=0)return;c.save();c.globalAlpha*=alpha;c.translate(dx,dy);fn();c.restore()
}
function ease(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const step=(s,d=.55)=>ease((t-s)/d)*(1-ease((t-8.1)/.9));
function gradient(x,y,r,from,to){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,from);g.addColorStop(1,to);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function sheet(x,y,w,h,r=22){
 const g=c.createLinearGradient(x,y,x+w*.72,y+h);
 ['#30333a','#191d23','#111418','#1c2026'].forEach((v,i)=>g.addColorStop([0,.25,.71,1][i],v));
 c.save();c.shadowColor='#000c';c.shadowBlur=42;c.shadowOffsetY=20;box(x,y,w,h,r,g);c.restore();
 box(x,y,w,h,r,null,'#fff4',1.8);
}
function label(s,x,y,col=a){text(s,x,y,16,col,'mono')}
function pill(s,x,y,w,f=a,col=dark){box(x,y,w,44,22,f);text(s,x+w/2,y+22,19,col,'bold','center')}
function pointer(x,y,tap){
 c.save();c.translate(x,y);c.scale(1-.22*tap,1-.22*tap);
 c.beginPath();for(const [u,v] of [[0,0],[11,36],[17,22],[32,16],[0,0]])c.lineTo(u,v);c.fillStyle=white;c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();c.restore()
}
function toast(x,y,w,title,body,p){
 layer(p,()=>{sheet(x,y,w,88,17);dot(x+44,y+44,21,a);check(x+44,y+44,10);text(title,x+85,y+31,22,white,'bold');text(body,x+85,y+60,18,muted)},(1-p)*32)
}
function background(){
 c.fillStyle='#080a0d';c.fillRect(0,0,960,720);
 gradient(488+cos(theta)*144,296+sin(theta)*52,470,a+'31',a+'00');
 c.save();c.translate(480,360);c.rotate(-.37+.11*cos(theta));
 for(let n=0;n<12;n++){
   c.beginPath();c.ellipse(0,0,498+n*11,158+n*11,.12*sin(theta+n*.14),0,TAU);
   c.strokeStyle=a+(n%4?'16':'42');c.lineWidth=n%4?.64:1;c.stroke();
   const u=theta*(1+n%2)+n*3.81;
   c.save();c.rotate(.12*sin(theta+n*.14));const x=(498+n*11)*cos(u),y=(158+n*11)*sin(u);
   gradient(x,y,24,a+'4a',a+'00');dot(x,y,2.3,a);c.restore()
 }
 c.restore();
 for(let i=0;i<580;i++){
   const x=(i*327.29+i*i*76.73)%960+8*sin(theta+i),y=(i*211.31+i*i*53.13)%720+5*cos(theta+i);
   dot(x,y,i%9?.75:1.44,i%7?a+'48':'#ffffff79')
 }
}
function booking(){
 const b=step(1.7,.25),d=step(3.15,.27),ok=step(5.23),p=step(.25,1.43),q=step(1.98,1.2),z=step(3.5,1.54);
 sheet(109,105,742,505,26);
 for(let i=0;i<3;i++)dot(145+i*22,140,5,i===0?a:'#ffffff58');
 text('STUDIO   /   BOOKING',478,141,16,muted,'mono','center');path([109,174,851,174],line,1.5);
 text('Choose a session',158,230,38,white,'bold');label('JUNE',741,234);
 ['MON','TUE','WED','THU','FRI'].forEach((day,i)=>{
  const x=160+i*132;box(x,279,112,109,16,'#ffffff07',line);
  const selected=i===2&&b>.2;if(selected)box(x,279,112,109,16,a+'1f',a,2);
  text(day,x+56,310,17,selected?a:muted,'mono','center');text(14+i,x+56,352,33,selected?a:white,'bold','center')
 });
 ['10 AM','12 PM','2 PM','4 PM'].forEach((time,i)=>{
  const x=160+i*165;box(x,414,145,54,27,null,i===2&&d>.2?a:line);text(time,x+72,441,21,i===2&&d>.2?a:white,'bold','center')
 });
 path([160,501,799,501],line,1);
 text(d>.2?'Wed, Jun 16   /   2 PM':b>.2?'Select a time':'Select a date',160,551,21,muted);
 pill('Book session',599,529,202,d>.2?a:'#373b40',d>.2?dark:muted);
 layer(1-ok,()=>pointer(277+213*p+92*q+117*z,486-133*p+92*q+110*z,Math.max(sin(b*PI),sin(d*PI),sin(ok*PI))));
 layer(ok,()=>{box(109,105,742,505,26,'#080b0eac');sheet(233,239,494,236);dot(480,302,34,a);check(480,302,16);text('Booking confirmed',480,380,34,white,'bold','center');text('Wed, Jun 16   /   2 PM',480,426,23,muted,'sans','center')},20*(1-ok))
}
function delivery(){
 const s=step(.25,4.35),p=step(4.6),done=step(6.2);
 sheet(297,42,366,636,49);box(308,53,344,614,39,'#0f1319','#ffffff33');box(429,68,102,20,12,'#000');
 text('My route',338,133,31,white,'bold');label('03 / 03',558,133);
 c.save();box(324,174,312,271,21,'#1f2a32');c.clip();c.translate(470,298);c.rotate(-.35);
 for(let i=-6;i<6;i++){path([-280,i*45,280,i*45],i%3?'#303f4b':'#3a4d5a',i%3?6:10);path([i*54,-280,i*54,280],'#31404a',7)}
 c.restore();
 const pts=[[362,395],[407,379],[387,323],[492,285],[511,334],[599,302],[574,234]];
 path(pts.flat(),'#0c1319',12);path(pts.flat(),'#7199b4',5);
 const ix=Math.min(Math.floor(s*6),5),f=s*6-ix;
 const [x,y]=pts[ix].map((v,j)=>v+(pts[ix+1][j]-v)*f);
 dot(574,234,11,white);dot(574,234,6,dark);
 path([...pts.slice(0,ix+1).flat(),x,y],a,6);
 dot(x,y,26+6*sin(theta*5),a+'35');dot(x,y,14,white);dot(x,y,10,'#258ac6');
 label('DROP-OFF',338,482);text('Park Street',338,524,28,white,'bold');
 pill(done>.5?'Delivered':'Confirm delivery',339,566,279,p>.5?a:'#293944',p>.5?dark:muted);
 box(421,644,118,5,3,white);
 layer(1-done,()=>{sheet(125,202,215,84);text('Route progress',147,232,18,white,'bold');box(146,257,170,6,3,line);if(s>.04)box(146,257,s*170,6,3,a)},0,12*sin(theta));
 layer(p*(1-done),()=>{sheet(616,368,222,80);dot(651,408,10,a);text('At destination',677,408,20,white,'bold')},(1-p)*16);
 layer(step(5.6,.6)*(1-done),()=>arc(482,588,30,1,white,3));
 toast(461,345,385,'Delivery recorded','Proof saved to device',done)
}
function inventory(){
 const p=step(1.4),q=step(3.5,.8),w=step(5.7,.5);
 sheet(103,127,754,466);
 text('Order desk',151,189,37,white,'bold');label('WAREHOUSE  A',668,187);
 path([103,233,857,233],line);
 label('ORDER',151,276,muted);label('QUANTITY',373,276,muted);label('STATUS',597,276,muted);
 text('#GX-142',151,329,28,white,'bold');text('12 units',373,329,25);
 pill(w>.5?'Dispatched':p>.5?'Reserved':'New order',591,307,216,p>.5?a:'#333840',p>.5?dark:white);
 box(150,390,659,150,17,'#070a0d77',line);
 label('AVAILABLE STOCK',181,430);text(60-Math.round(p*12)+' units',180,489,36,white,'bold');
 for(let i=0;i<20;i++)box(427+17.7*i,430,10,70,4,i<20-Math.round(p*4)?a:'#ffffff1c');
 layer(q,()=>{sheet(429,450,467,165,18);label('DISPATCH QUEUE',465,488);text('GX-142',465,552,28,white,'bold');
  for(let i=0;i<3;i++){dot(621+i*67,554,9,i<2||w>.5?a:'#737577');if(i<2)path([636+i*67,554,673+i*67,554],line,4)}
  if(w>.5){dot(820,554,21,a);check(820,554,10)}
 },45*(1-q));
 layer(1-p,()=>pointer(523+176*step(0,1.35),375-38*step(0,1.35),sin(PI*p)))
}
function inbox(){
 const p=step(1.15,.88),q=step(2.28),d=step(3.36),z=step(5.68),ok=step(6.6);
 sheet(110,98,698,309);label('INBOX   /   NEW MESSAGE',155,152);
 text('Can I move my booking',155,230,38,white,'bold');text('to Friday afternoon?',155,288,38,white,'bold');
 layer(p,()=>{box(195,260,326*p,55,8,a+'20');path([199,316,199+319*p,316],a,3)});
 if(p>0&&p<1)path([197+326*p,241,197+326*p,330],a,2);
 layer(q,()=>{sheet(237,360,626,256);label('SUGGESTED ACTION',282,409);text('Reschedule booking',282,462,31,white,'bold');
 layer(d,()=>{path([282,504,812,504],line);text(ok>.45?'Agent approved':'Needs review',282,556,23,white,'bold');pill(ok>.45?'Ready to reply':'Review draft',605,534,208)},16*(1-d));
 layer(d*(1-ok),()=>pointer(495+206*z,503+59*z,sin(PI*ok)))},(1-q)*45)
}
function events(){
 const p=step(.1,1.5),q=step(1.8,1.3),r=step(3.2),z=step(4.41,1.8),ok=step(6.36);
 text('Order events',480,132,40,white,'bold','center');
 const nodes=[149,480,811];
 for(let i=0;i<2;i++){
  const x=nodes[i]+76;path([x,344,x+179,344],'#ffffff36',3);
  const f=i===0?p:q;path([x,344,x+179*f,344],i===1&&r>.5&&z<.9?'#ff946b':a,4);
  if(f>0&&f<1){gradient(x+f*179,344,34,a+'ad',a+'00');dot(x+f*179,344,7,white)}
 }
 nodes.forEach((x,i)=>{
  const warn=i===2&&r>.5&&ok<.4,active=i===0||i===1&&p>.8||i===2&&ok>.5,col=warn?'#ff946b':active?a:muted;
  sheet(x-76,268,152,152,28);box(x-76,268,152,152,28,null,col+'aa',2);
  if(!i){box(x-26,328,52,43,6,null,col,4);arc(x,329,14,.5,col,4);path([x-14,329,x-14,319,x+14,319,x+14,329],col,4)}
  if(i===1)for(let k=-1;k<2;k++){box(x-32,338+k*22,64,13,4,null,col,3);dot(x+21,344+k*22,2.6,col)}
  if(i===2)for(let k=-1;k<2;k++)path([x-25,344+k*23,x+25,344+k*23,x+25,360+k*23,x-25,360+k*23,x-25,344+k*23],col,3);
  text(['Store','Queue','ERP'][i],x,465,25,white,'bold','center');
 });
 if(z>.002){const x=550+z*194,y=300-70*sin(PI*z);c.beginPath();for(let i=0;i<=z*64;i++)c.lineTo(550+194*i/64,300-70*sin(PI*i/64));c.strokeStyle=a;c.lineWidth=3;c.stroke();dot(x,y,7,a)}
 pill(ok>.5?'Synced once':z>.05?'Retrying delivery':r>.4?'Timeout  /  queued':p>.8?'Sending order':'Order created',353,550,254,r>.4&&z<.05?'#ff946b':a)
}
function prototype(){
 const p=step(1.1,4.2),q=step(6.67),x=119+718*p;
 const screen=final=>{
  sheet(120,117,720,490);
  if(final){
   c.save();box(146,143,302,438,17,'#ffb18e');c.clip();
   const g=c.createLinearGradient(146,143,390,595);g.addColorStop(0,'#ffe3a6');g.addColorStop(.5,'#ff875f');g.addColorStop(1,'#a43138');c.fillStyle=g;c.fillRect(145,142,308,444);
   for(let i=0;i<78;i++){
    c.beginPath();c.moveTo(110,303+i*4);c.bezierCurveTo(273,134+4*i,273,522+sin(theta)*22+i*2,491,222+i*4);c.lineWidth=2.3;c.strokeStyle=i%4?'#692d3c9d':'#fbe0d0';c.stroke()
   }
   c.restore();text('Forma',173,207,55,'#361d23','bold');text('DESIGN FORUM',171,261,19,'#361d23','mono');
   label('TICKETS',495,204);text('Day pass',495,263,39,white,'bold');text('Saturday, June 12',495,325,23,muted);
   path([495,381,789,381],line);text('General entry',495,423,23);text('1',770,423,22,white,'bold');
   pill(q>.5?'Pass selected':'Select pass',493,500,297);
  }else{
   box(146,143,302,438,17,'#ffffff08',line);path([154,152,440,573],line);path([440,152,154,573],line);
   for(const [y,w,h] of [[195,100,16],[246,218,34],[314,240,22],[406,176,24],[500,297,44]])box(495,y,w,h,h/3,'#ffffff21')
  }
 };
 screen(false);c.save();c.beginPath();c.rect(88,80,x-88,585);c.clip();screen(true);c.restore();
 layer(1-step(5.4),()=>{path([x,93,x,630],a,3);dot(x,93,7,a);dot(x,630,7,a)});
 layer(step(5.32)*(1-q),()=>pointer(729-73*step(5.72,.92),412+126*step(5.72,.92),sin(PI*q)))
}
const flight=require('../src/graphics/flight.js');
function race(){
 const p=step(.35,1.88),q=step(2.78,1.95),r=step(5.46,1.82);
 const x=-.58*p+1.04*q-.68*r;
 flight.draw(c,t,x,-sin(p*PI)+sin(q*PI)-sin(r*PI),Math.min(Math.floor(t/2.5),3),t>=7.6)
}
function telemetry(){
 const rise=step(.58,3.6),fall=step(5,2.73),value=Math.round(24+8*rise-5*fall),high=value>=30;
 sheet(93,99,774,522);
 text('Glasshouse 04',146,168,34,white,'bold');pill(high?'Cooling on':'Monitoring',613,143,198,high?'#ffb083':a);
 label('AIR TEMPERATURE',148,244);text(value+'°C',144,309,73,white,'bold');
 for(let i=0;i<4;i++)path([146,399+i*42,811,399+i*42],line);
 const point=u=>[147+u*664,530-132*ease((u*8.1-.58)/3.6)+82.5*ease((u*8.1-5)/2.73)];
 const data=[];for(let j=0;j<121;j++)data.push(...point(j/120*Math.min(t/8.1,1)));
 if(t>8.1)data.push(811,530-(value-24)*16.5);
 path(data,a,6);dot(...data.slice(-2),10,white);c.save();c.setLineDash([8,12]);path([147,431,810,431],'#ffb083',3);c.restore();
 text('Fan threshold    30°C',812,353,23,'#ffb083','sans','right')
}
function campaign(){
 const variant=step(1.45),read=step(2.2,3.18),winner=step(5.9,.5);
 sheet(95,100,770,518);label('CAMPAIGN REPORT',148,164);text('Which page wins?',146,229,43,white,'bold');
 text('500 visits per version',146,282,23,muted);
 for(const [i,n] of [20,35].entries()){
   const y=365+i*93,k=i===1?variant:1;
   layer(k,()=>{text(i?'B':'A',149,y,25,white,'bold');box(198,y-14,433,28,14,'#ffffff20');if(read>0)box(198,y-14,433*n/40*read,28,14,i?a:'#b2bad0');text(Math.round(n*read)+' leads',677,y,25,i?a:white,'bold')});
 }
 layer(winner,()=>pill('B converts at 7%',143,529,257));
}
function quote(){
 const add=step(2,.67),approve=step(5.1),total=1200+600*Math.round(add);
 sheet(128,91,704,534);label('CUSTOM QUOTE',181,161);text('Studio hire',179,227,41,white,'bold');
 text('Hours',180,315,27,muted);
 for(const i of [0,1]){box(572+i*104,290,51,51,13,'#ffffff15');text(i?'+':'−',596+i*104,316,26,white,'bold','center')}
 text(Math.round(2+add)+'',649,316,27,white,'bold','center');
 path([181,373,770,373],line);text('Total',180,432,27,muted);text('Rs. '+total.toLocaleString('en-US'),740,432,40,white,'bold','right');
 pill(approve>.4?'Sent for approval':'Request approval',181,512,548);
 layer(1-approve,()=>pointer(705-174*step(3.01,1.9),317+224*step(3.01,1.9),sin(add*PI)+sin(approve*PI)));
}
async function render(id){
 const [color,fn,poster]=films[id];a=color;
 const file='public/media/'+id;
 function frame(time){
  t=time;theta=t/SEC*TAU;c.setTransform(W/960,0,0,H/720,0,0);c.lineCap=c.lineJoin='round';background();layer(1,fn,fn===race?0:6*sin(theta));
 }
 frame(poster);fs.writeFileSync(file+'.webp',canvas.toBuffer('image/webp',93));
 if(process.argv.includes('--stills'))return;
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(FPS),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-threads','3','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',file+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const complete=once(proc,'close');
 for(let i=0;i<SEC*FPS;i++){
  frame(i/FPS);if(!proc.stdin.write(Buffer.from(canvas.data())))await once(proc.stdin,'drain')
 }
 proc.stdin.end();if((await complete)[0])throw Error('Video encoding failed');console.log('Wrote '+id)
}
(async()=>{const selected=process.argv.slice(2).filter(id=>id in films);for(const id of selected.length?selected:Object.keys(films))await render(id)})().catch(e=>{console.error(e);process.exitCode=1});
