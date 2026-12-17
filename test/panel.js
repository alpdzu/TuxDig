// Admin panel for tuxdig.com/test. Everything here only exists on the test page.
// Progress and achievements use their own storage keys, and no scores or suggestions are sent.
(()=>{
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
document.title="tuxdig test";
const st=document.createElement("style");
st.textContent=`
#tpt{position:fixed;left:0;top:92px;z-index:70;font:700 12px var(--mono,ui-monospace,Menlo,Consolas,monospace);padding:8px 10px;border:2px solid var(--accent);border-left:0;background:var(--accent);color:var(--bg);border-radius:0 8px 8px 0;cursor:pointer}
#tpb{position:fixed;left:8px;top:132px;z-index:70;width:min(300px,calc(100vw - 16px));max-height:calc(100vh - 150px);overflow:auto;background:var(--panel);color:var(--fg);border:2px solid var(--accent);border-radius:10px;padding:12px;font:12px/1.4 var(--mono,ui-monospace,Menlo,Consolas,monospace);box-shadow:0 8px 30px rgba(0,0,0,.35)}
#tpb[hidden]{display:none}
#tpb h3{margin:14px 0 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}
#tpb h3:first-of-type{margin-top:8px}
#tpb p{margin:0;color:var(--dim)}
#tpb .seg{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}
#tpb .seg b{flex:0 0 100%;font-weight:600}
#tpb button,#tpb select{font:inherit;color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:5px 8px;cursor:pointer}
#tpb button.on{background:var(--accent);color:var(--bg);border-color:var(--accent)}
#tpb .row{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0}
#tpb select{flex:1;min-width:0}
#tpb input[type=range]{width:100%}
#tpb .now{margin-top:6px;color:var(--accent)}
`;
document.head.append(st);

const tab=el("button","","TEST");tab.id="tpt";tab.type="button";
const box=el("div");box.id="tpb";box.hidden=innerWidth<900;
document.body.append(tab,box);
tab.onclick=()=>{box.hidden=!box.hidden};

const sec=t=>box.append(el("h3","",t));
const btn=(t,f,parent)=>{const b=el("button","",t);b.type="button";b.onclick=()=>f(b);(parent||box).append(b);return b};
function seg(label,opts,get,pick){
  const w=el("div","seg");w.append(el("b","",label));const bs=[];
  const paint=()=>bs.forEach(([v,b])=>b.classList.toggle("on",v===get()));
  opts.forEach(([v,t])=>{const b=btn(t,()=>{pick(v);paint();now()},w);bs.push([v,b])});
  box.append(w);paint();return paint}

box.append(el("p","","Test mode. Every day is open and you can replay as often as you like. Nothing here touches your real progress, achievements or the leaderboard."));

// weather
sec("Weather");
const nowEl=el("div","now");
const now=()=>{const w=Dig.weather();nowEl.textContent=`now: ${w.night?"night":"sunny"}${w.aurora?" + aurora":""}, snow ${["off","light","heavy"][w.snow]}`};
let repaintTime,repaintAur;
repaintTime=seg("Time",[["random","Random 50/50"],["day","Sunny"],["night","Night"]],()=>Dig.weather().time,v=>{Dig.weather({time:v});if(v==="day"&&Dig.weather().aurora==="on"){Dig.weather({aurora:"auto"});repaintAur()}});
repaintAur=seg("Northern lights (night only)",[["auto","Auto 12%"],["on","Always"],["off","Never"]],()=>Dig.weather().aurora,v=>{Dig.weather({aurora:v});if(v==="on"&&Dig.weather().time==="day"){Dig.weather({time:"night"});repaintTime()}});
seg("Snow",[[0,"Off"],[1,"Light"],[2,"Heavy"]],()=>Dig.weather().snow,v=>Dig.weather({snow:v}));
const r1=el("div","row");btn("Re-roll the weather",()=>{Dig.reroll();now()},r1);box.append(r1,nowEl);now();

// days
sec("Days");
const sel=el("select");sel.id="tpday";DAYS.forEach((d,k)=>{const o=el("option","",`Day ${k+1}`);o.value=k;sel.append(o)});sel.value=DAYS.length-1;
const r2=el("div","row");r2.append(sel);btn("Play",()=>start(+sel.value),r2);box.append(r2);

// scene preview
sec("Scene preview");
const dep=document.createElement("input");dep.type="range";dep.min=0;dep.max=700;dep.step=10;dep.value=0;dep.id="tpdepth";
const dl=el("p","","depth 0 m");dep.oninput=()=>{dl.textContent=`depth ${dep.value} m`};
const r3=el("div","row");btn("Show scene at this depth",()=>{
  clearInterval(timer);quiet();show("play");$("hud").textContent="preview";$("num").textContent="TEST";$("q").textContent="Scene preview";$("hint").textContent="Use Menu to go back.";
  Dig.show(+dep.value?[{pts:+dep.value}]:[]);now()},r3);
box.append(dep,dl,r3);

// sounds
sec("Sounds");
const r4=el("div","row");
[0,1,2,3,4].forEach(t=>btn("Tier "+(t+1),()=>Sfx.result(t),r4));btn("Miss",()=>Sfx.result(-1),r4);btn("Achievement",()=>Sfx.ach(3),r4);box.append(r4);

// achievements
sec("Achievements");
const AK="tuxdig.test.ach",as=el("select");as.id="tpach";Ach.DEFS.forEach(a=>{const o=el("option","",`${a.n} (${a.r})`);o.value=a.id;as.append(o)});
const r5=el("div","row");r5.append(as);btn("Unlock",()=>Ach.grant(as.value),r5);box.append(r5);
const r6=el("div","row");
btn("Unlock all",()=>{const v={};Ach.DEFS.forEach(a=>v[a.id]=Date.now());try{localStorage.setItem(AK,JSON.stringify(v))}catch{}home()},r6);
btn("Lock all",()=>{try{localStorage.removeItem(AK)}catch{}home()},r6);box.append(r6);

// reset
sec("Reset");
const r7=el("div","row");btn("Wipe test progress",()=>{try{Object.keys(localStorage).filter(k=>k.startsWith("tuxdig.test.")).forEach(k=>localStorage.removeItem(k))}catch{}location.reload()},r7);box.append(r7);
})();
