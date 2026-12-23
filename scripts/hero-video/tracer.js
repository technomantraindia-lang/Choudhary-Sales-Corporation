// Small GPU path tracer for the hero video: metal stock on a dark studio floor. Everything is computed at output size.
import { SCENES } from './scenes.js'

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`

const TRACE = `#version 300 es
precision highp float; precision highp int;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN; layout(location=2) out vec4 oA;
#define MAXP 40
uniform vec2 uRes; uniform int uS, uN, uFrame, uCount;
uniform vec4 uA[MAXP]; uniform vec4 uB[MAXP]; uniform vec4 uC[MAXP]; // A: centre,type  B: size,inner  C: material,seed
uniform vec3 uBmin,uBmax;
uniform vec3 uPos,uR,uU,uF; uniform float uZoom,uFocus,uLens; uniform vec2 uShift;
uniform float uSweep; uniform vec3 uWarm; uniform float uKey;

uint pcg(uint v){ uint s=v*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
uint gSeed;
float hashf(uint d){ return float(pcg(gSeed+pcg(d)))*2.3283064365386963e-10; }
vec2 rnd2(uint d){ // stratified over the samples of one pixel (Hammersley), shifted per pixel and dimension
  uint k=((d*2u+1u)*uint(uS)+d*3u)%uint(uN), b=k; b=(b<<16u)|(b>>16u); b=((b&0x55555555u)<<1u)|((b&0xAAAAAAAAu)>>1u); b=((b&0x33333333u)<<2u)|((b&0xCCCCCCCCu)>>2u);
  b=((b&0x0F0F0F0Fu)<<4u)|((b&0xF0F0F0F0u)>>4u); b=((b&0x00FF00FFu)<<8u)|((b&0xFF00FF00u)>>8u);
  return fract(vec2(hashf(d*2u+11u),hashf(d*2u+12u))+vec2((float(k)+.5)/float(uN),float(b)*2.3283064365386963e-10));
}
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float n2(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }

struct Hit{ float t; vec3 n; vec3 tg; vec3 col; float ax, ay; float id; }; // tg: direction of the grain

vec3 metal(int m){
  if(m==0) return vec3(.70,.71,.73);   // stainless
  if(m==1) return vec3(.90,.91,.925);  // aluminium
  if(m==2) return vec3(.93,.50,.32);   // copper
  if(m==3) return vec3(.90,.68,.30);   // brass
  return vec3(.30,.32,.36);            // mild steel
}

float isect(int i, vec3 ro, vec3 rd, float tm, inout int face){
  int ty=int(uA[i].w); vec3 c=ro-uA[i].xyz; vec4 b=uB[i]; float best=tm; vec3 r=rd;
  if(ty==3){ c=c.zyx; r=r.zyx; }          // coil: axis along x
  if(ty==0||ty==3){
    float a=max(dot(r.xy,r.xy),1e-9), h=dot(c.xy,r.xy), k=dot(c.xy,c.xy); float R=b.x, L=b.z, ri=b.w;
    float D=h*h-a*(k-R*R);
    if(D>0.){
      float t=(-h-sqrt(D))/a; if(t>1e-4&&t<best&&abs(c.z+t*r.z)<L){best=t;face=1;}
      float E=h*h-a*(k-ri*ri); float t2=(-h+sqrt(max(E,0.)))/a; if(ri>0.&&E>0.&&t2>1e-4&&t2<best&&abs(c.z+t2*r.z)<L){best=t2;face=3;}
      float dz=abs(r.z)<1e-6?1e-6:r.z; float t3=(-sign(dz)*L-c.z)/dz; vec2 q=c.xy+t3*r.xy; float r2=dot(q,q);
      if(t3>1e-4&&t3<best&&r2<R*R&&r2>ri*ri){best=t3;face=2;}
    }
  } else if(ty==1){
    vec3 iv=1./r, s=sign(r)*b.xyz, t0=(-s-c)*iv, t1=(s-c)*iv;
    float n=max(max(t0.x,t0.y),t0.z), f=min(min(t1.x,t1.y),t1.z);
    if(n<f&&n>1e-4&&n<best){ best=n; face= n==t0.x?1:(n==t0.y?2:3); }
  } else {                                 // hexagonal bar along z, flat side down
    const vec2 d1=vec2(.8660254,.5), d2=vec2(-.8660254,.5);
    vec4 dn=vec4(r.y,dot(r.xy,d1),dot(r.xy,d2),r.z), o=vec4(c.y,dot(c.xy,d1),dot(c.xy,d2),c.z), w=vec4(b.x,b.x,b.x,b.z);
    vec4 sg=vec4(dn.x<0.?-1.:1.,dn.y<0.?-1.:1.,dn.z<0.?-1.:1.,dn.w<0.?-1.:1.); dn=sg*max(abs(dn),vec4(1e-7));
    vec4 ta=(-sg*w-o)/dn, tb=(sg*w-o)/dn; float n=max(max(ta.x,ta.y),max(ta.z,ta.w)), f=min(min(tb.x,tb.y),min(tb.z,tb.w));
    if(n<f&&n>1e-4&&n<best){ best=n; float fs; if(n==ta.x){face=1;fs=sg.x;} else if(n==ta.y){face=2;fs=sg.y;} else if(n==ta.z){face=3;fs=sg.z;} else {face=4;fs=sg.w;} if(fs>0.) face=-face; }
  }
  return best;
}

void shade(int i,int face,vec3 p,vec3 rd,inout Hit h){
  int ty=int(uA[i].w); vec3 q=p-uA[i].xyz; vec4 b=uB[i]; float sd=uC[i].y; int m=int(uC[i].x);
  vec3 col=metal(m); float bev=uC[i].z; bool sw=ty==3; if(sw){ q=q.zyx; }
  vec3 n,tg; float ax=.09, ay=.26, tone=1.;                 // ax along the grain, ay across it
  if(ty==0||ty==3){
    float r=length(q.xy), L=b.z; vec2 e=q.xy/r;
    if(face==2){
      n=vec3(0.,0.,sign(q.z)); tg=vec3(-e.y,e.x,0.);
      float g=n1(r/b.x*95.+sd*17.);
      if(sw){ g=n1(r/b.x*150.+sd*9.); float w=n1(r/b.x*420.); tone=.55+.55*g*w+.2*w; n.xy+=e*(w-.5)*.22; ax=.12; ay=.34; }
      else { tone=.86+.2*g; n.xy+=e*(g-.5)*.05; ax=.10; ay=.30; }
      n.xy+=(vec2(h1(sd+3.),h1(sd+5.))-.5)*.05;
      float k=smoothstep(b.x-bev,b.x,r); n.xy+=e*k*.9; if(b.w>0.) n.xy-=e*(1.-smoothstep(b.w,b.w+bev,r))*.9;
    } else {
      float an=atan(e.y,e.x); float s= face==3?-1.:1.;
      n=vec3(e*s,0.); tg= sw? vec3(-e.y,e.x,0.): vec3(0.,0.,1.);
      float g= sw? n1(q.z*160.+sd*3.) : n2(vec2(an*110.+sd*7.,q.z*1.3));
      float g2= sw? n1(q.z*30.) : n2(vec2(an*34.+sd*3.,q.z*.5));
      tone=.88+.12*g+.06*g2; vec3 cr=normalize(cross(n,tg)); n+=cr*(g-.5)*.05; ay=.20+.10*g2;
      if(face==3){ tone*=.72; ay=.3; ax=.16; }
      n.z+=sign(q.z)*smoothstep(L-bev,L,abs(q.z))*.9;
    }
  } else if(ty==1){
    vec3 s=sign(q), d=b.xyz-abs(q);
    if(face==1){ n=vec3(s.x,0.,0.); tg=vec3(0.,0.,1.); } else if(face==2){ n=vec3(0.,s.y,0.); tg=vec3(0.,0.,1.); } else { n=vec3(0.,0.,s.z); tg=vec3(1.,0.,0.); }
    bool thin=b.y<.16;
    float g= face==2? n2(vec2(q.x*85.+sd*5.,q.z*1.1)) : (face==1? n2(vec2(q.y*85.+sd,q.z*1.2)) : n2(vec2(q.x*3.,q.y*90.+sd)));
    float g2= face==2? n2(vec2(q.x*17.+sd,q.z*.6)) : g;
    tone=.86+.12*g+.08*g2; ay=.17+.08*g2;
    if(thin&&face!=2){ float v=n2(vec2((face==1?q.z:q.x)*26.+sd*9.,q.y*9.)); tone*=.62+.4*v; ax=.24; ay=.34; }
    vec3 k=clamp(1.-d/bev,0.,1.); if(face==1)k.x=0.; if(face==2)k.y=0.; if(face==3)k.z=0.; n+=s*k*.85;
  } else {
    int a=abs(face)-1; float s=float(sign(face));
    vec3 d0=vec3(0.,1.,0.),d1=vec3(.8660254,.5,0.),d2=vec3(-.8660254,.5,0.); vec3 o=vec3(dot(q,d0),dot(q,d1),dot(q,d2));
    if(a==3){ n=vec3(0.,0.,s); float r=length(q.xy); vec2 e=q.xy/r; tg=vec3(-e.y,e.x,0.); float g=n1(r/b.x*80.+sd*13.); tone=.86+.2*g; n.xy+=e*(g-.5)*.05+(vec2(h1(sd+3.),h1(sd+5.))-.5)*.05; ax=.1; ay=.3; }
    else { n=(a==0?d0:(a==1?d1:d2))*s; tg=vec3(0.,0.,1.); float v=dot(q,cross(n,tg)); float g=n2(vec2(v*70.+sd*7.,q.z*1.2)); tone=.88+.16*g; ay=.16+.08*g; n.z+=sign(q.z)*clamp(1.-(b.z-abs(q.z))/bev,0.,1.)*.85; }
    vec3 k=clamp(1.-(b.x-abs(o))/bev,0.,1.); if(a==0)k.x=0.; if(a==1)k.y=0.; if(a==2)k.z=0.;
    n+=.7*(d0*sign(o.x)*k.x+d1*sign(o.y)*k.y+d2*sign(o.z)*k.z);
  }
  if(sw){ n=n.zyx; tg=tg.zyx; }
  if(m==4){ ax=.22; ay=.36; tone*=.75+.5*n2(p.xz*5.+p.y*4.); }
  if(m==1){ ay*=1.1; ax*=1.2; }
  h.n=normalize(n); h.tg=tg; h.col=col*tone; h.ax=ax; h.ay=ay; h.id=float(i)+2.;
}

float box(vec2 p, vec2 h, float s){ vec2 d=smoothstep(h+s,h-s,abs(p)); return d.x*d.y; }

// Studio light: ceiling strips, one moving strip, a large front panel, a cool side and a warm side
vec3 studio(vec3 ro, vec3 rd, float side){
  vec3 L=mix(vec3(.010,.015,.030),vec3(.10,.125,.18),smoothstep(-.4,.9,rd.y));
  if(rd.y>.01){ vec2 p=ro.xz+rd.xz*((6.-ro.y)/rd.y);
    L+=vec3(1.,.98,.95)*7.5*uKey*box(p-vec2(-1.8,-1.),vec2(.7,6.),.35);
    L+=vec3(.90,.95,1.)*5.0*uKey*box(p-vec2(2.6,-2.),vec2(.45,6.),.3);
    L+=vec3(1.,.97,.93)*9.*box(p-vec2(uSweep,0.),vec2(.35,7.),.45);
    L+=vec3(.85,.92,1.)*2.2*box(p-vec2(0.,-9.),vec2(8.,1.2),.8);
  }
  if(rd.z>.01){ vec2 p=ro.xy+rd.xy*((9.-ro.z)/rd.z);
    L+=vec3(1.,.985,.96)*2.0*uKey*box(p-vec2(-3.5+uSweep*.35,4.2),vec2(2.0,2.4),1.3);
    L+=vec3(.75,.86,1.)*.5*box(p-vec2(5.,2.5),vec2(1.6,2.6),1.2); }
  if(rd.x<-.01){ vec2 p=ro.yz+rd.yz*((-8.-ro.x)/rd.x); L+=side*vec3(.40,.60,1.)*2.6*box(p-vec2(2.6,-1.),vec2(1.7,5.),1.); }
  if(rd.x>.01){ vec2 p=ro.yz+rd.yz*((8.-ro.x)/rd.x); L+=side*uWarm*box(p-vec2(1.9,-2.),vec2(1.3,4.),1.); }
  return L;
}
// What the camera sees behind the products: dark navy hall with out-of-focus lamps
vec3 backdrop(vec3 rd){
  vec3 L=mix(vec3(.0035,.0065,.017),vec3(.010,.020,.052),smoothstep(-.1,.35,rd.y));
  vec2 a=vec2(dot(rd,uR),dot(rd,uU))/max(dot(rd,uF),.2)+vec2(atan(uF.x,-uF.z),uF.y);
  L+=vec3(.009,.018,.045)*exp(-dot(a*vec2(1.2,3.),a*vec2(1.2,3.))*2.);
  for(int j=0;j<2;j++){ float sc= j==0?7.:11.; vec2 g=a*sc+float(j)*3.7; vec2 id=floor(g), f=fract(g)-.5;
    float r=h2(id+float(j)*9.); vec2 o=(vec2(h2(id+2.3),h2(id+5.1))-.5)*.45; float rad=.16+.12*h2(id+7.7);
    float d=length(f-o); float disc=smoothstep(rad,rad-.035,d)*(.72+.28*smoothstep(rad*.6,rad,d));
    vec3 c= h2(id+1.9)>.45? vec3(1.,.52,.2):vec3(.45,.68,1.);
    L+=c*disc*step(.62,r)*.075*smoothstep(.0,.12,a.y)*(j==0?1.:.6); }
  return L;
}

vec3 sampleN(vec3 V,vec3 N,vec3 T,float ax,float ay,vec2 u,out float w){ // visible normals of an anisotropic GGX surface
  T=normalize(T-N*dot(T,N)); vec3 B=cross(N,T); vec3 v=vec3(dot(V,T),dot(V,B),max(dot(V,N),1e-3));
  vec3 vh=normalize(vec3(ax*v.x,ay*v.y,v.z)); float l2=dot(vh.xy,vh.xy); vec3 T1=l2>0.?vec3(-vh.y,vh.x,0.)/sqrt(l2):vec3(1.,0.,0.), T2=cross(vh,T1);
  float r=sqrt(u.x)*.985, f=6.2831853*u.y; float t1=r*cos(f), t2=r*sin(f), s=.5*(1.+vh.z); t2=(1.-s)*sqrt(1.-t1*t1)+s*t2;
  vec3 nh=t1*T1+t2*T2+sqrt(max(0.,1.-t1*t1-t2*t2))*vh; vec3 m=normalize(vec3(ax*nh.x,ay*nh.y,max(0.,nh.z)));
  vec3 l=reflect(-v,m); w= l.z<=0.?0.: 2./(1.+sqrt(1.+(ax*ax*l.x*l.x+ay*ay*l.y*l.y)/(l.z*l.z)));
  return normalize(T*l.x+B*l.y+N*l.z);
}

void main(){
  ivec2 px=ivec2(gl_FragCoord.xy); gSeed=pcg(uint(px.x)+pcg(uint(px.y)+pcg(uint(uFrame))));
  // the same sub-pixel pattern for every pixel gives clean, steady edges
  vec2 j=(vec2((float(uS)+.5)/float(uN),fract(float(uS)*.6180339887+.31))-.5)*1.5+.5; vec2 ndc=((vec2(px)+j)/uRes*2.-1.)*vec2(uRes.x/uRes.y,1.)-uShift*vec2(uRes.x/uRes.y,1.);
  vec3 dir=uF*uZoom+uR*ndc.x+uU*ndc.y; vec3 fp=uPos+dir*(uFocus/uZoom);
  vec2 l=rnd2(1u); float lr=sqrt(l.x)*uLens; vec3 ro=uPos+uR*lr*cos(6.2831853*l.y)+uU*lr*sin(6.2831853*l.y); vec3 rd=normalize(fp-ro);
  float side=1.; vec3 T=vec3(1.),C=vec3(0.); vec4 G=vec4(0.); vec3 Al=vec3(1.);
  for(int b=0;b<4;b++){
    Hit h; h.t=1e5; int id=-1,face=0;
    vec3 iv=1./rd,a0=(uBmin-ro)*iv,a1=(uBmax-ro)*iv,mn=min(a0,a1),mx=max(a0,a1);
    if(max(max(mn.x,mn.y),mn.z)<min(min(mx.x,mx.y),mx.z)&&min(min(mx.x,mx.y),mx.z)>0.)
      for(int i=0;i<uCount;i++){ int f=0; float t=isect(i,ro,rd,h.t,f); if(t<h.t){h.t=t;id=i;face=f;} }
    float fl= rd.y<-1e-5? -ro.y/rd.y : 1e6; bool floorHit=fl<h.t; if(floorHit) h.t=fl;
    if(id<0&&!floorHit){ C+=b==0?T*backdrop(rd):min(T*studio(ro,rd,side),vec3(b==1?12.:(b==2?3.:1.2))); if(b==0) G=vec4(0.,0.,0.,1.); break; }
    vec3 p=ro+rd*h.t; vec3 F0; vec3 far=vec3(0.); float fog=0.;
    if(floorHit){
      float g=n2(p.xz*vec2(1.7,1.7))*.6+n2(p.xz*vec2(6.,6.))*.4;
      h.n=vec3(0.,1.,0.); h.tg=vec3(0.,0.,1.); h.ax=.10+.09*g; h.ay=.12+.09*g; F0=vec3(.055,.068,.10)*(.8+.4*g); h.id=1.;
      fog=1.-exp(-max(0.,length(p.xz)-3.5)*.16);
      if(b==0) C+=T*fog*backdrop(normalize(vec3(rd.x,.02,rd.z)));
    } else { shade(id,face,p,rd,h); F0=h.col; if(dot(h.n,rd)>-.02) h.n=normalize(h.n-rd*(dot(h.n,rd)+.03)); }
    if(b==0){ G=vec4(h.n,h.id/64.); Al=floorHit?vec3(1.):F0; }
    T*=1.-fog; side=floorHit?.12:1.; float w=0.; vec3 L=sampleN(-rd,h.n,h.tg,h.ax,h.ay,rnd2(uint(2+b)),w); if(w<=0.) break;
    vec3 H=normalize(L-rd); T*=(F0+(1.-F0)*pow(1.-clamp(dot(H,L),0.,1.),5.))*w; ro=p+h.n*2e-4; rd=L;
    if(b==3) C+=T*vec3(.055,.066,.09);
  }
  C=min(C,vec3(14.)); if(!(C.x>=0.&&C.y>=0.&&C.z>=0.)) C=vec3(0.);
  oC=vec4(C,1.); oN=G; oA=vec4(Al,1.);
}`

// Edge-aware clean-up: neighbours count only when they lie on the same surface and have a similar brightness
const ATROUS = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uT,uG; uniform int uStep; uniform float uSig;
// alpha carries the brightness of a small neighbourhood, so one read per neighbour is enough
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); ivec2 mx=textureSize(uT,0)-1; vec4 g0=texelFetch(uG,p,0); float l0=texelFetch(uT,p,0).a; vec4 s=vec4(0.); float w=0.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ ivec2 q=clamp(p+ivec2(x,y)*uStep,ivec2(0),mx); vec4 g=texelFetch(uG,q,0), t=texelFetch(uT,q,0);
    vec3 dn=g.xyz-g0.xyz; float di=(g.w-g0.w)*64., dl=t.a-l0;
    float k=exp(-float(x*x+y*y)*.35-dot(dn,dn)*120.-di*di*3.-dl*dl/(uSig*uSig)); s+=t*k; w+=k; }
  o=s/w; }`
const NORM = `#version 300 es
precision highp float; layout(location=0) out vec4 a; layout(location=1) out vec4 b; layout(location=2) out vec4 d; uniform sampler2D uT,uG,uAl;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(uT,p,0), g=texelFetch(uG,p,0); b=g/c.a; d=texelFetch(uAl,p,0)/c.a; a=vec4(c.rgb/c.a/max(d.rgb,vec3(.02)),1.); }`
const SPECK = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uT,uG;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), m=textureSize(uT,0)-1; vec4 g0=texelFetch(uG,p,0); vec3 c0=texelFetch(uT,p,0).rgb, a=c0*.02, b=c0*c0*.02; float w=.02;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; ivec2 q=clamp(p+ivec2(x,y),ivec2(0),m); vec4 g=texelFetch(uG,q,0); vec3 dn=g.xyz-g0.xyz; float di=(g.w-g0.w)*64.;
    float k=exp(-dot(dn,dn)*30.-di*di*3.); vec3 c=min(texelFetch(uT,q,0).rgb,vec3(40.)); a+=c*k; b+=c*c*k; w+=k; }
  a/=w; b=sqrt(max(b/w-a*a,vec3(0.))); o=vec4(clamp(c0,a-b,a+b),log2(dot(a,vec3(.25,.6,.15))+.05)); }`
const MUL = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uT,uAl; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=vec4(texelFetch(uT,p,0).rgb*max(texelFetch(uAl,p,0).rgb,vec3(.02)),1.); }`
const DOWN = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform float uTh;
void main(){ vec2 r=vec2(textureSize(uT,0)); vec3 s=vec3(0.); float w=0.;
  if(uTh>0.){ vec2 uv=gl_FragCoord.xy/uD; for(int y=0;y<4;y++)for(int x=0;x<4;x++){ vec3 c=textureLod(uT,uv+(vec2(x,y)-1.5)*2./r,0.).rgb; s+=max(c-uTh,0.)/(1.+max(c-uTh,0.)*.25); w+=1.; } }
  else { for(int i=-12;i<=12;i++){ float k=exp(-float(i*i)/60.); s+=textureLod(uT,(gl_FragCoord.xy+uD*float(i))/r,0.).rgb*k; w+=k; } }
  o=vec4(s/w,1.); }`
const FINAL = `#version 300 es
precision highp float; precision highp int; out vec4 o; uniform sampler2D uT,uBl; uniform vec2 uRes; uniform float uExp; uniform int uFrame;
uint pcg(uint v){ uint s=v*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;
  return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
uniform sampler2D uG;
vec3 grade(ivec2 p,vec3 bl,float v){ vec3 c=(texelFetch(uT,clamp(p,ivec2(0),textureSize(uT,0)-1),0).rgb+bl)*v; c=aces(c*uExp*1.7);
  c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); return mix(vec3(.020,.036,.075),vec3(1.),c); }
void main(){ vec2 uv=gl_FragCoord.xy/uRes; ivec2 p=ivec2(gl_FragCoord.xy); vec3 bl=textureLod(uBl,uv,0.).rgb*.10;
  vec2 q=(uv-vec2(.62,.5))*vec2(1.1,1.); float v=1.-.45*smoothstep(.25,.85,length(q)); vec3 c=grade(p,bl,v);
  vec4 g0=texelFetch(uG,p,0); float e=0.; vec3 a=c*4.; float w=4.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ if(x==0&&y==0) continue; vec4 g=texelFetch(uG,clamp(p+ivec2(x,y),ivec2(0),textureSize(uG,0)-1),0); e=max(e,max(abs(g.w-g0.w)*32.,length(g.xyz-g0.xyz)*1.2-.5)); float k=(x==0||y==0)?2.:1.; a+=grade(p+ivec2(x,y),bl,v)*k; w+=k; }
  c=mix(c,a/w,clamp(e,0.,1.));
  uint s=pcg(uint(gl_FragCoord.x)+pcg(uint(gl_FragCoord.y)+pcg(uint(uFrame)))); float r1=float(s&65535u)/65535., r2=float(s>>16)/65535.;
  o=vec4(c+(r1-r2)/255.,1.); }`

const cv = document.getElementById('c')
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend'); gl.getExtension('OES_texture_float_linear')
const dbg = gl.getExtension('WEBGL_debug_renderer_info')
window.gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?'
const prog = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const c = {}; return { p, u: (n) => (c[n] ??= gl.getUniformLocation(p, n)) } }
const P = { tr: prog(TRACE), at: prog(ATROUS), no: prog(NORM), dn: prog(DOWN), fi: prog(FINAL), mu: prog(MUL), sp: prog(SPECK) }
const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
const tex = (w, h, f, lin) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); const m = lin ? gl.LINEAR : gl.NEAREST; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, m], [gl.TEXTURE_MAG_FILTER, m], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }
const fbo = (...t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f }
const bind = (pr, name, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(pr.u(name), unit) }
const draw = () => gl.drawArrays(gl.TRIANGLES, 0, 3)
const wait = () => new Promise((res) => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const poll = () => { const r = gl.clientWaitSync(s, 0, 0); if (r === gl.TIMEOUT_EXPIRED) setTimeout(poll, 4); else { gl.deleteSync(s); res() } }; setTimeout(poll, 4) })

const sub = (a, b) => a.map((x, i) => x - b[i]), nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l) }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const mix = (a, b, t) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * t) : a + (b - a) * t
let W = 0, H = 0, R = null
window.setup = (w, h) => { W = w; H = h; cv.width = w; cv.height = h
  const ac = tex(w, h, gl.RGBA32F), ag = tex(w, h, gl.RGBA16F), aa = tex(w, h, gl.RGBA16F), d = tex(w, h, gl.RGBA16F), a = tex(w, h, gl.RGBA16F, true), b = tex(w, h, gl.RGBA16F, true), g = tex(w, h, gl.RGBA16F), bw = w >> 3, bh = h >> 3, x = tex(bw, bh, gl.RGBA16F, true), y = tex(bw, bh, gl.RGBA16F, true)
  R = { ac, ag, aa, d, a, b, g, bw, bh, x, y, fac: fbo(ac, ag, aa), fag: fbo(a, g, d), fa: fbo(a), fb: fbo(b), fx: fbo(x), fy: fbo(y) } }

window.renderFrame = async (si, t, spp, frame, tiles, dt = 0) => {
  const S = SCENES[si], T = P.tr; gl.useProgram(T.p)
  const n = S.prims.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  S.prims.forEach((p, i) => { A.set([...p.c, p.type], i * 4); B.set(p.s, i * 4); C.set([p.m, i * 1.37 + 1, p.bev ?? 0.025, 0], i * 4)
    const e = p.type === 0 ? [p.s[0], p.s[0], p.s[2]] : p.type === 3 ? [p.s[2], p.s[0], p.s[0]] : p.type === 2 ? [p.s[0] * 1.16, p.s[0], p.s[2]] : p.s
    for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.c[k] - e[k] - 1e-3); hi[k] = Math.max(hi[k], p.c[k] + e[k] + 1e-3) } })
  gl.uniform4fv(T.u('uA'), A); gl.uniform4fv(T.u('uB'), B); gl.uniform4fv(T.u('uC'), C); gl.uniform1i(T.u('uCount'), n); gl.uniform3fv(T.u('uBmin'), lo); gl.uniform3fv(T.u('uBmax'), hi)
  gl.uniform2f(T.u('uRes'), W, H); gl.uniform1i(T.u('uN'), spp); gl.uniform1i(T.u('uFrame'), frame); gl.uniform3fv(T.u('uWarm'), S.warm ?? [2.6, 1.05, 0.4]); gl.uniform1f(T.u('uKey'), S.key ?? 1)
  gl.uniform2f(T.u('uShift'), ...S.shift); gl.uniform1f(T.u('uLens'), S.lens); gl.uniform1f(T.u('uZoom'), S.zoom)
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fac); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST)
  for (let s = 0; s < spp; s++) {
    const tt = t + dt * ((s + 0.5) / spp - 0.5)
    const pos = mix(S.cam[0], S.cam[1], tt), look = mix(S.look[0], S.look[1], tt), F = nrm(sub(look, pos)), Rt = nrm(crs(F, [0, 1, 0])), U = crs(Rt, F)
    gl.uniform3fv(T.u('uPos'), pos); gl.uniform3fv(T.u('uF'), F); gl.uniform3fv(T.u('uR'), Rt); gl.uniform3fv(T.u('uU'), U)
    const fc = mix(S.focus[0], S.focus[1], tt); gl.uniform1f(T.u('uFocus'), sub(fc, pos).reduce((a, x, i) => a + x * F[i], 0)); gl.uniform1f(T.u('uSweep'), mix(S.sweep[0], S.sweep[1], tt)); gl.uniform1i(T.u('uS'), s)
    for (let k = 0; k < tiles; k++) { const y0 = Math.floor(H * k / tiles), y1 = Math.floor(H * (k + 1) / tiles); gl.scissor(0, y0, W, y1 - y0); draw(); gl.flush() }
    await wait()
  }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND)
  gl.useProgram(P.no.p); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fag); bind(P.no, 'uT', 0, R.ac); bind(P.no, 'uG', 1, R.ag); bind(P.no, 'uAl', 2, R.aa); draw()
  gl.useProgram(P.sp.p); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb); bind(P.sp, 'uT', 0, R.a); bind(P.sp, 'uG', 1, R.g); draw()
  gl.useProgram(P.at.p); bind(P.at, 'uG', 1, R.g); let src = R.b, dst = [R.fa, R.a]
  for (const [st, sg] of (window.DN ?? [[1, 2.5], [2, 1.3], [4, 0.8], [8, 0.55]])) { gl.bindFramebuffer(gl.FRAMEBUFFER, dst[0]); bind(P.at, 'uT', 0, src); gl.uniform1i(P.at.u('uStep'), st); gl.uniform1f(P.at.u('uSig'), sg); draw(); const o = src; src = dst[1]; dst = [o === R.a ? R.fa : R.fb, o]; gl.flush() }
  gl.useProgram(P.mu.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst[0]); bind(P.mu, 'uT', 0, src); bind(P.mu, 'uAl', 1, R.d); draw(); src = src === R.a ? R.b : R.a
  gl.useProgram(P.dn.p); gl.viewport(0, 0, R.bw, R.bh)
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fx); bind(P.dn, 'uT', 0, src); gl.uniform2f(P.dn.u('uD'), R.bw, R.bh); gl.uniform1f(P.dn.u('uTh'), 1.1); draw(); gl.uniform1f(P.dn.u('uTh'), 0)
  for (const m of [1, 2]) { gl.bindFramebuffer(gl.FRAMEBUFFER, R.fy); bind(P.dn, 'uT', 0, R.x); gl.uniform2f(P.dn.u('uD'), m, 0); draw(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fx); bind(P.dn, 'uT', 0, R.y); gl.uniform2f(P.dn.u('uD'), 0, m); draw() }
  gl.useProgram(P.fi.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); bind(P.fi, 'uT', 0, src); bind(P.fi, 'uBl', 1, R.x); bind(P.fi, 'uG', 2, R.g); gl.uniform2f(P.fi.u('uRes'), W, H); gl.uniform1f(P.fi.u('uExp'), S.exp ?? 1); gl.uniform1i(P.fi.u('uFrame'), frame); draw(); await wait()
}
// The next frame renders while the last one is still on its way to the encoder; frames stay in order
let bufs = [], turn = 0, last = Promise.resolve()
window.flush = () => last
window.sendFrame = async () => { await last; const b = (bufs[turn ^= 1] ??= new Uint8Array(W * H * 4)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); const e = gl.getError(); if (e || gl.isContextLost()) throw new Error('gl ' + e)
  last = fetch('/frame', { method: 'POST', body: b }).then((r) => { if (!r.ok) throw new Error('frame ' + r.status) }) }
window.renderClip = async (i, n, spp, base, tiles) => { let t = performance.now(), r = 0; const t0 = t
  for (let k = 0; k < n; k++) { const a = performance.now(); await renderFrame(i, k / (n - 1), spp, base + k, tiles, 0.5 / (n - 1)); r += performance.now() - a; await sendFrame(); if (k % 5 === 4) console.log(`${SCENES[i].name} ${k + 1}/${n} total ${((performance.now() - t0) / (k + 1) / 1000).toFixed(2)} render ${(r / (k + 1) / 1000).toFixed(2)} s/frame`) }
  await flush() }
window.sceneInfo = SCENES.map((s) => s.name)
window.ready = true
