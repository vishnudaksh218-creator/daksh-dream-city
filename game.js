(()=>{
const $=id=>document.getElementById(id), cv=$('c'), gl=cv.getContext('webgl',{antialias:true,powerPreference:'high-performance'});
if(!gl){$('load').innerHTML='<p>3D (WebGL) is not working in this browser. Please open the game in Chrome.</p>';return}
const VS=`attribute vec3 p,n,col;attribute vec2 uv;varying vec2 vt;uniform mat4 vp;uniform vec3 pos,sc,off,tint;uniform float yaw,tilt;varying vec3 vc,vw;varying float d;
void main(){vec3 q=p*sc+off,m=normalize(n/sc);float c=cos(tilt),s=sin(tilt);q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);m=vec3(m.x,m.y*c-m.z*s,m.y*s+m.z*c);
c=cos(yaw);s=sin(yaw);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);m=vec3(m.x*c+m.z*s,m.y,-m.x*s+m.z*c);
vw=q+pos;vt=uv;gl_Position=vp*vec4(vw,1.);float sun=max(dot(m,normalize(vec3(-.45,.8,-.3))),0.);
vc=col*tint*(mix(vec3(.44,.42,.42),vec3(.56,.63,.76),m.y*.5+.5)+vec3(.58,.5,.37)*sun);d=gl_Position.w;}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vc,vw;varying vec2 vt;varying float d;uniform float useTex,time,wet;uniform vec2 fog;uniform sampler2D tx;void main(){vec3 c=vc;if(useTex>.5)c*=texture2D(tx,vt).rgb;
if(wet>.5){float w=sin(vw.x*.55+time*1.6+sin(vw.z*.3))*sin(vw.z*.7-time*1.2+vw.y*2.);c+=max(w-.55,0.)*.45+w*.025;}
else if(vw.y<.3){float h=fract(sin(dot(mod(floor(vw.xz*1.5),97.),vec2(12.9898,78.233)))*43758.5);c*=.94+.12*h*clamp(1.-d/90.,0.,1.);}
gl_FragColor=vec4(mix(c,vec3(.72,.84,.95),clamp((d-fog.x)/(fog.y-fog.x),0.,1.)),1.);}`;
const pr=gl.createProgram();
for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(pr,h)}
gl.linkProgram(pr);gl.useProgram(pr);
const U={};for(const n of['vp','pos','sc','off','tint','yaw','tilt','useTex','time','wet','fog'])U[n]=gl.getUniformLocation(pr,n);
const A=['p','n','col'].map(n=>gl.getAttribLocation(pr,n));A.forEach(a=>gl.enableVertexAttribArray(a));const AUV=gl.getAttribLocation(pr,'uv');
const FACES=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]];
function box(out,x,y,z,w,h,d,c){const size=[w,h,d],len=a=>Math.abs(a[0])*w+Math.abs(a[1])*h+Math.abs(a[2])*d;
for(const[n,u,v]of FACES){const lu=len(u),lv=len(v),nu=1,nv=1;
for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const p=(i+a)/nu*2-1,q=(j+b)/nv*2-1;
out.push(x+(n[0]+u[0]*p+v[0]*q)*w/2,y+(n[1]+u[1]*p+v[1]*q)*h/2,z+(n[2]+u[2]*p+v[2]*q)*d/2,...n,...c)}}}
// compact 20-byte vertex: float position, byte normal, byte colour
function buf(a){const b=gl.createBuffer(),n=a.length/9,ab=new ArrayBuffer(n*20),f=new Float32Array(ab),i8=new Int8Array(ab),u8=new Uint8Array(ab);
for(let i=0;i<n;i++){const s=i*9,o=i*20;f[i*5]=a[s];f[i*5+1]=a[s+1];f[i*5+2]=a[s+2];for(let k=0;k<3;k++){i8[o+12+k]=Math.round(Math.max(-1,Math.min(1,a[s+3+k]))*127);u8[o+16+k]=Math.round(Math.max(0,Math.min(1,a[s+6+k]))*255)}}
gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,ab,gl.STATIC_DRAW);return{b,n}}
function draw(m,pos,yaw,sc,off,tint,tilt,tex){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(A[0],3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(A[1],3,gl.BYTE,true,20,12);gl.vertexAttribPointer(A[2],3,gl.UNSIGNED_BYTE,true,20,16);
if(tex){gl.bindBuffer(gl.ARRAY_BUFFER,m.uv);gl.enableVertexAttribArray(AUV);gl.vertexAttribPointer(AUV,2,gl.FLOAT,false,0,0);gl.bindTexture(gl.TEXTURE_2D,tex)}else gl.disableVertexAttribArray(AUV);gl.uniform1f(U.useTex,tex?1:0);
gl.uniform3fv(U.pos,pos);gl.uniform3fv(U.sc,sc);gl.uniform3fv(U.off,off);gl.uniform3fv(U.tint,tint);gl.uniform1f(U.yaw,yaw);gl.uniform1f(U.tilt,tilt||0);gl.drawArrays(gl.TRIANGLES,0,m.n)}
const unit=(()=>{const a=[];box(a,0,0,0,1,1,1,[1,1,1]);return buf(a)})();

const WH=[1,1,1];
function tri(o,a,b,c,na,nb,nc){for(const[p,n]of[[a,na],[b,nb],[c,nc]])o.push(...p,...n,...WH)}
function quad(o,a,b,c,d,n){tri(o,a,b,c,n,n,n);tri(o,a,c,d,n,n,n)}
function cylinder(axis){const o=[],K=14,P3=(x,y,z)=>axis?[y,x,z]:[x,y,z];for(let i=0;i<K;i++){const a=i/K*6.2832,b=(i+1)/K*6.2832,x0=Math.cos(a)/2,z0=Math.sin(a)/2,x1=Math.cos(b)/2,z1=Math.sin(b)/2,n0=P3(x0*2,0,z0*2),n1=P3(x1*2,0,z1*2);
tri(o,P3(x0,-.5,z0),P3(x1,-.5,z1),P3(x1,.5,z1),n0,n1,n1);tri(o,P3(x0,-.5,z0),P3(x1,.5,z1),P3(x0,.5,z0),n0,n1,n0);
for(const h of[-.5,.5]){const n=P3(0,h*2,0);tri(o,P3(0,h,0),P3(x0,h,z0),P3(x1,h,z1),n,n,n)}}return buf(o)}
const cyl=cylinder(0),wheel=cylinder(1);
const ball=(()=>{const o=[],K=14,J=9,p=(i,j)=>{const a=i/K*6.2832,b=j/J*3.1416;return[Math.sin(b)*Math.cos(a)/2,-Math.cos(b)/2,Math.sin(b)*Math.sin(a)/2]},nn=v=>v.map(x=>x*2);
for(let i=0;i<K;i++)for(let j=0;j<J;j++){const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);tri(o,a,b,c,nn(a),nn(b),nn(c));tri(o,a,c,d,nn(a),nn(c),nn(d))}return buf(o)})();
// sloped cabin: narrower on top
const cabin=(()=>{const o=[],A=[-.5,-.5,-.5],B=[.5,-.5,-.5],C=[.5,-.5,.5],D=[-.5,-.5,.5],E=[-.4,.5,-.3],F=[.4,.5,-.3],G2=[.4,.5,.18],H=[-.4,.5,.18];
quad(o,D,C,G2,H,[0,.3,.95]);quad(o,B,A,E,F,[0,.2,-.98]);quad(o,C,B,F,G2,[.99,.1,0]);quad(o,A,D,H,E,[-.99,.1,0]);quad(o,H,G2,F,E,[0,1,0]);return buf(o)})();

// ---- assets (Kenney, CC0) ----
const AS=window.GAME_ASSETS;
const dec=(t,T)=>{const x=atob(t),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return new T(u.buffer)};
function expand(part){if(!part)return null;const p=dec(part[0],Int16Array),n=dec(part[1],Int8Array),c=dec(part[2],Uint8Array),ix=dec(part[3],Uint16Array),a=new Float32Array(ix.length*9);
for(let i=0,o=0;i<ix.length;i++){const v=ix[i]*3;a[o++]=p[v]/1000;a[o++]=p[v+1]/1000;a[o++]=p[v+2]/1000;a[o++]=n[v]/127;a[o++]=n[v+1]/127;a[o++]=n[v+2]/127;a[o++]=c[v]/255;a[o++]=c[v+1]/255;a[o++]=c[v+2]/255}return a}
const M={};for(const k in AS.s){const q=AS.s[k],a=expand(q.m),p=expand(q.p),bb=q.bb;M[k]={bb,a,p,w:bb[3]-bb[0],h:bb[4]-bb[1],d:bb[5]-bb[2]};if(k[0]=='c'&&k[1]=='_'){M[k].m=a&&buf(a);M[k].pm=p&&buf(p)}}
// static scenery is baked into 80-unit chunks so far ones can be skipped
const CH={},CHL={},AVG={};
function lod(k,x,y,z,yaw,S3){const m=M[k];if(k=='lamp'||k=='pole')return;const key=Math.floor(x/80)+','+Math.floor(z/80),o=CHL[key]||(CHL[key]=[]);let c=AVG[k];if(!c){c=[0,0,0];let n=0;for(const a of[m.a,m.p])if(a)for(let i=0;i<a.length;i+=9){c[0]+=a[i+6];c[1]+=a[i+7];c[2]+=a[i+8];n++}c=AVG[k]=c.map(v=>v/n)}
const turn=Math.abs(Math.sin(yaw))>.7,w=(turn?m.d:m.w)*S3[0],d=(turn?m.w:m.d)*S3[2],h=m.h*S3[1];if(k[0]=='t'&&k[1]=='r'){box(o,x,y+h*.6,z,w*.8,h*.8,d*.8,[.2,.45,.22])}else box(o,x,y+h/2,z,w*.92,h,d*.92,c)}
function put(k,x,y,z,yaw,sc){const m=M[k],S3=sc.length?sc:[sc,sc,sc],key=Math.floor(x/80)+','+Math.floor(z/80),o=CH[key]||(CH[key]=[]),co=Math.cos(yaw),si=Math.sin(yaw);
lod(k,x,y,z,yaw,S3);for(const a of[m.a,m.p])if(a)for(let i=0;i<a.length;i+=9){const px=a[i]*S3[0],pz=a[i+2]*S3[2],nx=a[i+3]/S3[0],nz=a[i+5]/S3[2],ny=a[i+4]/S3[1],l=Math.hypot(nx,ny,nz)||1;
o.push(px*co+pz*si+x,a[i+1]*S3[1]+y,-px*si+pz*co+z,(nx*co+nz*si)/l,ny/l,(-nx*si+nz*co)/l,a[i+6],a[i+7],a[i+8])}}
// place a building of a given footprint and return its real size
function bld(k,x,z,yaw,width){const m=M[k],sc=width/Math.max(m.w,m.d),turn=Math.abs(Math.sin(yaw))>.5,w=(turn?m.d:m.w)*sc,d=(turn?m.w:m.d)*sc;put(k,x,.1,z,yaw,sc);wall(x-w/2,z-d/2,x+w/2,z+d/2,m.h*sc);BOXES.push([x-w/2,z-d/2,w,d,(AVG[k]||[.6,.6,.62]).map(v=>Math.min(1,v*1.25))]);return{w,d,h:m.h*sc}}
const TX={};let texLeft=Object.keys(AS.skin).length;
for(const k in AS.skin){const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);TX[k]=t;texLeft--};im.src=AS.skin[k]}
const CHR={};for(const key in AS.ch){const q=AS.ch[key],ix=dec(q.i,Uint16Array),uv=dec(q.uv,Uint16Array),u=new Float32Array(ix.length*2);ix.forEach((v,i)=>{u[i*2]=uv[v*2]/65535;u[i*2+1]=uv[v*2+1]/65535});
const ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,u,gl.STATIC_DRAW);CHR[key]={};
for(const an in q.f)CHR[key][an]=q.f[an].map(([P0,N0,hand])=>{const p=dec(P0,Int16Array),n=dec(N0,Int8Array),a=new Float32Array(ix.length*9);ix.forEach((v,i)=>{const j=v*3,o=i*9;a[o]=p[j]/1000;a[o+1]=p[j+1]/1000;a[o+2]=p[j+2]/1000;a[o+3]=n[j]/127;a[o+4]=n[j+1]/127;a[o+5]=n[j+2]/127;a[o+6]=a[o+7]=a[o+8]=1});const b=buf(a);b.uv=ub;b.hand=hand;return b})}

// ---- city ----
// Layout follows the blueprint. PX(X,Y): X = west->east (0..800), Y = south->north (0..720). World: x = 800-X, z = Y.
const PX=(X,Y)=>({x:800-X,z:Y});
const walls=[],st=[],water=[],far=[],BOXES=[];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const WG=new Map(),GC=16;
function wall(x0,z0,x1,z1,top=60){const w=[x0,z0,x1,z1,top];walls.push(w);for(let i=Math.floor(x0/GC);i<=Math.floor(x1/GC);i++)for(let j=Math.floor(z0/GC);j<=Math.floor(z1/GC);j++){const k=i*1000+j;let a=WG.get(k);if(!a)WG.set(k,a=[]);a.push(w)}}
function wallAt(x,z,r,h=0){for(let i=Math.floor((x-r)/GC);i<=Math.floor((x+r)/GC);i++)for(let j=Math.floor((z-r)/GC);j<=Math.floor((z+r)/GC);j++){const a=WG.get(i*1000+j);if(a)for(const w of a)if(w[4]>h+.4&&x>w[0]-r&&x<w[2]+r&&z>w[1]-r&&z<w[3]+r)return true}return false}
// axis-aligned solid block in plan coordinates
function solidBox(X,Y,w,d,y0,h,col,o=st,wl=true){const x=800-X;box(o,x,y0+h/2,Y,w,h,d,col);if(wl){wall(x-w/2,Y-d/2,x+w/2,Y+d/2,y0+h);BOXES.push([x-w/2,Y-d/2,w,d,col])}}
function flat(X,Y,w,d,y,col,o=st){box(o,800-X,y-.01,Y,w,.02,d,col)}
function tri3(o,a,b,c,col){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);if(n[1]<0)n=n.map(x=>-x);for(const p of[a,b,c])o.push(...p,...n,...col)}
function disc(o,X,Y,r,y,col,n=20,rz=r){const x=800-X;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;tri3(o,[x,y,Y],[x+Math.cos(a)*r,y,Y+Math.sin(a)*rz],[x+Math.cos(b)*r,y,Y+Math.sin(b)*rz],col)}}
function ringStrip(o,X,Y,r0,r1,y,col,n=28){const x=800-X;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(r,t)=>[x+Math.cos(t)*r,y,Y+Math.sin(t)*r];squad(o,p(r0,a),p(r1,a),p(r1,b),p(r0,b),col)}}
function squad(o,a,b,c,d,col){tri3(o,a,b,c,col);tri3(o,a,c,d,col)}
function rbox(o,x,y,z,w,h,d,yaw,col){const t=[];box(t,0,0,0,w,h,d,col);const c=Math.cos(yaw),s=Math.sin(yaw);for(let i=0;i<t.length;i+=9)o.push(t[i]*c+t[i+2]*s+x,t[i+1]+y,-t[i]*s+t[i+2]*c+z,t[i+3]*c+t[i+5]*s,t[i+4],-t[i+3]*s+t[i+5]*c,t[i+6],t[i+7],t[i+8])}

// ---- flyovers & bridges ----
const DECKS=[];
function surface(x,z,h=0){if(Math.abs(x-TUN.x)<TUN.hw&&z>TUN.z0&&z<TUN.z1){const y=tunY(z);if(tunOpen(z)){if(Math.abs(h-y)<2.5)return y}else if(h<-3)return y}let best=0;for(const d of DECKS){if(x<d.x0||x>d.x1||z<d.z0||z>d.z1)continue;const t=d.ax?(x-d.a)/(d.b-d.a):(z-d.a)/(d.b-d.a);const y=d.f(Math.max(0,Math.min(1,t)));if(y<=h+1.3&&y>best)best=y}return best}
function deckAt(x,z,r,h){for(const d of DECKS){const m=Math.max(0,d.hw-r);if(d.ax?(x<d.x0||x>d.x1||Math.abs(z-d.c)>m):(z<d.z0||z>d.z1||Math.abs(x-d.c)>m))continue;const t=((d.ax?x:z)-d.a)/(d.b-d.a);if(Math.abs(d.f(Math.max(0,Math.min(1,t)))-h)<=1.3)return true}return false}
const overDeck=(x,z)=>DECKS.some(d=>x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1);
// axis 'x' or 'y' (plan), c = fixed coordinate, a..b = span, up/down = ramp lengths, H = height
function flyover(axis,c,a,b,up,H,arch){const ax=axis=='x',len=b-a,f=arch?t=>H*Math.sin(Math.PI*t):t=>{const s=t*len;return H*Math.max(0,Math.min(1,s/up,(len-s)/up))};
const P3=(s,off,y)=>ax?[800-s,y,c+off]:[800-c+off,y,s];
const d={ax,f,hw:6.4,H};if(ax){d.a=800-a;d.b=800-b;d.c=c;d.x0=800-b;d.x1=800-a;d.z0=c-6.4;d.z1=c+6.4}else{d.a=a;d.b=b;d.c=800-c;d.x0=800-c-6.4;d.x1=800-c+6.4;d.z0=a;d.z1=b}DECKS.push(d);
for(let s=a;s<b-.01;s+=4){const e=Math.min(b,s+4),h0=f((s-a)/len),h1=f((e-a)/len);
squad(st,P3(s,-6.4,h0+.1),P3(e,-6.4,h1+.1),P3(e,6.4,h1+.1),P3(s,6.4,h0+.1),[.23,.24,.27]);
for(const o of[-6.6,6.6]){squad(st,P3(s,o,Math.max(0,h0-.9)),P3(e,o,Math.max(0,h1-.9)),P3(e,o,h1+.7),P3(s,o,h0+.7),arch?[.85,.86,.9]:[.66,.66,.68]);squad(st,P3(s,o,h0+.7),P3(e,o,h1+.7),P3(e,o,h1+.95),P3(s,o,h0+.95),[.93,.7,.15])
 const hm=(h0+h1)/2,p=P3((s+e)/2,o,0);if(hm>1&&hm<4.2)wall(p[0]-(ax?2:.3),p[2]-(ax?.3:2),p[0]+(ax?2:.3),p[2]+(ax?.3:2),hm-.3)}
if((s-a)%8<4){const h=(h0+h1)/2;squad(st,P3(s,-.15,h0+.13),P3(e,-.15,h1+.13),P3(e,.15,h1+.13),P3(s,.15,h0+.13),[.95,.9,.6])}}
if(arch){for(let s=a+8;s<b-4;s+=16){const h=f((s-a)/len);for(const o of[-6.6,6.6]){const p=P3(s,o,0);box(st,p[0],(h+4.5)/2,p[2],.35,h+4.5,.35,[.9,.9,.93])}}}
else for(let s=a+14;s<b-10;s+=26){const h=f((s-a)/len);if(h<3)continue;const p=P3(s,0,0);if(ROADS.some(r=>!r.fly&&distRoad(r,800-p[0],p[2])<r.w/2+3))continue;box(st,p[0],(h-.2)/2,p[2],2.2,h-.2,2.2,[.6,.6,.58]);wall(p[0]-1.1,p[2]-1.1,p[0]+1.1,p[2]+1.1,h-.5)}}

// ---- roads (plan coords) ----
const ROADS=[];
function road(pts,w=12,opt={}){const r={p:pts.map(([X,Y])=>[X,Y]),w,cum:[0],closed:pts.length>2&&pts[0][0]==pts[pts.length-1][0]&&pts[0][1]==pts[pts.length-1][1],...opt};for(let i=1;i<r.p.length;i++)r.cum.push(r.cum[i-1]+Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]));r.len=r.cum[r.cum.length-1];ROADS.push(r);return r}
function at(r,s){if(r.closed)s=(s%r.len+r.len)%r.len;else s=Math.max(0,Math.min(r.len,s));let i=1;while(i<r.p.length-1&&r.cum[i]<s)i++;const a=r.p[i-1],b=r.p[i],l=r.cum[i]-r.cum[i-1]||1,t=(s-r.cum[i-1])/l;return{X:a[0]+(b[0]-a[0])*t,Y:a[1]+(b[1]-a[1])*t,dX:(b[0]-a[0])/l,dY:(b[1]-a[1])/l}}
function nearOn(r,X,Y){let bd=1e9,bs=0;for(let i=1;i<r.p.length;i++){const[a,b]=r.p[i-1],[c,d]=r.p[i],dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((X-a)*dx+(Y-b)*dy)/(dx*dx+dy*dy||1))),q=Math.hypot(X-a-dx*t,Y-b-dy*t);if(q<bd){bd=q;bs=r.cum[i-1]+t*(r.cum[i]-r.cum[i-1])}}return{d:bd,s:bs}}
const distRoad=(r,X,Y)=>nearOn(r,X,Y).d;
const RING=road([[40,240],[40,480],[100,555],[660,565],[752,500],[760,300],[740,140],[682,40],[190,30],[100,110],[40,240]],18,{hw:1});
const FX=road([[40,355],[760,355]],13,{fly:1}), FY=road([[240,30],[240,563]],13,{fly:1});
road([[57,200],[746,200]],13);road([[137,75],[704,75]],10);road([[91,130],[345,130]],10);road([[455,130],[737,130]],10);
road([[40,255],[190,255]],10);road([[40,300],[190,300]],10);road([[40,390],[240,390]],11);road([[240,280],[350,280]],10);
road([[240,410],[560,410],[752,390]],11,{lake:1});road([[240,470],[505,470]],11);road([[240,520],[560,520]],11);
road([[190,30],[190,390]],11);road([[190,390],[190,478],[240,478]],9);
road([[300,30],[300,200]],10);road([[300,355],[300,562]],10);road([[350,130],[350,562]],11);road([[450,130],[450,562]],11);
road([[400,200],[400,258]],11);road([[400,355],[400,432]],11);
road([[505,31],[505,200]],10);road([[505,355],[505,563]],10);road([[550,33],[550,410]],12);road([[645,39],[645,355]],12);
road([[345,130],[360,164],[400,178],[440,164],[455,130],[440,96],[400,82],[360,96],[345,130]],9,{park:1});
road([[20,70],[143,70]],7,{dirt:1});road([[60,16],[60,135],[100,112]],7,{dirt:1});
road([[760,355],[1600,355]],13,{fly:1});
const curve=(pts,w,loop)=>{const p=roundPath(pts,70,loop).p.map(a=>[a[0],a[1]]);if(loop){const f=p[0],l=p[p.length-1];if(f[0]!=l[0]||f[1]!=l[1])p.push([f[0],f[1]])}road(p,w)};
curve([[1215,105],[1360,95],[1545,125],[1595,240],[1578,420],[1505,480],[1320,462],[1215,480],[1200,370],[1225,250],[1200,150]],12,true);
curve([[1300,97],[1272,180],[1325,260],[1298,335],[1352,390],[1320,463]],10);
curve([[1455,110],[1485,180],[1438,265],[1468,330],[1435,410],[1470,477]],10);
curve([[1222,250],[1290,230],[1370,265],[1440,235],[1520,220],[1592,245]],10);
flyover('x',355,830,1180,45,9,false);
const LAKEROAD=ROADS.find(r=>r.lake);LAKEROAD.p=[[240,410],[560,410],[590,390],[755,390]];LAKEROAD.cum=[0];for(let i=1;i<4;i++)LAKEROAD.cum.push(LAKEROAD.cum[i-1]+Math.hypot(LAKEROAD.p[i][0]-LAKEROAD.p[i-1][0],LAKEROAD.p[i][1]-LAKEROAD.p[i-1][1]));LAKEROAD.len=LAKEROAD.cum[3];
// ================= RAILWAY, TUNNEL, ARMY BASE, SAFE HOUSES =================
// Railway: corners are rounded with a large radius, buildings keep clear, roads meet it at level crossings.
function roundPath(pts,rad,closed){const out=[],n=pts.length;for(let i=0;i<n;i++){const b=pts[i];if(!closed&&(i==0||i==n-1)){out.push(b);continue}
const a=pts[(i-1+n)%n],c=pts[(i+1)%n],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),r=Math.min(rad,lu/2,lv/2),p=[b[0]+u[0]/lu*r,b[1]+u[1]/lu*r],q=[b[0]+v[0]/lv*r,b[1]+v[1]/lv*r];
for(let k=0;k<=10;k++){const t=k/10;out.push([(1-t)**2*p[0]+2*t*(1-t)*b[0]+t*t*q[0],(1-t)**2*p[1]+2*t*(1-t)*b[1]+t*t*q[1]])}}
if(closed)out.push(out[0].slice());const cum=[0];for(let i=1;i<out.length;i++)cum.push(cum[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));return{p:out,cum,len:cum[cum.length-1],closed}}
const LINKS=[];
const RAILS=[roundPath([[815,-30],[-145,-30],[-145,578],[815,578]],55,true),roundPath([[630,-30],[630,578]],0,false)];
const METRO=roundPath([[200,75],[420,45],[560,130],[470,235],[590,345],[520,480],[360,400],[215,490],[260,310],[160,200]],70,true);
// ramps and curves that join every track: [X,Y,height]
const bez=(A,a,B,b,h0,h1)=>{const k=Math.hypot(B.X-A.X,B.Y-A.Y)*.45,out=[];for(let i=0;i<=40;i++){const t=i/40,u=1-t,f=(p,c,d,q)=>u*u*u*p+3*u*u*t*c+3*u*t*t*d+t*t*t*q;out.push([f(A.X,A.X+a*A.dX*k,B.X-b*B.dX*k,B.X),f(A.Y,A.Y+a*A.dY*k,B.Y-b*B.dY*k,B.Y),h0+(h1-h0)*t*t*(3-2*t)])}return out};
const J0=nearOn(RAILS[0],130,-30).s,MA=nearOn(METRO,270,66).s,MB=nearOn(METRO,400,48).s,L1=nearOn(RAILS[1],630,115).s,R0=at(RAILS[0],J0);
const CONN=[bez({X:R0.X,Y:R0.Y,dX:-R0.dX,dY:-R0.dY},1,at(METRO,MA),1,0,11),bez(at(METRO,MB),1,at(RAILS[1],L1),1,11,0),bez(at(RAILS[1],L1+25),1,{X:715,Y:175,dX:1,dY:0},1,0,0)];
const MC=nearOn(METRO,287,453).s;
// third ramp: metro down to the south side of the ring
CONN.push(bez(at(METRO,MC),1,{X:90,Y:578,dX:-1,dY:0},1,11,0));
// curves: line 1 <-> ring (both ends, both directions)
for(const[y,d]of[[-30,-1],[578,1]])for(const e of[-1,1])CONN.push(bez({X:630+e*42,Y:y,dX:-e,dY:0},1,{X:630,Y:y-d*42,dX:0,dY:-d},1,0,0));
// curves: ring east side <-> sea line
for(const d of[1,-1])CONN.push(bez({X:815,Y:175-d*55,dX:0,dY:d},1,{X:862,Y:175,dX:1,dY:0},1,0,0));
const connD=(X,Y)=>Math.min(...CONN.map(p=>{let d=1e9;for(const q of p)d=Math.min(d,Math.hypot(q[0]-X,q[1]-Y));return d}));
const railD=(X,Y)=>Math.min(connD(X,Y)-1,distRoad(RAILS[0],X,Y),distRoad(RAILS[1],X,Y),distRoad(METRO,X,Y)-7,X>680&&X<1570?Math.abs(Y-175):1e9);
const STATIONS=[{n:'City Central',l:1,X:630,Y:279,side:-1},{n:'South Station',l:0,X:330,Y:-30,side:0},{n:'Army Cantt',l:0,X:-145,Y:200,side:1},{n:'East Station',l:0,X:815,Y:190,side:-1}];
for(const q of STATIONS)q.s=nearOn(RAILS[q.l],q.X,q.Y).s;

// Underground road tunnel: ramp down, covered run under the city, ramp up
const TUN={x:375,hw:6,z0:-16,z1:246,a:18,b:212,D:7.5};
const tunY=z=>z<TUN.a?-TUN.D*(z-TUN.z0)/(TUN.a-TUN.z0):z>TUN.b?-TUN.D*(TUN.z1-z)/(TUN.z1-TUN.b):-TUN.D;
const tunOpen=z=>z<TUN.a||z>TUN.b;
road([[425,-21],[456,-21],[456,32]],9);road([[425,251],[425,258],[450,258]],9);
road([[-22,300],[40,300]],10,{dirt:1});
const BASE={X0:-128,X1:-12,Y0:232,Y1:378};
const inBase=(X,Y)=>X>BASE.X0&&X<BASE.X1&&Y>BASE.Y0&&Y<BASE.Y1;
const SAFES=[];
flyover('x',355,260,600,40,6.5);flyover('y',240,138,347,38,6.5);flyover('x',390,596,748,0,3.4,true);

// ---- water ----
const LAKE=[[598,425],[606,500],[638,532],[682,528],[728,498],[738,440],[734,376],[705,364],[668,372],[625,378],[602,398]];
const RESV=[[292,592],[345,584],[455,584],[508,594],[486,622],[430,634],[360,632],[312,618]];
const RIVER=[[835,360],[780,255],[772,135],[726,48],[690,6],[620,-60]];
const inPoly=(p,X,Y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>Y)!=(e>Y)&&X<(d-a)*(Y-b)/(e-b)+a)c=!c}return c};
const riverD=(X,Y)=>nearOn({p:RIVER,cum:[0,0,0,0,0,0]},X,Y).d;
const ISLE=[[1150,60],[1300,20],[1560,40],[1650,180],[1630,430],[1520,560],[1280,540],[1150,430]];
const inWater=(X,Y)=>(X>866&&!inPoly(ISLE,X,Y))||inPoly(LAKE,X,Y)||inPoly(RESV,X,Y)||riverD(X,Y)<11;
function poly(o,pts,y,col){const cx=pts.reduce((t,p)=>t+p[0],0)/pts.length,cy=pts.reduce((t,p)=>t+p[1],0)/pts.length;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];tri3(o,[800-cx,y,cy],[800-a[0],y,a[1]],[800-b[0],y,b[1]],col)}return[cx,cy]}
function shore(pts,y,col,g){const cx=pts.reduce((t,p)=>t+p[0],0)/pts.length,cy=pts.reduce((t,p)=>t+p[1],0)/pts.length;poly(st,pts.map(([X,Y])=>{const l=Math.hypot(X-cx,Y-cy);return[X+(X-cx)/l*g,Y+(Y-cy)/l*g]}),y,col)}
function strip(o,pts,w,y,col){for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],l=Math.hypot(c-a,d-b),yaw=Math.atan2(a-c,d-b);rbox(o,800-(a+c)/2,y-.01-i%3*.001,(b+d)/2,w,.02,l,yaw,col)}for(const[X,Y]of pts)disc(o,X,Y,w/2,y-.004,col,12)}
{const G=(x0,x1,z0,z1)=>box(st,(x0+x1)/2,-1,(z0+z1)/2,x1-x0,2,z1-z0,[.30,.52,.22]),a=TUN.x-TUN.hw,b=TUN.x+TUN.hw,X0=-350,X1=1150;
G(X0,X1,-220,TUN.z0);G(X0,a,TUN.z0,TUN.a);G(b,X1,TUN.z0,TUN.a);G(X0,X1,TUN.a,TUN.b);G(X0,a,TUN.b,TUN.z1);G(b,X1,TUN.b,TUN.z1);G(X0,X1,TUN.z1,880)}
shore(LAKE,.015,[.9,.8,.55],7);poly(water,LAKE,.055,[.08,.44,.68]);shore(RESV,.015,[.55,.53,.48],3);poly(water,RESV,.055,[.07,.36,.6]);
strip(st,RIVER,30,.02,[.55,.52,.4]);strip(water,RIVER,22,.055,[.12,.46,.7]);
for(const[X,Y,r]of[[668,480,10],[708,430,7]]){disc(st,X,Y,r+2,.09,[.92,.83,.58]);disc(st,X,Y,r*.75,.12,[.28,.55,.22])}
// city paving inside the ring
flat(395,452,300,205,.012,[.56,.57,.55]);flat(122,278,138,130,.012,[.52,.49,.45]);flat(158,468,150,140,.012,[.42,.5,.36]);
// roads, footpaths and lane marks
const JUNC=[];
for(let i=0;i<ROADS.length;i++)for(let j=i+1;j<ROADS.length;j++){const A=ROADS[i],B=ROADS[j];for(let a=1;a<A.p.length;a++)for(let b=1;b<B.p.length;b++){
const[x1,y1]=A.p[a-1],[x2,y2]=A.p[a],[x3,y3]=B.p[b-1],[x4,y4]=B.p[b],den=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3);if(Math.abs(den)<1e-6)continue;
const t=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/den,u=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/den;if(t<-.001||t>1.001||u<-.001||u>1.001)continue;
const X=x1+(x2-x1)*t,Y=y1+(y2-y1)*t;if(surface(800-X,Y,60)>1.2)continue;if(JUNC.some(q=>Math.hypot(q.X-X,q.Y-Y)<5))continue;
JUNC.push({X,Y,links:[{r:A,s:A.cum[a-1]+t*(A.cum[a]-A.cum[a-1])},{r:B,s:B.cum[b-1]+u*(B.cum[b]-B.cum[b-1])}],sig:!A.hw&&!B.hw&&!A.dirt&&!B.dirt&&!A.park&&!B.park&&t>.02&&t<.98&&u>.02&&u<.98&&A.w+B.w>=22&&surface(800-X,Y,60)<.3})}}
let sigN=0;for(const q of JUNC)if(q.sig){q.sig=(sigN++%2)==0;}
for(const r of ROADS){if(!r.dirt&&!r.lake)strip(st,r.p,r.w+5,.03,[.68,.66,.62]);strip(st,r.p,r.w,r.dirt?.07:.08,r.dirt?[.55,.44,.3]:[.22,.23,.26])}
for(const r of ROADS){if(r.dirt)continue;for(let s=4;s<r.len;s+=9){const q=at(r,s);if(JUNC.some(j=>Math.hypot(j.X-q.X,j.Y-q.Y)<10))continue;if(r.fly&&surface(800-q.X,q.Y,60)>.4)continue;
const yaw=Math.atan2(-q.dX,q.dY);rbox(st,800-q.X,.095,q.Y,.3,.01,3.4,yaw,[.95,.9,.6]);if(r.hw)for(const o of[-r.w/2+.8,r.w/2-.8])rbox(st,800-q.X-o*q.dY,.095,q.Y-o*q.dX,.25,.01,9,yaw,[.93,.93,.93])}}
for(const r of ROADS){if(r.dirt)continue;for(let s=0;s<r.len;s+=3){const q=at(r,s);if(riverD(q.X,q.Y)>13||surface(800-q.X,q.Y,60)>.3||railD(q.X,q.Y)<5||ROADS.some(v=>v!==r&&distRoad(v,q.X,q.Y)<v.w/2+1))continue;
for(const e of[-1,1]){const o=e*(r.w/2+2.3),x=800-q.X+o*q.dY,z=q.Y+o*q.dX,yaw=Math.atan2(-q.dX,q.dY);rbox(st,x,1.1,z,.25,.25,3.2,yaw,[.85,.86,.9]);rbox(st,x,.55,z,.35,1.1,.35,yaw,[.6,.6,.62])}}}
const SIGS=JUNC.filter(q=>q.sig);
for(const q of SIGS){const x=800-q.X,z=q.Y,wa=q.links[0].r.w/2,wb=q.links[1].r.w/2;
for(const e of[-1,1])for(let k=-4;k<=4;k+=1.7){box(st,x+k,.1,z+e*(wa+2),.9,.01,2.2,[.93,.93,.93]);box(st,x+e*(wb+2),.1,z+k,2.2,.01,.9,[.93,.93,.93])}
q.ox=wb+.9;q.oz=wa+.9;for(const a of[-1,1])for(const b of[-1,1]){box(st,x+a*q.ox,2.4,z+b*q.oz,.22,4.8,.22,[.15,.16,.18]);box(st,x+a*q.ox,5.2,z+b*q.oz,.6,1,.6,[.08,.08,.09]);wall(x+a*q.ox-.12,z+b*q.oz-.12,x+a*q.ox+.12,z+b*q.oz+.12,4.8)}}
// roundabouts beside the ring corners
for(const[X,Y]of[[70,240],[124,520],[662,70],[718,496],[190,62]]){ringStrip(st,X,Y,6,13,.11,[.24,.25,.28]);ringStrip(st,X,Y,5,6,.12,[.9,.9,.9]);disc(st,X,Y,5,.13,[.3,.62,.26]);put('tree2',800-X,0,Y,0,6);wall(800-X-1,Y-1,800-X+1,Y+1,5)}

// ---- buildings ----
const RES=[];const reserve=(a,b,c,d)=>RES.push([a,b,c,d]);
function free(X,Y,hw,hd,pad=1.6){if(X<8||X>792||Y<8||Y>580||railD(X,Y)<Math.max(hw,hd)+3)return false;for(const[a,b,c,d]of RES)if(X+hw>a&&X-hw<c&&Y+hd>b&&Y-hd<d)return false;
for(const[dx,dy]of[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0]]){const u=X+dx*hw,v=Y+dy*hd;if(inWater(u,v)||inWater(u+dx*5,v+dy*5))return false;for(const r of ROADS)if(distRoad(r,u,v)<r.w/2+pad)return false}
return !wallAt(800-X,Y,Math.max(hw,hd)+.6,0)}
// glass tower with floor bands
function tower(X,Y,w,d,h,col){const x=800-X,l=col.map(v=>Math.min(1,v*1.45)),y0=.1;box(st,x,y0+h/2,Y,w,h,d,col);for(let y=4;y<h-1;y+=3.6)box(st,x,y,Y,w+.25,.5,d+.25,l);box(st,x,h+.8,Y,w*.6,1.6,d*.6,[.5,.52,.56]);box(st,x,h+3,Y,.3,3,.3,[.8,.82,.86]);box(st,x,2,Y,w+.8,4,d+.8,[.3,.33,.4]);wall(x-w/2-.4,Y-d/2-.4,x+w/2+.4,Y+d/2+.4,h);BOXES.push([x-w/2,Y-d/2,w,d,col])}
// pack buildings into whatever space the roads and landmarks leave; `step` is the spacing left between plots
let NB=0;
function fill(x0,y0,x1,y1,step,kinds,width,opt={}){const gap=Math.max(0,step-width-6)*.5;for(let Y=y0+width/2;Y<=y1-width*.3;Y+=2.5)for(let X=x0+width/2;X<=x1-width*.3;X+=2.5){const k=kinds[rnd()*kinds.length|0],wd=width*(.92+rnd()*.14),hw=wd/2+gap;
if(!free(X,Y,hw,hw,1.4))continue;if(rnd()<(opt.gap??.04)){wall(800-X-hw,Y-hw,800-X+hw,Y+hw,.1);tree(800-X,Y);continue}NB++;
if(k=='glass')tower(X,Y,wd*.8,wd*.8,18+rnd()*26,[[.22,.38,.6],[.45,.52,.62],[.16,.3,.45],[.55,.62,.72]][rnd()*4|0]);else{bld(k,800-X,Y,(rnd()<.5?0:2)*1.5708,wd);
 if(k[0]=='b'&&k[1]=='_'&&rnd()<.5){const h=M[k].h*wd/Math.max(M[k].w,M[k].d);box(st,800-X,h+.6,Y,wd*.25,1,wd*.2,[[.75,.3,.22],[.2,.45,.75],[.85,.86,.88]][rnd()*3|0])}}}}
function tree(x,z,s=7){put(rnd()<.6?'tree':'tree2',x,0,z,rnd()*6,s)}
const BK=[.07,.07,.08],WHT=[.93,.94,.95],RED=[.82,.12,.12],GREY=[.62,.63,.66],ROOF=[.72,.25,.18];
// shops and services
const PLACES=[{id:'hosp',X:325,Y:222,tag:'H',col:'#e8404f'},{id:'gun',X:325,Y:424,tag:'G',col:'#222'},{id:'food',X:375,Y:222,tag:'F',col:'#e8892c'},{id:'home',X:270,Y:92,tag:'⌂',col:'#2f9e5b'},{id:'police',X:600,Y:154,tag:'P',col:'#2456c9'}];
for(const q of PLACES){q.x=800-q.X;q.z=q.Y}
function place(q){const cx=q.x,cz=q.z+9,B=(x,y,z,w,h,d,c)=>box(st,cx+x,y,cz+z,w,h,d,c);
const[k,width]={hosp:['b_k',28],gun:['b_c',15],food:['b_a',14],home:['h_c',14],police:['b_f',17]}[q.id],m=M[k],sc=width/Math.max(m.w,m.d),depth=m.d*sc,size=bld(k,cx,cz-6+depth/2,3.14159,width),h=size.h;
if(q.id=='hosp'){B(0,h+2.6,-4,5,4.4,.4,WHT);B(0,h+2.6,-4.25,3.6,1.1,.2,RED);B(0,h+2.6,-4.25,1.1,3.6,.2,RED)}
if(q.id=='gun'){B(0,h+1.7,-5,11,3,.4,[.9,.75,.2]);B(.3,h+2,-5.3,7,.9,.2,BK);B(-2.2,h+1.1,-5.3,1.3,1.7,.2,BK);B(3.6,h+2.1,-5.3,1.6,.4,.2,BK)}
if(q.id=='food'){for(let j=0;j<7;j++)B(-6+j*2,4.2,-7,2,.35,2.4,j%2?WHT:RED);for(const x of[-5,5]){B(x,1,-8.5,2.4,.2,1.6,[.5,.3,.18]);B(x,.55,-8.5,.25,1,.25,BK);put('parasol',cx+x,.1,cz-8.5,0,9)}}
if(q.id=='police'){B(0,h+1.4,-5,10,2.2,.4,[.1,.2,.55]);B(0,h+1.4,-5.25,1.4,1.4,.15,[1,.8,.2])}
if(q.id=='home'){put('planter',cx-7,.1,cz-7,0,6);put('planter',cx+7,.1,cz-7,0,6)}
B(0,.12,-9,3.4,.06,3.4,q.id=='hosp'?RED:q.id=='police'?[.2,.4,.9]:[1,.8,.2])}
reserve(307,212,344,246);reserve(314,414,336,452);reserve(364,212,386,246);reserve(257,82,283,112);reserve(588,144,612,180);
// landmark plots
reserve(364,262,436,348);reserve(458,210,542,345);reserve(558,208,638,345);reserve(653,208,737,345);reserve(514,420,598,504);reserve(88,398,233,540);reserve(376,416,424,460);reserve(380,476,420,516);reserve(345,82,455,180);reserve(458,135,546,194);reserve(588,82,638,122);reserve(580,490,604,540);reserve(102,260,146,296);reserve(36,84,56,108);
for(const q of PLACES)place(q);

// shopping mall
{const X=400,Y=308,x=800-X;flat(X,Y,70,82,.1,[.75,.72,.68]);
for(let i=0;i<8;i++){const a=i*.7854;rbox(st,x+Math.sin(a)*21,6,Y+Math.cos(a)*21,17.5,12,10,a,[.9,.84,.72]);rbox(st,x+Math.sin(a)*26.2,3.6,Y+Math.cos(a)*26.2,13,3,.4,a,[.2,.35,.55]);rbox(st,x+Math.sin(a)*26.2,9,Y+Math.cos(a)*26.2,13,2.4,.4,a,[.2,.35,.55]);rbox(st,x+Math.sin(a)*21,12.4,Y+Math.cos(a)*21,18,.8,10.6,a,[.78,.3,.2])}
for(let j=0;j<5;j++){const r=17*Math.cos(j*.31),y=12+j*1.9;disc(st,X,Y,r,y+1.9,[.25,.55+j*.06,.9],16);const R2=17*Math.cos((j+1)*.31);for(let i=0;i<16;i++){const a=i*.3927,b=a+.3927;squad(st,[x+Math.cos(a)*r,y,Y+Math.sin(a)*r],[x+Math.cos(b)*r,y,Y+Math.sin(b)*r],[x+Math.cos(b)*R2,y+1.9,Y+Math.sin(b)*R2],[x+Math.cos(a)*R2,y+1.9,Y+Math.sin(a)*R2],[.2+j*.05+(i%2)*.06,.5+j*.06,.88])}}
box(st,x,7,Y-27.5,9,2,.5,[.95,.75,.15]);wall(x-25,Y-18,x+25,Y+18,14);wall(x-18,Y-26,x+18,Y+26,14);BOXES.push([x-25,Y-25,50,50,[.9,.84,.72]])}
// university
{const roofed=(X,Y,w,d,h)=>{solidBox(X,Y,w,d,.1,h,[.93,.85,.68]);const x=800-X;box(st,x,h+.5,Y,w+1.2,.9,d+1.2,ROOF);box(st,x,h+1.4,Y,w*.8,1,d*.7,ROOF);for(let y=2.2;y<h;y+=3)for(const e of[-1,1])box(st,x,y,Y+e*(d/2+.05),w-2,1.2,.1,[.28,.33,.42])};
flat(500,278,80,132,.1,[.45,.62,.32]);flat(500,250,6,70,.11,[.82,.76,.62]);
roofed(500,318,38,16,11);roofed(470,278,12,34,8);roofed(530,278,12,34,8);roofed(473,232,18,12,7);roofed(527,232,18,12,7);
for(let i=-3;i<=3;i++)box(st,300+i*3.6,4.4,308.5,.8,8.6,.8,WHT);tri3(st,[286,9,308.6],[314,9,308.6],[300,14,308.6],WHT);
for(let j=0;j<4;j++){const r=7*Math.cos(j*.38),y=13+j*1.6;box(st,300,y+.8,318,r*2,1.6,r*2,[.8,.35,.25])}box(st,300,21,318,.6,4,.6,[.95,.75,.2])}
// railway station with platforms and two trains
{flat(598,278,78,134,.1,[.45,.4,.36]);for(const X of[570,590,610,630]){for(let Y=213;Y<345;Y+=2.6)flat(X,Y,5,.9,.13,[.32,.22,.15]);for(const o of[-1.4,1.4])flat(X+o,279,.3,132,.18,[.75,.77,.8])}
for(const X of[580,620]){flat(X,285,7,100,.22,[.72,.7,.66]);for(let Y=240;Y<=330;Y+=18){box(st,800-X,2.6,Y,.4,5,.4,GREY);wall(800-X-.2,Y-.2,800-X+.2,Y+.2,5)}box(st,800-X,5.3,285,8,.35,94,[.55,.16,.14])}
solidBox(598,214,30,9,.1,8,[.85,.45,.3]);box(st,202,8.6,214,32,1,11,ROOF);box(st,202,6,209.3,16,2,.3,[.1,.2,.55]);box(st,202,10.5,214,6,3,6,WHT)}
// bus terminal
{flat(695,277,82,134,.1,[.34,.35,.38]);solidBox(695,338,56,12,.1,7,WHT);box(st,105,7.5,338,58,.8,14,[.1,.3,.7]);
for(const Y of[232,268,304]){for(let X=668;X<=724;X+=14){box(st,800-X,2.4,Y,.35,4.6,.35,GREY);wall(800-X-.2,Y-.2,800-X+.2,Y+.2,4.6)}box(st,105,4.9,Y,62,.3,5,[.1,.45,.75])}}
// fire station
{solidBox(612,108,32,14,.1,8,RED);box(st,188,8.6,108,34,.9,16,[.55,.12,.1]);for(let i=-1;i<=1;i++)box(st,188+i*9,2.8,100.9,7,5.4,.2,[.85,.86,.88]);box(st,188,6.8,100.9,16,1.6,.25,[1,.8,.15]);solidBox(592,112,5,5,.1,16,RED)}
// stadium with a walk-in gate on the south side
{const X=556,Y=462,x=244;disc(st,X,Y,40,.11,[.7,.68,.64]);disc(st,X,Y,26,.14,[.2,.62,.2],24);for(let i=-20;i<20;i+=8)flat(X+i,Y,4,30,.16,[.25,.7,.24]);flat(X,Y,.4,30,.18,WHT);ringStrip(st,X,Y,5,5.4,.18,WHT);for(const e of[-1,1]){flat(X,Y+e*15,40,.4,.18,WHT);flat(X+e*20,Y,.4,30,.18,WHT);solidBox(X+e*20,Y,.5,6,.1,2.4,WHT)}
for(let i=0;i<24;i++){const a=i*.2618;if(i==12)continue;const s=Math.sin(a),c=Math.cos(a);for(const[r,h,col]of[[27.5,3,[.8,.82,.86]],[30.5,6,i%2?RED:[.15,.35,.8]],[34,10,WHT]])rbox(st,x+s*r,h/2,Y+c*r,r*.27,h,3.2,a,col);rbox(st,x+s*35,11,Y+c*35,9.6,.6,5,a,RED);for(const r of[28.5,33]){const u=x+s*r,v=Y+c*r;wall(u-2.6,v-2.6,u+2.6,v+2.6,10)}}
for(const a of[-1,1])for(const b of[-1,1]){box(st,x+a*30,10,Y+b*30,.6,20,.6,GREY);box(st,x+a*30,20.5,Y+b*30,3.4,2,1,[1,.98,.8])}BOXES.push([x-36,Y-36,72,72,[.85,.86,.9]])}
// downtown: fountain plaza and the spire
{disc(st,400,438,22,.11,[.75,.73,.68]);ringStrip(st,400,438,13,17,.13,[.32,.6,.28]);disc(water,400,438,8,.3,[.2,.6,.85]);ringStrip(st,400,438,8,9,.6,WHT);box(st,400,2,438,.8,4,.8,WHT);wall(391,429,409,447,1)
const x=400,Y=496;let y=0;for(const[w,h]of[[20,30],[16,22],[12,18],[8,12],[5,8]]){box(st,x,y+h/2,Y,w,h,w,[.2,.4,.65]);for(let k=y+3;k<y+h;k+=3.5)box(st,x,k,Y,w+.3,.5,w+.3,[.55,.72,.9]);y+=h}box(st,x,y+10,Y,.9,20,.9,[.85,.88,.92]);wall(x-10,Y-10,x+10,Y+10,90);BOXES.push([x-10,Y-10,20,20,[.2,.4,.65]])}
for(const[X,Y,w,h,c]of[[374,492,13,58,[.45,.55,.68]],[427,494,13,52,[.22,.38,.6]],[376,446,11,34,[.55,.62,.72]],[428,446,11,38,[.16,.3,.45]],[326,496,14,44,[.45,.52,.62]],[476,494,14,40,[.55,.62,.72]]])if(free(X,Y,w/2,w/2,.5))tower(X,Y,w,w,h,c);
// central park
{disc(st,400,130,44,.05,[.36,.68,.28],28,40);for(const[w,d]of[[84,3],[3,76]])flat(400,130,w,d,.11,[.84,.78,.62]);ringStrip(st,400,130,15,18,.12,[.84,.78,.62]);ringStrip(st,400,130,7,8,.6,WHT);disc(water,400,130,7,.35,[.2,.62,.88]);box(st,400,3,130,1,6,1,WHT);disc(st,400,130,2,6.1,[.6,.85,1]);wall(393,123,407,137,1.2);
for(const[X,Y]of[[374,148],[427,111]]){disc(st,X,Y,9,.13,[.9,.82,.58],16,6);disc(water,X,Y,7.5,.15,[.14,.5,.72],16,4.8);wall(800-X-6,Y-4,800-X+6,Y+4,1)}
for(let i=0;i<64;i++){const a=rnd()*6.28,r=20+rnd()*19,X=400+Math.cos(a)*r,Y=130+Math.sin(a)*r;if(Math.abs(X-400)<4||Math.abs(Y-130)<4||inWater(X,Y)||wallAt(800-X,Y,3))continue;tree(800-X,Y,5+rnd()*3)}}
// airport
{const apron=[.4,.41,.44];flat(158,468,138,138,.02,[.45,.55,.36]);
for(const Y of[420,450]){flat(157,Y,134,15,.11,[.2,.21,.24]);for(let X=100;X<215;X+=12)flat(X,Y,6,.6,.13,WHT);for(let i=-5;i<=5;i+=2)for(const X of[95,219])flat(X,Y+i,5,.9,.13,WHT)}
flat(145,494,110,62,.12,apron);flat(212,478,26,8,.125,apron);
solidBox(148,529,88,11,.1,9,[.9,.92,.95]);box(st,652,9.7,529,92,1,14,[.55,.6,.68]);box(st,652,4.5,523.3,82,4,.3,[.2,.42,.65]);
solidBox(214,522,5,5,.1,24,[.88,.88,.9]);box(st,586,25.5,522,9,3.4,9,[.2,.45,.6]);box(st,586,28,522,10,1,10,WHT);box(st,586,30,522,.4,4,.4,RED);
solidBox(105,525,20,16,.1,8,[.6,.64,.7]);
}
// resort: ferris wheel, beach umbrellas, boats
const WHEEL={x:800-592,y:15,z:516,r:12};
{for(const e of[-1,1]){rbox(st,WHEEL.x+e*4,7.5,WHEEL.z,.8,16,.8,0,WHT)}box(st,WHEEL.x,15,WHEEL.z,9,.6,.6,GREY);wall(WHEEL.x-5,WHEEL.z-1,WHEEL.x+5,WHEEL.z+1,3);
for(let i=0;i<32;i++){const a=i/32*6.2832,b=(i+1)/32*6.2832,p=(t,r)=>[WHEEL.x,WHEEL.y+Math.sin(t)*r,WHEEL.z+Math.cos(t)*r];for(const x of[-1,1]){const q=(t,r)=>{const v=p(t,r);v[0]+=x;return v};squad(st,q(a,12),q(b,12),q(b,11.4),q(a,11.4),RED)}}
for(const[X,Y]of[[598,440],[600,462],[604,484],[622,526],[718,516],[694,537]])if(!wallAt(800-X,Y,2))put('parasol',800-X,.1,Y,rnd()*6,9);
for(const[X,Y,a]of[[630,450,1],[690,500,2.5],[650,505,.3],[715,455,4],[645,420,2]]){rbox(st,800-X,.6,Y,2.4,.9,6,a,WHT);rbox(st,800-X,1.4,Y,1.6,.8,2.4,a,[.2,.4,.8])}}
// India monuments
{const spot=(X,Y,hw,hd,fn)=>{for(let r=0;r<360;r+=6)for(let i=0;i<24;i++){const u=X+Math.cos(i*.2618)*r,v=Y+Math.sin(i*.2618)*r;if(free(u,v,hw,hd,1)){reserve(u-hw,v-hd,u+hw,v+hd);fn(u,v);return}}};
const dome=(X,Y,r,y,c)=>{const x=800-X,P=(i,j)=>{const a=i/16*6.2832,t=j/6*1.5708,k=r*Math.cos(t)*(j==1||j==2?1.12:1);return[x+Math.cos(a)*k,y+r*1.25*Math.sin(t),Y+Math.sin(a)*k]};for(let i=0;i<16;i++)for(let j=0;j<6;j++)squad(st,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),c);box(st,x,y+r*1.25+1,Y,.3,2,.3,[.95,.75,.2])};
const W=[.96,.95,.92],R=[.66,.2,.13],S=[.82,.68,.48],D=[.25,.22,.25];
spot(100,70,18,18,(X,Y)=>{solidBox(X,Y,34,34,0,2,W);solidBox(X,Y,18,18,2,12,W);for(const e of[-1,1]){box(st,800-X,7,Y+e*9.1,6,9,.2,D);box(st,800-X+e*9.1,7,Y,.2,9,6,D)}dome(X,Y,6,14,W);for(const a of[-1,1])for(const b of[-1,1]){dome(X+a*6,Y+b*6,2,14,W);solidBox(X+a*15,Y+b*15,2,2,2,19,W);dome(X+a*15,Y+b*15,1.5,21,W)}});
spot(130,160,22,7,(X,Y)=>{solidBox(X,Y,42,8,0,9,R);for(let i=-20;i<=20;i+=4)box(st,800-X+i,9.8,Y,2,1.6,8,R);for(const e of[-5,5]){solidBox(X+e,Y,5,10,0,15,R);dome(X+e,Y,2.6,15,W)}box(st,800-X,3.5,Y-4.2,5,7,.3,D);box(st,800-X,17,Y,.3,9,.3,D);for(const[y,c]of[[21,[1,.55,.1]],[20,W],[19,[.1,.55,.15]]])box(st,802-X,y,Y,4,1,.15,c)});
spot(60,130,5,5,(X,Y)=>{for(let i=0;i<5;i++){const w=6-i*.8;solidBox(X,Y,w,w,i*7,6.4,i<3?R:S);box(st,800-X,i*7+6.7,Y,w+1.4,.6,w+1.4,S)}dome(X,Y,1.4,35,W)});
spot(220,270,10,5,(X,Y)=>{for(const e of[-1,1])solidBox(X+e*6,Y,5,7,0,15,S);box(st,800-X,17.5,Y,17,5,7,S);box(st,800-X,21,Y,13,2,6,S)})}
// industrial yard (gang hideout) and factories
fill(52,206,186,350,27,['ind_a','ind_b','ind_c','ind_f','ind_a','ind_b','tank'],18,{gap:.02});
for(const[X,Y]of[[70,330],[94,336],[64,232],[168,330],[84,282]])if(!wallAt(800-X,Y,3)){bld('chimney',800-X,Y,0,5);for(let k=0;k<3;k++)box(water,800-X+k*1.6,13+k*3.4,Y,2.6+k,2.2,2.6+k,[.86,.86,.88])}
for(const[k,X,Y,w]of[['crate',110,268,5],['crate2',137,288,5],['tank',108,289,4],['crate',139,266,4],['dumpster',122,292,3]])bld(k,800-X,Y,0,w);
// downtown, neighbourhoods, village
const HOUSES=['h_a','h_c','h_d','h_f','h_h','h_j','h_m','h_o','h_p'],FLATS=['b_a','b_b','b_c','b_d','b_f','b_g','b_h','b_i','b_m'];
fill(354,414,446,560,19,['glass','sky_a','sky_b','sky_c','sky_d','sky_e','glass'],12,{gap:.04});
fill(244,360,348,560,21,['glass','sky_a','sky_b','b_m','b_l','b_i','sky_e'],13);
fill(452,360,515,560,21,['glass','sky_c','sky_a','b_m','b_l','b_i','glass'],13);
fill(515,505,600,560,21,FLATS,11);fill(515,360,600,420,21,FLATS,12);
fill(244,205,348,350,23,FLATS.concat('b_e','b_j'),13);
fill(194,34,297,197,15,HOUSES,9.5);fill(303,34,590,72,16,HOUSES,9.5);fill(303,80,345,197,16,HOUSES,9.5);
fill(455,80,590,197,17,HOUSES,10);fill(590,80,640,197,17,HOUSES,10);fill(652,80,730,197,18,HOUSES.concat(FLATS),11);
fill(248,135,345,197,17,FLATS,11);
fill(10,14,112,128,17,HOUSES,8,{gap:.25});fill(96,135,186,200,18,HOUSES,9);
fill(246,534,590,560,19,HOUSES,9);
// farms
for(let Y=12;Y<206;Y+=17)for(let X=10;X<176;X+=21){if(!free(X,Y,9,7,.5)||rnd()<.2)continue;const c=[[.86,.72,.18],[.5,.66,.16],[.34,.55,.14],[.62,.45,.24]][rnd()*4|0];flat(X,Y,19,14,.05,c);for(let k=-7;k<=7;k+=3.5)flat(X+k,Y,1,14,.07,c.map(v=>v*.72))}
for(const[k,X,Y,s]of[['mill',28,150,8],['wtower',46,96,7],['mill',150,48,7]]){put(k,800-X,0,Y,0,s);wall(800-X-1.5,Y-1.5,800-X+1.5,Y+1.5,14)}
for(let X=22;X<=44;X+=9)put('pole',800-X,0,77,0,8);
// street lamps
for(const r of ROADS){if(r.dirt||r.park||r.lake)continue;for(let s=18,n=0;s<r.len;s+=38,n++){const q=at(r,s),e=n%2?1:-1,o=r.w/2+1.3,X=q.X-q.dY*o*e,Y=q.Y+q.dX*o*e;if(inWater(X,Y)||overDeck(800-X,Y)||railD(X,Y)<4||(X<232&&Y>408&&Y<462)||wallAt(800-X,Y,1)||ROADS.some(p=>distRoad(p,X,Y)<p.w/2+.8))continue;put('lamp',800-X,0,Y,Math.atan2(q.dY*e,q.dX*e)+3.14159,8);wall(800-X-.15,Y-.15,800-X+.15,Y+.15,5)}}
// trees: avenues, open ground, forest outside the ring
const inRing=(X,Y)=>inPoly(RING.p,X,Y);
for(let n=0,k=0;k<9000&&n<1100;k++){const X=-190+rnd()*1060,Y=-60+rnd()*660;const inside=inRing(X,Y);if(railD(X,Y)<5||inBase(X,Y)||(Math.abs(X-425)<9&&Y<262&&(Y<22||Y>208))||(X<92&&Y>406&&Y<464)||ROADS.some(r=>distRoad(r,X,Y)<r.w/2+2.5))continue;
if(X>5&&X<795&&Y>5&&Y<590){if(inside&&rnd()<.55)continue;if(!free(X,Y,1.6,1.6,1))continue;if(RES.some(([a,b,c,d])=>X>a-3&&X<c+3&&Y>b-3&&Y<d+3))continue;wall(800-X-.35,Y-.35,800-X+.35,Y+.35,6)}else if(inWater(X,Y))continue;n++;tree(800-X,Y,6+rnd()*5)}
// dam, waterfalls and mountains
{const x=400;box(st,x,3.5,586,120,7,5,[.72,.72,.7]);box(st,x,7.4,586,124,.8,7,[.55,.56,.58]);for(let i=-55;i<=55;i+=11){box(st,x+i,4,583.2,2.4,8,1.6,[.62,.62,.6]);if(Math.abs(i)<30)box(water,x+i+5.5,3,583.4,5,6,.3,[.8,.92,1])}wall(338,583,462,590,8)}
const mount=[];
function peak(X,Y,r,h){const x=800-X,n=13,L=[0,.2,.42,.62,.8,1],ox=(rnd()-.5)*r*.4,oz=(rnd()-.5)*r*.3,pts=[];
for(let j=0;j<L.length;j++){const t=L[j],row=[];for(let i=0;i<n;i++){const a=i/n*6.2832,k=(1-t)*(.7+rnd()*.6)+(j&&j<5?.04*rnd():0);row.push([x+ox*t+Math.cos(a)*r*k,j==0?0:h*(t*t*.4+t*.6)*(j==5?1:.88+rnd()*.22),Y+oz*t+Math.sin(a)*r*k])}pts.push(row)}
for(let j=0;j<5;j++)for(let i=0;i<n;i++){const snow=h>55&&(j>=4||(j==3&&(i+j)%3)),col=snow?[.93,.95,1]:j==0?[.16,.34,.14]:j==1?(i%3?[.2,.36,.17]:[.36,.33,.27]):h<55?(j>2?[.38,.35,.29]:[.24,.36,.19]):[[.37,.34,.31],[.31,.29,.28],[.43,.39,.34]][(i+j*2)%3];
const a=pts[j][i],b=pts[j][(i+1)%n],c=pts[j+1][(i+1)%n],d=pts[j+1][i];tri3(mount,a,b,c,col);tri3(mount,a,c,d,col)}}
for(let X=-184;X<=880;X+=62){peak(X+rnd()*20,690+rnd()*40,55+rnd()*30,70+rnd()*55);peak(X+30,648+rnd()*12,32+rnd()*14,26+rnd()*20)}
for(let X=-20;X<=830;X+=34)if(X<280||X>520)peak(X,612+rnd()*10,20,10+rnd()*9);
for(const X of[322,398,476]){for(let j=0;j<6;j++){const a=630+j*3.2,b=630+(j+1)*3.2,w=4+((5-j)*.6);squad(water,[800-X-w,j*4.2+.2,a],[800-X+w,j*4.2+.2,a],[800-X+w*.8,(j+1)*4.2,b],[800-X-w*.8,(j+1)*4.2,b],j%2?[.82,.93,1]:[.68,.86,1])}disc(water,X,630,8,.2,[.85,.94,1],10,3)}
for(let k=0;k<500;k++){const X=-40+rnd()*880,Y=590+rnd()*48;if(!inWater(X,Y)&&!(X>314&&X<486&&Y>624))tree(800-X,Y,7+rnd()*6)}

// ----- safe houses: find clear plots before the city fills up -----
reserve(414,-24,436,20);reserve(414,210,436,252);reserve(30,406,92,464);
for(const[X0,Y0]of[[170,100],[215,330],[490,540],[715,120],[60,180]]){let done_=false;for(let r=0;r<130&&!done_;r+=2)for(let a=0;a<6.28&&!done_;a+=.5){const X=X0+Math.cos(a)*r,Y=Y0+Math.sin(a)*r;
if(free(X,Y,7.2,7.2,1)&&railD(X,Y)>11&&!SAFES.some(o=>Math.hypot(o.X-X,o.Y-Y)<90)){done_=true;reserve(X-8,Y-11,X+8,Y+8);SAFES.push({X,Y,x:800-X,z:Y})}}}
for(const q of SAFES){const{x,z}=q,C=[.16,.45,.26],D=[.1,.28,.17];flat(q.X,z,13,13,.13,[.25,.75,.4]);
for(const[dx,dz,w,d]of[[0,6.6,14,.8],[-6.6,0,.8,13],[6.6,0,.8,13]]){box(st,x+dx,2.6,z+dz,w,5.2,d,C);wall(x+dx-w/2,z+dz-d/2,x+dx+w/2,z+dz+d/2,5.2)}
for(const dz of[-6,0,6])box(st,x,5.4,z+dz,14.4,.35,.7,D);box(st,x,6.4,z-6.3,9,1.7,.3,[.95,.95,.95]);box(st,x,6.4,z-6.5,7.4,.9,.15,[.1,.7,.3]);
BOXES.push([x-7,z-7,14,14,[.25,.85,.45]])}

// ----- tunnel -----
{const{x,hw,z0,z1,D}=TUN,CON=[.55,.55,.57],DK=[.24,.25,.28];
for(let z=z0;z<z1-.01;z+=2){const e=Math.min(z1,z+2),y0=tunY(z)+.05,y1=tunY(e)+.05;
squad(st,[x-hw,y0,z],[x+hw,y0,z],[x+hw,y1,e],[x-hw,y1,e],[.2,.21,.24]);
for(const s of[-1,1]){const top=tunOpen((z+e)/2)?0:-2;squad(st,[x+s*hw,y0,z],[x+s*hw,y1,e],[x+s*hw,top,e],[x+s*hw,top,z],CON);
squad(st,[x+s*(hw-.04),y0+1,z],[x+s*(hw-.04),y1+1,e],[x+s*(hw-.04),y1+1.3,e],[x+s*(hw-.04),y0+1.3,z],[.95,.75,.15])}
if(z%8<4&&z>TUN.a&&z<TUN.b)box(st,x,-D+.09,z+1,.25,.02,3,[.95,.9,.6])}
squad(st,[x-hw,-2.6,TUN.a],[x+hw,-2.6,TUN.a],[x+hw,-2.6,TUN.b],[x-hw,-2.6,TUN.b],DK);
for(let z=TUN.a+6;z<TUN.b;z+=12)for(const s of[-3,3])box(st,x+s,-2.65,z,.5,.1,3.4,[1,.97,.75]);
for(const[z,dir]of[[TUN.a,-1],[TUN.b,1]]){box(st,x,-2.3,z,hw*2,.6,.5,[.95,.75,.15]);box(st,x,1.1,z,hw*2+1.6,1.4,.8,CON);box(st,x,1.1,z+dir*.45,6,.8,.1,[.1,.25,.6]);wall(x-hw-.8,z-.4,x+hw+.8,z+.4,2)}
// guard walls around the two open trenches
for(const[a,b]of[[z0+5,TUN.a],[TUN.b,z1-5]])for(const s of[-1,1]){box(st,x+s*(hw+.5),.55,(a+b)/2,.7,1.1,b-a,CON);wall(x+s*(hw+.5)-.35,a,x+s*(hw+.5)+.35,b,1.1)}}

// ----- railway track: ballast, sleepers, two rails, bridges over water -----
const XINGS=[];
RAILS.forEach((L,li)=>{const P3=(q,off,y)=>[800-q.X+off*q.dY,y,q.Y+off*q.dX];
for(let s=0;s<L.len-.01;s+=3){const a=at(L,s),b=at(L,Math.min(L.len,s+3));const wet=inWater(a.X,a.Y);
squad(st,P3(a,-2.4,.14),P3(b,-2.4,.14),P3(b,2.4,.14),P3(a,2.4,.14),wet?[.5,.5,.52]:[.45,.4,.36]);
for(const o of[-1.25,1.25])squad(st,P3(a,o-.14,.36),P3(b,o-.14,.36),P3(b,o+.14,.36),P3(a,o+.14,.36),[.78,.8,.84]);
if(wet)for(const o of[-2.6,2.6]){squad(st,P3(a,o,0),P3(b,o,0),P3(b,o,1.2),P3(a,o,1.2),[.7,.3,.22]);if(s%12<3){const p=P3(a,o,0);box(st,p[0],1.6,p[2],.35,3.2,.35,[.7,.3,.22])}}}
for(let s=0;s<L.len;s+=1.6){const q=at(L,s);rbox(st,800-q.X,.22,q.Y,3.8,.1,.55,Math.atan2(-q.dX,q.dY),[.3,.2,.13])}
if(!L.closed&&li!=1)for(const s of[0,L.len]){const q=at(L,s);rbox(st,800-q.X,1,q.Y,4,1.4,.8,Math.atan2(-q.dX,q.dY),[.85,.15,.1])}
// level crossings
for(const r of ROADS){if(r.park)continue;for(let i=1;i<L.p.length;i++)for(let j=1;j<r.p.length;j++){const[x1,y1]=L.p[i-1],[x2,y2]=L.p[i],[x3,y3]=r.p[j-1],[x4,y4]=r.p[j],den=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3);if(Math.abs(den)<1e-6)continue;
const t=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/den,u=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/den;if(t<0||t>=1||u<0||u>=1)continue;const X=x1+(x2-x1)*t,Y=y1+(y2-y1)*t;
if(XINGS.some(q=>Math.hypot(q.X-X,q.Y-Y)<6))continue;const l=Math.hypot(x4-x3,y4-y3),dx=(x4-x3)/l,dy=(y4-y3)/l;
XINGS.push({X,Y,x:800-X,z:Y,line:li,s:L.cum[i-1]+t*(L.cum[i]-L.cum[i-1]),dx:-dx,dz:dy,w:r.w,yaw:Math.atan2(-dx,dy)})}}});
for(const q of XINGS){rbox(st,q.x,.3,q.z,q.w,.12,5.2,q.yaw,[.3,.3,.33]);for(const e of[-1,1]){const px=q.x+q.dx*e*5+(-q.dz)*e*(q.w/2+.6),pz=q.z+q.dz*e*5+q.dx*e*(q.w/2+.6);q['p'+(e<0?0:1)]=[px,pz];box(st,px,1.3,pz,.35,2.6,.35,[.9,.9,.9]);box(st,px,2.8,pz,.9,.5,.5,[.1,.1,.1]);wall(px-.2,pz-.2,px+.2,pz+.2,2.6)}}
// station platforms
for(const q of STATIONS){if(!q.side&&q.l==0){}const p=at(RAILS[q.l],q.s),off=q.side||1,nx=off*-p.dY,ny=off*p.dX,X=p.X+(q.l==1?-7:nx*6),Y=p.Y+(q.l==1?0:ny*6),vert=Math.abs(p.dY)>.5;
if(q.l==0){const w=vert?5:46,d=vert?46:5;flat(X,Y,w,d,.5,[.72,.7,.66]);for(let k=-18;k<=18;k+=12){const u=X+(vert?0:k),v=Y+(vert?k:0);box(st,800-u,2.6,v,.35,4.2,.35,GREY)}box(st,800-X,4.9,Y,w+.6,.35,d+.6,[.55,.16,.14]);
box(st,800-X,5.8,Y,vert?.4:14,1.3,vert?14:.4,[.95,.8,.15])}
BOXES.push([800-X-(vert?3:23),Y-(vert?23:3),vert?6:46,vert?46:6,[.9,.6,.2]])}

// ----- army base -----
{const OL=[.3,.36,.2],OD=[.22,.27,.15],SA=[.66,.58,.42];const{X0,X1,Y0,Y1}=BASE;
flat((X0+X1)/2,(Y0+Y1)/2,X1-X0,Y1-Y0,.02,[.56,.5,.36]);
const fence=(x0,y0,x1,y1)=>{const hor=y0==y1,len=hor?x1-x0:y1-y0;solidBox((x0+x1)/2,(y0+y1)/2,hor?len:.5,hor?.5:len,0,2.2,OD);for(let k=0;k<=len;k+=8)box(st,800-(hor?x0+k:x0),1.6,hor?y0:y0+k,.6,3.2,.6,SA)};
fence(X0,Y0,X1,Y0);fence(X0,Y1,X1,Y1);fence(X0,Y0,X0,Y1);fence(X1,Y0,X1,290);fence(X1,310,X1,Y1);
for(const y of[289,311]){solidBox(X1,y,2,2,0,5,OL)}box(st,800-X1,5.4,300,.8,1.4,24,OD);box(st,800-X1-.45,5.4,300,.1,.8,18,[.95,.85,.3]);
// runway for the fighter jet
flat(-106,305,14,136,.1,[.2,.21,.24]);for(let y=245;y<370;y+=12)flat(-106,y,.6,6,.13,WHT);
// barracks, hangar, towers, flag, helipad, sandbags
for(const X of[-62,-42,-22]){solidBox(X,362,15,18,.1,5,OL);box(st,800-X,5.7,362,16,1.2,19,OD);for(const k of[-4,4])box(st,800-X+k,2.4,352.9,3,1.6,.15,[.15,.2,.25])}
solidBox(-84,360,16,22,.1,8,[.45,.47,.4]);box(st,884,8.6,360,18,1.2,24,OD);
for(const[X,Y]of[[X0+4,Y0+4],[X1-4,Y0+4],[X0+4,Y1-4],[X1-4,Y1-4]]){for(const a of[-1.4,1.4])for(const b of[-1.4,1.4])box(st,800-X+a,4,Y+b,.3,8,.3,SA);box(st,800-X,8.8,Y,4.4,1.8,4.4,OL);box(st,800-X,11,Y,5,.4,5,OD);wall(800-X-1.6,Y-1.6,800-X+1.6,Y+1.6,9)}
box(st,840,6,318,.3,12,.3,GREY);for(const[y,c]of[[11.6,[1,.55,.1]],[10.8,WHT],[10,[.1,.55,.2]]])box(st,838,y,318,3.6,.8,.15,c);
disc(st,-70,256,11,.12,[.3,.3,.33]);ringStrip(st,-70,256,8,9,.14,WHT);flat(-70,256,1.2,9,.15,WHT);flat(-67,256,1.2,9,.15,WHT);flat(-68.5,256,4,1.2,.15,WHT);
for(const[X,Y]of[[-18,282],[-18,318],[-50,336],[-85,285]])for(let k=0;k<4;k++)solidBox(X,Y+k*1.6-2.4,1.8,1.4,0,1.2,SA);
BOXES.push([800-X1,Y0,X1-X0,Y1-Y0,[.45,.5,.28]])}

window.__nb=NB;
// ===== sea, island, sea bridge, port =====
RAILS.push({p:[[690,175],[1560,175]],cum:[0,870],len:870,closed:false,H:0});
STATIONS.push({n:'Sea Link Main',l:2,X:750,Y:175,side:0},{n:'Island Central',l:2,X:1500,Y:175,side:0});
poly(water,[[866,-300],[1850,-300],[1850,700],[866,700]],.03,[.05,.38,.62]);
shore(ISLE,.04,[.9,.8,.55],14);poly(st,ISLE,.05,[.36,.6,.3]);
flat(1005,175,310,8,.12,[.5,.5,.52]);flat(1125,175,870,4.8,.13,[.45,.4,.36]);
for(const o of[-1.25,1.25])flat(1125,175+o,870,.28,.36,[.78,.8,.84]);
for(let X=696;X<1560;X+=3)flat(X,175,.55,3.8,.22,[.3,.2,.13]);
for(let X=866;X<=1150;X+=12)for(const e of[-4,4]){box(st,800-X,3,175+e,.4,6,.4,RED);box(st,800-X-6,6,175+e,12,.4,.4,RED);box(st,800-X,.6,175+e*1.2,2,1.2,2,GREY);if(e>0)box(st,800-X,6,175,.3,.3,8,RED)}
for(const X of[750,1500]){flat(X,181,46,5,.5,[.72,.7,.66]);for(const k of[-18,0,18])box(st,800-X-k,2.8,183,.35,4.6,.35,GREY);box(st,800-X,5.4,181.5,46,.4,6,[.9,.6,.2])}
const H_=(X,Y,w,d,h,c)=>solidBox(X,Y,w,d,.05,h,c);
H_(1240,295,40,24,12,[.93,.94,.95]);box(st,800-1240,14,295,3,3,.5,RED);
H_(1520,300,46,46,.4,[.85,.82,.75]);H_(1520,300,24,24,12,WHT);for(const[w,y]of[[17,12],[14,15],[10,18],[5,20.5],[1,23]])box(st,800-1520,y+1.5,300,w,3,w,WHT);for(const i of[-1,1])for(const j of[-1,1])H_(1520+i*20,300+j*20,2,2,19,WHT);
ringStrip(st,1390,420,14,22,.2,[.85,.85,.9]);disc(st,1390,420,14,.15,[.2,.65,.25]);
for(let i=0;i<16;i++){const a=i*.393;H_(1390+Math.cos(a)*23,420+Math.sin(a)*23,5,5,5,[.8,.3,.3])}
flat(1530,420,60,70,.07,[.55,.42,.22]);for(let Y=385;Y<460;Y+=8)flat(1530,Y,56,3,.09,[.3,.65,.2]);
flat(1380,60,260,16,.09,[.25,.26,.3]);for(let X=1260;X<1500;X+=20)flat(X,60,9,.7,.11,WHT);
// streets lined with towers downtown and houses elsewhere
{const keep=[[1364,394,1416,446],[1496,382,1564,458],[1214,277,1266,313]];
for(const r of ROADS){if(r.p[0][0]<1180||r.fly)continue;for(let q_=10;q_<r.len;q_+=21)for(const e of[-1,1]){const q=at(r,q_),nx=-q.dY*e,ny=q.dX*e,o=r.w/2+11,X=q.X+nx*o,Y=q.Y+ny*o,down=X>1310&&X<1450&&Y>110&&Y<340;
if(!inPoly(ISLE,X,Y)||Math.abs(Y-175)<14||Math.abs(Y-355)<17||Y<80||Y>492||wallAt(800-X,Y,9)||keep.some(([a,b,c,d])=>X>a-8&&X<c+8&&Y>b-8&&Y<d+8)||ROADS.some(v=>distRoad(v,X,Y)<v.w/2+8.5))continue;
if(down)tower(X,Y,12,12,14+rnd()*30,[[.3,.45,.62],[.62,.5,.42],[.35,.55,.55]][rnd()*3|0]);else bld(['b_a','b_c','b_f','h_c','h_c'][rnd()*5|0],800-X,Y,Math.round(Math.atan2(nx,-ny)/1.5708)*1.5708,12)}}}
// port: quay, containers, cranes, ship
flat(1375,515,240,50,.3,[.6,.6,.58]);
for(let X=1280;X<1440;X+=14)for(let k=0;k<1+(rnd()*3|0);k++)solidBox(X,505,11,5,.3+k*4,3.8,[[.8,.25,.2],[.15,.4,.7],[.9,.65,.15]][rnd()*3|0]);
for(const X of[1300,1380,1460]){for(const e of[-5,5])solidBox(X+e,532,1.2,1.2,0,18,[.95,.7,.1]);box(st,800-X,18.6,543,13,1.4,34,[.95,.7,.1])}
H_(1360,580,90,18,5,[.25,.08,.08]);box(st,800-1330,9,580,14,8,14,WHT);
for(let i=0;i<260;i++){const X=1165+rnd()*465,Y=35+rnd()*500;if(inPoly(ISLE,X,Y)&&Math.abs(Y-60)>16&&Math.abs(Y-175)>10&&Math.abs(Y-355)>14&&!wallAt(800-X,Y,6)&&!ROADS.some(r=>distRoad(r,X,Y)<r.w/2+4)&&!(X>1250&&X<1470&&Y>385))tree(800-X,Y)}
const world=buf(st),waterM=buf(water),mountM=buf(mount),
chunks=[...new Set([...Object.keys(CH),...Object.keys(CHL)])].map(k=>{const[i,j]=k.split(',');return{x:i*80+40,z:j*80+40,m:buf(CH[k]||[]),l:buf(CHL[k]||[])}});
st.length=water.length=mount.length=0;for(const k in CH)delete CH[k];for(const k in CHL)delete CHL[k];
function hitWall(x,z,r,h=0){if(x<-900||x>960||z<-50||z>582)return true;
{const dx=Math.abs(x-TUN.x),inZ=z>TUN.z0&&z<TUN.z1,fit=TUN.hw-Math.min(r,1.8);if(h<-.5)return!(inZ&&dx<=fit)&&!(dx<=fit&&Math.abs(h)<1.3);
if(inZ&&tunOpen(z)&&dx<TUN.hw+r){if(dx<=fit&&Math.abs(tunY(z)-h)<=1.3)return false;if(tunY(z)<-.8)return true}}if(h>1.3){if(!deckAt(x,z,r,h))return true}else if(inWater(800-x,z)&&!overDeck(x,z)&&railD(800-x,z)>2.6)return true;return wallAt(x,z,r,h)}
function move(e,dx,dz,r){let hit=false,h=e.h||0;if(!hitWall(e.x+dx,e.z,r,h)){e.x+=dx;e.h=h=surface(e.x,e.z,h)}else hit=true;if(!hitWall(e.x,e.z+dz,r,h)){e.z+=dz;e.h=surface(e.x,e.z,h)}else hit=true;return hit}
const sight=(a,b)=>{if((a.h||0)<-3&&(b.h||0)<-3)return true;const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/1.5);if(Math.abs((a.h||0)-(b.h||0))>4)return false;for(let i=1;i<n;i++)if(wallAt(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,0,(a.h||0)+1.2))return false;return true};
// random clear point on a ground road, optionally within [lo,hi] of a position
function roadPt(o,lo=0,hi=1e9,walk){for(let k=0;k<200;k++){const r=ROADS[Math.random()*ROADS.length|0],q=at(r,Math.random()*r.len),side=Math.random()<.5?1:-1,off=walk?r.w/2+1.2:0,X=q.X-q.dY*off*side,Y=q.Y+q.dX*off*side,x=800-X,z=Y;
if(overDeck(x,z)||hitWall(x,z,.7))continue;if(walk&&r.hw)continue;if(o){const d=Math.hypot(x-o.x,z-o.z);if(d<lo||d>hi)continue}return{x,z,h:0,ax:-q.dX,az:q.dY}}return{x:400,z:200,ax:1,az:0}}

// ---- state ----
const GUNS=[{n:'Pistol',dmg:35,rate:.4,range:35,price:0,pack:40},{n:'SMG',dmg:20,rate:.11,range:32,price:3000,pack:120},{n:'Shotgun',dmg:100,rate:.85,range:18,price:5000,pack:20},{n:'AK Rifle',dmg:34,rate:.13,range:45,price:8000,pack:90},
{n:'Sniper',dmg:400,rate:1.4,range:90,price:12000,pack:10},{n:'Rocket launcher',dmg:300,rate:1.6,range:55,price:20000,pack:5},{n:'Bat',dmg:45,rate:.5,range:3,price:500,pack:0,melee:1},
{n:'Revolver',dmg:70,rate:.55,range:40,price:4000,pack:36},{n:'Machine Gun',dmg:26,rate:.07,range:48,price:15000,pack:200},{n:'Grenade Launcher',dmg:260,rate:1.1,range:34,price:18000,pack:8,type:'grenade'},
{n:'Flamethrower',dmg:14,rate:.07,range:11,price:14000,pack:150,type:'flame'},{n:'Katana',dmg:90,rate:.55,range:3.4,price:2500,pack:0,melee:1},{n:'Laser Rifle',dmg:160,rate:.45,range:80,price:25000,pack:40,type:'laser'}];
let save={money:1000,own:[1,0,0],ammo:[80,0,0],mis:0,look:{shirt:0,pant:0,skin:0,hair:0,ride:0,model:0,hero:0},set:{sound:1,music:1,blood:1,aim:1,sens:2,gfx:1},layout:{},reward:{t:0,n:0}};
try{const s=JSON.parse(localStorage.getItem('sagar')||'null');if(s&&s.own)save={...save,...s,look:{...save.look,...s.look},set:{...save.set,...s.set}}}catch(e){}
for(let i=0;i<GUNS.length;i++){save.own[i]|=0;save.ammo[i]|=0}
const persist=()=>{try{localStorage.setItem('sagar',JSON.stringify(save))}catch(e){}};
const P={x:400,z:192,h:0,yaw:0,hp:100,armor:0,walk:0,car:null,gun:0,cool:0,y:0,vy:0,sit:false,kick:0};
let camYaw=0,camHold=0,wanted=0,calm=0,paused=true,dead=0,msgT=0,mis=null,shots=[],time=0,screen='load',drops=[],pools=[],running=false,brake={},lastHit=-99,rockets=[],way=null;
const say=(t,s=2)=>{$('msg').textContent=t;msgT=s};
const rr=(a,b)=>a+Math.random()*(b-a);
let ac;function bang(v){if(!ac||v<.02||!save.set.sound)return;const n=ac.sampleRate*.12|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(ac.destination);s.start()}

// ---- sound: BGM (slowed track) + synthesised character and vehicle sounds ----
const bgm=new Audio('assets/audio/bgm.mp3');bgm.loop=true;bgm.preload='auto';bgm.volume=0;
let au,nz,hornT=0,aiHornT=0,hurtT=0,screamT=0,crashT=0,stepI=0,wasAir=false,fade=0;
function musicTick(){const m=save.set.music,want=m&&save.set.sound&&!document.hidden;
if(!want){if(!bgm.paused)bgm.pause();return}
const rate=m==2?1/.85:1;if(bgm.playbackRate!=rate){bgm.preservesPitch=bgm.webkitPreservesPitch=false;bgm.playbackRate=rate}
fade=Math.min(1,fade+.03);bgm.volume=fade*(wanted?.22:!paused&&P.car?.3:.4);
if(bgm.paused&&au)bgm.play().catch(()=>{})}
function initAudio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
if(bgm.paused&&save.set.music&&save.set.sound)bgm.play().catch(()=>{});if(au)return;
const out=ac.createDynamicsCompressor();out.connect(ac.destination);const bus=ac.createGain();bus.connect(out);
nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const osc=(type,dest)=>{const o=ac.createOscillator();o.type=type;o.connect(dest);o.start();return o};
const gain=(v,dest)=>{const g=ac.createGain();g.gain.value=v;g.connect(dest);return g};
const filt=(type,f,q,dest)=>{const x=ac.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;x.connect(dest);return x};
// engine: two oscillators -> low-pass -> "putter" tremolo -> volume
const engine=()=>{const g=gain(0,bus),am=gain(1,g),lp=filt('lowpass',600,1,am),a=osc('sawtooth',lp),b=osc('square',gain(.5,lp)),depth=ac.createGain();depth.gain.value=0;depth.connect(am.gain);const lfo=osc('sine',depth);return{g,lp,a,b,lfo,depth}};
const sir=gain(0,bus),skid=gain(0,bus),ns=ac.createBufferSource();ns.buffer=nz;ns.loop=true;ns.connect(filt('bandpass',1900,7,skid));ns.start();
au={out:bus,me:engine(),other:engine(),sirG:sir,sir:osc('square',filt('lowpass',1800,1,sir)),skid};setInterval(audioTick,50)}catch(e){}}
const live=()=>au&&save.set.sound&&!document.hidden;
function note(f,t,d,v,type='triangle'){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(au.out);o.start(t);o.stop(t+d)}
function hiss(dur,vol,type,f,when=0,to){if(!live()||vol<.005)return;const t=ac.currentTime+when,s=ac.createBufferSource(),x=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;x.type=type;x.frequency.setValueAtTime(f,t);if(to)x.frequency.exponentialRampToValueAtTime(to,t+dur);
g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur*.3));g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(x);x.connect(g);g.connect(au.out);s.start(t,Math.random()*.4);s.stop(t+dur+.02)}
function thump(f,dur,vol,when=0){if(!live())return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,f*.35),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(au.out);o.start(t);o.stop(t+dur)}
// voice: buzzy source shaped by two vowel formants
function voice(f0,f1,dur,vol,vowel=[700,1150],when=0){if(!live()||vol<.01)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(au.out);
for(const f of vowel){const x=ac.createBiquadFilter();x.type='bandpass';x.frequency.value=f;x.Q.value=6;o.connect(x);x.connect(g)}o.start(t);o.stop(t+dur+.02)}
const near=(x,z,r=40)=>Math.max(0,1-Math.hypot(x-P.x,z-P.z)/r);
const myPitch=()=>HEROES[save.look.hero][2]=='f'?1.7:1;
const sfx={
step(run){const grass=!P.h&&!ROADS.some(r=>distRoad(r,800-P.x,P.z)<r.w/2+2.5);grass?hiss(.11,run?.22:.14,'lowpass',900):(hiss(.05,run?.2:.12,'bandpass',1700),thump(120,.07,run?.22:.14))},
jump(){const p=myPitch();voice(150*p,230*p,.17,.45,[500,900]);hiss(.15,.1,'highpass',1200)},
land(){thump(100,.14,.5);hiss(.1,.25,'lowpass',700)},
sit(){hiss(.28,.14,'lowpass',1400,0,400);thump(90,.1,.2,.18)},
kick(){const p=myPitch();hiss(.18,.3,'bandpass',500,0,2200);voice(190*p,140*p,.14,.45,[750,1200])},
punch(){thump(160,.12,.6);hiss(.07,.35,'lowpass',1800)},
hurt(){if(time<hurtT)return;hurtT=time+.5;const p=myPitch();voice(210*p,120*p,.22,.55,[650,1050])},
die(){const p=myPitch();voice(220*p,70*p,.9,.6,[600,950]);thump(70,.3,.6,.7)},
npcDie(x,z){voice(rr(150,200),70,.55,.5*near(x,z,45),[620,1000])},
npcHit(x,z){voice(rr(190,260),130,.18,.45*near(x,z),[700,1100])},
scream(x,z){if(time<screamT)return;screamT=time+.9;const f=rr(380,520);voice(f,f*1.35,.45,.3*near(x,z,45),[900,1500])},
door(){thump(130,.13,.55);hiss(.06,.3,'lowpass',2500);thump(90,.1,.3,.09)},
start(k){const low=k>.5;for(let i=0;i<5;i++){thump(low?70:110,.09,.3,.18+i*.09);hiss(.06,.14,'bandpass',low?500:900,.18+i*.09)}},
crash(v){if(time<crashT)return;crashT=time+.35;const a=Math.min(1,v/25);thump(90,.3,.3+a*.6);hiss(.28,.2+a*.5,'lowpass',2600,0,300);if(a>.45)hiss(.35,.18,'highpass',3500,.03)},
brakeAir(){hiss(.5,.2,'highpass',2500,0,1200)},
horn(heavy,vol=1){const f=heavy?[196,247]:[415,520],t=ac.currentTime;for(const x of f)note(x,t,heavy?.6:.35,.09*vol,'square')}};
const vType=c=>{if(c.bike)return'bike';if(c.vt)return c.vt=='train'?'heavy':'sport';if(/Tank|APC|Army Truck/.test(MODELS[c.kind].n))return'heavy';const n=MODELS[c.kind].n;return/Bus|Truck|truck|Tanker|JCB|Tractor/.test(n)?'heavy':n=='Auto'?'auto':/Race|Sports/.test(n)?'sport':'car'};
//           idle Hz, Hz per m/s, filter, putter rate, putter depth
const ENG={car:[48,4.2,520,0,0],sport:[62,6.5,900,0,0],bike:[72,6,1100,22,.35],auto:[55,3.8,800,14,.55],heavy:[34,2.6,330,11,.45]};
function setEngine(e,c,vol,now){const set=(p,v)=>p.setTargetAtTime(v,now,.07);if(!c){set(e.g.gain,0);return}
const k=ENG[vType(c)],v=c.v===undefined||c.ai?9:Math.abs(c.v),gear=Math.min(4,v/8|0),rev=v<1?0:(v-gear*8)*.75+gear*3.2,f=k[0]+rev*k[1];
set(e.a.frequency,f);set(e.b.frequency,f*.503);set(e.lp.frequency,k[2]+v*28);set(e.lfo.frequency,k[3]+v*.5);set(e.depth.gain,k[4]*Math.max(.3,1-v/30));set(e.g.gain,vol*(1+Math.min(1,v/30)*.5))}
function horn(){if(!live()||paused||time<aiHornT)return;aiHornT=time+2.5;sfx.horn(false,.55)}
function myHorn(){if(!P.car||!live()||time<hornT)return;hornT=time+.3;sfx.horn(vType(P.car)=='heavy');
for(const n of npcs)if(n.type=='civ'&&!n.dead&&Math.hypot(n.x-P.x,n.z-P.z)<14)n.flee=1.2}
function jingle(){if(live())[523,659,784,1047].forEach((f,i)=>note(f,ac.currentTime+i*.11,.3,.12))}
function audioTick(){const now=ac.currentTime,set=(p,v)=>p.setTargetAtTime(v,now,.08);
set(au.out.gain,live()?1:0);
const c=!paused&&!dead&&P.car;setEngine(au.me,c,.09,now);
let best=null,bd=30;if(!paused)for(const o of cars)if(o.ai&&o!==P.car){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;best=o}}
setEngine(au.other,best,.055*(1-bd/30),now);
set(au.sir.frequency,Math.floor(now*2)%2?620:880);set(au.sirG.gain,!paused&&wanted>=2?.03:0);
const braking=c&&!c.bike&&(((brake.rev||keys.KeyS)&&c.v>9)||(Math.abs(c.v)>19&&(brake.left||brake.right||keys.KeyA||keys.KeyD)));
set(au.skid.gain,braking?.11:0);
if(c&&c.v<-1&&vType(c)=='heavy'&&!(Math.floor(now*20)%14))note(1100,now,.2,.07,'square')}
setInterval(musicTick,100);document.addEventListener('visibilitychange',musicTick);
addEventListener('pointerdown',initAudio);addEventListener('keydown',initAudio);


const npcs=[];
const SKIN_POOL=[[.87,.65,.5],[.95,.77,.62],[.68,.47,.32],[.45,.3,.2]],HAIR_POOL=[[.15,.1,.08],[.45,.26,.1],[.08,.08,.09]];
function npc(type,x,z,extra){const n=Object.assign({type,x,z,h:0,v:Math.random()*3|0,yaw:rr(0,6.3),hp:type=='cop'?80:type=='boss'?400:60,walk:0,cool:rr(.5,1.5),dead:0,dir:Math.random()<.5?1:-1,ax:0,az:1,flee:0,
skin:SKIN_POOL[Math.random()*4|0],hair:HAIR_POOL[Math.random()*3|0],shirt:type=='soldier'?[.25,.34,.15]:type=='cop'?[.13,.2,.5]:type=='gang'?[.75,.12,.14]:type=='boss'?[.1,.1,.1]:[rr(.2,.95),rr(.2,.95),rr(.2,.95)]},extra);npcs.push(n);return n}
const HIDE=[[124,278],[46,96],[250,578]].map(([X,Y])=>PX(X,Y));
function civ(near){const p=roadPt(P,near?6:55,near?90:130,true);npc('civ',p.x,p.z,{ax:p.ax,az:p.az})}
for(let i=0;i<30;i++)civ(true);
function gang(h,type='gang'){const c=HIDE[h];let x,z,k=0;do{x=c.x+rr(-15,15);z=c.z+rr(-13,13)}while(k++<200&&hitWall(x,z,.8));return npc(type,x,z,{home:h})}
HIDE.forEach((_,h)=>{for(let k=0;k<4;k++)gang(h)});
const cars=[];const PAINT=[[.8,.15,.15],[.15,.6,.25],[.9,.9,.92],[.15,.35,.8],[.95,.7,.1]];
const CS=1.85;
const MODELS=[['Sedan','c_sedan',28,24],['Sports','c_sports',40,34],['SUV','c_suv',27,22],['Hatchback','c_hatch',30,27],['Luxury SUV','c_lux',31,25],['Taxi','c_taxi',28,24],['Auto',0,17,16],['Truck','c_truck',21,13],['Van','c_van',23,17],['Ambulance','c_amb',30,22],['Fire truck','c_fire',20,12],['Race car','c_race',46,40]]
.map(([n,k,v,a])=>k?{n,k,v,a,l:M[k].d*CS,w:M[k].w*CS,h:M[k].h*CS}:{n,v,a,l:3,w:1.8,h:2.3});

// ---- Indian vehicles: ek gaadi = ek mesh = ek draw call ----
let FW=[];
function vmesh(t,L,W,H,C,C2){FW=[];const o=[],K=[.07,.07,.08],G=[.16,.25,.36],S=[.78,.8,.83],Y=[1,.95,.7],R=[.85,.05,.05];
const B=(x,y,z,w,h,d,c)=>box(o,x,y,z,w,h,d,c);
const Wl=(x,y,z,r,w,c)=>{for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283,A=[Math.sin(a),Math.cos(a)],E=[Math.sin(b),Math.cos(b)],P=(v,sx,k)=>[x+sx*w/2,y+v[1]*r*k,z+v[0]*r*k];
squad(o,P(A,-1,1),P(E,-1,1),P(E,1,1),P(A,1,1),K);for(const e of[-1,1]){const n=[e,0,0];for(const[p,q,m,col]of[[A,E,1,K],[A,E,.55,c||S]]){const X=m<1?.01*e:0;o.push(x+e*w/2+X,y,z,...n,...col);for(const v of[P(p,e,m),P(q,e,m)])o.push(v[0]+X,v[1],v[2],...n,...col)}}}};
const steer=(x,y,z,fn)=>{const n=o.length;fn();const p=o.splice(n);for(let i=0;i<p.length;i+=9){p[i]-=x;p[i+1]-=y;p[i+2]-=z}FW.push({x,y,z,m:buf(p)})};
const wheels=(zs,r,w)=>{for(const z of zs)for(const e of[-1,1]){const x=e*(W/2-w/2+.03),f=()=>Wl(x,r,z,r,w);z==zs[0]?steer(x,r,z,f):f()}};
const lamps=(y,w)=>{for(const e of[-1,1]){B(e*w,y,L/2,.4,.22,.08,Y);B(e*w,y,-L/2,.35,.22,.08,R)}};
const Q=(p,c,m)=>{const u=[0,1,2].map(i=>p[2][i]-p[0][i]),v=[0,1,2].map(i=>p[3][i]-p[1][i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;
const out=[0,1,2].reduce((t,i)=>t+n[i]*((p[0][i]+p[2][i])/2-m[i]),0)<0?-1:1;n=n.map(x=>x*out/l);for(const i of[0,1,2,0,2,3])o.push(...p[i],...n,...c)};
const loft=(S,c)=>{const ring=([z,y0,y1,a,b])=>[[-a,y0,z],[a,y0,z],[b,y1,z],[-b,y1,z]],mid=(a,b)=>[0,(a[1]+a[2]+b[1]+b[2])/4,(a[0]+b[0])/2];
for(let i=1;i<S.length;i++){const A=ring(S[i-1]),Z=ring(S[i]),m=mid(S[i-1],S[i]);for(let k=0;k<4;k++){const j=(k+1)%4;Q([A[k],A[j],Z[j],Z[k]],c,m)}}
for(const[e,f]of[[0,1],[S.length-1,S.length-2]])Q(ring(S[e]),c,mid(S[e],S[f]))};
const F=L/2;
if(t=='hatch'||t=='sedan'||t=='suv'||t=='thar'){const tall=t=='suv'||t=='thar',r=tall?.55:.44,y0=r*.75,belt=y0+H*.33,w=W/2,box_=t=='thar';
loft([[-F,y0+.2,belt-.08,w*.86,w*.82],[-F+.3,y0,belt+.06,w*.98,w*.93],[0,y0,belt+.04,w,w*.95],[F*.55,y0,belt-.06,w*.99,w*.93],[F-.25,y0,belt-.22,w*.96,w*.86],[F,y0+.18,belt-.32,w*.82,w*.72]],C);
const rb=t=='sedan'?-F*.66:-F+.15,rt=t=='sedan'?-F*.36:t=='hatch'?-F+.55:-F+.28,fb=box_?F*.24:F*.45,ft=box_?F*.16:F*.1,rc=C2||C;
loft([[rb,belt,belt+.02,w*.92,w*.9],[rt,belt,H-.06,w*.92,w*.74],[ft,belt,H-.06,w*.92,w*.74],[fb,belt-.08,belt-.04,w*.9,w*.88]],G);
loft([[rt-.04,H-.08,H,w*.75,w*.68],[(rt+ft)/2,H-.08,H+.07,w*.77,w*.7],[ft+.04,H-.08,H,w*.75,w*.68]],rc);
for(const e of[-1,1]){for(const z of[rt,(rt+ft)/2])B(e*w*.83,(belt+H)/2,z,.08,H-belt-.05,.15,rc);
B(e*(w+.14),belt+.14,fb-.25,.3,.2,.16,C);B(e*w*.99,belt-.17,.15,.05,.06,.28,S);B(e*w*.99,belt-.17,-.75,.05,.06,.28,S);B(e*w*.96,y0+.08,0,.1,.18,L*.5,K);
B(e*w*.56,belt-.32,F-.02,W*.2,.17,.1,Y);B(e*w*.6,belt-.14,-F,W*.18,.24,.1,R);
for(const z of[F-r-.3,-F+r+.3]){const f=()=>{Wl(e*(w-.17),r,z,r*1.17,.3,K);Wl(e*(w-.12),r,z,r,.34);for(let i=0;i<3;i++){const g=i*1.047;for(let k=-2;k<=2;k++)if(k)B(e*(w+.065),r+Math.cos(g)*k*r*.2,z+Math.sin(g)*k*r*.2,.02,.07,.07,S)}};z>0?steer(e*(w-.12),r,z,f):f()}}
for(let i=0;i<3;i++)B(0,belt-.42+i*.11,F,W*.36,.05,.05,i==1?S:K);B(0,y0+.14,F,W*.74,.22,.1,K);B(0,y0+.2,-F,W*.8,.3,.12,K);B(0,y0+.24,F+.07,.6,.17,.02,[1,1,1]);B(0,belt-.3,-F-.06,.6,.17,.02,[1,.85,.1]);
if(box_){Wl(0,belt,-F-.2,.48,.3);for(let i=-3;i<4;i++)B(i*.12,belt-.3,F+.03,.05,.34,.03,S)}}
else if(t=='bus'){B(0,.55+H*.2,0,W,H*.4,L,C);B(0,H*.72,0,W*.97,H*.28,L-.1,G);B(0,H*.93,0,W,H*.14,L,C);for(let z=-F+.1;z<=F;z+=(L-.2)/6)B(0,H*.72,z,W,H*.28,.14,C);
B(0,.55+H*.28,0,W+.03,.18,L-.3,C2);B(W/2+.02,H*.42,F-1.3,.04,H*.62,.9,K);B(0,H*.93,F+.01,W*.7,.3,.04,K);lamps(.85,W*.36);loft([[F,.55,H*.55,W/2,W/2],[F+.3,.7,H*.45,W*.46,W*.45]],C);loft([[F,H*.55,H*.9,W*.48,W*.47],[F+.18,H*.55,H*.6,W*.45,W*.44]],G);for(const e of[-1,1]){B(e*(W/2+.2),H*.68,F,.1,.55,.18,K);B(e*(W/2+.1),H*.8,F,.3,.07,.07,K)}wheels([F-1.5,-F+1.6],.55,.45)}
else if(t=='truck'||t=='tanker'){const cz=F-1.1;B(0,.85,0,W*.6,.3,L-.3,K);B(0,1.5,cz,W,1.3,2.2,C2);B(0,2.45,cz,W*.96,.65,2.15,G);B(0,2.9,cz,W,.3,2.2,C2);
for(const e of[-1,1])B(e*W*.46,2.45,cz-.3,.14,.65,.5,C2);B(0,1.15,F,W,.35,.15,[.2,.35,.7]);lamps(1.45,W*.36);loft([[F-.05,2.85,3.2,W*.48,W*.4],[F-1.9,2.85,3.3,W*.48,W*.4]],C2);for(const e of[-1,1]){B(e*(W/2+.22),2.45,F-.15,.1,.55,.16,K);B(e*(W/2+.1),2.7,F-.15,.3,.06,.06,K)}for(let i=0;i<4;i++)B(0,1.5+i*.13,F+.01,W*.45,.06,.04,K);const bl=L-2.6,bz=-F+bl/2;
if(t=='truck'){B(0,2.15,bz,W,2.1,bl,C);for(let z=-F+.3;z<-F+bl;z+=.6)B(0,2.15,z,W+.06,2,.1,[C[0]*.75,C[1]*.75,C[2]*.75]);B(0,1.2,bz,W+.08,.2,bl,[.95,.75,.1])}
else{for(const[w,h]of[[W,1.1],[W*.75,1.6],[W*.45,1.85]])B(0,2,bz,w,h,bl,C);B(0,1.95,bz,W+.04,.16,bl+.02,[1,.75,.05]);B(0,2.2,bz,W+.04,.34,bl*.5,[.1,.25,.65])}
wheels([F-1,-F+.9,-F+2.1],.6,.5)}
else if(t=='backhoe'||t=='tractor'){B(0,1,.3,W*.55,.6,L*.6,K);B(0,1.5,F*.45,W*.55,.65,L*.35,C);for(const e of[-1,1]){steer(e*(W/2-.2),.55,F*.5,()=>Wl(e*(W/2-.2),.55,F*.5,.55,.4,t=='tractor'?R:C));Wl(e*(W/2-.15),.95,-F*.4,.95,.55,t=='tractor'?S:C);B(e*(W/2-.15),1.98,-F*.4,.65,.14,1.4,C)}
B(0,2,-F*.35,.6,.18,.6,K);B(0,2.35,-F*.5,.6,.6,.12,K);B(.3,2.2,F*.3,.14,.9,.14,K);B(0,2.15,-F*.05,.55,.08,.3,K);
if(t=='backhoe'){for(const x of[-.55,.55])for(const z of[-1.1,.3])B(x,2.5,z,.1,1.9,.1,K);B(0,3.5,-.4,1.35,.18,1.65,C);for(const e of[-1,1])B(e*.6,1.3,F-.3,.16,.2,1.6,C);B(0,.7,F+.5,W,.7,.7,K);
for(let i=0;i<5;i++)B(0,1.6+i*.45,-F-i*.18,.35,.55,.4,C);for(let i=0;i<5;i++)B(0,3.4-i*.45,-F-.9-i*.2,.28,.5,.3,C);B(0,1.3,-F-1.8,.9,.55,.7,K)}}
else{for(const e of[-1,1]){B(e*(W/2-.3),.45,0,.6,.9,L*.75,K);for(let z=-2;z<=2;z++)Wl(e*(W/2+.02),.45,z*L*.16,.33,.1)}
B(0,1.05,0,W*.6,.35,2,K);B(0,1.7,-.7,W*.95,1,2.2,C);B(-W*.22,2.45,.25,1,1.7,1.3,G);B(-W*.22,3.35,.25,1.08,.14,1.38,C);for(const z of[-.4,.9])B(-W*.22-.5,2.45,z,.1,1.7,.1,C);
for(let i=0;i<7;i++)B(.55,2+i*.3,.3+i*.35,.4,.42,.55,C);for(let i=0;i<8;i++)B(.55,3.8-i*.4,2.6+i*.16,.3,.5,.35,C);B(.55,.55,3.9,1.2,.75,.9,K)}
return buf(o)}
{const W_=[.93,.94,.95],RD=[.86,.07,.07],BL=[.07,.3,.85],SL=[.72,.74,.78],BK_=[.08,.08,.1],NV=[.05,.1,.3],YL=[1,.72,.02],OR=[.95,.36,.03],DK=[.12,.12,.13];
for(const[n,t,L,W,H,C,C2,v,a]of[
['Maruti Alto','hatch',3.8,2.2,1.9,RD,0,26,23],['Hyundai i20','hatch',4.3,2.4,1.95,BL,0,31,27],['Tata Nexon','suv',4.4,2.5,2.3,W_,DK,30,25],['Mahindra Thar','thar',4.2,2.6,2.5,RD,DK,29,26],['Toyota Fortuner','suv',5,2.7,2.55,W_,0,32,26],
['Maruti Swift','hatch',4.1,2.35,1.95,RD,0,31,28],['Honda City','sedan',4.8,2.45,1.95,SL,0,32,27],['Hyundai Creta','suv',4.6,2.55,2.35,BK_,0,31,26],['Tata Safari','suv',4.9,2.65,2.5,NV,0,30,24],['Mahindra XUV700','suv',4.9,2.65,2.45,W_,0,33,27],
['Volvo Bus','bus',9,2.8,3.6,BL,DK,24,13],['Tata Bus','bus',7.8,2.7,3.4,RD,DK,21,12],['UP Roadways Bus','bus',7.8,2.7,3.4,W_,BL,21,12],['School Bus','bus',7.2,2.6,3.2,YL,RD,19,12],
['Ashok Leyland Truck','truck',8,2.8,3.2,OR,W_,20,11],['Tata Truck','truck',7.4,2.7,3.2,[.75,.18,.05],W_,20,11],['Eicher Truck','truck',7,2.6,3.2,OR,W_,21,12],['Bharat Petroleum Tanker','tanker',7.4,2.6,3.1,W_,W_,19,10],
['JCB Backhoe Loader','backhoe',4.6,2.7,3.6,YL,0,13,11],['JCB Excavator','excav',5,2.8,3.5,YL,0,8,7],['Mahindra Tractor','tractor',3.8,2.4,2.4,RD,0,14,12]])
MODELS.push({n,v,a,l:L,w:W,h:H,mesh:vmesh(t,L,W,H,C,C2),fw:FW})}
function car(x,z,yaw,ai,cop,kind){const c={x,z,h:0,yaw,v:0,ai,cop,police:cop?1:0,bike:0,p:0,kind:kind??(cop?2:cars.length%4),col:cop?[.95,.95,1]:PAINT[cars.length%5]};cars.push(c);return c}
// parked vehicles (plan coords). The first one is the player's own car.
const park=(X,Y,yaw,kind)=>car(800-X,Y,yaw,false,false,kind);
park(403.5,192,1.5708,0);
for(const[X,Y,a,k]of[[386,193,1.5708,4],[420,207,-1.5708,6],[445,215,0,5],[352,215,0,7],[296,100,0,10],[318,207,1.5708,1],[560,190,0,11],[618,97,1.5708,10],[232,478,1.5708,9],[118,471,0,8],[70,72,1.5708,4],[132,276,0,1],[560,380,0,7],[388,365,0,1]])park(X,Y,a,k);
for(let i=0;i<21;i++)park(466+(i%11)*7.4,i<11?150:179,0,12+i);
for(const X of[668,686,704]){park(X,250,1.5708,22);park(X+4,286,1.5708,23)}
for(const X of[590,610]){const c=park(X,138,1.5708,2);c.police=1;c.col=[.95,.95,1]}
for(const[X,Y]of[[394,188],[412,186],[343,202],[344,73],[210,197],[80,68],[548,414],[200,480]]){const b=park(X,Y,1.5708);b.bike=1}
// traffic keeps left and follows the roads
const KINDS=[12,13,17,6,18,24,14,19,23,28,0,15,5,21,26,20,22,29];
const laneOff=(r)=>r.w*.24;
function onRoad(c,r,s,dir){c.rd=r;c.s=s;c.dir=dir;const q=at(r,s),fx=-q.dX*dir,fz=q.dY*dir,o=laneOff(r);c.x=800-q.X+fz*o;c.z=q.Y-fx*o;c.yaw=Math.atan2(fx,fz);c.h=surface(c.x,c.z,r.fly||r.lake?1:0)}
{const routes=[RING,FX,FY,...ROADS.filter(r=>r.len>150&&!r.hw&&!r.fly&&!r.dirt)];
for(let i=0;i<34;i++){const r=i<8?RING:routes[i%routes.length],c=car(0,0,0,true,false,KINDS[i%KINDS.length]);if(i%6==5)c.bike=1;onRoad(c,r,(i*137.3+40)%r.len,i%2?1:-1)}}
const phase=()=>time%14, green=ns=>{const p=phase();return ns?p<6:p>=7&&p<13}, amber=ns=>{const p=phase();return ns?p>=6&&p<7:p>=13};
function traffic(c,dt){const r=c.rd,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),ns=Math.abs(fz)>=Math.abs(fx),half=c.bike?1:MODELS[c.kind].l/2;
const red=!green(ns)&&c.h<1&&SIGS.some(q=>{const dx=800-q.X-c.x,dz=q.Y-c.z,f=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx),w=ns?q.oz:q.ox;return side<8&&f>w+half+.5&&f<w+half+3.5});
const ahead=(o,len)=>{const dx=o.x-c.x,dz=o.z-c.z,f=dx*fx+dz*fz;return f>0&&f<half+len+1.5&&Math.abs(dx*fz-dz*fx)<2.2&&Math.abs((o.h||0)-c.h)<3};
c.ghost=(c.ghost||0)-dt;
const rail=c.h<1&&XINGS.some(q=>{const dx=q.x-c.x,dz=q.z-c.z;if(Math.abs(dx)>16||Math.abs(dz)>16)return false;const f=dx*fx+dz*fz;return f>half+4&&f<half+9&&Math.abs(dx*fz-dz*fx)<6&&crossClosed(q)});
const car_=!red&&c.ghost<=0&&cars.some(o=>o!==c&&Math.abs(o.x-c.x)<14&&Math.abs(o.z-c.z)<14&&ahead(o,o.bike?1:MODELS[o.kind].l/2)),man=!P.car&&!dead&&ahead(P,1);
c.wait=car_||man?(c.wait||0)+dt:0;
if(c.wait>1.2){if(Math.hypot(c.x-P.x,c.z-P.z)<30)horn();c.ghost=3;c.wait=0}
if(!red&&!rail&&!(car_&&c.ghost<=0)&&!man){const v=(c.bike?12:r.hw||r.fly?14:9)*dt,prev=c.s;c.s+=v*c.dir;
if(r.closed)c.s=(c.s+r.len)%r.len;else if(c.s>r.len||c.s<0){c.s=Math.max(0,Math.min(r.len,c.s));c.dir*=-1}
if(c.h<.3)for(const j of JUNC){const a=j.links[0].r===r?0:j.links[1].r===r?1:-1;if(a<0)continue;const s=j.links[a].s;if((prev-s)*(c.s-s)<0&&Math.abs(prev-s)<3&&Math.random()<.3){const n=j.links[1-a];if(n.r.dirt)break;c.rd=n.r;c.s=n.s;c.dir=n.r.closed?(Math.random()<.5?1:-1):n.s<4?1:n.s>n.r.len-4?-1:Math.random()<.5?1:-1;break}}}
const R=c.rd,q=at(R,c.s),tx=-q.dX*c.dir,tz=q.dY*c.dir,o=laneOff(R)*(c.ghost>0?-.1:1),x=800-q.X+tz*o,z=q.Y-tx*o,k=Math.min(1,dt*7);
const dx=(x-c.x)*k,dz=(z-c.z)*k,l=Math.hypot(dx,dz),cap=Math.min(1,30*dt/(l||1));c.x+=dx*cap;c.z+=dz*cap;c.h=surface(c.x,c.z,c.h);
const a=Math.atan2(tx,tz)-c.yaw;c.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*6)}

// push a character out of any vehicle it overlaps, to the nearest free side
function solid(e){for(const c of cars){if(c.wreck&&!c.home)continue;const dx=e.x-c.x,dz=e.z-c.z;if(Math.abs(dx)>7||Math.abs(dz)>7||Math.abs((c.h||0)-(e.h||0))>2.5)continue;
const si=Math.sin(c.yaw),co=Math.cos(c.yaw),lx=dx*co-dz*si,lz=dx*si+dz*co,hw=(c.bike?.5:MODELS[c.kind].w/2)+.45,hl=(c.bike?1.3:MODELS[c.kind].l/2)+.45;
if(Math.abs(lx)>=hw||Math.abs(lz)>=hl)continue;
const out=[[hw,lz],[-hw,lz],[lx,hl],[lx,-hl]].sort((a,b)=>Math.hypot(a[0]-lx,a[1]-lz)-Math.hypot(b[0]-lx,b[1]-lz));
for(const[x,z]of out){const X=c.x+x*co+z*si,Z=c.z-x*si+z*co;if(!hitWall(X,Z,.4,e.h)){e.x=X;e.z=Z;if(e.type=='civ'&&Math.abs(z)==hl)e.dir*=-1;break}}}}

// ================= TRAINS, PLANES, ARMY, SAFE HOUSES, BUS STOPS =================
function mesh(fn){const o=[];fn((x,y,z,w,h,d,c)=>box(o,x,y,z,w,h,d,c));return buf(o)}
const addModel=o=>MODELS.push(Object.assign({hide:1},o))-1;
{const H=11,off=(a,o)=>[a.X-a.dY*o,a.Y+a.dX*o],P3=(a,o,y)=>{const p=off(a,o);return[800-p[0],y,p[1]]};
for(let s=0,i=0;s<METRO.len;s+=4,i++){const a=at(METRO,s),b=at(METRO,Math.min(METRO.len,s+4)),Q=(o0,y0,o1,y1,c)=>squad(st,P3(a,o0,y0),P3(b,o0,y0),P3(b,o1,y1),P3(a,o1,y1),c);
Q(-10,H,10,H,[.55,.54,.52]);for(const c of[-6,0,6])for(const k of[0,2]){const m=at(METRO,s+k),p=P3(m,c,H+.2);rbox(st,p[0],p[1],p[2],3.8,.1,.6,Math.atan2(-m.dX,m.dY),[.3,.2,.13])}for(const e of[-10,10]){Q(e,H-1.2,e,H+.7,[.72,.7,.66]);Q(e,H+.7,e,H+1,[.95,.6,.15])}
for(const c of[-6,0,6])for(const r of[-1.25,1.25])Q(c+r-.14,H+.36,c+r+.14,H+.36,[.82,.84,.9]);
Q(10,H-1.2,-10,H-1.2,[.45,.44,.42]);
if(i%5==0)for(const e of[-10.5,10.5]){const p=P3(a,e,0),g=[800-p[0],p[2]];if(!ROADS.some(r=>distRoad(r,...g)<r.w/2+1.5)&&!wallAt(p[0],p[2],1)){box(st,p[0],H/2,p[2],1.4,H,1.4,[.62,.6,.57]);wall(p[0]-.7,p[2]-.7,p[0]+.7,p[2]+.7,H-2)}}
if(i%8==0){const p=P3(a,0,0);if(!ROADS.some(r=>distRoad(r,a.X,a.Y)<r.w/2+3)&&!wallAt(p[0],p[2],2)){box(st,p[0],(H-1)/2,p[2],2.4,H-1,2.4,[.62,.6,.57]);wall(p[0]-1.2,p[2]-1.2,p[0]+1.2,p[2]+1.2,H-2)}}}
for(const c of[-6,0,6]){const p=[];for(let s=0;s<METRO.len;s+=3)p.push(off(at(METRO,s),c));p.push(p[0].slice());const cum=[0];for(let i=1;i<p.length;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));RAILS.push({p,cum,len:cum[cum.length-1],closed:true,H})}
for(const[n,f]of[['Sadar Metro',.08],['Taj Metro',.42],['Agra Metro',.74]]){const a=at(METRO,METRO.len*f),yaw=Math.atan2(-a.dX,a.dY);
for(const l of[3,4,5])STATIONS.push({n,l,X:a.X,Y:a.Y,side:0,s:nearOn(RAILS[l],a.X,a.Y).s});
for(const e of[-12,12]){const p=P3(a,e,0);rbox(st,p[0],H+.5,p[2],3,.5,40,yaw,[.75,.72,.68]);rbox(st,p[0],H+5,p[2],3.6,.3,40,yaw,[.15,.35,.75]);rbox(st,p[0],H/2,p[2],1.4,H,1.4,yaw,[.95,.8,.15])}}
// bridges over the ground tracks
for(const[L,f]of[[0,.1],[0,.35],[0,.6],[0,.85],[1,.25],[1,.75]]){const a=at(RAILS[L],RAILS[L].len*f),yaw=Math.atan2(-a.dX,a.dY);
for(let k=-6;k<=6;k++){const p=P3(a,k*1.3,0),y=6+3*Math.cos(k/6*1.5708);rbox(st,p[0],y,p[2],1.5,.5,4,yaw,[.6,.62,.66]);rbox(st,p[0],y+1.2,p[2],1.5,.2,4.1,yaw,[.85,.2,.15])}
for(const e of[-8,8]){const p=P3(a,e,0);box(st,p[0],3.2,p[2],1,6.4,1,[.5,.5,.52]);wall(p[0]-.5,p[2]-.5,p[0]+.5,p[2]+.5,6)}}}
// draw the joining tracks and build one through route over all of them
{const track=(p,bed)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,P=(q,o,y)=>[800-q[0]+o*dy/l,q[2]+y,q[1]+o*dx/l],Q=(o0,o1,y,c)=>squad(st,P(a,o0,y),P(b,o0,y),P(b,o1,y),P(a,o1,y),c);
if(bed){Q(-2.4,2.4,.15,[.45,.4,.36]);if(a[2]>1)for(const e of[-2.6,2.6])squad(st,P(a,e,-.9),P(b,e,-.9),P(b,e,.7),P(a,e,.7),[.72,.7,.66])}
for(const o of[-1.25,1.25])Q(o-.14,o+.14,.37,[.82,.84,.9]);
for(let k=0;k<l;k+=1.8){const t=k/l;rbox(st,800-a[0]-dx*t,a[2]+(b[2]-a[2])*t+.24,a[1]+dy*t,3.8,.1,.55,Math.atan2(-dx,dy),[.3,.2,.13])}
const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],h=(a[2]+b[2])/2;if(bed&&i%5==0&&h>3&&!ROADS.some(r=>distRoad(r,...m)<r.w/2+2)){box(st,800-m[0],(h-.2)/2,m[1],1.6,h-.2,1.6,[.62,.6,.57]);wall(800-m[0]-.8,m[1]-.8,800-m[0]+.8,m[1]+.8,h-1)}}};
for(const p of CONN)track(p,true);
// crossovers between the three metro tracks
const XO=[];
for(const S of[MA,MB,MC])for(const[c,k]of[[-6,6],[0,6],[0,-6],[6,-6]]){const p=[];for(let i=0;i<=12;i++){const q=at(METRO,S-12+i*2),o=c+k*i/12;p.push([q.X-q.dY*o,q.Y+q.dX*o,11.02])}track(p,false);XO.push(p)}
LINKS.push(...CONN,...XO);
}
// ===== rail network: every track is joined at junctions =====
const NET={edges:[],nodes:[]};
{const cuts=[0,1,2,3,4,5].map(()=>[]);
const node=(l,s)=>{let c=cuts[l].find(c=>Math.abs(c.s-s)<1.5);if(!c){const a=at(RAILS[l],s);c={s,id:NET.nodes.length};NET.nodes.push({p:[a.X,a.Y,RAILS[l].H||0],ends:[]});cuts[l].push(c)}return c.id};
const onLine=q=>{let bl=0,b={d:1e9};for(let l=0;l<6;l++){if(Math.abs((RAILS[l].H||0)-q[2])>1)continue;const n=nearOn(RAILS[l],q[0],q[1]);if(n.d<b.d){b=n;bl=l}}return node(bl,b.s)};
const edge=(a,b,p)=>{const cum=[0];for(let i=1;i<p.length;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const j=NET.edges.push({a,b,p,cum,len:cum[cum.length-1]})-1;NET.nodes[a].ends.push([j,0]);NET.nodes[b].ends.push([j,1])};
const ends=LINKS.map(p=>[onLine(p[0]),onLine(p[p.length-1])]);
RAILS.slice(0,6).forEach((L,l)=>{if(!L.closed){node(l,0);node(l,L.len)}
const C=cuts[l].sort((a,b)=>a.s-b.s),H=L.H||0;
for(let i=0;i<C.length-(L.closed?0:1);i++){const A=C[i],B=C[(i+1)%C.length],s0=A.s,s1=B.s>s0?B.s:B.s+L.len,p=[NET.nodes[A.id].p];
for(const o of L.closed?[0,L.len]:[0])for(let k=0;k<L.p.length;k++){const c=L.cum[k]+o;if(c>s0+.2&&c<s1-.2)p.push([L.p[k][0],L.p[k][1],H])}
p.push(NET.nodes[B.id].p);edge(A.id,B.id,p)}});
LINKS.forEach((p,i)=>{const[a,b]=ends[i];edge(a,b,[NET.nodes[a].p,...p.slice(1,-1),NET.nodes[b].p])})}
// point [X,Y,height] at distance s on an edge or on a train's trail
function ptAt(r,s){const c=r.cum,n=c.length-1;let lo=1,hi=n;while(lo<hi){const m=lo+hi>>1;if(c[m]<s)lo=m+1;else hi=m}const a=r.p[lo-1],b=r.p[lo],t=Math.max(0,Math.min(1,(s-c[lo-1])/(c[lo]-c[lo-1]||1)));return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
const outDir=(j,end,far)=>{const e=NET.edges[j],d=Math.min(far,e.len),q=ptAt(e,end?e.len-d:d),n=e.p[end?e.p.length-1:0],x=q[0]-n[0],y=q[1]-n[1],l=Math.hypot(x,y)||1;return[x/l,y/l]};
// ways a train can continue after travelling edge j in direction dir (no U-turns)
function ways(j,dir){const e=NET.edges[j],end=dir>0?1:0,id=end?e.b:e.a,b=outDir(j,end,3),dx=-b[0],dy=-b[1],out=[];
for(const[k,en]of NET.nodes[id].ends){if(k==j&&en==end)continue;const o=outDir(k,en,3);if(o[0]*dx+o[1]*dy<.6)continue;const f=outDir(k,en,30);out.push({e:k,dir:en?-1:1,id,r:f[0]*dy-f[1]*dx})}return out}
NET.ways=NET.edges.map((e,j)=>({'1':ways(j,1),'-1':ways(j,-1)}));
function chooseWay(t,j,dir,commit){const w=NET.ways[j][dir];if(w.length<2)return w[0];
if(P.car===t){const st=w.reduce((a,b)=>Math.abs(b.r)<Math.abs(a.r)?b:a),u=t.turn||0,o=u?w.reduce((a,b)=>b.r*u>a.r*u?b:a):st;if(commit&&u&&o!==st)t.turn=0;return o}
const k=j+':'+dir;let i=t.pick[k];if(i===undefined){const live=w.filter(o=>NET.ways[o.e][o.dir].length),a=live.length?live:w;i=t.pick[k]=w.indexOf(a[Math.random()*a.length|0])}if(commit)delete t.pick[k];return w[i]}
function addSeg(r,j,dir,front){const p=NET.edges[j].p,q=dir>0?p:p.slice().reverse(),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),n=q.length-1;
if(front){let c=r.cum[r.cum.length-1];const c0=c;for(let i=1;i<=n;i++){c+=d(q[i-1],q[i]);r.p.push(q[i]);r.cum.push(c)}r.seg.push({e:j,dir,n,c0,c1:c})}
else{let c=r.cum[0];const c1=c;for(let i=n-1;i>=0;i--){c-=d(q[i],q[i+1]);r.p.unshift(q[i]);r.cum.unshift(c)}r.seg.unshift({e:j,dir,n,c0:c,c1})}}
function extend(t,r,lo,hi,commit){for(let k=0;k<30&&r.cum[r.cum.length-1]<hi;k++){const g=r.seg[r.seg.length-1],o=chooseWay(t,g.e,g.dir,commit);if(!o)break;addSeg(r,o.e,o.dir,true)}
for(let k=0;k<30&&r.cum[0]>lo;k++){const g=r.seg[0],o=chooseWay(t,g.e,-g.dir,commit);if(!o)break;addSeg(r,o.e,-o.dir,false)}}
function trim(r,lo,hi){while(r.seg.length>1&&r.seg[r.seg.length-1].c0>hi){const g=r.seg.pop();r.p.length-=g.n;r.cum.length-=g.n}
while(r.seg.length>1&&r.seg[0].c1<lo){const g=r.seg.shift();r.p.splice(0,g.n);r.cum.splice(0,g.n)}}
function newTrail(line,s){const L=RAILS[line],q=at(L,s);let bj=0,bs=0,bd=1e9,dir=1;NET.edges.forEach((e,j)=>{if(Math.abs(e.p[0][2]-(L.H||0))>1||Math.abs(e.p[e.p.length-1][2]-(L.H||0))>1)return;const n=nearOn(e,q.X,q.Y);if(n.d<bd){bd=n.d;bj=j;bs=n.s;const a=ptAt(e,n.s-2),b=ptAt(e,n.s+2);dir=(b[0]-a[0])*q.dX+(b[1]-a[1])*q.dY<0?-1:1}});
const r={p:[NET.edges[bj].p[dir>0?0:NET.edges[bj].p.length-1]],cum:[0],seg:[]};addSeg(r,bj,dir,true);return[r,dir>0?bs:NET.edges[bj].len-bs]}
for(const q of STATIONS){if(q.s===undefined)q.s=nearOn(RAILS[q.l],q.X,q.Y).s;const a=at(RAILS[q.l],q.s);q.w=[a.X,a.Y,RAILS[q.l].H||0]}
{const a=at(RAILS[0],nearOn(RAILS[0],400,-30).s);STATIONS.push({n:'All Lines Start',l:0,X:a.X,Y:a.Y,side:0,s:nearOn(RAILS[0],400,-30).s,w:[a.X,a.Y,0]})}
const extraW=buf(st);st.length=0;
const KT=addModel({n:'Train',type:'train',v:34,a:6,l:14,w:4,h:4}),KPL=addModel({n:'Passenger Plane',type:'plane',v:62,a:13,l:22,w:6,h:5,vr:24}),KJET=addModel({n:'Fighter Jet',type:'plane',v:90,a:24,l:14,w:5,h:4,vr:28,weap:'missile',hide:0,army:1});
const DKG=[.08,.08,.1],GL_=[.14,.22,.34],WH_=[.93,.94,.95];
const trainMesh=(body,band,loco)=>mesh(B=>{B(0,.95,0,3.2,.5,13.4,DKG);for(const z of[-5,-3.4,3.4,5])for(const x of[-1.25,1.25])B(x,.65,z,.3,.9,1.2,DKG);
if(loco){B(0,2.4,-1,3.5,2.4,11,body);B(0,2.7,5.3,3.7,3,2.6,body);B(0,3.4,6.63,3.2,1,.1,GL_);for(const x of[-1.86,1.86])B(x,3.4,5.3,.05,1,1.8,GL_);B(0,1.6,6.7,3.6,.5,.3,[.95,.75,.1]);for(const x of[-1.1,1.1])B(x,2.3,6.66,.5,.35,.1,[1,.97,.7]);B(0,3.75,-2,2.6,.4,6,[.4,.42,.46]);B(0,2.3,-1,3.58,.4,11.05,band);B(0,4.2,-4,1,.5,1.4,DKG)}
else{B(0,2.5,0,3.5,2.6,13.6,body);B(0,3,0,3.56,.9,12,GL_);for(let z=-6;z<=6;z+=2)B(0,3,z,3.6,.95,.25,body);B(0,3.95,0,3.2,.35,13.4,[.6,.62,.66]);B(0,1.9,0,3.58,.35,13.62,band);for(const z of[-5.8,5.8])B(0,2.2,z,3.6,2,.9,[.5,.52,.56])}});
const TM={loco:[trainMesh([.75,.14,.12],[.98,.8,.15],1),trainMesh([.1,.25,.65],WH_,1),trainMesh([.95,.45,.05],[.1,.5,.2],1)],coach:[trainMesh([.12,.24,.62],[.98,.8,.15]),trainMesh([.8,.14,.14],WH_),trainMesh([.92,.92,.9],[.95,.45,.05])]};
const TRAINS=[];
function mkTrain(line,s,look,dir=1){const[tr,u]=newTrail(line,s),t={vt:'train',kind:KT,tr,s:u,v:0,dir,look,n:line?3:4,wait:12,x:0,z:0,h:0,yaw:0,last:null,turn:0,pick:{},zone:[],stuck:0};extend(t,tr,u-tailOf(t)-10,u+10,true);trainPose(t);TRAINS.push(t);return t}
const tailOf=t=>(t.n-1)*14.6
function carPose(t,i){const s=t.s-i*14.6,a=ptAt(t.tr,s+4),b=ptAt(t.tr,s-4),c=ptAt(t.tr,s);return{y:c[2],x:800-c[0],z:c[1],yaw:Math.atan2(-(a[0]-b[0]),a[1]-b[1])}}
function trainPose(t){const p=carPose(t,0);t.x=p.x;t.z=p.z;t.yaw=p.yaw;t.h=p.y}
// the track a train will run over next, without committing to it
function railView(t,g,len){const r={p:t.tr.p.slice(),cum:t.tr.cum.slice(),seg:t.tr.seg.slice()};extend(t,r,g<0?t.s-tailOf(t)-len:1e9,g>0?t.s+len:-1e9,false);return r}
const bodyPts=t=>{const a=[];for(let s=t.s+6;s>t.s-tailOf(t)-7;s-=7)a.push(ptAt(t.tr,s));return a};
mkTrain(2,70,0);mkTrain(1,nearOn(RAILS[1],630,300).s,0);mkTrain(0,STATIONS[1].s,1);mkTrain(0,STATIONS[3].s,2);for(const l of[3,4,5])mkTrain(l,STATIONS.filter(q=>q.l==l)[l-3].s,l-3);
mkTrain(0,STATIONS.find(q=>q.n=='All Lines Start').s,2);
// distance ahead (in travel direction) to the next station on the route
function nextStation(t,g){const mid=t.s-tailOf(t)/2,r=railView(t,g,100);for(let d=-25;d<=80;d+=2){const p=ptAt(r,mid+g*d);for(const q of STATIONS){if(Math.hypot(p[0]-q.w[0],p[1]-q.w[1])>3.5||Math.abs(p[2]-q.w[2])>3)continue;const n=ptAt(r,mid+g*(d+1));return[q,d+(q.w[0]-p[0])*(n[0]-p[0])+(q.w[1]-p[1])*(n[1]-p[1])]}}return[null,1e9]}
function trainTick(dt){const bodies=TRAINS.map(bodyPts);TRAINS.forEach((t,ti)=>{
if(P.car!==t){t.wait-=dt;const[q,d]=nextStation(t,t.dir);let target=16;
if(q&&q!==t.last){if(d<70)target=Math.max(2.5,d*.25);if(d<2){t.last=q;t.wait=9}}
if(t.wait>0)target=0;t.v+=Math.max(-8*dt,Math.min(3*dt,target*t.dir-t.v));if(!t.wait||t.wait<-25)t.last=null}
const tail=tailOf(t),g=Math.sign(t.v)||(P.car===t?0:t.dir);
if(g){const r=railView(t,g,24),h=g>0?t.s:t.s-tail,hit=[11,17].some(k=>{const p=ptAt(r,h+g*k);return bodies.some((b,i)=>i!==ti&&b.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<4.5&&Math.abs(q[2]-p[2])<3))});
if(hit){t.v=0;t.stuck+=dt;if(P.car!==t&&t.stuck>5+ti){t.dir*=-1;t.stuck=0}}else t.stuck=0}
t.s+=t.v*dt;extend(t,t.tr,t.s-tail-8,t.s+8,true);
{const end=t.tr.cum[t.tr.cum.length-1]-8,start=t.tr.cum[0]+tail+8;if(t.s>end||t.s<start){t.dir=t.s>end?-1:1;t.s=Math.max(start,Math.min(end,t.s));t.v=0;if(P.car===t)say('End of the line',1.5)}}
trim(t.tr,t.s-tail-10,t.s+10);trainPose(t);
t.zone=bodies[ti].filter(p=>p[2]<1);if(Math.abs(t.v)>.5){const m=Math.sign(t.v),r=railView(t,m,45),h=m>0?t.s:t.s-tail;for(let k=6;k<=45;k+=6){const p=ptAt(r,h+m*k);if(p[2]<1)t.zone.push(p)}}
if(Math.abs(t.v)<1)return;
// anything standing on the track gets knocked away
for(let i=0;i<t.n;i++){const p=carPose(t,i),si=Math.sin(p.yaw),co=Math.cos(p.yaw),inside=(o,m)=>{const dx=o.x-p.x,dz=o.z-p.z;return Math.abs(dx*co-dz*si)<2+m&&Math.abs(dx*si+dz*co)<7+m&&(o.h||0)-p.y>-2&&(o.h||0)-p.y<3};
for(const c of cars)if(!c.wreck&&inside(c,1)){if(c===P.car){hurt(25);c.v=0}damageCar(c,200)}
for(const n of npcs)if(!n.dead&&inside(n,.4))damage(n,200,true);
if(!P.car&&!dead&&inside(P,.4)){hurt(40);const s=(P.x-p.x)*co-(P.z-p.z)*si>0?1:-1;move(P,co*s*3,-si*s*3,.5);P.x+=co*s*1.5;P.z-=si*s*1.5}}})}
function trainDrive(c,iy,dt,ix){const m=MODELS[c.kind];
{const w=ix>.4?1:ix<-.4?-1:0;if(w&&w!==c.key){c.turn=c.turn&&c.turn!==w?0:w;say('Next junction: '+(c.turn>0?'turn RIGHT':c.turn<0?'turn LEFT':'go STRAIGHT'),2)}c.key=w}
if(iy>0)c.v+=(c.v<0?14:m.a)*dt;else if(iy<0)c.v-=(c.v>0?14:m.a*.6)*dt;else c.v*=Math.pow(.93,dt);
c.v=Math.max(-12,Math.min(m.v,c.v));
{const g=Math.sign(c.v)||Math.sign(iy)||1,[q,d]=nextStation(c,g);if(c.hold>0){c.hold-=dt;c.v=0}else if(q){if(Math.abs(d)>40&&c.last===q)c.last=null;
if(c.last!==q&&d<80){const lim=Math.max(2,d*.3);if(Math.abs(c.v)>lim)c.v=g*lim;if(d<2&&d>-4&&c.v){c.v=0;c.hold=4;c.last=q;say(q.n+' station: press Board Riders',3)}}}}c.dir=c.v<0?-1:1;P.x=c.x;P.z=c.z;P.h=c.h;P.yaw=c.yaw;c.st=0}
const crossClosed=q=>TRAINS.some(t=>t.zone.some(p=>Math.hypot(800-p[0]-q.x,p[1]-q.z)<7));

// ----- planes -----
const planeMesh=c=>mesh(B=>{B(0,3.2,0,3.2,3,20,WH_);B(0,3,11,2.4,2.2,2.6,WH_);B(0,3.7,10.6,2.45,.7,2,GL_);B(0,3.4,0,3.3,.5,18,c);B(0,3.7,0,3.34,.45,14,GL_);B(0,2.6,1,22,.5,4,[.82,.84,.88]);for(const e of[-1,1]){B(e*5.5,1.8,2,1.6,1.6,4,[.6,.62,.66]);B(e*5.5,1.8,4.1,1.2,1.2,.2,DKG);B(e*1.5,1.1,-1,.4,1.6,.4,DKG);B(e*1.5,.45,-1,.5,.9,1,DKG)}B(0,3.6,-10,9,.35,2.4,[.82,.84,.88]);B(0,6,-10,.5,4.4,3,c);B(0,1.2,8,.35,1.6,.35,DKG);B(0,.45,8,.4,.9,.9,DKG)});
const jetMesh=mesh(B=>{const G=[.42,.46,.5],D=[.3,.33,.36];B(0,2,0,2,1.6,12,G);B(0,1.95,7,1.3,1.1,2.4,G);B(0,1.9,8.8,.6,.6,1.4,D);B(0,2.95,3.4,1.1,.7,3,GL_);
for(let i=0;i<5;i++)for(const e of[-1,1])B(e*(1.6+i*1.1),1.8,-.6-i*.75,1.1,.22,5-i*.75,i==4?D:G);
for(const e of[-1,1]){B(e*1.1,3.4,-5,.22,2.4,2,D);B(e*2.4,1.9,-5.2,2.6,.2,1.7,D);B(e*3.4,1.4,-1.4,.4,.4,3.4,WH_);B(e*.55,2,-6.3,.8,.8,.7,DKG);B(e*.9,.7,-1,.25,1.4,.25,DKG);B(e*.9,.35,-1,.35,.7,.7,DKG)}B(0,.8,5,.25,1.4,.25,DKG);B(0,.35,5,.3,.7,.7,DKG);B(0,2.2,6,2.05,.2,.5,[1,.55,.1])});
MODELS[KJET].mesh=jetMesh;const PM=[planeMesh([.1,.3,.8]),planeMesh([.82,.12,.12]),planeMesh([.95,.55,.1])];
const PLANES=[];
function mkPlane(X,Y,yaw,kind,look){const c={vt:'plane',kind,look,x:800-X,z:Y,h:0,yaw,v:0,alt:0,pitch:0,roll:0,hp:100};c.home=[c.x,c.z,yaw];PLANES.push(c);return c}
mkPlane(214,420,1.5708,KPL,0);mkPlane(208,450,1.5708,KPL,1);mkPlane(150,492,3.1416,KPL,2);mkPlane(-106,248,0,KJET,0);
function resetPlane(c){Object.assign(c,{x:c.home[0],z:c.home[1],yaw:c.home[2],v:0,alt:0,h:0,pitch:0,roll:0,hp:100,wreck:0})}
function crashPlane(c){explode(c.x,c.z,c.alt+2,14,400,c);c.wreck=time;c.v=0;if(P.car===c){P.car=null;P.x=c.x;P.z=c.z;hurt(c.alt>8?60:35);bail(Math.max(0,c.alt))}c.alt=0;c.h=0;say('PLANE CRASHED',2.5)}
function bail(alt){P.h=0;P.y=alt;P.vy=0;P.chute=alt>4;if(!P.chute)settle()}
// after leaving an aircraft, make sure the player is not stuck inside a building or water
function settle(){P.chute=false;P.y=0;P.h=0;if(hitWall(P.x,P.z,.6,0)){let bd=1e9,best;for(const r of ROADS){const q=nearOn(r,800-P.x,P.z);if(q.d<bd){bd=q.d;best=[r,q.s]}}const q=at(best[0],best[1]);P.x=800-q.X;P.z=q.Y;P.h=surface(P.x,P.z,0)}}
function flyTick(c,ix,iy,thr,dt){const m=MODELS[c.kind];
c.v+=thr*(thr>0?m.a:m.a*1.3)*dt;c.v-=c.pitch*14*dt;if(!thr)c.v*=Math.pow(c.alt>0?.985:.8,dt);c.v=Math.max(0,Math.min(m.v,c.v));
const air=c.alt>.05;
c.pitch+=((iy*.5)-c.pitch)*Math.min(1,dt*(iy?2.2:1.2));if(!air&&(c.v<m.vr||c.pitch<0))c.pitch=Math.max(0,c.v<m.vr?0:c.pitch);
c.roll+=((air?ix*.6:0)-c.roll)*Math.min(1,dt*3);c.yaw-=ix*dt*(air?1.1:1.2*Math.min(1,c.v/6));
let vy=Math.sin(c.pitch)*c.v;if(air&&c.v<m.vr*.8)vy-=(m.vr*.8-c.v)*.7;
const nx=c.x+Math.sin(c.yaw)*c.v*Math.cos(c.pitch)*dt,nz=c.z+Math.cos(c.yaw)*c.v*Math.cos(c.pitch)*dt;
const was=c.alt;c.alt=Math.max(0,c.alt+vy*dt);if(c.alt>160)c.alt=160;c.x=nx;c.z=nz;
// stay inside the world: turn back at the edges (mountains in the north)
const out=c.x<-200||c.x>1100||c.z<-220||c.z>590;if(out){const a=Math.atan2(400-c.x,290-c.z)-c.yaw;c.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*2.5);c.z=Math.min(c.z,596)}
if(wallAt(c.x+Math.sin(c.yaw)*m.l*.4,c.z+Math.cos(c.yaw)*m.l*.4,1.6,c.alt)){if(c.v>12)return crashPlane(c);c.x-=Math.sin(c.yaw)*(c.v*dt+.3);c.z-=Math.cos(c.yaw)*(c.v*dt+.3);c.v=0}
if(!c.alt){if(was>.05){if(vy<-9||inWater(800-c.x,c.z))return crashPlane(c);c.pitch=0;sfx.land()}else if(inWater(800-c.x,c.z)&&!overDeck(c.x,c.z))return crashPlane(c)}
c.h=0;P.x=c.x;P.z=c.z;P.h=c.alt;P.yaw=c.yaw;c.st=0}

// ----- army vehicles -----
const OLV=[.27,.34,.17],OLD=[.18,.23,.12];
const wheel8=(B,W,zs,r)=>{for(const z of zs)for(const e of[-1,1]){B(e*(W/2-.15),r,z,.55,r*2,r*1.5,DKG);B(e*(W/2-.15),r,z,.57,r*1.5,r*2,DKG);B(e*(W/2+.14),r,z,.05,r*.7,r*.7,OLD)}};
const armyMesh={jeep:mesh(B=>{wheel8(B,2.6,[1.45,-1.35],.55);B(0,1.05,0,2.3,.7,4.4,OLV);B(0,1.55,1.45,2.2,.35,1.5,OLV);B(0,2.05,.65,2.2,.75,.12,GL_);B(0,2.45,.65,2.3,.12,.16,OLD);for(const x of[-1,1]){B(x,2.2,-.9,.12,1.6,.12,OLD);B(x*.55,1.7,-.2,.6,.5,.5,DKG)}B(0,3.0,-.9,2.2,.12,.14,OLD);B(0,1.1,2.25,1.6,.5,.1,DKG);for(const x of[-.85,.85])B(x,1.35,2.24,.35,.3,.1,[1,.96,.7])}),
apc:mesh(B=>{wheel8(B,3.2,[2,.5,-1,-2.4],.62);B(0,1.75,0,3,1.5,6.2,OLV);B(0,1.5,3.35,2.6,1,.7,OLV);B(0,2.75,-.3,2.7,.55,5,OLV);B(0,2.55,2.5,2.2,.35,.6,GL_);for(const x of[-1.53,1.53]){B(x,2.1,.6,.04,.35,.9,GL_);B(x,1.7,-1.6,.05,1,1,OLD)}}),
tank:mesh(B=>{for(const e of[-1,1]){B(e*1.55,.7,0,.9,1.3,6.6,DKG);B(e*1.55,1.45,0,1,.2,6.8,OLD);for(let z=-2.6;z<=2.7;z+=1.3)B(e*2.02,.62,z,.08,.9,.9,OLD)}B(0,1.35,0,2.4,1,6.2,OLV);B(0,1.75,2.9,2.3,.4,1,OLD);B(0,2,-2.4,2.6,.35,1.6,OLD)}),
atruck:mesh(B=>{wheel8(B,3,[2.6,-1.2,-2.8],.65);B(0,1.2,-.2,2.4,.4,7.4,DKG);B(0,2.3,2.6,2.9,2,2,OLV);B(0,2.8,3.62,2.5,.8,.08,GL_);B(0,1.7,-1.3,3,.7,5,OLV);B(0,2.9,-1.3,2.9,1.7,4.8,[.4,.43,.26]);for(let z=-3.4;z<1;z+=1.2)B(0,3.78,z,3,.12,.15,OLD);for(const x of[-1,1])B(x,1.6,3.65,.4,.35,.1,[1,.96,.7])})};
const turretTank=mesh(B=>{B(0,2.45,0,2.3,.85,2.8,OLV);B(0,3,-.3,1.5,.35,1.4,OLD);B(0,2.5,3.1,.36,.36,3.6,OLD);B(0,2.5,5.05,.5,.5,.5,DKG);B(.55,3.3,-.6,.6,.25,.6,DKG)});
const turretGun=mesh(B=>{B(0,.2,0,.4,.5,.4,DKG);B(0,.55,.2,.35,.35,1,DKG);B(0,.55,1.2,.15,.15,1.3,[.2,.2,.22]);B(0,.6,.5,.9,.8,.08,OLD)});
const army=(n,k,o)=>addModel(Object.assign({n,hide:0,army:1,mesh:armyMesh[k],fw:[],hp:200},o));
const KJEEP=army('Army Gun Jeep','jeep',{v:32,a:26,l:4.6,w:2.6,h:2.5,weap:'mg',tur:[turretGun,2.1,-.9]}),KAPC=army('Army APC','apc',{v:24,a:16,l:6.6,w:3.2,h:3.2,weap:'mg',tur:[turretGun,3,0],hp:400}),KTANK=army('Battle Tank','tank',{v:17,a:11,l:6.8,w:4,h:3.4,weap:'cannon',tur:[turretTank,0,0],hp:900}),KATR=army('Army Truck','atruck',{v:21,a:12,l:7.6,w:3,h:4,hp:350});
for(const[X,Y]of[[1195,110],[1310,200],[1440,260],[1465,470],[1290,490],[760,362]])park(X,Y,1.57);
mkPlane(1270,60,-1.5708,KPL,0);
function parkArmy(X,Y,yaw,k){const c=car(800-X,Y,yaw,false,false,k);c.home=[c.x,c.z,yaw,k];return c}
for(const[X,Y,a,k]of[[-60,330,3.1416,KTANK],[-48,330,3.1416,KTANK],[-32,330,3.1416,KAPC],[-20,265,0,KAPC],[-34,265,0,KJEEP],[-46,265,0,KJEEP],[-30,300,-1.5708,KJEEP],[-58,285,-1.5708,KATR],[-58,296,-1.5708,KATR],[-44,240,1.5708,KTANK]])parkArmy(X,Y,a,k);
let alarm=0;
const POSTS=[[-16,292],[-16,308],[-40,315],[-70,340],[-85,300],[-45,285],[-75,270],[-22,345]];
function soldier(i){const[X,Y]=POSTS[i],n=npc('soldier',800-X,Y,{post:i,hp:120,yaw:-1.5708,tint:[.55,.75,.4]});return n}
POSTS.forEach((_,i)=>soldier(i));

// ----- destructible vehicles and explosions -----
function damageCar(c,d){if(c.wreck)return;c.hp=(c.hp??(MODELS[c.kind].hp||100))-d;if(c.hp>0)return;c.wreck=time;c.v=0;c.ai=false;c.cop=false;
if(P.car===c){P.car=null;hurt(30);P.x=c.x+3;P.z=c.z;P.h=c.h;settle()}
explode(c.x,c.z,(c.h||0)+1,6,150,c);
if(c.enemy){save.money+=400;say('+₹400 Enemy vehicle destroyed',1.5);if(mis&&mis.k==6&&c.enemy===mis&&++mis.got>=3)done()}}
function wreckTick(){for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(!c.wreck)continue;
if(Math.random()<.25)drops.push({x:c.x+rr(-1,1),y:(c.h||0)+2,z:c.z+rr(-1,1),vx:0,vy:rr(9,13),vz:0,t:.5,s:rr(.4,.9),c:[.16,.16,.17]});
if(time-c.wreck>14&&Math.hypot(c.x-P.x,c.z-P.z)>25){if(c.home){const[x,z,yaw]=c.home;Object.assign(c,{x,z,yaw,h:0,wreck:0,hp:undefined})}else{cars.splice(i,1);if(c.traffic){const r=RING,n=car(0,0,0,true,false,c.kind);n.traffic=1;onRoad(n,r,Math.random()*r.len,Math.random()<.5?1:-1)}}}}
for(const c of PLANES)if(c.wreck&&time-c.wreck>12&&Math.hypot(c.home[0]-P.x,c.home[1]-P.z)>15)resetPlane(c)}

// weapons fitted on army vehicles
function vehTarget(o,yaw,range,cone){let best=null,bs=1e9;const test=(t,pri)=>{const dx=t.x-o.x,dz=t.z-o.z,d=Math.hypot(dx,dz);if(d>range||d<3)return;let a=Math.atan2(dx,dz)-yaw;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>cone)return;const s=d+a*60+pri;if(s<bs){bs=s;best=t}};
for(const c of cars)if(c!==P.car&&!c.wreck&&(c.enemy||c.cop))test(c,0);
for(const n of npcs)if(!n.dead&&n.type!='civ'&&(n.type!='soldier'||alarm>time))test(n,10);
if(!best){for(const c of cars)if(c!==P.car&&!c.wreck&&!c.home)test(c,30)}return best}
function vehFire(){const c=P.car;if(!c||dead||P.cool>0)return;const m=MODELS[c.kind];if(!m.weap)return;
const jet=c.vt=='plane',yaw=jet?c.yaw:camYaw,o={x:c.x+Math.sin(yaw)*3,z:c.z+Math.cos(yaw)*3},y=(jet?c.alt:c.h||0)+2.4;
const t=save.set.aim?vehTarget(c,yaw,jet?170:m.weap=='cannon'?90:55,jet?.45:.35):null,R=m.weap=='mg'?55:m.weap=='cannon'?70:110;
const to=t?{x:t.x,z:t.z}:{x:c.x+Math.sin(yaw)*R,z:c.z+Math.cos(yaw)*R};
if(m.weap=='mg'){P.cool=.09;bang(.3);shots.push({a:[o.x,o.z],b:[to.x,to.z],t:.06,h:y-1.4});if(t){if(t.type){damage(t,28);bleed(t.x,t.z,t.h+1.6)}else damageCar(t,14)}}
else{const big=m.weap=='cannon';P.cool=big?1.1:.55;bang(1);thump(70,.4,.8);const ty=t?(t.h||0)+1:jet?Math.max(0,y+Math.tan(c.pitch)*R-2):(c.h||0)+1;
rockets.push({a:[o.x,o.z],b:[to.x,to.z],ya:y,yb:ty,t:0,dur:Math.max(.08,Math.hypot(to.x-o.x,to.z-o.z)/(jet?150:90)),rad:big?9:11,dmg:big?450:500,src:c})}
scare()}
function scare(){for(const n of npcs)if(n.type=='civ'&&!n.dead&&Math.hypot(n.x-P.x,n.z-P.z)<30){if(!(n.flee>0))sfx.scream(n.x,n.z);n.flee=5}}

// ----- safe houses -----
let hideT=0,hidden_=false;
const inSafe=()=>Math.abs(P.h||0)<2&&SAFES.find(q=>Math.abs(P.x-q.x)<6.2&&Math.abs(P.z-q.z)<6.4);
function safeTick(dt){const q=inSafe();hidden_=!!q;if(!q){hideT=0;return}
if(wanted){hideT+=dt;calm=0;if(hideT>=5){wanted=0;hideT=0;say('You lost the police',2.5);for(let i=cars.length-1;i>=0;i--)if(cars[i].cop)cars.splice(i,1)}else say('Hiding... '+Math.ceil(5-hideT),.3)}}

// ----- bus stops -----
const BUSSTOPS=[];
for(const[X,Y]of[[350,206],[160,200],[600,200],[680,290],[420,470],[120,390]]){let bd=1e9,best;for(const r of ROADS){if(r.fly||r.dirt)continue;const q=nearOn(r,X,Y);if(q.d<bd){bd=q.d;best=[r,q.s]}}const q=at(best[0],best[1]),o=best[0].w/2+2;
let bX=q.X-q.dY*o,bY=q.Y+q.dX*o;BUSSTOPS.push({x:800-bX,z:bY,yaw:Math.atan2(-q.dX,q.dY),used:-99})}
const stopMesh=mesh(B=>{for(const z of[-2,2])B(0,1.5,z,.2,3,.2,[.6,.62,.66]);B(0,3.1,0,1.8,.2,5,[.1,.4,.8]);B(0,.7,0,.7,.15,3.6,[.55,.32,.15]);B(0,3.9,0,.15,1,1.4,[.98,.8,.1])});
const isBus=c=>!!c&&!c.vt&&!c.bike&&/Bus/.test(MODELS[c.kind].n);
function doors(){const c=P.car;if(!c||dead)return;
if(c.vt=='train'){if(Math.abs(c.v)>1){say('Stop the train first',1.5);return}const q=STATIONS.find(q=>{const p=ptAt(c.tr,c.s-tailOf(c)/2);return Math.hypot(p[0]-q.w[0],p[1]-q.w[1])<28&&Math.abs(p[2]-q.w[2])<3});if(!q){say('Stop at a station platform',1.5);return}
if(time-(q.used||-99)<30){say('No passengers waiting yet',1.5);return}q.used=time;const pay=600;save.money+=pay;persist();sfx.door();say(q.n+': passengers boarded +₹'+pay,2.5);return}
if(isBus(c)){if(Math.abs(c.v)>1){say('Stop the bus first',1.5);return}const q=BUSSTOPS.find(q=>Math.hypot(q.x-c.x,q.z-c.z)<12);if(!q){say('Stop next to a bus stop',1.5);return}
if(time-q.used<30){say('No passengers waiting yet',1.5);return}q.used=time;const pay=250;save.money+=pay;persist();sfx.brakeAir();sfx.door();say('Passengers boarded +₹'+pay,2)}}

// ----- drawing the new things -----
function extraDraw(cx,cz,far_){
for(const t of TRAINS)for(let i=0;i<t.n;i++){const p=carPose(t,i);if(Math.hypot(p.x-cx,p.z-cz)>far_)continue;draw(i?TM.coach[t.look]:TM.loco[t.look],[p.x,p.y,p.z],p.yaw,[1,1,1],[0,0,0],[1,1,1])}
for(const c of PLANES){if(Math.hypot(c.x-cx,c.z-cz)>far_*2)continue;shadow(c.x,c.z,c.yaw,3,MODELS[c.kind].l*.8,0);
const mm=c.kind==KJET?jetMesh:PM[c.look],tint=c.wreck?[.15,.15,.15]:[1,1,1];draw(mm,[c.x,c.alt,c.z],c.yaw+0,[1,1,1],[0,0,0],tint,-c.pitch);
if(c.roll&&Math.abs(c.roll)>.05){for(const e of[-1,1]){const s=c.kind==KJET?5.6:10.6,co=Math.cos(c.yaw),si=Math.sin(c.yaw);draw(unit,[c.x+co*e*s,c.alt+2.4+e*Math.sin(c.roll)*3,c.z-si*e*s],c.yaw,[1.2,.4,1.6],[0,0,0],e>0?[.1,.9,.2]:[1,.1,.1])}}}
for(const q of XINGS){if(Math.hypot(q.x-cx,q.z-cz)>140)continue;const shut=crossClosed(q),flash=shut&&(time*3|0)%2;for(const e of[0,1]){const[px,pz]=q['p'+e],sg=e?1:-1,ax=q.dz*sg,az=-q.dx*sg,len=q.w/2+.6;
if(shut){const yaw=Math.atan2(ax,az);for(let k=0;k<4;k++)draw(unit,[px+ax*len*(k+.5)/4,1.3,pz+az*len*(k+.5)/4],yaw,[.22,.22,len/4],[0,0,0],k%2?[1,1,1]:[.9,.1,.1])}else draw(unit,[px,4.4,pz],0,[.22,len,.22],[0,0,0],[.9,.1,.1]);
draw(unit,[px,2.8,pz],0,[1,.3,.6],[0,0,0],flash?[1,.1,.05]:[.2,.05,.05])}}
for(const q of BUSSTOPS)if(Math.hypot(q.x-cx,q.z-cz)<140)draw(stopMesh,[q.x,0,q.z],q.yaw,[1,1,1],[0,0,0],[1,1,1])}

// ---- missions ----
const MNAMES=['Beat the Gang','Deliver the Car','Gang Boss','Collect 3 Parcels','Bike Race','Ambulance Duty','Destroy Convoy'];
function farSpot(){return roadPt(P,90,330)}
function newMission(){const k=save.mis%7,lvl=save.mis/7|0;for(let i=cars.length-1;i>=0;i--)if(cars[i].enemy&&cars[i]!==P.car)cars.splice(i,1);
for(let i=npcs.length-1;i>=0;i--)if(npcs[i].type=='boss')npcs.splice(i,1);
if(k==0){mis={k,need:5+lvl*2,got:0,h:0,pay:2000+lvl*500};while(npcs.filter(n=>n.type=='gang'&&n.home==0&&!n.dead).length<mis.need)gang(0)}
if(k==1)mis={k,t:75,pay:1500+lvl*500,...farSpot()};
if(k==2){mis={k,h:2,pay:5000+lvl*1000};mis.boss=gang(2,'boss');for(let i=0;i<3;i++)gang(2)}
if(k==3){mis={k,t:150,got:0,pay:2500+lvl*500,pts:[farSpot(),farSpot(),farSpot()]};Object.assign(mis,mis.pts[0])}
if(k==4){const pts=[[350,200],[550,200],[550,75],[300,75],[350,130]].map(([X,Y])=>PX(X,Y));mis={k,t:0,got:0,pay:3000+lvl*500,pts,...pts[0]}}
if(k==5)mis={k,t:0,got:0,pay:3500+lvl*500,...farSpot()};
if(k==6){mis={k,got:0,pay:6000+lvl*1000};for(let i=0;i<3;i++){const p=farSpot(),c=car(p.x,p.z,Math.atan2(p.ax,p.az),false,false,MODELS.findIndex(m=>m.n=='Ashok Leyland Truck'));c.enemy=mis;c.hp=200}}}
function missionTick(dt){const at=Math.hypot(P.x-mis.x,P.z-mis.z)<8,fail=()=>{say('Time up, try again');newMission()};
if(mis.k==1){mis.t-=dt;if(P.car&&!P.car.vt&&at)done();else if(mis.t<=0)fail()}
if(mis.k==3){mis.t-=dt;if(at){if(++mis.got>=3)done();else{say('Parcel collected!',1);Object.assign(mis,mis.pts[mis.got])}}else if(mis.t<=0)fail()}
if(mis.k==4){if(mis.got){mis.t-=dt;if(mis.t<=0){fail();return}}
if(at&&P.car&&P.car.bike){if(!mis.got)mis.t=60;if(++mis.got>=mis.pts.length)done();else{say('Checkpoint '+mis.got,1);Object.assign(mis,mis.pts[mis.got])}}}
if(mis.k==5){if(mis.got){mis.t-=dt;if(mis.t<=0){fail();return}}
if(at&&P.car&&!P.car.bike&&!P.car.vt){if(!mis.got){mis.got=1;mis.t=60;mis.x=PLACES[0].x;mis.z=200;say('Patient is on board, drive to the hospital!',2)}else done()}}}
const missionText=()=>[`Beat the gang at the red hideout: ${mis.got}/${mis.need}`,`Drive to the yellow marker: ${Math.ceil(mis.t)}s`,'Take down the gang boss',
`Collect parcels: ${mis.got}/3 · ${Math.ceil(mis.t)}s`,mis.got?`Bike race: ${mis.got}/5 · ${Math.ceil(mis.t)}s`:'Ride a bike to the yellow marker',mis.got?`Take the patient to hospital: ${Math.ceil(mis.t)}s`:'Drive to pick up the patient',`Destroy enemy trucks (tank, rockets or guns): ${mis.got}/3`][mis.k];
function target(){if(mis.k==6)return cars.find(c=>c.enemy===mis&&!c.wreck)||P;if(mis.k==2)return mis.boss;if(mis.k==0)return HIDE[0];return mis}
function done(){jingle();save.money+=mis.pay;say('Mission complete! +₹'+mis.pay,3);save.mis++;persist();newMission()}

// ---- combat ----
function crime(s){wanted=Math.min(5,Math.max(wanted,s));calm=0}
function hurt(d){if(dead)return;if(P.armor>0){const a=Math.min(P.armor,d);P.armor-=a;d-=a}P.hp-=d;lastHit=time;if(P.hp<=0){sfx.die();end('WASTED')}else sfx.hurt()}
function end(t){dead=3;P.chute=false;say(t,3);save.money=Math.floor(save.money*.9);persist()}
function respawn(){Object.assign(P,{x:PLACES[0].x,z:PLACES[0].z-3,h:0,y:0,hp:100,armor:0,car:null,chute:false});wanted=0;alarm=0;for(let i=npcs.length-1;i>=0;i--)if(npcs[i].type=='cop')npcs.splice(i,1);for(let i=cars.length-1;i>=0;i--)if(cars[i].cop)cars.splice(i,1);if(mis.k!=0&&mis.k!=2&&mis.k!=6)newMission()}
function bleed(x,z,y){if(!save.set.blood)return;for(let i=0;i<14;i++)drops.push({x,y,z,vx:rr(-3,3),vy:rr(0,4),vz:rr(-3,3),t:rr(.3,.7)});pools.push({x,z,t:8,s:rr(.6,1.2)})}
function damage(n,d){if(n.type=='soldier'&&!n.dead){if(alarm<time)say('Army alert!',1.5);alarm=time+25}if(!n.dead&&n.hp>d)sfx.npcHit(n.x,n.z);n.hp-=d;n.flee=6;if(n.hp<=0&&!n.dead){n.dead=time;sfx.npcDie(n.x,n.z);
if(n.type=='soldier'){}else if(n.type=='civ'){crime(Math.max(1,wanted+1))}else if(n.type=='cop'){crime(Math.max(3,wanted+1))}else{const c=n.type=='boss'?500:150;save.money+=c;say('+₹'+c,1);
if(mis.k==0&&n.home==mis.h&&++mis.got>=mis.need)done();else if(mis.k==2&&n==mis.boss)done();persist()}}
else if(n.type=='civ')crime(1)}
function explode(x,z,y,rad=7,dmg=300,src){y=y??1;const v=near(x,z,90);bang(.9*v+.05);thump(80,.9,.9*v);hiss(1,.6*v,'lowpass',1800,0,120);for(let i=0;i<40;i++)drops.push({x,y:y+surface(x,z,y),z,vx:rr(-9,9),vy:rr(2,11),vz:rr(-9,9),t:rr(.3,.9),s:rr(.25,.7),c:i%3?[1,.55,.05]:[1,.9,.2]});
const low=Math.abs(y-(P.h||0))<8||y<5;
for(const n of npcs)if(!n.dead&&Math.hypot(n.x-x,n.z-z)<rad&&Math.abs((n.h||0)-y)<8){damage(n,dmg);bleed(n.x,n.z,n.h+1.4)}
for(const c of cars)if(c!==src&&!c.wreck&&Math.hypot(c.x-x,c.z-z)<rad&&Math.abs((c.h||0)-y)<8)damageCar(c,dmg);
for(const c of PLANES)if(c!==src&&!c.wreck&&Math.hypot(c.x-x,c.z-z)<rad&&Math.abs(c.alt-y)<8){c.hp-=dmg;if(c.hp<=0){if(P.car===c)crashPlane(c);else{c.wreck=time;explode(c.x,c.z,c.alt+2,6,0,c)}}}
if(!src&&dmg>0&&low&&Math.hypot(P.x-x,P.z-z)<6)hurt(15)}
function shoot(){const g=GUNS[P.gun];if(P.cool>0||dead||P.car||P.chute)return;
if(g.melee){P.cool=g.rate;P.swing=.25;for(const n of npcs)if(!n.dead&&Math.hypot(n.x-P.x,n.z-P.z)<g.range&&Math.abs(n.h-P.h)<3){P.yaw=Math.atan2(n.x-P.x,n.z-P.z);damage(n,g.dmg);bleed(n.x,n.z,n.h+1.4);sfx.punch();break}hiss(.18,.25,'bandpass',600,0,2000);return}
if(save.ammo[P.gun]<=0){say('Out of ammo, buy more in the Shop',1);P.cool=1;return}
save.ammo[P.gun]--;P.cool=g.rate;P.aim=time+.6;
if(g.type=='flame')hiss(.14,.3,'lowpass',900);else if(g.type=='laser')note(1500,ac?ac.currentTime:0,.12,.12,'sawtooth');else bang(P.gun==4||P.gun==5?.8:.35);
let best,bs=1e9;const pick=(n,extra)=>{const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz);if(d>g.range||d<.1||Math.abs((n.h||0)-P.h)>4)return;
let a=Math.atan2(dx,dz)-camYaw;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>.75&&d>5)return;
if(!save.set.aim&&a>.12)return;const sc=d+a*20+extra;if(sc<bs&&(n.hp===undefined&&n.kind!==undefined||sight(P,n))){bs=sc;best=n}};
for(const n of npcs)if(!n.dead)pick(n,n.type=='civ'?60:n.type=='soldier'&&alarm<time?45:0);
for(const c of cars)if(!c.wreck&&(c.enemy||c.cop))pick(c,8);
if(best)P.yaw=Math.atan2(best.x-P.x,best.z-P.z);else P.yaw=camYaw;
const to=best?{x:best.x,z:best.z}:{x:P.x+Math.sin(P.yaw)*g.range,z:P.z+Math.cos(P.yaw)*g.range};
const hit=(t,d)=>{if(t.type){damage(t,d);bleed(t.x,t.z,t.h+1.6)}else damageCar(t,d)},dist=Math.hypot(to.x-P.x,to.z-P.z),h=P.h;
if(g.type=='grenade'||P.gun==5){const gr=g.type=='grenade';rockets.push({a:[P.x,P.z],b:[to.x,to.z],ya:h+1.6,yb:(best?best.h||0:h)+.6,arc:gr?dist*.22:0,t:0,dur:Math.max(.12,dist/(gr?24:45)),rad:gr?9:7,dmg:g.dmg})}
else if(g.type=='flame'){for(let i=0;i<5;i++){const a=P.yaw+rr(-.18,.18),sp=rr(14,24);drops.push({x:P.x+Math.sin(a),y:h+1.5,z:P.z+Math.cos(a),vx:Math.sin(a)*sp,vy:rr(.5,3),vz:Math.cos(a)*sp,t:rr(.25,.45),s:rr(.25,.55),c:i%2?[1,.45,.02]:[1,.85,.15]})}
for(const n of npcs)if(!n.dead){const dx=n.x-P.x,dz=n.z-P.z;let a=Math.atan2(dx,dz)-P.yaw;if(Math.hypot(dx,dz)<g.range&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.35&&Math.abs(n.h-h)<3)damage(n,g.dmg)}
for(const c of cars)if(!c.wreck&&(c.enemy||c.cop)&&Math.hypot(c.x-P.x,c.z-P.z)<g.range)damageCar(c,g.dmg)}
else{if(best)hit(best,g.dmg);shots.push({a:[P.x,P.z],b:[to.x,to.z],t:g.type=='laser'?.14:.06,h,col:g.type=='laser'?[.1,.95,1]:null,w:g.type=='laser'?.22:.08})}
for(const n of npcs)if(n.type=='civ'&&Math.hypot(n.x-P.x,n.z-P.z)<25){if(!n.dead&&!(n.flee>0))sfx.scream(n.x,n.z);n.flee=5}}

// ---- input ----
const keys={};let jx=0,jy=0,firing=false,sid=null,lid=null,lx=0,rot=false;
const G=$('g');
function fit(){const w=innerWidth,h=innerHeight;rot=h>w;G.style.width=(rot?h:w)+'px';G.style.height=(rot?w:h)+'px';G.style.transform=rot?`translate(${w}px,0) rotate(90deg)`:''}
addEventListener('resize',fit);fit();
addEventListener('keydown',e=>{keys[e.code]=1;if(screen=='play'){if(e.code=='KeyE')enter();if(e.code=='KeyH')myHorn();if(e.code=='KeyQ')swap();if(e.code=='KeyV')jump();if(e.code=='KeyC')sit();if(e.code=='KeyF')kick();if(e.code=='KeyC'&&P.car)nextCam();if(e.code=='KeyG')doors()}if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
let wx=0,wid=null;const wh=$('wheel');
const wm=e=>{const r=wh.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;if(rot)[dx,dy]=[dy,-dx];wx=Math.max(-1,Math.min(1,dx/55));wh.style.transform=`rotate(${wx*100}deg)`};
const wu=()=>{wid=null;wx=0;wh.style.transform=''};
wh.onpointerdown=e=>{wid=e.pointerId;wh.setPointerCapture(wid);wm(e)};wh.onpointermove=e=>{if(e.pointerId==wid)wm(e)};wh.onpointerup=wh.onpointercancel=wu;
const stick=$('stick'),knob=$('knob');
function sm(e){const r=stick.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;if(rot)[dx,dy]=[dy,-dx];
const k_=45*(r.width&&stick.offsetWidth?(rot?r.height:r.width)/stick.offsetWidth:1);let x=dx/k_,y=dy/k_,m=Math.max(1,Math.hypot(x,y));jx=x/m;jy=y/m;knob.style.transform=`translate(${jx*38}px,${jy*38}px)`}
function unstick(){sid=null;jx=jy=0;knob.style.transform=''}
stick.onpointerdown=e=>{sid=e.pointerId;stick.setPointerCapture(sid);sm(e)};stick.onpointermove=e=>{if(e.pointerId==sid)sm(e)};
stick.onpointerup=stick.onpointercancel=unstick;
const across=e=>rot?e.clientY:e.clientX;
cv.onpointerdown=e=>{lid=e.pointerId;lx=across(e);cv.setPointerCapture(lid)};
cv.onpointermove=e=>{if(e.pointerId!=lid)return;const d=across(e)-lx;lx=across(e);if(screen=='play'){camYaw-=d*.0035*save.set.sens;camHold=2}else homeYaw+=d*.01};
cv.onpointerup=cv.onpointercancel=()=>lid=null;
function hold(id,fn){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);fn(true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>fn(false)}
const f=$('fire');hold('fire',v=>firing=v);
for(const k of['left','right','gas','rev'])hold(k,v=>brake[k]=v);
function jump(){if(!P.car&&!dead&&P.y<=0&&!P.chute){P.vy=8;P.sit=false;sfx.jump()}}
function sit(){if(!P.car&&!dead&&P.y<=0){P.sit=!P.sit;sfx.sit()}}
function kick(){if(P.car||dead||P.kick>0)return;P.kick=.35;P.sit=false;sfx.kick();
for(const n of npcs){if(n.dead)continue;const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz);if(d<2.8){P.yaw=Math.atan2(dx,dz);move(n,dx/(d||1)*1.5,dz/(d||1)*1.5,.5);damage(n,30);sfx.punch();break}}}
function run(){running=!running;$('run').classList.toggle('on',running)}
function nearVehicle(){let best,bd=2.4;const h=P.h||0;
for(const c of cars){if(c.wreck||Math.abs((c.h||0)-h)>2.5)continue;const M_=MODELS[c.kind],dx=P.x-c.x,dz=P.z-c.z,si=Math.sin(c.yaw),co=Math.cos(c.yaw),lx=Math.abs(dx*co-dz*si)-(c.bike?.5:M_.w/2),lz=Math.abs(dx*si+dz*co)-(c.bike?1.2:M_.l/2),d=Math.hypot(Math.max(0,lx),Math.max(0,lz));if(d<bd){bd=d;best=c}}
for(const c of PLANES){if(c.wreck||c.alt>1||h<-1)continue;const d=Math.hypot(c.x-P.x,c.z-P.z)-6;if(d<bd){bd=d;best=c}}
if(h>-1)for(const t of TRAINS){if(Math.abs(t.v)>4)continue;for(let i=0;i<t.n;i++){const p=carPose(t,i),dx=P.x-p.x,dz=P.z-p.z,si=Math.sin(p.yaw),co=Math.cos(p.yaw),d=Math.hypot(Math.max(0,Math.abs(dx*co-dz*si)-1.8),Math.max(0,Math.abs(dx*si+dz*co)-7));if(d<3.6&&d-1.4<bd){bd=Math.max(0,d-1.4);best=t}}}
return best}
function enter(){if(dead||P.chute)return;if(P.car){const c=P.car,M_=MODELS[c.kind];
if(c.vt=='plane'){if(c.alt>3){P.car=null;P.x=c.x;P.z=c.z;bail(c.alt);c.wreck=time;say('Parachute open! Use the joystick to steer',2.5);return}if(c.v>8){say('Slow down to get out',1.5);return}}
if(c.vt=='train'&&Math.abs(c.v)>5){say('Slow down to get off',1.5);return}
if(c.vt=='train')c.h=0;const side=c.vt=='train'?5:M_.w/2+1.8,end_=(c.vt=='train'?9:M_.l/2)+1.6;
for(const s of[1.57,-1.57,3.14,0]){const k=s==3.14||!s?end_:side,x=c.x+Math.sin(c.yaw+s)*k,z=c.z+Math.cos(c.yaw+s)*k;if(!hitWall(x,z,.6,c.h||0)){P.x=x;P.z=z;P.h=surface(x,z,c.h||0);P.car=null;c.v=0;if(c.vt=='train'){c.wait=6;c.last=null}sfx.door();if(vType(c)=='heavy')sfx.brakeAir();return}}
P.car=null;c.v=0;P.x=c.x;P.z=c.z;P.h=c.h||0;settle();return}
const c=nearVehicle();if(c){P.car=c;c.ai=false;if(!c.bike)sfx.door();sfx.start(vType(c)=='heavy'?1:0);c.cop=false;camYaw=c.yaw;camView=0;P.sit=false;P.y=P.vy=0;firing=false;unstick();
if(c.police&&!c.stolen){c.stolen=1;crime(2);say('You stole a police car!',2)}
else if(c.vt=='plane')say(c.kind==KJET?'Hold Throttle, then push the stick up to take off':'Hold Throttle on the runway, then push the stick up',3);
else if(c.vt=='train')say('You are driving the train. Stop at stations to board passengers',3);
else if(isBus(c))say('Stop at a blue bus stop and open the doors',2.5)}}
function swap(){do P.gun=(P.gun+1)%GUNS.length;while(!save.own[P.gun])}
for(const[id,fn]of[['car',()=>enter()],['wpn',()=>swap()],['jump',()=>jump()],['sit',()=>sit()],['kick',()=>kick()],['run',()=>run()],['horn',()=>myHorn()]])$(id).onpointerdown=fn;
function shop(){paused=true;firing=false;$('shop').hidden=false;render()}
function render(){$('sm').textContent='You have ₹'+save.money;const box_=$('items');box_.textContent='';
const list=[];GUNS.forEach((g,i)=>{if(!save.own[i])list.push(['Buy '+g.n,g.price,()=>{save.own[i]=1;save.ammo[i]+=g.pack;P.gun=i}]);else if(g.pack)list.push([g.n+' ammo +'+g.pack,300,()=>save.ammo[i]+=g.pack])});
list.push(['Full health',500,()=>P.hp=100],['Body armor',1000,()=>P.armor=100],['Police bribe (clear stars)',1500,()=>{wanted=0}]);
for(const[n,c,fn]of list){const b=document.createElement('button');b.textContent=n+' · ₹'+c;b.disabled=save.money<c;if(b.disabled)b.style.opacity=.45;b.onclick=()=>{save.money-=c;fn();persist();render()};box_.appendChild(b)}}
$('shopb').onclick=$('homeshop').onclick=shop;$('close').onclick=()=>{$('shop').hidden=true;paused=screen!='play'};
// ---- home ----
const SHIRT=[[.95,.93,.85],[.8,.15,.15],[.1,.1,.12],[.15,.4,.85],[.15,.6,.3],[.95,.7,.1]];
const PANT=[[.15,.2,.35],[.08,.08,.08],[.55,.45,.3],[.4,.42,.46],[.5,.1,.15]];
const SKIN=[[.87,.65,.5],[.95,.77,.62],[.68,.47,.32],[.45,.3,.2]];
const HAIR=[[.15,.1,.08],[.45,.26,.1],[.9,.75,.35],[.7,.1,.1],[.2,.35,.9]];
let tab='custom',homeYaw=3.14159;const HX=400,HZ=152;
const HELP=['Walking: use the left joystick. Look around by dragging on the screen.','Fighting: hold Fire, aiming is automatic. Weapon switches guns. Punch and Jump work on foot.',
'Vehicles: walk up to any car, bike, bus, truck or army vehicle and tap Enter Vehicle. Steer with the arrows, use the Accelerate and Brake pedals, and tap Camera to change the view.',
'Buses: stop next to a blue bus stop and tap Open Doors to earn money.','Trains: walk up to a stopped train and tap Board Train. Accelerate and Brake / Back drive it. Tap Left or Right before a junction to switch tracks, up to the metro or down to the ground. Stop at a station and tap Board Riders.',
'Aircraft: planes wait on the airport runways and the fighter jet is at the army base. Hold Throttle, push the stick up to climb, down to descend. Land gently on flat ground, or tap Parachute to jump.',
'Army base: west of the city. Tank, APC, gun jeep and jet all have a Fire button. Shooting soldiers raises an army alert.',
'Police: hide in a green safe house (S on the map) for 5 seconds to lose all stars.','Tunnel road: an underground road runs from the south side of the ring road, under Central Park, to near the mall.',
'Controls: Settings > Customize Controls lets you drag and resize every button.','Keyboard: WASD move or drive, Arrows also steer, Space fire, E enter or exit, V jump, F punch, Q weapon, H horn, G doors, C camera.',
'Missions earn money. Buy new weapons in the Shop.','3D characters, vehicles and buildings: Kenney (kenney.nl), CC0.'];
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function panel(){const p=$('panel');p.textContent='';
const row=(label)=>{const d=el('div','', 'row');d.appendChild(el('span',label));p.appendChild(d);return d};
const pick=(d,b,on,fn)=>{if(on)b.classList.add('on');b.onclick=()=>{fn();persist();panel()};d.appendChild(b)};
if(tab=='custom'){p.appendChild(el('h2','Customise'));{const d=row('Your vehicle');MODELS.forEach((m,i)=>!m.hide&&!m.army&&pick(d,el('button',m.n),save.look.model==i,()=>{save.look.model=i;cars[0].kind=i}))}
{const d=row('Character');HEROES.forEach((h,i)=>pick(d,el('button',h[0]),save.look.hero==i,()=>save.look.hero=i))}
{const d=row('Steering');['Buttons','Steering wheel'].forEach((t,i)=>pick(d,el('button',t),!!save.set.wheel==!!i,()=>{save.set.wheel=i}))}
{const d=row('Vehicle colour');PAINT.forEach((c,i)=>{const b=el('button','','sw');b.style.background=`rgb(${c.map(v=>v*255|0)})`;b.setAttribute('aria-label','Colour '+(i+1));pick(d,b,save.look.ride==i,()=>{save.look.ride=i;cars[0].col=c})})}}
else if(tab=='missions'){p.appendChild(el('h2','Missions'));const d=row('Choose a mission');MNAMES.forEach((n,i)=>pick(d,el('button',n),save.mis%7==i,()=>{save.mis=(save.mis/7|0)*7+i;newMission()}))}
else if(tab=='settings'){p.appendChild(el('h2','Settings'));
for(const[k,label,opts]of[['sound','All sound',[['On',1],['Off',0]]],['music','Music',[['Slow',1],['Original speed',2],['Off',0]]],['blood','Blood',[['On',1],['Off',0]]],['aim','Auto aim',[['On',1],['Off',0]]],['gfx','Graphics',[['Light',0],['Auto',1],['Best',2]]],['sens','Camera speed',[['Slow',1],['Normal',2],['Fast',3]]]]){const d=row(label);for(const[t,v]of opts)pick(d,el('button',t),save.set[k]==v,()=>save.set[k]=v)}
{const c_=row('Buttons');const b_=el('button','Customize Controls');b_.onclick=()=>{editCloseTo='home';openEditor()};c_.appendChild(b_)}
const d=row('Progress');const b=el('button','Reset game');let sure=false;b.onclick=()=>{if(!sure){sure=true;b.textContent='Sure? Tap again';return}try{localStorage.removeItem('sagar')}catch(e){}Object.assign(save,{money:1000,own:[1,0,0],ammo:[80,0,0],mis:0});P.gun=0;newMission();b.textContent='Game reset'};d.appendChild(b)}
else{p.appendChild(el('h2','Instructions'));for(const t of HELP)p.appendChild(el('p',t))}}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;panel()};
const nearPlace=()=>!P.car&&!dead&&PLACES.find(q=>Math.hypot(q.x-P.x,q.z-P.z)<4);
const USE={hosp:['Hospital: get treated · ₹200',200,()=>{P.hp=100;say('You are healed',1.5)}],gun:['Open gun shop',0,()=>shop()],
food:['Eat food · ₹100 (+40 HP)',100,()=>{P.hp=Math.min(100,P.hp+40);say('That was tasty!',1.5)}],police:['Pay fine at police station · ₹1500 (clear stars)',1500,()=>{wanted=0;say('Stars cleared',1.5)}],home:['Home: rest (free)',0,()=>{P.hp=100;wanted=0;persist();say('Full HP, game saved',2)}]};
$('use').onpointerdown=()=>{const q=nearPlace();if(!q)return;const[,cost,fn]=USE[q.id];if(save.money<cost){say('Not enough money',1.5);return}save.money-=cost;fn();persist()};
function goHome(){screen='home';paused=true;firing=false;unstick();for(const k in brake)brake[k]=false;$('hud').hidden=true;$('home').hidden=false;panel()}
const mc2=$('mc2'),m2=mc2.getContext('2d');let view={x:400,z:345,k:1},drag=null;
const loc=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
function bigDraw(){const w=mc2.clientWidth,h=mc2.clientHeight,d=Math.min(devicePixelRatio||1,2);mc2.width=w*d;mc2.height=h*d;m2.setTransform(d,0,0,d,0,0);
drawMap(m2,(x,z)=>[w/2-(x-view.x)*view.k,h/2-(z-view.z)*view.k],view.k,w,h,false)}
function openMap(){paused=true;firing=false;unstick();for(const k in brake)brake[k]=false;$('bigmap').hidden=false;view={x:50,z:330,k:Math.min(mc2.clientWidth/1900,mc2.clientHeight/790)};bigDraw()}
$('mapb').onclick=$('map').onclick=openMap;$('mclose').onclick=()=>{$('bigmap').hidden=true;paused=false};
$('zin').onclick=()=>{view.k=Math.min(8,view.k*1.5);bigDraw()};$('zout').onclick=()=>{view.k=Math.max(.3,view.k/1.5);bigDraw()};$('zme').onclick=()=>{view.x=P.x,view.z=P.z;view.k=Math.max(view.k,3.5);bigDraw()};
mc2.onpointerdown=e=>{mc2.setPointerCapture(e.pointerId);const p=loc(e);drag={p,q:p,moved:0}};
mc2.onpointermove=e=>{if(!drag)return;const p=loc(e);drag.moved+=Math.hypot(p[0]-drag.q[0],p[1]-drag.q[1]);view.x+=(p[0]-drag.q[0])/view.k;view.z+=(p[1]-drag.q[1])/view.k;drag.q=p;bigDraw()};
mc2.onpointerup=e=>{if(drag&&drag.moved<10){const[px,py]=drag.p,x=view.x-(px-mc2.clientWidth/2)/view.k,z=view.z-(py-mc2.clientHeight/2)/view.k;way=way&&Math.hypot(way.x-x,way.z-z)<14/view.k?null:{x,z};bigDraw()}drag=null};
mc2.onpointercancel=()=>drag=null;
for(const t of HELP){const e=el('p',t);$('helptext').appendChild(e)}
$('helpok').onclick=()=>{$('help').hidden=true;paused=false;save.seen=1;persist()};
$('go').onclick=()=>{initAudio();
try{document.documentElement.requestFullscreen().then(()=>window.screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}
screen='play';paused=false;$('home').hidden=true;$('hud').hidden=false;layoutKey='';hud();if(!save.seen){paused=true;$('help').hidden=false}};

// ---- update ----
function update(dt){time+=dt;P.cool-=dt;calm+=dt;camHold-=dt;
if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';
if(dead&&(dead-=dt)<=0){dead=0;respawn()}
trainTick(dt);wreckTick();safeTick(dt);
if(!dead&&P.hp<100&&time-lastHit>6)P.hp=Math.min(100,P.hp+8*dt);
let ix=jx+((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0),iy=-jy+((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0);
if(P.car&&P.car.vt!='plane'){ix=(save.set.wheel?wx:0)+(brake.right?1:0)-(brake.left?1:0)+((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0);iy=(brake.gas?1:0)-(brake.rev?1:0)+((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0)}
let thr=0;if(P.car&&P.car.vt=='plane'){ix=jx+((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0);iy=-jy+(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0);thr=((brake.gas||keys.KeyW)?1:0)-((brake.rev||keys.KeyS)?1:0)}
if(dead)ix=iy=thr=0;
P.kick-=dt;if(P.chute){P.y=Math.max(0,P.y-9*dt);P.vy=0;if(!P.y){settle();sfx.land()}}else{P.vy-=22*dt;P.y=Math.max(0,P.y+P.vy*dt);if(!P.y)P.vy=0}
if(wasAir&&!P.y&&!P.car)sfx.land();wasAir=P.y>.3;
for(let i=drops.length-1;i>=0;i--){const q=drops[i];q.vy-=16*dt;q.x+=q.vx*dt;q.y=Math.max(.15+surface(q.x,q.z,q.y),q.y+q.vy*dt);q.z+=q.vz*dt;if((q.t-=dt)<=0)drops.splice(i,1)}
pools=pools.filter(q=>(q.t-=dt)>0);
P.swing-=dt;for(let i=rockets.length-1;i>=0;i--){const k=rockets[i];k.t+=dt;if(k.t>=k.dur){rockets.splice(i,1);explode(k.b[0],k.b[1],k.yb,k.rad,k.dmg,k.src)}}
if(way&&Math.hypot(way.x-P.x,way.z-P.z)<7){way=null;say('Nishaan par pahunch gaye',1.5)}
if((firing||keys.Space)&&P.car&&MODELS[P.car.kind].weap)vehFire();
if(P.car&&P.car.vt){const c=P.car;if(c.vt=='plane')flyTick(c,ix,iy,thr,dt);else trainDrive(c,iy,dt,ix);
if(camHold<=0&&P.car){const a=c.yaw+(camView!=2&&c.vt=='train'&&c.v<-1?Math.PI:0)-camYaw;camYaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*(c.vt=='plane'?6:3))}}
else if(P.car){const c=P.car,M=MODELS[c.kind],vmax=c.bike?34:M.v;c.v+=iy*(c.bike?28:M.a)*dt;c.v*=Math.pow(iy?.75:.25,dt);c.v=Math.max(-9,Math.min(vmax,c.v));
c.yaw-=ix*dt*(M.l>6&&!c.bike?1.4:2)*Math.max(-1,Math.min(1,c.v/8));
const R_=c.bike?.8:M.w*.65,ox=c.x,oz=c.z;
let bump=false;for(let k=Math.ceil(Math.abs(c.v)*dt/.6)||1,n=k;n--;)bump=move(c,Math.sin(c.yaw)*c.v*dt/k,Math.cos(c.yaw)*c.v*dt/k,R_)||bump;
if(bump){if(Math.abs(c.v)>6)sfx.crash(Math.abs(c.v));c.v*=Math.pow(.35,dt);
const d=c.v<0?-1:1;for(const t of[.4,-.4,.8,-.8,1.3,-1.3]){const y=c.yaw+t;if(!hitWall(c.x+Math.sin(y)*3*d,c.z+Math.cos(y)*3*d,R_,c.h)){c.yaw+=t*Math.min(1,dt*6);break}}}
c.jam=iy&&Math.hypot(c.x-ox,c.z-oz)<dt?(c.jam||0)+dt:0;
if(c.jam>1.2){c.jam=0;c.v=0;let best,bd=1e9;const X=800-c.x;for(const r of ROADS){const q=nearOn(r,X,c.z);if(q.d<bd){bd=q.d;best=[r,q.s]}}const q=at(best[0],best[1]);if(c.h<1){c.x=800-q.X;c.z=q.Y}else if(Math.abs(q.dX)>Math.abs(q.dY))c.z=q.Y;else c.x=800-q.X;c.yaw=Math.atan2(-q.dX,q.dY);c.h=surface(c.x,c.z,c.h);say('Vehicle pulled free',1)}
for(const o of cars)if(o!==c&&!(o.wreck&&!o.home)&&Math.abs((o.h||0)-c.h)<2.5){const dx=c.x-o.x,dz=c.z-o.z,d=Math.hypot(dx,dz),min=(c.bike?.9:Math.max(1.6,M.w*.6))+(o.bike?.9:Math.max(1.6,MODELS[o.kind].w*.6));if(d<min&&d>.01){move(c,dx/d*(min-d)*.5,dz/d*(min-d)*.5,.8);move(o,-dx/d*(min-d)*.5,-dz/d*(min-d)*.5,.8);if(Math.abs(c.v)>5)sfx.crash(Math.abs(c.v));c.v*=Math.pow(.3,dt)}}
c.st=(c.st||0)+(-ix*.5-(c.st||0))*Math.min(1,dt*10);P.x=c.x;P.z=c.z;P.h=c.h;P.yaw=c.yaw;
if(camHold<=0){const a=c.yaw-camYaw;camYaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*4)}
if(Math.abs(c.v)>7)for(const n of npcs)if(!n.dead&&Math.abs(n.h-c.h)<2&&Math.hypot(n.x-c.x,n.z-c.z)<2){sfx.crash(8);damage(n,200)}}
else{const m=Math.hypot(ix,iy);if(m>.15){P.sit=false;const s=(P.chute?14:running?12:5.5)*Math.min(1,m)*dt/m,fx=Math.sin(camYaw),fz=Math.cos(camYaw),dx=(fx*iy-fz*ix)*s,dz=(fz*iy+fx*ix)*s;if(P.chute){P.x=Math.max(-900,Math.min(960,P.x+dx));P.z=Math.max(-50,Math.min(582,P.z+dz))}else move(P,dx,dz,.6);P.yaw=Math.atan2(dx,dz);P.walk+=dt*(running?14:8);P.run=running;const k=P.walk/3.1416|0;if(k!=stepI&&!P.y){stepI=k;sfx.step(running)}}else P.walk=0;
if((firing||keys.Space))shoot()}
const cops=npcs.filter(n=>n.type=='cop'&&!n.dead).length;
if(wanted&&!hidden_&&cops<wanted*2&&Math.random()<dt){const a=rr(0,6.3),x=P.x+Math.sin(a)*30,z=P.z+Math.cos(a)*30;if(!hitWall(x,z,.6,P.h))npc('cop',x,z,{h:surface(x,z,P.h)})}
if(wanted>=2&&!hidden_&&cars.filter(c=>c.cop).length<wanted-1&&Math.random()<dt*.4){const p=roadPt(P,40,80);car(p.x,p.z,Math.atan2(P.x-p.x,P.z-p.z),false,true)}
if(wanted&&calm>15&&!npcs.some(n=>n.type=='cop'&&!n.dead&&Math.hypot(n.x-P.x,n.z-P.z)<25)){wanted--;calm=10}
for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(c.wreck)continue;
if(c.cop){const d=Math.hypot(P.x-c.x,P.z-c.z);if(!wanted||d>120){cars.splice(i,1);continue}if(hidden_)continue;
const a=Math.atan2(P.x-c.x,P.z-c.z)-c.yaw;c.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*3);
if(d>6){if(move(c,Math.sin(c.yaw)*16*dt,Math.cos(c.yaw)*16*dt,1.6))c.yaw+=dt*4}else if(P.car&&Math.abs((P.h||0)-(c.h||0))<4)hurt(6*dt)}
else if(c.ai){const x=c.x,z=c.z;traffic(c,dt);
const side=(c.x-x)*Math.cos(c.yaw)-(c.z-z)*Math.sin(c.yaw),t=Math.abs(side)>.5?0:Math.max(-.45,Math.min(.45,side/(dt||1)*.12));c.st=(c.st||0)+(t-(c.st||0))*Math.min(1,dt*8)}
if(c.cop){const a=Math.atan2(P.x-c.x,P.z-c.z)-c.yaw;c.st=Math.max(-.5,Math.min(.5,Math.atan2(Math.sin(a),Math.cos(a))))}}
let civs=0;
for(let i=npcs.length-1;i>=0;i--){const n=npcs[i],d=Math.hypot(P.x-n.x,P.z-n.z);
if(n.dead){if(time-n.dead>(n.type=='gang'?20:n.type=='soldier'?30:8)){npcs.splice(i,1);if(n.type=='gang')setTimeout(()=>gang(n.home),8000);if(n.type=='soldier')soldier(n.post)}continue}
if(n.type=='civ'){if(d>150){npcs.splice(i,1);continue}civs++}
if(n.type=='cop'&&(!wanted&&d>15||d>90)){npcs.splice(i,1);continue}
let vx=0,vz=0,sp=0;n.cool-=dt;n.flee-=dt;
const hostile=n.type=='cop'?wanted>0&&!hidden_:n.type=='soldier'?alarm>time&&d<40&&!hidden_:(n.type=='gang'||n.type=='boss')&&d<26;
if(hostile&&!dead){const see=sight(n,P);n.yaw=Math.atan2(P.x-n.x,P.z-n.z);
if(d>(n.type=='cop'?2:11)||!see){vx=(P.x-n.x)/d;vz=(P.z-n.z)/d;sp=n.type=='cop'?6:3.5}
if(n.type=='cop'&&wanted<3&&d<2.4&&!P.car&&!firing&&Math.abs(n.h-P.h)<3){end('BUSTED')}
else if(see&&d<22&&n.cool<=0&&(n.type!='cop'||wanted>=2)){n.cool=rr(.9,1.8);bang(.15);n.aim=time+.6;shots.push({a:[n.x,n.z],b:[P.x,P.z],t:.06,h:n.h});if(Math.random()<.6){hurt(1);if(!P.car)bleed(P.x,P.z,1.5+P.y+P.h)}}}
else if(n.type=='soldier'){}
else if(n.flee>0){vx=(n.x-P.x)/(d||1);vz=(n.z-P.z)/(d||1);sp=6}
else if(n.type=='civ'){vx=n.ax*n.dir;vz=n.az*n.dir;sp=2}
n.run=sp>3;if(sp){if(!hostile)n.yaw=Math.atan2(vx,vz);if(move(n,vx*sp*dt,vz*sp*dt,.5))n.dir*=-1;n.walk+=dt*sp*1.6}else n.walk=0}
if(civs<26)civ();
if(!P.car&&!dead)solid(P);
for(const n of npcs)if(!n.dead)solid(n);
if(!dead)missionTick(dt);
shots=shots.filter(s=>(s.t-=dt)>0)}

// ---- drawing ----
const BLK=[.05,.05,.06],SHOE=[.92,.92,.94];
const HEROES=[['Skater','skater-masculine','m'],['Adventurer','adventurer','m'],['Girl','skater-feminine','f'],['Cyborg','cyborg-feminine','f'],['Don','criminal-masculine','m']];
function person(n,gun,hero){const s0=n.type=='boss'?1.35:1,ground=n.h||0;
const look=hero!=null?HEROES[hero]:n.type=='cop'||n.type=='soldier'?['','police','m']:n.type=='gang'?HEROES[4]:n.type=='boss'?HEROES[3]:HEROES[n.v%3];
const F=CHR[look[2]],moved=n.walk&&n.walk!==n.lw;n.lw=n.walk;if(moved)n.mt=time;const moving=time-(n.mt||-9)<.12&&n.walk;
let fr;const phaseI=()=>Math.floor(n.walk/6.2832*8)%8;
if(n.dead)fr=F.die[Math.min(2,Math.floor((n.deadFor??time-n.dead)*5))];
else if(n.sit)fr=F.sit[0];else if(n.y>.05&&!n.ride)fr=F.jump[0];
else if(n.kick>0)fr=F.kick[Math.min(3,Math.floor((1-n.kick/.35)*4))];
else if(n.swing>0)fr=F.hit[Math.min(2,Math.floor((1-n.swing/.25)*3))];
else if(moving)fr=(n.run?F.run:F.walk)[phaseI()];
else if(n.aim>time)fr=F.aim[0];else fr=F.idle[0];
const y=[n.x,(n.y||0)+ground,n.z];
if(Math.hypot(n.x-P.x,n.z-P.z)<40&&!n.ride&&!n.chute)shadow(n.x,n.z,n.yaw,.8,.6,ground);
draw(fr,y,n.yaw,[s0,s0,s0],[0,0,0],n.tint||[1,1,1],0,TX[look[1]]);if(n.chute){draw(ball,[n.x,y[1]+3.6,n.z],n.yaw,[4.6,1.6,3],[0,0,0],[1,.45,.1]);for(const e of[-1,1])draw(unit,[n.x,y[1]+2.6,n.z],n.yaw,[.05,2,.05],[e*1.2,0,0],[.9,.9,.9])}
if(gun&&!n.dead&&!n.sit){const h=fr.hand;for(const[m,x,py,z,w,hh,d,c]of GUNPARTS[hero!=null?P.gun:n.type=='cop'?0:n.type=='boss'||n.type=='soldier'?3:1])draw(m,y,n.yaw,[w*s0,hh*s0,d*s0],[(h[0]+x)*s0,(h[1]+py)*s0,(h[2]+.15+z)*s0],c)}}
const STEEL=[.3,.32,.36],WOOD=[.48,.28,.12],OLIVE=[.25,.34,.18];
const GUNPARTS=[
[[unit,0,.03,.12,.12,.15,.45,BLK],[unit,0,-.1,-.05,.11,.22,.14,BLK]],
[[unit,0,.03,.15,.15,.2,.6,STEEL],[unit,0,-.2,.18,.1,.36,.14,BLK],[cyl,0,.05,.55,.08,.08,.25,BLK],[unit,0,-.1,-.08,.11,.2,.14,BLK]],
[[unit,0,.06,.45,.1,.1,1.1,STEEL],[unit,0,-.05,.45,.16,.13,.4,WOOD],[unit,0,-.02,-.18,.13,.2,.5,WOOD]],
[[unit,0,.04,.2,.13,.18,.75,BLK],[unit,0,.07,.75,.07,.07,.5,STEEL],[unit,0,-.2,.28,.1,.34,.16,WOOD],[unit,0,-.03,-.34,.12,.2,.42,WOOD],[unit,0,.19,.5,.05,.1,.05,BLK]],
[[unit,0,.04,.3,.12,.16,.9,OLIVE],[unit,0,.07,1.05,.07,.07,.9,BLK],[unit,0,.24,.25,.11,.11,.55,BLK],[unit,0,-.02,-.3,.13,.22,.45,OLIVE]],
[[unit,0,.2,.15,.34,.34,1.5,OLIVE],[unit,0,.2,.95,.44,.44,.18,BLK],[unit,0,.2,-.65,.44,.44,.18,BLK],[unit,0,-.08,.15,.11,.25,.15,BLK]],
[[unit,0,.15,.45,.13,.13,1.1,WOOD],[unit,0,.15,.85,.19,.19,.45,WOOD]],
[[unit,0,.05,.22,.1,.13,.55,STEEL],[cyl,0,.05,.05,.2,.2,.2,BLK],[unit,0,-.12,-.08,.11,.22,.14,WOOD]],
[[unit,0,.05,.2,.18,.22,.95,BLK],[unit,0,.07,.95,.09,.09,.6,STEEL],[unit,0,-.18,.2,.26,.3,.26,OLIVE],[unit,0,-.02,-.4,.13,.22,.45,BLK]],
[[unit,0,.12,.35,.26,.26,.8,OLIVE],[unit,0,.12,.8,.3,.3,.15,BLK],[unit,0,-.1,0,.12,.25,.15,BLK],[unit,0,.02,-.3,.14,.2,.35,BLK]],
[[unit,0,.05,.35,.12,.14,.9,STEEL],[unit,0,-.12,.1,.2,.2,.5,[.8,.15,.1]],[unit,0,.05,.85,.18,.18,.14,[1,.55,.05]]],
[[unit,0,.15,.1,.1,.1,.4,BLK],[unit,0,.15,.34,.22,.06,.06,[.9,.75,.2]],[unit,0,.15,1,.05,.11,1.3,[.85,.88,.94]]],
[[unit,0,.05,.25,.16,.2,.85,[.85,.87,.92]],[unit,0,.05,.8,.09,.09,.35,[.1,.9,1]],[unit,0,.18,.2,.06,.06,.6,[.1,.9,1]],[unit,0,-.12,-.05,.11,.2,.14,BLK]]];
function shadow(x,z,yaw,w,l,h=0){draw(unit,[x,h+.15,z],yaw,[w,.01,l],[0,0,0],[.1,.1,.12])}
function bikeDraw(c){const y=[c.x,c.h||0,c.z],part=(mesh,x,py,z,w,h,d,col)=>draw(mesh,y,c.yaw,[w,h,d],[x,py,z],col,c.p);
shadow(c.x,c.z,c.yaw,.8,2.6,c.h);
for(const b of[-1,1.05]){const f=b>0,at=f?[c.x+Math.sin(c.yaw)*b,y[1]-b*Math.tan(c.p||0),c.z+Math.cos(c.yaw)*b]:y,a=c.yaw+(f?c.st||0:0),off=[0,.46,f?0:b];
draw(wheel,at,a,[.26,.92,.92],off,BLK,c.p);draw(wheel,at,a,[.3,.46,.46],off,[.75,.77,.8],c.p)}
part(unit,0,.62,0,.34,.3,1.5,[.25,.26,.3]);part(ball,0,.95,.35,.56,.46,1,c.col);part(unit,0,.95,-.45,.4,.16,.95,BLK);part(ball,0,.95,-1.05,.4,.3,.6,c.col);
part(unit,0,1,.88,.2,.8,.16,[.75,.77,.8]);part(unit,0,1.42,.78,.95,.08,.08,BLK);part(ball,0,1.18,1.02,.36,.3,.22,[1,.96,.75]);part(cyl,.24,.46,-.6,.14,.2,.14,[.75,.77,.8])}
function carDraw(c){if(c.bike)return bikeDraw(c);const m=MODELS[c.kind],y=[c.x,c.h||0,c.z],part=(mesh,x,py,z,W_,h,d,col)=>draw(mesh,y,c.yaw,[W_,h,d],[x,py,z],col,c.p);
shadow(c.x,c.z,c.yaw,m.w*.95,m.l*.95,c.h);
if(m.mesh&&!c.police){const tn=c.wreck?[.16,.15,.15]:[1,1,1];draw(m.mesh,y,c.yaw,[1,1,1],[0,0,0],tn,c.p);
if(m.tur){const[tm,ty,tz]=m.tur,ay=P.car===c?camYaw:c.yaw;draw(tm,[c.x+Math.sin(c.yaw)*tz,y[1]+(tm===turretGun?ty:0),c.z+Math.cos(c.yaw)*tz],ay,[1,1,1],[0,0,0],tn)}const co=Math.cos(c.yaw),si=Math.sin(c.yaw),p=c.p||0;
for(const w of m.fw||[])draw(w.m,[c.x+w.x*co+w.z*si,y[1]-w.z*Math.tan(p)+w.y,c.z-w.x*si+w.z*co],c.yaw+(c.st||0),[1,1,1],[0,0,0],[1,1,1],p);return}
if(!m.k&&!c.police){const w=m.w/2,half=m.l/2,glass=[.16,.27,.4],G0=[.1,.5,.22],Y=[.98,.8,.1];
part(wheel,0,.38,half-.35,.3,.76,.76,BLK);for(const a of[-1,1])part(wheel,a*(w-.1),.38,-half+.55,.4,.76,.76,BLK);
part(unit,0,.75,-.25,m.w,.7,2.3,G0);part(ball,0,.95,1,1,1.1,1,G0);part(unit,0,2.2,-.2,m.w+.1,.2,2.6,Y);
for(const a of[-1,1]){part(unit,a*(w-.08),1.6,-1.35,.12,1.1,.12,Y);part(unit,a*(w-.08),1.6,.85,.1,1.1,.1,BLK)}
part(unit,0,1.65,-1.4,m.w,.9,.1,Y);part(unit,0,1.7,.9,m.w-.3,.75,.06,glass);part(ball,0,1,1.52,.3,.3,.15,[1,.96,.75]);return}
const g=M[c.police?'c_police':m.k],S3=[CS,CS,CS];
const tn=c.wreck?[.15,.15,.15]:[1,1,1];if(g.m)draw(g.m,y,c.yaw,S3,[0,0,0],tn,c.p);if(g.pm)draw(g.pm,y,c.yaw,S3,[0,0,0],c.wreck?tn:c.col,c.p);
if(c.police&&(c.cop||c===P.car)){const f=(time*6|0)%2,hy=g.h*CS+.05;part(unit,-.35,hy,0,.5,.2,.3,f?[1,.15,.15]:[.4,0,0]);part(unit,.35,hy,0,.5,.2,.3,f?[0,0,.35]:[.2,.4,1])}}
function camera(){const home=screen=='home'||screen=='load',asp=cv.width/cv.height,V_=viewSpec(),dist=V_.d,h=V_.h,fx=Math.sin(camYaw),fz=Math.cos(camYaw),up=P.car?(P.car.vt=='plane'?P.car.alt:P.h||0):(P.h||0)+(P.chute?P.y:0),deep=up<-.5;
let d=dist;if(!V_.first&&!deep&&!(P.car&&P.car.vt=='train'))while(d>2&&wallAt(P.x-fx*d,P.z-fz*d,.3,up+2))d-=.5;if(deep&&!V_.first)d=Math.min(d,11);
const pitch=P.car&&P.car.vt=='plane'?P.car.pitch:0;
let e=[P.x-fx*d,h+up+(dist-d)*.25-pitch*d*.4,P.z-fz*d],t=[P.x+fx*4,1.8+up+pitch*5,P.z+fz*4];
if(V_.first){e=[P.x-fx*d,up+h,P.z-fz*d];t=[e[0]+fx*10,e[1]-1+pitch*10,e[2]+fz*10]}
if(deep&&!V_.first){e[0]=Math.max(TUN.x-4.5,Math.min(TUN.x+4.5,e[0]));e[1]=Math.min(e[1],up<-4?up+4.3:up+h)}
if(e[1]<.6&&!deep&&up>-.5)e[1]=.6;
if(home){e=[HX+1.2,2.7,HZ-7.5];t=[HX+1.2,1.7,HZ]}
const nm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const z=nm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=nm(cr([0,1,0],z)),y=cr(z,x);
const V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];
const F=1/Math.tan(asp<1?.68:.52),n=1,fr=1300,Pm=[F/asp,0,0,0,0,F,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0],M=[];
for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=Pm[k*4+r]*V[c*4+k];M.push(s)}
gl.uniformMatrix4fv(U.vp,false,M)}
const mc=$('map').getContext('2d'),ME={type:'me'};
const ICON=(c,a,b,col,tag)=>{c.fillStyle=col;c.fillRect(a-10,b-10,20,20);c.fillStyle='#fff';c.font='bold 15px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(tag,a,b+1)};
const LABELS=[['✈ Airport',150,470],['Industrial Area',115,278],['Village Area',55,45],['Downtown City',400,520],['Shopping Mall',400,310],['Hospital',325,252],['University',500,280],['Railway Station',598,322],['Bus Terminal',698,252],['Stadium',556,462],['Lake & Resort',670,455],['Central Park',400,130],['Police',600,182],['Fire Station',612,104],['Residential',250,122],['South Zone',450,52],['Army Base',-70,300],['Tunnel Road',425,70],['Dam & Reservoir',400,606],['Mountain Region',400,665]];
let MAPIMG;function mapImage(){const c=document.createElement('canvas');c.width=3760;c.height=1560;const g=c.getContext('2d');g.scale(2,2);g.translate(180,0);const Y=v=>720-v,
path=p=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,Y(b)):g.moveTo(a,Y(b)))},fill=(p,col)=>{path(p);g.closePath();g.fillStyle=col;g.fill()},line=(p,w,col)=>{path(p);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
g.fillStyle='#4e8a3c';g.fillRect(-180,0,1880,780);g.lineJoin='round';g.lineCap='round';
g.fillStyle='#8d877b';g.fillRect(-180,0,1050,Y(620));for(let X=-144;X<840;X+=44){fill([[X-28,625],[X,700],[X+28,625]],'#6f6a62');fill([[X-9,676],[X,700],[X+9,676]],'#f4f6ff')}
fill(RING.p,'#679c4c');for(const[x0,y0,w,d,col]of[[245,350,300,205,'#9a9b98'],[53,213,138,130,'#8f877b'],[90,398,140,140,'#7d8f68']])g.fillStyle=col,g.fillRect(x0,Y(y0+d),w,d);
for(const[cx,cy,r,col]of[[400,130,42,'#67c24e'],[556,462,36,'#d9dbe2'],[556,462,24,'#3cae3c']]){g.fillStyle=col;g.beginPath();g.arc(cx,Y(cy),r,0,7);g.fill()}
line(RIVER,22,'#2f8fc4');fill(LAKE,'#2f8fc4');fill(RESV,'#2f8fc4');
for(const r of ROADS)line(r.p,r.w,r.dirt?'#a98d63':r.hw?'#2b2e36':'#43474f');
for(const d of DECKS){const p=d.ax?[[800-d.x1,d.c],[800-d.x0,d.c]]:[[800-d.c,d.z0],[800-d.c,d.z1]];line(p,12,'#d9a520');line(p,8,'#565b66')}
for(const[x,z,w,d,col]of BOXES){g.fillStyle=`rgb(${col.map(v=>v*255|0)})`;g.fillRect(800-x-w,Y(z+d),w,d)}
g.fillStyle='#e8e8ee';g.fillRect(97,Y(428),120,10);g.fillRect(97,Y(458),120,10);g.lineCap='butt';for(const L of RAILS){line(L.p,6,'#3a2a1c');g.setLineDash([3,3]);line(L.p,3,'#e8e2d0');g.setLineDash([])}
for(const p of LINKS){line(p,4,'#3a2a1c');line(p,1.5,'#e8e2d0')}
g.fillStyle='#7a7d86';g.fillRect(TUN.x*0+419,Y(246),12,262);g.setLineDash([6,5]);line([[425,-16],[425,246]],2,'#ffd23a');g.setLineDash([]);
g.fillStyle='#2b7fa8';g.fillRect(866,0,834,780);fill(ISLE,'#679c4c');for(const r of ROADS)if(r.p.some(q=>q[0]>900))line(r.p,r.w,'#4a4c55');g.setLineDash([6,4]);line([[690,175],[1560,175]],5,'#222');g.setLineDash([]);
for(const[t,X,Y]of[['Port',1370,515],['Downtown',1375,225],['Island Airstrip',1380,60],['Taj View',1520,300],['Sea Rail Bridge',1010,175],['Sea Road Bridge',1010,355]])LABELS.push([t,X,Y]);
return c}
function drawMap(c,T,k,w,h,mini){MAPIMG||(MAPIMG=mapImage());c.fillStyle='#4e8a3c';c.fillRect(0,0,w,h);const[ox,oy]=T(980,720);c.drawImage(MAPIMG,ox,oy,1880*k,780*k);
if(!mini){c.font=`700 ${Math.max(10,Math.min(15,k*8))}px system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='#000a';c.fillStyle='#fff';for(const[t,X,Y]of LABELS){const[a,b]=T(800-X,Y);c.strokeText(t,a,b);c.fillText(t,a,b)}}
const dot=(x,z,col,r)=>{let[a,b]=T(x,z);if(mini){const dx=a-104,dy=b-104,l=Math.hypot(dx,dy);if(l>90){a=104+dx/l*90;b=104+dy/l*90}}c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,7);c.fill()};
if(!mini)for(const v of cars)if(!v.ai)dot(v.x,v.z,v.police?'#2456c9':v.bike?'#ff9f1c':'#fff',3);
for(const n of npcs)if(!n.dead&&n.type!='civ'&&(!mini||Math.hypot(n.x-P.x,n.z-P.z)<60))dot(n.x,n.z,n.type=='cop'?'#4a7dff':'#ff3344',4);
for(const q of[...PLACES,...SAFES.map(o=>({x:o.x,z:o.z,col:'#1c9a55',tag:'S'})),...STATIONS.map(o=>({x:800-o.X,z:o.Y,col:'#7a3fb0',tag:'T'}))]){const[a,b]=T(q.x,q.z);if(mini&&Math.hypot(a-104,b-104)>92)continue;ICON(c,a,b,q.col,q.tag)}
for(const t of TRAINS)dot(t.x,t.z,'#ff7ad9',4);for(const p of PLANES)if(!p.wreck)dot(p.x,p.z,'#7fe7ff',4);
if(way)dot(way.x,way.z,'#c34dff',8);const t=target();dot(t.x,t.z,'#ffc93c',8);
const[a,b]=T(P.x,P.z),[a2,b2]=T(P.x+Math.sin(P.yaw),P.z+Math.cos(P.yaw));c.save();c.translate(a,b);c.rotate(Math.atan2(a2-a,b-b2));c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-11);c.lineTo(7,8);c.lineTo(-7,8);c.closePath();c.stroke();c.fill();c.restore()}
function minimap(){drawMap(mc,(x,z)=>[104-(x-P.x)*1.5,104-(z-P.z)*1.5],1.5,208,208,true)}
// north-up map: screen up = +z
let mf=0,scale=1.25,ft=16,fl=performance.now(),tune=0;
function frame(){{const on=!!save.set.wheel;$('g').classList.toggle('whl',on);const h=!(on&&P.car&&!$('left').hidden);if(h&&!$('wheel').hidden)wu();$('wheel').hidden=h}
const now=performance.now();ft+=(Math.min(100,now-fl)-ft)*.05;fl=now;
const Q=save.set.gfx;if(Q==1&&!paused&&++tune>90){if(ft>29&&scale>.75){scale-=.15;tune=0}else if(ft<19&&scale<1.5){scale+=.1;tune=0}}
const dpr=Math.min(devicePixelRatio||1,Q==0?.85:Q==2?2:scale),w=cv.clientWidth*dpr|0,h=cv.clientHeight*dpr|0;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
const slow=Q==1&&scale<.95,DET=Q==0||slow?75:Q==2?190:125,VIEW=Q==0||slow?300:Q==2?560:430;
gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);camera();
const Z=[0,0,0],I=[1,1,1];gl.uniform1f(U.time,time%600);gl.uniform1f(U.wet,0);
gl.uniform2f(U.fog,330,1500);draw(mountM,Z,0,I,Z,I);
gl.uniform2f(U.fog,VIEW*.35,VIEW*1.15);draw(world,Z,0,I,Z,I);draw(extraW,Z,0,I,Z,I);
gl.uniform1f(U.wet,1);draw(waterM,Z,0,I,Z,I);gl.uniform1f(U.wet,0);
const home=screen=='home'||screen=='load',cx=home?HX:P.x,cz=home?HZ:P.z,vx=home?0:Math.sin(camYaw),vz=home?1:Math.cos(camYaw);
for(const k of chunks){const dx=k.x-cx,dz=k.z-cz,d=Math.hypot(dx,dz),f=dx*vx+dz*vz;if(d>VIEW||(d>80&&(f<-30||Math.abs(dx*vz-dz*vx)>f*(w/h*.62)+75)))continue;const m=d<DET?k.m:k.l;if(m.n)draw(m,Z,0,I,Z,I)}
if(Math.hypot(WHEEL.x-cx,WHEEL.z-cz)<VIEW)for(let i=0;i<10;i++){const a=i*.6283+time*.25;draw(unit,[WHEEL.x,WHEEL.y+Math.sin(a)*12-1,WHEEL.z+Math.cos(a)*12],0,[2.6,2,2],Z,PAINT[i%5])}
for(const c of cars){if(Math.hypot(c.x-cx,c.z-cz)>(DET<100?120:175))continue;const l=c.bike?2.4:MODELS[c.kind].l,fx=Math.sin(c.yaw)*l/2,fz=Math.cos(c.yaw)*l/2;c.p=c.h>.01||c.h<-.01||overDeck(c.x,c.z)?-Math.atan2(surface(c.x+fx,c.z+fz,c.h)-surface(c.x-fx,c.z-fz,c.h),l):0;carDraw(c);if(c.bike&&c.ai)person({type:'me',x:c.x,z:c.z,h:c.h,y:.45,ride:1,sit:true,yaw:c.yaw,walk:0},false,cars.indexOf(c)%5)}
for(const j of SIGS){const X=800-j.X,Zz=j.Y;if(Math.hypot(X-cx,Zz-cz)>80)continue;for(const a of[-j.ox,j.ox])for(const b of[-j.oz,j.oz])for(const ns of[1,0]){const col=green(ns)?[.1,1,.2]:amber(ns)?[1,.8,0]:[1,.08,.05];draw(unit,[X+a,5.2+(ns?.2:-.2),Zz+b],0,ns?[.26,.26,.66]:[.66,.26,.26],Z,col)}}
for(const n of npcs)if(Math.hypot(n.x-P.x,n.z-P.z)<110)person(n,n.type!='civ');
extraDraw(cx,cz,DET<100?190:300);
if(home){person({type:'me',x:HX,z:HZ,yaw:homeYaw,walk:0},true,save.look.hero);carDraw({x:HX+4.6,z:HZ+1.5,h:0,yaw:2.3,p:0,kind:save.look.model,col:PAINT[save.look.ride]})}
else if(P.car&&P.car.bike)person({type:'me',x:P.x,z:P.z,h:P.h,y:.45,ride:1,sit:true,yaw:P.yaw,walk:0},false,save.look.hero);
else if(!P.car){Object.assign(ME,{chute:P.chute,swing:P.swing,x:P.x,z:P.z,h:P.h,y:P.y,sit:P.sit,kick:P.kick,yaw:P.yaw,walk:P.walk,run:P.run,aim:P.aim,dead:dead>0,deadFor:3-dead});person(ME,true,save.look.hero)}
for(const q of pools)draw(unit,[q.x,.16+surface(q.x,q.z,P.h+1),q.z],0,[q.s,.04,q.s],[0,0,0],[.5,.02,.03]);
for(const q of drops)draw(unit,[q.x,q.y,q.z],0,[q.s||.14,q.s||.14,q.s||.14],[0,0,0],q.c||[.75,.03,.05]);
for(const k of rockets){const f=k.t/k.dur,x=k.a[0]+(k.b[0]-k.a[0])*f,z=k.a[1]+(k.b[1]-k.a[1])*f,yw=Math.atan2(k.b[0]-k.a[0],k.b[1]-k.a[1]),ry=k.ya+(k.yb-k.ya)*f+Math.sin(f*3.1416)*(k.arc||0);draw(unit,[x,ry,z],yw,[.3,.3,1],[0,0,0],[.25,.34,.18]);if(!k.arc)draw(ball,[x,ry,z],yw,[.45,.45,.6],[0,0,-.7],[1,.6,.1])}
for(const s of shots){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=Math.hypot(dx,dz);draw(unit,[s.a[0],1.4+(s.h||0),s.a[1]],Math.atan2(dx,dz),[s.w||.08,s.w||.08,l],[0,0,l/2],s.col||[1,.9,.3])}
const t=target();draw(unit,[t.x,14+(t.h||0)+Math.sin(time*3),t.z],time,[1,4,1],[0,0,0],[1,.8,.2]);
if(way)draw(unit,[way.x,10,way.z],time,[.7,16,.7],[0,0,0],[.75,.3,1]);
if(!(mf++&3))minimap();
hud()}
// ================= HUD, CAMERA, SPEEDOMETER, CONTROL CUSTOMISER =================
const MODE_IDS={foot:['stick','fire','jump','kick','run','sit','wpn','car'],car:['left','right','gas','rev','car','horn','cam','fire','doors'],plane:['stick','gas','rev','car','cam','fire'],train:['left','right','gas','rev','car','horn','cam','doors']};
const ALL_IDS=[...new Set(Object.values(MODE_IDS).flat())];
const MODE_NAMES={foot:'On Foot',car:'Car / Bike / Army',plane:'Aircraft',train:'Train'};
let editMode=null,editSel=null,camView=0,layoutKey='';
const driveMode=()=>editMode||(!P.car?'foot':P.car.vt||'car');
function applyLayout(mode){const L=(save.layout||{})[mode]||{};
for(const id of ALL_IDS){const b=$(id),p=L[id];if(p){b.style.left=p.x*100+'%';b.style.top=p.y*100+'%';b.style.right=b.style.bottom='auto';b.style.transform=`translate(-50%,-50%) scale(${p.s})`}else b.style.left=b.style.top=b.style.right=b.style.bottom=b.style.transform=''}}
const label=(id,t)=>{const e=$(id).querySelector('b');if(e&&e.textContent!==t)e.textContent=t};
function show(id,v){const e=$(id);if(e.hidden==v)e.hidden=!v}
function hud(){const mode=driveMode(),c=P.car,m=c&&MODELS[c.kind],ed=!!editMode;
const key=mode+'|'+JSON.stringify((save.layout||{})[mode]||0);if(key!=layoutKey){layoutKey=key;applyLayout(mode);$('hud').dataset.mode=mode}
const veh=ed?null:nearVehicle(),set=new Set(MODE_IDS[mode]);
if(!ed){if(mode=='foot'&&!veh)set.delete('car');if(mode=='car'){if(!(m&&m.weap))set.delete('fire');if(!isBus(c))set.delete('doors');if(c&&c.bike)set.delete('doors')}if(mode=='plane'&&!(m&&m.weap))set.delete('fire')}
for(const id of ALL_IDS)show(id,set.has(id));
const fly=mode=='plane',air=c&&c.vt=='plane'&&c.alt>3;
label('car',c?(air?'Parachute':'Exit'):veh?(veh.vt=='train'?'Board Train':veh.vt=='plane'?'Fly Plane':veh.bike?'Ride Bike':'Enter Vehicle'):'Enter Vehicle');
label('gas',fly?'Throttle':'Accelerate');label('rev',fly?'Slow / Land':mode=='train'?'Brake / Back':'Brake');label('fire',!c&&!ed?(GUNS[P.gun].melee?'Swing':'Fire'):'Fire');
label('stick',fly?'Turn / Climb':'Move');label('doors',c&&c.vt=='train'?'Board Riders':'Open Doors');
show('speedo',!!c&&!ed);show('stat',!ed);show('badge',!ed);show('mis',!ed);show('top',!ed);
const q=nearPlace(),ub=$('use');show('use',!!q&&!ed);if(q)ub.textContent=USE[q.id][0];
show('safe',!ed&&hidden_);
$('hpn').textContent='HP '+Math.max(0,Math.ceil(P.hp))+'/100';$('hp').style.width=Math.max(0,P.hp)+'%';$('money').textContent='₹'+save.money.toLocaleString('en-IN');$('lvl').textContent='Lv. '+(1+(save.mis/3|0));
$('ammo').textContent=(c&&m.weap?({mg:'Machine gun',cannon:'Tank cannon',missile:'Missiles'})[m.weap]:GUNS[P.gun].n+(GUNS[P.gun].melee?'':' · '+save.ammo[P.gun]))+(P.armor>0?' · Armor '+Math.ceil(P.armor):'');
$('stars').textContent='★'.repeat(wanted);$('mtext').textContent=missionText();
if(c&&!ed)speedo()}
const sp=$('speedo').getContext('2d');
function speedo(){const c=P.car,m=MODELS[c.kind],v=Math.abs(c.v),kmh=Math.round(v*3.6),f=Math.min(1,v/m.v),A0=2.36,A=4.71;
sp.clearRect(0,0,184,184);sp.fillStyle='#0b0e1cdd';sp.beginPath();sp.arc(92,92,90,0,7);sp.fill();sp.lineWidth=12;
for(const[a,b,col]of[[0,.4,'#27c4e8'],[.4,.7,'#4ee05a'],[.7,1,'#ff4040']]){sp.strokeStyle=col;sp.beginPath();sp.arc(92,92,78,A0+A*a,A0+A*b);sp.stroke()}
sp.strokeStyle='#fff';sp.lineWidth=5;const a=A0+A*f;sp.beginPath();sp.moveTo(92+Math.cos(a)*62,92+Math.sin(a)*62);sp.lineTo(92+Math.cos(a)*88,92+Math.sin(a)*88);sp.stroke();
sp.fillStyle='#fff';sp.textAlign='center';sp.textBaseline='middle';sp.font='900 46px system-ui,sans-serif';sp.fillText(kmh,92,82);sp.font='700 16px system-ui,sans-serif';sp.fillText('KM/H',92,116);
sp.fillStyle='#ffc93c';sp.fillText(c.vt=='plane'?'ALT '+Math.round(c.alt*3)+' m':c.v<-.5?'R':v<.5?'N':'Gear '+Math.min(5,1+(f*5|0)),92,146)}
// ----- camera -----
function viewSpec(){const c=P.car;if(!c)return{d:9,h:4.6};const m=MODELS[c.kind];
if(camView==2)return{d:-(c.vt=='train'?7.4:m.l*.32),h:c.vt=='train'?4.6:c.vt=='plane'?4.6:Math.max(1.9,m.h+.25),first:1};
const d=c.vt=='train'?(c.n-1)*14.6+22:c.vt=='plane'?m.l*1.5+4:Math.max(12,m.l*2),h=c.vt=='train'?15:c.vt=='plane'?8:Math.max(5,m.h*1.7);return camView==1?{d:d*1.7,h:h*2}:{d,h}}
// ----- control customiser -----
function openEditor(){screen='edit';paused=true;editMode=driveMode();editSel=null;$('home').hidden=true;$('pause').hidden=true;$('hud').hidden=false;$('editor').hidden=false;$('hud').classList.add('editing');editUI();hud()}
function editUI(){const t=$('etabs');t.textContent='';for(const k in MODE_IDS){const b=document.createElement('button');b.textContent=MODE_NAMES[k];if(k==editMode)b.className='on';b.onclick=()=>{editMode=k;editSel=null;editUI();hud()};t.appendChild(b)}
for(const id of ALL_IDS)$(id).classList.toggle('sel',id==editSel);$('einfo').textContent=editSel?'Selected: '+($(editSel).querySelector('b')?.textContent||editSel):'Drag any button to move it. Tap one, then change its size.'}
let editCloseTo='home';
function closeEditor(){persist();editMode=null;editSel=null;$('editor').hidden=true;$('hud').classList.remove('editing');for(const id of ALL_IDS)$(id).classList.remove('sel');layoutKey='';
if(editCloseTo=='game'){screen='play';paused=false;hud()}else goHome()}
// position of a button's centre as a fraction of the game area (works when the screen is rotated too)
function centreOf(b){const r=b.getBoundingClientRect(),g=$('g').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
return rot?{x:(cy-g.top)/g.height,y:(g.right-cx)/g.width}:{x:(cx-g.left)/g.width,y:(cy-g.top)/g.height}}
function slot(id){save.layout=save.layout||{};const L=save.layout[editMode]||(save.layout[editMode]={});return L[id]||(L[id]={...centreOf($(id)),s:1})}
let edrag=null;const hudEl=$('hud');
hudEl.addEventListener('pointerdown',e=>{if(!editMode)return;e.stopPropagation();e.preventDefault();const b=e.target.closest('button,#stick');if(!b||!MODE_IDS[editMode].includes(b.id))return;
editSel=b.id;const p=slot(b.id),g=hudEl.parentNode;edrag={id:e.pointerId,b,p,px:e.clientX,py:e.clientY,x:p.x,y:p.y,w:g.clientWidth,h:g.clientHeight};b.setPointerCapture(e.pointerId);editUI()},true);
hudEl.addEventListener('pointermove',e=>{if(!editMode)return;e.stopPropagation();if(!edrag||e.pointerId!=edrag.id)return;let dx=e.clientX-edrag.px,dy=e.clientY-edrag.py;if(rot)[dx,dy]=[dy,-dx];
edrag.p.x=Math.max(.04,Math.min(.96,edrag.x+dx/edrag.w));edrag.p.y=Math.max(.07,Math.min(.93,edrag.y+dy/edrag.h));layoutKey='';hud()},true);
for(const t of['pointerup','pointercancel'])hudEl.addEventListener(t,e=>{if(!editMode)return;e.stopPropagation();edrag=null},true);
hudEl.addEventListener('click',e=>{if(editMode){e.stopPropagation();e.preventDefault()}},true);
const resize=d=>{if(!editSel){$('einfo').textContent='Tap a button first';return}const p=slot(editSel);p.s=Math.max(.6,Math.min(1.8,p.s+d));layoutKey='';hud()};
$('esmall').onclick=()=>resize(-.1);$('ebig').onclick=()=>resize(.1);
$('ereset').onclick=()=>{if(save.layout)delete save.layout[editMode];editSel=null;layoutKey='';editUI();hud()};
$('edone').onclick=closeEditor;
// ----- pause, rewards, camera -----
function pauseGame(){paused=true;firing=false;unstick();for(const k in brake)brake[k]=false;$('pause').hidden=false}
$('menub').onclick=pauseGame;$('resume').onclick=()=>{$('pause').hidden=true;paused=false};
$('pctl').onclick=()=>{editCloseTo='game';openEditor()};
$('pmain').onclick=()=>{$('pause').hidden=true;tab='custom';goHome()};
$('setb').onclick=()=>{tab='settings';goHome()};
const DAY=864e5;
function rewardState(){const r=save.reward||{t:0,n:0},now=Date.now();return{ready:now-r.t>=DAY,streak:now-r.t<2*DAY?r.n:0,left:Math.max(0,DAY-(now-r.t))}}
function openRewards(){paused=true;firing=false;$('rewards').hidden=false;const r=rewardState(),amt=1000+Math.min(6,r.streak)*500;
$('rtext').textContent=r.ready?'Day '+(r.streak+1)+' reward: ₹'+amt:'Come back in '+Math.ceil(r.left/36e5)+' hour(s) for your next reward.';const b=$('claim');b.hidden=!r.ready;
b.onclick=()=>{if(!rewardState().ready)return;save.money+=amt;save.reward={t:Date.now(),n:r.streak+1};persist();jingle();openRewards()}}
$('rewb').onclick=openRewards;$('rclose').onclick=()=>{$('rewards').hidden=true;paused=screen!='play'};
function nextCam(){camView=(camView+1)%3;say(['Chase camera','Far camera','Driver camera'][camView],1)}
$('cam').onpointerdown=nextCam;$('doors').onpointerdown=()=>doors();

newMission();cars[0].col=PAINT[save.look.ride];cars[0].kind=save.look.model;
let prog=0;const li=setInterval(()=>{prog=Math.min(100,prog+4);$('fill').style.width=prog+'%';$('pct').textContent=prog+'%';if(prog==100&&!texLeft){clearInterval(li);$('load').hidden=true;goHome()}},90);
let last=performance.now();
(function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000||0));last=now;if(!paused)update(dt);frame();requestAnimationFrame(loop)})(last);
window.__t={TRAINS,PLANES,SAFES,XINGS,BUSSTOPS,STATIONS,TUN,MODELS,enter,doors,openEditor,brake,keys,fire:v=>firing=v,wanted:v=>v===undefined?wanted:(wanted=v),npcs,P,cars,ROADS,hitWall,surface,perf:()=>({ft,scale}),cam:v=>{camYaw=v;camHold=99},bleed,GUNS,swap,openMap,save,PLACES,newMission,m:()=>mis};
})();
