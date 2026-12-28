// The shaft is drawn in scene units (700 is a full day); the meters players see are scene units times KM. The penguin stays where the last answer left it.
const KM=1;
const Dig=(()=>{
const box=document.getElementById("scene"),cv=box.querySelector("canvas"),tag=box.querySelector("#depth");
let g=cv.getContext("2d");
let depth=0,marks=[],raf=0,whole=false,W=0,H=0,S=3,Z=1,shake=0,punch=0,flash=0;
// On the menu the scene shows where today's run left the penguin: the whole shaft in a tall panel (menu), or a live strip on a phone.
// top0 is where the snow line sits in a whole view, K the scale of buried things there, PK the penguin's.
let onMenu=false,menu=false,top0=50,K=.55,PK=.6,lastDraw=0,fresh=true;
let best=0,hits=[],px=-999,py_=-999; // the menu's best-day flag, and the buried things under the pointer
let bits=[],stars=[],rings=[],conf=[],glints=[],anim=null,pose="idle",poseAt=0,react=0,lastDepthSound=0;
// Weather: a run (a day's seven prompts) gets a time of day, some precipitation and, at night, a moon phase. All of it is random.
// The /test page can change everything, and so can ?time=sunrise&precip=rain&moon=4&aurora=1 on the address.
const qs=new URLSearchParams(location.search),AURORA=.12;
const TODS=[["day",35],["sunrise",15],["sunset",15],["night",35]],PRES=[["none",25],["snow",35],["rain",25],["blizzard",15]];
const MOONS=["New moon","Waxing crescent","First quarter","Waxing gibbous","Full moon","Waning gibbous","Last quarter","Waning crescent"];
const wx={time:qs.get("time")||"random",aurora:qs.get("aurora")==="1"?"on":"auto",precip:qs.get("precip")||"random",moon:qs.get("moon")||"random"};
// The date where the player is: lights on the trees around New Year, fireworks on the night itself. ?date=12-31 on the address shows them.
const now_=()=>{const q=/^(\d\d)-(\d\d)$/.exec(qs.get("date")||""),d=new Date();return q?[+q[1],+q[2],0]:[d.getMonth()+1,d.getDate(),d.getHours()]};
const festive=(()=>{const [m,d]=now_();return m===12&&d>=20||m===1&&d<=5})(),newYear=(()=>{const [m,d,h]=now_();return m===12&&d===31||m===1&&d===1&&h<12})();
let tod="day",pre="snow",phase=4,night=false,aurora=false,urg=0,noAt=-9999;
const pick=l=>{let r=Math.random()*l.reduce((a,b)=>a+b[1],0);for(const [v,w] of l)if((r-=w)<0)return v;return l[0][0]};
function roll(){
  tod=wx.time==="random"?(wx.aurora==="on"?"night":pick(TODS)):wx.time;night=tod==="night";
  pre=wx.precip==="random"?pick(PRES):wx.precip;
  if(night&&wx.aurora==="on"&&(pre==="rain"||pre==="blizzard"))pre="none"; // clouds would hide it
  if(newYear&&wx.time==="random"){tod="night";night=true;if(wx.precip==="random"&&(pre==="rain"||pre==="blizzard"))pre="none"}
  aurora=night&&(wx.aurora==="on"||(wx.aurora==="auto"&&(pre==="none"||pre==="snow")&&Math.random()<AURORA));
  phase=wx.moon==="random"?Math.floor(Math.random()*8):(+wx.moon||0)%8}
roll();
// what this player has seen, for the weather achievements
const SEENK=window.TUXTEST?"tuxdig.test.seen":"tuxdig.seen";
function noteSeen(){let v={};try{v=JSON.parse(localStorage.getItem(SEENK))||{}}catch{}
  const add=(k,x)=>{(v[k]=v[k]||[]);if(!v[k].includes(x))v[k].push(x)};add("t",tod);add("p",pre);if(night)add("m",phase);
  try{localStorage.setItem(SEENK,JSON.stringify(v))}catch{}
  const G=id=>{try{Ach.grant(id)}catch{}};
  if(tod==="sunrise")G("sunrise");if(tod==="sunset")G("sunset");if(pre==="rain")G("rain");if(pre==="blizzard")G("blizzard");
  if(night&&phase===4)G("fullmoon");if(night&&phase===0)G("newmoon");if(aurora)G("aurora");
  if((v.m||[]).length>=8)G("phases");if(["day","sunrise","sunset","night"].every(x=>(v.t||[]).includes(x))&&["none","snow","rain","blizzard"].every(x=>(v.p||[]).includes(x)))G("forecast")}
// what the penguin wears (set from the shop)
let look={};
let stirred=performance.now(),doze=false; // nobody moved for a while on the menu: he falls asleep
let wet=false,gaze=[0,0],penX=0,penY=0,penZ=1; // where the penguin was last drawn, for clicks on him
const DISTRO={ubuntu:["#e95420","U","#fff"],debian:["#d70a53","D","#fff"],arch:["#1793d1","A","#fff"],fedora:["#3c6eb4","F","#fff"],mint:["#87cf3e","M","#17321a"],gentoo:["#54487a","G","#fff"],suse:["#73ba25","S","#17321a"],manjaro:["#35bf5c","M","#0d2a17"],nixos:["#7ebae4","N","#10263a"],kali:["#367bf0","K","#fff"]};
const SKINS={default:["#34507e","#2a426a","#f6f3ea"],arctic:["#6f9cc8","#5a86b0","#ffffff"],rose:["#b5587a","#9a4766","#ffeef3"],shadow:["#2b2f3d","#20232f","#c9cbd6"],mint:["#3f9a85","#2f806d","#effcf7"],ember:["#c2562a","#a2441f","#fff0d8"],golden:["#d9a912","#b98c0a","#fff6c8"],lavender:["#8a78c8","#7060ae","#f3effc"],coral:["#e0705a","#c45a46","#fff1ea"],lime:["#78a82a","#638f1f","#f6fbe0"],snow:["#dfe8f2","#c4d1e0","#ffffff"],midnight:["#2a2158","#1f1845","#d9d3ff"],cyber:["#7b2fd0","#5f22a8","#e8ffe6"]};
const SCARVES={red:["#d9453b"],blue:["#2f6fe0"],green:["#2f9e5b"],yellow:["#f4c430"],purple:["#8a4fd0"],rainbow:["#e0443a","#f29a2e","#f4d03f","#3fae5a","#3a7bd5","#8a4fd0"],candy:["#d9453b","#ffffff","#d9453b","#ffffff"],orange:["#ee7b30"],pink:["#ec6fa8"],teal:["#2aa6a0"],black:["#2b2b33"],tuxedo:["#2b2f3d","#ffffff","#2b2f3d","#ffffff"],sunset:["#ee7b30","#ec6fa8","#8a4fd0"],sea:["#2f6fe0","#ffffff","#2f6fe0","#ffffff"]};
const TIERS=[10,25,45,70,100];
const calm=()=>{const c=document.documentElement.dataset.calm;return c==="1"?true:c==="0"?false:matchMedia("(prefers-reduced-motion: reduce)").matches};
const sfx=(f,...a)=>{try{window.Sfx&&window.Sfx[f](...a)}catch{}};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const hs=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
// buried finds: [metres, side (-1 left, 1 right), distance from shaft 0..1, kind]
const FINDS=[[140,1,.6,"floppy"],[230,-1,.3,"mouse"],[290,1,.2,"floppy"],[345,-1,.7,"cd"],[395,1,.75,"keyboard"],[430,-1,.25,"floppy"],
[480,1,.3,"crt"],[500,-1,.65,"tape"],[520,1,.8,"floppy"],[540,-1,.2,"card"],[560,1,.45,"tower"],[580,-1,.75,"crt"],[600,1,.15,"cd"],[615,-1,.35,"floppy"],
[630,1,.44,"tape"],[650,-1,.55,"tower"],[665,1,.25,"card"],[680,-1,.15,"keyboard"],[690,1,.55,"crt"],[695,-1,.8,"floppy"]];
const FOSSILS=[[95,-1,.55],[185,1,.7],[215,-1,.2],[330,1,.4],[410,-1,.6]];
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const star=(x,y,r,rot,c)=>{g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.35:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.restore()};
function find(kind,x,y,tilt){
  g.save();g.translate(x,y);g.rotate(tilt);
  if(kind==="floppy"){rect(-13,-13,26,26,"#2f5fd0");rect(-7,-13,14,10,"#c9d3e0");rect(1,-11,4,6,"#2f5fd0");rect(-9,2,18,11,"#f4f1e6");rect(-7,5,14,1,"#8b93a5");rect(-7,8,14,1,"#8b93a5")}
  else if(kind==="crt"){rect(-20,-18,40,30,"#c8bea0");rect(-15,-14,30,21,"#10231a");rect(-12,-10,13,2,"#6dff9a");rect(-12,-6,7,2,"#6dff9a");if((performance.now()+x*37)%1100<620)rect(-3,-6,3,2,"#6dff9a");rect(-9,12,18,5,"#a99f83");rect(-17,17,34,5,"#c8bea0")}
  else if(kind==="tower"){rect(-12,-22,24,44,"#bdb59a");rect(-8,-17,16,4,"#4d4a40");rect(-8,-10,16,4,"#4d4a40");dot(0,8,3,"#e0533d");rect(-8,15,16,1,"#4d4a40");rect(-8,18,16,1,"#4d4a40")}
  else if(kind==="tape"){dot(0,0,17,"#8a94a6");dot(0,0,12,"#4a3328");dot(0,0,5,"#dfe4ec");g.rotate(calm()?0:performance.now()/2600);for(let a=0;a<3;a++)dot(Math.cos(a*2.1)*9,Math.sin(a*2.1)*9,2.5,"#dfe4ec")}
  else if(kind==="cd"){dot(0,0,14,"#cfd8e6");poly("#a9c7f0",0,0,13,-6,14,3);poly("#e8b8e0",0,0,-13,6,-14,-3);dot(0,0,4,"#39405a")}
  else if(kind==="card"){rect(-22,-10,44,20,"#e6d3a3");for(let i=0;i<18;i++)rect(-19+(i%9)*4.5,-6+((i*7)%4)*4,2,3,"#5a4a2a")}
  else if(kind==="mouse"){oval(0,0,10,14,"#c8bea0");rect(-1,-13,2,11,"#6f6857");g.strokeStyle="#6f6857";g.lineWidth=2;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(12,-26,22,-18);g.stroke()}
  else{rect(-24,-9,48,18,"#bdb59a");for(let r=0;r<3;r++)for(let c=0;c<9;c++)rect(-21+c*5,-6+r*5,3.5,3.5,"#575347")}
  g.restore()}
function frozen(){g.fillStyle="rgba(200,238,255,.28)";g.strokeStyle="rgba(255,255,255,.75)";g.lineWidth=1.5;g.beginPath();if(g.roundRect)g.roundRect(-15,-22,30,44,4);else g.rect(-15,-22,30,44);g.fill();g.stroke();
  g.save();g.translate(0,3);g.scale(.5,.5);g.globalAlpha*=.8;oval(0,0,11,15,"#243a63");oval(0,3,7,10,"#e9eef7");poly("#e8892b",-2.5,-8,2.5,-8,0,-4);dot(-3,-9,1.3,"#fff");dot(3,-9,1.3,"#fff");dot(-3,-9,.6,"#14203a");dot(3,-9,.6,"#14203a");g.restore();
  g.save();g.globalAlpha*=.5;poly("#fff",-12,-19,-6,-19,-12,-6);g.restore()}
function rack(t){rect(-13,-20,26,40,"#2a2f3b");rect(-13,-20,26,2,"#454d5f");rect(-13,18,26,2,"#454d5f");
  for(let r=0;r<5;r++){const y=-15+r*7;rect(-10,y,20,5,"#1a1e28");for(let c=0;c<3;c++){const on=Math.sin(t/(300+r*70+c*110)+r*c)>(c?.2:-.6);dot(-7+c*4,y+2.5,1.3,on?(c===1?"#ffb84a":"#5cff8a"):"#3a4150")}}}
function whale(){ // skull on the right, the spine bends down to the tail
  const at=k=>[74-k*150,Math.sin(k*2.6)*11-5],c="rgba(255,255,255,.62)";g.strokeStyle=c;g.lineCap="round";g.lineWidth=3;g.beginPath();for(let k=0;k<=1.001;k+=.05){const [x,y]=at(k);k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  for(let i=0;i<22;i++){const [x,y]=at(.04+i*.043);dot(x,y,Math.max(1.6,3.6-i*.1),c)}
  g.lineWidth=2.2;for(let i=0;i<11;i++){const [x,y]=at(.07+i*.047),l=(i<2?20+i*6:34-i*2.1);g.beginPath();g.moveTo(x,y+2);g.quadraticCurveTo(x+9,y+l*.55,x-5,y+l);g.stroke()}
  g.fillStyle=c;g.beginPath();g.moveTo(74,-12);g.quadraticCurveTo(98,-22,128,-5);g.quadraticCurveTo(136,0,126,2);g.quadraticCurveTo(100,1,76,5);g.fill();g.lineWidth=2.4;g.beginPath();g.moveTo(78,8);g.quadraticCurveTo(102,18,128,6);g.stroke();dot(90,-6,2.4,"#5a94bd");
  const [x,y]=at(1);poly(c,x+3,y,x-22,y-15,x-13,y,x-20,y+14);
  g.lineWidth=2;for(const [a,b] of[[50,26],[45,30],[40,30]]){g.beginPath();g.moveTo(54,6);g.lineTo(a-2,b);g.stroke()}g.lineCap="butt"}
function mainframe(t){rect(-52,-30,104,58,"#3a4256");rect(-52,-30,104,4,"#56617c");rect(-52,28,104,4,"#20242f");
  for(const x of[-36,-10]){rect(x-11,-22,22,44,"#23283a");for(const y of[-11,9]){g.save();g.translate(x,y);g.rotate(calm()?0:t/(y<0?900:1100));dot(0,0,8,"#c4ccda");dot(0,0,3,"#23283a");for(let a=0;a<3;a++)dot(Math.cos(a*2.1)*5.2,Math.sin(a*2.1)*5.2,1.4,"#23283a");g.restore()}}
  rect(8,-22,36,20,"#12161f");for(let r=0;r<3;r++)for(let c=0;c<6;c++)rect(11+c*5.4,-19+r*5.6,3.4,3,Math.sin(t/(240+r*90+c*37)+r*2.1+c)>.1?(r===1?"#ffb84a":"#5cff8a"):"#2c3346");
  for(let r=0;r<4;r++)rect(8,3+r*5,36,2,"#2a3042")}
function fish(){g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=2;g.beginPath();g.moveTo(-18,0);g.lineTo(14,0);g.stroke();
  for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*4,0);g.lineTo(i*4-2,-7+Math.abs(i));g.moveTo(i*4,0);g.lineTo(i*4-2,7-Math.abs(i));g.stroke()}
  g.beginPath();g.ellipse(18,0,6,5,0,0,7);g.stroke();poly("rgba(255,255,255,.6)",-18,0,-27,-8,-27,8);dot(19,-1,1.2,"rgba(255,255,255,.8)")}
function crystal(x,y,s,c,p,soft){if(soft){const l=g.createRadialGradient(x,y-s,1,x,y-s,s*3);l.addColorStop(0,c);l.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=.12+.2*p;rect(x-s*3,y-s*4,s*6,s*6,l)}else{g.globalAlpha=.14+.16*p;dot(x,y-s,s*2.2,c)}g.globalAlpha=1;
  poly(c,x-s*.5,y,x-s*.2,y-s*1.5,x+s*.1,y);poly(c,x-s*.1,y,x+s*.35,y-s*2.1,x+s*.7,y);poly(c,x+s*.4,y,x+s*.75,y-s*1.1,x+s,y);
  g.globalAlpha=.5;poly("#fff",x+s*.35,y-s*2.1,x+s*.5,y-s*.6,x+s*.2,y-s*.4);g.globalAlpha=1}
// The far mountains: two jagged ridges with snow on the high parts, then soft hills. Colours follow the time of day.
const RIDGE={day:["#a9c6e6","#6f97cc","#f4f9ff","#dfeaf6"],night:["#2f4478","#22335f","#8fa6d4","#5f77a8"],sunrise:["#b58fb4","#6e5f9b","#ffe3d6","#f0d3d6"],sunset:["#a45a92","#5d3f7c","#ffc9a8","#e0b3bf"]};
const hill=(k,seed)=>{const i=Math.floor(k),f=k-i,u=f*f*(3-2*f);return hs(i+seed)*(1-u)+hs(i+1+seed)*u};
function ridge(y0,high,seed,wide,c,snow){
  const p=[];for(let x=-10;x<=W+10;x+=7){const k=x/wide,h=Math.pow(hill(k,seed),1.5)*.72+hill(k*2.7,seed+40)*.2+hill(k*9,seed+80)*.08;p.push([x,h])}
  g.fillStyle=c;g.beginPath();g.moveTo(-10,y0+1);for(const [x,h] of p)g.lineTo(x,y0-h*high);g.lineTo(W+10,y0+1);g.fill();
  g.fillStyle=snow;g.beginPath();p.forEach(([x,h],i)=>i?g.lineTo(x,y0-h*high):g.moveTo(x,y0-h*high));
  for(let i=p.length-1;i>=0;i--){const [x,h]=p[i];g.lineTo(x,y0-h*high+Math.max(0,h-.42)*high*(.45+.75*hs(i*3+seed)))}g.fill()}
function pine(x,y,h,c,snow){rect(x-h*.04,y-h*.16,h*.08,h*.16,"#4a3a3a");for(let k=0;k<3;k++){const b=y-h*(.12+k*.26),w=h*(.27-k*.065),t=b-h*.4;poly(c,x-w,b,x,t,x+w,b);poly(snow,x-w*.42,t+(b-t)*.42,x,t,x+w*.42,t+(b-t)*.42,x+w*.12,t+(b-t)*.34,x-w*.1,t+(b-t)*.5)}}
function lights(x,y,h,i){const t=calm()?0:performance.now()/520;for(let k=0;k<7;k++){const r=k/6,lx=x+Math.sin(k*2.4+i)*h*(.2-r*.12),ly=y-h*(.16+r*.6);g.globalAlpha=.45+.55*Math.abs(Math.sin(t+k*1.7+i));dot(lx,ly,1.5,["#ffd34d","#ff6b5c","#7df9ff","#9dff8a"][(k+i)%4])}g.globalAlpha=1;star(x,y-h*1.02,4,0,"#ffe45c")}
// Fireworks: each burst is worked out from its number, so nothing has to be remembered between pictures.
function fireworks(t,y0){
  g.save();g.beginPath();g.rect(0,0,W,y0);g.clip();const GAP=850,LIFE=2300;
  for(let n=Math.floor((t-LIFE)/GAP);n<=t/GAP;n++){const age=(t-n*GAP)/LIFE;if(age<0||age>1)continue;const x=W*(.1+.8*hs(n)),y=y0*(.12+.4*hs(n+31)),c=["#ffd34d","#ff7a8a","#7df9ff","#c79bff","#a6ff9a"][Math.floor(hs(n+7)*5)];
    if(age<.22){const k=age/.22;g.globalAlpha=.8;rect(x-1,y0-(y0-y)*(1-Math.pow(1-k,2)),2,8,"#fff3c4");continue}
    const k=(age-.22)/.78,r=(1-Math.pow(1-k,3))*y0*(.24+.16*hs(n+3)),m=26;g.strokeStyle=c;g.lineWidth=1.8;g.lineCap="round";
    for(let i=0;i<m;i++){const a=i/m*Math.PI*2+hs(n+i)*.2,q=r*(.75+.25*hs(n*3+i)),q0=q*(.72+.2*k),f=k*k*y0*.09;g.globalAlpha=Math.pow(1-k,1.3)*(.6+.4*hs(i+Math.floor(t/60)));g.beginPath();g.moveTo(x+Math.cos(a)*q0,y+Math.sin(a)*q0+f*.8);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q+f);g.stroke()}}
  g.lineCap="butt";g.restore()}
function scenery(y0){
  const [far,near,snow,soft]=RIDGE[tod],high=clamp(y0*.5,56,150);
  ridge(y0,high,11,150,far,snow);ridge(y0,high*.62,57,96,near,snow);
  g.fillStyle=soft;g.beginPath();g.moveTo(-10,y0+1);for(let x=-10;x<=W+10;x+=12)g.lineTo(x,y0-3-hill(x/130,23)*high*.2);g.lineTo(W+10,y0+1);g.fill();
  const tree={day:"#2f6b5e",night:"#142a44",sunrise:"#54506f",sunset:"#432f55"}[tod],skip=W*(onMenu?.26:.14);
  if(onMenu&&!calm())for(const [o,v] of [[0,1],[26,1]]){const T=performance.now()/1000,span=W+120,x=((T*9*v+o+W*.62)%span)-60,wob=Math.sin(T*7+o)*.14;g.save();g.translate(x,y0+1);g.rotate(wob);oval(0,-5.5,3.4,5.5,"#22304f");oval(.8,-5,2.1,4,"#f2f0e8");dot(.4,-11,2.7,"#22304f");poly("#f0a03c",2.4,-11.6,5.4,-10.6,2.4,-9.8);g.restore()}
  for(let i=0;i<Math.round(W/46);i++){const x=hs(i+1300)*W;if(Math.abs(x-W/2)<92||Math.abs(x-skip)<58)continue;const h=16+hs(i+1330)*20;pine(x,y0+2,h,tree,snow);if(festive)lights(x,y0+2,h,i)}}
// Northern lights: hanging curtains made of thin columns, each a stretched one pixel gradient.
const veil=["90,255,190","120,150,255","80,220,255"].map(c=>{const v=document.createElement("canvas");v.width=1;v.height=64;const x=v.getContext("2d"),l=x.createLinearGradient(0,0,0,64);l.addColorStop(0,`rgba(${c},0)`);l.addColorStop(.72,`rgba(${c},.5)`);l.addColorStop(.93,`rgba(${c},.85)`);l.addColorStop(1,`rgba(${c},0)`);x.fillStyle=l;x.fillRect(0,0,1,64);return v});
function curtains(t,y0){
  g.save();g.beginPath();g.rect(0,0,W,y0);g.clip();g.globalCompositeOperation="screen";
  veil.forEach((v,r)=>{const T=t/(2600+r*700);for(let x=-6;x<W+6;x+=5){const q=x/W*5+r*3.1,fold=Math.sin(q+T)+.5*Math.sin(q*2.3-T*1.4),y=y0*(.44+.1*r)+fold*y0*.075,
    a=(.18+.34*hill(x/46+T*1.6,r*31)+.2*hill(x/9-T*2,r*17+5))*clamp(1.15-Math.abs(x/W-.5-.18*Math.sin(T*.5+r))*1.7),h=y0*(.26+.22*hill(x/70+T,r*13+90));
    if(a>.02){g.globalAlpha=a;g.drawImage(v,x,y-h,5.5,h)}}});
  g.restore()}
// What the buried things are. Point at one on the menu or the results to read it.
const NAMES={penguin:["Frozen penguin","Waiting for the thaw"],rack:["Server rack","Still answers a ping"],whale:["Whale bones","The sea was here before the ice"],mainframe:["Mainframe","Linux runs on these too"],floppy:["3.5 inch floppy","1.44 MB, enough for a rescue disk"],mouse:["Ball mouse","The ball collected all the dust"],cd:["Live CD","Boots without installing anything"],keyboard:["Old keyboard","From before the Super key"],crt:["CRT monitor","Best viewed at 80 by 25"],
  tape:["Tape reel","tar is short for tape archive"],card:["Punch card","80 columns, like a classic terminal"],tower:["Beige tower","Linux began on a 386 PC"],fish:["Fish bones","Somebody's lunch"]};
let under0=null;
const under=()=>{let b=null,d=1;for(const h of hits){const k=Math.hypot(h.x-px,(h.y-py_)*(h.r>40?1.8:1))/(h.r||26);if(k<d){d=k;b=h}}return b};
function nameTag(h){
  const [a,b]=NAMES[h.kind];g.textBaseline="middle";g.textAlign="left";g.font="500 14px 'IBM Plex Mono',monospace";const w1=g.measureText(a).width;g.font="400 12px 'IBM Plex Mono',monospace";
  const w=Math.max(w1,g.measureText(b).width)+24,x=clamp(h.x-w/2,8,W-w-8),y=h.y>86?h.y-26*K-56:h.y+26*K+8;
  g.fillStyle="#17213a";g.beginPath();if(g.roundRect)g.roundRect(x,y,w,48,8);else g.rect(x,y,w,48);g.fill();
  g.font="500 14px 'IBM Plex Mono',monospace";g.fillStyle="#fff";g.fillText(a,x+12,y+16);g.font="400 12px 'IBM Plex Mono',monospace";g.fillStyle="#b9c4de";g.fillText(b,x+12,y+34)}
function igloo(x,y){oval(x,y+1,44,5,"rgba(20,40,80,.25)");g.fillStyle="#f6fbff";g.beginPath();g.arc(x,y,36,Math.PI,0);g.fill();
  g.strokeStyle="rgba(120,160,200,.7)";g.lineWidth=1.4;for(const yy of[-12,-24]){const hw=Math.sqrt(36*36-yy*yy);g.beginPath();g.moveTo(x-hw,y+yy);g.lineTo(x+hw,y+yy);g.stroke()}
  for(const [vx,yy] of[[-18,-6],[0,-6],[18,-6],[-9,-18],[9,-18]]){g.beginPath();g.moveTo(x+vx,y+yy);g.lineTo(x+vx,y+yy-12);g.stroke()}
  if(night){const l=g.createRadialGradient(x,y-10,2,x,y-10,46);l.addColorStop(0,"rgba(255,196,110,.55)");l.addColorStop(1,"rgba(255,196,110,0)");rect(x-46,y-56,92,56,l)}
  g.fillStyle=night?"#ffc873":"#1d3350";g.beginPath();g.arc(x,y-14,9,Math.PI,0);g.rect(x-9,y-14,18,14);g.fill()}
function drop(x,y,k=1){g.fillStyle="#7ec8ff";g.beginPath();g.moveTo(x,y-3.4*k);g.quadraticCurveTo(x+2.6*k,y,x,y+2.4*k);g.quadraticCurveTo(x-2.6*k,y,x,y-3.4*k);g.fill()}
function hat(kind,t){
  if(kind==="beanie"){g.fillStyle="#d9453b";g.beginPath();g.arc(0,-56,12.5,Math.PI,0);g.fill();rect(-13,-58,26,4,"#a8322a");dot(0,-69,4,"#fff")}
  else if(kind==="party"){poly("#e84fa0",-8,-58,8,-58,0,-82);for(const [x,y] of[[-2,-66],[2,-72],[-1,-76]])dot(x,y,1.5,"#ffe45c");dot(0,-83,3,"#4fd0e8")}
  else if(kind==="santa"){g.fillStyle="#d92b2b";g.beginPath();g.arc(0,-56,12.5,Math.PI,0);g.fill();poly("#d92b2b",4,-66,16,-62,14,-52);rect(-13,-59,26,4,"#fff");dot(15,-52,4,"#fff")}
  else if(kind==="chef"){for(const [x,y,r] of[[-8,-70,6],[0,-74,7.5],[8,-70,6]])dot(x,y,r,"#fff");rect(-10,-70,20,14,"#fff");rect(-10,-60,20,4,"#e6e9ef")}
  else if(kind==="cowboy"){oval(0,-58,23,4.2,"#8a5a2b");g.fillStyle="#9c6a35";g.beginPath();g.moveTo(-9,-58);g.lineTo(-8,-70);g.lineTo(-3,-67);g.lineTo(3,-67);g.lineTo(8,-70);g.lineTo(9,-58);g.fill();rect(-9,-62,18,2.4,"#d9a912")}
  else if(kind==="propeller"){g.fillStyle="#3a7bd5";g.beginPath();g.arc(0,-56,12.5,Math.PI,0);g.fill();rect(-12.5,-58,25,3,"#f4c430");rect(-1,-72,2,5,"#666");
    const w=Math.cos(t/55)*10;oval(-w/2,-73,Math.abs(w)/2+1,1.6,"#e0443a");oval(w/2,-73,Math.abs(w)/2+1,1.6,"#f4d03f");dot(0,-72,1.8,"#333")}
  else if(kind==="wizard"){oval(0,-58,19,3.6,"#4a2d86");poly("#5b3aa6",-11,-58,11,-58,5,-92);poly("#5b3aa6",5,-92,11,-86,3,-84);
    for(const [x,y,r] of[[-3,-66,1.6],[2,-74,1.3],[0,-82,1.5]])star(x,y,r*2,t/900,"#ffe45c")}
  else if(kind==="tophat"){oval(0,-58,17,3.6,"#17171c");rect(-9.5,-77,19,19,"#202028");rect(-9.5,-63,19,3.2,"#c0392b")}
  else if(kind==="crown"){g.fillStyle="#f2c230";g.beginPath();g.moveTo(-11,-57);g.lineTo(-12,-72);g.lineTo(-6,-65);g.lineTo(0,-75);g.lineTo(6,-65);g.lineTo(12,-72);g.lineTo(11,-57);g.fill();rect(-11,-60,22,3,"#d9a912");dot(0,-67,2,"#e0443a");dot(-7,-62,1.4,"#3a9ad5");dot(7,-62,1.4,"#3fae5a")}
  else if(kind==="pirate"){g.fillStyle="#1d1d24";g.beginPath();g.moveTo(-17,-55);g.quadraticCurveTo(0,-80,17,-55);g.quadraticCurveTo(0,-61,-17,-55);g.fill();g.strokeStyle="#d9a912";g.lineWidth=1.2;g.beginPath();g.moveTo(-15,-56);g.quadraticCurveTo(0,-63,15,-56);g.stroke();dot(0,-66,2.3,"#fff");dot(-.9,-66.3,.6,"#1d1d24");dot(.9,-66.3,.6,"#1d1d24")}
  else if(kind==="viking"){for(const s of[-1,1])poly("#f2ead3",s*10,-60,s*18,-64,s*20,-75,s*15,-67,s*10,-66);g.fillStyle="#9aa3b2";g.beginPath();g.arc(0,-56,12.5,Math.PI,0);g.fill();rect(-12.5,-58,25,3,"#6b7280");rect(-1,-67,2,10,"#6b7280")}
  else if(kind==="graduation"){rect(-8,-62,16,6,"#2b2b33");poly("#1d1d24",-17,-63,0,-70,17,-63,0,-57);g.strokeStyle="#d9a912";g.lineWidth=1.2;g.beginPath();g.moveTo(0,-63);g.lineTo(12,-61);g.lineTo(12,-55);g.stroke();dot(12,-54,2,"#f2c230")}
  else if(kind==="bunny"){for(const s of[-1,1]){oval(s*5,-72,3.6,10,"#f6f3ea");oval(s*5,-72,1.7,7,"#f3a6c0")}rect(-10,-59,20,2.4,"#f3a6c0")}
  else if(kind==="flowers"){for(const [x,y] of[[-11,-58],[-6,-62.5],[0,-64],[6,-62.5],[11,-58]])dot(x,y+2.4,2,"#3fae5a");[[-11,-59,"#f06aa0"],[-6,-63,"#fff"],[0,-65,"#f4c430"],[6,-63,"#fff"],[11,-59,"#f06aa0"]].forEach(([x,y,c])=>{dot(x,y,3,c);dot(x,y,1.1,c==="#f4c430"?"#e0792b":"#f4c430")})}
  else{ // hard hat, with its lamp
    g.fillStyle="#f4c430";g.beginPath();g.arc(0,-57,13,Math.PI,0);g.fill();rect(-15,-58,30,3,"#d9a912");
    g.globalAlpha=night?.5:.3;dot(0,-64,(night?15:9)*(1+Math.sin(t/160)*.15),"#fff2a0");g.globalAlpha=1;dot(0,-64,night?5.5:4,"#fff6c2")}}
// The ice layer (the top 450 scene units): snow bands, a moving sheen, trapped bubbles, crystal clusters, glowing cracks and a frozen penguin.
// Below 450 scene units (4,500 m): rock strata, glowing mushrooms, a buried server rack and a few lava veins near the bottom.
function deepLayer(t,Y){
  const top=Y(450),bot=Y(700),sc=whole?K:Z;if(bot<-40||top>H+40)return;
  const a=Math.max(top,-10),b=Math.min(bot+20,H+10);
  g.save();g.beginPath();g.rect(0,a,W,b-a);g.clip();
  for(let k=0;k<11;k++){const m=462+k*22+hs(k+900)*10,y=Y(m);if(y<-20||y>H+20)continue;
    g.strokeStyle=m>620?"rgba(170,80,50,.16)":"rgba(130,100,180,.13)";g.lineWidth=(2+hs(k+920)*4)*sc;g.beginPath();
    for(let x=-10;x<=W+10;x+=16){const yy=y+Math.sin(x/(90+k*11)+k*2.1)*6*sc;x===-10?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}
  {const y0=Y(630),y1=Y(700);if(y1>0&&y0<H){const wg=g.createLinearGradient(0,y0,0,y1);wg.addColorStop(0,"rgba(255,90,30,0)");wg.addColorStop(1,"rgba(255,90,30,.2)");rect(0,y0,W,y1-y0+20,wg)}}
  for(let i=0;i<8;i++){const m=625+hs(i+950)*70,y=Y(m);if(y<-60||y>H+60)continue;let x=hs(i+970)*W,yy=y;const pts=[[x,yy]];
    for(let k=0;k<5;k++){x+=(hs(i*9+k+990)-.5)*40*sc;yy+=(4+hs(i*9+k+1010)*12)*sc;pts.push([x,yy])}
    const tw=.65+.35*Math.sin(t/520+i*1.7);g.lineCap="round";
    for(const [lw,col] of [[8*sc,`rgba(255,100,30,${.16*tw})`],[1.8*sc,`rgba(255,190,90,${.9*tw})`]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();pts.forEach(([px,py],j)=>j?g.lineTo(px,py):g.moveTo(px,py));g.stroke()}g.lineCap="butt"}
  for(let i=0;i<8;i++){const y=Y(478+hs(i+1100)*150);if(y<-40||y>H+40)continue;const x=hs(i+1120)*W,h=(7+hs(i+1140)*7)*sc,cr=(5+hs(i+1160)*4)*sc,col=i%2?"#7df9ff":"#ff8fd1",p=.6+.4*Math.sin(t/700+i*1.9);
    const gl=g.createRadialGradient(x,y-h,1,x,y-h,cr*3.2);gl.addColorStop(0,col);gl.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=.32*p;g.fillStyle=gl;g.fillRect(x-cr*3.2,y-h-cr*3.2,cr*6.4,cr*6.4);g.globalAlpha=1;
    rect(x-1.2*sc,y-h,2.4*sc,h,"#d9cfe8");g.fillStyle=col;g.globalAlpha=.55+.4*p;g.beginPath();g.ellipse(x,y-h,cr,cr*.7,0,Math.PI,0);g.fill();g.globalAlpha=1;dot(x-cr*.4,y-h-cr*.3,Math.max(.6,cr*.15),"#fff")}
  for(const [m,at,k] of [[565,.82,"rack"],[655,.9,"mainframe"]]){const y=Y(m),x=W*at,z=sc*(k==="rack"?1:Math.min(1,W/560));if(whole)hits.push({x,y,kind:k,r:k==="rack"?26:46*z});if(y>-70&&y<H+70){g.save();g.translate(x,y);g.rotate((k==="rack"?.14:-.07)+wobble(x,y)*.4);g.scale(z,z);k==="rack"?rack(t):mainframe(t);g.globalAlpha=.5;rect(k==="rack"?-14:-54,k==="rack"?17:27,k==="rack"?28:108,6,"#6b5b4a");g.restore()}}
  g.restore()}
// Below 700 m, which only Endless reaches: magma, crystal halls, a machine room, and the kernel. Everything sits in slots of 28 m, so only what is on screen is worked out.
const ZONES=[[700,"The magma","#2a1210"],[1400,"The crystal halls","#0f1638"],[2100,"The machine room","#0d1a1c"],[2800,"The kernel","#050b08"]];
const zoneAt=m=>{let k=-1;ZONES.forEach(([d],i)=>{if(m>=d)k=i});return k};
const CODE="start_kernel();|rest_init();|PID 1|schedule();|0x7f 45 4c 46|panic=0|kthreadd|current->pid|goto out;|mmap_lock|/* you are not expected to understand this */|EXPORT_SYMBOL|do_exit(0);|spin_lock(&l);|return -ENOSYS;|copy_to_user|init=/bin/sh".split("|");
function abyss(t,Y,mid,R){
  const a=Math.max(700,depth-(H*.62)/S-40),b=depth+(H*.38)/S+40;if(b<=700)return;
  const top=Y(a),wall=g.createLinearGradient(0,top,0,Y(b)),span=b-a,col=m=>m<700?"#3d1b1a":ZONES[zoneAt(m)][2];
  for(let k=0;k<=8;k++)wall.addColorStop(k/8,col(a+span*k/8-30));rect(-10,top,W+20,Y(b)-top,wall);
  for(let s=Math.floor(a/28);s<=b/28;s++){
    const m=s*28+hs(s+2000)*16;if(m<712)continue;const z=zoneAt(m),y=Y(m),p=.6+.4*Math.sin(t/600+s*1.9),side=s%2?1:-1,x=fx(side,.08+hs(s+2050)*.8,mid),x2=fx(-side,.1+hs(s+2100)*.8,mid);
    g.strokeStyle=["rgba(255,120,60,.14)","rgba(140,170,255,.14)","rgba(120,220,210,.1)","rgba(110,255,150,.07)"][z];g.lineWidth=2+hs(s+2150)*3;g.beginPath();for(let q=-10;q<=W+10;q+=18){const yy=y+Math.sin(q/(80+s%7*12)+s)*7;q===-10?g.moveTo(q,yy):g.lineTo(q,yy)}g.stroke();
    if(z===0){ // cracks full of lava, and pools that breathe
      let cx=x,cy=y;const pts=[[cx,cy]];for(let k=0;k<6;k++){cx+=(hs(s*9+k+2200)-.5)*70*Z;cy+=(6+hs(s*9+k+2250)*20)*Z;pts.push([cx,cy])}
      g.lineCap="round";for(const [lw,c] of [[12*Z,`rgba(255,90,30,${.18*p})`],[3*Z,`rgba(255,180,80,${.95*p})`]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();pts.forEach(([u,v],j)=>j?g.lineTo(u,v):g.moveTo(u,v));g.stroke()}g.lineCap="butt";
      if(s%3===0){const gl=g.createRadialGradient(x2,y,2,x2,y,58*Z);gl.addColorStop(0,`rgba(255,120,40,${.4*p})`);gl.addColorStop(1,"rgba(255,90,30,0)");rect(x2-60*Z,y-60*Z,120*Z,120*Z,gl);oval(x2,y,24*Z,6*Z,"#ff8a3a");oval(x2-3*Z,y-1*Z,14*Z,3*Z,"#ffd98a");
        const up=(t/1400+hs(s))%1;g.globalAlpha=1-up;dot(x2+Math.sin(s)*12,y-up*30*Z,2.2*Z,"#ffc05a");g.globalAlpha=1}}
    else if(z===1){crystal(x,y,(12+hs(s+2300)*16)*Z,["#7df9ff","#c792ff","#ff8fd1","#9db4ff"][s%4],p,true);if(s%2)crystal(x2,y+14*Z,(8+hs(s+2350)*9)*Z,["#c792ff","#7df9ff"][s%2],1-p*.5,true);
      if(Math.sin(t/420+s*2.3)>.5)star(x2,y-10*Z,3.4,0,"rgba(255,255,255,.9)")}
    else if(z===2){ // racks along the walls, joined by cables
      g.strokeStyle=["#3f6f8a","#8a5f3f","#4f8a5a"][s%3];g.lineWidth=2.4*Z;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+(x<mid?-1:1)*0,y+50*Z,x+side*60*Z,y+90*Z);g.stroke();
      g.save();g.translate(x,y);g.scale(Z*1.15,Z*1.15);s%5===0?mainframe(t):s%5===3?find("crt",0,0,0):rack(t+s*400);g.restore();
      const on=(t/(260+s%5*90)+s)%2<1;dot(x2,y,2.2*Z,on?"#5cff8a":"#24443a");dot(x2+9*Z,y,2.2*Z,on?"#24443a":"#ffb84a")}
    else{g.font=`400 ${Math.round(12*Z)}px 'IBM Plex Mono',monospace`;g.textBaseline="middle";g.textAlign=side<0?"right":"left";g.globalAlpha=.25+.45*p;g.fillStyle="#6dff9a";
      g.fillText(CODE[Math.floor(hs(s+2400)*CODE.length)],mid+side*(R+36*Z+hs(s+2450)*40),y);g.textAlign="left";g.globalAlpha=1}}
  ZONES.forEach(([m,n],k)=>{const y=Y(m);if(y<-40||y>H+40)return;rect(0,y-1,W,2,["#ff8a3a","#8ea6ff","#5cc8b8","#6dff9a"][k]);g.font="500 14px 'IBM Plex Mono',monospace";g.textBaseline="middle";g.textAlign="right";g.fillStyle="#fff";g.fillText(n,W-16,y+16);g.textAlign="left"})}
function iceLayer(t,Y,mid,y0){
  const top=Y(0),bot=Y(450),sc=whole?K:Z;if(bot<-40||top>H+40)return;
  const a=Math.max(top,-10),b=Math.min(bot,H+10);
  g.save();g.beginPath();g.rect(0,a,W,b-a);g.clip();
  for(let k=0;k<13;k++){const m=24+k*33+hs(k+300)*14,y=Y(m);if(y<-20||y>H+20)continue;
    g.strokeStyle=m<200?"rgba(255,255,255,.17)":"rgba(10,40,90,.16)";g.lineWidth=(1.5+hs(k+330)*2)*sc;g.beginPath();
    for(let x=-10;x<=W+10;x+=14){const yy=y+Math.sin(x/(70+k*9)+k*1.7)*5*sc+Math.sin(x/23+k)*1.5*sc;x===-10?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}
  {const sx=((t/30)%(W+400))-200,sh=g.createLinearGradient(sx,0,sx+110,0);sh.addColorStop(0,"rgba(255,255,255,0)");sh.addColorStop(.5,"rgba(255,255,255,.11)");sh.addColorStop(1,"rgba(255,255,255,0)");rect(sx,a,110,b-a,sh)}
  for(let i=0;i<12;i++){const y=Y(60+hs(i+600)*350);if(y<-40||y>H+40)continue;const x=hs(i+650)*W;
    for(let k=0;k<3;k++){const h=(14+hs(i*3+k+680)*20)*sc,w=(4+hs(i*3+k+690)*4)*sc,cx=x+(k-1)*w*1.7,by=y+(k===1?0:h*.25);
      g.globalAlpha=.6;poly("#9edcf5",cx-w,by,cx,by-h,cx+w,by);poly("#e6f8ff",cx,by-h,cx+w,by,cx,by);g.globalAlpha=1}}
  for(let i=0;i<70;i++){const y=Y(8+hs(i+400)*430);if(y<-10||y>H+10)continue;const x=hs(i+450)*W,r=(1.2+hs(i+500)*2.8)*sc;
    g.globalAlpha=.45;g.strokeStyle="rgba(255,255,255,.9)";g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.globalAlpha=.8;dot(x-r*.35,y-r*.35,Math.max(.5,r*.28),"#fff");g.globalAlpha=1}
  for(let i=0;i<14;i++){const m=40+hs(i+700)*380,y=Y(m);if(y<-60||y>H+60)continue;let x=hs(i+750)*W,yy=y;const pts=[[x,yy]];
    for(let k=0;k<5;k++){x+=(hs(i*9+k+800)-.5)*34*sc;yy+=(6+hs(i*9+k+830)*14)*sc;pts.push([x,yy])}
    const tw=.6+.4*Math.sin(t/700+i*1.3);
    for(const [lw,col] of [[7*sc,`rgba(150,230,255,${.13*tw})`],[1.4*sc,`rgba(210,250,255,${.8*tw})`]]){g.strokeStyle=col;g.lineWidth=lw;g.lineCap="round";g.beginPath();pts.forEach(([px,py],j)=>j?g.lineTo(px,py):g.moveTo(px,py));g.stroke()}}
  g.lineCap="butt";
  for(const [m,at,k] of [[300,.2,"penguin"],[248,.78,"whale"]]){const y=Y(m),x=W*at,z=sc*(k==="whale"?Math.min(1,W/620):1);if(whole)hits.push({x,y,kind:k,r:k==="whale"?70*z:26});if(y>-90&&y<H+90){g.save();g.translate(x,y);g.rotate((k==="whale"?-.1:0)+wobble(x,y)*(k==="whale"?.3:1));g.scale(z,z);k==="whale"?whale():frozen();g.restore()}}
  g.restore()}
function drillArt(t,spin){ // y = 0 is the floor; a hand drill with a T handle, held at belly height, below the scarf
  g.save();g.beginPath();g.moveTo(-5,-7);g.lineTo(5,-7);g.lineTo(0,4);g.closePath();g.fillStyle="#c7d0dd";g.fill();g.clip();
  if(spin){g.strokeStyle="#6b7a90";g.lineWidth=2;const o=(t/18)%4;for(let i=-1;i<4;i++){g.beginPath();g.moveTo(-6,-10+i*4+o);g.lineTo(6,-6+i*4+o);g.stroke()}}
  else{g.strokeStyle="#8a97ab";g.lineWidth=1.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-5,-6+i*4);g.lineTo(5,-3+i*4);g.stroke()}}
  g.restore();
  rect(-1.6,-10,3.2,3.5,"#9aa7ba");
  rect(-7,-18,14,8.5,"#e8892b");rect(-7,-13.5,14,2,"#c46f1a");rect(-4.5,-16.8,9,1.3,"#f6b45e");
  rect(-1.3,-20.5,2.6,3,"#5a6577");
  rect(-12.5,-23.6,25,3.4,"#4a3322");rect(-12.5,-23.6,4.2,3.4,"#2e1f14");rect(8.3,-23.6,4.2,3.4,"#2e1f14")}
function pet(k,t,ps,hop){ // a small companion who stands left of him on the floor, facing him
  const bob=ps==="cheer"?hop*.55:Math.sin(t/420)*.9;
  g.save();g.translate(-33,10+bob);g.scale(.85,.85);
  if(k==="duck"){oval(0,-6,9,6,"#ffd23f");oval(-2,-6,4.5,3,"#f0b800");dot(7,-14,5,"#ffd23f");oval(12.2,-13,3.2,1.7,"#ff8a1f");dot(8,-15.2,1,"#1d1d1d");oval(5,0,3,1.2,"#ff8a1f");oval(-3,0,3,1.2,"#ff8a1f")}
  else if(k==="chick"){oval(0,-9,7.5,9,"#2b2f3a");oval(1,-7,4.8,6.6,"#f4f6fa");dot(0,-14,.1,"#000");dot(1.5,-13,1.3,"#fff");dot(5,-13,1.3,"#fff");dot(2,-13,.6,"#111");dot(5.4,-13,.6,"#111");oval(5.5,-10.5,2.6,1.2,"#f5a623");oval(-2,0,3,1.2,"#f5a623");oval(3,0,3,1.2,"#f5a623")}
  else if(k==="seal"){oval(0,-6,12,6,"#9aa7b8");oval(-12,-2.5,4.5,2,"#8795a8");oval(3,-1.5,4,1.8,"#8795a8");dot(10,-10,5,"#9aa7b8");dot(14.5,-9.2,1.5,"#222");dot(11,-12,1,"#111");oval(10,-7.5,4,1.5,"#e6ecf3")}
  else if(k==="cat"){g.strokeStyle="#c97a28";g.lineWidth=2.6;g.lineCap="round";g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(-15,-8,-12,-16+Math.sin(t/300)*2);g.stroke();oval(0,-7,9,6,"#e8943a");dot(8,-13,5,"#e8943a");g.fillStyle="#e8943a";g.beginPath();g.moveTo(4.5,-16);g.lineTo(5.5,-22);g.lineTo(8.5,-17.5);g.fill();g.beginPath();g.moveTo(9,-17.5);g.lineTo(11.5,-22);g.lineTo(12.5,-15.5);g.fill();dot(9.8,-13.5,.9,"#1d1d1d");dot(12.6,-12.5,.9,"#d96b6b");oval(5,0,3,1.2,"#c97a28");oval(-3,0,3,1.2,"#c97a28")}
  else if(k==="robot"){g.fillStyle="#8fa3b8";g.fillRect(-7,-16,14,11);g.fillStyle="#6d8196";g.fillRect(-5,-5,10,4);g.strokeStyle="#6d8196";g.lineWidth=1.6;g.beginPath();g.moveTo(0,-16);g.lineTo(0,-21);g.stroke();dot(0,-22,1.8,Math.floor(t/500)%2?"#ff5a4f":"#8a2a25");dot(-2.6,-11.5,1.8,"#7fe0ff");dot(3,-11.5,1.8,"#7fe0ff");g.fillStyle="#2a3440";g.fillRect(-3,-7.8,6,1.2);dot(-4,-1,2.6,"#2a3440");dot(4,-1,2.6,"#2a3440")}
  g.restore()}
function penguin(t,ps,pt){ // y = 0 is the floor the drill touches
  const dig=ps==="dig",cheer=ps==="cheer",shrug=ps==="shrug",idle=!dig&&!cheer&&!shrug,u3=idle&&urg>=3,u2=idle&&urg>=2,u1=idle&&urg>=1;
  const [cb,cf,cv]=SKINS[look.skin]||SKINS.default,sc=SCARVES[look.scarf]||SCARVES.red;
  let bob=0,rot=0,hop=0,sy=1,flap=Math.sin(t/650)*.12;
  if(dig){bob=Math.sin(t/32)*2.2;rot=Math.sin(t/57)*.045;flap=Math.sin(t/48)*.55}
  else if(cheer){const u=clamp(pt/CHEER());hop=-Math.abs(Math.sin(u*Math.PI*(2+react)))*(8+react*9)*(1-u*.7);flap=(.9+react*.4)+Math.sin(t/70)*.3;if(react>=4){const f=clamp(u/.45);rot=-(f<1?1-Math.pow(1-f,2):1)*Math.PI*2;hop-=Math.sin(f*Math.PI)*40}}
  else if(shrug){const u=clamp(pt/800);rot=Math.sin(u*Math.PI*4)*.1*(1-u);flap=.5*Math.sin(u*Math.PI)}
  else{sy=1+Math.sin(t/(doze?1100:430))*(doze?.022:.012);if(doze)rot=Math.sin(t/2200)*.03;
    if(u3){rot=Math.sin(t/26)*.06;hop=-Math.abs(Math.sin(t/85))*3.5;flap=1.25+Math.sin(t/52)*.7}
    else if(u2)rot=Math.sin(t/38)*.018;
    const nk=t-noAt;if(nk<520)rot+=Math.sin(nk/45)*.09*(1-nk/520)}
  // checking his watch: the left flipper comes up now and then while he waits
  const wc=u1&&!u3?(t%(u2?2000:3200))/(u2?2000:3200):1,wRaise=wc<.62?Math.sin(Math.min(1,wc/.12)*Math.PI/2)*(wc>.5?1-(wc-.5)/.12:1):0;
  const blink=idle&&((t%3300)<130||doze),glance=idle&&!u1?(Math.sin(t/1900)>.93?1.4:0):0;
  if(look.pet&&!dig)pet(look.pet,t,ps,hop);
  g.save();g.translate(0,bob+hop-20);g.rotate(rot);g.translate(0,20);g.scale(1,sy);g.translate(0,15); // his feet stand on the floor; the drill is held in front of him
  const held=dig||(idle&&!u3);
  const tap=u1?Math.max(0,Math.sin(t/(u3?60:u2?95:170)))*(u3?4.5:3.6):0;
  oval(-9,-17,6,3,"#f0a03c");oval(9,-17-tap,6,3,"#f0a03c");
  oval(0,-34,15,19,cb);oval(0,-30,10,13,cv);
  if(look.distro&&DISTRO[look.distro]){const [col,ch,tc]=DISTRO[look.distro];dot(-5.6,-37,4,"#fff");dot(-5.6,-37,3.4,col);g.fillStyle=tc;g.font="700 5px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(ch,-5.6,-36.8)} // a distro badge on his chest
  if(held){g.save();g.translate(0,-15);drillArt(t,dig);g.restore()}
  for(const s of[-1,1]){g.save();g.translate(s*13,-41);
    if(s===-1&&wRaise>.01){g.rotate(-(.25+wRaise*2.0));oval(0,9,4,11,cf);dot(0,4.5,3.1,"#e8ecf5");dot(0,4.5,2.2,"#fff");g.strokeStyle="#14203a";g.lineWidth=.8;g.beginPath();g.moveTo(0,4.5);g.lineTo(Math.cos(t/90)*1.7,4.5+Math.sin(t/90)*1.7);g.moveTo(0,4.5);g.lineTo(0,3);g.stroke()}
    else if(held){g.rotate(s*.42);oval(0,5,3.7,6.5,cf)} // both flippers grip the handle
    else{g.rotate(-s*(.25+flap));oval(0,9,4,11,cf)}g.restore()}
  if(look.face==="headphones"){g.strokeStyle="#2b2f3d";g.lineWidth=3;g.beginPath();g.arc(0,-52,13.5,Math.PI,0);g.stroke()}
  dot(0,-52,12,cb);oval(0,-50,9,7,cv);
  g.strokeStyle="#14203a";g.lineWidth=2;g.lineCap="round";
  const dy=wRaise>.3?1.3:0,jx=u3?Math.sin(t/30)*.8:0;
  for(const s of[-1,1]){const x=s*4;
    if(cheer){g.beginPath();g.arc(x,-51,2.4,Math.PI,0);g.stroke();dot(s*8,-48,2.2,"rgba(255,120,120,.5)")}
    else if(blink){g.beginPath();g.moveTo(x-2.5,-52);g.lineTo(x+2.5,-52);g.stroke()}
    else if(dig){g.beginPath();g.moveTo(x-s*2,-54.5);g.lineTo(x+s*2,-52);g.lineTo(x-s*2,-49.5);g.stroke()}
    else if(u3){g.lineWidth=1.5;g.beginPath();g.moveTo(x+s*1.6+jx*.3,-53.7);g.lineTo(x-s*1.6,-52);g.lineTo(x+s*1.6+jx*.3,-50.3);g.stroke();g.lineWidth=2}
    else{const gx=glance*.6+gaze[0],gy=dy+gaze[1];dot(x+glance*s*.2+gx,-52+gy,2,"#14203a");dot(x-.6+gx,-52.8+gy,.7,"#fff")}}
  if(u2){g.lineWidth=1.4;g.strokeStyle="#14203a";for(const s of[-1,1]){g.beginPath();g.moveTo(s*7.5,-58+(u3?-1:0));g.lineTo(s*1.5,-56.2+(u3?-3:0));g.stroke()}
    g.fillStyle="rgba(255,110,110,.35)";dot(-8,-47,2.4,"rgba(255,110,110,.35)");dot(8,-47,2.4,"rgba(255,110,110,.35)")}
  if(shrug){const u=clamp(pt/900);g.fillStyle="#7ec8ff";g.beginPath();g.ellipse(-8,-47+u*7,1.7,2.6,0,0,Math.PI*2);g.fill()}
  poly("#f0a03c",-4,-49,4,-49,0,-43);
  if(u3){g.fillStyle="#3a1a1a";g.beginPath();g.ellipse(0,-44.5,2.6,2.2+Math.abs(Math.sin(t/70))*1.2,0,0,7);g.fill()}
  if(look.face==="mustache"){oval(-4.2,-46,4.2,2.2,"#4a3020");oval(4.2,-46,4.2,2.2,"#4a3020")}
  if(look.face==="sunglasses"){rect(-9.5,-55,8.5,5.6,"#111");rect(1,-55,8.5,5.6,"#111");rect(-1.2,-54,2.4,1.6,"#111");g.globalAlpha=.5;rect(-8,-54,2.6,1.4,"#fff");rect(2.6,-54,2.6,1.4,"#fff");g.globalAlpha=1}
  else if(look.face==="goggles"){g.strokeStyle="#e8892b";g.lineWidth=2.2;for(const s of[-1,1]){g.beginPath();g.arc(s*4.6,-52,4.4,0,7);g.stroke();g.globalAlpha=.35;dot(s*4.6,-52,3.8,"#8fe3ff");g.globalAlpha=1}g.strokeStyle="#5a3a1a";g.lineWidth=2;g.beginPath();g.moveTo(-9,-52);g.lineTo(-12,-52);g.moveTo(9,-52);g.lineTo(12,-52);g.stroke()}
  else if(look.face==="monocle"){g.strokeStyle="#d9a912";g.lineWidth=1.6;g.beginPath();g.arc(4.6,-52,4.6,0,7);g.stroke();g.lineWidth=.9;g.beginPath();g.moveTo(8,-48);g.quadraticCurveTo(12,-38,9,-30);g.stroke()}
  else if(look.face==="headphones"){rect(-15,-56,4.2,9,"#2b2f3d");rect(10.8,-56,4.2,9,"#2b2f3d");rect(-14,-54.5,2.2,6,"#e0443a");rect(11.8,-54.5,2.2,6,"#e0443a")}
  else if(look.face==="freckles"){for(const [x,y] of[[-8,-48],[-6.2,-46.4],[-9.6,-46.4],[8,-48],[6.2,-46.4],[9.6,-46.4]])dot(x,y,.8,"#b5603a")}
  else if(look.face==="eyepatch"){g.strokeStyle="#111";g.lineWidth=1.2;g.beginPath();g.moveTo(-9.5,-56.5);g.lineTo(9.5,-58);g.stroke();dot(-4.6,-52,4.4,"#111")}
  else if(look.face==="nerd"){g.strokeStyle="#2b2f3d";g.lineWidth=1.6;for(const s of[-1,1]){g.beginPath();g.arc(s*4.8,-52,4.6,0,7);g.stroke();g.globalAlpha=.25;dot(s*4.8,-52,4.2,"#fff");g.globalAlpha=1}g.lineWidth=1.2;g.beginPath();g.moveTo(-.4,-52.6);g.lineTo(.4,-52.6);g.moveTo(-9.4,-52);g.lineTo(-12,-52);g.moveTo(9.4,-52);g.lineTo(12,-52);g.stroke()}
  else if(look.face==="hearts"){for(const s of[-1,1]){const x=s*4.8;dot(x-1.8,-53.4,2.4,"#ff5c8a");dot(x+1.8,-53.4,2.4,"#ff5c8a");poly("#ff5c8a",x-4.1,-52.6,x+4.1,-52.6,x,-47.8)}}
  else if(look.face==="glasses3d"){rect(-10,-55.5,9.6,6.8,"#f6f3ea");rect(.4,-55.5,9.6,6.8,"#f6f3ea");g.globalAlpha=.75;rect(-8.8,-54.3,7.2,4.4,"#e0443a");rect(1.6,-54.3,7.2,4.4,"#39b8e8");g.globalAlpha=1}
  const sw=Math.sin(t/220)*(dig?4:1.5),ci=Math.min(1,sc.length-1);
  {const w=22/sc.length;sc.forEach((c,k)=>rect(-11+k*w,-43,w+.4,5,c))}
  poly(sc[ci?1:0],6,-40,11,-40,11+sw,-29,6+sw,-29);
  hat(look.hat,t);
  if(wet){g.strokeStyle="#3a2a1e";g.lineWidth=2;g.beginPath();g.moveTo(17,-30);g.lineTo(17,-104);g.stroke();g.beginPath();g.arc(14,-30,3,0,Math.PI);g.stroke();
    g.fillStyle="#d9453b";g.beginPath();g.moveTo(-23,-88);g.quadraticCurveTo(-18,-116,17,-118);g.quadraticCurveTo(52,-116,57,-88);for(let k=0;k<5;k++)g.quadraticCurveTo(49-k*16,-96,41-k*16,-88);g.fill();
    g.fillStyle="#f6f3ea";g.beginPath();g.moveTo(9,-88);g.quadraticCurveTo(6,-108,17,-118);g.quadraticCurveTo(28,-108,25,-88);g.quadraticCurveTo(17,-96,9,-88);g.fill();dot(17,-119,2,"#3a2a1e")}
  if(doze){g.fillStyle=tod==="day"?"#22304f":"#fff";g.textAlign="center";g.textBaseline="middle";for(let k=0;k<3;k++){const ph=(t/3600+k/3)%1;g.globalAlpha=Math.sin(ph*Math.PI);g.font=`600 ${8+ph*6}px 'IBM Plex Mono',monospace`;g.fillText("z",18+ph*16,-62-ph*24)}g.globalAlpha=1;g.textAlign="left"}
  if(u2){const n=u3?6:2;for(let k=0;k<n;k++){const ph=((t/(u3?420:760))+k/n)%1;if(u3){const a=-Math.PI/2+(k/n-.5)*3.6;g.globalAlpha=1-ph;drop(Math.cos(a)*(10+ph*20),-54+Math.sin(a)*(8+ph*16),1)}else{g.globalAlpha=1-ph*.8;drop(k?9.5:-9.5,-59+ph*15,.9)}}g.globalAlpha=1}
  if(u3){const b=Math.abs(Math.sin(t/110))*3;g.fillStyle="#d9453b";g.font="bold 20px 'IBM Plex Mono',monospace";g.textAlign="center";g.fillText("!!",26,-66-b);g.textAlign="left"}
  g.restore();
  if(!held)drillArt(t,false)} // while he cheers, shrugs or panics, the drill stands in the ground by itself
const CHEER=()=>900+Math.max(0,react)*350;
const fx=(side,off,mid)=>mid+side*(48*Z+off*Math.max(0,mid-48*Z-30));
function moon(x,y,r,ph,k=1){ // ph 0..7: new, waxing crescent, first quarter, waxing gibbous, full, waning gibbous, last quarter, waning crescent
  const lit=[0,.3,.5,.8,1,.8,.5,.3][ph];
  g.save();{const gl=g.createRadialGradient(x,y,r*.6,x,y,r*2.6);gl.addColorStop(0,`rgba(255,247,214,${.32*k*(.3+lit*.7)})`);gl.addColorStop(1,"rgba(255,247,214,0)");g.fillStyle=gl;g.fillRect(x-r*3,y-r*3,r*6,r*6)}g.globalAlpha=k;dot(x,y,r,ph?"#1f2a52":"#26325e");
  if(ph===4){dot(x,y,r,"#fff7d6")}
  else if(ph){const right=ph<4,P=Math.PI,rx=r*Math.abs(Math.cos(ph/8*2*P));g.fillStyle="#fff7d6";g.beginPath();
    g.arc(x,y,r,-P/2,P/2,!right);
    const crescent=ph===1||ph===7;
    if(right)g.ellipse(x,y,rx,r,0,P/2,crescent?-P/2:3*P/2,crescent);else g.ellipse(x,y,rx,r,0,P/2,crescent?3*P/2:-P/2,!crescent);
    g.fill()}
  g.restore()}
// A click on a buried thing makes it wobble and play its sound.
let poked=null;
const wobble=(x,y)=>{if(!poked||calm()||poked.x!==x||poked.y!==y)return 0;const k=(performance.now()-poked.t)/700;return k<1?Math.sin(k*24)*.32*(1-k):0};
function draw(t=0){
  fit();
  const mid=W/2,anchor=H*.62;
  const Y=m=>whole?top0+m*S:anchor+(m-depth)*S; // live view keeps the penguin in place
  const y0=Y(0),R=24*(whole?Math.max(1,PK):Z),py=Y(depth),still_=calm();
  g.save();
  if(shake>0){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.9;if(shake<.4)shake=0}
  if(punch>.01&&!whole){const k=1+punch*.035;g.translate(mid,anchor);g.scale(k,k);g.translate(-mid,-anchor);punch*=.88}
  // sky: time of day, clouds, precipitation
  if(y0>-12){
    const sky=g.createLinearGradient(0,y0-Math.max(y0,200),0,y0),stops={
      day:[[0,"#2f86d6"],[.6,"#7cc0f0"],[1,"#d6efff"]],night:[[0,"#101a48"],[.55,"#3b5fa6"],[1,"#bfe0f5"]],
      sunrise:[[0,"#2a3a7c"],[.45,"#9a6fb0"],[.75,"#f09a8a"],[1,"#ffd9a0"]],sunset:[[0,"#27316f"],[.45,"#a4509a"],[.75,"#ff7a5c"],[1,"#ffc66e"]]}[tod];
    stops.forEach(([o,c])=>sky.addColorStop(o,c));rect(-10,-10,W+20,y0+11,sky);
    const stormy=pre==="rain"||pre==="blizzard";
    if((!whole||menu)&&y0>40){
      if(night||tod!=="day"){const n=night?55:18;g.globalAlpha=(night?1:.5)*(stormy?.25:1);for(let i=0;i<n;i++){g.globalAlpha=(night?.35:.2)*(stormy?.3:1)+(night?.65:.3)*(stormy?.3:1)*Math.abs(Math.sin(t/520+i*1.9));const z=1+hs(i+610)*1.3,sx=hs(i)*W,sy=hs(i+300)*y0*(night?.72:.4);if(night&&i%14===0)star(sx,sy,3.6,0,"#fff");else rect(sx,sy,z,z,"#fff")}g.globalAlpha=1}
      if(night&&!stormy&&!still_){const n=Math.floor(t/11000),k=(t%11000)/800;if(k<1){const x=(.15+hs(n)*.6)*W+k*150,y=(.08+hs(n+7)*.22)*y0+k*54,l=g.createLinearGradient(x-56,y-20,x,y);l.addColorStop(0,"rgba(255,255,255,0)");l.addColorStop(1,`rgba(255,255,255,${.9*Math.sin(k*Math.PI)})`);g.strokeStyle=l;g.lineWidth=1.6;g.beginPath();g.moveTo(x-56,y-20);g.lineTo(x,y);g.stroke()}}
      if(night){moon(W-50,Math.max(y0*.36,64),17,phase,stormy?.35:1);
        if(aurora)curtains(t,y0);if(newYear&&!stormy&&!still_)fireworks(t,y0)}
      else{const low=tod!=="day",sx=tod==="sunrise"?W*.28:tod==="sunset"?W*.62:W-60,sy=low?y0-34:Math.max(y0*.3,64),fade=stormy?.35:1;
        g.globalAlpha=.18*fade;dot(sx,sy,low?80:58,low?"#ffb070":"#fff6c0");g.globalAlpha=.3*fade;dot(sx,sy,low?50:38,low?"#ffcf8a":"#fff2a0");g.globalAlpha=fade;dot(sx,sy,low?24:22,tod==="sunset"?"#ff9a4a":low?"#ffd27a":"#ffe45c");g.globalAlpha=1}
      // clouds: bright by day, pink at sunrise and sunset, grey and many in rain and blizzards
      if(!night||stormy){const col=stormy?(night?"#2c3348":"#8f9aab"):tod==="sunrise"?"#ffd6d0":tod==="sunset"?"#ffbf9f":"#fff",n=stormy?9:4;
        g.globalAlpha=stormy?.95:.9;for(let i=0;i<n;i++){const cx=((hs(i+60)*W+t*(.004+i*.0015))%(W+160))-80,cy=y0*(.12+hs(i+70)*(stormy?.5:.4)),sc=(.8+hs(i+80)*.7)*(stormy?1.3:1);
          oval(cx,cy,34*sc,10*sc,col);oval(cx-18*sc,cy+3*sc,22*sc,8*sc,col);oval(cx+20*sc,cy+3*sc,24*sc,8*sc,col);oval(cx+4*sc,cy-7*sc,20*sc,9*sc,col)}g.globalAlpha=1}}
    if(pre==="rain")rect(-10,-10,W+20,y0+11,night?"rgba(10,14,30,.4)":"rgba(70,82,104,.42)");
    if(pre==="blizzard")rect(-10,-10,W+20,y0+11,night?"rgba(150,165,190,.32)":"rgba(225,232,242,.5)");
    if(!whole||menu)scenery(y0);
    if(!whole||menu){igloo(W*(onMenu?.26:.14),y0);
      if(y0>10&&pre!=="none"){ // falls from the top of the screen and stops at the snow line, never inside the ice
        const hg=y0-3,fade=menu?1:clamp(1-depth/80);g.save();g.beginPath();g.rect(0,0,W,y0-1);g.clip();
        if(pre==="rain"){g.strokeStyle="rgba(190,215,245,.75)";g.lineWidth=1.2;g.globalAlpha=fade;g.beginPath();
          for(let k=0;k<150;k++){const y=(hs(k)*hg+t*(.5+hs(k+9)*.3))%hg,x=hs(k+5)*W-y*.12;g.moveTo(x,y);g.lineTo(x-2.6,y+9)}g.stroke();
          for(let k=0;k<18;k++){const ph=(t*.0024+hs(k+40))%1;g.globalAlpha=fade*(1-ph)*.7;g.strokeStyle="#d6e8fa";g.lineWidth=1;g.beginPath();g.ellipse(hs(k+41)*W,y0-1.5,2+ph*6,.7+ph*1.3,0,0,7);g.stroke()}
          const bolt=(t%9000)<110&&!calm();if(bolt){g.globalAlpha=.45;rect(0,0,W,y0,"#fff")}}
        else if(pre==="blizzard"){g.globalAlpha=fade;for(let k=0;k<340;k++){const y=(hs(k)*hg+t*(.08+hs(k+9)*.07))%hg,x=((hs(k+5)*W+t*(.12+hs(k+3)*.1))%(W+40))-20,sz=1.6+hs(k+2)*2.2;rect(x,y,sz,sz,"#fff")}
          g.globalAlpha=fade*.35;for(let k=0;k<16;k++){const y=hs(k+60)*hg,x=((t*(.35+hs(k+7)*.3)+hs(k+8)*W)%(W+140))-70;rect(x,y,50+hs(k+9)*70,1.2,"#fff")}}
        else{g.globalAlpha=.9*fade;for(let k=0;k<75;k++){const y=(hs(k)*hg+t*(.03+hs(k+9)*.04))%hg,sz=1.4+hs(k+2)*1.8;rect(hs(k+5)*W+Math.sin(t/800+k)*10,y,sz,sz,"#fff")}}
        g.restore();g.globalAlpha=1}}}
  // the ground, from snow down to the cave
  const earth=g.createLinearGradient(0,y0,0,Y(700));
  [[0,"#f2f8fc"],[.08,"#e0eff9"],[.1,"#a9d8ee"],[.34,"#8cc6e4"],[.36,"#4f8fbf"],[.62,"#3d73a3"],[.645,"#2a2340"],[1,"#120e1a"]].forEach(([s,c])=>earth.addColorStop(s,c));
  rect(-10,y0,W+20,H+20-y0+Math.max(0,Y(700)-H),earth);
  {const tc=night?"8,14,44,.42":tod==="sunrise"?"255,150,100,.22":tod==="sunset"?"255,120,70,.26":pre==="rain"?"40,52,78,.2":"";
    if(tc&&(!whole||menu)&&y0<H){const th=g.createLinearGradient(0,y0,0,y0+140*S),[r,gg,b,a]=tc.split(",");th.addColorStop(0,`rgba(${r},${gg},${b},${a})`);th.addColorStop(1,`rgba(${r},${gg},${b},0)`);rect(-10,y0,W+20,140*S,th)}}
  if(menu||!whole){ // light falls into the ice, and the snow on top is not a ruler line
    const y1=Y(menu?330:120),lit={day:.2,sunrise:.15,sunset:.15,night:aurora?.1:.05}[tod]*(pre==="rain"||pre==="blizzard"?.35:1);
    if(y1>0&&y0<H){const l=g.createLinearGradient(0,y0,0,y1),c=night?"150,255,220":tod==="day"?"255,255,255":"255,214,170";l.addColorStop(0,`rgba(${c},${lit})`);l.addColorStop(1,`rgba(${c},0)`);
      for(let i=0;i<6;i++){const x=(hs(i+1200)*1.2-.1)*W+Math.sin(t/4200+i*2)*14,w=18+hs(i+1220)*46,d=(y1-y0)*.34;g.globalAlpha=.55+.45*Math.sin(t/2300+i*1.7);poly(l,x,y0,x+w,y0,x+w*1.7-d,y1,x-d,y1)}g.globalAlpha=1}
    if(y0>-20&&y0<H+20){const m=clamp;g.fillStyle={day:"#f8fcff",night:"#aebfe0",sunrise:"#ffeadf",sunset:"#f6d3c8"}[tod];g.beginPath();g.moveTo(-10,y0+7);for(let x=-10;x<=W+10;x+=8)g.lineTo(x,y0-hill(x/54,71)*7*m((Math.abs(x-mid)-R-14)/40));for(let x=W+10;x>=-10;x-=8)g.lineTo(x,y0+3+hill(x/38,77)*6);g.fill()}}
  if(!whole){
    for(let i=0;i<90;i++){const m=14+hs(i)*432,y=Y(m);if(y<-8||y>H+8)continue;const tw=Math.sin(t/420+i*2.3);if(tw<.45)continue;star(hs(i+40)*W,y,1.8+tw*2.4,0,"rgba(255,255,255,.9)")}
    for(let i=0;i<180;i++){const m=60+((i*97)%380),x=(i*211)%Math.max(W,1),y=Y(m);if(y<-8||y>H+8)continue;g.globalAlpha=.3;poly("#fff",x,y,x+14,y-5,x+9,y+3);g.globalAlpha=1}
    g.lineWidth=1.2;for(let i=0;i<20;i++){const m=70+hs(i+200)*380,y=Y(m);if(y<-10||y>H+10)continue;const s=i%2?1:-1;let x=mid+s*R;
      g.strokeStyle=m>450?"rgba(190,160,255,.25)":"rgba(255,255,255,.3)";g.beginPath();g.moveTo(x,y);for(let k=1;k<4;k++){x+=s*(8+hs(i*7+k)*14);g.lineTo(x,y+(hs(i*5+k)-.5)*14*k)}g.stroke()}}
  hits=[];iceLayer(t,Y,mid,y0);
  for(let x=-10;x<W+10;x+=22){const y=Y(450);if(y<-60||y>H+10)break;const k=x/22,h=(16+hs(k+9)*36)*(whole?K:Z),w=(7+hs(k+3)*5)*(whole?K:Z);
    poly("#4f8fbf",x,y-2,x+w*2,y-2,x+w,y+h);g.globalAlpha=.4;poly("#bfe9ff",x+w*.35,y-2,x+w*.95,y-2,x+w,y+h*.75);g.globalAlpha=1;
    if(h>34*(whole?K:Z)){const gl=.5+.5*Math.sin(t/500+k*1.9);g.globalAlpha=gl*.9;star(x+w,y+h,4*(whole?K:Z),0,"#e8fbff");g.globalAlpha=1}}
  deepLayer(t,Y);if(!whole&&depth>560)abyss(t,Y,mid,R);
  const aim=whole?under0:null;
  for(const [m,side,off] of FOSSILS){const y=Y(m);if(whole)hits.push({x:fx(side,off,mid),y,kind:"fish"});if(y>-20&&y<H+20){g.save();g.translate(fx(side,off,mid),y);g.scale(whole?K:Z,whole?K:Z);g.rotate(side*.3+wobble(fx(side,off,mid),y));fish();g.restore()}}
  if(!whole)for(let i=0;i<26;i++){const y=Y(470+hs(i)*225);if(y<-40||y>H+40)continue;const side=hs(i+70)<.5?-1:1;
    crystal(mid+side*(R+30+hs(i+50)*Math.max(10,W/2-R-50)),y,5+hs(i+9)*6,["#7df9ff","#c792ff","#ff8fd1"][i%3],.5+.5*Math.sin(t/600+i*1.7))}
  if(!whole)for(let i=0;i<5;i++){const y=Y(450);if(y>H)break;const x=hs(i+500)*W;if(Math.abs(x-mid)<R+10)continue;const ph=((t+i*700)%(1800+i*400))/(1800+i*400);g.globalAlpha=.8*(1-ph);oval(x,y+20+ph*150,1.6,3.2,"#bfe6ff")}g.globalAlpha=1;
  for(const [m,side,off,kind] of FINDS){const x=fx(side,off,mid),y=Y(m);
    if(whole)hits.push({x,y,kind});const up=aim&&aim.x===x&&aim.y===y?1.2:1;
    if(y>-30&&y<H+30){g.save();g.translate(x,y);g.scale((whole?K:Z)*up,(whole?K:Z)*up);find(kind,0,0,side*off*.5+wobble(x,y));g.restore()}}
  // the shaft the penguin has dug
  if(depth>0){const wall=g.createLinearGradient(mid-R,0,mid+R,0);wall.addColorStop(0,"rgba(6,12,28,.78)");wall.addColorStop(.5,"rgba(20,32,62,.5)");wall.addColorStop(1,"rgba(6,12,28,.78)");
    rect(mid-R,y0,R*2,depth*S,wall);rect(mid-R-3,y0,3,depth*S,"rgba(255,255,255,.5)");rect(mid+R,y0,3,depth*S,"rgba(255,255,255,.5)");
    if(!whole){const st=18*Z;for(let k=Math.ceil((Math.max(y0,-20)-y0)/st);y0+k*st<Math.min(y0+depth*S,H+20);k++){const y=y0+k*st;rect(mid-R,y,5,2,"rgba(255,255,255,.1)");rect(mid+R-5,y+(k%2?5:0),5,2,"rgba(255,255,255,.1)")}}}
  if(y0>-20&&y0<H+20){oval(mid,y0,R+5,6*(whole?1:Z),"rgba(8,14,30,.85)");oval(mid-R-20,y0+1,26,6,"#f4f9fd");oval(mid+R+20,y0+1,26,6,"#f4f9fd")}
  g.font="600 12px 'IBM Plex Mono',monospace";g.textBaseline="middle";
  for(let m=whole?0:Math.max(0,Math.floor(depth/50)*50-400);m<=(whole?700:Math.max(700,depth+400));m+=(whole?100:50)){const y=Y(m);if(y<-10||y>H+10)continue;rect(0,y,12,1,"rgba(120,140,170,.9)");g.fillStyle=m>=250?"#eef4ff":"#1d3350";g.fillText((m*KM).toLocaleString("en-US")+" m",16,y)}
  if(menu&&best&&best!==depth){const y=Y(best);g.strokeStyle="#ffd34d";g.lineWidth=1.5;g.setLineDash([5,5]);g.beginPath();g.moveTo(W-150,y);g.lineTo(W,y);g.stroke();g.setLineDash([]);g.fillStyle="#17213a";g.fillRect(W-124,y-11,108,22);g.textAlign="center";g.fillStyle="#ffd34d";g.fillText("best "+best+" m",W-70,y+1);g.textAlign="left"}
  g.textAlign="right";marks.forEach((m,i)=>{const y=Y(m.at);if(m.pts&&m.at<=depth+.01&&y>-10&&y<H+10){rect(mid+R+3,y,10,2,"#f4c430");if(!whole||m.pts>=45){g.fillStyle=m.at>=250?"#ffe9a0":"#5a4200";g.fillText(`#${i+1}`,mid+R+32,y)}}});g.textAlign="left";
  // lamp light, then the penguin
  const lamp=Math.max(clamp((depth-100)/250)*.45,night?.55:tod!=="day"?.15:0)*(.92+.08*Math.sin(t/90));
  if(lamp>.01&&(!whole||menu)){const gl=g.createRadialGradient(mid,py-26*Z,16,mid,py-26*Z,(night?175:140)*Z);gl.addColorStop(0,`rgba(255,240,170,${lamp})`);gl.addColorStop(1,"rgba(255,240,170,0)");rect(mid-190*Z,py-220*Z,380*Z,380*Z,gl)}
  if(whole&&py_>Y(400)&&px>-99){const l=g.createRadialGradient(px,py_,4,px,py_,120);l.addColorStop(0,"rgba(255,236,170,.26)");l.addColorStop(1,"rgba(255,236,170,0)");rect(px-120,py_-120,240,240,l)} // your lamp, in the dark part
  const pt=t-poseAt;
  penX=mid;penY=py;penZ=whole?PK:Z;
  if(whole){const dx=px-mid,dy=py_-(py-52*PK),l=Math.hypot(dx,dy)||1,k=px>-99&&onMenu?Math.min(1.7,l/60):0;gaze=[dx/l*k,dy/l*k];doze=onMenu&&!snap&&!still_&&pose==="idle"&&t-stirred>25000;wet=onMenu&&pre==="rain"&&depth<1;
    g.save();g.translate(mid,py);g.scale(PK,PK);penguin(t,onMenu?pose:"idle",onMenu?pt:0);g.restore();gaze=[0,0];wet=doze=false}else{g.save();g.translate(mid,py);g.scale(Z,Z);penguin(t,pose,pt);g.restore()}
  // chips, sparkles and shock rings, all relative to the penguin
  bits=bits.filter(b=>b.life>0);for(const b of bits){b.x+=b.vx;b.m+=b.vy;b.vy+=.35;b.life--;
    if(!b.k)rect(mid+b.x*Z,py+b.m*Z,b.r*Z,b.r*Z,b.c);
    else{const q=b.r*Z;b.rot+=b.spin;g.save();g.translate(mid+b.x*Z,py+b.m*Z);g.rotate(b.rot);b.k===1?poly(b.c,-q,q*.5,0,-q*1.1,q*.7,q*.6):poly(b.c,-q*.8,-q*.3,-q*.1,-q*.8,q*.8,-q*.1,q*.4,q*.7,-q*.6,q*.5);g.restore()}}
  stars=stars.filter(s=>s.life>0);for(const s of stars){s.x+=s.vx;s.m+=s.vy;s.vy+=.12;s.vx*=.98;s.life--;s.rot+=.12;g.globalAlpha=clamp(s.life/25);star(mid+s.x*Z,py+s.m*Z,s.r*Z,s.rot,s.c)}g.globalAlpha=1;
  rings=rings.filter(r=>t-r.t0<650);for(const r of rings){const k=(t-r.t0)/650;g.globalAlpha=1-k;g.strokeStyle=r.c;g.lineWidth=3*(1-k)+1;g.beginPath();g.ellipse(mid,py,R+8+k*r.max*Z,(R+8)*.28+k*r.max*.3*Z,0,0,7);g.stroke()}g.globalAlpha=1;
  glints=glints.filter(q=>t-q.t0<1500);for(const q of glints){const y=Y(q.m),k=(t-q.t0)/700,f=(t-q.t0)/1500;if(k<1){g.globalAlpha=1-k;star(q.x,y,10*(1-k)+4,k*3,"#fff7b0")}
    g.globalAlpha=Math.min(1,(1-f)*2.5);g.font="500 14px 'IBM Plex Mono',monospace";g.textBaseline="middle";const w=g.measureText(q.n).width+16,x=clamp(q.x-w/2,4,W-w-4),ty=y-32*Z-10;g.fillStyle="#17213a";g.fillRect(x,ty-12,w,24);g.fillStyle="#fff";g.textAlign="left";g.fillText(q.n,x+8,ty+1)}g.globalAlpha=1;
  // the deeper, the darker, with a lamp-lit circle around him
  if(!whole){const dk=clamp((depth-150)/450)*.8;
    if(dk>.02){const vg=g.createRadialGradient(mid,py-24*Z,50*Z,mid,py-24*Z,Math.max(W,H)*.72);vg.addColorStop(0,"rgba(6,4,14,0)");vg.addColorStop(1,`rgba(6,4,14,${dk})`);rect(-10,-10,W+20,H+20,vg)}
    const dm=clamp((depth-350)/150);if(dm>.02){g.globalAlpha=dm;for(let i=0;i<36;i++){const x=hs(i)*W+Math.sin(t/1300+i)*22,y=((hs(i+20)*H-t*(.01+hs(i+30)*.02))%H+H)%H;g.globalAlpha=dm*(.25+.25*Math.sin(t/500+i));rect(x,y,1.8,1.8,"#ffe9b0")}g.globalAlpha=1}}
  if(!snap){under0=whole?under():null;if(under0)nameTag(under0);cv.style.cursor=under0?"help":""}
  if(flash>.01){rect(-10,-10,W+20,H+20,`rgba(255,240,180,${flash*.55})`);flash*=.9}
  if(conf.length){conf=conf.filter(c=>c.y<H+20);for(const c of conf){c.x+=c.vx+Math.sin(c.y/30+c.rot);c.y+=c.vy;c.rot+=c.vr;g.save();g.translate(c.x,c.y);g.rotate(c.rot);rect(-c.w/2,-2,c.w,4,c.c);g.restore()}}
  g.restore();if(snap)return;
  tag.textContent=Math.round(depth*KM).toLocaleString("en-US")+" m";if(onMenu)tag.hidden=!depth}
let snap=null; // set while the scene is drawn into a picture instead of the page
function fit(){ // follows the box, so a phone keyboard opening or closing is fine mid-dig
  if(snap){W=snap.w;H=snap.h;whole=menu=onMenu=true;top0=Math.round(H*snap.sky);K=snap.k;PK=snap.k*1.5;Z=1;S=(H-top0-24)/700;return}
  const w=box.clientWidth,h=box.clientHeight,k=Math.min(devicePixelRatio||1,2);
  if(w!==W||h!==H){W=w;H=h;cv.width=w*k;cv.height=h*k}
  g.setTransform(k,0,0,k,0,0);
  if(onMenu)whole=menu=H>300;
  top0=menu?Math.round(H*.24):50;K=menu?clamp(H/900,.7,1):.55;PK=menu?1.15:.6;
  Z=!whole&&H>700?1.4:1;S=whole?(H-top0-30)/700:3*Z;
  document.documentElement.style.setProperty("--clear",Math.round(90*Z)+"px")}
function size(full,m=false){
  onMenu=m;menu=false;whole=full;shake=0;punch=0;flash=0;bits=[];stars=[];rings=[];conf=[];glints=[];box.hidden=false;tag.hidden=false;
  box.classList.toggle("full",full);W=H=0}
function load(results){let at=0;marks=results.map(r=>({pts:r.pts/KM,at:at+=r.pts/KM}));return at}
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
      for(let n=0;n<(big?4:2);n++){const snow=depth<45,ice=depth<450,hot=depth>625&&Math.random()<.4,one=l=>l[Math.floor(Math.random()*l.length)];
        bits.push({x:(Math.random()-.5)*20,m:0,vx:(Math.random()-.5)*(ice?8:6),vy:-2-Math.random()*(hot?6:4.5),r:snow?1.5+Math.random()*2.5:2.5+Math.random()*4,life:snow?22:30,rot:Math.random()*6,spin:(Math.random()-.5)*.5,k:snow?0:ice?1:hot?0:2,
          c:hot?one(["#ffb24a","#ff7a3a"]):snow?"#fff":ice?one(["#e8f8ff","#b9e6fa","#8fd0ef"]):one(["#6d5f93","#4c4169","#8c7bb5"])})}
      const mid=W/2;for(const [m,side,off] of FINDS)if(m>prev&&m<=depth&&!a.seen.has(m)){a.seen.add(m);glints.push({t0:now,x:fx(side,off,mid),m,n:NAMES[FINDS.find(f=>f[0]===m)[3]][0]});sfx("blip")}
      sfx("ambient",depth)}
    else arrive(a,now)}
  else if(pose!=="idle"&&now-poseAt>(pose==="cheer"?CHEER():2200))pose="idle"}
function loop(now){raf=0;if(box.hidden)return;
  if(onMenu&&!calm()&&(now-lastDraw<30||box.getBoundingClientRect().bottom<0)){raf=requestAnimationFrame(loop);return} // the menu needs 30 frames a second at most, and none when scrolled away
  lastDraw=now;update(now);draw(now);if(!calm())raf=requestAnimationFrame(loop)}
function run(){if(raf||box.hidden||calm())return;raf=requestAnimationFrame(loop)}
const point=e=>{const r=cv.getBoundingClientRect();px=e.clientX-r.left;py_=e.clientY-r.top;if(whole&&calm())Dig.redraw()};
cv.addEventListener("pointermove",point);cv.addEventListener("pointerdown",e=>{point(e);const h=whole?under():null;if(h){poked={x:h.x,y:h.y,t:performance.now()};sfx("poke",h.kind)}});
for(const k of ["pointermove","pointerdown","keydown","scroll"])addEventListener(k,()=>{stirred=performance.now()},{passive:true});cv.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){px=py_=-999;if(calm())Dig.redraw()}});
return{
  hide(){cancelAnimationFrame(raf);raf=0;box.hidden=true;anim=null;sfx("stopAmbient")},
  show(results){if(!results.length){if(fresh)fresh=false;else roll()} // the first run keeps the weather the menu showed
    urg=0;depth=load(results);size(false);anim=null;pose="idle";draw(performance.now());run();sfx("ambient",depth);
    setTimeout(noteSeen,1500)},
  menu(results,top=0){best=top;px=py_=-999;urg=0;depth=load(results);size(false,true);anim=null;pose="idle";sfx("stopAmbient");draw(performance.now());run()},
  weather(p){if(p){Object.assign(wx,p);if(["time","aurora","precip","moon"].some(k=>k in p))roll();Dig.redraw()}return{...wx,night,tod,pre,aurora,phase,phaseName:MOONS[phase]}},
  reroll(){roll();Dig.redraw()},
  urge(level){urg=level;if(calm())Dig.redraw()},no(){noAt=performance.now();run()},
  equip(e){look={...e};Dig.redraw()},MOONS,
  preview(ctx,w,h,lk,t=0){const sg=g,sl=look,sn=night,su=urg,k=h/98; // draws the penguin alone, for the shop
    g=ctx;look={...lk};night=false;urg=0;ctx.save();ctx.clearRect(0,0,w,h);ctx.translate(w/2,h-6*k);ctx.scale(k,k);try{penguin(t,"idle",0)}finally{ctx.restore();g=sg;look=sl;night=sn;urg=su}},
  overview(results){px=py_=-999;urg=0;depth=load(results);size(true);anim=null;pose="idle";sfx("stopAmbient");
    if(depth>=350&&!calm()){W=box.clientWidth;for(let i=0;i<140;i++)conf.push({x:Math.random()*W,y:-20-Math.random()*260,vx:(Math.random()-.5)*1.2,vy:1.5+Math.random()*2.5,rot:Math.random()*6,vr:(Math.random()-.5)*.3,w:6+Math.random()*6,c:["#f4c430","#d9453b","#7df9ff","#c792ff","#ffffff"][i%5]})}
    draw(performance.now());run()},
  go(results,done){
    const to=load(results),gain=results.length?results[results.length-1].pts/KM:0,from=to-gain,now=performance.now();
    urg=0;depth=from;size(false);tag.hidden=true; // the number stays secret until he stops
    if(!gain){pose="shrug";react=-1;poseAt=now;sfx("miss");const fin=()=>{tag.hidden=false;done()};if(calm()){draw(now);fin()}else{run();setTimeout(fin,900)}return}
    if(calm()){depth=to;pose="cheer";react=TIERS.indexOf(gain);poseAt=now;draw(now);tag.hidden=false;sfx("arrive",TIERS.indexOf(gain));done();return}
    pose="dig";poseAt=now;anim={from,to,gain,start:now,ms:900+gain*18,seen:new Set(),done};
    sfx("drill",anim.ms,gain);run()},
  zone:m=>{const k=zoneAt(m);return k<0?"":ZONES[k][1]},
  FINDS:[...[...FINDS.map(f=>[f[3],f[0]]),...FOSSILS.map(f=>["fish",f[0]]),["penguin",300],["whale",248],["rack",565],["mainframe",655]].reduce((m,[k,d])=>m.set(k,Math.min(d,m.get(k)??9e9)),new Map())].map(([kind,m])=>({kind,m,name:NAMES[kind][0],fact:NAMES[kind][1]})).sort((a,b)=>a.m-b.m),
  drawFind(ctx,kind,size,dark){const sg=g,k=size/64*({whale:.24,mainframe:.52,crt:1.15,tower:1.1,keyboard:1.05,card:1.15,fish:1.05}[kind]||1.25);g=ctx;ctx.save();ctx.clearRect(0,0,size,size);ctx.translate(size/2,size/2);ctx.scale(k,k);
    try{if(kind==="fish")fish();else if(kind==="penguin")frozen();else if(kind==="rack")rack(0);else if(kind==="whale"){ctx.translate(-22,0);whale()}else if(kind==="mainframe")mainframe(0);else find(kind,0,0,0);
      ctx.restore();ctx.save();if(dark){ctx.globalCompositeOperation="source-in";ctx.fillStyle="#7d89a6";ctx.globalAlpha=.5;ctx.fillRect(0,0,size,size)}}finally{ctx.restore();g=sg}},
  snapshot(ctx,w,h,results,{sky=.2,k=1.2,top=0}={}){ // the whole shaft as a picture, w by h, at the current origin of ctx
    const old={g,depth,marks,whole,onMenu,menu,best,px,py_,pose,urg,bits,stars,rings,conf,glints,shake,punch,flash,under0};
    g=ctx;snap={w,h,sky,k};depth=load(results);best=top;px=py_=-999;under0=null;pose="idle";urg=0;bits=[];stars=[];rings=[];conf=[];glints=[];shake=punch=flash=0;
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    try{draw(performance.now())}finally{ctx.restore();snap=null;
      ({g,depth,marks,whole,onMenu,menu,best,px,py_,pose,urg,bits,stars,rings,conf,glints,shake,punch,flash,under0}=old);W=H=0;Dig.redraw()}},
  hop(){pose="cheer";react=0;poseAt=performance.now();if(calm())return;run()},
  penguinBox:()=>({x:penX,y:penY,z:penZ}),
  dance(ms=5000){const end=performance.now()+ms,go=()=>{if(performance.now()>end||box.hidden)return;pose="cheer";react=4;poseAt=performance.now();run();setTimeout(go,CHEER()*.9)};go()},
  redraw(){if(!box.hidden&&!raf)draw(performance.now())}
}})();
function frame(){const v=window.visualViewport,r=document.documentElement.style;
  if(v){r.setProperty("--vt",v.offsetTop+"px");r.setProperty("--vh",v.height+"px")}document.body.classList.toggle("short",(v?v.height:innerHeight)<520);Dig.redraw()}
addEventListener("resize",frame);window.visualViewport?.addEventListener("resize",frame);window.visualViewport?.addEventListener("scroll",frame);frame();
