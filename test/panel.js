// Admin panel for tuxdig.com/test. Everything here only exists on the test page.
// Progress, achievements, the shop and hard mode use their own storage keys, and no scores, plays or purchases are sent.
// The inbox reads feedback, answer suggestions and rarity data from the server with the owner password.
(()=>{
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
document.title="tuxdig test";
const st=document.createElement("style");
st.textContent=`
#tpt{position:fixed;left:0;top:92px;z-index:70;font:700 12px var(--mono,ui-monospace,Menlo,Consolas,monospace);padding:8px 10px;border:2px solid var(--accent);border-left:0;background:var(--accent);color:var(--onaccent,#fff);border-radius:0 8px 8px 0;cursor:pointer}
#tpb{position:fixed;left:8px;top:132px;z-index:70;width:min(320px,calc(100vw - 16px));max-height:calc(100vh - 150px);overflow:auto;background:var(--panel);color:var(--fg);border:2px solid var(--accent);border-radius:10px;padding:12px;font:12px/1.4 var(--mono,ui-monospace,Menlo,Consolas,monospace);box-shadow:0 8px 30px rgba(0,0,0,.35)}
#tpb[hidden]{display:none}
#tpb.wide{width:min(720px,calc(100vw - 16px))}
#tpb h3{margin:14px 0 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}
#tpb h3:first-of-type{margin-top:8px}
#tpb p{margin:0;color:var(--dim)}
#tpb .seg{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}
#tpb .seg b{flex:0 0 100%;font-weight:600}
#tpb button,#tpb select{font:inherit;color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:5px 8px;cursor:pointer}
#tpb button.on{background:var(--accent);color:var(--onaccent,#fff);border-color:var(--accent)}
#tpb .row{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0}
#tpb select{flex:1;min-width:0}
#tpb input[type=range]{width:100%}
#tpb .now{margin-top:6px;color:var(--accent)}
#tpb .out{margin-top:8px;max-height:360px;overflow:auto;border:1px solid var(--line);border-radius:6px;padding:6px;color:var(--fg)}
#tpb .out p{color:var(--fg);margin:0 0 8px;overflow-wrap:anywhere}
#tpb .out small{color:var(--dim)}
#tpb table{border-collapse:collapse;width:100%}
#tpb td,#tpb th{border-bottom:1px solid var(--line);padding:3px 4px;text-align:left;vertical-align:top}
`;
document.head.append(st);

const tab=el("button","","TEST");tab.id="tpt";tab.type="button";
const box=el("div");box.id="tpb";box.hidden=innerWidth<900;
document.body.append(tab,box);
tab.onclick=()=>{box.hidden=!box.hidden};

const sec=t=>box.append(el("h3","",t));
const btn=(t,f,parent)=>{const b=el("button","",t);b.type="button";b.onclick=()=>f(b);(parent||box).append(b);return b};
const paints=[];
function seg(label,opts,get,pick){
  const w=el("div","seg");w.append(el("b","",label));const bs=[];
  const paint=()=>bs.forEach(([v,b])=>b.classList.toggle("on",String(v)===String(get())));
  opts.forEach(([v,t])=>{const b=btn(t,()=>{pick(v);paints.forEach(f=>f());now()},w);bs.push([v,b])});
  box.append(w);paint();paints.push(paint);return paint}
const W=()=>Dig.weather();

box.append(el("p","","Test mode. Every day is open and you can replay as often as you like. Nothing here touches real progress, achievements, points or the leaderboard."));

// streak flame preview
sec("Streak flame");
{const lab=el("div","now"),show_=n=>{window.TUXFAKE_STREAK=n;lab.textContent=n==null?"showing your real streak":`showing a ${n}-day streak`;try{renderStreak()}catch{}};
  const w=el("div","seg");w.append(el("b","","Days"));
  [[null,"Real"],[0,"0"],[1,"1"],[7,"7"],[14,"14"],[30,"30"],[60,"60"]].forEach(([v,t])=>btn(t,()=>show_(v),w));box.append(w);
  const r=document.createElement("input");r.type="range";r.min=0;r.max=60;r.value=0;r.setAttribute("aria-label","Streak length");r.style.width="100%";r.oninput=()=>show_(Number(r.value));box.append(r,lab);show_(null)}

// ranked page preview
sec("Ranked rating");
{const lab=el("div","now");lab.textContent="Open Ranked on the menu to see it (made-up ladder)";const w=el("div","seg");w.append(el("b","","Rating"));
  [[800,"800"],[950,"950"],[1050,"1050"],[1150,"1150"],[1300,"1300"],[1450,"1450"]].forEach(([v,t])=>btn(t,()=>{window.TUXFAKE_RATING=v;lab.textContent="Rating set to "+v+". Open Ranked."},w));box.append(w,lab)}

// weather
sec("Weather");
const nowEl=el("div","now");
function now(){const w=W();nowEl.textContent=`now: ${w.tod}, ${w.pre==="none"?"clear":w.pre}${w.aurora?", aurora":""}${w.night?", "+w.phaseName.toLowerCase():""}`}
seg("Time of day",[["random","Random"],["day","Sunny"],["sunrise","Sunrise"],["sunset","Sunset"],["night","Night"]],()=>W().time,v=>{Dig.weather({time:v});if(v!=="night"&&W().aurora==="on")Dig.weather({aurora:"auto"})});
seg("Northern lights (night only)",[["auto","Auto 12%"],["on","Always"],["off","Never"]],()=>W().aurora,v=>{Dig.weather({aurora:v});if(v==="on")Dig.weather({time:"night"})});
seg("Weather",[["random","Random"],["none","Clear"],["snow","Snow"],["rain","Rain"],["blizzard","Blizzard"]],()=>W().precip,v=>Dig.weather({precip:v}));
{const w=el("div","seg");w.append(el("b","","Moon phase (night)"));const s=el("select");s.id="tpmoon";[["random","Random"],...Dig.MOONS.map((n,k)=>[k,n])].forEach(([v,n])=>{const o=el("option","",n);o.value=v;s.append(o)});
  s.value=W().moon;s.onchange=()=>{Dig.weather({moon:s.value});if(W().time==="day"||W().time==="sunrise"||W().time==="sunset"){Dig.weather({time:"night"});paints.forEach(f=>f())}now()};w.append(s);box.append(w)}
const r1=el("div","row");btn("Re-roll the weather",()=>{Dig.reroll();now()},r1);box.append(r1,nowEl);now();

// days and hard mode
sec("Days and mode");
const sel=el("select");sel.id="tpday";DAYS.forEach((d,k)=>{const o=el("option","",`Day ${k+1}`);o.value=k;sel.append(o)});sel.value=DAYS.length-1;
const r2=el("div","row");r2.append(sel);btn("Play",()=>start(+sel.value),r2);box.append(r2);
const r2b=el("div","row");btn("Normal mode",()=>$("mnormal").click(),r2b);btn("Hard mode",()=>$("mhard").click(),r2b);box.append(r2b);

// scene preview and penguin reactions
sec("Scene and penguin");
const dep=document.createElement("input");dep.type="range";dep.min=0;dep.max=700;dep.step=10;dep.value=0;dep.id="tpdepth";
const dl=el("p","","depth 0 m");dep.oninput=()=>{dl.textContent=`depth ${dep.value} m`};
const r3=el("div","row");btn("Show scene at this depth",()=>{
  clearInterval(timer);quiet();show("play");$("hud").textContent="preview";$("num").textContent="TEST";$("q").textContent="Scene preview";$("hint").textContent="Use Menu to go back.";
  Dig.show(+dep.value?[{pts:+dep.value}]:[]);now()},r3);
box.append(dep,dl,r3);

// shop
sec("Shop and outfits");
const r8=el("div","row");btn("+500 points",()=>Shop.give(500),r8);btn("Own everything",()=>Shop.giveAll(),r8);btn("Open shop",()=>Shop.open(),r8);box.append(r8);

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

// inbox (owner only: the server checks the password)
sec("Inbox (owner)");
const out=el("div","out");out.hidden=true;
const key=()=>window.TUXKEY||"";
const show_=(nodes)=>{out.hidden=false;out.replaceChildren(...nodes);box.classList.add("wide")};
const note=t=>show_([el("p","",t)]);
const ago=d=>new Date(d).toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const r9=el("div","row");
btn("Feedback",async()=>{note("Loading…");const r=await Api.admin.feedback(key());
  if(!r)return note("Could not load. Check the connection.");if(!r.length)return note("No feedback yet.");
  show_(r.map(f=>{const p=el("p");const k=el("small","",`${f.kind} · ${ago(f.created_at)}`);p.append(k,document.createElement("br"),document.createTextNode(f.message));return p}))},r9);
btn("Answer suggestions",async()=>{note("Loading…");const r=await Api.admin.suggestions(key());
  if(!r)return note("Could not load. Check the connection.");if(!r.length)return note("No suggestions yet.");
  const rows=r.map(x=>{const p=DAYS[x.day]&&DAYS[x.day].find(y=>y.q===x.q);return{...x,known:!!(p&&match(p,x.answer))}}).sort((a,b)=>a.known-b.known||b.people-a.people);
  const fresh=rows.filter(x=>!x.known);
  const head=el("p","",`${fresh.length} new, ${rows.length-fresh.length} already in the game. Tell Claude to add the new ones.`);
  const c=el("button","","Copy the new ones");c.type="button";c.onclick=async()=>{const t=fresh.map(x=>`Day ${x.day+1} | ${x.q} | ${x.answer} | ${x.people} ${x.people===1?"person":"people"}`).join("\n");try{await navigator.clipboard.writeText(t);c.textContent="Copied"}catch{c.textContent="Could not copy"}};
  const tbl=el("table");tbl.innerHTML="<tr><th>Day</th><th>Prompt</th><th>Answer</th><th>#</th><th></th></tr>";
  rows.forEach(x=>{const tr=el("tr");[x.day+1,x.q.replace(/\s+/g," ").slice(0,60),x.answer,x.people,x.known?"in game":"new"].forEach(v=>tr.append(el("td","",String(v))));tbl.append(tr)});
  show_([head,c,tbl])},r9);
btn("Rarity check",async()=>{note("Loading…");const r=await Api.admin.rarity(key());
  if(!r)return note("Could not load. Check the connection.");if(!r.length)return note("No play data yet.");
  const TN=["preinstalled","repos","AUR","source","mailing list"],sug=p=>p>=.30?0:p>=.10?1:p>=.03?2:p>=.01?3:4;
  const rows=r.filter(x=>Number(x.total)>=20&&Number(x.n)>=3).map(x=>{const p=x.n/x.total;return{...x,p,s:sug(p),d:sug(p)-x.tier}}).filter(x=>Math.abs(x.d)>=2).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)||b.n-a.n).slice(0,80);
  const head=el("p","",`${r.length} answers recorded. Showing where real players disagree with our tier by two or more tiers (needs 20+ plays of a prompt and 3+ players on the answer). Small samples are noisy.`);
  if(!rows.length)return show_([head,el("p","","Nothing off by two tiers yet.")]);
  const tbl=el("table");tbl.innerHTML="<tr><th>Day</th><th>Prompt</th><th>Answer</th><th>Found</th><th>Now</th><th>Players say</th></tr>";
  rows.forEach(x=>{const q=DAYS[x.day]&&DAYS[x.day][x.qi],tr=el("tr");[x.day+1,q?q.q.replace(/\s+/g," ").slice(0,40):"?",x.answer,`${Math.round(x.p*100)}% (${x.n}/${x.total})`,TN[x.tier],TN[x.s]].forEach(v=>tr.append(el("td","",String(v))));tbl.append(tr)});
  show_([head,tbl])},r9);
box.append(r9,out);

// reset
sec("Reset");
const r7=el("div","row");btn("Wipe test progress",()=>{try{Object.keys(localStorage).filter(k=>k.startsWith("tuxdig.test.")).forEach(k=>localStorage.removeItem(k))}catch{}location.reload()},r7);box.append(r7);

// reactions: everything the penguin does, one button each (its own tab)
const rbox=el("div");rbox.hidden=true;
{const add=(...n)=>rbox.append(...n);
  const scene=()=>{clearInterval(timer);quiet();show("play");$("hud").textContent="preview";$("num").textContent="TEST";$("q").textContent="Reactions";$("hint").textContent="Use Menu to go back.";
    const base=[{pts:200,hit:{tier:2}}];Dig.show(base);return base};
  const answer=(tier)=>{const base=scene();Dig.go([...base,{pts:tier<0?0:PTS[tier],hit:tier<0?null:{tier}}],()=>{})};
  add(el("p","","Plays the same animation players see. The scene opens at 200 m first."));
  const h1=el("h3","","After an answer");add(h1);
  const r=el("div","row");
  [["Preinstalled",0],["In the repos",1],["From the AUR",2],["Built from source",3],["Lost in a mailing list (dance)",4],["Wrong answer or time out",-1]].forEach(([t,n])=>btn(t,()=>answer(n),r));add(r);
  add(el("h3","","While waiting"));
  const r2=el("div","row");
  [["Calm",0],["Foot tap + watch",1],["Sweating",2],["Panic",3]].forEach(([t,n])=>btn(t,()=>{scene();Dig.urge(n)},r2));
  btn("Shake head (wrong answer typed)",()=>{scene();Dig.no()},r2);add(r2)}
box.append(rbox);

// tabs: Tools and Reactions
{const bar=el("div","row");const tools=el("div");
  [...box.childNodes].forEach(n=>{if(n!==rbox)tools.append(n)});
  const bt=btn("Tools",()=>{tools.hidden=false;rbox.hidden=true;bt.classList.add("on");br.classList.remove("on")},bar);
  const br=btn("Reactions",()=>{tools.hidden=true;rbox.hidden=false;br.classList.add("on");bt.classList.remove("on")},bar);
  bt.classList.add("on");box.prepend(bar);box.insertBefore(tools,rbox)}
})();
