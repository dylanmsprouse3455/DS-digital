let canvas=document.querySelector('#field');const nav=document.querySelector('#nav'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const forceCompat=new URLSearchParams(location.search).has('compat');let gl=null;try{if(!forceCompat)gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});}catch(e){}let cpu=null,renderer=gl?'webgl2':'canvas2d';
function useCompat(){if(cpu)return;const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;gl=null;cpu=canvas.getContext('2d',{alpha:false});if(!cpu)throw Error('Canvas2D unavailable');renderer='canvas2d';}
if(!gl)useCompat();
const TAU=Math.PI*2, phi=(1+Math.sqrt(5))/2;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
let seed=71337;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function jitter(s){return (rnd()+rnd()+rnd()-1.5)*s}
function norm(v){let l=Math.hypot(...v);return v.map(x=>x/l)}
function mix(a,b,t){return a.map((v,i)=>lerp(v,b[i],t))}
const image=new Image();image.src='./0193CA57-3463-4528-AE1F-50F2BCD64BFB.png';await image.decode();
const off=document.createElement('canvas');off.width=1024;off.height=1024;let ctx=off.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,1024,1024);
const raw=ctx.getImageData(0,0,1024,1024).data,logoPixels=[];
for(let y=300;y<680;y+=2)for(let x=340;x<700;x+=2){let i=(y*1024+x)*4,r=raw[i],g=raw[i+1],b=raw[i+2];if(b>r*1.22&&r<125&&g<190)logoPixels.push([x,y,g>80?1:0,[r/255,g/255,b/255]]);}
if(logoPixels.length<500)throw Error('Brand mask empty');
const mobile=innerWidth<innerHeight,NG=mobile?11000:24000,NT=mobile?18000:33000,NA=mobile?450:1000,N=NG+NT+NA;
const colorIce=[.53,.82,1],colorBlue=[.10,.46,.92],colorWhite=[.9,.97,1],colorCyan=[.16,.81,1],colorGold=[1,.69,.30];
const labels=[['Services','services-v2.html'],['Get a Quote','quote-v2.html'],['Free QR Code Maker','qr/'],['Contact','contact-v2.html'],['About','about-v2.html']];
function linkLayout(){return labels.map((l,i)=>({x:i===4?0:(i<2?-1:1)*(mobile?2.38:3.87),y:i===4?(mobile?-4.45:-2.78):(i%2===0?(mobile?1.10:1.35):(mobile?-1.50:-1.30)),w:i===4?2.8:(mobile?4.15:3.60),h:i===2?1.35:1.0}));}
const links=linkLayout();
function navPath(i){const l=links[i],ly=mobile?3.65:.32,ey=l.y+((i===0||i===2)?.72:.48);if(i===4)return [[0,ly-1.22],[0,ey]];const side=Math.sign(l.x),sx0=mobile?0:side*1.25,yy=ly+(mobile?-1.15:0),bx=mobile?side*.48:side*2.10;return [[sx0,yy],[bx,yy],[bx,ey],[l.x,ey]];}
function pointOnNavPath(path,u){const lengths=path.slice(1).map((v,i)=>Math.hypot(v[0]-path[i][0],v[1]-path[i][1]));let d=u*lengths.reduce((a,b)=>a+b,0);for(let i=0;i<lengths.length;i++){if(d<=lengths[i]&&lengths[i]>0){const f=d/lengths[i];return [lerp(path[i][0],path[i+1][0],f),lerp(path[i][1],path[i+1][1],f)]}d-=lengths[i];}return path[path.length-1];}
for(let i=0;i<labels.length;i++){let a=document.createElement('a');a.href='https://dsdigitaldesigns.org/'+labels[i][1];a.textContent=labels[i][0];a.setAttribute('aria-label',labels[i][0]);nav.append(a);}
const V= [[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]].map(norm);
let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
for(let s=0;s<2;s++){let map=new Map();function mid(a,b){let key=[Math.min(a,b),Math.max(a,b)].join(':');if(!map.has(key)){map.set(key,V.length);V.push(norm(mix(V[a],V[b],.5)));}return map.get(key)}F=F.flatMap(([a,b,c])=>{let ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);return [[a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]]});}
let E=[],seen=new Set();for(const f of F)for(let i=0;i<3;i++){let a=f[i],b=f[(i+1)%3],k=[Math.min(a,b),Math.max(a,b)].join(':');if(!seen.has(k)){seen.add(k);E.push([V[a],V[b]])}}
function p(x,y,z,c=colorIce,a=1){return {x,y,z,c,a}}
function sphere(r){let z=rnd()*2-1,t=rnd()*TAU,s=Math.sqrt(1-z*z);return [r*s*Math.cos(t),r*s*Math.sin(t),r*z]}
const sy=mobile?1.8:.93;
function withStart(point,x,y,z){point.start=[x,y,z];return point;}
const octV=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],octE=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)if(Math.floor(a/2)!==Math.floor(b/2))octE.push([octV[a],octV[b]]);
// Synthetic whorl: organic closed core, arcing outer ridges and interrupted minutiae.
const printRidges=[];
for(let ridge=0;ridge<34;ridge++){
  const rr=.085+ridge*.077,steps=Math.ceil(160+rr*330);
  for(let j=0;j<steps;j++){
    const a=j/steps*TAU,cs=Math.cos(a),sn=Math.sin(a);
    const x=-.10+rr*(.87*cs+.085*sn+.052*Math.cos(3*a+rr*.7));
    const y=.32+rr*(sn*(1.13+.075*sn)+.075*cs)+.045*Math.sin(2*a+rr)*rr;
    const outline=(x/(1.46*(1+.06*clamp(y/1.85,-1,1))))**2+((y+.03)/1.90)**2;
    if(outline>1)continue;
    const notchAngle=((ridge*2.39996323+.65)%TAU);
    const da=Math.atan2(Math.sin(a-notchAngle),Math.cos(a-notchAngle));
    // Small, individually placed ridge endings, never a common missing wedge.
    if(ridge>5&&ridge%4===1&&Math.abs(da)<.035+.024*(ridge%3))continue;
    printRidges.push({x,y,ridge,a,z:.14*(1-outline)+.025*Math.sin(a*2+rr)});
    // Local fork: a short second branch diverges into the space between ridges.
    if(ridge>7&&ridge%6===2&&da>.08&&da<.26){
      const off=.047*Math.sin((da-.08)/.18*Math.PI*.85);
      const xx=x+off*cs,yy=y+off*sn;
      if((xx/1.48)**2+((yy+.03)/1.9)**2<.985)printRidges.push({x:xx,y:yy,ridge,a,z:.14*(1-outline)});
    }
  }
}
const dollarCanvas=document.createElement('canvas');dollarCanvas.width=320;dollarCanvas.height=400;const dollarCtx=dollarCanvas.getContext('2d',{willReadFrequently:true});dollarCtx.font='700 320px Arial, sans-serif';dollarCtx.textAlign='center';dollarCtx.textBaseline='middle';dollarCtx.fillStyle='white';dollarCtx.fillText('$',160,200);const dollarData=dollarCtx.getImageData(0,0,320,400).data,dollarPoints=[];let dollarMinX=320,dollarMaxX=0,dollarMinY=400,dollarMaxY=0;for(let yy=0;yy<400;yy++)for(let xx=0;xx<320;xx++)if(dollarData[(yy*320+xx)*4+3]>210){dollarPoints.push([xx,yy]);dollarMinX=Math.min(dollarMinX,xx);dollarMaxX=Math.max(dollarMaxX,xx);dollarMinY=Math.min(dollarMinY,yy);dollarMaxY=Math.max(dollarMaxY,yy)}
function geometry(stage,i){
  let t=rnd()*TAU,u=rnd(),q=rnd(),x,y,z,c,a=.84;
  if(stage===0){[x,y,z]=sphere(.08+rnd()*.12);return p(x*19,y*19,z*13,colorIce,.075)}
  if(stage===1){ // true triangulated geodesic structure
    let e=E[Math.floor(rnd()*E.length)],v=mix(e[0],e[1],u);
    if(q<.08){v=V[Math.floor(rnd()*V.length)].map(n=>n+jitter(.016));c=colorWhite;a=1;}
    else if(q<.14){v=sphere(.94+rnd()*.04);c=colorBlue;a=.18;}
    else{c=lerpColor(colorBlue,colorIce,.43+q*.53);a=.68+q*.30;}
    const shellPoint=p(v[0]*2.27+jitter(.014),v[1]*2.04+sy+jitter(.014),v[2]*2.27+jitter(.014),c,a);if(i%17===0)return withStart(shellPoint,-5.7-Math.abs(v[0])*.7,sy+v[1]*.15,v[2]*.16);return shellPoint;
  }
  if(stage===2){ // Value: a precision-minted coin and three ascending stacks, all made of particles.
    let px,py,pz,col,op,drop=-1,stackId=0;const angle=t;
    if(q<.54){ // three stacks of thin, ridged coins
      const stack=i%3,n=[3,5,8][stack],k=Math.floor(rnd()*n),radius=.65;
      const cx=[-1.58,0,1.58][stack],top=-.94+k*.19;drop=k;stackId=stack;
      const face=q<.10,rr=face?radius*Math.sqrt(u):radius-(q<.38?0:.045);
      const localY=top+(face?.06:(rnd()-.5)*.12),localZ=rr*Math.sin(angle);
      px=cx+rr*Math.cos(angle);py=localY+localZ*.47;pz=localZ*.88-localY*.34;
      col=lerpColor(colorBlue,colorIce,.46+.48*(.5+.5*Math.cos(angle+.7)));op=.78;
    }else{ // A freestanding dollar sign, assembled from a descending particle rain.
      const [gx,gy]=dollarPoints[Math.floor(u*dollarPoints.length)],ds=1.98/(dollarMaxY-dollarMinY);
      px=(gx-(dollarMinX+dollarMaxX)*.5)*ds;
      py=1.12+((dollarMinY+dollarMaxY)*.5-gy)*ds;
      pz=-.30+jitter(.028);
      col=lerpColor(colorCyan,colorWhite,.32+.58*rnd());op=.91;
      const pt=p(px+jitter(.003),sy+py+jitter(.003),pz,col,op);
      const fall=2.65+rnd()*1.65;
      return withStart(pt,pt.x+jitter(1.25),pt.y+fall,pt.z+jitter(.70));
    }
    const p0=p(px+jitter(.008),sy+py+jitter(.008),pz+jitter(.009),col,op);
    return withStart(p0,p0.x,p0.y+4.8+drop*.5+stackId*.10,p0.z);
  }
  if(stage===3){ // Individual ridges align into a recognizable, full oval fingerprint.
    const v=printRidges[Math.floor(u*printRidges.length)],ridge=v.ridge,tilt=-.13;
    const x1=v.x*Math.cos(tilt)-v.y*Math.sin(tilt),y1=v.x*Math.sin(tilt)+v.y*Math.cos(tilt);
    const co=lerpColor(colorCyan,colorWhite,.27+.51*(.5+.5*Math.cos(v.a+.8)));
    const pt=p(x1+jitter(.006),sy+y1+jitter(.006),v.z+jitter(.008),co,.94);
    const a0=Math.sin(ridge*2.39996323)*.70,shiftX=.58*Math.sin(ridge*1.618),shiftY=.30*Math.cos(ridge*1.7);
    const sx0=.79*(x1*Math.cos(a0)-y1*Math.sin(a0))+shiftX,sy0=.79*(x1*Math.sin(a0)+y1*Math.cos(a0))+shiftY;
    return withStart(pt,sx0,sy+sy0,v.z+.62*Math.sin(ridge*.88));
  }
  if(stage===4){ // Continuous sculptural trefoil ribbon with ordered filament lanes.
    const h=u*TAU, strand=Math.floor(rnd()*44)/43, v=(strand-.5)*.62;
    const radial=1.36+.53*Math.cos(3*h), twist=3*h+.35;
    const r=radial+v*Math.cos(twist);
    x=r*Math.cos(2*h);y=r*Math.sin(2*h)*.83;z=.64*Math.sin(3*h)+v*Math.sin(twist);
    const tilt=-.22,xx=x*Math.cos(tilt)-y*Math.sin(tilt),yy=x*Math.sin(tilt)+y*Math.cos(tilt);
    const highlight=Math.pow(.5+.5*Math.cos(3*h+.65),2),rim=strand<.05||strand>.95;
    c=lerpColor(lerpColor(colorBlue,colorCyan,.32+highlight*.60),colorWhite,rim?.83:.14+.26*highlight);
    return p(xx*1.10+jitter(.006),sy+yy*1.10+jitter(.006),z+jitter(.009),c,rim?.98:.52+.32*highlight);
  }
  if(stage===5){ // Processor: three stacked substrates lock together and route signals.
    const k=Math.floor(rnd()*48),side=k%4,band=Math.floor(k/4),q0=(band-5.5)*.105,sg=side===0||side===2?1:-1;
    let xx,yy,zz,level;
    if(q<.28){level=i%3;const w=.56+level*.16,edge=Math.floor(rnd()*4),ss=rnd()*2-1;xx=edge<2?(edge===0?w:-w):ss*w;yy=edge<2?ss*w:(edge===2?w:-w);zz=.15-level*.16;c=level===0?colorWhite:colorIce;}
    else if(q<.94){level=2;const end=1.55+(band%4)*.19,bend=.88+(band%4)*.13,endV=q0*2.6,v=u*3;let X,Y;if(v<1){X=lerp(.65,bend,v);Y=q0}else if(v<2){X=bend;Y=lerp(q0,endV,v-1)}else{X=lerp(bend,end,v-2);Y=endV}
      if(side<2){xx=sg*X;yy=Y}else{xx=Y;yy=sg*X*.90}zz=-.19;c=lerpColor(colorBlue,colorIce,.46+.45*Math.sin(u*Math.PI));}
    else {level=0;xx=(rnd()-.5)*1.02;yy=(rnd()-.5)*1.02;zz=.17;c=colorCyan;}
    const project=(X,Y,Z)=>[X,sy+Y*.76+Z*.66,Z*.76-Y*.54];
    const endP=project(xx,yy,zz),startP=project(xx*(level===2?1.05:1),yy*(level===2?1.05:1),zz+(1-level)*.88);
    return withStart(p(endP[0]+jitter(.01),endP[1]+jitter(.01),endP[2]+jitter(.009),c,.86),...startP);
  }
  if(stage===6){return brandPoint(3.75,.45)}
  // Final navigation: the same brand mark, then traces and nodes.
  let ly=mobile?3.65:.32;
  if(q<.69){const point=brandPoint(mobile?2.65:2.55,ly);point.hub=true;return point;}
  let j=Math.floor(rnd()*links.length),path=navPath(j),[ex,ey]=path[path.length-1];
  if(q<.90){let [xx,y0]=pointOnNavPath(path,u);return p(xx+jitter(.008),y0+jitter(.008),.04,colorBlue,.37+.22*rnd())}
  let r=.08+rnd()*.035;return p(ex+r*Math.cos(t),ey+r*Math.sin(t),.04,colorIce,.85);
}
function storyV5Geometry(stage,i){
  let t=rnd()*TAU,u=rnd(),q=rnd(),x,y,z,c,a=.84;
  if(stage===0){[x,y,z]=sphere(.08+rnd()*.12);return p(x*19,y*19,z*13,colorIce,.075)}
  if(stage===1){ // true triangulated geodesic structure
    let e=E[Math.floor(rnd()*E.length)],v=mix(e[0],e[1],u);
    if(q<.08){v=V[Math.floor(rnd()*V.length)].map(n=>n+jitter(.016));c=colorWhite;a=1;}
    else if(q<.14){v=sphere(.94+rnd()*.04);c=colorBlue;a=.18;}
    else{c=lerpColor(colorBlue,colorIce,.43+q*.53);a=.68+q*.30;}
    const shellPoint=p(v[0]*2.27+jitter(.014),v[1]*2.04+sy+jitter(.014),v[2]*2.27+jitter(.014),c,a);if(i%17===0)return withStart(shellPoint,-5.7-Math.abs(v[0])*.7,sy+v[1]*.15,v[2]*.16);return shellPoint;
  }
  if(stage===2){ // Efficiency: convoluted, wasteful routes resolve into parallel, aligned channels.
    const lane=i%21,row=lane%7-3,layer=Math.floor(lane/7)-1;
    const xx=(u-.5)*4.35,taper=.72+.28*Math.cos(xx/2.18*Math.PI/2);
    const yy=row*.33*taper,zz=layer*.58*taper;
    const cross=Math.sin(xx*1.4)*.08;
    const y0=yy+cross,z0=zz+.13*Math.cos(xx*1.5);
    const turn=xx*2.9+layer*.85,rr=Math.hypot(yy,zz)+.22;
    const aa=Math.atan2(zz,yy)+turn;
    const startX=xx*.90+.35*Math.sin(u*TAU*2+lane*.72);
    const startY=sy+rr*Math.cos(aa)+.24*Math.sin(xx*3+row);
    const startZ=rr*Math.sin(aa)+.20*Math.cos(xx*2+lane);
    const co=lerpColor(colorBlue,colorIce,.46+.45*(row+3)/6);
    return withStart(p(xx+jitter(.011),sy+y0+jitter(.013),z0+jitter(.013),co,.85),startX,startY,startZ);
  }
  if(stage===3){ // Three matching crystals; one breaks the pattern and evolves into an asymmetric fractal.
    const group=i%3,baseX=(group-1)*1.75,edge=octE[Math.floor(rnd()*octE.length)],v=mix(edge[0],edge[1],u);
    const r=.72,ax=baseX+v[0]*r,ay=sy+v[1]*r,az=v[2]*r;
    if(group!==2)return p(ax+jitter(.012),ay+jitter(.012),az+jitter(.012),colorIce,.86);
    const branch=Math.floor(rnd()*9),ang=branch*2.39996323+.4,rad=.27+u*(.64+.30*Math.sin(branch*1.8));
    const fork=(Math.floor(rnd()*5)-2)*.15,angle=ang+fork*u*u+.20*Math.sin(u*Math.PI);
    const gx=baseX+rad*Math.cos(angle)*.92,gy=sy+rad*Math.sin(angle)*1.38+.13,gz=.55*Math.sin(ang+u*2.8)*u+fork;
    const co=lerpColor(colorCyan,colorWhite,.25+.70*u);
    return withStart(p(gx+jitter(.012),gy+jitter(.012),gz+jitter(.012),co,.95),ax,ay,az);
  }
  if(stage===4){ // A living idea: seed, branching filaments and a luminous organic bloom.
    const branch=i%9,angle=branch*TAU/9,side=i%2?1:-1;
    let r,ang,zz,op;
    if(q<.16){const v=sphere(.07+rnd()*.22);return withStart(p(v[0],sy+v[1],v[2],colorWhite,.96),v[0]*.10,sy+v[1]*.10,v[2]*.10)}
    if(q<.44){r=.18+u*1.9;ang=angle+.46*Math.sin(u*Math.PI*.9);zz=.42*Math.sin(u*2.8+branch*.5);op=.88;}
    else{
      const leaf=.24+Math.floor(rnd()*7)*.105,lr=.18+leaf*1.9,la=angle+.46*Math.sin(leaf*Math.PI*.9),len=.47*(1-leaf*.38);
      const tip=u*len,spread=side*(.85-.36*u),radial=lr+tip*Math.cos(spread);
      r=radial;ang=la+tip*Math.sin(spread)/Math.max(.3,lr);zz=.42*Math.sin(leaf*2.8+branch*.5)+.34*Math.sin(u*Math.PI)*side;op=.68+.24*u;
    }
    x=r*Math.cos(ang);y=r*Math.sin(ang)*.83;z=zz;
    const c0=lerpColor(colorBlue,colorCyan,.45+.42*Math.sin(r*.78));c=lerpColor(c0,colorWhite,.10+.50*u);
    return withStart(p(x+jitter(.009),sy+y+jitter(.009),z+jitter(.012),c,op),x*.035,sy+y*.035,z*.035);
  }
  if(stage===5){ // Processor: three stacked substrates lock together and route signals.
    const k=Math.floor(rnd()*48),side=k%4,band=Math.floor(k/4),q0=(band-5.5)*.105,sg=side===0||side===2?1:-1;
    let xx,yy,zz,level;
    if(q<.28){level=i%3;const w=.56+level*.16,edge=Math.floor(rnd()*4),ss=rnd()*2-1;xx=edge<2?(edge===0?w:-w):ss*w;yy=edge<2?ss*w:(edge===2?w:-w);zz=.15-level*.16;c=level===0?colorWhite:colorIce;}
    else if(q<.94){level=2;const end=1.55+(band%4)*.19,bend=.88+(band%4)*.13,endV=q0*2.6,v=u*3;let X,Y;if(v<1){X=lerp(.65,bend,v);Y=q0}else if(v<2){X=bend;Y=lerp(q0,endV,v-1)}else{X=lerp(bend,end,v-2);Y=endV}
      if(side<2){xx=sg*X;yy=Y}else{xx=Y;yy=sg*X*.90}zz=-.19;c=lerpColor(colorBlue,colorIce,.46+.45*Math.sin(u*Math.PI));}
    else {level=0;xx=(rnd()-.5)*1.02;yy=(rnd()-.5)*1.02;zz=.17;c=colorCyan;}
    const project=(X,Y,Z)=>[X,sy+Y*.76+Z*.66,Z*.76-Y*.54];
    const endP=project(xx,yy,zz),startP=project(xx*(level===2?1.05:1),yy*(level===2?1.05:1),zz+(1-level)*.88);
    return withStart(p(endP[0]+jitter(.01),endP[1]+jitter(.01),endP[2]+jitter(.009),c,.86),...startP);
  }
  if(stage===6){return brandPoint(3.75,.45)}
  // Final navigation: the same brand mark, then traces and nodes.
  let ly=mobile?3.65:.32;
  if(q<.69){const point=brandPoint(mobile?2.65:2.55,ly);point.hub=true;return point;}
  let j=Math.floor(rnd()*links.length),path=navPath(j),[ex,ey]=path[path.length-1];
  if(q<.90){let [xx,y0]=pointOnNavPath(path,u);return p(xx+jitter(.008),y0+jitter(.008),.04,colorBlue,.37+.22*rnd())}
  let r=.08+rnd()*.035;return p(ex+r*Math.cos(t),ey+r*Math.sin(t),.04,colorIce,.85);
}
function baselineGeometry(stage,i){
  let t=rnd()*TAU,u=rnd(),q=rnd(),x,y,z,c,a=.84;
  if(stage===0){[x,y,z]=sphere(.08+rnd()*.12);return p(x*19,y*19,z*13,colorIce,.075)}
  if(stage===1){ // true triangulated geodesic structure
    let e=E[Math.floor(rnd()*E.length)],v=mix(e[0],e[1],u);
    if(q<.08){v=V[Math.floor(rnd()*V.length)].map(n=>n+jitter(.016));c=colorWhite;a=1;}
    else if(q<.14){v=sphere(.94+rnd()*.04);c=colorBlue;a=.18;}
    else{c=lerpColor(colorBlue,colorIce,.43+q*.53);a=.68+q*.30;}
    return p(v[0]*2.27+jitter(.014),v[1]*2.04+sy+jitter(.014),v[2]*2.27+jitter(.014),c,a);
  }
  if(stage===2){ // shared hub, ordered radial routes and satellite nodes
    let k=Math.floor(rnd()*8),ang=k*TAU/8,rr=2.05,hub=.65;
    if(q<.23){let v=sphere(.42+rnd()*.26);return p(v[0],v[1]+sy,v[2],colorWhite,.85)}
    if(q<.69){let l=lerp(hub,rr,u);x=l*Math.cos(ang);y=l*.80*Math.sin(ang);z=.36*Math.sin(Math.PI*u)*((k%2)?1:-1);return p(x+jitter(.035),y+sy+jitter(.035),z+jitter(.025),colorCyan,.75)}
    if(q<.91){let v=sphere(.15+rnd()*.13);return p(rr*Math.cos(ang)+v[0],rr*.8*Math.sin(ang)+v[1]+sy,v[2],colorIce,.9)}
    return p((rr+.25)*Math.cos(t),sy+(rr+.25)*.8*Math.sin(t),.12*Math.sin(t*4),colorBlue,.36);
  }
  if(stage===3){ // linked, paired DNA helices
    let h=(u-.5)*4.3,ang=h*2.15,hand=i%2===0?1:-1;
    if(q<.73){x=.70*Math.cos(ang)*hand;y=h*.76;z=.85*Math.sin(ang)*hand;c=hand===1?colorIce:colorCyan;a=.94}
    else {let rung=Math.round(h*5)/5,aa=rung*2.15,v=rnd()*2-1;x=.70*Math.cos(aa)*v;y=rung*.76;z=.85*Math.sin(aa)*v;c=lerpColor(colorBlue,colorIce,Math.abs(v));a=.61}
    // diagonal rather than a flat spring
    let ang2=-.52;return p(x*Math.cos(ang2)-y*Math.sin(ang2)+jitter(.022),x*Math.sin(ang2)+y*Math.cos(ang2)+sy+jitter(.022),z+jitter(.02),c,a);
  }
  if(stage===4){ // two concentric wave systems interfere
    let ring=Math.floor(rnd()*9),side=i%2?1:-1,r=.18+ring*.235+u*.045;
    x=side*.74+r*Math.cos(t);y=.62*r*Math.sin(t);z=.30*Math.sin(r*7+t*1.9)+.15*Math.cos(t*3+side);
    let collision=Math.exp(-x*x*2.9);c=lerpColor(colorBlue,side===1?colorIce:colorCyan,.45+collision*.53);a=.55+collision*.4;
    return p(x+jitter(.018),y+sy+jitter(.018),z+jitter(.025),c,a);
  }
  if(stage===5){ // central chip and individually routed orthogonal traces
    let k=Math.floor(rnd()*48),side=k%4,band=Math.floor(k/4),q0=(band-5.5)*.113,sg=side===0||side===2?1:-1;
    if(q<.20){let edge=Math.floor(rnd()*4),w=.65,ss=rnd()*2-1;return p(edge<2?(edge===0?w:-w):ss*w,sy+(edge<2?ss*w:(edge===2?w:-w)),.14,colorWhite,.9)}
    if(q<.94){let end=1.6+(band%4)*.19, bend=.91+(band%4)*.13, endV=q0*2.55+(band%2?.055:-.055),v=u*3;
      let xx,yy;if(v<1){xx=lerp(.66,bend,v);yy=q0}else if(v<2){xx=bend;yy=lerp(q0,endV,v-1)}else{xx=lerp(bend,end,v-2);yy=endV}
      if(side<2){x=sg*xx;y=yy}else{x=yy;y=sg*xx*.83}
      c=lerpColor(colorBlue,colorIce,.48+.44*Math.sin(u*Math.PI));return p(x+jitter(.013),y+sy+jitter(.013),.13*Math.sin(u*3.14),c,.80)}
    x=(rnd()-.5)*1.02;y=(rnd()-.5)*1.02;return p(x,y+sy,.15,colorCyan,.55);
  }
  if(stage===6){return brandPoint(3.75,.45)}
  // Final navigation: the same brand mark, then traces and nodes.
  let ly=mobile?3.65:.32;
  if(q<.69){const point=brandPoint(mobile?2.65:2.55,ly);point.hub=true;return point;}
  let j=Math.floor(rnd()*links.length),path=navPath(j),[ex,ey]=path[path.length-1];
  if(q<.90){let [xx,y0]=pointOnNavPath(path,u);return p(xx+jitter(.008),y0+jitter(.008),.04,colorBlue,.37+.22*rnd())}
  let r=.08+rnd()*.035;return p(ex+r*Math.cos(t),ey+r*Math.sin(t),.04,colorIce,.85);
}
function lerpColor(a,b,t){return a.map((x,i)=>lerp(x,b[i],t))}
function brandPoint(size,cy){let [x,y,k,rgb]=logoPixels[Math.floor(rnd()*logoPixels.length)];return p((x-523.5)/324*size+jitter(.003),(487.5-y)/324*size+cy+jitter(.008),jitter(.012),rgb,.95+.05*rnd())}
const wordList=['','DEPENDABLE','AFFORDABLE','UNIQUE','CREATIVE','CUSTOM CODING','DIGITAL DESIGNS'];
const introMasks=new Map();let introMaskStage=0;
function textPoints(text,count,cx,cy,width,maxHeight,bright=colorWhite){
  off.width=1536;off.height=240;ctx=off.getContext('2d',{willReadFrequently:true});ctx.clearRect(0,0,1536,240);ctx.font='700 160px Arial, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(text,768,120,1480);
  const dat=ctx.getImageData(0,0,1536,240).data, pix=[];let xmin=1536,xmax=0,ymin=240,ymax=0;
  for(let y=0;y<240;y+=2)for(let x=0;x<1536;x+=2)if(dat[(y*1536+x)*4+3]>185){pix.push([x,y]);xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)}
  if(!pix.length)throw Error('Text raster empty: '+text);
  let w=xmax-xmin,h=ymax-ymin,s=Math.min(width/w,maxHeight/h),res=[];
  const source=document.createElement('canvas');source.width=off.width;source.height=off.height;source.getContext('2d').drawImage(off,0,0);const mask={spec:{x:cx,y:cy},source,minX:xmin,maxX:xmax,minY:ymin,maxY:ymax,cx:(xmin+xmax)/2,cy:(ymin+ymax)/2,scale:s};if(!introMasks.has(introMaskStage))introMasks.set(introMaskStage,[]);introMasks.get(introMaskStage).push(mask);
  for(let i=0;i<count;i++){let v=pix[Math.floor(i*pix.length/count)];const dx=((i*.754877666)%1-.5)*.68,dy=((i*.569840296)%1-.5)*.68;res.push(p(cx+(v[0]+dx-(xmin+xmax)/2)*s,cy+((ymin+ymax)/2-v[1]-dy)*s,0,lerpColor(colorWhite,bright,.98),1))}
  return res;
}
function sortPoints(a){return a.sort((a,b)=>Math.round(a.x*14)-Math.round(b.x*14)||a.y-b.y||a.z-b.z)}
const states=[],hubIndices=[];
for(let stage=0;stage<=7;stage++){introMaskStage=stage;
  let geo,text;if(stage===2||stage===4){const initial=seed;geo=sortPoints(Array.from({length:NG},(_,i)=>geometry(stage,i)));seed=initial;for(let i=0;i<NG;i++)baselineGeometry(stage,i);}else if(stage===3){const initial=seed;geo=sortPoints(Array.from({length:NG},(_,i)=>geometry(stage,i)));seed=initial;for(let i=0;i<NG;i++)storyV5Geometry(stage,i);}else geo=sortPoints(Array.from({length:NG},(_,i)=>geometry(stage,i)));
  if(stage===0)text=Array.from({length:NT},()=>{let v=sphere(.15);return p(...v.map(x=>x*24),colorBlue,0)});
  else if(stage<7){let width=stage===6?5.8:8.8, cy=stage===6?-2.18:mobile?-1.45:-1.96;text=textPoints(wordList[stage],NT,0,cy,width,stage===6?.33:.76)}
  else{text=[];for(let i=0;i<labels.length;i++){const l=links[i],n=i===labels.length-1?NT-text.length:Math.floor(NT/labels.length);if(i===2){const half=Math.floor(n/2);text.push(...textPoints('FREE QR',half,l.x,l.y+.19,l.w*.86,.31,colorWhite),...textPoints('CODE MAKER',n-half,l.x,l.y-.19,l.w*.86,.31,colorWhite));}else text.push(...textPoints(labels[i][0].toUpperCase(),n,l.x,l.y,l.w*.86,.34,colorWhite))}}
  const dust=Array.from({length:NA},()=>{let v=sphere(2.8+rnd()*3.2);return p(v[0],v[1]*.75,v[2],colorBlue,.12+rnd()*.24)});
  let all=geo.concat(sortPoints(text),sortPoints(dust)),pos=new Float32Array(N*3),startPos=new Float32Array(N*3),col=new Float32Array(N*4);
  for(let i=0;i<N;i++){let z=all[i];if(stage===7&&i<NG&&z.hub)hubIndices.push(i);pos.set([z.x,z.y,z.z],i*3);startPos.set(z.start||[z.x,z.y,z.z],i*3);if(stage===7&&i<NG&&z.hub)startPos[i*3+2]=22;col.set([...z.c,z.a],i*4)}
  states.push({pos,startPos,col});
}
// DS Services: all visible artwork and lettering share the introduction's particle pool.
const serviceDefs=[
 {name:'ONE-PAGE WEBSITE',tag:'FOCUSED LAUNCH',short:'Everything in one clear scroll.',features:['Hero, services, proof and contact','Mobile-first layout','Basic SEO and contact setup'],desc:'A focused website for a local service, personal brand or business launch.'},
 {name:'MULTI-PAGE WEBSITE',tag:'MOST FLEXIBLE',short:'Room for your business to grow.',features:['Planned navigation and page hierarchy','Dedicated pages for your business','Reusable sections for future growth'],desc:'A fuller website with dedicated pages and a structure that can expand.'},
 {name:'WEBSITE REDESIGN',tag:'REFRESH',short:'Make your existing site work better.',features:['Clearer structure and messaging','Keep useful existing content','Better mobile flow and calls to action'],desc:'Modernize an existing site that feels outdated, unclear or difficult to use.'}
];
const serviceNavy=[.055,.12,.23],serviceBlue=[.12,.49,.76],servicePale=[.40,.69,.87];
const routeUI=new Map(),routePaths=new Map(),routeDescriptions=new Map(),routeMasks=new Map();
function sceneMaker(){
 let paths=[],fills=[],words=[],controls=[];
 const line=(pts,c=serviceBlue,w=1)=>{for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len>.0001)paths.push({a,b,c,w,weight:len*w})}};
 const rect=(x,y,w,h,c=serviceBlue,weight=1)=>line([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2],[x-w/2,y-h/2]],c,weight);
 const fill=(x,y,w,h,c=servicePale,opacity=.32)=>fills.push({x,y,w,h,c,opacity,weight:w*h*2.5});
 const circle=(x,y,r,c=serviceBlue)=>line(Array.from({length:33},(_,i)=>[x+r*Math.cos(i*TAU/32),y+r*Math.sin(i*TAU/32)]),c,1.3);
 const word=(text,x,y,w,h,bold=true,align='center')=>words.push({text,x,y,w,h,bold,align});
 const control=(label,x,y,w,h,action,path)=>controls.push({label,x,y,w,h,action,path});
 return {paths,fills,words,controls,line,rect,fill,circle,word,control};
}
function browserDrawing(S,x,y,w,h,mode='modern'){
 const {line,rect,fill,circle}=S;rect(x,y,w,h,serviceNavy,1.25);
 const top=y+h/2;line([[x-w/2,top-h*.14],[x+w/2,top-h*.14]],serviceBlue);
 for(let i=0;i<3;i++)circle(x-w*.40+i*w*.07,top-h*.07,w*.018,serviceBlue);
 if(mode==='wire'){rect(x,y+h*.14,w*.78,h*.23,servicePale);for(let i=0;i<3;i++)rect(x+w*(i-1)*.27,y-h*.18,w*.21,h*.23,servicePale);return}
 if(mode==='old'){
  for(let i=0;i<7;i++){const ly=y+h*.28-i*h*.095;line([[x-w*.42,ly],[x+w*(i%2?.14:.40),ly]],i%2?servicePale:serviceNavy,.8)}
  rect(x+w*.24,y-h*.14,w*.29,h*.30,serviceBlue);return;
 }
 fill(x,y+h*.17,w*.79,h*.27,serviceBlue,.38);line([[x-w*.33,y+h*.17],[x+w*.07,y+h*.17]],serviceNavy,1.6);
 for(let i=0;i<3;i++){const xx=x+(i-1)*w*.27;rect(xx,y-h*.16,w*.22,h*.23,servicePale);line([[xx-w*.075,y-h*.13],[xx+w*.075,y-h*.13]],serviceNavy,.8)}
 line([[x-w*.39,y-h*.38],[x+w*.39,y-h*.38]],serviceBlue);
}
function serviceArt(S,type,x,y,w,h,initial=false){
 if(type===0){browserDrawing(S,x,y,w*.85,h*.94,initial?'wire':'modern')}
 if(type===1){if(initial){browserDrawing(S,x,y,w*.68,h*.85,'modern');return}
  browserDrawing(S,x-w*.30,y-h*.16,w*.42,h*.62,'modern');browserDrawing(S,x+w*.30,y-h*.16,w*.42,h*.62,'modern');browserDrawing(S,x,y+h*.16,w*.48,h*.72,'modern');
  S.line([[x,y-h*.20],[x,y-h*.43],[x-w*.30,y-h*.43]],serviceBlue);S.line([[x,y-h*.43],[x+w*.30,y-h*.43]],serviceBlue);
 }
 if(type===2){if(initial){browserDrawing(S,x,y,w*.85,h*.94,'old');return}
  browserDrawing(S,x-w*.27,y,w*.42,h*.79,'old');browserDrawing(S,x+w*.27,y,w*.42,h*.93,'modern');
  S.line([[x-w*.045,y],[x+w*.045,y],[x+w*.005,y+h*.055]],serviceBlue,1.7);
 }
}
function textMask(spec){
 const c=document.createElement('canvas');c.height=256;const g=c.getContext('2d',{willReadFrequently:true}),font=(spec.bold?'700':'600')+' 176px Arial, sans-serif';g.font=font;c.width=Math.ceil(g.measureText(spec.text).width)+48;const W=c.width;g.font=font;g.textBaseline='middle';g.textAlign='center';g.fillStyle='white';g.fillText(spec.text,W/2,128);
 const d=g.getImageData(0,0,W,256).data,pts=[];let minX=W,maxX=0,minY=256,maxY=0;
 for(let y=0;y<256;y+=2)for(let x=0;x<W;x+=2)if(d[(y*W+x)*4+3]>180){pts.push([x,y]);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 const scale=Math.min(spec.w/Math.max(1,maxX-minX),spec.h/Math.max(1,maxY-minY));
 return {spec,pts,scale,source:c,minX,maxX,minY,maxY,cx:spec.align==='left'?minX:(minX+maxX)/2,cy:(minY+maxY)/2,weight:Math.pow(Math.max(.001,pts.length*scale*scale),.72)};
}
function serviceState(id,S,description,route){
 const oldSeed=seed;seed=80123+id*171;
 let shapes=S.paths.concat(S.fills),total=shapes.reduce((a,b)=>a+b.weight,0),running=0;
 for(const x of shapes){running+=x.weight/total;x.end=running}
 let geo=[];for(let i=0;i<NG;i++){const u=(i+.5)/NG,o=shapes.find(v=>v.end>=u)||shapes[shapes.length-1];if(o.a){const v=rnd();geo.push(p(lerp(o.a[0],o.b[0],v)+jitter(.008),lerp(o.a[1],o.b[1],v)+jitter(.008),0,o.c,.83))}else{geo.push(p(o.x+(rnd()-.5)*o.w,o.y+(rnd()-.5)*o.h,0,o.c,o.opacity))}}
 const masks=S.words.map(textMask);routeMasks.set(id,masks);const weight=masks.reduce((a,b)=>a+b.weight,0);let txt=[];
 for(let i=0;i<masks.length;i++){const m=masks[i],n=i===masks.length-1?NT-txt.length:Math.floor(NT*m.weight/weight);for(let j=0;j<n;j++){const v=m.pts[Math.min(m.pts.length-1,Math.floor((j+.5)*m.pts.length/n))],dx=((j*.754877666)%1-.5)*.7,dy=((j*.569840296)%1-.5)*.7;txt.push(p(m.spec.x+(v[0]+dx-m.cx)*m.scale,m.spec.y+(m.cy-v[1]-dy)*m.scale,0,serviceNavy,1))}}
 const dust=Array.from({length:NA},()=>p((rnd()-.5)*11,(rnd()-.5)*7,0,servicePale,.12));
 const all=sortPoints(geo).concat(sortPoints(txt),sortPoints(dust)),pos=new Float32Array(N*3),col=new Float32Array(N*4);
 if(all.length!==N)throw Error('Service particle count mismatch');
 for(let i=0;i<N;i++){const v=all[i];pos.set([v.x,v.y,v.z],i*3);col.set([...v.c,v.a],i*4)}
 states[id]={pos,startPos:pos.slice(),col};routeUI.set(id,S.controls);routePaths.set(id,route||[]);routeDescriptions.set(id,description);seed=oldSeed;
}
function actionLabel(S,text,x,y,w,action,path,h=mobile?.34:.25){
 S.rect(x,y,w,h*1.9,serviceBlue,1);S.word(text,x,y,w*.83,h*.80);S.control(text,x,y,w,h*2.1,action,path);
}
{
 const S=sceneMaker(),head=mobile?5.65:2.82;
 S.word('SERVICES',0,head,mobile?7:5,.55);S.word('Prices vary on a case-by-case basis.',0,head-(mobile?.72:.57),mobile?9.0:9,mobile?.30:.23,false);
 if(mobile){
  const ys=[3.0,.10,-2.8];S.line([[-4.48,4.48],[-4.48,-3.65]],serviceBlue,1);
  for(let i=0;i<3;i++){const v=serviceDefs[i],y=ys[i],path=[[-4.48,4.48],[-4.48,y],[-4.0,y]];
   S.line(path,serviceBlue);S.circle(-4.05,y,.09);serviceArt(S,i,-2.58,y,2.65,1.68);
   S.word(v.name,1.28,y+.63,4.95,.36);S.word(v.short,1.28,y+.05,4.95,.23,false);S.word('EXPLORE  >',1.28,y-.54,3.6,.27);S.control('Explore '+v.name,0,y,8.7,2.25,9+i,path);}
 }else{
  const xs=[-3.78,0,3.78];S.line([[0,1.93],[0,1.59],[-3.78,1.59]],serviceBlue);S.line([[0,1.59],[3.78,1.59]],serviceBlue);
  for(let i=0;i<3;i++){const v=serviceDefs[i],x=xs[i],path=[[0,1.93],[0,1.59],[x,1.59],[x,1.30]];
   S.line(path,serviceBlue);S.circle(x,1.30,.07);serviceArt(S,i,x,.36,3.25,1.70);
   S.word(v.name,x,-.78,3.38,.27);S.word(v.short,x,-1.27,3.22,.20,false);
   actionLabel(S,'EXPLORE  >',x,-1.84,2.35,9+i,path);S.control('Explore '+v.name,x,.10,3.42,2.72,9+i,path);}
 }
 const backY=mobile?-5.55:-3.10;S.word('<  NAVIGATION',mobile?-2.05:-3.9,backY,3.6,mobile?.29:.22);S.control('Return to navigation',mobile?-2.05:-3.9,backY,3.8,.60,7);
 S.word('GET AN ESTIMATE  >',mobile?2.0:3.9,backY,3.95,mobile?.29:.22);S.control('Get an estimate',mobile?2:3.9,backY,4.0,.60,'quote');
 serviceState(8,S,'Services. Choose a one-page website, multi-page website, or website redesign. Planning ranges; final quotes depend on scope.');
}
for(let i=0;i<3;i++)for(const initial of [false,true]){
 const S=sceneMaker(),v=serviceDefs[i],id=(initial?12:9)+i;
 if(mobile){
  S.word(v.name,0,5.65,8.9,.49);S.word('CASE-BY-CASE PRICING',0,4.94,8.4,.32);serviceArt(S,i,0,2.96,7.5,2.6,initial);
  S.word(v.tag,0,1.07,7.4,.30);S.word(i===0?'A focused, scroll-friendly website.':i===1?'A fuller website built to grow.':'Modernize your existing website.',0,.48,8.7,.32,false);
  v.features.forEach((f,j)=>{const y=-.37-j*.74;S.circle(-4.05,y,.065);S.word(f,-3.66,y,7.85,.32,false,'left')});
  S.word('VIEW PORTFOLIO  >',0,-2.52,6.1,.29);S.control('View portfolio',0,-2.52,6.8,.60,'portfolio');actionLabel(S,'GET AN ESTIMATE',0,-3.24,7.0,'quote',null,.36);actionLabel(S,'WATCH THE BUILD',0,-4.20,7.0,'build:'+i,null,.34);S.word('<  ALL SERVICES',0,-5.49,5.0,.32);S.control('Back to services',0,-5.49,5.4,.70,8);
 }else{
  S.word(v.name,0,2.80,10.4,.46);S.line([[-5.15,2.15],[5.15,2.15]],serviceBlue,.65);
  serviceArt(S,i,-3.05,.45,4.7,3.0,initial);S.word(v.tag,-3.05,-1.55,4.6,.26);S.word('VIEW PORTFOLIO  >',-3.05,-2.12,3.75,.22);S.control('View portfolio',-3.05,-2.12,4,.54,'portfolio');
  S.word('CUSTOM QUOTE',2.70,1.40,5.1,.40);S.word(i===0?'A focused website for your business.':i===1?'A complete site with room to grow.':'A better version of your existing site.',2.70,.78,5.0,.23,false);
  v.features.forEach((f,j)=>{const y=.13-j*.49;S.circle(.27,y,.055);S.word(f,.48,y,5.00,.23,false,'left')});
  actionLabel(S,'GET AN ESTIMATE',2.70,-1.68,4.45,'quote',null,.29);actionLabel(S,'WATCH THE BUILD',2.70,-2.33,4.45,'build:'+i,null,.25);
  S.word('<  ALL SERVICES',-3.75,-3.0,3.5,.23);S.control('Back to services',-3.75,-3,4,.65,8);
 }
 serviceState(id,S,v.name+'. Prices vary on a case-by-case basis. '+v.desc+' '+v.features.join('. '));
}
const processNames=['IDEA','STRUCTURE','DEVELOPMENT','LAUNCH'],processDesc=['Identify the goal and audience.','Plan pages, content and navigation.','Build, refine and test the experience.','A polished, responsive website.'];
for(let step=0;step<4;step++){
 const S=sceneMaker(),id=15+step,head=mobile?5.65:2.80;
 S.word('HOW WE BUILD',0,head,9,.48);S.word('0'+(step+1)+' / 04   '+processNames[step],0,head-(mobile?.72:.60),8,.34);
 const y=mobile?1.90:.25,w=mobile?6.5:5.7,h=mobile?4:3;
 if(step===0){for(let j=0;j<16;j++){const a=j*TAU/16,r=.70+(j%3)*.5;S.circle(r*Math.cos(a),y+r*Math.sin(a)*.82,.075,serviceBlue);S.line([[0,y],[r*Math.cos(a),y+r*Math.sin(a)*.82]],servicePale,.65)}S.circle(0,y,.52)}
 else if(step===1)browserDrawing(S,0,y,w,h,'wire');
 else if(step===2){S.rect(0,y,w,h,serviceNavy);for(let j=0;j<13;j++){const ly=y+h*.37-j*h*.060;const x=-w*.40+(j%4)*w*.045;S.line([[x,ly],[x+w*(.27+(j%5)*.075),ly]],j%3===0?serviceNavy:serviceBlue,1.2)}}
 else browserDrawing(S,0,y,w,h,'modern');
 S.word(processDesc[step],0,mobile?-1.12:-1.84,9,mobile?.36:.25,false);
 const yy=mobile?-3.05:-2.48;for(let j=0;j<4;j++){const x=(j-1.5)*(mobile?1.42:1.0);S.circle(x,yy,.10,j<=step?serviceNavy:servicePale);if(j<3)S.line([[x+.12,yy],[x+(mobile?1.30:.88),yy]],servicePale)}
 actionLabel(S,step===3?'REPLAY BUILD':'NEXT STEP  >',0,mobile?-4.2:-3.03,mobile?4.9:3.1,step===3?'build:replay':id+1,null,mobile?.34:.24);
 S.word('<  SERVICE',mobile?-2.7:-4.1,mobile?-5.55:-3.03,3.25,mobile?.28:.23);S.control('Back to service',mobile?-2.7:-4.1,mobile?-5.55:-3.03,3.5,.62,'detail');
 serviceState(id,S,'Build step '+(step+1)+'. '+processDesc[step]);
}

const vs='#version 300 es\nprecision highp float;in vec3 a;in vec3 b;in vec3 aStart;in vec3 bStart;in vec4 ca;in vec4 cb;in float grain;in float role;uniform vec2 scale;uniform float morph;uniform float time;uniform float pix;uniform float turnA;uniform float turnB;uniform float stageA;uniform float stageB;uniform float phaseA;uniform float phaseB;uniform float centerY;uniform float living;uniform float brandLight;uniform vec2 routePulse;uniform float pulseOn;out vec4 vColor;out float vSize;vec3 turn(vec3 p,float angle){float c=cos(angle),s=sin(angle);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}vec3 act(vec3 p,vec3 initial,float stage,float phase){if(stage==2.){float delta=initial.y-p.y;if(delta<1.)return p;if(delta<4.7){float start=.30+(delta-2.65)*.15;float f=clamp((phase-start)/.39,0.,1.);float vertical=f*f;float lateral=smoothstep(0.,1.,f);return vec3(mix(initial.x,p.x,lateral),mix(initial.y,p.y,vertical),mix(initial.z,p.z,lateral));}float k=floor((delta-4.8)/.5+.01);float stack=clamp(round((delta-4.8-k*.5)*10.),0.,2.);float start=.28+.057*k+.012*stack;float f=clamp((phase-start)/.23,0.,1.);float bounce=.055*sin(3.14159*clamp((phase-start-.23)/.055,0.,1.));p.y+=delta*(1.-f*f)+bounce;return p;}float m=smoothstep(.26,.83,phase);if(stage==4.)m=1.;if(stage==5.)m=smoothstep(.28,.72,phase);if(stage>=2.&&stage<=5.)p=mix(initial,p,m);if(stage==4.)p.z+=.16*sin(p.x*3.+time*2.8);if(stage==1.){if(initial.x < -5.){vec3 arrival=vec3(-2.15,centerY+(initial.y-centerY)*.55,initial.z*.55);vec3 strike=mix(initial,arrival,smoothstep(.20,.55,phase));p=mix(strike,p,smoothstep(.55,.92,phase));}float hit=exp(-pow(abs((phase-.56)/.105),2.));float region=exp(-pow(abs((p.x+1.75)/.95),2.));p.x+=.47*hit*region;float wave=exp(-pow(abs((p.x-(-2.4+(phase-.53)*13.))/.34),2.))*smoothstep(.42,.55,phase)*(1.-smoothstep(.76,.96,phase));p.xyz+=normalize(vec3(p.x,p.y-centerY,p.z)+vec3(.0001))*.16*wave;}return p;}void main(){float local=clamp(morph+(grain-.5)*.22*sin(3.14159*morph),0.,1.);float f=local*local*(3.-2.*local);vec3 aa=a,bb=b;if(role<.5){aa=turn(act(aa,aStart,stageA,phaseA),turnA);bb=turn(act(bb,bStart,stageB,phaseB),turnB);}vec3 p=mix(aa,bb,f);float arc=sin(3.14159*f);p.y+=arc*.31*sin(grain*6.283+a.x*.65);p.z+=arc*.85*cos(grain*6.283+a.y*.5);if(role<.5&&stageB!=2.){p.z+=living*.035*sin(time*2.1+grain*38.);p.x+=living*.014*cos(time*2.2+grain*25.);}if(role>1.5){p.xy+=.04*vec2(sin(time*.25+grain*44.),cos(time*.24+grain*33.));}float perspective=1./(1.+p.z*.075);gl_Position=vec4(p.xy*scale*perspective,clamp(p.z*.09,-.9,.9),1.);float logo=mix(clamp(aStart.z-21.,0.,1.),clamp(bStart.z-21.,0.,1.),f);float detail=mix(clamp(aStart.z-20.,0.,1.)-clamp(aStart.z-21.,0.,1.),clamp(bStart.z-20.,0.,1.)-clamp(bStart.z-21.,0.,1.),f);float sz=role<.5?mix(1.25,.72,detail)+.25*logo:.75;gl_PointSize=role>.5&&role<1.5?((stageA>=8.||stageB>=8.)?clamp(pix*.90,1.2,2.7):clamp(pix*.72,1.,2.1)):clamp(pix*sz*(.7+grain*1.1)*perspective,1.,5.6);vColor=mix(ca,cb,f);vColor.rgb*=mix(clamp(1.12-p.z*.14,.60,1.36),1.,brandLight);if(role>.5&&role<1.5){vColor.rgb=mix(vColor.rgb,vec3(.055,.12,.23),brandLight);vColor.a=mix(ca.a,cb.a,f)*(1.-smoothstep(.84,1.,morph));}if(role<.5){float wave=pow(max(0.,cos(length(p.xy-vec2(0.,1.))*5.-time*4.6)),7.);float impact=stageB==1.?exp(-pow(abs((p.x-(-2.4+(phaseB-.53)*13.))/.33),2.))*smoothstep(.45,.56,phaseB)*(1.-smoothstep(.8,.98,phaseB)):0.;float signal=stageB==5.?pow(max(0.,cos(length(p.xy-vec2(0.,centerY))*8.-time*9.)),12.)*smoothstep(.65,.8,phaseB):0.;vColor.rgb*=1.+living*(wave*.32+impact*.95+signal*.85);}if(role<.5)vColor.a*=mix(.88+.12*sin(time*2.+grain*80.),1.,brandLight);if(role>1.5)vColor.a*=mix(1.,.25,brandLight);if(role<.5&&pulseOn>.5){float q=exp(-pow(length(p.xy-routePulse)/.19,2.));vColor.rgb=mix(vColor.rgb,vec3(.02,.40,.93),q);vColor.a=max(vColor.a,q);}vSize=(role>.5&&role<1.5&&(stageA>=8.||stageB>=8.))?2.:grain;}';
const fs='#version 300 es\nprecision highp float;in vec4 vColor;in float vSize;out vec4 frag;void main(){if(vSize>1.5){frag=vec4(vColor.rgb,vColor.a);return;}float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float core=1.-smoothstep(.10,.58,r);float halo=exp(-r*r*5.5)*.38;float a=(core+halo)*vColor.a;frag=vec4(vColor.rgb,a);}';
function compile(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let pr=null;const buffers={},uniforms={};try{if(gl){pr=gl.createProgram();gl.attachShader(pr,compile(gl.VERTEX_SHADER,vs));gl.attachShader(pr,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
function buf(name,len,data){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data||N*len*4,gl.DYNAMIC_DRAW);let at=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,len,gl.FLOAT,false,0,0);buffers[name]=b;}
buf('a',3);buf('b',3);buf('aStart',3);buf('bStart',3);buf('ca',4);buf('cb',4);buf('grain',1,new Float32Array(Array.from({length:N},rnd)));buf('role',1,new Float32Array(Array.from({length:N},(_,i)=>i<NG?0:i<NG+NT?1:2)));
for(let k of ['scale','morph','time','pix','turnA','turnB','stageA','stageB','phaseA','phaseB','centerY','living','brandLight','routePulse','pulseOn'])uniforms[k]=gl.getUniformLocation(pr,k);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.disable(gl.DEPTH_TEST);}}catch(e){console.warn('Using compatible renderer:',e.message);useCompat();}
let sx=1,syScale=1,pixel=1,active=-1,lastA=-1,lastB=-1,clock=0,playing=!reduced,last=performance.now(),lastTick=performance.now(),frames=0,ready=false,drawError=null;
function resize(){let w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(gl)gl.viewport(0,0,canvas.width,canvas.height);let unit=Math.min(w/(mobile?10.0:12.0),h/(mobile?13.6:7.45));sx=2*unit/w;syScale=2*unit/h;pixel=Math.max(1.65,Math.min(2.65,unit/54*dpr));if(gl){gl.uniform2f(uniforms.scale,sx,syScale);gl.uniform1f(uniforms.pix,pixel);}[...nav.children].forEach((a,i)=>{let l=links[i];Object.assign(a.style,{left:(w/2+(l.x-l.w/2)*unit)+'px',top:(h/2-(l.y+l.h/2)*unit)+'px',width:l.w*unit+'px',height:l.h*unit+'px'})})}
window.addEventListener('resize',()=>{resize();window.dsLayoutService?.()});resize();canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();useCompat();resize();});
const times=[0,3.45,6.90,10.35,13.80,17.25,20.70],end=23.60;
function setPair(a,b){if(a===lastA&&b===lastB)return;for(let [k,v] of [['a',states[a].pos],['b',states[b].pos],['aStart',states[a].startPos],['bStart',states[b].startPos],['ca',states[a].col],['cb',states[b].col]]){gl.bindBuffer(gl.ARRAY_BUFFER,buffers[k]);gl.bufferSubData(gl.ARRAY_BUFFER,0,v)}lastA=a;lastB=b;}
function rotate(stage,t){return stage===2?.13:stage===3?.10:stage>=1&&stage<=5?.43*Math.sin(t*.91+stage*.6):0;}
function phaseOf(stage,t){return stage>=7?1:stage>0?clamp((t-times[stage-1])/3.45):0}
function eased(a,b,t){return smooth((t-a)/(b-a))}
function motion(stage,phase,x,y,z,xx,yy,zz,t){if(stage===2){const delta=yy-y;if(delta<1)return [x,y,z];if(delta<4.7){const start=.30+(delta-2.65)*.15,f=clamp((phase-start)/.39),lateral=smooth(f);return [lerp(xx,x,lateral),lerp(yy,y,f*f),lerp(zz,z,lateral)]}const k=Math.floor((delta-4.8)/.5+.01),stack=clamp(Math.round((delta-4.8-k*.5)*10),0,2),start=.28+.057*k+.012*stack,f=clamp((phase-start)/.23),bounce=.055*Math.sin(Math.PI*clamp((phase-start-.23)/.055));return [x,y+delta*(1-f*f)+bounce,z]}let m=eased(.26,.83,phase);if(stage===4)m=1;if(stage===5)m=eased(.28,.72,phase);if(stage>=2&&stage<=5){x=lerp(xx,x,m);y=lerp(yy,y,m);z=lerp(zz,z,m)}if(stage===4)z+=.16*Math.sin(x*3+t*2.8);if(stage===1){if(xx < -5){let inbound=eased(.20,.55,phase),outbound=eased(.55,.92,phase),ax=lerp(xx,-2.15,inbound),ay=lerp(yy,sy+(yy-sy)*.55,inbound),az=lerp(zz,zz*.55,inbound);x=lerp(ax,x,outbound);y=lerp(ay,y,outbound);z=lerp(az,z,outbound);}const hit=Math.exp(-(((phase-.56)/.105)**2)),region=Math.exp(-(((x+1.75)/.95)**2));x+=.47*hit*region;const wave=Math.exp(-(((x-(-2.4+(phase-.53)*13))/.34)**2))*eased(.42,.55,phase)*(1-eased(.76,.96,phase)),l=Math.hypot(x,y-sy,z)||1;x+=x/l*.16*wave;y+=(y-sy)/l*.16*wave;z+=z/l*.16*wave;}return [x,y,z]}
function lightMix(a,b,f,t){return smooth((t-17.25)/3.15)}
function bgRGB(m){return [lerp(.012,.985,m),lerp(.022,.99,m),lerp(.042,1.,m)]}
let textCache=null,textCacheKey='';
function settledText(stage){const key=stage+':'+canvas.width+':'+canvas.height+':'+sx+':'+syScale;if(key===textCacheKey&&textCache)return textCache;const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;const c=layer.getContext('2d');const S=states[stage];c.fillStyle=stage>=6?'#0e1f3b':'#edf7ff';const sz=Math.max(1.05,pixel*.78);for(let i=NG;i<NG+NT;i++){const j=i*3,x=(.5+S.pos[j]*sx*.5)*layer.width,y=(.5-S.pos[j+1]*syScale*.5)*layer.height;c.fillRect(x-sz/2,y-sz/2,sz,sz)}textCache=layer;textCacheKey=key;return layer;}
function drawCompat(a,b,f,t){
  const A=states[a],B=states[b],w=canvas.width,h=canvas.height,ca=Math.cos(rotate(a,t)),sa=Math.sin(rotate(a,t)),cb=Math.cos(rotate(b,t)),sb=Math.sin(rotate(b,t));
  const m=lightMix(a,b,f,t),bg=bgRGB(m);cpu.globalCompositeOperation='source-over';cpu.fillStyle='rgb('+bg.map(x=>Math.round(x*255)).join(',')+')';cpu.fillRect(0,0,w,h);cpu.globalCompositeOperation='source-over';
  const settled=f>=1&&b>0,pa=phaseOf(a,t),pb=phaseOf(b,t),geoStride=Math.max(1,Math.ceil(NG/12000)),textStride=Math.max(1,Math.ceil(NT/14000)),buckets=new Map();
  for(let i=0;i<N;i++){if(i>=NG&&i<NG+NT){if(settled||(i-NG)%textStride)continue;}else if(i%geoStride)continue;const j=i*3,k=i*4,grain=((i*2654435761>>>0)%1024)/1024,role=i<NG?0:i<NG+NT?1:2;let ax=A.pos[j],ay=A.pos[j+1],az=A.pos[j+2],bx=B.pos[j],by=B.pos[j+1],bz=B.pos[j+2];if(role===0){[ax,ay,az]=motion(a,pa,ax,ay,az,A.startPos[j],A.startPos[j+1],A.startPos[j+2],t);[bx,by,bz]=motion(b,pb,bx,by,bz,B.startPos[j],B.startPos[j+1],B.startPos[j+2],t);let x=ax*ca+az*sa;az=-ax*sa+az*ca;ax=x;x=bx*cb+bz*sb;bz=-bx*sb+bz*cb;bx=x;}let local=smooth(clamp(f+(grain-.5)*.22*Math.sin(Math.PI*f))),arc=Math.sin(Math.PI*local),x=lerp(ax,bx,local),y=lerp(ay,by,local)+arc*.31*Math.sin(grain*TAU+ax*.65),z=lerp(az,bz,local)+arc*.85*Math.cos(grain*TAU+A.pos[j+1]*.5);if(role===0&&b<7&&b!==2){z+=.035*Math.sin(t*2.1+grain*38);x+=.014*Math.cos(t*2.2+grain*25)}let per=1/(1+z*.075),alpha=lerp(A.col[k+3],B.col[k+3],local),r=lerp(A.col[k],B.col[k],local),g=lerp(A.col[k+1],B.col[k+1],local),col=r>.73?3:g>.70&&r<.4?2:r<.32?1:0;let bl=lerp(A.col[k+2],B.col[k+2],local);if(role===1){r=lerp(r,.055,m);g=lerp(g,.12,m);bl=lerp(bl,.23,m);alpha*=1-smooth((f-.84)/.16);if(alpha<.01)continue;}if(role===2)alpha*=lerp(1,.25,m);if(role===0&&m<.01){const hit=b===1?Math.exp(-(((x-(-2.4+(pb-.53)*13))/.33)**2))*eased(.45,.56,pb)*(1-eased(.8,.98,pb)):0,signal=b===5?Math.pow(Math.max(0,Math.cos(Math.hypot(x,y-sy)*8-t*9)),12)*eased(.65,.8,pb):0;let boost=1+.85*hit+.7*signal;r=clamp(r*boost);g=clamp(g*boost);bl=clamp(bl*boost);alpha=clamp(alpha*(1+.4*hit+.4*signal));}if(role===0&&routePulse){const q=Math.exp(-((Math.hypot(x-routePulse.x,y-routePulse.y)/.19)**2));r=lerp(r,.02,q);g=lerp(g,.40,q);bl=lerp(bl,.93,q);alpha=Math.max(alpha,q);}const key=[r,g,bl].map(v=>Math.round(clamp(v)*31)).join(',')+'|'+Math.min(7,Math.floor(clamp(alpha)*8));if(!buckets.has(key))buckets.set(key,[]);const logo=lerp(clamp(A.startPos[j+2]-21),clamp(B.startPos[j+2]-21),local),detail=lerp(clamp(A.startPos[j+2]-20)-clamp(A.startPos[j+2]-21),clamp(B.startPos[j+2]-20)-clamp(B.startPos[j+2]-21),local);const sz=role===1?Math.max(1.05,pixel*.78):Math.max(.85,pixel*(role===2?.6:(lerp(1.08,.63,detail)+.216*logo))*(.75+grain*.65)*per);buckets.get(key).push((.5+x*sx*per*.5)*w,(.5-y*syScale*per*.5)*h,sz);}
  for(const [key,points] of buckets){const [rgb,op]=key.split('|');cpu.fillStyle='rgb('+rgb.split(',').map(v=>Math.round(Number(v)*255/31)).join(',')+')';cpu.globalAlpha=(Number(op)+1)/8;for(let j=0;j<points.length;j+=3){const x=points[j],y=points[j+1],sz=points[j+2];cpu.fillRect(x-sz/2,y-sz/2,sz,sz)}}cpu.globalAlpha=1;cpu.globalCompositeOperation='source-over';
}
let routePulse=null;

// At rest, refine letter particles into a native-resolution pixel lattice.
const sharpLayer=document.createElement('canvas');sharpLayer.id='settled-service-type';sharpLayer.setAttribute('aria-hidden','true');sharpLayer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';document.body.insertBefore(sharpLayer,nav);
const sharpCtx=sharpLayer.getContext('2d');let sharpKey='';
function renderSharpType(stage,f,light){
 const opacity=smooth((f-.84)/.16);if(stage===0||opacity<=0){sharpLayer.style.display='none';return;}
 const shade=stage>=8?1:Math.round(light*24)/24;const key=[stage,canvas.width,canvas.height,sx,syScale,shade].join(':');
 if(key!==sharpKey){
  sharpLayer.width=canvas.width;sharpLayer.height=canvas.height;
  const W=sharpLayer.width,H=sharpLayer.height,unitX=W*sx/2,unitY=H*syScale/2;
  sharpCtx.clearRect(0,0,W,H);sharpCtx.imageSmoothingEnabled=true;sharpCtx.imageSmoothingQuality='high';
  for(const m of (stage<8?introMasks:routeMasks).get(stage)||[]){
   const pad=2,srcX=m.minX-pad,srcY=m.minY-pad,sw=m.maxX-m.minX+2*pad+1,sh=m.maxY-m.minY+2*pad+1;
   const x=W/2+(m.spec.x+(srcX-m.cx)*m.scale)*unitX,y=H/2-(m.spec.y+(m.cy-srcY)*m.scale)*unitY;
   sharpCtx.drawImage(m.source,srcX,srcY,sw,sh,x,y,sw*m.scale*unitX,sh*m.scale*unitY);
  }
  // One tiny particle per covered screen pixel; keep antialiased edge coverage.
  const im=sharpCtx.getImageData(0,0,W,H),d=im.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;d[i]=Math.round(lerp(237,14,shade));d[i+1]=Math.round(lerp(247,31,shade));d[i+2]=Math.round(lerp(255,59,shade));d[i+3]=Math.min(255,Math.round(d[i+3]*1.12));}
  sharpCtx.putImageData(im,0,0);sharpKey=key;
 }
 sharpLayer.style.opacity=String(opacity);sharpLayer.style.display='block';
}

function renderPair(a,b,f,t){routePulse=pulsePosition(performance.now());renderSharpType(b===43?7:b,f,lightMix(a,b,f,t));
  if(cpu){drawCompat(a,b,f,t);}else{setPair(a,b);gl.uniform1f(uniforms.morph,f);gl.uniform1f(uniforms.time,t);gl.uniform1f(uniforms.turnA,rotate(a,t));gl.uniform1f(uniforms.turnB,rotate(b,t));gl.uniform1f(uniforms.stageA,a===43?7:a);gl.uniform1f(uniforms.stageB,b===43?7:b);gl.uniform1f(uniforms.phaseA,phaseOf(a,t));gl.uniform1f(uniforms.phaseB,phaseOf(b,t));gl.uniform1f(uniforms.centerY,sy);gl.uniform1f(uniforms.living,b>=7?0:1);const m=lightMix(a,b,f,t),bg=bgRGB(m);gl.uniform1f(uniforms.brandLight,m);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform2f(uniforms.routePulse,routePulse?.x||0,routePulse?.y||0);gl.uniform1f(uniforms.pulseOn,routePulse?1:0);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N);}
}
function draw(t){
  let k=0;for(let i=1;i<times.length;i++)if(times[i]<=t)k=i;let a=k,b=k+1,d=t-times[k],duration=k===0?1.12:k===5?2.65:k===6?2.05:1.15,f=clamp(d/duration);
  if(t>=end){a=b=hubUpdate(performance.now());f=1}else if(hubAtHome)hubReset();
  renderPair(a,b,f,t);
  document.body.classList.toggle('brand-light',lightMix(a,b,f,t)>.55);let done=t>=end;const visibleStage=done?7:b;if(active!==visibleStage||done!==!nav.hidden){active=visibleStage;nav.hidden=!done;document.querySelector('#skip').hidden=done;document.querySelector('#replay').hidden=!done;document.querySelector('#label').textContent=done?'CHOOSE YOUR PATH':String(b).padStart(2,'0')+' / 07';}
  document.querySelector('#bar').style.width=(100*Math.min(1,t/end))+'%';frames++;
}
const serviceLayer=document.createElement('div');serviceLayer.id='service-controls';serviceLayer.hidden=true;serviceLayer.setAttribute('role','navigation');serviceLayer.setAttribute('aria-label','Service exploration');document.body.append(serviceLayer);
const liveRegion=document.createElement('div');liveRegion.className='sr-only';liveRegion.setAttribute('role','status');liveRegion.setAttribute('aria-live','polite');document.body.append(liveRegion);
let routeMode=false,routeCurrent=7,routeTransition=null,routePulseSpec=null,buildDetail=9;
function pulsePosition(now){if(!routePulseSpec)return null;const {path,start,duration}=routePulseSpec,u=(now-start)/duration;if(u<0||u>1)return null;const segs=[];let total=0;for(let i=1;i<path.length;i++){const len=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);segs.push({a:path[i-1],b:path[i],len});total+=len}let dist=u*total;for(const v of segs){if(dist<=v.len&&v.len>0)return{x:lerp(v.a[0],v.b[0],dist/v.len),y:lerp(v.a[1],v.b[1],dist/v.len)};dist-=v.len}return null}
function pulsePath(path,duration=650){if(!reduced&&path?.length>1)routePulseSpec={path,start:performance.now(),duration}}
const homePath=()=>navPath(0)
function layoutService(){const unit=Math.min(innerWidth/(mobile?10:12),innerHeight/(mobile?13.6:7.45));for(const el of serviceLayer.children){const l=el._layout;if(!l)continue;Object.assign(el.style,{left:(innerWidth/2+(l.x-l.w/2)*unit)+'px',top:(innerHeight/2-(l.y+l.h/2)*unit)+'px',width:l.w*unit+'px',height:l.h*unit+'px'})}}
window.dsLayoutService=layoutService;
// Quote pricing mirrors the public quote-v2.html captured 2026-12-21.
const quoteOptions={type:['one','multi','redesign','unsure'],features:['form','gallery','booking','blog','copy'],timeline:['asap','month','flexible']};
const quoteLabels={one:'One-page website',multi:'Multi-page website',redesign:'Redesign / refresh',unsure:'Not sure yet',form:'Contact form',gallery:'Photo gallery',booking:'Booking or intake flow',blog:'Blog / updates',copy:'Copy cleanup',asap:'ASAP',month:'Within a month',flexible:'Flexible',required:'Required website care ($50/month)'};
const quoteQuestions=['What type of website do you need?','What features should be included?','What timeline are you working with?','Required ongoing website care','Review your project'];
const quoteGroups=['type','features','timeline'];
function availableFeatures(){return quoteOptions.features.filter(k=>k!=='copy'||quoteAnswers.type==='redesign');}
let quoteAnswers={type:'one',features:[],timeline:'month',care:'required'},quoteReturn=7;
function quoteSelected(group,k){return group==='features'?quoteAnswers.features.includes(k):quoteAnswers[group]===k}
function quoteRange(){return 'Custom quote - case by case';}
function quoteDetails(){return [quoteLabels[quoteAnswers.type],quoteAnswers.features.map(k=>quoteLabels[k]).join(', ')||'standard feature set',quoteLabels[quoteAnswers.timeline],quoteLabels[quoteAnswers.care]].join(' | ')}
function quoteContactURL(){return 'https://dsdigitaldesigns.org/contact-v2.html?'+new URLSearchParams({quoteRange:quoteRange(),quoteDetails:quoteDetails()}).toString()}
const quoteHelp={
 one:['All essential information on a single page.','Visitors scroll to see your services,','business information and contact details.','Best for a focused business or simple launch.'],
 multi:['Separate pages for different topics.','For example: Home, Services, About and Contact.','Visitors use a menu to move between them.','Useful for businesses with more to explain.'],
 redesign:['Improve a website you already have.','Refresh its appearance, organization and usability.','Keep useful content where appropriate.','The scope depends on your existing website.'],
 unsure:['You do not need to decide yet.','Tell us about your business and goals.','We can discuss which website structure fits.'],
 form:['A form visitors complete on your website.','They can send questions or request information','without having to compose their own email.','We discuss the fields and delivery method.'],
 gallery:['An organized display of your photos.','Show completed work, products or your business.','Images can be grouped by category or project.'],
 booking:['Help visitors request an appointment','or provide information before a service.','We can discuss the scheduling or intake','process that fits your business.'],
 blog:['A place to publish news, articles or updates.','Visitors can read new content over time.','We discuss how you will manage that content.'],
 copy:['Improve the written content on your website.','We can clarify descriptions, correct grammar,','and make headlines and instructions easier to read.','This is writing assistance, not visual design.'],
 asap:['You need the website as soon as practical.','We discuss your deadline, content readiness','and available development time before committing.'],
 month:['You are aiming to launch within a month.','We plan around that target and confirm what','is realistic based on the project scope.'],
 flexible:['You do not have a strict launch deadline.','We can agree on a schedule that suits the project','and gives time for content, review and revisions.']
};
let helpReturn=19,helpOption='',helpFocus='';
function openQuoteHelp(k){
 if(!quoteHelp[k]||routeCurrent<19||routeCurrent>21||!(routeCurrent===20?availableFeatures():quoteOptions[quoteGroups[routeCurrent-19]]).includes(k))return;
 helpReturn=routeCurrent;helpOption=k;
 const S=sceneMaker(),top=mobile?5.65:2.84;
 S.word('GET A QUOTE',0,top,9,.53);
 S.word('OPTION EXPLAINED',0,top-(mobile?.66:.52),8,.25);
 const cy=mobile?3.59:1.38;
 S.circle(0,cy,mobile?.46:.35,serviceBlue);S.word('?',0,cy,.50,mobile?.51:.43);
 S.word(quoteLabels[k].toUpperCase(),0,mobile?2.44:.50,mobile?8.8:10.2,mobile?.45:.45);
 S.line([[mobile?-3.8:-4.7,mobile?1.91:-.03],[mobile?3.8:4.7,mobile?1.91:-.03]],servicePale,.85);
 quoteHelp[k].forEach((line,i)=>S.word(line,0,(mobile?1.15:-.64)-i*(mobile?.60:.42),mobile?8.85:10.0,mobile?.33:.25,false));
 S.word('Your current selections are unchanged.',0,mobile?-2.25:-2.42,mobile?8.6:8,.22,false);
 actionLabel(S,'<  BACK TO OPTIONS',0,mobile?-4.21:-3.02,mobile?7.5:5.1,'quote:closehelp',null,mobile?.35:.27);
 serviceState(24,S,quoteLabels[k]+'. '+quoteHelp[k].join(' ')+' Your selections are unchanged.');
 routeTo(24);
}
function closeQuoteHelp(){if(routeCurrent!==24)return;helpFocus='About '+quoteLabels[helpOption];routeTo(helpReturn);}

function quoteScene(id){if(id===23){reviewAssembly();return;}
 const step=id-19,S=sceneMaker(),head=mobile?5.65:2.84,group=quoteGroups[step],review=step===4;
 S.word('GET A QUOTE',0,head,9,.53);
 S.word('0'+(step+1)+' / 05   '+['PROJECT','FEATURES','TIMELINE','SUPPORT','REVIEW'][step],0,head-(mobile?.66:.52),8,.25);
 const px=mobile?0:3.05,py=mobile?4.05:1.24;
 S.word('PROJECT PRICING',px,py+.37,mobile?8.3:4.9,.23);
 S.word('CASE-BY-CASE',px,py-.15,mobile?8.2:5.1,mobile?.44:.43);
 S.word('Prices vary based on project scope.',px,py-.70,mobile?8.6:5.1,.22,false);
 if(!mobile){S.line([[.18,1.85],[.18,-2.47]],servicePale,.65);S.line([[.54,.15],[5.50,.15]],servicePale,.65);S.word(quoteLabels[quoteAnswers.type],px,-.28,4.75,.29);S.word(quoteAnswers.features.length+' optional features',px,-.74,4.75,.22,false);S.word(quoteLabels[quoteAnswers.timeline],px,-1.18,4.75,.23,false);S.word('Required website care: $50/month',px,-1.61,5.1,.22,false);}
 const qx=mobile?0:-2.85,qy=mobile?2.91:1.71;
 S.word(quoteQuestions[step],qx,qy,mobile?9.1:5.25,mobile?.32:.29);
 if(step===3){
 S.word('$50 / MONTH',qx,mobile?2.02:1.04,mobile?8.0:5.1,.46);
 S.word('Required for every website project',qx,mobile?1.27:.46,mobile?8.7:5.1,.29,false);
 const items=['Ongoing SEO optimization','Website maintenance'];
 items.forEach((v,i)=>{const y=(mobile?.32:-.25)-i*(mobile?.80:.56);S.circle(qx-(mobile?3.9:2.38),y,.07,serviceBlue);S.word(v,qx-(mobile?3.58:2.12),y,mobile?7.8:4.65,.29,false,'left')});
 S.word('Additional care details are agreed',qx,mobile?-1.56:-1.56,mobile?8.5:5.1,.25,false);
 S.word('when we discuss your project.',qx,mobile?-2.08:-1.97,mobile?8.5:5.1,.25,false);
 }else if(!review){
 const keys=group==='features'?availableFeatures():quoteOptions[group];
 for(let i=0;i<keys.length;i++){
  const k=keys[i],selected=quoteSelected(group,k),x=qx,y=(mobile?2.13:1.05)-i*(mobile?.78:.60),w=mobile?8.65:5.1,h=mobile?.68:.48;
  S.rect(x,y,w,h,selected?serviceNavy:servicePale,selected?2.2:.8);
  const xx=x-w/2+.30;
  S.circle(xx,y,mobile?.104:.082,selected?serviceNavy:serviceBlue);
  if(selected)S.fill(xx,y,mobile?.13:.105,mobile?.13:.105,serviceNavy,1);
  const hw=mobile?1.08:.66,hx=x+w/2-hw/2;
  S.word(quoteLabels[k],xx+.27,y,w-.95-hw,mobile?.29:.24,false,'left');
  S.line([[x+w/2-hw,y-h/2],[x+w/2-hw,y+h/2]],servicePale,.8);
  S.circle(hx,y,mobile?.19:.15,serviceBlue);S.word('?',hx,y,.28,mobile?.28:.22);
  S.control(quoteLabels[k],x-hw/2,y,w-hw,h,'quote:pick:'+group+':'+k);
  S.control('About '+quoteLabels[k],hx,y,hw,h,'quote:help:'+k);
 }
 if(step===1){const yy=(mobile?2.13:1.05)-(keys.length-1)*(mobile?.78:.60)-(mobile?.80:.48);S.word('Choose any that apply.',qx,yy,mobile?8:5,.23,false);S.word('SEO setup is included.',qx,yy-(mobile?.52:.35),mobile?8:5,.21,false);}

 }else{
  const lines=[quoteLabels[quoteAnswers.type],...quoteAnswers.features.map(k=>quoteLabels[k]),quoteLabels[quoteAnswers.timeline],quoteLabels[quoteAnswers.care]];
  if(!quoteAnswers.features.length)lines.splice(1,0,'Standard feature set');
  lines.forEach((line,i)=>{const y=(mobile?2.13:1.06)-i*(mobile?.48:.365);S.circle(qx-(mobile?3.95:2.40),y,.055,serviceBlue);S.word(line,qx-(mobile?3.68:2.17),y,mobile?7.9:4.55,.25,false,'left')});
  S.word('Build pricing is quoted individually.',qx,mobile?-2.55:-2.43,mobile?8.6:5.1,.21,false);
 }
 const by=mobile?-4.21:-3.02;
 S.word(step===0?'<  RETURN':'<  BACK',mobile?-2.75:-4.05,by,mobile?3.3:3.2,.29);S.control(step===0?'Return':'Back',mobile?-2.75:-4.05,by,3.5,.75,'quote:back');
 actionLabel(S,review?'CONTACT  >':step===3?'REVIEW  >':'CONTINUE  >',mobile?1.85:3.65,by,mobile?5.0:4.0,review?'quote:contact':'quote:next',null,mobile?.35:.28);
 if(mobile)S.word('No inquiry is submitted here.',0,-5.30,8.7,.22,false);
 serviceState(id,S,quoteQuestions[step]+' '+quoteRange()+'. '+quoteDetails());
}
function openQuote(from,path){contactForm.reset();contactForm.elements.message.setCustomValidity('');quoteReturn=from;quoteAnswers={type:from>=9&&from<=11?['one','multi','redesign'][from-9]:'one',features:[],timeline:'month',care:'required'};quoteScene(19);routeTo(19,path)}
function quoteAction(action){const parts=action.split(':'),op=parts[1];
 if(op==='help'){openQuoteHelp(parts[2]);return;}
 if(op==='closehelp'||(op==='back'&&routeCurrent===24)){closeQuoteHelp();return;}
 if(op==='pick'){const [, ,group,k]=parts;if(group==='features'){const allowed=availableFeatures();if(!allowed.includes(k))return;const a=quoteAnswers.features;quoteAnswers.features=a.includes(k)?a.filter(v=>v!==k):allowed.filter(v=>v===k||a.includes(v));}else{quoteAnswers[group]=k;quoteAnswers.features=quoteAnswers.features.filter(v=>availableFeatures().includes(v));}
 const label=quoteLabels[k];quoteScene(routeCurrent);lastA=lastB=-1;sharpKey='';showServiceControls(routeCurrent);[...serviceLayer.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===label)?.focus({preventScroll:true});return;}
 if(op==='next'&&routeCurrent<23){quoteScene(routeCurrent+1);routeTo(routeCurrent+1);return;}
 if(op==='back'){if(routeCurrent>19){quoteScene(routeCurrent-1);routeTo(routeCurrent-1)}else routeTo(quoteReturn);return;}
 if(op==='contact'&&routeCurrent===23){openContact(23);}
}

// Native contact fields keep keyboard, mobile input, and validation behavior.
const contactEndpoint='https://formspree.io/f/mdalowdk';
let contactFrom=7,contactWithQuote=false;
const contactPanel=document.createElement('section');contactPanel.id='ds-contact-panel';contactPanel.hidden=true;contactPanel.setAttribute('aria-label','Contact DS Digital Designs');
contactPanel.innerHTML='<form id="ds-contact-form" action="'+contactEndpoint+'" method="POST"><input type="hidden" name="quoteRange"><input type="hidden" name="quoteDetails"><div id="ds-quote-summary" hidden><strong>Your project</strong><div id="ds-quote-summary-text"></div></div><fieldset><legend>How should I contact you?</legend><div class="ds-preferences"><label><input type="radio" name="contactPreference" value="Email" required> Email</label><label><input type="radio" name="contactPreference" value="Text"> Text</label><label><input type="radio" name="contactPreference" value="Both"> Both</label></div></fieldset><div class="ds-contact-fields"><label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com"></label><label>Phone number<input name="phone" type="tel" autocomplete="tel" placeholder="423-555-0100"></label></div><label>Tell me about your project<textarea name="message" required maxlength="10000" rows="3" placeholder="Your goals, business and anything else I should know."></textarea></label><div class="ds-contact-actions"><button type="button" id="ds-contact-back">Back</button><button type="submit">Send inquiry</button></div><p class="ds-contact-note">Your inquiry will be sent through our existing contact form. No payment is collected.</p></form>';
document.body.append(contactPanel);
const contactForm=contactPanel.querySelector('form'),contactEmail=contactForm.elements.email,contactPhone=contactForm.elements.phone;
function syncContactRequirements(){const p=contactForm.elements.contactPreference.value;contactEmail.required=p==='Email'||p==='Both';contactPhone.required=p==='Text'||p==='Both';}
contactForm.addEventListener('change',syncContactRequirements);
contactForm.addEventListener('submit',submitContact);
contactForm.elements.message.addEventListener('input',()=>contactForm.elements.message.setCustomValidity(''));
contactPanel.querySelector('#ds-contact-back').addEventListener('click',()=>{if(!routeTransition)routeTo(contactFrom)});
function contactScene(){
 const S=sceneMaker(),top=mobile?6.14:3.02;
 S.word('CONTACT',0,top,8,.52);
 S.line([[mobile?-4.1:-4.7,top-.45],[mobile?4.1:4.7,top-.45]],serviceBlue,.7);
 serviceState(25,S,'Contact DS Digital Designs. Complete the form to send your inquiry.');
}
function openContact(from,path){
 const same=contactFrom===from;
 contactFrom=from;contactWithQuote=from===23;
 if(!same||from===7){contactForm.reset();contactForm.elements.message.setCustomValidity('');}
 const details=contactWithQuote?quoteDetails():'';
 contactForm.elements.quoteRange.value=contactWithQuote?quoteRange():'';
 contactForm.elements.quoteDetails.value=details;
 contactPanel.querySelector('#ds-quote-summary').hidden=!contactWithQuote;
 contactPanel.querySelector('#ds-quote-summary-text').textContent=details.replaceAll(' | ',' • ');
 syncContactRequirements();contactScene();routeTo(25,path);
}
function layoutContact(){const unit=Math.min(innerWidth/(mobile?10:12),innerHeight/(mobile?13.6:7.45));contactPanel.style.top=Math.max(8,innerHeight/2-(mobile?5.46:2.43)*unit)+'px';}
window.addEventListener('resize',layoutContact);

function reviewAssembly(){
 const S=sceneMaker(),head=mobile?6.0:3.0;
 S.word('YOUR PROJECT',0,head,9,.53);
 S.word('05 / 05   REVIEW YOUR CHOICES',0,head-.60,9,.25);
 const center=mobile?3.95:1.12;
 const typeIndex=['one','multi','redesign'].indexOf(quoteAnswers.type);
 serviceArt(S,Math.max(0,typeIndex),0,center,mobile?4.5:3.1,mobile?1.75:1.55);
 S.word(quoteLabels[quoteAnswers.type].toUpperCase(),0,center-1.10,mobile?8.6:5.5,.34);
 const xs=mobile?[-2.35,2.35]:[-3.94,3.94],y=mobile?1.10:.75;
 for(let i=0;i<2;i++){const x=xs[i],sign=i?1:-1;S.line([[sign*(mobile?.80:1.60),center],[x,center],[x,y+.36]],serviceBlue,1.1);S.circle(x,y+.36,.08,serviceBlue);}
 S.word('FEATURES',xs[0],y,mobile?4.2:3.65,.30);
 const features=quoteAnswers.features.length?quoteAnswers.features.map(k=>quoteLabels[k]):['Standard feature set'];
 features.forEach((v,i)=>S.word(v,xs[0],y-.48-i*(mobile?.45:.38),mobile?4.4:3.85,mobile?.23:.20,false));
 S.word('TIMELINE',xs[1],y,mobile?4.2:3.65,.30);
 S.word(quoteLabels[quoteAnswers.timeline],xs[1],y-.50,mobile?4.3:3.8,.28,false);
 const careY=mobile?-2.48:-1.55;
 S.line([[0,center-1.40],[0,careY+.45]],serviceBlue,.9);S.circle(0,careY+.45,.08);
 S.word('WEBSITE CARE',0,careY,6,.30);
 S.word('$50 / MONTH',0,careY-.46,5,.32);
 S.word('SEO optimization and maintenance',0,careY-.85,8,.22,false);
 const by=mobile?-5.12:-3.04;
 S.word('Build pricing: case by case',0,mobile?-4.15:-2.70,8,.22,false);
 S.word('<  BACK',mobile?-2.75:-4.05,by,3.2,.25);S.control('Back',mobile?-2.75:-4.05,by,3.5,.70,'quote:back');
 actionLabel(S,'CONTACT  >',mobile?1.85:3.65,by,mobile?5:4,'quote:contact',null,.28);
 serviceState(23,S,'Review your project. '+quoteDetails()+'. Build pricing is case by case.');
}
let contactSending=false;
const contactStatus=document.createElement('p');contactStatus.id='ds-send-status';contactStatus.setAttribute('role','status');contactStatus.style.cssText='margin:0;font-size:13px;line-height:1.45';contactForm.append(contactStatus);
function sendState(busy){contactSending=busy;for(const el of contactForm.querySelectorAll('button,input,textarea'))el.disabled=busy;contactForm.querySelector('[type=submit]').textContent=busy?'Sending...':'Send inquiry';}
function confirmationScene(){
 const S=sceneMaker();S.circle(0,mobile?2.0:1.2,.85,serviceBlue);S.line([[-.43,(mobile?2:1.2)],[-.10,(mobile?2:1.2)-.30],[.47,(mobile?2:1.2)+.36]],serviceNavy,3);
 S.word('INQUIRY SENT',0,mobile?.28:-.15,9,.58);
 S.word('Thank you for reaching out.',0,mobile?-.65:-.86,9,.33,false);
 S.word('We will review your project and get in touch.',0,mobile?-1.35:-1.38,9,.25,false);
 actionLabel(S,'RETURN TO NAVIGATION',0,mobile?-3.75:-2.65,mobile?8:5.5,7,null,.29);
 serviceState(26,S,'Inquiry sent. Thank you for reaching out.');
}
async function submitContact(e){
 e.preventDefault();if(contactSending)return;
 syncContactRequirements();if(!contactForm.reportValidity())return;
 if(!contactForm.elements.message.value.trim()){contactForm.elements.message.setCustomValidity('Please describe your project.');contactForm.elements.message.reportValidity();return;}
 const data=new FormData(contactForm);sendState(true);contactStatus.textContent='Sending your inquiry...';contactStatus.style.color='#15395e';
 try{
  const res=await fetch(contactEndpoint,{method:'POST',body:data,headers:{Accept:'application/json'},redirect:'error'});
  const body=await res.json().catch(()=>null);
  if(!res.ok||!body||body.ok!==true){const msg=res.status===429?'Too many requests. Please try again later.':Array.isArray(body?.errors)?body.errors.map(v=>v.message).filter(Boolean).join(' '):'The inquiry could not be confirmed. Please try again.';throw Error(msg);}
  sendState(false);contactStatus.textContent='';contactForm.reset();syncContactRequirements();confirmationScene();routeTo(26);
 }catch(err){sendState(false);contactStatus.style.color='#a12a36';contactStatus.textContent=err instanceof TypeError?'Connection problem. Delivery is unconfirmed. Check your connection before retrying.':err.message;}
}

// About: built from the same scene and particle pool as Services.
const aboutProjects=[
 {name:'HALE KUSTOM PAINT',kind:'SERVICE BUSINESS WEBSITE',desc:['A clearer service-business presentation.','Designed to make services easier to find','and help interested visitors make contact.'],repo:'https://github.com/dylanmsprouse3455/Hale-kustom-Paint'},
 {name:'MOTHERLY LOVE',kind:'NONPROFIT WEBSITE CONCEPT',desc:['A warm, mission-focused website concept.','Designed around trust, support and','a clear path to donating.'],repo:'https://github.com/dylanmsprouse3455/Motherly-Love'},
 {name:'DAILY TRACKER',kind:'CUSTOM TOOL / DASHBOARD',desc:['A structured tracking interface.','Fast input and simple analytics turn','daily observations into useful patterns.'],repo:'https://github.com/dylanmsprouse3455/Daily-Tracker'}
];
const approachDefs=[
 {name:'CLARITY BEFORE COMPLEXITY',short:'Organize the message first.',lines:['Visitors should quickly understand what you do,','who you help and how to take the next step.','Clear structure makes the design more useful.']},
 {name:'CUSTOM-BUILT',short:'Code built around your needs.',lines:['Custom HTML, CSS and JavaScript give us room','to build around the needs of your business,','instead of forcing them into a fixed template.']},
 {name:'DESIGNED FOR REAL PEOPLE',short:'Make every screen easy to use.',lines:['A good website works on phones and desktops.','Readable content and obvious next steps','make it easier for people to use your site.']}
];
function aboutPortrait(S,x,y,scale){
 // Symbolic founder silhouette, not a facial likeness.
 const path=(pts,c,w)=>S.line(pts.map(([a,b])=>[x+a*scale,y+b*scale]),c,w);
 const oval=(cx,cy,rx,ry)=>Array.from({length:81},(_,i)=>[cx+rx*Math.cos(i*TAU/80),cy+ry*Math.sin(i*TAU/80)]);
 path(oval(0,0,1.16,1.30),servicePale,.85);
 path(oval(0,.46,.38,.49),serviceNavy,2.3);
 path([[-.23,.04],[-.23,-.19],[-.62,-.36],[-.83,-.62],[-.90,-.88],[.90,-.88],[.83,-.62],[.62,-.36],[.23,-.19],[.23,.04]],serviceNavy,2.1);
 path([[-.23,-.19],[0,-.43],[.23,-.19]],serviceBlue,1.35);
 path([[-.85,-.89],[-.54,-.89],[-.40,-.39]],serviceBlue,.7);
 path([[.85,-.89],[.54,-.89],[.40,-.39]],serviceBlue,.7);
 for(let i=0;i<9;i++){let a=i*TAU/9;S.circle(x+Math.cos(a)*1.16*scale,y+Math.sin(a)*1.30*scale,.037*scale,serviceBlue);}
}
function approachArt(S,i,x,y,w,h,initial=false){
 if(i===0){
  if(initial){for(let j=0;j<19;j++){const a=(j*2.39996323),r=.16+.78*Math.sqrt((j+.5)/19);S.line([[x+Math.cos(a)*w*r*.44,y+Math.sin(a)*h*r*.50],[x+Math.cos(a)*w*r*.44+.15,y+Math.sin(a)*h*r*.50+.13]],serviceBlue,1.5);}}
  else{S.rect(x,y,w*.84,h*.88,serviceNavy);S.fill(x,y+h*.21,w*.66,h*.20,serviceBlue,.32);for(let j=0;j<3;j++){S.rect(x+w*(j-1)*.23,y-h*.15,w*.19,h*.25,servicePale);}S.line([[x-w*.31,y-h*.34],[x+w*.31,y-h*.34]],serviceNavy);}
 }else if(i===1){
  if(initial){S.rect(x,y,w*.88,h*.9,serviceNavy);for(let j=0;j<9;j++){const yy=y+h*.33-j*h*.083,xx=x-w*.36+(j%3)*w*.045;S.line([[xx,yy],[xx+w*(.24+(j%4)*.12),yy]],j%3?serviceBlue:serviceNavy,1.4);}}
  else browserDrawing(S,x,y,w*.94,h*.96,'modern');
 }else{
  if(initial){browserDrawing(S,x,y,w*.89,h*.91,'modern');}
  else{browserDrawing(S,x-w*.12,y+h*.06,w*.72,h*.81,'modern');S.rect(x+w*.32,y-h*.04,w*.23,h*.93,serviceNavy,1.8);S.fill(x+w*.32,y+h*.15,w*.17,h*.20,serviceBlue,.35);for(let j=0;j<4;j++)S.line([[x+w*.25,y+h*.01-j*h*.095],[x+w*.39,y+h*.01-j*h*.095]],serviceBlue,1.1);}
 }
}
function projectArt(S,i,x,y,w,h){
 if(i!==2){browserDrawing(S,x,y,w*.9,h*.94,'modern');if(i===1)S.circle(x,y+h*.16,h*.08,serviceNavy);else S.line([[x-w*.28,y+h*.12],[x+w*.28,y+h*.12]],serviceNavy,2);}
 else{S.rect(x,y,w*.88,h*.92,serviceNavy);for(let j=0;j<3;j++){S.rect(x+w*(j-1)*.25,y+h*.28,w*.21,h*.18,serviceBlue);S.fill(x+w*(j-1)*.25,y+h*.28,w*.13,h*.04,serviceBlue,.6);}const p=[];for(let j=0;j<7;j++)p.push([x-w*.34+j*w*.11,y-h*.20+Math.sin(j*1.55)*h*.105+j*h*.027]);S.line(p,serviceBlue,2);S.line([[x-w*.35,y-h*.31],[x+w*.35,y-h*.31]],serviceNavy);}
}
function aboutBack(S,label,id){const y=mobile?-5.30:-3.06;S.word('<  '+label,mobile?-2.55:-4.02,y,mobile?4.0:3.5,.25);S.control('Back to '+(id===7?'navigation':id===27?'about':id===28?'approach':'projects'),mobile?-2.55:-4.02,y,4.0,.7,id);}
function aboutScene(id){
 if(states[id])return;
 const S=sceneMaker(),top=mobile?5.65:2.82;
 if(id===27){
  // Quiet editorial layout: one signature, one message, two destinations.
  const cy=mobile?3.75:1.88,r=mobile?.82:.66;
  // A single open geometric diamond, constructed from two interlocking blue/navy paths.
  S.line([[-r,cy],[0,cy+r],[r,cy],[0,cy-r],[-r,cy]],serviceBlue,1.45);
  S.line([[-r,cy],[0,cy+r],[0,cy],[r,cy],[0,cy-r],[0,cy],[-r,cy]],serviceNavy,.85);
  S.circle(0,cy,.058,serviceBlue);
  S.word('ABOUT',0,mobile?5.45:2.97,6,.24);
  S.word('BUILT AROUND',0,mobile?2.34:.72,mobile?8.6:9.2,mobile?.51:.49);
  S.word('YOUR BUSINESS.',0,mobile?1.69:.14,mobile?8.8:9.4,mobile?.55:.53);
  S.word('Dylan / Founder & Developer',0,mobile?.71:-.68,mobile?8.7:8,.28);
  S.word('Custom websites designed for real people.',0,mobile?-.04:-1.22,mobile?9:9.2,mobile?.27:.23,false);
  S.word('Built with care, from launch and beyond.',0,mobile?-.52:-1.61,mobile?9:9.2,mobile?.27:.23,false);
  actionLabel(S,'GET A QUOTE',0,mobile?-2.02:-2.32,mobile?6.6:3.9,'quote',null,.28);
  const wy=mobile?-3.02:-2.94;
  S.word('SELECTED WORK  >',0,wy,mobile?6.0:4.4,.24);
  S.control('SELECTED WORK >',0,wy,mobile?6.5:4.6,.62,36);
  aboutBack(S,'NAVIGATION',7);
  serviceState(id,S,'About. Built around your business. Dylan, founder and developer. Custom websites designed for real people. Built with care, from launch and beyond.');return;
 }
 if(id===28){
  S.word('MY APPROACH',0,top,10,.52);
  S.word('Built with purpose. Designed for people.',0,top-.61,9,.25,false);
  for(let i=0;i<3;i++){const v=approachDefs[i];if(mobile){const y=3.08-i*2.46;approachArt(S,i,-2.72,y,2.9,1.55);S.word(v.name,1.32,y+.44,5.0,.31);S.word(v.short,1.32,y-.04,5,.24,false);actionLabel(S,'SEE HOW  >',1.32,y-.62,3.7,32+i,null,.28);}
   else{const x=(i-1)*3.75;approachArt(S,i,x,.80,3.0,1.64);S.word(v.name,x,-.44,3.42,.26);S.word(v.short,x,-.96,3.35,.20,false);actionLabel(S,'SEE HOW  >',x,-1.62,2.65,32+i,null,.26);}}
  aboutBack(S,'ABOUT',27);serviceState(id,S,'My approach. Clarity before complexity, custom-built, designed for real people.');return;
 }
 if(id>=29&&id<=34){
  const initial=id<32,i=(id-29)%3,v=approachDefs[i];
  S.word(v.name,0,top,10.8,.43);S.word(initial?'FROM THE IDEA':'TO A USEFUL WEBSITE',0,top-.61,9,.25,false);
  const y=mobile?2.66:.57;approachArt(S,i,0,y,mobile?6.75:5.0,mobile?2.85:2.25,initial);
  v.lines.forEach((line,j)=>S.word(line,0,(mobile?.30:-1.00)-j*(mobile?.53:.37),9.7,mobile?.29:.22,false));
  aboutBack(S,'APPROACH',28);
  serviceState(id,S,v.name+'. '+v.lines.join(' '));return;
 }
 if(id===35){
  S.word('ONGOING CARE',0,top,10,.50);S.word('The relationship continues after launch.',0,top-.60,9,.27,false);
  const y=mobile?2.42:.68,x=mobile?0:-2.65;
  browserDrawing(S,x,y,mobile?5.65:4.0,mobile?2.65:2.45,'modern');
  const path=mobile?[[0,y-1.33],[0,y-1.74],[3.65,y-1.74],[3.65,y+1.62],[0,y+1.62],[0,y+1.33]]:[[x-2,y],[x-2.35,y],[x-2.35,y+1.5],[x+2.35,y+1.5],[x+2.35,y],[x+2,y]];
  S.line(path,serviceBlue,1.45);
  const tx=mobile?0:2.9,ty=mobile?.02:1.43;
  S.word('$50 / MONTH',tx,ty,mobile?8:5,.48);
  S.word('Required ongoing website care',tx,ty-.64,mobile?8.9:5.1,.28);
  S.word('SEO optimization',tx,ty-1.23,mobile?8:5,.29,false);
  S.word('Website maintenance',tx,ty-1.77,mobile?8:5,.29,false);
  S.word('Additional details agreed per project.',tx,ty-2.36,mobile?8.8:5,.21,false);
  actionLabel(S,'GET A QUOTE',mobile?0:2.9,mobile?-3.68:-1.62,mobile?6.8:3.9,'quote',null,.30);
  aboutBack(S,'ABOUT',27);serviceState(id,S,'Ongoing care. Required $50 per month for SEO optimization and website maintenance. Additional care details are agreed per project.',path);return;
 }
 if(id===36){
  S.word('SELECTED WORK',0,top,10,.50);S.word('Examples of websites and custom tools.',0,top-.60,9,.25,false);
  for(let i=0;i<3;i++){const v=aboutProjects[i];if(mobile){const y=3.02-i*2.47;projectArt(S,i,-2.68,y,3.0,1.60);S.word(v.name,1.30,y+.49,4.9,.30);S.word(v.kind,1.30,y-.04,4.9,.19,false);actionLabel(S,'EXPLORE  >',1.30,y-.63,3.7,37+i,null,.28);}
   else{const x=(i-1)*3.75;projectArt(S,i,x,.76,3.1,1.68);S.word(v.name,x,-.43,3.42,.29);S.word(v.kind,x,-.91,3.4,.18,false);actionLabel(S,'EXPLORE  >',x,-1.57,2.7,37+i,null,.26);}}
  actionLabel(S,'FULL PORTFOLIO  >',mobile?0:3.65,mobile?-4.66:-3.06,mobile?6.0:4.0,'portfolio',null,.26);aboutBack(S,'ABOUT',27);
  serviceState(id,S,'Selected work. Hale Kustom Paint, Motherly Love, Daily Tracker.');return;
 }
 if(id>=37&&id<=39){
  const i=id-37,v=aboutProjects[i];S.word(v.name,0,top,10.7,.47);S.word(v.kind,0,top-.60,9,.25,false);
  projectArt(S,i,0,mobile?2.62:.59,mobile?6.8:5.3,mobile?2.85:2.30);
  v.desc.forEach((line,j)=>S.word(line,0,(mobile?.26:-1.04)-j*(mobile?.52:.36),9.4,mobile?.29:.23,false));
  actionLabel(S,'VIEW PROJECT CODE  >',0,mobile?-3.55:-2.43,mobile?7.3:5.0,'about:repo:'+i,null,.28);
  aboutBack(S,'PROJECTS',36);serviceState(id,S,v.name+'. '+v.kind+'. '+v.desc.join(' '));return;
 }
}
function aboutAction(action){if(action==='about:contact'){openContact(routeCurrent);return;}if(action.startsWith('about:demo:')){const i=Number(action.split(':')[2]);if(i>=0&&i<=2)routeTo(32+i);return;}if(action.startsWith('about:repo:')){const v=aboutProjects[Number(action.split(':')[2])];if(v)location.href=v.repo;}}

// QR creation stays entirely in the browser. Use the existing site's QRCode.js encoder.
const qrPanel=document.createElement('section');qrPanel.id='ds-qr-panel';qrPanel.hidden=true;qrPanel.setAttribute('aria-label','Free QR code maker');
qrPanel.innerHTML='<div id="ds-qr-preview" hidden><canvas id="ds-qr-image" role="img" aria-label="Generated QR code"></canvas></div><form id="ds-qr-form"><label for="ds-qr-url">Destination URL</label><input id="ds-qr-url" name="url" type="text" inputmode="url" autocomplete="url" maxlength="1024" placeholder="https://yourwebsite.com" required><div class="qr-actions"><button type="submit">Generate QR code</button><button type="button" id="ds-qr-clear">Clear</button></div><div id="ds-qr-result" hidden><label>Final URL</label><output id="ds-qr-final"></output><div class="qr-actions"><button type="button" id="ds-qr-download">Download PNG</button><a id="ds-qr-open" target="_blank" rel="noopener noreferrer">Open URL</a></div></div><p id="ds-qr-status" role="status">Free. No account required.</p><p class="qr-tip">Your link is encoded directly, with no tracking redirect. Scan the code with your phone before printing.</p><button type="button" id="ds-qr-back">&lt; Navigation</button></form>';
document.body.append(qrPanel);
const qrForm=qrPanel.querySelector('form'),qrInput=qrPanel.querySelector('#ds-qr-url'),qrPreview=qrPanel.querySelector('#ds-qr-preview'),qrCanvas=qrPanel.querySelector('#ds-qr-image'),qrResult=qrPanel.querySelector('#ds-qr-result'),qrStatus=qrPanel.querySelector('#ds-qr-status'),qrOpen=qrPanel.querySelector('#ds-qr-open');
let qrURL='',qrMatrix=null;
function qrPosition(){return mobile?{x:0,y:2.80,size:3.65}:{x:-3.05,y:-.22,size:3.90};}
function qrScene(id,matrix=null){
 const S=sceneMaker(),top=mobile?5.85:2.84,{x,y,size}=qrPosition();
 S.word('FREE QR CODE MAKER',0,top,10.7,.51);S.word('Create a QR code for your website or link.',0,top-.61,9.5,.25,false);
 S.rect(x,y,size+.20,size+.20,serviceBlue,1.4);
 if(matrix){const n=matrix.length,step=size/(n+8);for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(matrix[r][c])S.fill(x+(c-(n-1)/2)*step,y+((n-1)/2-r)*step,step*.90,step*.90,serviceNavy,1);}
 else{for(const [dx,dy] of [[-1,1],[1,1],[-1,-1]]){const xx=x+dx*size*.29,yy=y+dy*size*.29;S.rect(xx,yy,size*.19,size*.19,serviceBlue,1.5);S.rect(xx,yy,size*.07,size*.07,serviceNavy,1.1);}S.word('QR PREVIEW',x,y,size*.81,.27);S.word('Your code appears here.',x,y-.42,size*.84,.17,false);}
 serviceState(id,S,'Free QR code maker. Enter a website link, generate a code and download the PNG.');
}
function layoutQR(){
 const unit=Math.min(innerWidth/(mobile?10:12),innerHeight/(mobile?13.6:7.45)),{x,y,size}=qrPosition();
 Object.assign(qrPreview.style,{left:innerWidth/2+(x-size/2)*unit+'px',top:innerHeight/2-(y+size/2)*unit+'px',width:size*unit+'px',height:size*unit+'px'});
 const left=mobile?innerWidth/2-4.4*unit:innerWidth/2+.28*unit,top=innerHeight/2-(mobile?.61:1.80)*unit;
 Object.assign(qrForm.style,{left:Math.max(8,left)+'px',top:Math.max(8,top)+'px',width:Math.min(innerWidth-16,(mobile?8.8:5.25)*unit)+'px',maxHeight:Math.max(100,innerHeight-top-12)+'px'});
}
function qrMessage(message,bad=false){qrStatus.textContent=message;qrStatus.style.color=bad?'#a12a36':'#15395e';}
function showQR(id){qrPanel.hidden=false;document.body.classList.add('qr-active');qrPreview.hidden=id===40||!qrMatrix;qrResult.hidden=!qrURL;layoutQR();}
function clearQR(){qrURL='';qrMatrix=null;qrInput.value='';qrResult.hidden=true;qrPreview.hidden=true;qrOpen.removeAttribute('href');qrPanel.querySelector('#ds-qr-final').textContent='';qrMessage('Free. No account required.');}
function openQR(path){if(!states[40])qrScene(40);routeTo(40,path);}
function normalizedQR(raw){
 let v=raw.trim();if(!v||/[\x00-\x20\x7f]/.test(v))throw Error('Enter a valid website link without spaces.');
 if(!/^https?:\/\//i.test(v)){if(/^[a-z][a-z0-9+.-]*:\/\//i.test(v)||/^(javascript|data|file|mailto|tel):/i.test(v))throw Error('Only HTTP and HTTPS website links are supported.');v='https://'+v;}
 const u=new URL(v);if(!['http:','https:'].includes(u.protocol)||!u.hostname||u.username||u.password)throw Error('Enter a valid public website link without sign-in credentials.');
 if(u.href.length>512)throw Error('This link is too long. Use a shorter URL (512 characters or fewer).');return u.href;
}
function generateQR(e){
 e.preventDefault();if(routeTransition)return;
 try{
  const url=normalizedQR(qrInput.value),box=document.createElement('div');
  const encoder=new window.QRCode(box,{text:url,width:128,height:128,correctLevel:window.QRCode.CorrectLevel.H,colorDark:'#000000',colorLight:'#ffffff'});
  const model=encoder._oQRCode,n=model.getModuleCount(),matrix=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>model.isDark(r,c)));
  const scale=Math.ceil(900/(n+8)),pixels=(n+8)*scale;qrCanvas.width=qrCanvas.height=pixels;
  const ctx=qrCanvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,pixels,pixels);ctx.fillStyle='#000';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(matrix[r][c])ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
  qrURL=url;qrMatrix=matrix;qrPanel.querySelector('#ds-qr-final').textContent=url;qrOpen.href=url;qrMessage('QR generated. Scan before printing.');
  const target=routeCurrent===41?42:41;qrScene(target,matrix);lastA=lastB=-1;sharpKey='';routeTo(target);
 }catch(err){qrMessage(err instanceof TypeError?'Enter a valid website URL.':err.message||'Could not create a QR code.',true);}
}
qrForm.addEventListener('submit',generateQR);
qrInput.addEventListener('input',()=>{if(qrURL)qrMessage('Generate again to update the code for your edited link.');});
qrPanel.querySelector('#ds-qr-clear').addEventListener('click',()=>{if(routeTransition)return;clearQR();if(routeCurrent!==40)routeTo(40);else qrInput.focus();});
qrPanel.querySelector('#ds-qr-back').addEventListener('click',()=>{if(!routeTransition)routeTo(7);});
qrPanel.querySelector('#ds-qr-download').addEventListener('click',()=>{if(!qrURL||!qrMatrix)return;const a=document.createElement('a'),name=new URL(qrURL).hostname.replace(/[^a-z0-9.-]/gi,'-').slice(0,60);a.href=qrCanvas.toDataURL('image/png');a.download='ds-digital-qr-'+name+'.png';a.click();qrMessage('PNG ready. Scan it before printing.');});
window.addEventListener('resize',layoutQR);

function showServiceControls(id,focus=false){
 qrPanel.hidden=id<40;document.body.classList.toggle("qr-active",id>=40);
 contactPanel.hidden=id!==25;document.body.classList.toggle("contact-active",id===25);
 serviceLayer.replaceChildren();serviceLayer.hidden=id===7||id===25||id>=40;
 if(id>=40){nav.hidden=true;showQR(id);liveRegion.textContent=routeDescriptions.get(id);if(focus)qrInput.focus({preventScroll:true});return;}
 if(id===25){nav.hidden=true;layoutContact();liveRegion.textContent=routeDescriptions.get(id);if(focus)contactForm.querySelector("input[type=radio]").focus({preventScroll:true});return;}
 if(id===7){nav.hidden=false;document.querySelector('#label').textContent='CHOOSE YOUR PATH';document.querySelector('#replay').hidden=false;if(focus)nav.children[0].focus({preventScroll:true});return;}
 nav.hidden=true;document.querySelector('#label').textContent=id>=27?'ABOUT DS DIGITAL DESIGNS':id===26?'INQUIRY SENT':id>=19?'PROJECT QUOTE':id===8?'EXPLORE SERVICES':id>=15?'HOW WE BUILD':'SERVICE DETAILS';document.querySelector('#replay').hidden=true;
 for(const item of routeUI.get(id)||[]){const el=document.createElement('button');el.type='button';el.textContent=item.label;el.setAttribute('aria-label',item.label);if(typeof item.action==='string'&&item.action.startsWith('quote:pick:')){const [, ,g,k]=item.action.split(':');el.setAttribute('aria-pressed',String(quoteSelected(g,k)));}el._layout=item;el.addEventListener('pointerenter',()=>pulsePath(item.path));el.addEventListener('focus',()=>pulsePath(item.path));el.addEventListener('click',()=>{if(routeTransition)return;if(item.action==='portfolio'){location.href='https://dsdigitaldesigns.org/portfolio-v3.html';return;}if(item.action==='quote'){openQuote(routeCurrent);return;}if(typeof item.action==='string'&&item.action.startsWith('about:')){aboutAction(item.action);return;}if(typeof item.action==='string'&&item.action.startsWith('quote:')){quoteAction(item.action);return;}if(item.action==='detail'){routeTo(buildDetail);return;}if(typeof item.action==='string'&&item.action.startsWith('build:')){if(item.action!=='build:replay')buildDetail=9+Number(item.action.split(':')[1]);routeTo(15);return;}routeTo(item.action,item.path);});serviceLayer.append(el);}
 layoutService();liveRegion.textContent=routeDescriptions.get(id)||'';
 if(focus){const target=helpFocus?[...serviceLayer.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===helpFocus):null;helpFocus='';(target||serviceLayer.querySelector('button'))?.focus({preventScroll:true});}
}
function routeTo(id,path){
 if(routeTransition||contactSending)return;qrPanel.hidden=true;document.body.classList.remove('qr-active');contactPanel.hidden=true;document.body.classList.remove('contact-active');
 const now=performance.now(),from=routeCurrent===7&&hubActive?hubID:routeCurrent;hubAtHome=false;let target=id,chain=null;
 if(from===8&&id>=9&&id<=11&&!reduced){target=id+3;chain=id;}
 if(id>=9&&id<=11)buildDetail=id;
 if(id>=27&&id<=39){aboutScene(id);if(id>=32&&id<=34&&!reduced){target=id-3;chain=id;aboutScene(target);}}
 playing=false;clock=end;routeMode=true;nav.hidden=true;serviceLayer.hidden=true;document.querySelector('#skip').hidden=true;document.querySelector('#replay').hidden=true;
 pulsePath(path,420);routeTransition={from,to:target,start:now+(path?.length&&!reduced?420:0),duration:reduced?0:900,chain};
}
function drawRoute(now){
 if(routeTransition){const tr=routeTransition,f=tr.duration?clamp((now-tr.start)/tr.duration):1;
  renderPair(tr.from,tr.to,f,end+now*.001);frames++;
  if(f>=1){routeCurrent=tr.to;if(tr.chain!==null){routeTransition={from:routeCurrent,to:tr.chain,start:now+200,duration:850,chain:null};return;}
   routeTransition=null;showServiceControls(routeCurrent,true);if(routeCurrent===7){routeMode=false;active=7;clock=end;}
  }
 }else{if(routeCurrent===35&&!reduced&&(!routePulseSpec||now-routePulseSpec.start>2600))pulsePath(routePaths.get(35),1700);renderPair(routeCurrent,routeCurrent,1,end+now*.001);frames++;}
}
nav.children[0].addEventListener('pointerenter',()=>pulsePath(homePath()));
nav.children[0].addEventListener('focus',()=>pulsePath(homePath()));
nav.children[0].addEventListener('click',e=>{e.preventDefault();if(!routeTransition)routeTo(8,homePath());});
nav.children[1].addEventListener('pointerenter',()=>pulsePath(navPath(1)));nav.children[1].addEventListener('focus',()=>pulsePath(navPath(1)));nav.children[1].addEventListener('click',e=>{e.preventDefault();if(!routeTransition)openQuote(7,navPath(1));});
nav.children[2].addEventListener('pointerenter',()=>pulsePath(navPath(2)));nav.children[2].addEventListener('focus',()=>pulsePath(navPath(2)));nav.children[2].addEventListener('click',e=>{e.preventDefault();if(!routeTransition){clearQR();openQR(navPath(2));}});
nav.children[4].addEventListener('pointerenter',()=>pulsePath(navPath(4)));nav.children[4].addEventListener('focus',()=>pulsePath(navPath(4)));nav.children[4].addEventListener('click',e=>{e.preventDefault();if(!routeTransition)routeTo(27,navPath(4));});
nav.children[3].addEventListener('click',e=>{e.preventDefault();if(!routeTransition)openContact(7,navPath(3));});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&routeMode&&!routeTransition){if(routeCurrent>=40)routeTo(7);else if(routeCurrent>=27)routeTo(routeCurrent===27?7:routeCurrent===28||routeCurrent===35||routeCurrent===36?27:routeCurrent>=37?36:28);else if(routeCurrent===26)routeTo(7);else if(routeCurrent===25)routeTo(contactFrom);else if(routeCurrent>=19)quoteAction('quote:back');else routeTo(routeCurrent===8?7:routeCurrent>=15?buildDetail:8);}});

function seek(t){hubReset();qrPanel.hidden=true;document.body.classList.remove('qr-active');contactPanel.hidden=true;document.body.classList.remove('contact-active');routeMode=false;routeCurrent=7;routeTransition=null;serviceLayer.hidden=true;clock=clamp(Number(t),0,end);draw(clock)}
function stop(){playing=false}
document.querySelector('#skip').onclick=()=>{stop();seek(end);nav.querySelector('a').focus({preventScroll:true})};
document.querySelector('#replay').onclick=()=>{seek(0);playing=true;last=performance.now();};
window.dsIntro={seek:t=>{stop();seek(t)},stats:()=>({ready,particles:N,clock,stage:active,background:lightMix(0,0,0,clock),nav:!nav.hidden,hub:{active:hubActive&&hubAtHome,shape:hubActive&&hubAtHome?hubNames[hubIndex]:hubNames[0],returning:hubReturning&&hubAtHome,count:hubCount},quote:routeMode&&routeCurrent>=19&&routeCurrent<=25&&(routeCurrent!==25||contactWithQuote)?{range:quoteRange(),details:quoteDetails(),answers:JSON.parse(JSON.stringify(quoteAnswers)),contactURL:quoteContactURL()}:null,route:routeMode?routeCurrent:7,transition:!!routeTransition,frames,renderer,webgl:gl?gl.getParameter(gl.VERSION):null,error:drawError}),play:()=>{playing=true;last=performance.now()},pause:stop};
function frame(now){try{if(playing){clock=Math.min(end,clock+Math.min(.10,(now-last)/1000));if(clock>=end)playing=false}last=now;if(routeMode)drawRoute(now);else draw(clock);ready=true;}catch(e){drawError=e.message;if(!cpu){try{useCompat();resize();if(routeMode)drawRoute(now);else draw(clock);ready=true;requestAnimationFrame(frame);return}catch(f){drawError=f.message}}document.querySelector('#fallback').hidden=false;document.querySelector('#fallback').title=drawError;return}requestAnimationFrame(frame);}
// Living hub: only the original logo's particles move; all navigation points remain intact.
const hubID=43,hubCenter=mobile?3.65:.32,hubBase=states[7],hubNames=['DS logo','Geodesic sphere','Stellated crystal','Nested octahedra','Orbital gyroscope','Twisted lattice'];
const hubState={pos:hubBase.pos.slice(),startPos:hubBase.startPos.slice(),col:hubBase.col.slice()};states[hubID]=hubState;
const hubCount=hubIndices.length,hubShapes=[];
let hubLastInput=performance.now(),hubAtHome=false,hubActive=false,hubIndex=0,hubStarted=0,hubReturning=false,hubFrom=null,hubFromCol=null,hubLastFrame=0;
const HUB_WAIT=8000,HUB_MORPH=1800,HUB_HOLD=5200,HUB_RETURN=800;
function hubRand(i,s){let x=Math.imul(i+17,0x9e3779b1)^Math.imul(s+19,0x85ebca6b);x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);return ((x^x>>>16)>>>0)/4294967296;}
function hubBuild(kind){
 const curves=[],add=(fn,weight=1,tone=0)=>{const points=Array.from({length:241},(_,i)=>fn(i/240));let length=0;const lengths=[0];for(let i=1;i<points.length;i++){length+=Math.hypot(...points[i].map((v,k)=>v-points[i-1][k]));lengths.push(length);}if(length>0)curves.push({points,lengths,length,weight,tone});};
 const segment=(a,b,w=1,t=0)=>add(u=>mix(a,b,u),w,t);
 const ring=(r,axis=0,offset=0,w=1,tone=0)=>add(u=>{const a=u*TAU+offset,v=[r*Math.cos(a),r*Math.sin(a),0];return axis===0?v:axis===1?[v[2],v[0],v[1]]:[v[1],v[2],v[0]];},w,tone);
 if(kind===1){
  // An evenly triangulated icosahedral shell, with a restrained internal core.
  const verts=V.slice(0,12),edges=[];
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(Math.hypot(...verts[i].map((v,k)=>v-verts[j][k]))<1.10)edges.push([verts[i],verts[j]]);
  for(const [a,b] of edges)add(u=>norm(mix(a,b,u)).map(v=>v*1.24),1.4,0);
  for(let i=0;i<12;i++){const n=edges.filter(e=>e.includes(verts[i])).map(e=>norm(mix(e[0],e[1],.5)));for(let j=0;j<n.length;j++)for(let k=j+1;k<n.length;k++)if(Math.hypot(...n[j].map((v,q)=>v-n[k][q]))<.67)add(u=>norm(mix(n[j],n[k],u)).map(v=>v*1.24),.9,1);}
  for(let axis=0;axis<3;axis++)ring(.40,axis,0,.42,2);
 }else if(kind===2){
  // Six-point stellated crystal: pyramids rise from the six faces of a cubic core.
  const seen=new Set(),edge=(a,b,w,t)=>{const key=[a.join(','),b.join(',')].sort().join('|');if(seen.has(key))return;seen.add(key);segment(a,b,w,t);};
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const point=(height,u,v)=>{const p=[0,0,0];p[axis]=sign*height;p[(axis+1)%3]=u;p[(axis+2)%3]=v;return p;};
   const corner=[[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]].map(v=>point(.48,...v)),tip=point(1.48,0,0);
   for(let j=0;j<4;j++){edge(corner[j],corner[(j+1)%4],1.65,0);edge(corner[j],tip,1.6,0);}
   for(const h of [.27,.55,.78]){
    const ring=corner.map(v=>mix(v,tip,h));for(let j=0;j<4;j++)segment(ring[j],ring[(j+1)%4],h===.55?.8:.52,1);
   }
   for(let j=0;j<4;j++)segment(mix(corner[j],corner[(j+1)%4],.5),tip,.78,2);
  }
 }else if(kind===3){
  // Three nested crystalline octahedra with radial precision struts.
  const radii=[1.35,.91,.46];
  for(let i=0;i<radii.length;i++)for(const e of octE)segment(e[0].map(v=>v*radii[i]),e[1].map(v=>v*radii[i]),i===0?1.6:1,i%2);
  for(const v of octV)for(let i=0;i<2;i++)segment(v.map(x=>x*radii[i]),v.map(x=>x*radii[i+1]),.68,2);
 }else if(kind===4){
  // A kinetic armillary: three paired rails, calibrated crossbars and spherical core.
  for(let axis=0;axis<3;axis++){
   for(const r of [1.12,1.23])ring(r,axis,0,1.35,axis===1?1:0);
   for(let i=0;i<20;i++){const t=i*TAU/20,pt=r=>{const a=[r*Math.cos(t),r*Math.sin(t),0];return axis===0?a:axis===1?[a[2],a[0],a[1]]:[a[1],a[2],a[0]];};segment(pt(1.12),pt(1.23),.65,2);}
  }
  for(let i=0;i<3;i++)ring(.36,i,0,.8,1);
 }else{
  // A symmetric double-curved hourglass woven from counter-rotating ribs.
  const radius=h=>.48+.53*h*h;
  for(let dir of [-1,1])for(let j=0;j<8;j++)add(u=>{const h=u*2-1,a=j*TAU/8+dir*h*1.02,r=radius(h);return [r*Math.cos(a),h*1.15,r*Math.sin(a)];},1.15,dir===1?0:1);
  for(let j=0;j<7;j++)add(u=>{const h=j/3-1,r=radius(h),a=u*TAU;return [r*Math.cos(a),h*1.15,r*Math.sin(a)];},j===0||j===6?1.5:.72,2);
 }
 const total=curves.reduce((a,c)=>a+c.length*c.weight,0),out=[];let assigned=0,acc=0;
 for(const c of curves){acc+=c.length*c.weight/total*hubCount;const n=Math.round(acc)-assigned;assigned+=n;let k=1;
  for(let i=0;i<n;i++){const dist=(i+.5)/n*c.length;while(k<c.lengths.length-1&&c.lengths[k]<dist)k++;const f=(dist-c.lengths[k-1])/Math.max(.000001,c.lengths[k]-c.lengths[k-1]),p=mix(c.points[k-1],c.points[k],f),j=out.length;
   // Subpixel thickness, never broad random noise.
   out.push({x:p[0]+(hubRand(j,11)-.5)*.009,y:p[1]+(hubRand(j,12)-.5)*.009,z:p[2]+(hubRand(j,13)-.5)*.009,tone:c.tone});
  }
 }
 sortPoints(out);const coords=new Float32Array(hubCount*3),tones=new Uint8Array(hubCount);for(let i=0;i<hubCount;i++){coords.set([out[i].x,out[i].y,out[i].z],i*3);tones[i]=out[i].tone;}return {coords,tones};
}
let hubFromDetail=null;
function hubSnapshot(){hubFromDetail=new Float32Array(hubCount);hubFrom=new Float32Array(hubCount*3);hubFromCol=new Float32Array(hubCount*4);for(let i=0;i<hubCount;i++){const j=hubIndices[i];hubFromDetail[i]=hubState.startPos[j*3+2];hubFrom.set(hubState.pos.subarray(j*3,j*3+3),i*3);hubFromCol.set(hubState.col.subarray(j*4,j*4+4),i*4);}}
function hubReset(now=performance.now()){hubLastInput=now;hubAtHome=false;hubActive=false;hubReturning=false;hubIndex=0;hubLastFrame=0;hubState.pos.set(hubBase.pos);hubState.startPos.set(hubBase.startPos);hubState.col.set(hubBase.col);lastA=lastB=-1;}
function hubWake(){hubLastInput=performance.now();if(hubActive&&!hubReturning){hubSnapshot();hubReturning=true;hubStarted=hubLastInput;}}
function hubStart(kind,now){if(!hubShapes[kind])hubShapes[kind]=hubBuild(kind);hubSnapshot();hubIndex=kind;hubStarted=now;hubActive=true;hubReturning=false;}
function hubUpdate(now){
 if(!hubAtHome){hubReset(now);hubAtHome=true;}
 if(reduced||document.hidden){if(hubActive){hubReset(now);hubAtHome=true;}return 7;}
 if(!hubActive){if(now-hubLastInput<HUB_WAIT)return 7;hubStart(1,now);}
 if(hubReturning&&now-hubStarted>=HUB_RETURN){hubReset(now);hubAtHome=true;return 7;}
 if(!hubReturning&&now-hubStarted>=HUB_MORPH+HUB_HOLD)hubStart(hubIndex%5+1,now);
 if(now-hubLastFrame<33)return hubID;
 hubLastFrame=now;
 const dt=now-hubStarted,f=smooth(clamp(dt/(hubReturning?HUB_RETURN:HUB_MORPH))),arc=Math.sin(f*Math.PI);
 const shape=hubShapes[hubIndex],target=shape.coords,yaw=.42+dt*.00020,pitch=.34+.15*Math.sin(dt*.00028),cy=Math.cos(yaw),sy0=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 for(let i=0;i<hubCount;i++){
  const idx=hubIndices[i],j=idx*3,k=idx*4,a=i*3,b=i*4;let x,y,z,r,g,bl,op;
  if(hubReturning){x=hubBase.pos[j];y=hubBase.pos[j+1];z=hubBase.pos[j+2];r=hubBase.col[k];g=hubBase.col[k+1];bl=hubBase.col[k+2];op=hubBase.col[k+3];}
  else{let xx=target[a],yy=target[a+1],zz=target[a+2];x=xx*cy+zz*sy0;let z0=-xx*sy0+zz*cy;y=yy*cp-z0*sp;z=yy*sp+z0*cp;y+=hubCenter*(1+z*.075);const shade=clamp((z+1.35)/2.7),tone=shape.tones[i];r=lerp(.035,tone===1?.21:.12,shade);g=lerp(tone===2?.25:.12,tone===1?.63:.48,shade);bl=lerp(tone===2?.47:.27,tone===1?.86:.76,shade);op=lerp(.90,.52,shade);}
  const phase=hubRand(i,97)*TAU;
  hubState.pos[j]=lerp(hubFrom[a],x,f)+arc*.055*Math.cos(phase);
  hubState.pos[j+1]=lerp(hubFrom[a+1],y,f)+arc*.055*Math.sin(phase);
  hubState.pos[j+2]=lerp(hubFrom[a+2],z,f)+arc*.065*Math.sin(phase);hubState.startPos[j+2]=lerp(hubFromDetail[i],hubReturning?22:21,f);
  hubState.col[k]=lerp(hubFromCol[b],r,f);hubState.col[k+1]=lerp(hubFromCol[b+1],g,f);hubState.col[k+2]=lerp(hubFromCol[b+2],bl,f);hubState.col[k+3]=lerp(hubFromCol[b+3],op,f);
 }
 lastA=lastB=-1;return hubID;
}
window.addEventListener('pointermove',hubWake,{passive:true});window.addEventListener('pointerdown',hubWake,{passive:true});window.addEventListener('keydown',hubWake);window.addEventListener('focusin',hubWake);window.addEventListener('wheel',hubWake,{passive:true});document.addEventListener('visibilitychange',hubWake);

const directSection=new URLSearchParams(location.search).get('section');
const directIndex={services:0,quote:1,qr:2,contact:3,about:4}[directSection];
if(Number.isInteger(directIndex)){stop();seek(end);requestAnimationFrame(()=>nav.children[directIndex]?.click());}
else if(reduced)seek(end);else seek(0);requestAnimationFrame(frame);