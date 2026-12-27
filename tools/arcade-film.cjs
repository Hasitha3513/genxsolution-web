// Capture five playable scenes with the same renderers as the arcade.
const fs=require('fs'),vm=require('vm'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const {spawn}=require('child_process'),{once}=require('events'),Tide=require('../src/graphics/tide.js').default;
const canvas=createCanvas(1280,720),ctx=canvas.getContext('2d'),stage=createCanvas(960,540);
for(const f of ['bold','sans'])GlobalFonts.registerFromPath('public/assets/type/'+f+'.woff','DM');
const source=fs.readFileSync('src/projects/arcade.js','utf8');
const env={c:stage.getContext('2d'),range:n=>Array.from({length:n},(_,i)=>i),finish:()=>{}};
vm.createContext(env);
vm.runInContext(`let score=0,elapsed=0,sparks=[],keys={},model;
 ${source.slice(source.search(/const\s*\{\s*min,/),source.indexOf('function pick('))}
 ${source.slice(source.indexOf('function haze('),source.indexOf('function hud('))}
 function begin(i){
  elapsed=0;score=0;sparks=[];model=engines[i].init();
  if(i===2)model.items.push({x:510,h:54,gold:true});
  if(i===4){model.wait=0;model.vy=20}
 }
 function render(i,n){
  elapsed+=1/24;
  if(i===1){model.target={x:440+sin(elapsed*3)*194,y:401}}
  if(i===2&&n===16)runner.jump(model);
  if(i===3&&n%10===1)pop(model,model.board.findIndex((v,i)=>neighbours(i).some(j=>model.board[j]===v)));
  if(i===4)model.target={x:170,y:270+sin(elapsed*4)*38};
  engines[i].update(model,1/24);effects(1/24)
 }`,env);
(async()=>{
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','public/media/projects/game.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(encoder,'close'),names=['Tide Rush','Orbit Breaker','Canopy Run','Prism Pop','Neon Rally'];
 for(let i=0;i<5;i++){
  if(i)env.begin(i);
  if(i===1)for(let n=0;n<38;n++)env.render(i,n);
  for(let n=0;n<(i<2?39:38);n++){
   if(i)env.render(i,n);else Tide.render(stage,1.6+n/24,0,0,[0,1,-1]);
   ctx.drawImage(stage,0,0,1280,720);
   ctx.fillStyle='#060a18e0';ctx.beginPath();ctx.roundRect(25,620,330,72,32);ctx.fill();
   ctx.font='bold 29px DM';ctx.fillStyle='#99edff';ctx.fillText('0'+(i+1),52,666);ctx.fillStyle='white';ctx.fillText(names[i],117,666);
   if(!encoder.stdin.write(Buffer.from(canvas.data())))await once(encoder.stdin,'drain')
  }
 }
 encoder.stdin.end();if((await done)[0])throw Error('Arcade encoding failed')
})().catch(e=>{console.error(e);process.exit(1)});
