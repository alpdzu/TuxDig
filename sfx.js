// Sound effects, all synthesised with Web Audio. Nothing is downloaded.
const Sfx=(()=>{
let ctx=null,out=null,noiseBuf=null,amb=null,muted=false,ambOn=false,lastD=0;
try{muted=localStorage.getItem("deeproot.mute")==="1"}catch{}
const OPT={vol:1,amb:true,fx:true,ui:true,ach:true},BASE=.8; // the sound settings: master volume, and which kinds of sound play
try{Object.assign(OPT,JSON.parse(localStorage.getItem("tuxdig.snd")))}catch{}
const gainNow=()=>muted?0:BASE*Math.max(0,Math.min(1,Number(OPT.vol)));
const AC=window.AudioContext||window.webkitAudioContext;
const NOTES=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98];
function wake(){
  if(!AC)return null;
  if(!ctx){try{ctx=new AC();out=ctx.createGain();out.gain.value=gainNow();const comp=ctx.createDynamicsCompressor();out.connect(comp);comp.connect(ctx.destination);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{ctx=null;return null}}
  if(ctx.state==="suspended")ctx.resume().catch(()=>{});
  return ctx}
const live=()=>muted?null:wake();
function tone(f,{type="sine",dur=.15,vol=.15,to=0,delay=0,attack=.005}={}){
  const c=live();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)}
function noise({dur=.2,vol=.2,f0=800,f1=0,q=1,type="bandpass",delay=0}={}){
  const c=live();if(!c)return;const t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=noiseBuf;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur/3));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.05)}
const api={
  key(del){tone(del?620:900+Math.random()*260,{type:"square",dur:.03,vol:.035})},
  ach(r){[784,988,1318,1568].slice(0,2+Math.ceil(r/2)).forEach((f,k)=>tone(f,{type:"triangle",dur:.28,vol:.09,delay:k*.09}));if(r>=4)tone(2637,{dur:.6,vol:.04,delay:.4})},
  click(){tone(660,{type:"triangle",dur:.07,vol:.08,to:880})},
  tick(sec){tone(sec<=1?1500:1050,{type:"square",dur:.05,vol:.05})},
  blip(){tone(1500+Math.random()*700,{dur:.09,vol:.05})},
  nope(){tone(180,{type:"square",dur:.09,vol:.07});tone(140,{type:"square",dur:.12,vol:.07,delay:.1})},
  miss(){tone(260,{type:"sawtooth",dur:.25,vol:.09,to:140});tone(200,{type:"sawtooth",dur:.35,vol:.09,to:100,delay:.2});noise({dur:.3,vol:.08,f0:500,f1:120,type:"lowpass"})},
  drill(ms,gain){
    const c=live();if(!c)return;const t=c.currentTime,d=ms/1000;
    const o=c.createOscillator(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter();
    o.type="sawtooth";o.frequency.setValueAtTime(60,t);o.frequency.exponentialRampToValueAtTime(120+gain,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.08);g.gain.setValueAtTime(.09,t+Math.max(.1,d-.15));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    lfo.frequency.value=26;lg.gain.value=.05;lfo.connect(lg);lg.connect(g.gain);f.type="lowpass";f.frequency.value=900;
    o.connect(f);f.connect(g);g.connect(out);o.start(t);lfo.start(t);o.stop(t+d+.05);lfo.stop(t+d+.05);
    noise({dur:d,vol:.12,f0:500,f1:2200,q:.8});
    const n=Math.floor(d*6);for(let i=0;i<n;i++)noise({dur:.05,vol:.07,f0:3000,type:"highpass",delay:i*d/n+Math.random()*.03})},
  // The landing thud, heard the moment the penguin stops. Louder for rarer answers.
  arrive(tier){
    if(tier<0)return;
    const u=tier/4;
    tone(150-30*u,{dur:.22+.1*u,vol:.12+.28*u,to:50});noise({dur:.14+.1*u,vol:.04+.18*u,f0:900,f1:120,type:"lowpass",q:.7})},
  // The reveal jingle, played when the meters appear. tier -1 is a miss. 0 is a small blip, 4 is a full celebration.
  result(tier){
    if(tier<0){tone(246,{type:"triangle",dur:.3,vol:.07,to:196});tone(185,{type:"triangle",dur:.5,vol:.06,to:130,delay:.25});return}
    if(tier===0){tone(392,{type:"triangle",dur:.18,vol:.07,to:340});return}
    if(tier===1){[0,2].forEach((k,j)=>tone(NOTES[k],{type:"triangle",dur:.3,vol:.1,delay:.05+j*.1}));return}
    const seq=tier===2?[0,2,4]:tier===3?[0,2,4,5,7]:[0,1,2,3,4,5,6,7];
    const step=tier===4?.06:.08;
    seq.forEach((k,j)=>{const d=.05+j*step;tone(NOTES[k],{type:"triangle",dur:.45,vol:.11+.02*tier,delay:d});if(tier>=3)tone(NOTES[k]*2,{dur:.3,vol:.05,delay:d})});
    const end=.05+seq.length*step;
    if(tier===2){tone(NOTES[7],{type:"triangle",dur:.5,vol:.08,delay:end});return}
    [0,2,4].forEach(k=>tone(NOTES[k+2],{type:"triangle",dur:.9,vol:.09,delay:end}));noise({dur:.6,vol:.05,f0:6000,type:"highpass",delay:end-.05});
    if(tier>=4){tone(70,{dur:1,vol:.4,to:28,delay:end});tone(1760,{dur:.5,vol:.05,delay:end+.1});tone(2093,{dur:.6,vol:.05,delay:end+.2});tone(2637,{dur:.7,vol:.04,delay:end+.3});
      for(let i=0;i<14;i++)noise({dur:.04,vol:.05,f0:4500+i*350,type:"highpass",delay:end+.1+i*.05});
      noise({dur:1.1,vol:.06,f0:1800,f1:5200,q:.5,delay:end})}},
  ambient(depth){
    ambOn=true;const c=live();if(!c)return;
    if(!amb){const src=c.createBufferSource();src.buffer=noiseBuf;src.loop=true;const f=c.createBiquadFilter();f.type="lowpass";const g=c.createGain();g.gain.value=0;
      const dr=c.createOscillator();dr.frequency.value=48;const dg=c.createGain();dg.gain.value=0;
      src.connect(f);f.connect(g);g.connect(out);dr.connect(dg);dg.connect(out);src.start();dr.start();amb={src,f,g,dr,dg};lastD=-99}
    if(Math.abs(depth-lastD)<2)return;lastD=depth;
    const u=Math.min(1,depth/450),t=c.currentTime;
    amb.f.frequency.setTargetAtTime(900-720*u,t,.3);amb.g.gain.setTargetAtTime(.05*(1-.3*u),t,.3);amb.dg.gain.setTargetAtTime(.06*u,t,.5)},
  stopAmbient(){ambOn=false;if(!amb||!ctx)return;const t=ctx.currentTime,a=amb;amb=null;a.g.gain.setTargetAtTime(0,t,.2);a.dg.gain.setTargetAtTime(0,t,.2);setTimeout(()=>{try{a.src.stop();a.dr.stop()}catch{}},1500)},
  fanfare(total){
    if(total<100){tone(330,{type:"triangle",dur:.3,vol:.1,to:220});tone(247,{type:"triangle",dur:.5,vol:.1,to:165,delay:.3});return}
    const n=total>=500?8:total>=350?6:total>=220?4:3;
    for(let i=0;i<n;i++)tone(NOTES[i],{type:"triangle",dur:.45,vol:.12,delay:i*.11});
    if(total>=350){const t0=n*.11;[0,2,4].forEach(k=>tone(NOTES[k+2],{type:"triangle",dur:1,vol:.1,delay:t0}));noise({dur:.8,vol:.05,f0:6000,type:"highpass",delay:t0})}},
  toggle(){muted=!muted;try{localStorage.setItem("deeproot.mute",muted?"1":"0")}catch{}
    if(out)out.gain.setTargetAtTime(gainNow(),ctx.currentTime,.05);
    if(!muted){wake();if(ambOn)api.ambient(lastD>=0?lastD:0);api.click()}return muted},
  honk(){tone(430,{type:"sawtooth",dur:.17,vol:.1,to:330});tone(440,{type:"square",dur:.17,vol:.04,to:340,delay:.01});tone(520,{type:"sawtooth",dur:.2,vol:.09,to:420,delay:.19})},
  // What the buried things sound like when you poke them
  poke(kind){({
    floppy(){[0,.09,.18,.34,.43].forEach((d,k)=>tone(k%2?118:96,{type:"square",dur:.06,vol:.06,delay:d}));noise({dur:.5,vol:.03,f0:420,q:3})},
    mouse(){for(const d of [0,.11])noise({dur:.02,vol:.22,f0:2600,q:2,delay:d})},
    cd(){noise({dur:.9,vol:.06,f0:500,f1:4200,q:4});tone(320,{dur:.9,vol:.025,to:1500})},
    keyboard(){for(let i=0;i<6;i++)noise({dur:.03,vol:.18,f0:1300+Math.random()*1200,q:1.6,delay:i*.085+Math.random()*.02})},
    crt(){tone(58,{type:"sawtooth",dur:.7,vol:.1,to:46});noise({dur:.35,vol:.05,f0:5000,f1:900})},
    tape(){for(let i=0;i<8;i++)tone(700+Math.random()*1500,{type:"square",dur:.05,vol:.025,delay:i*.06})},
    card(){for(let i=0;i<12;i++)noise({dur:.015,vol:.14,f0:3200,q:1.2,delay:i*.035})},
    tower(){tone(880,{type:"square",dur:.24,vol:.05})},
    fish(){tone(420,{dur:.09,vol:.09,to:760});tone(360,{dur:.09,vol:.08,to:680,delay:.13})},
    penguin(){tone(300,{dur:.3,vol:.08,to:220});tone(310,{dur:.34,vol:.06,to:240,delay:.28})},
    rack(){[1320,1320,1760].forEach((f,k)=>tone(f,{dur:.06,vol:.05,delay:k*.12}))},
    whale(){tone(170,{dur:1.1,vol:.16,to:330,attack:.25});tone(330,{dur:1.5,vol:.13,to:120,attack:.3,delay:.95});tone(512,{dur:1.2,vol:.03,to:300,attack:.3,delay:1})},
    mainframe(){for(let i=0;i<9;i++)tone([523,659,784,988,1175][Math.floor(Math.random()*5)],{type:"square",dur:.07,vol:.03,delay:i*.08})}}[kind]||(()=>tone(700,{dur:.08,vol:.06})))()},
  choo(){tone(740,{dur:.55,vol:.06,to:880});tone(554,{dur:.55,vol:.05,to:660,delay:.02});for(let i=0;i<14;i++)noise({dur:.1,vol:.07,f0:900,f1:300,q:.6,delay:.7+i*.27})},
  muted:()=>muted
};
// each kind of sound can be switched off, and the ambient sound remembers where it was so it can start again
const CAT={key:"ui",click:"ui",tick:"ui",blip:"ui",nope:"ui",ach:"ach",drill:"fx",arrive:"fx",result:"fx",miss:"fx",fanfare:"fx",honk:"fx",choo:"fx",poke:"fx"};
for(const [k,c] of Object.entries(CAT)){const f=api[k];api[k]=(...a)=>OPT[c]?f(...a):undefined}
let wantAmb=false,wantD=0;const amb0=api.ambient,stop0=api.stopAmbient;
api.ambient=d=>{wantAmb=true;wantD=d;if(OPT.amb)amb0(d)};
api.stopAmbient=()=>{wantAmb=false;stop0()};
api.opts=()=>({...OPT});
api.set=(k,v)=>{OPT[k]=v;try{localStorage.setItem("tuxdig.snd",JSON.stringify(OPT))}catch{}
  if(k==="vol"&&out)out.gain.setTargetAtTime(gainNow(),ctx.currentTime,.05);
  if(k==="amb"){if(!v)stop0();else if(wantAmb)amb0(wantD)}};
return api})();
