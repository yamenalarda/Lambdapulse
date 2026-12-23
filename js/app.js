const $=id=>document.getElementById(id);
const v=document.createElement('video');v.muted=false;v.volume=1;v.playsInline=true;
const vc=$('vc'),vx=vc.getContext('2d'),tc=$('tc'),tx=tc.getContext('2d'),hc=$('hc'),hx=hc.getContext('2d');
const off=document.createElement('canvas'),ox=off.getContext('2d',{willReadFrequently:true});
const COL=['#ff5050','#50ff50','#50c8ff','#ffd040','#ff60ff','#40ffd0','#ff9040','#a0a0ff'];
let rois=[],sel=-1,lastT=-1,drag=null,W=640,H=360,videoObjectUrl=null;
const msg=t=>$('msg').textContent=t;
const mean=a=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i];return s/(a.length||1)};
const std=a=>{const m=mean(a);let s=0;for(let i=0;i<a.length;i++)s+=(a[i]-m)**2;return Math.sqrt(s/(a.length||1))};
function ma(x,w){w=Math.max(1,w|0);const n=x.length,o=new Float32Array(n),c=new Float64Array(n+1);for(let i=0;i<n;i++)c[i+1]=c[i]+x[i];const h=w>>1;for(let i=0;i<n;i++){const a=Math.max(0,i-h),b=Math.min(n,i+h+1);o[i]=(c[b]-c[a])/(b-a)}return o}
function resamp(ts,xs,t0,fs,N){const o=new Float32Array(N);let j=0;for(let i=0;i<N;i++){const t=t0+i/fs;while(j<ts.length-2&&ts[j+1]<t)j++;const a=ts[j],b=ts[j+1],k=b>a?Math.min(1,Math.max(0,(t-a)/(b-a))):0;o[i]=xs[j]+(xs[j+1]-xs[j])*k}return o}
function dft(x,fs,f0,f1,df){const N=x.length,fr=[],p=[],xw=new Float32Array(N);for(let i=0;i<N;i++)xw[i]=x[i]*(.5-.5*Math.cos(2*Math.PI*i/(N-1)));
 for(let f=f0;f<=f1+1e-9;f+=df){const k=2*Math.PI*f/fs,cr=Math.cos(k),ci=Math.sin(k);let zr=1,zi=0,re=0,im=0;
  for(let i=0;i<N;i++){re+=xw[i]*zr;im+=xw[i]*zi;const t=zr*cr-zi*ci;zi=zr*ci+zi*cr;zr=t}
  fr.push(f);p.push(re*re+im*im)}return{fr,p}}
function peaks(s,fs){const sd=std(s),p=[];let last=-1e9;for(let i=1;i<s.length-1;i++){if(s[i]>s[i-1]&&s[i]>=s[i+1]&&s[i]>.1*sd){if(i-last<fs*.33){if(s[i]>s[p[p.length-1]]){p[p.length-1]=i;last=i}}else{p.push(i);last=i}}}
 return p.map(i=>{const a=s[i-1],b=s[i],c=s[i+1],d=a-2*b+c;return i+(d?.5*(a-c)/d:0)})}

/* ---------- تحميل الفيديو ---------- */
function refreshVideoFrame(){
 if(!v.videoWidth||!v.videoHeight||v.readyState<2||v.seeking)return false;
 try{ox.drawImage(v,0,0,W,H);return true}catch(e){return false}
}
$('file').onchange=e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;e.target.value='';
 if(!f.size){msg('This video file is empty. Choose another file.');return}
 ACCSTOP=true;v.pause();
 if(videoObjectUrl){URL.revokeObjectURL(videoObjectUrl);videoObjectUrl=null}
 v.removeAttribute('src');v.load();fname=f.name;fsize=f.size;autoOn=false;rois=[];sel=-1;lastT=-1;
 resetData(true);COV=null;AB={p:0,t:0};msg('Loading video…');
 videoObjectUrl=URL.createObjectURL(f);v.loop=false;v.preload='auto';
 v.onloadedmetadata=()=>{
  if(!v.videoWidth||!v.videoHeight){msg('The selected file has no readable video track.');return}
  const scale=Math.min(1,640/v.videoWidth);W=Math.max(1,Math.round(v.videoWidth*scale));H=Math.max(1,Math.round(v.videoHeight*scale));
  vc.width=off.width=W;vc.height=off.height=H;
  refreshVideoFrame();msg('Video loaded: '+v.videoWidth+' × '+v.videoHeight+'. Draw a box on each person (or press Auto-detect), then play.');
  syncUI();CHD=true;
 };
 v.onerror=()=>{
  const code=v.error&&v.error.code;
  const detail=code===4?' This codec or container may not be supported by your browser. Try MP4 (H.264) or WebM (VP8/VP9).':'';
  msg('Could not decode this video.'+detail+' Select another video file.');
 };
 v.onloadeddata=()=>{refreshVideoFrame();CHD=true};
 v.src=videoObjectUrl;v.load();
};
['win','lo','hi','ill'].forEach(k=>$(k).oninput=e=>$(k+'v').textContent=e.target.value);
$('del').onclick=()=>{if(sel>=0){rois.splice(sel,1);sel=-1;resizeT()}};
$('clr').onclick=()=>{rois=[];sel=-1;autoOn=false;resizeT()};
let picoFn=null;
function initPico(){if(picoFn)return;const b=atob(CASCADE_B64),a=new Int8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);picoFn=pico.unpack_cascade(a)}
let autoOn=false,liveBusy=false;
async function findFaces(fast,rot){
 ox.drawImage(v,0,0,W,H);
 if('FaceDetector' in window){try{const fs=await new FaceDetector({maxDetectedFaces:8}).detect(off);
  if(fs.length)return fs.map(f=>{const b=f.boundingBox;return[b.x+b.width/2,b.y+b.height/2,Math.max(b.width,b.height*.9),100]})}catch(e){}}
 initPico();const d=ox.getImageData(0,0,W,H).data,f=fast&&W>420?2:1,w=(W/f)|0,h=(H/f)|0,g=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*f*W+x*f)*4;g[y*w+x]=(2*d[j]+7*d[j+1]+d[j+2])/10}
 const prm={shiftfactor:fast?.15:.1,minsize:Math.max(20,Math.round(h*.06)),maxsize:Math.max(w,h),scalefactor:fast?1.15:1.1};let dets=pico.run_cascade({pixels:g,nrows:h,ncols:w,ldim:w},picoFn,prm);
 dets=pico.cluster_detections(dets,.2).filter(q=>q[3]>6);
 const all=dets.map(q=>[q[1],q[0],q[2],q[3]]);
 if(rot||rois.some(r=>r.auto&&(r.miss||0)>=3&&r.miss%3===0))for(const ang of[-.35,.35]){const gr=rotGray(g,w,h,ang),c=Math.cos(ang),sn=Math.sin(ang);
  let dd=pico.cluster_detections(pico.run_cascade({pixels:gr,nrows:h,ncols:w,ldim:w},picoFn,prm),.2).filter(q=>q[3]>9);
  for(const q of dd){const dx=q[1]-w/2,dy=q[0]-h/2;all.push([w/2+c*dx+sn*dy,h/2-sn*dx+c*dy,q[2],q[3]])}}
 all.sort((a,b)=>b[3]-a[3]);const keep=[];for(const q of all)if(!keep.some(k=>Math.hypot(k[0]-q[0],k[1]-q[1])<.6*Math.max(k[2],q[2])))keep.push(q);
 return keep.slice(0,8).map(q=>[q[0]*f,q[1]*f,q[2]*f,q[3]])}
function rotGray(g,w,h,a){const o=new Uint8Array(w*h),c=Math.cos(a),sn=Math.sin(a),cx=w/2,cy=h/2;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=x-cx,dy=y-cy,sx=Math.round(cx+c*dx+sn*dy),sy=Math.round(cy-sn*dx+c*dy);o[y*w+x]=sx>=0&&sx<w&&sy>=0&&sy<h?g[sy*w+sx]:128}return o}
/* live re-detection: match detections to existing auto boxes, correct only real drift (dead-band), add new faces, freeze lost ones */
function matchFaces(dets){
 const used=new Set(),cl=(v2,lo2,hi2)=>Math.min(Math.max(v2,lo2),Math.max(lo2,hi2));
 for(const r of rois.filter(q=>q.auto)){
  const rcx=r.x+r.w/2,rcy=r.y+r.h/2;let bi=-1,bd=1e9;
  dets.forEach((q,i)=>{if(used.has(i))return;const dd=Math.hypot(q[0]-rcx,q[1]-rcy),ra=q[2]/r.w;if(dd<(r.lost?2.5:.9)*r.w&&ra>.5&&ra<2&&dd<bd){bd=dd;bi=i}});
  if(bi<0){r.miss=(r.miss||0)+1;continue}
  used.add(bi);r.miss=0;const q=dets[bi],ra=q[2]/r.w,dev=bd/r.w;
  if(r.lost||dev>.12||Math.abs(ra-1)>.12){const a=r.lost?1:dev>.35?.6:.35,nw=r.w*(1+(ra-1)*a),ncx=rcx+(q[0]-rcx)*a,ncy=rcy+(q[1]-rcy)*a;
   r.fw=nw;r.fh=nw*1.1;r.w=Math.max(8,Math.round(nw));r.h=Math.max(8,Math.round(nw*1.1));r.x=cl(ncx-r.w/2,0,W-r.w-1);r.y=cl(ncy-r.h/2,0,H-r.h-1)}}
 let added=0;
 dets.forEach((q,i)=>{if(used.has(i)||q[3]<10||rois.length>=8)return;
  if(rois.some(r=>Math.hypot(q[0]-(r.x+r.w/2),q[1]-(r.y+r.h/2))<.6*Math.max(r.w,q[2])))return;
  const r=newRoi(q[0]-.5*q[2],q[1]-.55*q[2],q[2],1.1*q[2]);r.ell=true;r.auto=true;rois.push(r);added++});
 if(added){resizeT();msg('New face detected: '+rois.filter(r=>!r.lost).length+' being tracked.')}}
async function liveStep(force){
 if(!autoOn||liveBusy||(!force&&v.paused)||!$('live').checked||!v.videoWidth)return;liveBusy=true;
 try{matchFaces(await findFaces(!rois.some(r=>r.auto&&r.w<80)))}catch(e){}liveBusy=false}
(function loopLive(){const t0=performance.now();liveStep().finally(()=>setTimeout(loopLive,Math.max(700,(performance.now()-t0)*6)))})();   /* detection uses at most ~15% of the time */
$('auto').onclick=async()=>{
 if(!v.videoWidth){msg('Load a video first.');return}
 msg('Detecting faces\u2026');
 try{const f=(await findFaces(false,true)).sort((a,b)=>a[0]-b[0]);
  autoOn=true;if(!f.length){msg('No face found in this frame yet. Press play: faces are picked up automatically as they appear (or draw a box).');return}
  rois=f.map(([cx,cy,s])=>{const r=newRoi(cx-.5*s,cy-.55*s,s,1.1*s);r.ell=true;r.auto=true;return r});sel=-1;resizeT();resetData();msg('Detected '+rois.length+' face(s). Press play: boxes follow the faces, including zoom in/out.')}
 catch(e){msg('Auto-detection failed. Draw the boxes manually.')}};
function newRoi(x,y,w,h){return{hist:[],lock:0,x:Math.max(0,x),y:Math.max(0,y),w:Math.max(8,Math.round(w)),h:Math.max(8,Math.round(h)),t:[],bk:[],r:[],g:[],b:[],m:[],rr:[],rg:[],rb:[],rq:[],init:false,bpm:null,info:null,sig:null,spec:null}}

/* ---------- الرسم بالفأرة ---------- */
const pos=e=>{const r=vc.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
vc.onpointerdown=e=>{const[x,y]=pos(e);drag={x,y,x2:x,y2:y};vc.setPointerCapture(e.pointerId)};
vc.onpointermove=e=>{if(drag){[drag.x2,drag.y2]=pos(e)}};
vc.onpointerup=e=>{if(!drag)return;const d=drag;drag=null;const w=Math.abs(d.x2-d.x),h=Math.abs(d.y2-d.y);
 if(w>12&&h>12){if(rois.length>=8){msg('Maximum of 8 people.');return}rois.push(newRoi(Math.min(d.x,d.x2),Math.min(d.y,d.y2),w,h));sel=rois.length-1;resizeT()}
 else{sel=-1;for(let i=rois.length-1;i>=0;i--){const r=rois[i];if(d.x>=r.x&&d.x<=r.x+r.w&&d.y>=r.y&&d.y<=r.y+r.h){sel=i;break}}}};

/* ---------- Capture, optical-flow tracking, adaptive skin model ---------- */
let prevPyr=null,fsize=0,fname='',PS=25,PROC=0,AB={p:0,t:0},ACC=false,ACCSTOP=false,COV=null;const GL={t:[],r:[],g:[],b:[]};const DT=[];
function resetData(clearHistory=false){GL.t=[];GL.r=[];GL.g=[];GL.b=[];DT.length=0;PROC=0;rois.forEach(r=>{r.t=[];r.bk=[];r.r=[];r.g=[];r.b=[];r.m=[];r.rr=[];r.rg=[];r.rb=[];r.rq=[];if(clearHistory){r.hist=[];r.bpm=null;r.info=null;r.sig=null;r.spec=null;r.pk=null;r.lock=0;r.init=false;r.mod=null;r.mod0=null;r.B=null;r.sm=null;r.lowSince=null;r.lost=false;r.badN=0;r.efq=null;r.skin=null;r.skin0=null;r.satf=null;r.lum=null;r.lr=null;r.lg=null;r.lb=null;r.dark=false;r.meth=null;r.cons=null;r.bq=null;r.bqm=null;r.alp=null;r.fw=null;r.fh=null}});prevPyr=null;pbi=0}
const PB=[null,null];let pbi=0;
function pyr(d){const n=W*H;let B=PB[pbi];if(!B||B.W!==W||B.H!==H){const L=[{g:new Float32Array(n),w:W,h:H}];for(let k=1;k<3;k++){const w=L[k-1].w>>1,h=L[k-1].h>>1;L.push({g:new Float32Array(w*h),w,h})}B=PB[pbi]={W,H,L}}
 pbi^=1;const L=B.L,g0=L[0].g;for(let i=0,j=0;i<n;i++,j+=4)g0[i]=.299*d[j]+.587*d[j+1]+.114*d[j+2];
 for(let k=1;k<3;k++){const p=L[k-1],q=L[k],w=q.w,h=q.h,pw=p.w,pg=p.g,qg=q.g;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=2*y*pw+2*x;qg[y*w+x]=(pg[i]+pg[i+1]+pg[i+pw]+pg[i+pw+1])/4}}return L}
function bil(L,x,y){x=Math.min(Math.max(x,0),L.w-1.001);y=Math.min(Math.max(y,0),L.h-1.001);
 const x0=x|0,y0=y|0,fx=x-x0,fy=y-y0,i=y0*L.w+x0,g=L.g;
 return g[i]*(1-fx)*(1-fy)+g[i+1]*fx*(1-fy)+g[i+L.w]*(1-fx)*fy+g[i+L.w+1]*fx*fy}
/* Lucas-Kanade: solves the brightness-constancy differential equation Ix*u+Iy*v+It=0 in least squares,
   coarse-to-fine, using only pixels classified as skin in the previous frame (so the static background
   does not pull the box back). */
function solve3(m,v){const a=[m[0].concat(v[0]),m[1].concat(v[1]),m[2].concat(v[2])];
 for(let c=0;c<3;c++){let p=c;for(let q=c+1;q<3;q++)if(Math.abs(a[q][c])>Math.abs(a[p][c]))p=q;if(Math.abs(a[p][c])<1e-12)return null;[a[c],a[p]]=[a[p],a[c]];
  for(let q=c+1;q<3;q++){const f=a[q][c]/a[c][c];for(let k=c;k<4;k++)a[q][k]-=f*a[c][k]}}
 const x=[0,0,0];for(let q=2;q>=0;q--){let u=a[q][3];for(let k=q+1;k<3;k++)u-=a[q][k]*x[k];x[q]=u/a[q][q]}return x}
/* Lucas-Kanade with a similarity flow model  u = t + sigma*(p-c)/(w/2):  the brightness-constancy equation
   Ix*u + Iy*v + It = 0 is solved in least squares for translation AND zoom, coarse-to-fine, on skin pixels only. */
function lk(P,C,r){
 let tx=0,ty=0,sg=0;const sm=r.sm;if(!sm)return null;const cx=r.x+r.w/2,cy=r.y+r.h/2,hw=r.w/2;
 for(let l=2;l>=0;l--){const s=1<<l,A=P[l],B=C[l];
  const x0=Math.max(2,Math.floor(r.ex/s)),y0=Math.max(2,Math.floor(r.ey/s)),x1=Math.min(A.w-3,Math.ceil((r.ex+r.ew)/s)),y1=Math.min(A.h-3,Math.ceil((r.ey+r.eh)/s));
  for(let it=0;it<4;it++){let a11=0,a12=0,a13=0,a22=0,a23=0,a33=0,b1=0,b2=0,b3=0,n=0;
   const stp=(l===0&&(x1-x0)*(y1-y0)>5000)?2:1;for(let y=y0;y<y1;y+=stp)for(let x=x0;x<x1;x+=stp){
    const xx=x*s-r.ex,yy=y*s-r.ey;if(xx<0||yy<0||xx>=r.ew||yy>=r.eh||!sm[yy*r.ew+xx])continue;
    const i=y*A.w+x,Ix=(A.g[i+1]-A.g[i-1])/2/s,Iy=(A.g[i+A.w]-A.g[i-A.w])/2/s,DX=(x*s-cx)/hw,DY=(y*s-cy)/hw;
    const It=bil(B,x+(tx+sg*DX)/s,y+(ty+sg*DY)/s)-A.g[i],g3=Ix*DX+Iy*DY;
    a11+=Ix*Ix;a12+=Ix*Iy;a13+=Ix*g3;a22+=Iy*Iy;a23+=Iy*g3;a33+=g3*g3;b1+=Ix*It;b2+=Iy*It;b3+=g3*It;n++}
   if(n<20||a11+a22<n*.01)break;
   const ridge=.02*(a11+a22)/2;let d=solve3([[a11,a12,a13],[a12,a22,a23],[a13,a23,a33+ridge]],[-b1,-b2,-b3]);
   if(!d){const det=a11*a22-a12*a12;if(det<1e-9*(a11+a22)**2)break;d=[-(a22*b1-a12*b2)/det,-(a11*b2-a12*b1)/det,0]}
   tx+=d[0];ty+=d[1];sg+=d[2];if(Math.abs(d[0])+Math.abs(d[1])+Math.abs(d[2])<.02)break}}
 return[tx,ty,sg/hw]}
function sample(r,d,t,sp){
 const pw=Math.round(.3*r.w),ph=Math.round(.3*r.h),rx=r.x|0,ry=r.y|0;
 const ex=Math.max(0,rx-pw),ey=Math.max(0,ry-ph),ex2=Math.min(W,rx+r.w+pw),ey2=Math.min(H,ry+r.h+ph),ew=ex2-ex,eh=ey2-ey;
 if(ew<6||eh<6)return;
 const cx=rx+r.w/2,cy=ry+r.h/2,inEll=(x,y)=>((x-cx)/(r.w/2))**2+((y-cy)/(r.h/2))**2<=1;
 if(!r.init){const cr=[],cb=[],c2=[],b2=[],yl=[],y2=[],sy=ry+r.h*.45;   /* seed the skin model only from the centre of the face */
  for(let y=ry;y<ry+r.h&&y<H;y++)for(let x=rx;x<rx+r.w&&x<W;x++){
   if(((x-cx)/(.36*r.w))**2+((y-sy)/(.38*r.h))**2>1)continue;
   const i=(y*W+x)*4,R=d[i],G=d[i+1],B=d[i+2],Cr=128+.5*R-.418688*G-.081312*B,Cb=128-.168736*R-.331264*G+.5*B,Y=.299*R+.587*G+.114*B,f1=(Cr-128)/(Y+10)*160,f2=(Cb-128)/(Y+10)*160;   /* brightness-invariant chroma ratios */
   c2.push(f1);b2.push(f2);y2.push(Y);if(Cr>133&&Cr<180&&Cb>77&&Cb<135){cr.push(f1);cb.push(f2);yl.push(Y)}}
  if(!c2.length)return;
  const A=cr.length>40?cr:c2,Q=cr.length>40?cb:b2,YL=cr.length>40?yl:y2;r.lum=YL.slice().sort((a,b)=>a-b)[YL.length>>1];
  let m1=mean(A),m2=mean(Q),s1=std(A)||3,s2=std(Q)||3;
  for(let k=0;k<2;k++){const a=[],b=[];for(let i=0;i<A.length;i++)if(Math.abs(A[i]-m1)<2*s1&&Math.abs(Q[i]-m2)<2*s2){a.push(A[i]);b.push(Q[i])}if(a.length>20){m1=mean(a);m2=mean(b);s1=std(a)||3;s2=std(b)||3}}
  r.mod=[m1,m2,Math.max(s1*1.2,3),Math.max(s2*1.2,3)];r.mod0=r.mod.slice();r.init=true}
 const[m1,m2,s1,s2]=r.mod,lm=r.lum||0,N2=ew*eh,gate=r.mod0[0]>12;let B=r.B;if(!B||B.cap<N2){const cp=Math.ceil(N2*1.25);B=r.B={cap:cp,cls:new Uint8Array(cp),ly:new Float32Array(cp),tmp:new Uint8Array(cp),sa:new Uint8Array(cp),sm:[new Uint8Array(cp),new Uint8Array(cp)],i:0}}
 B.cls.fill(0,0,N2);B.tmp.fill(0,0,N2);B.sa.fill(0,0,N2);B.i^=1;const sm=B.sm[B.i];sm.fill(0,0,N2);const cls=B.cls,ly=B.ly,tmp=B.tmp,sa=B.sa;
 /* pass 1: chroma classes, 2 = strict skin, 1 = loose skin (shaded / slightly different tone), 0 = not skin */
 for(let y=ey;y<ey2;y++)for(let x=ex;x<ex2;x++){
  const i=(y*W+x)*4,R=d[i],G=d[i+1],B=d[i+2],k=(y-ey)*ew+(x-ex),Y=.299*R+.587*G+.114*B,Cr=.5*R-.418688*G-.081312*B,Cb=-.168736*R-.331264*G+.5*B;
  ly[k]=Y;const z1=(Cr/(Y+10)*160-m1)/s1,z2=(Cb/(Y+10)*160-m2)/s2,zz=z1*z1+z2*z2;
  if(zz<12&&Math.max(R,G,B)>=245)sa[k]=1;
  if(R>18&&Math.max(R,G,B)<250&&(!lm||(Y>.5*lm&&Y<1.8*lm))&&(!gate||(Cr>4&&Cb<2)))cls[k]=zz<5?2:zz<12?1:0}
 /* pass 2: hysteresis (loose pixels need strict neighbours) then despeckle (isolated pixels removed) */
 for(let yy=1;yy<eh-1;yy++)for(let xx=1;xx<ew-1;xx++){const k=yy*ew+xx,c=cls[k];if(!c)continue;
  if(c===2){tmp[k]=1;continue}
  let ns=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(cls[k+dy*ew+dx]===2)ns++;if(ns>=3)tmp[k]=1}
 for(let yy=1;yy<eh-1;yy++)for(let xx=1;xx<ew-1;xx++){const k=yy*ew+xx;if(!tmp[k])continue;
  let nn=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)nn+=tmp[k+dy*ew+dx];if(nn>=5)sm[k]=1}
 /* pass 3: accumulate colour only from smooth, evenly lit skin (no edges: beard stubble, brows, glasses; no highlights/shadows) */
 const vis=$('mask').checked,hl=HLs.fill(0),bs=BSs.fill(0);
 let n=0,nsk=0,nst=0,sat=0,sr=0,sg=0,sb=0,a1=0,a2=0,q1=0,q2=0,rn=0,rr=0,rg=0,rb=0,img=null;
 if(vis){if(!r.mc||r.mc.width!==r.w||r.mc.height!==r.h){r.mc=document.createElement('canvas');r.mc.width=r.w;r.mc.height=r.h}img=r.mc.getContext('2d').createImageData(r.w,r.h)}
 for(let y=ey;y<ey2;y++)for(let x=ex;x<ex2;x++){
  const k=(y-ey)*ew+(x-ex),i=(y*W+x)*4,R=d[i],G=d[i+1],B=d[i+2],Y=ly[k],mx=Math.max(R,G,B),skin=sm[k]===1;
  const inside=x>=rx&&x<rx+r.w&&y>=ry&&y<ry+r.h&&(!r.ell||inEll(x,y));
  if(inside){if(sa[k])sat++;
   let ok=false;
   if(skin){nsk++;
    if(cls[k]===2){nst++;const f1=(.5*R-.418688*G-.081312*B)/(Y+10)*160,f2=(-.168736*R-.331264*G+.5*B)/(Y+10)*160;a1+=f1;a2+=f2;q1+=f1*f1;q2+=f2*f2;hl[Math.min(255,Y|0)]++}
    const edge=x>ex&&x<ex2-1&&y>ey&&y<ey2-1&&(Math.abs(ly[k+1]-ly[k-1])+Math.abs(ly[k+ew]-ly[k-ew])>Math.max(16,.14*(lm||Y)));
    ok=!edge&&(!lm||(Y>.55*lm&&Y<1.6*lm))}
   if(ok){const bi=Math.min(2,((y-ry)*3/r.h)|0)*3+Math.min(2,((x-rx)*3/r.w)|0);bs[bi*4]+=R;bs[bi*4+1]+=G;bs[bi*4+2]+=B;bs[bi*4+3]++;n++;sr+=R;sg+=G;sb+=B}
   if(img){const q=((y-ry)*r.w+(x-rx))*4;img.data[q]=ok?0:skin?255:255;img.data[q+1]=ok?255:skin?210:40;img.data[q+2]=ok?40:skin?0:40;img.data[q+3]=ok?70:skin?90:120}}
  else if(cls[k]===0&&mx<245&&mx>25&&((x+y)&1)===0){rn++;rr+=R;rg+=G;rb+=B}}
 if(img)r.mc.getContext('2d').putImageData(img,0,0);
 r.sm=sm;r.ex=ex;r.ey=ey;r.ew=ew;r.eh=eh;
 const area=(r.ell?.785:1)*r.w*r.h,sf=100*nsk/area;r.skin=r.skin==null?sf:.9*r.skin+.1*sf;
 r.satf=r.satf==null?sat/area:.9*r.satf+.1*sat/area;
 r.skin0=r.skin0==null?r.skin:Math.max(r.skin,.998*r.skin0);
 if(r.skin<Math.max(6,.3*r.skin0)){if(r.lowSince==null)r.lowSince=t;if(t-r.lowSince>2.5)r.lost=true}else{r.lowSince=null;r.lost=false}
 if(nst>30){let c=0,m=0;for(;m<255&&(c+=hl[m])<nst/2;m++);r.lum=r.lum?.7*r.lum+.3*m:m}
 if(n>=Math.max(15,.04*area)){
  r.t.push(t);r.bk.push(mkbk(bs,sr,sg,sb,n));r.r.push(sr/n);r.g.push(sg/n);r.b.push(sb/n);r.m.push(sp);
  if(rn>=20){r.lr=rr/rn;r.lg=rg/rn;r.lb=rb/rn}
  r.rr.push(r.lr||sr/n);r.rg.push(r.lg||sg/n);r.rb.push(r.lb||sb/n);r.rq.push(rn>=20?1:0);hfilter(r);
  const adaptSkin=nst>Math.max(30,.02*area)&&sf>12&&sp<.35&&(r.satf||0)<.04&&(!lm||Math.abs((r.lum||lm)-lm)<.3*lm);
   if(adaptSkin){const u1=a1/nst,u2=a2/nst,v1=Math.sqrt(Math.max(q1/nst-u1*u1,0)),v2=Math.sqrt(Math.max(q2/nst-u2*u2,0));
    r.mod=[.99*m1+.01*u1,.99*m2+.01*u2,.99*s1+.01*Math.max(v1*1.15,3),.99*s2+.01*Math.max(v2*1.15,3)].map((x,i)=>{const M=r.mod0;return i<2?Math.min(Math.max(x,M[i]-2*M[i+2]),M[i]+2*M[i+2]):Math.min(x,2*M[i])})}}
 {const lim=t-70;if(r.t.length&&r.t[0]<lim-1){let c=0;while(c<r.t.length&&r.t[c]<lim)c++;for(const a of[r.t,r.bk,r.r,r.g,r.b,r.m,r.rr,r.rg,r.rb,r.rq])a.splice(0,c)}}
}
function gref(d,t){let sr=0,sg=0,sb=0,n=0;const bx=rois.map(r=>[r.x-r.w*.35,r.y-r.h*.35,r.x+r.w*1.35,r.y+r.h*1.35]);
 for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){let hit=false;for(const q of bx)if(x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]){hit=true;break}
  if(hit)continue;const i=(y*W+x)*4,R=d[i],G=d[i+1],B=d[i+2],m=Math.max(R,G,B);if(m>25&&m<245){sr+=R;sg+=G;sb+=B;n++}}
 if(n>150){GL.t.push(t);GL.r.push(sr/n);GL.g.push(sg/n);GL.b.push(sb/n);if(GL.r.length>=7){const i=GL.r.length-4;hampelAt(GL.r,i);hampelAt(GL.g,i);hampelAt(GL.b,i)}}
 if(GL.t.length&&GL.t[0]<t-71){let c=0;while(c<GL.t.length&&GL.t[c]<t-70)c++;GL.t.splice(0,c);GL.r.splice(0,c);GL.g.splice(0,c);GL.b.splice(0,c)}}
function grab(t){
 if(!Number.isFinite(t)||t<0)return;
 if(lastT<0)prevPyr=null;
 if(t<lastT-.3){resetData(true);lastT=-1}
 if(t<=lastT+1e-4)return;PROC++;const dt=lastT<0?1/30:Math.max(.005,t-lastT);lastT=t;if(dt<1){DT.push(dt);if(DT.length>90)DT.shift()}
 ox.drawImage(v,0,0,W,H);const d=ox.getImageData(0,0,W,H).data,P=pyr(d),trk=$('trk').checked;gref(d,t);
 for(const r of rois){let sp=0;
  if(trk&&prevPyr&&r.init){const u=lk(prevPyr,P,r);
   if(u&&Math.abs(u[0])<.35*r.w&&Math.abs(u[1])<.35*r.h&&Math.abs(u[2])<.1){
    const ncx=r.x+r.w/2+u[0],ncy=r.y+r.h/2+u[1],k=1+u[2];
    r.fw=Math.min(W*.95,Math.max(8,(r.fw||r.w)*k));r.fh=Math.min(H*.95,Math.max(8,(r.fh||r.h)*k));r.w=Math.round(r.fw);r.h=Math.round(r.fh);
    r.x=Math.min(Math.max(ncx-r.w/2,0),Math.max(0,W-r.w-1));r.y=Math.min(Math.max(ncy-r.h/2,0),Math.max(0,H-r.h-1));
    sp=Math.hypot(u[0],u[1])/dt/r.w+Math.abs(u[2])/dt*.5}}
  sample(r,d,t,sp)}
 prevPyr=P}
function loop(now,meta){if(v.videoWidth&&!v.paused)grab(meta?meta.mediaTime:v.currentTime);v.requestVideoFrameCallback?v.requestVideoFrameCallback(loop):setTimeout(()=>loop(),33)}
loop();

/* ---------- Analysis: multi-method rPPG, 3x3 spatial pooling, skin-tone aware ---------- */
function biq(type,f0,fs,Q){const w=2*Math.PI*f0/fs,c=Math.cos(w),a=Math.sin(w)/(2*Q);let b0,b1,b2;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0}else{b0=(1+c)/2;b1=-(1+c);b2=b0}
 const a0=1+a;return{b:[b0/a0,b1/a0,b2/a0],a:[-2*c/a0,(1-a)/a0]}}
function filt(x,f){const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;
 for(let i=0;i<x.length;i++){const u=f.b[0]*x[i]+f.b[1]*x1+f.b[2]*x2-f.a[0]*y1-f.a[1]*y2;x2=x1;x1=x[i];y2=y1;y1=u;y[i]=u}return y}
function notchF(f0,fs,Q){const w=2*Math.PI*f0/fs,c=Math.cos(w),al=Math.sin(w)/(2*Q),a0=1+al;return{b:[1/a0,-2*c/a0,1/a0],a:[-2*c/a0,(1-al)/a0]}}
function filtfilt(x,f){let y=filt(x,f).reverse();y=filt(y,f).reverse();return y}
function bpf(x,fs,lo,hi){const n=x.length,P=Math.min(45,n>>2),e=new Float32Array(n+2*P);
 for(let i=0;i<P;i++){e[P-1-i]=2*x[0]-x[Math.min(i+1,n-1)];e[P+n+i]=2*x[n-1]-x[Math.max(n-2-i,0)]}
 e.set(x,P);let y=filtfilt(e,biq('hp',lo,fs,.707));y=filtfilt(y,biq('lp',hi,fs,.707));return y.slice(P,P+n)}
function resampB(ts,bk,k,t0,fs,N){const o=new Float32Array(N);let j=0;for(let i=0;i<N;i++){const t=t0+i/fs;while(j<ts.length-2&&ts[j+1]<t)j++;const a=ts[j],b=ts[j+1],u=b>a?Math.min(1,Math.max(0,(t-a)/(b-a))):0;o[i]=bk[j][k]+(bk[j+1][k]-bk[j][k])*u}return o}
/* Hampel filter: removes isolated spikes (auto-exposure steps, flicker glitches) before any processing */
const HSa=new Float64Array(7),HDa=new Float64Array(7),HLs=new Uint16Array(256),BSs=new Float32Array(36);
function med7(a){for(let i=1;i<7;i++){const v=a[i];let j=i-1;while(j>=0&&a[j]>v){a[j+1]=a[j];j--}a[j+1]=v}return a[3]}
function hampelAt(arr,i){for(let k=0;k<7;k++)HSa[k]=arr[i-3+k];const md=med7(HSa);for(let k=0;k<7;k++)HDa[k]=Math.abs(arr[i-3+k]-md);med7(HDa);if(Math.abs(arr[i]-md)>5.9304*HDa[3]+.003*Math.abs(md))arr[i]=md}
function hampelBk(bk,i,k){for(let m=0;m<7;m++)HSa[m]=bk[i-3+m][k];const md=med7(HSa);for(let m=0;m<7;m++)HDa[m]=Math.abs(bk[i-3+m][k]-md);med7(HDa);if(Math.abs(bk[i][k]-md)>5.9304*HDa[3]+.003*Math.abs(md))bk[i][k]=md}
function hfilter(r){const n=r.t.length;if(n<7)return;const i=n-4;hampelAt(r.r,i);hampelAt(r.g,i);hampelAt(r.b,i);hampelAt(r.rr,i);hampelAt(r.rg,i);hampelAt(r.rb,i);for(let k=0;k<27;k++)hampelBk(r.bk,i,k)}
function mkbk(bs,sr,sg,sb,n){const o=new Float32Array(27);for(let b=0;b<9;b++){const c=bs[b*4+3];if(c>=8){o[b*3]=bs[b*4]/c;o[b*3+1]=bs[b*4+1]/c;o[b*3+2]=bs[b*4+2]/c}else{o[b*3]=sr/n;o[b*3+1]=sg/n;o[b*3+2]=sb/n}}return o}
function hampel(x){const n=x.length,o=Float32Array.from(x),w=new Array(7);
 for(let i=3;i<n-3;i++){for(let k=0;k<7;k++)w[k]=x[i-3+k];const sr=w.slice().sort((a,b)=>a-b),med=sr[3],mad=1.4826*w.map(v=>Math.abs(v-med)).sort((a,b)=>a-b)[3];
  if(Math.abs(x[i]-med)>4*mad+.003*Math.abs(med))o[i]=med}return o}
function posM(c,mo,fs){const N=c[0].length,l=Math.round(1.6*fs),Hs=new Float32Array(N),Ws=new Float32Array(N),c0=c[0],c1=c[1],c2=c[2];
 const P0=new Float64Array(N+1),P1=new Float64Array(N+1),P2=new Float64Array(N+1),PM=new Float64Array(N+1);
 for(let i=0;i<N;i++){P0[i+1]=P0[i]+c0[i];P1[i+1]=P1[i]+c1[i];P2[i+1]=P2[i]+c2[i];PM[i+1]=PM[i]+mo[i]}
 for(let n=l;n<=N;n++){const s=n-l,i0=1/((P0[n]-P0[s])/l+1e-6),i1=1/((P1[n]-P1[s])/l+1e-6),i2=1/((P2[n]-P2[s])/l+1e-6);
  let a1=0,a2=0,q1=0,q2=0;for(let i=0;i<l;i++){const R=c0[s+i]*i0,G=c1[s+i]*i1,B=c2[s+i]*i2,u=G-B,w=-2*R+G+B;a1+=u;a2+=w;q1+=u*u;q2+=w*w}
  const mu1=a1/l,mu2=a2/l,sd1=Math.sqrt(Math.max(q1/l-mu1*mu1,0)),sd2=Math.sqrt(Math.max(q2/l-mu2*mu2,0)),a=sd1/(sd2+1e-9),mh=mu1+a*mu2,mw=(PM[n]-PM[s])/l,wt=1/(1+(mw/.3)**2);
  for(let i=0;i<l;i++){const R=c0[s+i]*i0,G=c1[s+i]*i1,B=c2[s+i]*i2;Hs[s+i]+=wt*((G-B)+a*(-2*R+G+B)-mh);Ws[s+i]+=wt}}
 for(let i=0;i<N;i++)Hs[i]=Ws[i]>0?Hs[i]/Ws[i]:0;return Hs}
function chromM(c,fs,lo,hi){const m=c.map(mean),N=c[0].length,X=new Float32Array(N),Y=new Float32Array(N);
 for(let i=0;i<N;i++){const R=c[0][i]/m[0],G=c[1][i]/m[1],B=c[2][i]/m[2];X[i]=3*R-2*G;Y[i]=1.5*R+G-1.5*B}
 const xf=bpf(X,fs,lo,hi),yf=bpf(Y,fs,lo,hi),a=std(xf)/(std(yf)+1e-9),o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=xf[i]-a*yf[i];return o}
function lgiM(c){const N=c[0].length,o=new Float32Array(N);let m=[[0,0,0],[0,0,0],[0,0,0]];
 for(let i=0;i<N;i++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)m[a][b]+=c[a][i]*c[b][i];
 let u=[1,1,1];for(let it=0;it<40;it++){const w=[0,1,2].map(a=>m[a][0]*u[0]+m[a][1]*u[1]+m[a][2]*u[2]),n=Math.hypot(...w)||1;u=w.map(x=>x/n)}
 for(let i=0;i<N;i++)o[i]=c[1][i]-u[1]*(u[0]*c[0][i]+u[1]*c[1][i]+u[2]*c[2][i]);return o}
function omitM(c){const N=c[0].length,m=c.map(mean),o=new Float32Array(N);let u=[c[0][0]/m[0],c[1][0]/m[1],c[2][0]/m[2]];const n=Math.hypot(...u)||1;u=u.map(x=>x/n);
 for(let i=0;i<N;i++){const a=c[0][i]/m[0],g=c[1][i]/m[1],b=c[2][i]/m[2];o[i]=g-u[1]*(u[0]*a+u[1]*g+u[2]*b)}return o}
function pbvM(c){const N=c[0].length,m=c.map(mean),X=[0,1,2].map(k=>Float32Array.from(c[k],v=>v/m[k]-1)),Q=[[0,0,0],[0,0,0],[0,0,0]],pv=[.33,.77,.53];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){let q=0;for(let i=0;i<N;i++)q+=X[a][i]*X[b][i];Q[a][b]=q}
 const tr=(Q[0][0]+Q[1][1]+Q[2][2])/3+1e-12;for(let a=0;a<3;a++)Q[a][a]+=1e-3*tr;
 const w=solve3(Q,pv);if(!w)return new Float32Array(N);const den=pv[0]*w[0]+pv[1]*w[1]+pv[2]*w[2]||1,o=new Float32Array(N);
 for(let i=0;i<N;i++)o[i]=(w[0]*X[0][i]+w[1]*X[1][i]+w[2]*X[2][i])/den;return o}
function greenM(c){const m=mean(c[1]),o=new Float32Array(c[1].length);for(let i=0;i<o.length;i++)o[i]=-(c[1][i]/m-1);return o}
function snrAt(d,f0){let a=0,t=0;d.fr.forEach((f,i)=>{t+=d.p[i];if(Math.abs(f-f0)<.12||Math.abs(f-2*f0)<.12)a+=d.p[i]});return 10*Math.log10((a+1e-12)/Math.max(t-a,1e-12))}
function spectrum(x,fs,lo,hi,bp){const d=dft(x,fs,lo,hi,.01);let pk=0,sc=-1;
 for(let i=0;i<d.p.length;i++){const pr=bp?.5+.5*Math.exp(-(((d.fr[i]*60-bp)/PS)**2)):1;if(d.p[i]*pr>sc){sc=d.p[i]*pr;pk=i}}
 {const h=Math.round((d.fr[pk]/2-lo)/.01);if(!bp&&h>=0&&d.p[h]>.45*d.p[pk])pk=h}
 d.pk=pk;d.f=d.fr[pk];
 if(pk>0&&pk<d.p.length-1){const a=Math.log(d.p[pk-1]+1e-12),b=Math.log(d.p[pk]+1e-12),c=Math.log(d.p[pk+1]+1e-12),q=a-2*b+c;if(q<0)d.f+=.5*(a-c)/q*.01}
 d.snr=snrAt(d,d.f);return d}
/* ITA (Individual Typology Angle) from CIELAB: standard objective skin-tone index */
function ita(R,G,B){const f=u=>{u/=255;return u<=.04045?u/12.92:Math.pow((u+.055)/1.055,2.4)},r=f(R),g=f(G),b=f(B);
 const Y=.2126*r+.7152*g+.0722*b,Z=(.0193*r+.1192*g+.9505*b)/1.08883,h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
 return Math.atan2(116*h(Y)-16-50,200*(h(Y)-h(Z)))*180/Math.PI}
const tone=a=>a>55?'very light':a>41?'light':a>28?'intermediate':a>10?'tan':a>-30?'brown':'dark';
function analyze(r){
 const n=r.t.length;if(n<40)return;
 const win=+$('win').value*(r.dark?1.3:1),t1=r.t[n-1],t0=Math.max(r.t[0],t1-win),dur=t1-t0;if(dur<6){r.info=null;return}
 PS=r.lock>=3?14:28;const fs=30,N=Math.floor(dur*fs),lo=+$('lo').value/60,hi=+$('hi').value/60;
 const mo=resamp(r.t,r.m,t0,fs,N),ringR=[r.rr,r.rg,r.rb].map(a=>resamp(r.t,a,t0,fs,N)),
  glR=(GL.t.length>40&&GL.t[0]<t0+1&&GL.t[GL.t.length-1]>t1-1)?[GL.r,GL.g,GL.b].map(a=>resamp(GL.t,a,t0,fs,N)):null,
  localRefOK=!!(r.rq&&mean(resamp(r.t,r.rq,t0,fs,N))>.7),illumRef=glR||(localRefOK?ringR:null),
  ring=illumRef?illumRef.map(a=>ma(a,Math.round(fs*.3))):null,
  flickerRef=illumRef,flickerSource=glR?'global background':localRefOK?'local non-skin reference':'unavailable (no clean background reference)';
 const flkD=flickerRef?dft(bpf(flickerRef[1],fs,lo,hi),fs,lo,hi,.01):null;let fkp=0;if(flkD)for(let i=1;i<flkD.p.length;i++)if(flkD.p[i]>flkD.p[fkp])fkp=i;const flk=flkD?{f:flkD.fr[fkp],snr:snrAt(flkD,flkD.fr[fkp])}:{f:0,snr:0};   /* lighting flicker = narrow-band peak in the background luminance */
 const auto=$('illauto').checked,rs0=flickerRef?spectrum(bpf(flickerRef[1],fs,lo,hi),fs,lo,hi,null):{snr:0,f:0},alp=auto?(flickerRef?(rs0.snr>3?1:.6):0):+$('ill').value/100;
 if(auto){r.alp=alp;$('ill').value=Math.round(alp*100);$('illv').textContent=Math.round(alp*100);$('illnote').textContent=alp>.9?'(auto: flicker detected)':'(auto)'}
 const fix=(c,k)=>{if(alp>0&&ring){const q=ring[k],m0=mean(q);if(m0>1e-6)for(let i=0;i<N;i++)c[i]/=Math.pow(Math.max(q[i]/m0,.2),alp)}return c};
 const raw=[r.r,r.g,r.b].map(a=>resamp(r.t,a,t0,fs,N)),rawm=raw.map(mean),ch=raw.map((c,k)=>fix(Float32Array.from(c),k));
 const M={POS:c=>posM(c,mo,fs),CHROM:c=>chromM(c,fs,lo,hi),GREEN:greenM,LGI:lgiM,OMIT:omitM,PBV:pbvM};
 /* adaptive noise cancellation: the background has no pulse, so whatever pulse-band energy it shows is lighting noise; regress it out of the face signal */
 const REF={},REG={};for(const k in M){REF[k]=localRefOK?bpf(M[k](ringR),fs,lo,hi):null;REG[k]=glR?bpf(M[k](glR),fs,lo,hi):null}
 const anc=(sg,k)=>{if(alp<=0)return sg;const rf=[REF[k],REG[k]].filter(Boolean),m=rf.length,o=new Float32Array(N),st=Math.min(1,alp*2);
 const dot=(a,b)=>{let q=0;for(let i=0;i<N;i++)q+=a[i]*b[i];return q},A=rf.map(a=>rf.map(b=>dot(a,b))),c=rf.map(a=>dot(a,sg));
 let be=new Array(m).fill(0);
 if(m===1){be[0]=A[0][0]>1e-12?c[0]/A[0][0]:0}
 else{const rd=1e-3*(A[0][0]+A[1][1])+1e-12,a=A[0][0]+rd,b=A[0][1],d=A[1][1]+rd,det=a*d-b*b;be=det>1e-18?[(d*c[0]-b*c[1])/det,(a*c[1]-b*c[0])/det]:[0,0]}
 be=be.map(x=>Math.max(-3,Math.min(3,x))*st);
 for(let i=0;i<N;i++){let v=sg[i];for(let q=0;q<m;q++)v-=be[q]*rf[q][i];o[i]=v}
 return flk.snr>6?filtfilt(o,notchF(flk.f,fs,10)):o};
 let best=null;
 const C={};for(const k in M){const sg=anc(bpf(M[k](ch),fs,lo,hi),k),e=spectrum(sg,fs,lo,hi,r.bpm);C[k]={k,sg,e}}
 const KC=Object.keys(C);for(const k of KC){C[k].n=KC.filter(j=>j!==k&&Math.abs(C[j].e.f-C[k].e.f)<.05).length;C[k].sc=C[k].e.snr+3*C[k].n}   /* consensus: a method that agrees with several others beats a lone high-SNR peak (flicker fools single methods) */
 best=C[r.meth&&C[r.meth]?r.meth:'POS'];for(const k in C)if(C[k].sc>best.sc+2)best=C[k];r.meth=best.k;r.cons=(C[best.k].n+1)/KC.length;
 let sig=best.sg,E=best.e,used=0;
 const bs=[];
 for(let b=0;b<9;b++){
  const c=[0,1,2].map(k=>fix(resampB(r.t,r.bk,b*3+k,t0,fs,N),k)),
   sg=anc(bpf(M[best.k](c),fs,lo,hi),best.k),sp=dft(sg,fs,lo,hi,.02);
  let pk=0;for(let j=1;j<sp.p.length;j++)if(sp.p[j]>sp.p[pk])pk=j;
  const peakF=sp.fr[pk],targetSnr=snrAt(sp,E.f),
   peakAgreement=Math.max(Math.exp(-.5*((peakF-E.f)/.08)**2),
    Math.exp(-.5*((peakF-2*E.f)/.12)**2),
    Math.exp(-.5*((2*peakF-E.f)/.08)**2)),
   snrWeight=1/(1+10**(-targetSnr/10)),
   q=Math.max(.025,Math.min(1,snrWeight*(.12+.88*peakAgreement)));
  bs.push({sg,q});
 }
 /* Soft spatial weighting: retain every usable region with a bounded contribution.
    Weight combines pulse-band SNR at the consensus frequency and spectral agreement,
    including common half/double-frequency relationships. */
 const comb=new Float32Array(N);r.bq=bs.map(b=>b.q);r.bqm=Math.max(...r.bq);
 for(const b of bs){const w=r.dark?b.q:Math.sqrt(b.q),sd=std(b.sg)||1;for(let i=0;i<N;i++)comb[i]+=w*b.sg[i]/sd;used++}
 const ec=spectrum(comb,fs,lo,hi,r.bpm);if(ec.snr>=E.snr){sig=comb;E=ec}else used=1;
 const bpm=E.f*60,snr=E.snr,rsp=spectrum(REF[best.k],fs,lo,hi,null),rsg=REG[best.k]?spectrum(REG[best.k],fs,lo,hi,null):null,bad=(rsp.snr>5&&Math.abs(E.f-rsp.f)<.1)||(rsg&&rsg.snr>5&&Math.abs(E.f-rsg.f)<.1)||(flk.snr>6&&Math.abs(E.f-flk.f)<.08);
 const same=rois.filter(o=>o!==r&&o.efq&&Math.abs(o.efq-E.f)<.02).length;r.efq=E.f;   /* several different people cannot share one heart rate to within 1 BPM: that is lighting */
 const still=mean(mo)<.5&&!bad&&(same<2&&!(same>=1&&snr<5)),pb=r.bpm;if(!still&&(bad||same>=1)){r.badN=(r.badN||0)+1}else if(still)r.badN=0;
 r.lock=(snr>2&&pb&&Math.abs(pb-bpm)<8)?(r.lock||0)+1:0;
 const pks=peaks(sig,fs);let ibi=[];for(let i=1;i<pks.length;i++)ibi.push((pks[i]-pks[i-1])*1000/fs);
 const med=ibi.slice().sort((a,b)=>a-b)[ibi.length>>1];ibi=ibi.filter(x=>Math.abs(x-med)<.3*med);
 let sdnn=null,rmssd=null,hrP=null;
 if(ibi.length>=6){sdnn=std(ibi);let q=0;for(let i=1;i<ibi.length;i++)q+=(ibi[i]-ibi[i-1])**2;rmssd=Math.sqrt(q/(ibi.length-1));hrP=60000/mean(ibi)}
 let resp=null;if(dur>=15){const g=ch[1],lp=ma(g,Math.round(fs*.5)),tr=ma(g,Math.round(fs*10)),x=new Float32Array(N);for(let i=0;i<N;i++)x[i]=lp[i]-tr[i];
  const rs=dft(x,fs,.1,.5,.005);let q=0;for(let i=1;i<rs.p.length;i++)if(rs.p[i]>rs.p[q])q=i;resp=rs.fr[q]*60}
 const g0=ch[1],gl=ma(g0,Math.round(fs/hi/2)),gt=ma(g0,Math.round(fs/lo)),ac=new Float32Array(N);for(let i=0;i<N;i++)ac[i]=gl[i]-gt[i];
 const pi=std(ac)/mean(g0)*100,ia=ita(rawm[0],rawm[1],rawm[2]);r.dark=ia<10;const fl=std(bpf(ringR[1],fs,lo,hi))/(mean(ringR[1])||1),lq=r.lum||128,light=(bad||(same>=2||(same>=1&&snr<5)))?(same>=1?'same rate as other people (lighting?)':'flicker at pulse rate'):lq<50?'too dark':lq>215?'too bright':(r.satf||0)>.04?'specular / overexposed':(rsp.snr>5||(rsg&&rsg.snr>5)||rs0.snr>4)?'flickering ('+Math.round((rsg&&rsg.snr>rsp.snr?rsg:rs0.snr>rsp.snr?rs0:rsp).f*60)+'/min)':'good';
 r.sig=sig;r.fs=fs;r.spec=E;r.pk=E.pk;
 /* Viterbi tracker: each analysis adds spectral evidence; the heart rate may only drift smoothly (Gaussian random walk, with a capped
   penalty so a sustained change can still win). Harmonic support (2f) is added to the evidence to avoid half/double errors.
   Windows corrupted by motion or flicker add no evidence, so the track simply coasts through them. */
 {const tt=r.t[n-1],hh=r.hist;if(!hh.length||tt>hh[hh.length-1].t+.4){
  const K=E.p.length,key=lo.toFixed(3)+'|'+hi.toFixed(3)+'|'+K,L=new Float32Array(K),prev=hh.length?hh[hh.length-1]:null;
  if(still){const pp=new Float32Array(K);let mx=1e-12;for(let k=0;k<K;k++){const i2=Math.round(lo/.01+2*k);pp[k]=E.p[k]+(i2<K?.5*E.p[i2]:0);mx=Math.max(mx,pp[k])}
   const w=Math.min(1,Math.max(.2,(snr+4)/10))*(.4+.6*(r.cons||1));for(let k=0;k<K;k++)L[k]=w*Math.log(.05+pp[k]/mx)}
  const dl=new Float32Array(K),bp=new Uint16Array(K);
  if(prev&&prev.g===key&&prev.dl){const pd=prev.dl;let bst=-1e9,bi=0;for(let k=0;k<K;k++)if(pd[k]>bst){bst=pd[k];bi=k}
   for(let k=0;k<K;k++){let m=bst-8,arg=bi;for(let j=Math.max(0,k-15);j<=Math.min(K-1,k+15);j++){const c=pd[j]-((j-k)*(j-k))/32;if(c>m){m=c;arg=j}}dl[k]=L[k]+m;bp[k]=arg}}
  else for(let k=0;k<K;k++)dl[k]=L[k];
  let mx2=-1e9,ks=0;for(let k=0;k<K;k++)if(dl[k]>mx2){mx2=dl[k];ks=k}for(let k=0;k<K;k++)dl[k]-=mx2;
  if(prev)prev.dl=null;
  hh.push({t:tt,raw:bpm,snr,still,g:key,dl,bp});
  let k=ks;for(let i=hh.length-1;i>=0&&hh[i].g===key;i--){hh[i].vb=(E.fr[0]+.01*k)*60;if(i===0||hh[i-1].g!==key||!hh[i].bp)break;k=hh[i].bp[k]}
  r.bpm=(r.badN>=3)?null:hh[hh.length-1].vb;if(hh.length>1500)hh.shift()}}
 r.info={snr,sdnn,rmssd,hrP,resp,pi,beats:ibi.length+1,dur,mot:(()=>{const q=mean(mo);return q<.08?'low':q<.3?'moderate':'high'})(),skin:Math.round(r.skin||0),rgb:rawm.map(Math.round),tone:tone(ia),ita:Math.round(ia),meth:best.k,nb:used,light,lum:Math.round(r.lum||0),flickerReference:flickerSource,settling:r.hist.length<8};CHD=true}
let RR=0;const LASTH={};
function setHTML(id,h){if(LASTH[id]!==h){LASTH[id]=h;$(id).innerHTML=h}}
setInterval(()=>{if(rois.length)analyze(rois[RR++%rois.length])},150);
setInterval(()=>{renderInfo();adaptRate();setHTML('qual',qualityNotes().join('<br>'));syncRefUI()},800);

function renderInfo(){
 setHTML('info',rois.map((r,i)=>{const c=COL[i%8],f=r.info;
  if(!f)return`<div class="card" style="border-color:${c}"><b style="color:${c}">Person ${i+1}</b><br><span>Collecting data… (needs at least 6 s)</span></div>`;
  const q=f.snr>3?'good':f.snr>0?'fair':'poor',qc=f.snr>3?'#4f4':f.snr>0?'#fd4':'#f55',st=stats(r),sq=sqi(r),bk=r.bq?r.bq.indexOf(Math.max(...r.bq)):-1;
  const fm=(x,d=0)=>x==null?'—':x.toFixed(d);
  return`<div class="card" style="border-color:${c}"><b style="color:${c}">Person ${i+1}</b> <span>Window SNR: <b style="color:${qc}">●</b> ${q} (${fm(f.snr,1)} dB)</span><br>
  <b class="big" style="color:${c}">${fm(r.bpm)}</b>${f.settling?' <span>settling…</span>':''} <span>BPM</span><br>${st?`<span>Whole video:</span> <b>${st.med.toFixed(0)}</b> ± ${st.sd.toFixed(1)} (${st.min.toFixed(0)}–${st.max.toFixed(0)}) · reliability ${st.rel} · ${Math.round(st.agree*100)}% consistent<br>`:''}
  <span>HR from peaks:</span> ${hrvOK(r)?fm(f.hrP):'—'} &nbsp; <span>Beats:</span> ${f.beats}<br>
  <span>HRV SDNN:</span> ${hrvOK(r)?fm(f.sdnn)+' ms':'n/a (peaks unreliable)'}<br>
  <span>RMSSD:</span> ${hrvOK(r)?fm(f.rmssd)+' ms':'n/a'}<br>
  <span>Respiration (approx.):</span> ${f.resp==null?'needs 15 s':fm(f.resp)+' /min'}<br>
  <span>Skin perfusion index:</span> ${fm(f.pi,2)}%<br>
  <span>Tracking:</span> ${r.lost?'no skin in box':'locked'} &nbsp; <span>Motion:</span> ${f.mot} &nbsp; <span>Skin pixels:</span> ${f.skin}%<br>
  ${sq?`<span>Quality index:</span> <b style="color:${sq.c}">${sq.v}</b>/100`:''}${bk>=0?` &nbsp; <span>Best region:</span> ${REG9[bk]}`:''}<br>
  <span>Lighting:</span> ${f.light} (${f.lum}/255) · flicker ref: ${f.flickerReference}<br><span>Skin tone (est.):</span> ${f.tone} (ITA ${f.ita}°)<br><span>Method:</span> ${f.meth} · ${f.nb} blocks<br>
  <span>Mean color RGB:</span> ${f.rgb.join(', ')}</div>`}).join(''))}

/* ---------- Stats, BPM history chart, report, playback UI ---------- */
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const REG9=['Forehead L','Forehead','Forehead R','Cheek L','Nose','Cheek R','Jaw L','Mouth/chin','Jaw R'];
function hrvOK(r){const f=r.info;return !!(f&&f.hrP!=null&&r.bpm&&Math.abs(f.hrP-r.bpm)<.12*r.bpm&&f.beats>=8)}   /* HRV is only shown when peak counting agrees with the tracked rate */
function sqi(r){const f=r.info;if(!f)return null;const st=stats(r),cl=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
 const sn=cl(f.snr,-4,10),ag=st?st.agree:.3,li=f.light==='good'?1:f.light.startsWith('flicker')?.5:.6,sk=cl(r.skin||0,10,40),sz=cl(r.w,25,70),mo=f.mot==='low'?1:f.mot==='moderate'?.6:.2;
 const v=Math.min(Math.round(100*(.35*sn+.25*ag+.15*li+.1*sk+.1*sz+.05*mo)),(r.w<40||(st&&st.rel==='Low'))?44:100);return{v,c:v>=70?'#4f4':v>=45?'#fd4':'#f55'}}
/* Coverage monitor: frames we processed / frames the player decoded (only informative during live playback). */
function baseReset(){const q=v.getVideoPlaybackQuality?v.getVideoPlaybackQuality():null;AB={p:PROC,t:q?q.totalVideoFrames:0}}
function adaptRate(){if(v.paused||ACC||!v.getVideoPlaybackQuality)return;const q=v.getVideoPlaybackQuality(),df=q.totalVideoFrames-AB.t;if(df<36)return;COV=(PROC-AB.p)/df;baseReset()}
function qualityNotes(plain){const L=[],ok=plain?'OK: ':'✔ ',wn=plain?'Warning: ':'⚠ ';
 if(DT.length>20){const m=DT.slice().sort((a,b)=>a-b)[DT.length>>1],fps=1/m;L.push((fps<24?wn:ok)+'Frame rate ~ '+fps.toFixed(1)+' fps'+(fps<24?' (low: HRV and respiration are unreliable)':''))}
 if(!plain&&COV!=null&&COV<.85)L.push(wn+'Only '+Math.round(COV*100)+'% of frames are processed during live playback. Use "Analyze full video" for reliable results.');
 if(fsize&&v.duration&&v.videoWidth){const bpp=fsize*8/(v.duration*v.videoWidth*v.videoHeight*30);if(bpp<.015)L.push(wn+'Low bit-rate video ('+(fsize*8/v.duration/1e6).toFixed(1)+' Mbit/s): heavy compression can erase the pulse')}
 if(W)L.push((W<400?wn:ok)+'Analysed resolution '+W+'x'+H);
 rois.forEach((r,i)=>{if(r.w<60)L.push(wn+'Person '+(i+1)+': face only '+r.w+' px wide ('+(plain?'60+':'≥60')+' px recommended)');if(r.info&&r.info.light!=='good')L.push(wn+'Person '+(i+1)+' lighting: '+r.info.light)});return L}
function stats(r){const h=r.hist.filter(x=>x.snr>-6&&x.still);if(h.length<3)return null;
 const b=h.map(x=>x.vb!=null?x.vb:x.raw).sort((a,c)=>a-c),med=b[b.length>>1],core=b.filter(x=>Math.abs(x-med)<15),snr=mean(h.map(x=>x.snr)),frac=h.length/r.hist.length,agree=h.filter(x=>x.vb!=null&&Math.abs(x.raw-x.vb)<4).length/h.length;
 return{n:h.length,tot:r.hist.length,med,m:mean(core),sd:std(core),min:core[0],max:core[core.length-1],snr,frac,agree,rel:r.w<40?'Low':(frac>.8&&snr>2&&agree>.75)?'High':(frac>.5&&snr>-6&&agree>.45)?'Moderate':'Low'}}
const UI={};function setS(id,k,val){if(UI[id+k]!==val){UI[id+k]=val;$(id).style[k]=val}}
function drawUI(){const d=v.duration;if(!d)return;const f=scrub?scrubF:v.currentTime/d;setS('ytplay','width',(f*100).toFixed(2)+'%');setS('ytdot','left',(f*100).toFixed(2)+'%');
 let b=0;try{if(v.buffered.length)b=v.buffered.end(v.buffered.length-1)/d}catch(e){}setS('ytbuf','width',(b*100).toFixed(1)+'%');
 const tx=fmt(scrub?scrubF*d:v.currentTime)+' / '+fmt(d);if(UI.tm!==tx){UI.tm=tx;$('tm').textContent=tx}}
function drawH(){const w=hc.width,h=hc.height,pl=44,pr=10,pt=18,pb=18;hx.fillStyle='#000';hx.fillRect(0,0,w,h);
 let lo=1e9,hi=-1e9;rois.forEach(r=>r.hist.forEach(p=>{lo=Math.min(lo,p.vb);hi=Math.max(hi,p.vb)}));if(REFHR)REFHR.forEach(q=>{if(q[1]>30&&q[1]<220){lo=Math.min(lo,q[1]);hi=Math.max(hi,q[1])}});if(lo>hi){lo=50;hi=110}
 lo=Math.max(30,Math.floor((lo-8)/10)*10);hi=Math.min(220,Math.max(Math.ceil((hi+8)/10)*10,lo+30));
 const dur=v.duration||60,X=t=>pl+t/dur*(w-pl-pr),Y=b=>h-pb-(b-lo)/(hi-lo)*(h-pt-pb);
 hx.font='11px Arial';hx.fillStyle='#ffd040';hx.textAlign='left';hx.fillText('Heart rate over time (BPM)',pl,12);
 const step=(hi-lo)>80?20:10;hx.textAlign='right';
 for(let b=Math.ceil(lo/step)*step;b<=hi;b+=step){hx.strokeStyle='#222';hx.beginPath();hx.moveTo(pl,Y(b));hx.lineTo(w-pr,Y(b));hx.stroke();hx.fillStyle='#888';hx.fillText(b,pl-4,Y(b)+4)}
 hx.textAlign='center';hx.fillStyle='#888';hx.fillText('0:00',pl,h-4);hx.fillText(fmt(dur),w-pr-8,h-4);
 hx.strokeStyle='#555';hx.beginPath();hx.moveTo(X(v.currentTime||0),pt);hx.lineTo(X(v.currentTime||0),h-pb);hx.stroke();
 rois.forEach((r,i)=>{hx.strokeStyle=COL[i%8];hx.lineWidth=1.8;hx.beginPath();r.hist.forEach((p,k)=>k?hx.lineTo(X(p.t),Y(p.vb)):hx.moveTo(X(p.t),Y(p.vb)));hx.stroke();hx.fillStyle=COL[i%8]+'77';r.hist.forEach(p=>{if(p.raw>=lo&&p.raw<=hi)hx.fillRect(X(p.t)-1,Y(p.raw)-1,2,2)})});
 if(REFHR){hx.strokeStyle='#fff';hx.setLineDash([4,3]);hx.beginPath();let on=false;REFHR.forEach(([t,b])=>{if(b<lo||b>hi){on=false;return}on?hx.lineTo(X(t),Y(b)):hx.moveTo(X(t),Y(b));on=true});hx.stroke();hx.setLineDash([])}hx.lineWidth=1}
let REFHR=null;
function parseRef(txt){const lines=txt.trim().split(/\r?\n/).map(l=>l.trim()).filter(Boolean),nums=l=>l.split(/[\s,;]+/).map(Number).filter(x=>!isNaN(x));
 if(lines.length===3){const b=nums(lines[1]),c=nums(lines[2]);if(b.length>5&&b.length===c.length)return b.map((v,i)=>[c[i],v])}
 const rows=lines.map(nums).filter(a=>a.length);if(!rows.length)return null;
 return rows.every(a=>a.length>=2)?rows.map(a=>[a[0],a[1]]):rows.map((a,i)=>[i,a[0]])}
function refAt(t){const R=REFHR;if(!R||t<R[0][0]||t>R[R.length-1][0])return null;let lo=0,hi=R.length-1;while(hi-lo>1){const m=(lo+hi)>>1;R[m][0]<=t?lo=m:hi=m}const a=R[lo],b=R[hi];return b[0]>a[0]?a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]):a[1]}
function validate(idx){if(!REFHR)return null;const r=rois[idx!=null?idx:(+$('refp').value||0)];if(!r)return null;
 const pts=[];for(const h of r.hist.slice(6)){const x=refAt(h.t);if(x!=null&&h.vb!=null&&x>30&&x<220)pts.push([h.vb,x,h.raw])}
 if(pts.length<5)return{n:pts.length};const e=pts.map(q=>q[0]-q[1]),n=pts.length,bias=mean(e),sd=std(e),mae=mean(e.map(Math.abs)),rmse=Math.sqrt(mean(e.map(v=>v*v)));
 const mx=mean(pts.map(q=>q[0])),my=mean(pts.map(q=>q[1]));let sxy=0,sxx=0,syy=0;for(const q of pts){sxy+=(q[0]-mx)*(q[1]-my);sxx+=(q[0]-mx)**2;syy+=(q[1]-my)**2}
 return{n,mae,rmse,bias,lo:bias-1.96*sd,hi:bias+1.96*sd,r:sxx>1e-9&&syy>1e-9?sxy/Math.sqrt(sxx*syy):null,maeRaw:mean(pts.map(q=>Math.abs(q[2]-q[1])))}}
function valText(v){return !v?'No reference loaded.':v.n<5?'Not enough overlapping data yet (play the video).':'MAE '+v.mae.toFixed(2)+' BPM, RMSE '+v.rmse.toFixed(2)+', r = '+(v.r==null?'n/a':v.r.toFixed(2))+', bias '+v.bias.toFixed(2)+' (95% limits '+v.lo.toFixed(1)+' to '+v.hi.toFixed(1)+'), n = '+v.n+'. Per-window raw MAE '+v.maeRaw.toFixed(2)+'.'}
function syncRefUI(){const sel=$('refp');if(sel.options&&sel.options.length!==Math.max(1,rois.length)){sel.innerHTML=(rois.length?rois:[0]).map((_,i)=>'<option value="'+i+'">Person '+(i+1)+'</option>').join('')}
 if(REFHR)$('refout').textContent=valText(validate())}
$('reff').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const a=parseRef(await f.text());if(!a||a.length<3){$('refout').textContent='Could not read that file.';REFHR=null;return}REFHR=a.sort((x,y)=>x[0]-y[0]);syncRefUI();msg('Reference loaded: '+a.length+' points.')}catch(err){$('refout').textContent='Could not read that file.'}};
async function saveFile(name,mime,data){if(!DL&&window.claude&&window.claude.use){try{DL=await window.claude.use('downloads')}catch(e){}}
 if(DL){try{await DL.save({filename:name,data});return 'saved'}catch(e){return e&&e.code==='declined'?'cancelled':'error'}}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return 'saved'}catch(e){return 'error'}}
$('csv').onclick=async()=>{if(!rois.some(r=>r.hist.length)){msg('No results yet. Play the video first.');return}
 const rows=['person,time_s,bpm_tracked,bpm_window,snr_db,valid'+(REFHR?',bpm_reference':'')];
 rois.forEach((r,i)=>r.hist.forEach(h=>{const x=REFHR?refAt(h.t):null;rows.push([i+1,h.t.toFixed(2),(h.vb!=null?h.vb:h.raw).toFixed(2),h.raw.toFixed(2),h.snr.toFixed(2),h.still?1:0].join(',')+(REFHR?','+(x==null?'':x.toFixed(2)):''))}));
 const res=await saveFile('heart-rate-timeline.csv','text/csv',rows.join('\n')+'\n');msg(res==='saved'?'CSV saved.':res==='cancelled'?'Download cancelled.':'Could not save the CSV.')};
function seekTo(t){const target=Math.min(Math.max(0,t),Math.max(0,v.duration-.001));if(Math.abs(v.currentTime-target)<1e-4)return Promise.resolve(v.currentTime);return new Promise((resolve,reject)=>{let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);v.removeEventListener('seeked',h);v.removeEventListener('error',err);resolve(v.currentTime)},h=()=>finish(),err=()=>{if(done)return;done=true;clearTimeout(timer);v.removeEventListener('seeked',h);v.removeEventListener('error',err);reject(new Error('Video seek failed'))};const timer=setTimeout(()=>err(new Error('Video seek timed out')),5000);v.addEventListener('seeked',h,{once:true});v.addEventListener('error',err,{once:true});try{v.currentTime=target}catch(e){err()}})}
/* Full-video mode requests samples at up to 30 Hz. Each sample uses the decoded video's actual currentTime; this does not claim every source frame is decoded. */
async function analyzeAll(){
 if(ACC){ACCSTOP=true;return}
 if(!v.videoWidth){msg('Load a video first.');return}
 if(!rois.length&&!autoOn){msg('Mark the faces first (Auto-detect faces or draw boxes), then analyze.');return}
 ACC=true;ACCSTOP=false;v.pause();$('acc').textContent='Stop analysis';
 try{
  const st=1/30,t0=0,n=Math.floor(v.duration/st),w0=performance.now();
  resetData(true);lastT=-1;rois.forEach(r=>{r.lost=false;r.lowSince=null});
  await seekTo(0);
  if(autoOn&&!rois.length)await $('auto').onclick();
  if(!rois.length)throw new Error('No face region is available for analysis. Detect a face or draw a region first.');
  for(let k=0;k<n&&!ACCSTOP;k++){await seekTo(t0+k*st);grab(v.currentTime);
   if(k%24===23){rois.forEach(analyze);renderInfo();$('qual').innerHTML=qualityNotes().join('<br>');syncRefUI()}
   if(k%21===20&&autoOn&&$('live').checked)await liveStep(true);
   if(k%15===0)msg('Sampling video\u2026 '+Math.round(100*k/n)+'%')}
  rois.forEach(analyze);renderInfo();syncRefUI();
  msg(ACCSTOP?'Analysis stopped.':'Analysis complete in '+((performance.now()-w0)/1000).toFixed(0)+' s. You can download the PDF / CSV report now.')}
 catch(error){msg('Analysis could not complete: '+(error&&error.message?error.message:'unexpected error'))}
 finally{ACC=false;baseReset();$('acc').textContent='Analyze Full Video'}}
$('acc').onclick=analyzeAll;
function label(r,i){const c=r.lost?'#888':COL[i%8],txt=r.lost?(i+1)+'  no skin':(i+1)+(r.bpm?'  '+Math.round(r.bpm)+' \u2665':'');
 vx.font='bold 13px Arial';const tw=vx.measureText(txt).width+12,bh=19;
 let bx=Math.min(Math.max(r.x,0),W-tw),by=r.y-bh-3;if(by<0){by=r.y+r.h+3;if(by+bh>H)by=r.y+3}
 vx.fillStyle='rgba(0,0,0,.78)';vx.fillRect(bx,by,tw,bh);vx.strokeStyle=c;vx.lineWidth=1;vx.strokeRect(bx,by,tw,bh);
 vx.fillStyle=c;vx.textBaseline='middle';vx.textAlign='left';vx.fillText(txt,bx+6,by+bh/2+1);vx.textBaseline='alphabetic'}
let DL=null;try{window.claude&&window.claude.use('downloads').then(x=>{DL=x}).catch(()=>{})}catch(e){}
function ensurePDF(){if(window.jspdf)return;try{const sc=document.createElement('script');sc.textContent=document.getElementById('jspdf-src').textContent;document.head.appendChild(sc)}catch(e){}}
async function downloadReport(){
 ensurePDF();const J=window.jspdf&&window.jspdf.jsPDF;
 if(!J){msg('The PDF library did not load. Check your connection and reload the page.');return}
 if(!rois.some(r=>r.hist.length)){msg('No results yet. Load a video, mark the faces and play at least 15 seconds first.');return}
 if(!DL&&window.claude&&window.claude.use){try{DL=await window.claude.use('downloads')}catch(e){}}
 const d=new J({unit:'mm',format:'a4'}),L=14,Wd=182,f1=(x,k=0)=>x==null||isNaN(x)?'-':x.toFixed(k);let y=18;
 const need=h=>{if(y+h>284){d.addPage();y=16}},rgb=h=>[1,3,5].map(k=>parseInt(h.substr(k,2),16));
 const head=t=>{need(12);d.setFont('helvetica','bold');d.setFontSize(11);d.setTextColor(20);d.text(t,L,y);y+=6};
 const para=(t,sz=9,c=60)=>{d.setFont('helvetica','normal');d.setFontSize(sz);d.setTextColor(c);for(const ln of d.splitTextToSize(t,Wd)){need(5);d.text(ln,L,y);y+=4.4}};
 const img=(u,type,w,h)=>{need(h+3);d.addImage(u,type,L,y,w,h);y+=h+4};
 d.setFont('helvetica','bold');d.setFontSize(20);d.setTextColor(20);d.text('Heart Rate Analysis Report',L,y);y+=7;
 
 const all=rois.flatMap(r=>r.hist.map(p=>p.t)),span=Math.max(...all)-Math.min(...all);
 para(new Date().toLocaleString()+'  |  Video: '+(fname||'unnamed')+'  |  Analyzed span: '+fmt(span)+'  |  Window '+$('win').value+' s  |  '+($('bpmAuto').checked?'Auto band ':'Manual band ')+$('lo').value+'-'+$('hi').value+' BPM  |  Lighting correction '+($('illauto').checked?'auto ':'')+$('ill').value+'%  |  Tracking '+($('trk').checked?'on':'off'),8.5,90);y+=3;
 head('Summary');
 const cw=[22,16,24,20,22,16,26,14,22],hd=['Person','HR (BPM)','Mean +/- SD','Range','Reliability','Avg SNR','SDNN/RMSSD','Resp/min','Skin tone'];
 let x=L;d.setFillColor(232,232,232);d.rect(L,y-4,Wd,6.5,'F');d.setFont('helvetica','bold');d.setFontSize(7.5);d.setTextColor(20);
 hd.forEach((t,k)=>{d.text(t,x+1,y);x+=cw[k]});y+=5;
 rois.forEach((r,i)=>{need(9);const s2=stats(r),f=r.info;x=L;
  const cells=['Person '+(i+1),s2?f1(s2.med):'-',s2?f1(s2.m,1)+' +/- '+f1(s2.sd,1):'-',s2?f1(s2.min)+'-'+f1(s2.max):'-',s2?s2.rel:'Insufficient',s2?f1(s2.snr,1)+' dB':'-',f&&hrvOK(r)?f1(f.sdnn)+' / '+f1(f.rmssd):'n/a',f&&f.resp!=null?f1(f.resp):'-',f?f.tone+' ('+f.ita+'\u00b0)':'-'];
  const c=rgb(COL[i%8]);d.setFillColor(c[0],c[1],c[2]);d.rect(L+1,y-2.6,2.4,2.4,'F');
  d.setFont('helvetica',i>=0?'normal':'bold');d.setFontSize(8);d.setTextColor(20);
  cells.forEach((t,k)=>{d.text(String(t),x+(k?1:5),y);if(k===1){d.setFont('helvetica','bold');d.text(String(t),x+1,y);d.setFont('helvetica','normal')}x+=cw[k]});
  d.setDrawColor(210);d.line(L,y+2.5,L+Wd,y+2.5);y+=7});
 y+=2;head('Notes');
 rois.forEach((r,i)=>{const s2=stats(r);para('Person '+(i+1)+': '+(!s2?'not enough reliable data; use a longer clip with steadier light.':(s2.rel==='High'?'reliable reading.':s2.rel==='Moderate'?'usable, but treat the value as approximate.':'low reliability; improve lighting, reduce head motion, or use a longer clip.')+' '+Math.round(100*s2.frac)+'% of analysis windows were valid.'+(r.dark?' Darker skin tones give weaker signals, so longer clips help.':''))+(r.info?' Method: '+r.info.meth+', '+r.info.nb+' of 9 regions used. Lighting: '+r.info.light+'.':'')+(sqi(r)?' Quality index '+sqi(r).v+'/100.':'')+(r.bq?' Best region: '+REG9[r.bq.indexOf(Math.max(...r.bq))]+'.':''))});
 {const qn=qualityNotes(true);if(qn.length){head('Input checks');qn.forEach(t=>para(t))}}
 if(REFHR){const vv=rois.map((_,i)=>validate(i));head('Validation against reference');vv.forEach((v,i)=>para('Person '+(i+1)+': '+valText(v)))}
 y+=2;need(Wd*hc.height/hc.width+14);head('Heart rate over time');img(hc.toDataURL('image/jpeg',.92),'JPEG',Wd,Wd*hc.height/hc.width);
 {let w=Wd,h=Wd*tc.height/tc.width;if(h>120){h=120;w=h*tc.width/tc.height}need(h+14);head('Pulse signal and spectrum (latest window)');img(tc.toDataURL('image/jpeg',.92),'JPEG',w,h)}
 {const w=Math.min(Wd,120),h=w*vc.height/vc.width;need(h+14);head('Tracked regions (current frame)');img(vc.toDataURL('image/jpeg',.88),'JPEG',w,h)}
 y+=2;para('Estimates come from remote photoplethysmography (subtle skin-colour changes in video). They are approximate, depend on lighting, motion and video compression, and are not a medical measurement or diagnosis. HRV and respiration values are rough at about 30 frames per second.',8,110);
 para('Video Pulse Lab - Made by Yamen Kareem Arda',8,110);
 const pdf=d.output('arraybuffer');
 if(DL){try{await DL.save({filename:'heart-rate-report.pdf',data:pdf});msg('Report saved.')}
  catch(e){msg(e&&e.code==='declined'?'Download cancelled.':'Could not save the report ('+((e&&(e.code||e.message))||'error')+').')}return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));a.download='heart-rate-report.pdf';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);msg('Report downloaded.')}catch(e){msg('Could not create the download.')}}
$('rep').onclick=downloadReport;
$('bpmAuto').onchange=e=>{
 const automatic=e.target.checked;
 $('lo').disabled=automatic;$('hi').disabled=automatic;
 $('bpmNote').textContent=automatic?'Auto uses a broad 40–200 BPM search range. Turn off to set custom limits.':'Manual range enabled. Set Min BPM and Max BPM for your video.';
 CHD=true;
};
$('illauto').onchange=e=>{$('ill').disabled=e.target.checked;if(!e.target.checked)$('illnote').textContent=''};
v.onseeked=()=>{if(!ACC)refreshVideoFrame();CHD=true};
v.onseeking=()=>{if(ACC)return;resetData(true);lastT=-1;baseReset();COV=null;renderInfo();syncRefUI();$('qual').innerHTML=qualityNotes().join('<br>');msg('Position changed. Previous analysis results were cleared; play or analyze again from this point.')};v.onplaying=baseReset;
v.onended=()=>msg('Video finished. You can download the PDF report now.');
/* ---------- YouTube-style player: controls appear on hover, auto-hide while playing, same shortcuts ---------- */
const IC={play:'M8 5v14l11-7z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',replay:'M12 5V1L7 6l5 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z',
 vh:'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 7.97v8.05c1.5-.7 2.5-2.2 2.5-4.02zM14 3.23v2.06c2.9.86 5 3.54 5 6.71s-2.1 5.85-5 6.71v2.06c4-.91 7-4.49 7-8.77s-3-7.86-7-8.77z',
 vl:'M18.5 12A4.5 4.5 0 0016 7.97v8.05c1.5-.7 2.5-2.2 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z',
 vm:'M16.5 12A4.5 4.5 0 0014 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0021 12c0-4.28-3-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
 gear:'M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46a.5.5 0 00-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65A.488.488 0 0014 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1a.566.566 0 00-.18-.03c-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.09.16.26.25.43.25.06 0 .12-.01.18-.03l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z',
 fs:'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',fx:'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z'};
const ico=(d,z)=>'<svg viewBox="0 0 24 24" width="'+(z||24)+'" height="'+(z||24)+'" fill="#fff"><path d="'+d+'"/></svg>';
const vw=$('vwrap'),ytp=$('ytp'),SPEEDS=[.25,.5,.75,1,1.25,1.5,1.75,2];let hideT=null,scrub=false,scrubF=0,toastT=null;
function toast(t){const e=$('ytoast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),900)}
function flash(k){const b=$('bigicon');b.innerHTML=ico(IC[k],36);b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function syncUI(){const ended=v.ended&&v.duration,k=ended?'replay':v.paused?'play':'pause';$('ytpp').innerHTML=ico(IC[k],28);$('ytpp').title=(k==='pause'?'Pause (k)':k==='replay'?'Replay':'Play (k)');
 const m=v.muted||v.volume===0;$('ytmute').innerHTML=ico(m?IC.vm:v.volume<.5?IC.vl:IC.vh);$('ytmute').title=m?'Unmute (m)':'Mute (m)';$('ytvs').value=m?0:Math.round(v.volume*100);
 $('ytgear').innerHTML=ico(IC.gear);$('ytfs').innerHTML=ico(document.fullscreenElement===vw?IC.fx:IC.fs);if(v.paused||ended)showCtl()}
function showCtl(){vw.classList.add('show');vw.classList.remove('hide');clearTimeout(hideT);
 if(!v.paused)hideT=setTimeout(()=>{if(!v.paused&&!scrub&&!$('ytc').matches(':hover')&&$('ytmenu').hidden){vw.classList.remove('show');vw.classList.add('hide')}else showCtl()},2600)}
function togglePlay(){if(ACC||!v.videoWidth)return;if(v.ended||v.currentTime>=v.duration-.05)v.currentTime=0;
 if(v.paused){const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;syncUI();v.play().catch(()=>{})})}else v.pause();flash(v.paused?'pause':'play');syncUI()}
function seekBy(d){if(!v.duration||ACC)return;v.currentTime=Math.min(Math.max(0,v.currentTime+d),v.duration);toast((d>0?'+':'')+d+' s')}
function setVol(x){x=Math.min(1,Math.max(0,x));v.volume=x;v.muted=x===0;toast(x===0?'Muted':'Volume '+Math.round(x*100)+'%');syncUI()}
function toggleMute(){v.muted=!v.muted;if(!v.muted&&v.volume===0)v.volume=.5;toast(v.muted?'Muted':'Volume '+Math.round(v.volume*100)+'%');syncUI()}
function fitFS(){if(document.fullscreenElement===vw){const k=Math.min(innerWidth/W,innerHeight/H);vc.style.width=(W*k)+'px';vc.style.height=(H*k)+'px'}else{vc.style.width='';vc.style.height=''}}
function toggleFS(){if(document.fullscreenElement){document.exitFullscreen()}else if(vw.requestFullscreen){vw.requestFullscreen().catch(()=>toast('Full screen is not available here'))}else toast('Full screen is not available here')}
function buildMenu(){const m=$('ytmenu');m.innerHTML='<div class="hd">Playback speed</div>'+SPEEDS.map(x=>'<div data-s="'+x+'" class="'+(Math.abs(v.playbackRate-x)<.001?'on':'')+'">'+(x===1?'Normal':x)+'</div>').join('')}
$('ytgear').onclick=e=>{e.stopPropagation();const m=$('ytmenu');m.hidden=!m.hidden;if(!m.hidden)buildMenu();showCtl()};
$('ytmenu').onclick=e=>{const t=e.target.closest('[data-s]');if(!t)return;v.playbackRate=+t.dataset.s;toast('Speed '+(+t.dataset.s===1?'Normal':t.dataset.s+'x'));$('ytmenu').hidden=true};
document.addEventListener('click',e=>{if(!e.target.closest('#ytset'))$('ytmenu').hidden=true});
$('ytpp').onclick=togglePlay;$('ytmute').onclick=toggleMute;$('ytfs').onclick=toggleFS;
$('ytvs').oninput=e=>setVol(+e.target.value/100);
vw.addEventListener('mousemove',showCtl);vw.addEventListener('touchstart',showCtl,{passive:true});
vw.addEventListener('mouseleave',()=>{if(!v.paused)hideT=setTimeout(()=>{if(!scrub&&$('ytmenu').hidden){vw.classList.remove('show');vw.classList.add('hide')}},400)});
['play','pause','ended','volumechange','ratechange','loadedmetadata'].forEach(ev=>v.addEventListener(ev,syncUI));
document.addEventListener('fullscreenchange',()=>{fitFS();syncUI()});addEventListener('resize',fitFS);
const pf=e=>{const r=ytp.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))};
ytp.addEventListener('pointermove',e=>{const f=pf(e),d=v.duration||0;$('ytip').textContent=fmt(f*d);$('ytip').style.left=(f*100)+'%';if(scrub)scrubF=f});
ytp.addEventListener('pointerdown',e=>{if(ACC||!v.duration)return;scrub=true;scrubF=pf(e);ytp.classList.add('drag');ytp.setPointerCapture(e.pointerId)});
ytp.addEventListener('pointerup',e=>{if(!scrub)return;scrub=false;ytp.classList.remove('drag');v.currentTime=pf(e)*v.duration;showCtl()});
vc.addEventListener('dblclick',toggleFS);
const _up=vc.onpointerup;vc.onpointerup=e=>{const had=drag;_up(e);if(had&&Math.abs(had.x2-had.x)<=12&&Math.abs(had.y2-had.y)<=12&&sel<0)togglePlay()};
addEventListener('keydown',e=>{const t=document.activeElement&&document.activeElement.tagName;if(/INPUT|SELECT|TEXTAREA/.test(t)||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;let h=true;
 if(k===' '||k==='k'||k==='K'){if(t==='BUTTON'&&k===' ')return;togglePlay()}
 else if(k==='m'||k==='M')toggleMute();else if(k==='f'||k==='F')toggleFS();
 else if(k==='ArrowLeft')seekBy(-5);else if(k==='ArrowRight')seekBy(5);else if(k==='j'||k==='J')seekBy(-10);else if(k==='l'||k==='L')seekBy(10);
 else if(k==='ArrowUp')setVol(v.volume+.05);else if(k==='ArrowDown')setVol(v.volume-.05);
 else if(k==='Home'&&v.duration)v.currentTime=0;else if(k==='End'&&v.duration)v.currentTime=Math.max(0,v.duration-.05);
 else if(/^[0-9]$/.test(k)&&v.duration)v.currentTime=v.duration*(+k)/10;
 else if((k===','||k==='.')&&v.paused&&v.duration)v.currentTime=Math.min(v.duration,Math.max(0,v.currentTime+(k==='.'?1:-1)/30));
 else if(k==='<'||k==='>'){const i=Math.max(0,Math.min(SPEEDS.length-1,SPEEDS.indexOf(v.playbackRate)+(k==='>'?1:-1)));v.playbackRate=SPEEDS[i];toast('Speed '+(SPEEDS[i]===1?'Normal':SPEEDS[i]+'x'))}
 else h=false;if(h)e.preventDefault()});
syncUI();

/* ---------- الرسم ---------- */
function resizeT(){tc.height=Math.max(1,rois.length)*140;CHD=true}
let CHD=true;
function drawVideoLayer(){
 if(v.videoWidth){refreshVideoFrame();vx.drawImage(off,0,0)}else{vx.fillStyle='#000';vx.fillRect(0,0,W,H);vx.fillStyle='#666';vx.font='16px Arial';vx.textAlign='center';vx.fillText('Load a video from the control panel',W/2,H/2)}
 if($('mask').checked)rois.forEach(r=>{if(r.mc)vx.drawImage(r.mc,r.x|0,r.y|0)});
 if($('rq').checked)rois.forEach(r=>{if(!r.bq||r.lost)return;const mx=r.bqm||1;r.bq.forEach((q,k)=>{const u=q/mx;vx.fillStyle='rgba('+Math.round(255*(1-u))+','+Math.round(220*u)+',60,.38)';vx.fillRect(r.x+(k%3)*r.w/3,r.y+((k/3)|0)*r.h/3,r.w/3,r.h/3)})});
 vx.lineWidth=2;vx.font='bold 14px Arial';vx.textAlign='left';
 rois.forEach((r,i)=>{vx.strokeStyle=r.lost?'#666':COL[i%8];vx.lineWidth=i===sel?3:1.5;vx.strokeRect(r.x,r.y,r.w,r.h);label(r,i)});
 if(drag){vx.strokeStyle='#fff';vx.setLineDash([4,3]);vx.lineWidth=1;vx.strokeRect(drag.x,drag.y,drag.x2-drag.x,drag.y2-drag.y);vx.setLineDash([])}
}
function drawCharts(){drawH();
 tx.fillStyle='#000';tx.fillRect(0,0,tc.width,tc.height);
 const showS=$('spec').checked,TW=tc.width,wf=showS?TW*.64:TW-10;
 rois.forEach((r,i)=>{const y0=i*140,c=COL[i%8];
  tx.strokeStyle='#222';tx.lineWidth=1;tx.beginPath();tx.moveTo(0,y0+70);tx.lineTo(wf,y0+70);tx.stroke();
  tx.strokeStyle='#333';tx.strokeRect(.5,y0+.5,TW-1,139);
  tx.fillStyle=c;tx.font='12px Arial';tx.textAlign='left';tx.fillText('Person '+(i+1)+' — pulse signal',6,y0+14);
  if(r.sig){const n=Math.min(r.sig.length,r.fs*10),s=r.sig.subarray(r.sig.length-n);let m=0;for(const x of s)m=Math.max(m,Math.abs(x));m=m||1;
   tx.strokeStyle=c;tx.lineWidth=1.8;tx.beginPath();for(let k=0;k<n;k++){const X=k/(r.fs*10)*wf,Y=y0+70-s[k]/m*55;k?tx.lineTo(X,Y):tx.moveTo(X,Y)}tx.stroke()}
  if(showS&&r.spec){const sp=r.spec,x0=TW*.67,w=TW*.31;let m=Math.max(...sp.p)||1;
   tx.fillStyle='#888';tx.fillText('Spectrum (BPM)',x0,y0+14);
   tx.strokeStyle=c;tx.lineWidth=1.5;tx.beginPath();sp.p.forEach((p,k)=>{const X=x0+k/(sp.p.length-1)*w,Y=y0+128-p/m*100;k?tx.lineTo(X,Y):tx.moveTo(X,Y)});tx.stroke();
   const px=x0+r.pk/(sp.p.length-1)*w;tx.strokeStyle='#fff';tx.setLineDash([3,3]);tx.beginPath();tx.moveTo(px,y0+20);tx.lineTo(px,y0+128);tx.stroke();tx.setLineDash([]);
   tx.fillStyle='#fff';tx.fillText(Math.round(sp.fr[r.pk]*60),Math.min(px+3,x0+w-24),y0+30);
   tx.fillStyle='#666';tx.fillText(Math.round(sp.fr[0]*60),x0,y0+136);tx.fillText(Math.round(sp.fr[sp.fr.length-1]*60),x0+w-22,y0+136)}});
}
function draw(){drawUI();drawVideoLayer();if(CHD){CHD=false;drawCharts()}requestAnimationFrame(draw)}
setInterval(()=>{CHD=true},250);
resizeT();draw();
