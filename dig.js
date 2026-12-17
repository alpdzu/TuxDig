// The shaft: one metre per point. The penguin stays where the last answer left it.
const Dig=(()=>{
const box=document.getElementById("scene"),cv=box.querySelector("canvas"),tag=box.querySelector("#depth"),g=cv.getContext("2d");
let depth=0,marks=[],raf=0,whole=false,W=0,H=0,S=3,Z=1,shake=0,punch=0,flash=0;
let bits=[],stars=[],rings=[],conf=[],glints=[],anim=null,pose="idle",poseAt=0,react=0,lastDepthSound=0;
// Weather: a run (a day's seven prompts) is sunny or night, 50/50. At night the northern lights show up now and then.
// wx can be changed from the /test page, or with ?time=day|night and ?aurora=1 on the address.
const qs=new URLSearchParams(location.search),AURORA=.12,SNOW=[0,70,220];
const wx={time:qs.get("time")||"random",aurora:qs.get("aurora")==="1"?"on":"auto",snow:1};
let night=false,aurora=false;
function roll(){night=wx.time==="night"||(wx.time==="random"&&(wx.aurora==="on"||Math.random()<.5));
  aurora=night&&(wx.aurora==="on"||(wx.aurora==="auto"&&Math.random()<AURORA))}
roll();
const TIERS=[10,25,45,70,100];
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const sfx=(f,...a)=>{try{window.Sfx&&window.Sfx[f](...a)}catch{}};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const hs=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
// buried finds: [metres, side (-1 left, 1 right), distance from shaft 0..1, kind]
const FINDS=[[140,1,.6,"floppy"],[230,-1,.3,"mouse"],[290,1,.2,"floppy"],[345,-1,.7,"cd"],[395,1,.75,"keyboard"],[430,-1,.25,"floppy"],
[480,1,.3,"crt"],[500,-1,.65,"tape"],[520,1,.8,"floppy"],[540,-1,.2,"card"],[560,1,.45,"tower"],[580,-1,.75,"crt"],[600,1,.15,"cd"],[615,-1,.35,"floppy"],
[630,1,.7,"tape"],[650,-1,.55,"tower"],[665,1,.25,"card"],[680,-1,.15,"keyboard"],[690,1,.55,"crt"],[695,-1,.8,"floppy"]];
const FOSSILS=[[95,-1,.55],[185,1,.7],[215,-1,.2],[330,1,.4],[410,-1,.6]];
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const star=(x,y,r,rot,c)=>{g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.35:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.restore()};
function find(kind,x,y,tilt){
  g.save();g.translate(x,y);g.rotate(tilt);
  if(kind==="floppy"){rect(-13,-13,26,26,"#2f5fd0");rect(-7,-13,14,10,"#c9d3e0");rect(1,-11,4,6,"#2f5fd0");rect(-9,2,18,11,"#f4f1e6");rect(-7,5,14,1,"#8b93a5");rect(-7,8,14,1,"#8b93a5")}
  else if(kind==="crt"){rect(-20,-18,40,30,"#c8bea0");rect(-15,-14,30,21,"#10231a");rect(-12,-10,13,2,"#6dff9a");rect(-12,-6,7,2,"#6dff9a");rect(-9,12,18,5,"#a99f83");rect(-17,17,34,5,"#c8bea0")}
  else if(kind==="tower"){rect(-12,-22,24,44,"#bdb59a");rect(-8,-17,16,4,"#4d4a40");rect(-8,-10,16,4,"#4d4a40");dot(0,8,3,"#e0533d");rect(-8,15,16,1,"#4d4a40");rect(-8,18,16,1,"#4d4a40")}
  else if(kind==="tape"){dot(0,0,17,"#8a94a6");dot(0,0,12,"#4a3328");dot(0,0,5,"#dfe4ec");for(let a=0;a<3;a++)dot(Math.cos(a*2.1)*9,Math.sin(a*2.1)*9,2.5,"#dfe4ec")}
  else if(kind==="cd"){dot(0,0,14,"#cfd8e6");poly("#a9c7f0",0,0,13,-6,14,3);poly("#e8b8e0",0,0,-13,6,-14,-3);dot(0,0,4,"#39405a")}
  else if(kind==="card"){rect(-22,-10,44,20,"#e6d3a3");for(let i=0;i<18;i++)rect(-19+(i%9)*4.5,-6+((i*7)%4)*4,2,3,"#5a4a2a")}
  else if(kind==="mouse"){oval(0,0,10,14,"#c8bea0");rect(-1,-13,2,11,"#6f6857");g.strokeStyle="#6f6857";g.lineWidth=2;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(12,-26,22,-18);g.stroke()}
  else{rect(-24,-9,48,18,"#bdb59a");for(let r=0;r<3;r++)for(let c=0;c<9;c++)rect(-21+c*5,-6+r*5,3.5,3.5,"#575347")}
  g.restore()}
function fish(){g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=2;g.beginPath();g.moveTo(-18,0);g.lineTo(14,0);g.stroke();
  for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*4,0);g.lineTo(i*4-2,-7+Math.abs(i));g.moveTo(i*4,0);g.lineTo(i*4-2,7-Math.abs(i));g.stroke()}
  g.beginPath();g.ellipse(18,0,6,5,0,0,7);g.stroke();poly("rgba(255,255,255,.6)",-18,0,-27,-8,-27,8);dot(19,-1,1.2,"rgba(255,255,255,.8)")}
function crystal(x,y,s,c,p){g.globalAlpha=.14+.16*p;dot(x,y-s,s*2.2,c);g.globalAlpha=1;
  poly(c,x-s*.5,y,x-s*.2,y-s*1.5,x+s*.1,y);poly(c,x-s*.1,y,x+s*.35,y-s*2.1,x+s*.7,y);poly(c,x+s*.4,y,x+s*.75,y-s*1.1,x+s,y);
  g.globalAlpha=.5;poly("#fff",x+s*.35,y-s*2.1,x+s*.5,y-s*.6,x+s*.2,y-s*.4);g.globalAlpha=1}
function igloo(x,y){oval(x,y+1,44,5,"rgba(20,40,80,.25)");g.fillStyle="#f6fbff";g.beginPath();g.arc(x,y,36,Math.PI,0);g.fill();
  g.strokeStyle="rgba(120,160,200,.7)";g.lineWidth=1.4;for(const yy of[-12,-24]){const hw=Math.sqrt(36*36-yy*yy);g.beginPath();g.moveTo(x-hw,y+yy);g.lineTo(x+hw,y+yy);g.stroke()}
  for(const [vx,yy] of[[-18,-6],[0,-6],[18,-6],[-9,-18],[9,-18]]){g.beginPath();g.moveTo(x+vx,y+yy);g.lineTo(x+vx,y+yy-12);g.stroke()}
  g.fillStyle="#1d3350";g.beginPath();g.arc(x,y-14,9,Math.PI,0);g.rect(x-9,y-14,18,14);g.fill()}
function penguin(t,ps,pt){ // y = 0 is the floor the drill touches
  const dig=ps==="dig",cheer=ps==="cheer",shrug=ps==="shrug";
  let bob=0,rot=0,hop=0,sy=1,flap=Math.sin(t/650)*.12;
  if(dig){bob=Math.sin(t/32)*2.2;rot=Math.sin(t/57)*.045;flap=Math.sin(t/48)*.55}
  else if(cheer){const u=clamp(pt/CHEER());hop=-Math.abs(Math.sin(u*Math.PI*(2+react)))*(8+react*9)*(1-u*.7);flap=(.9+react*.4)+Math.sin(t/70)*.3;if(react>=4){const f=clamp(u/.45);rot=-(f<1?1-Math.pow(1-f,2):1)*Math.PI*2;hop-=Math.sin(f*Math.PI)*40}}
  else if(shrug){const u=clamp(pt/800);rot=Math.sin(u*Math.PI*4)*.1*(1-u);flap=.5*Math.sin(u*Math.PI)}
  else sy=1+Math.sin(t/430)*.012;
  const blink=!dig&&!cheer&&(t%3300)<130;
  g.save();g.translate(0,bob+hop);g.rotate(rot);g.scale(1,sy);
  g.save();g.beginPath();g.moveTo(-5,-10);g.lineTo(5,-10);g.lineTo(0,2);g.closePath();g.fillStyle="#c7d0dd";g.fill();g.clip();
  if(dig){g.strokeStyle="#6b7a90";g.lineWidth=2;const o=(t/14)%6;for(let i=-1;i<4;i++){g.beginPath();g.moveTo(-6,-12+i*6+o);g.lineTo(6,-8+i*6+o);g.stroke()}}
  g.restore();
  rect(-6,-17,12,8,"#e8892b");rect(-6,-12,12,2,"#c46f1a");
  oval(-9,-17,6,3,"#f0a03c");oval(9,-17,6,3,"#f0a03c");
  oval(0,-34,15,19,"#34507e");oval(0,-30,10,13,"#f6f3ea");
  for(const s of[-1,1]){g.save();g.translate(s*13,-41);g.rotate(-s*(.25+flap));oval(0,9,4,11,"#2a426a");g.restore()}
  dot(0,-52,12,"#34507e");oval(0,-50,9,7,"#f6f3ea");
  g.strokeStyle="#14203a";g.lineWidth=2;g.lineCap="round";
  for(const s of[-1,1]){const x=s*4;
    if(cheer){g.beginPath();g.arc(x,-51,2.4,Math.PI,0);g.stroke();dot(s*8,-48,2.2,"rgba(255,120,120,.5)")}
    else if(blink){g.beginPath();g.moveTo(x-2.5,-52);g.lineTo(x+2.5,-52);g.stroke()}
    else if(dig){g.beginPath();g.moveTo(x-s*2,-54.5);g.lineTo(x+s*2,-52);g.lineTo(x-s*2,-49.5);g.stroke()}
    else{dot(x,-52,2,"#14203a");dot(x-.6,-52.8,.7,"#fff")}}
  if(shrug){const u=clamp(pt/900);g.fillStyle="#7ec8ff";g.beginPath();g.ellipse(-8,-47+u*7,1.7,2.6,0,0,Math.PI*2);g.fill()}
  poly("#f0a03c",-4,-49,4,-49,0,-43);
  const sw=Math.sin(t/220)*(dig?4:1.5);
  rect(-11,-43,22,5,"#d9453b");poly("#d9453b",6,-40,11,-40,11+sw,-29,6+sw,-29);
  g.fillStyle="#f4c430";g.beginPath();g.arc(0,-57,13,Math.PI,0);g.fill();rect(-15,-58,30,3,"#d9a912");
  g.globalAlpha=night?.5:.3;dot(0,-64,(night?15:9)*(1+Math.sin(t/160)*.15),"#fff2a0");g.globalAlpha=1;dot(0,-64,night?5.5:4,"#fff6c2");
  g.restore();
  if(cheer||shrug)bubble(pt,hop)}
const CHEER=()=>900+Math.max(0,react)*350,SAYS=["ok.","nice!","great!","WOW!","INSANE!!"];
function bubble(pt,hop){
  const txt=cheer0()?SAYS[Math.max(0,Math.min(4,react))]:"...",u=clamp(pt/200);if(!u)return;
  g.save();g.translate(30,-62+hop*.5);g.scale(.6+.4*u,.6+.4*u);
  g.font=`bold ${react>=3&&cheer0()?15:13}px 'IBM Plex Mono',monospace`;const w=g.measureText(txt).width+14;
  g.fillStyle="#fff";g.strokeStyle="#14203a";g.lineWidth=2;g.beginPath();
  if(g.roundRect)g.roundRect(0,-17,w,22,5);else g.rect(0,-17,w,22);g.fill();g.stroke();
  g.beginPath();g.moveTo(6,5);g.lineTo(2,12);g.lineTo(14,5);g.closePath();g.fill();
  g.fillStyle=cheer0()&&react>=3?"#a85a00":"#14203a";g.fillText(txt,7,-1);g.restore()}
const cheer0=()=>pose==="cheer";
const fx=(side,off,mid)=>mid+side*(48*Z+off*Math.max(0,mid-48*Z-30));
function draw(t=0){
  fit();
  const mid=W/2,anchor=H*.62;
  const Y=m=>whole?50+m*S:anchor+(m-depth)*S; // live view keeps the penguin in place
  const y0=Y(0),R=24*(whole?1:Z),py=Y(depth),still_=calm();
  g.save();
  if(shake>0){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.9;if(shake<.4)shake=0}
  if(punch>.01&&!whole){const k=1+punch*.035;g.translate(mid,anchor);g.scale(k,k);g.translate(-mid,-anchor);punch*=.88}
  // sky: sunny or night
  if(y0>-12){
    const sky=g.createLinearGradient(0,y0-Math.max(y0,200),0,y0);
    if(night){sky.addColorStop(0,"#101a48");sky.addColorStop(.55,"#3b5fa6");sky.addColorStop(1,"#bfe0f5")}
    else{sky.addColorStop(0,"#2f86d6");sky.addColorStop(.6,"#7cc0f0");sky.addColorStop(1,"#d6efff")}
    rect(-10,-10,W+20,y0+11,sky);
    if(!whole&&y0>40&&night){
      for(let i=0;i<55;i++){g.globalAlpha=.35+.65*Math.abs(Math.sin(t/520+i*1.9));rect(hs(i)*W,hs(i+300)*y0*.72,1.7,1.7,"#fff")}g.globalAlpha=1;
      g.globalAlpha=.16;dot(W-52,y0*.3,34,"#fff7d6");g.globalAlpha=1;dot(W-52,y0*.3,17,"#fff7d6");
      if(aurora){g.save();g.beginPath();g.rect(0,0,W,y0);g.clip();g.lineJoin="round";
      ["90,255,190","150,120,255","80,220,255"].forEach((col,r)=>{for(const [lw,a] of[[34,.07],[16,.1],[5,.16]]){g.strokeStyle=`rgba(${col},${a})`;g.lineWidth=lw;g.beginPath();
        for(let x=-10;x<=W+10;x+=12){const y=y0*(.2+.1*r)+Math.sin(x/(110+r*30)+t/(1700+r*500)+r*2)*(14+r*5)+Math.sin(x/37+t/900)*3;x===-10?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}});
      g.restore()}}
    if(!whole&&y0>40&&!night){
      const sx=W-60,sy=y0*.28;g.globalAlpha=.18;dot(sx,sy,58,"#fff6c0");g.globalAlpha=.3;dot(sx,sy,38,"#fff2a0");g.globalAlpha=1;dot(sx,sy,22,"#ffe45c");
      g.globalAlpha=.9;for(let i=0;i<4;i++){const cx=((hs(i+60)*W+t*(.004+i*.0015))%(W+160))-80,cy=y0*(.18+hs(i+70)*.4),sc=.8+hs(i+80)*.7;
        oval(cx,cy,34*sc,10*sc,"#fff");oval(cx-18*sc,cy+3*sc,22*sc,8*sc,"#fff");oval(cx+20*sc,cy+3*sc,24*sc,8*sc,"#fff");oval(cx+4*sc,cy-7*sc,20*sc,9*sc,"#fff")}g.globalAlpha=1}
    poly(night?"#34497f":"#7fa4d4",-10,y0,W*.1,y0-60,W*.28,y0-20,W*.45,y0-78,W*.62,y0-26,W*.8,y0-64,W+10,y0);
    poly("#eaf3fb",-10,y0,W*.18,y0-34,W*.36,y0);poly("#dbe9f6",W*.62,y0,W*.8,y0-26,W+10,y0);
    if(!whole){igloo(W*.14,y0);
      if(y0>10){const hg=y0-3;for(let i=0;i<SNOW[wx.snow];i++){const y=(hs(i)*hg+t*(.03+hs(i+9)*.04)*(wx.snow>1?1.5:1))%hg;g.globalAlpha=.9*clamp(1-depth/80);const sz=1.4+hs(i+2)*1.8;rect(hs(i+5)*W+Math.sin(t/800+i)*10,y,sz,sz,"#fff")}g.globalAlpha=1}}}
  // the ground, from snow down to the cave
  const earth=g.createLinearGradient(0,y0,0,Y(700));
  [[0,"#f2f8fc"],[.08,"#e0eff9"],[.1,"#a9d8ee"],[.34,"#8cc6e4"],[.36,"#4f8fbf"],[.62,"#3d73a3"],[.645,"#2a2340"],[1,"#120e1a"]].forEach(([s,c])=>earth.addColorStop(s,c));
  rect(-10,y0,W+20,H+20-y0+Math.max(0,Y(700)-H),earth);
  if(night&&!whole&&y0<H){const th=g.createLinearGradient(0,y0,0,y0+140*S);th.addColorStop(0,"rgba(8,14,44,.42)");th.addColorStop(1,"rgba(8,14,44,0)");rect(-10,y0,W+20,140*S,th)}
  if(!whole){
    for(let i=0;i<90;i++){const m=14+hs(i)*432,y=Y(m);if(y<-8||y>H+8)continue;const tw=Math.sin(t/420+i*2.3);if(tw<.45)continue;star(hs(i+40)*W,y,1.8+tw*2.4,0,"rgba(255,255,255,.9)")}
    for(let i=0;i<180;i++){const m=60+((i*97)%380),x=(i*211)%Math.max(W,1),y=Y(m);if(y<-8||y>H+8)continue;g.globalAlpha=.3;poly("#fff",x,y,x+14,y-5,x+9,y+3);g.globalAlpha=1}
    g.lineWidth=1.2;for(let i=0;i<20;i++){const m=70+hs(i+200)*380,y=Y(m);if(y<-10||y>H+10)continue;const s=i%2?1:-1;let x=mid+s*R;
      g.strokeStyle=m>450?"rgba(190,160,255,.25)":"rgba(255,255,255,.3)";g.beginPath();g.moveTo(x,y);for(let k=1;k<4;k++){x+=s*(8+hs(i*7+k)*14);g.lineTo(x,y+(hs(i*5+k)-.5)*14*k)}g.stroke()}}
  for(let x=-10;x<W+10;x+=26){const y=Y(450);if(y<-30||y>H+10)break;poly("#4f8fbf",x,y,x+13,y+18+(x*7%13),x+26,y)}
  for(const [m,side,off] of FOSSILS){const y=Y(m);if(y>-20&&y<H+20){g.save();g.translate(fx(side,off,mid),y);g.scale(whole?.55:Z,whole?.55:Z);g.rotate(side*.3);fish();g.restore()}}
  if(!whole)for(let i=0;i<26;i++){const y=Y(470+hs(i)*225);if(y<-40||y>H+40)continue;const side=hs(i+70)<.5?-1:1;
    crystal(mid+side*(R+30+hs(i+50)*Math.max(10,W/2-R-50)),y,5+hs(i+9)*6,["#7df9ff","#c792ff","#ff8fd1"][i%3],.5+.5*Math.sin(t/600+i*1.7))}
  if(!whole)for(let i=0;i<5;i++){const y=Y(450);if(y>H)break;const x=hs(i+500)*W;if(Math.abs(x-mid)<R+10)continue;const ph=((t+i*700)%(1800+i*400))/(1800+i*400);g.globalAlpha=.8*(1-ph);oval(x,y+20+ph*150,1.6,3.2,"#bfe6ff")}g.globalAlpha=1;
  for(const [m,side,off,kind] of FINDS){const x=fx(side,off,mid),y=Y(m);
    if(y>-30&&y<H+30){g.save();g.translate(x,y);g.scale(whole?.55:Z,whole?.55:Z);find(kind,0,0,side*off*.5);g.restore()}}
  // the shaft the penguin has dug
  if(depth>0){const wall=g.createLinearGradient(mid-R,0,mid+R,0);wall.addColorStop(0,"rgba(6,12,28,.78)");wall.addColorStop(.5,"rgba(20,32,62,.5)");wall.addColorStop(1,"rgba(6,12,28,.78)");
    rect(mid-R,y0,R*2,depth*S,wall);rect(mid-R-3,y0,3,depth*S,"rgba(255,255,255,.5)");rect(mid+R,y0,3,depth*S,"rgba(255,255,255,.5)");
    if(!whole){const st=18*Z;for(let k=Math.ceil((Math.max(y0,-20)-y0)/st);y0+k*st<Math.min(y0+depth*S,H+20);k++){const y=y0+k*st;rect(mid-R,y,5,2,"rgba(255,255,255,.1)");rect(mid+R-5,y+(k%2?5:0),5,2,"rgba(255,255,255,.1)")}}}
  if(y0>-20&&y0<H+20){oval(mid,y0,R+5,6*(whole?1:Z),"rgba(8,14,30,.85)");oval(mid-R-20,y0+1,26,6,"#f4f9fd");oval(mid+R+20,y0+1,26,6,"#f4f9fd")}
  g.font="600 12px 'IBM Plex Mono',monospace";g.textBaseline="middle";
  for(let m=0;m<=700;m+=(whole?100:50)){const y=Y(m);if(y<-10||y>H+10)continue;rect(0,y,12,1,"rgba(120,140,170,.9)");g.fillStyle=m>=250?"#eef4ff":"#1d3350";g.fillText(m+" m",16,y)}
  g.textAlign="right";marks.forEach((m,i)=>{const y=Y(m.at);if(m.pts&&m.at<=depth+.01&&y>-10&&y<H+10){rect(mid+R+3,y,10,2,"#f4c430");if(!whole||m.pts>=45){g.fillStyle=m.at>=250?"#ffe9a0":"#5a4200";g.fillText(`#${i+1}`,mid+R+32,y)}}});g.textAlign="left";
  // lamp light, then the penguin
  const lamp=Math.max(clamp((depth-100)/250)*.45,night?.55:0)*(.92+.08*Math.sin(t/90));
  if(lamp>.01&&!whole){const gl=g.createRadialGradient(mid,py-34*Z,16,mid,py-34*Z,(night?175:140)*Z);gl.addColorStop(0,`rgba(255,240,170,${lamp})`);gl.addColorStop(1,"rgba(255,240,170,0)");rect(mid-190*Z,py-230*Z,380*Z,380*Z,gl)}
  const pt=t-poseAt;
  if(whole){g.save();g.translate(mid,py);g.scale(.6,.6);penguin(t,"idle",0);g.restore()}else{g.save();g.translate(mid,py);g.scale(Z,Z);penguin(t,pose,pt);g.restore()}
  // chips, sparkles and shock rings, all relative to the penguin
  bits=bits.filter(b=>b.life>0);for(const b of bits){b.x+=b.vx;b.m+=b.vy;b.vy+=.35;b.life--;rect(mid+b.x*Z,py+b.m*Z,b.r*Z,b.r*Z,b.c)}
  stars=stars.filter(s=>s.life>0);for(const s of stars){s.x+=s.vx;s.m+=s.vy;s.vy+=.12;s.vx*=.98;s.life--;s.rot+=.12;g.globalAlpha=clamp(s.life/25);star(mid+s.x*Z,py+s.m*Z,s.r*Z,s.rot,s.c)}g.globalAlpha=1;
  rings=rings.filter(r=>t-r.t0<650);for(const r of rings){const k=(t-r.t0)/650;g.globalAlpha=1-k;g.strokeStyle=r.c;g.lineWidth=3*(1-k)+1;g.beginPath();g.ellipse(mid,py,R+8+k*r.max*Z,(R+8)*.28+k*r.max*.3*Z,0,0,7);g.stroke()}g.globalAlpha=1;
  glints=glints.filter(q=>t-q.t0<700);for(const q of glints){const k=(t-q.t0)/700;g.globalAlpha=1-k;star(q.x,q.y,10*(1-k)+4,k*3,"#fff7b0")}g.globalAlpha=1;
  // the deeper, the darker, with a lamp-lit circle around him
  if(!whole){const dk=clamp((depth-150)/450)*.8;
    if(dk>.02){const vg=g.createRadialGradient(mid,py-30*Z,50*Z,mid,py-30*Z,Math.max(W,H)*.72);vg.addColorStop(0,"rgba(6,4,14,0)");vg.addColorStop(1,`rgba(6,4,14,${dk})`);rect(-10,-10,W+20,H+20,vg)}
    const dm=clamp((depth-350)/150);if(dm>.02){g.globalAlpha=dm;for(let i=0;i<36;i++){const x=hs(i)*W+Math.sin(t/1300+i)*22,y=((hs(i+20)*H-t*(.01+hs(i+30)*.02))%H+H)%H;g.globalAlpha=dm*(.25+.25*Math.sin(t/500+i));rect(x,y,1.8,1.8,"#ffe9b0")}g.globalAlpha=1}}
  if(flash>.01){rect(-10,-10,W+20,H+20,`rgba(255,240,180,${flash*.55})`);flash*=.9}
  if(conf.length){conf=conf.filter(c=>c.y<H+20);for(const c of conf){c.x+=c.vx+Math.sin(c.y/30+c.rot);c.y+=c.vy;c.rot+=c.vr;g.save();g.translate(c.x,c.y);g.rotate(c.rot);rect(-c.w/2,-2,c.w,4,c.c);g.restore()}}
  g.restore();
  tag.textContent=Math.round(depth)+" m"}
function fit(){ // follows the box, so a phone keyboard opening or closing is fine mid-dig
  const w=box.clientWidth,h=box.clientHeight,k=Math.min(devicePixelRatio||1,2);
  if(w!==W||h!==H){W=w;H=h;cv.width=w*k;cv.height=h*k}
  g.setTransform(k,0,0,k,0,0);Z=!whole&&H>700?1.4:1;S=whole?(H-80)/700:3*Z;
  document.documentElement.style.setProperty("--clear",Math.round(90*Z)+"px")}
function size(full){
  whole=full;shake=0;punch=0;flash=0;bits=[];stars=[];rings=[];conf=[];glints=[];box.hidden=false;tag.hidden=false;
  box.classList.toggle("full",full);W=H=0}
function load(results){let at=0;marks=results.map(r=>({pts:r.pts,at:at+=r.pts}));return at}
function burst(n,colors,speed){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(.4+Math.random())*speed;stars.push({x:0,m:-45,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2.5,life:50+Math.random()*25,r:4+Math.random()*5,rot:Math.random()*6,c:colors[i%colors.length]})}}
function arrive(a,now){
  anim=null;depth=a.to;tag.hidden=false;pose="cheer";poseAt=now;
  const tier=TIERS.indexOf(a.gain);punch=.4+tier*.15;rings.push({t0:now,c:tier>=3?"#ffd34d":"#ffffff",max:60+tier*25});
  burst(6+tier*9,tier>=3?["#ffd34d","#fff3a0","#ffffff"]:["#ffffff","#cfe8ff"],3+tier*1.2);
  if(tier>=4)flash=1;shake=Math.max(shake,2+tier*1.5);
  react=tier;sfx("arrive",tier);try{navigator.vibrate&&navigator.vibrate(tier>=3?[30,40,60]:15)}catch{}
  a.done()}
function update(now){
  if(anim){const a=anim,k=clamp((now-a.start)/a.ms),prev=depth;depth=a.from+a.gain*(k<.5?2*k*k:1-2*(1-k)*(1-k));
    if(k<1){const big=a.gain>=70;if(big)shake=Math.max(shake,a.gain>=100?6:3);
      for(let n=0;n<(big?3:1);n++)bits.push({x:(Math.random()-.5)*20,m:0,vx:(Math.random()-.5)*7,vy:-2-Math.random()*4,r:2+Math.random()*3,life:26,c:a.gain>=100&&n?"#ffd34d":depth>450?"#8c7bb5":"#fff"});
      const mid=W/2;for(const [m,side,off] of FINDS)if(m>prev&&m<=depth&&!a.seen.has(m)){a.seen.add(m);glints.push({t0:now,x:fx(side,off,mid),y:H*.62+(m-depth)*S});sfx("blip")}
      sfx("ambient",depth)}
    else arrive(a,now)}
  else if(pose!=="idle"&&now-poseAt>(pose==="cheer"?CHEER():2200))pose="idle"}
function loop(now){raf=0;if(box.hidden)return;update(now);draw(now);if(!calm())raf=requestAnimationFrame(loop)}
function run(){if(raf||box.hidden||calm())return;raf=requestAnimationFrame(loop)}
return{
  hide(){cancelAnimationFrame(raf);raf=0;box.hidden=true;anim=null;sfx("stopAmbient")},
  show(results){if(!results.length)roll();depth=load(results);size(false);anim=null;pose="idle";draw(performance.now());run();sfx("ambient",depth);
    if(aurora)setTimeout(()=>{try{Ach.grant("aurora")}catch{}},1500)},
  weather(p){if(p){Object.assign(wx,p);if("time" in p||"aurora" in p)roll();Dig.redraw()}return{...wx,night,aurora}},
  reroll(){roll();Dig.redraw()},
  overview(results){depth=load(results);size(true);anim=null;pose="idle";sfx("stopAmbient");
    if(depth>=350&&!calm()){W=box.clientWidth;for(let i=0;i<140;i++)conf.push({x:Math.random()*W,y:-20-Math.random()*260,vx:(Math.random()-.5)*1.2,vy:1.5+Math.random()*2.5,rot:Math.random()*6,vr:(Math.random()-.5)*.3,w:6+Math.random()*6,c:["#f4c430","#d9453b","#7df9ff","#c792ff","#ffffff"][i%5]})}
    draw(performance.now());run()},
  go(results,done){
    const to=load(results),gain=results.length?results[results.length-1].pts:0,from=to-gain,now=performance.now();
    depth=from;size(false);tag.hidden=true; // the number stays secret until he stops
    if(!gain){pose="shrug";react=-1;poseAt=now;sfx("miss");const fin=()=>{tag.hidden=false;done()};if(calm()){draw(now);fin()}else{run();setTimeout(fin,900)}return}
    if(calm()){depth=to;pose="cheer";react=TIERS.indexOf(gain);poseAt=now;draw(now);tag.hidden=false;sfx("arrive",TIERS.indexOf(gain));done();return}
    pose="dig";poseAt=now;anim={from,to,gain,start:now,ms:900+gain*18,seen:new Set(),done};
    sfx("drill",anim.ms,gain);run()},
  redraw(){if(!box.hidden&&!raf)draw(performance.now())}
}})();
function frame(){const v=window.visualViewport,r=document.documentElement.style;
  if(v){r.setProperty("--vt",v.offsetTop+"px");r.setProperty("--vh",v.height+"px")}document.body.classList.toggle("short",(v?v.height:innerHeight)<520);Dig.redraw()}
addEventListener("resize",frame);window.visualViewport?.addEventListener("resize",frame);window.visualViewport?.addEventListener("scroll",frame);frame();
