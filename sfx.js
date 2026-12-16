// Sound effects, all synthesised with Web Audio. Nothing is downloaded.
const Sfx=(()=>{
let ctx=null,out=null,noiseBuf=null,amb=null,muted=false,ambOn=false,lastD=0;
try{muted=localStorage.getItem("deeproot.mute")==="1"}catch{}
const AC=window.AudioContext||window.webkitAudioContext;
const NOTES=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98];
function wake(){
  if(!AC)return null;
  if(!ctx){try{ctx=new AC();out=ctx.createGain();out.gain.value=muted?0:.8;const comp=ctx.createDynamicsCompressor();out.connect(comp);comp.connect(ctx.destination);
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
  arrive(tier){
    const heavy=(tier+1)/5;
    tone(130,{dur:.28,vol:.45,to:42});noise({dur:.18,vol:.16+.2*heavy,f0:900,f1:120,type:"lowpass",q:.7});
    if(tier<0)return;
    for(let i=0;i<=tier;i++){tone(NOTES[i],{type:"triangle",dur:.4,vol:.12,delay:.1+i*.075});if(tier>=3)tone(NOTES[i]*2,{dur:.3,vol:.05,delay:.1+i*.075})}
    if(tier>=4){tone(70,{dur:.8,vol:.4,to:30});noise({dur:.5,vol:.05,f0:6000,type:"highpass",delay:.3});for(let i=5;i<9;i++)tone(NOTES[i],{dur:.25,vol:.07,delay:.5+(i-5)*.06})}},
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
    if(out)out.gain.setTargetAtTime(muted?0:.8,ctx.currentTime,.05);
    if(!muted){wake();if(ambOn)api.ambient(lastD>=0?lastD:0);api.click()}return muted},
  muted:()=>muted
};
return api})();
