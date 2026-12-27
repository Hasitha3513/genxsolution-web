// Run node tools/posters.cjs after changing Alloy. Requires Mesa, GLES and libwebp.
const a=require('../src/graphics/alloy.js').default,{execFileSync:run}=require('node:child_process'),fs=require('node:fs');
const root=fs.mkdtempSync(require('node:os').tmpdir()+'/gx-'),binary=root+'/poster';
run('g++',['-O2','tools/poster.cpp','-l:libEGL.so.1','-l:libGLESv2.so.2','-l:libwebp.so.7','-o',binary]);
function render(i,view,zoom,spread,path,size){
 const input=Buffer.concat([Buffer.from(a.vertex+'\0'+a.fragment+'\0'),Buffer.from(new Float32Array([...view,...a.tint(i),zoom,spread]).buffer),Buffer.from(a.mesh(i).buffer)]);
 const img=run(binary,[String(size)],{input,maxBuffer:5000000,env:{...process.env,EGL_PLATFORM:'surfaceless'}});
 fs.writeFileSync('public/assets/'+path+'.webp',img)
}
const first=Number(process.argv.find(a=>a.startsWith("--from="))?.slice(7)||0);
a.views.forEach((view,i)=>i>=first&&render(i,view,i?.818:.855,0,'form-'+i,i?850:1250));
// Scrubbable turntable for machines without a WebGL context.
fs.mkdirSync('public/assets/spin',{recursive:true});
if(!process.argv.includes('--check'))for(let i=first;i<a.views.length;i++){
 for(let j=1;j<36;j++){
  const pose=a.dial(i,j/36);
  render(i,pose.slice(0,3),pose[3],pose[4],'spin/'+i+'-'+j,j>=12&&j<=22?810:512);
 }
}
fs.rmSync(root,{recursive:true});
