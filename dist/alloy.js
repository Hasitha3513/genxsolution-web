/* GenX / Alloy. Original geometric models, each built from a common
   stack of milled metal, light guide, gasket, and inset titanium. */
const Alloy=(()=>{
 const {sin,cos,hypot,PI}=Math,TAU=2*PI;
 const paints=['#c7ff17','#cdff49','#8cd3ff','#ffb65f','#c1a8ff','#71efd2','#ff987d','#5df7d4','#9eb1ff','#ffa977','#8bd7ff'];
 const views=[[-.22,-.35,.07],[-.24,-.43,.15],[-.24,-.56,.25],[.93,-.08,-.03],[-.42,.36,-.26],[.38,-.45,.15],[-.19,-.51,.16],[-.34,-.48,.095],[-.33,.389,-.15],[-.215,-.42,.079],[-.404,-.481,-.192]];
 const vertex=`
 precision highp float;
 attribute vec3 position,normal;
 attribute vec2 info;
 varying vec3 N,P,V;
 varying float material;
 uniform vec3 angles;
 uniform vec2 pose;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
    vec3 p=position,n=normal;
    p.z+=pose.y*info.y;
    float fan=pose.y*info.y*.055;
    p.xy=turn(fan)*p.xy;n.xy=turn(fan)*n.xy;
    p.yz=turn(angles.x)*p.yz;n.yz=turn(angles.x)*n.yz;
    p.xz=turn(angles.y)*p.xz;n.xz=turn(angles.y)*n.xz;
    p.xy=turn(angles.z)*p.xy;n.xy=turn(angles.z)*n.xy;
    N=n;P=position;V=p;material=info.x;
    float lens=1.0-p.z/6.8;
    gl_Position=vec4(p.xy*pose.x,-p.z*.17,lens);
 }`;
 const fragment=`
 precision highp float;
 varying vec3 N,P,V;
 varying float material;
 uniform vec3 tint;
 float noise(vec2 p){
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
 }
 float soft(float x,float a,float b){return smoothstep(a,b,x);}
 float bar(float x,float w,float r){return 1.-smoothstep(w,w+r,abs(x));}
 vec3 env(vec3 d,vec3 p,float haze){
    float h=dot(d,vec3(.35,.78,.22))+.16*p.y+.09*p.x;
    float a=dot(d,vec3(-.72,.27,.18))+.13*p.y;
    float b=dot(d,vec3(.76,.51,.23))+.18*p.x;
    float sky=.045+.32*soft(h,-.7,.45);
    sky+=.73*bar(h-.41,.13,.13+haze);
    sky+=.28*bar(h+.74,.14,.24);
    sky*=1.-.91*bar(a+.19,.085,.014+haze);
    sky*=1.-.83*bar(h+.22,.026,.009+haze);
    sky+=1.03*bar(b-.19,.016,.025+haze);
    sky+=.58*bar(b-.24,.006,.018+haze);
    sky+=.94*bar(a-.02,.032,.035+haze);
    sky+=.79*bar(h+.48,.06,.055+haze);
    sky+=.78*bar(h-.83,.005,.024+haze);
    return sky*vec3(.92,.97,1.)+vec3(.061,.054,.04)*bar(h+.45,.16,.06);
 }
 void main(){
    vec3 eye=normalize(vec3(0,0,6.8)-V);
    vec3 n=normalize(N);
    float grain=noise(floor(P.xy*vec2(112.,3290.)))-.5;
    float side=noise(floor(vec2(P.x+P.y,P.z)*vec2(560.,2880.)))-.5;
    float metal=noise(floor(P.xy*1490.))-.5;
    float k=material;
    float face=step(.5,k)*step(k,1.5);
    n=normalize(n+vec3(V.xy*.075,0.)*face);
    float fres=pow(1.-abs(dot(n,eye)),3.);
    vec3 d=reflect(-eye,n);
    vec3 reflection=env(d,V,face*.155);
    vec3 color=reflection+.052+fres*.12;
    if(k>.5&&k<1.5){
       float gradient=dot(V,vec3(.71,.48,.25));
       float silk=.36+.48*smoothstep(-.78,.94,gradient);
       silk+=.34*bar(gradient-.19,.03,.68)-.29*bar(gradient+.24,.04,.35);
       color=vec3(silk)*vec3(.85,.875,.93)*.81+reflection*.32;
       color+=.069*grain+.043*metal;
    }else if(k>1.5&&k<2.5){
       color=vec3(.019,.024,.03)+reflection*.21+.015*side+fres*.17;
    }else if(k>2.5&&k<3.5){
       color=mix(tint*.82,min(tint*1.12,vec3(1.)),reflection.r)+.21*fres;
    }else if(k>3.5&&k<4.5){
       color=.13+reflection*.54+metal*.048;
       color*=.52+.48*smoothstep(-.31,.58,sin((P.x+P.y)*375.));
    }else if(k>4.5&&k<5.5){
       vec2 uv=(P.xy+vec2(-.7,.44));
       float radius=length(uv*vec2(1.2,1.15));
       float arc=.28+.32*cos(9.*radius+P.y*3.)+.15*sin(23.*radius)+.22*sin(P.y*2.7);
       color=mix(vec3(.013,.016,.03),tint,clamp(arc,0.,1.))+.16*reflection+.12*fres;
    }else if(k>5.5){
       color=vec3(.04,.04,.047)+reflection*.49+grain*.04;
    }else{color+=.026*side;}
    // Thin-film finish. The visible spectrum follows the reflected studio
    // lights and the viewing angle, including the edges of each inset.
    float phase=.32*V.y+.21*V.x+.12*V.z+.11*d.y+.09*d.x+.25*fres;
    vec3 coat=.57+.43*cos(6.28318*(phase+vec3(.58,.89,.09)));
    vec3 spectrum=mix(coat,tint,.14); spectrum.b=max(spectrum.b,.74);
    float fresnel=pow(1.-abs(dot(n,eye)),1.7);
    float weight=tint.b<.115?.22:.9;
    if(k<1.5){
      vec3 alloy=mix(spectrum*smoothstep(vec3(-.4),vec3(1.05),color),spectrum*.70+reflection*.26,.64);
      alloy+=.15*reflection+fresnel*.3+vec3(.018,.012,.05);
      color=mix(color,alloy,weight);
    }else if(k<2.5){color+=spectrum*reflection*.36*weight;}
    else if(k>5.5){color+=spectrum*.18*weight;}
    gl_FragColor=vec4(color,1.);
 }`;
 function mesh(index){
  const out=[];
  const unit=([x,y])=>{const r=hypot(x,y);return [x/r,y/r]};
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const rect=(w,h,x=0,y=0)=>[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]];
  const polygon=(n,x,y,r)=>Array.from({length:n},(_,i)=>[x+r*cos(i*TAU/n),y+r*sin(i*TAU/n)]);
  // Round each segment independently, keeping normals continuous across tangents.
  function rim(points,r){
   if(points.reduce((a,v,i)=>a+area([0,0],v,points[(i+1)%points.length]),0)<0)points=points.slice().reverse();
   const loop=[];
   points.forEach(([x,y],i)=>{
    const l=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
    const [u,v]=unit([x-l[0],y-l[1]]),[s,t]=unit([b[0]-x,b[1]-y]);
    const a=Math.atan2(-u,v),delta=Math.atan2(u*t-v*s,u*s+v*t);
    const radius=Math.sign(delta)*Math.min(r,Math.min(hypot(x-l[0],y-l[1]),hypot(b[0]-x,b[1]-y))*.48/Math.abs(Math.tan(delta/2)));
    const cx=x-radius*(v+t)/(1+u*s+v*t),cy=y+radius*(u+s)/(1+u*s+v*t);
    const count=Math.max(1,Math.ceil(Math.abs(delta)*(r>.1?14:5)));
    for(let k=0;k<=count;k++){
     const dx=cos(a+delta*k/count),dy=sin(a+delta*k/count);
     loop.push([cx+dx*radius,cy+dy*radius,dx,dy])
    }
   });
   return loop;
  }
  function triangulate(poly){
   const ids=poly.map((_,i)=>i),tris=[],n=ids.length;
   let fail=0,i=0;
   while(ids.length>2&&fail<n*2){
    const a=ids[i%ids.length],b=ids[(i+1)%ids.length],c=ids[(i+2)%ids.length];
    const A=poly[a],B=poly[b],C=poly[c];
    if(area(A,B,C)>1e-10&&!ids.some(j=>j!==a&&j!==b&&j!==c&&area(A,B,poly[j])>0&&area(B,C,poly[j])>0&&area(C,A,poly[j])>0)){
     tris.push([a,b,c]);ids.splice((i+1)%ids.length,1);fail=0;
    }else{i++;fail++}
   }
   return tris;
  }
  function piece(poly,z,h,rad,bevel,cap,edge,layer,wall=edge){
   const loop=rim(poly,rad),b=Math.min(bevel,h*.48),half=h/2;
   function ring(sign,a){
    const f=b*(1-cos(a)),zz=z+sign*(half-b+b*sin(a));
    return loop.map(([x,y,nx,ny])=>[x-nx*f,y-ny*f,zz,nx*cos(a),ny*cos(a),sign*sin(a)]);
   }
   function emit(v,material){out.push(...v,material,layer)}
   function join(L,R,material){
    for(let i=0;i<L.length;i++){
     const j=(i+1)%L.length;
     emit(L[i],material);emit(L[j],material);emit(R[j],material);
     emit(L[i],material);emit(R[j],material);emit(R[i],material)
    }
   }
   join(ring(-1,0),ring(1,0),wall);
   for(const sign of [-1,1]){
    let prev=ring(sign,0);const steps=b>.006?6:2;
    for(let k=1;k<=steps;k++){
     const next=ring(sign,PI*.5*k/steps);join(prev,next,edge);prev=next
    }
    for(const tri of triangulate(prev))for(const i of tri)emit(prev[i],cap)
   }
  }
  function stack(shape,r=.075,depth=1,shift=0,offset=0,face=1){
   const plate=(s,z,h,b,top,edge,level,wall=edge)=>piece(shape.map(([x,y])=>[x*s,y*s]),z*depth+shift,h*depth,r*s,b*depth,top,edge,level+offset,wall);
   plate(.98,-.161,.069,.021,1,0,-1);
   plate(.955,-.111,.029,.005,2,2,-.74);
   plate(.967,-.069,.057,.01,6,0,-.50,4);
   plate(.966,-.02,.04,.008,3,3,-.24);
   plate(.98,.015,.028,.006,2,2,.04);
   plate(1,.075,.092,.022,6,0,.28);
   plate(.981,.127,.012,.003,2,2,.65);
   plate(.985,.165,.064,.026,face,0,1);
  }
  function stud(x,y,z=.197,layer=1,r=.019){
   piece(polygon(12,x,y,r),z,.005,.0006,.0004,2,2,layer);
   piece(polygon(12,x,y,r*.81),z+.002,.006,.0006,.0005,0,0,layer);
   piece(polygon(6,x,y,r*.47),z+.005,.003,.0005,.0003,2,2,layer)
  }
  if(index===0){
   // Split arms and the long ascending stroke follow the supplied X silhouette.
   stack([[-1,-.91],[-.64,-.91],[.99,.93],[.63,.93]],.05);
   stack([[-.95,.76],[-.45,.76],[.004,.253],[-.245,-.027]],.053);
   stack([[.243,.01],[.94,-.77],[.433,-.77],[-.011,-.278]],.053);
   [[-.793,-.807],[.784,.827],[-.734,.653],[.72,-.659]].forEach(([x,y])=>stud(x,y));
   for(let i=0;i<8;i++){
    const x=.14+i*.022,y=.084+i*.0245;
    piece([[x,y],[x+.006,y+.006],[x-.094,y+.095],[x-.10,y+.089]],.197,.002,.001,.0002,6,6,1)
   }
  } else if(index===1){
   const bracket=[[-.39,.59],[-1.05,.06],[-1.05,-.06],[-.39,-.59],[-.31,-.36],[-.74,0],[-.31,.36]];
   stack(bracket,.036,.82);stack(bracket.map(([x,y])=>[-x,y]),.036,.82);
   stack([[-.31,-.82],[-.08,-.82],[.31,.82],[.08,.82]],.037,.91);
  } else if(index===2){
   stack(rect(.535,1.042),.15,.76);
   piece(rect(.501,1.008),.158,.025,.133,.01,2,0,1);
   piece(rect(.47,.97),.174,.01,.116,.004,5,2,1.27);
   piece(rect(.137,.035,0,.886),.181,.006,.035,.001,2,2,1.27);
   piece(rect(.145,.009,0,-.919),.181,.005,.009,.001,1,1,1.27);
   piece(rect(.011,.141,.538,.37),.018,.075,.009,.008,0,6,.28)
  } else if(index===3){
   for(const j of [-1,0,1]){
    const z=j*.4;
    piece([[0,.98],[1.07,0],[0,-.98],[-1.07,0]],z,.19,.118,.046,j===0?3:1,0,j);
    piece([[0,.94],[1.02,0],[0,-.94],[-1.02,0]],z-.114,.041,.1,.012,2,2,j-.18)
   }
  } else if(index===4){
   const star=Array.from({length:12},(_,i)=>[cos(i*TAU/12)*(i%2?.44:1.1),sin(i*TAU/12)*(i%2?.44:1.1)]);
   stack(star,.098,1.17);
   piece(polygon(24,0,0,.215),.232,.035,.009,.008,2,0,1.16);
   piece(polygon(24,0,0,.162),.257,.038,.009,.008,5,0,1.36)
  } else if(index===5){
   const cloud=[[-.61,-.56],[-.94,-.46],[-1.1,-.17],[-1.03,.16],[-.83,.35],[-.64,.36],[-.51,.66],[-.23,.82],[.11,.79],[.38,.56],[.47,.29],[.76,.3],[1,.12],[1.07,-.19],[.88,-.48],[.66,-.56]];
   stack(cloud,.155,1.18);
   for(const x of [-.2,0,.2])piece(polygon(12,x,-.11,.067),.235,.018,.015,.005,x?6:3,0,1.16)
  } else if(index===7){
   // Edge device with a ceramic transceiver and exposed pin rows.
   stack(rect(.765,.765),.14,.83);
   for(let i=-2;i<=2;i++)for(const k of [-1,1]){
    piece(rect(.061,.152,i*.255,k*.874),0,.123,.043,.026,0,0,-.28);
    piece(rect(.152,.061,k*.874,i*.255),0,.123,.043,.026,0,0,-.28)
   }
   piece(rect(.604,.604),.18,.083,.122,.024,2,0,1.1);
   for(let i=0;i<2;i++){
    const band=(r,dir)=>Array.from({length:15},(_,j)=>[r*sin((j-7)*.12*dir),r*cos((j-7)*.12*dir)-.33]);
    stack([...band(.5+i*.264,1),...band(.341+i*.264,-1)],.04,.18,.258,1.17);
   }
   piece(polygon(24,0,-.27,.117),.25,.095,.025,.024,3,0,1.19);
  } else if(index===8){
   // Two grips, raised directional pad and four action keys.
   stack([[-1.07,-.515],[-.875,.43],[-.661,.615],[.661,.615],[.875,.43],[1.07,-.515],[.935,-.716],[.712,-.716],[.336,-.299],[-.336,-.299],[-.712,-.716],[-.935,-.716]],.156,1.21);
   const cross=[[-1,-3],[1,-3],[1,-1],[3,-1],[3,1],[1,1],[1,3],[-1,3],[-1,1],[-3,1],[-3,-1],[-1,-1]];
   piece(cross.map(([x,y])=>[x*.093-.502,y*.093+.114]),.279,.119,.038,.018,2,0,1.17);
   for(let i=0;i<4;i++){
     const x=.517+.207*cos(i*PI/2),y=.111+.207*sin(i*PI/2);
     piece(polygon(18,x,y,.093),.276,.12,.012,.022,2,0,1.18);
     piece(polygon(18,x,y,.062),.339,.012,.005,.003,i===2?3:1,0,1.18)
   }
   for(const s of [-1,1])piece(rect(.063,.023,s*.104,.276),.245,.02,.02,.004,6,2,1);
  } else if(index===9){
   stack([[-.71,-.11],[-.39,-.11],[.54,-.533],[.54,.951],[-.39,.519],[-.71,.519],[-.891,.371],[-.891,.061]],.084,.95);
   stack([[-.645,-.143],[-.307,-.143],[-.085,-.831],[-.415,-.831]],.07,.88);
   piece(rect(.041,.356,-.36,.205),.189,.033,.017,.006,2,0,1.07);
   for(const s of [-1,0,1]){
     const ax=s*.56,bx=.699,by=.223+s*.297;
     stack(rect(.17,.058).map(([x,y])=>[bx+(x+.17)*cos(ax)-y*sin(ax),by+(x+.17)*sin(ax)+y*cos(ax)]),.045,.47);
   }
  } else if(index===10){
   // Modular components engage with the main application block.
   for(const x of [-1,1])for(const y of [-1,1]){
     const active=x>0&&y>0,theta=active?.32:0;
     stack(rect(active?.361:.423,active?.361:.423).map(([u,v])=>[x*.485+cos(theta)*u-sin(theta)*v,y*.485+cos(theta)*v+sin(theta)*u]),.113,.835,active?.24:0,active?.38:0,active?5:1);
   }
   piece(rect(.188,.034,.487,.485),.41,.035,.018,.006,3,0,1.38);
   piece(rect(.034,.188,.487,.485),.41,.035,.018,.006,3,0,1.38);
  } else{
   stack([[-.72,.97],[.9,.18],[.25,-.022],[.72,-.69],[.37,-.93],[-.094,-.24],[-.536,-.78]],.053,1.04);
  }
  return new Float32Array(out)
 }
 const tint=i=>paints[i].slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 function attach(canvas,index){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)return;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;
   gl.attachShader(program,shader)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  const data=mesh(index);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [name,n,offset] of [['position',3,0],['normal',3,12],['info',2,24]]){
   const loc=gl.getAttribLocation(program,name);
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,32,offset)
  }
  const uniform=name=>gl.getUniformLocation(program,name),pose=uniform('pose'),angles=uniform('angles');
  gl.uniform3fv(uniform('tint'),tint(index));
  return (x,y,z,zoom,spread)=>{
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform3f(angles,x,y,z);gl.uniform2f(pose,zoom,spread);
   gl.drawArrays(gl.TRIANGLES,0,data.length/8);
   return !gl.isContextLost()
  }
 }
 // One master turntable path for the GPU renderer and its offline fallback.
 function dial(i,t){
  const smooth=n=>(n=Math.min(1,Math.max(0,n)),n*n*(3-2*n));
  const [x,y,z]=views[i],u=smooth(t/.48),v=smooth((t-.48)/.52);
  const split=smooth((t-.16)/.25)*(1-smooth((t-.52)/.26));
  return [x+(.28-x)*(u-v),y+(1.18-y)*u+(TAU+y-1.18)*v,z-(.36+z)*(u-v),(.818+(i?0:.037))*(1-.48*split-.09*Math.sin(Math.PI*t)),(i===3?.87:1.18)*split]
 }
 return {dial,mesh,attach,tint,views,vertex,fragment}
})();
if(typeof module!=='undefined')module.exports=Alloy;
