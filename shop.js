// The points shop. Achievements pay points (10 to 150 by rating); points buy penguin outfits and menu looks.
// Online, the server keeps the points and decides what is owned (Api.claim / Api.buy), so they follow a player's save code.
// Without a connection (and on the /test page) it all works from this browser alone.
const Shop=(()=>{
const T=!!window.TUXTEST,KEY=T?"tuxdig.test.shop":"tuxdig.shop",$=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const BY=Object.fromEntries(SHOP_ITEMS.map(x=>[x.id,x]));
let st={owned:[],eq:{},bonus:0,srv:null};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v)st={...st,...v}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({owned:st.owned,eq:st.eq,bonus:st.bonus}))}catch{}};
const localEarned=()=>Ach.ids().reduce((s,id)=>s+Ach.pts(Ach.DEFS.find(a=>a.id===id)),0);
const earned=()=>Math.max(localEarned()+st.bonus,st.srv?st.srv.earned:0);
const owned=()=>st.owned.filter(id=>BY[id]);
const spent=()=>owned().reduce((s,id)=>s+BY[id].cost,0);
const points=()=>Math.max(0,earned()-spent());
const has=id=>owned().includes(id);
const slotOf=s=>SHOP_SLOTS.find(x=>x.id===s);
const wearing=slot=>{const k=st.eq[slot];return k&&has(slot+"_"+k)?k:slotOf(slot).free};
const outfit=()=>({hat:wearing("hat"),scarf:wearing("scarf"),skin:wearing("skin"),face:wearing("face"),distro:wearing("distro"),pet:wearing("pet")});
const G=id=>{try{Ach.grant(id)}catch{}};
function dark(){const r=document.documentElement;return r.dataset.skin==="dark"||(!r.dataset.skin&&matchMedia("(prefers-color-scheme: dark)").matches)}
function applyLook(){const r=document.documentElement.style,open=!$("shop").hidden,k=(pv.look!==undefined&&open)?pv.look:wearing("look");let it=BY["look_"+k];
  if(!(it&&it.c)){const dk=(pv.distro!==undefined&&open)?pv.distro:wearing("distro");it=BY["distro_"+dk]} // a distro skin colours the menu when no menu look is worn
  if(it&&it.c){const d=dark();r.setProperty("--accent",it.c[d?1:0]);r.setProperty("--onaccent",d?"#0d1326":"#fff")}else{r.removeProperty("--accent");r.removeProperty("--onaccent")}}
function applyOutfit(){try{Dig.equip(outfit())}catch{}}
function checks(){const o=owned();
  if(o.length>=1)G("buy1");if(o.length>=5)G("own5");if(o.length>=15)G("own15");
  if(SHOP_ITEMS.filter(x=>x.slot==="hat").every(x=>o.includes(x.id)))G("hats");
  if(spent()>=1000)G("spend");
  if(o.filter(id=>id.startsWith("distro_")).length>=5)G("hopper");
  if(o.filter(id=>id.startsWith("pet_")).length>=3)G("zoo");
  const w=outfit();if(w.hat!=="hardhat"&&w.scarf!=="red"&&w.skin!=="default"&&w.face!=="none")G("dress")}
// ---- server sync ----
let timer=0,healed=false;
async function sync(){
  if(!Api.on)return;const r=await Api.claim(Ach.ids());if(!r)return;
  st.srv={earned:Number(r.earned)||0,spent:Number(r.spent)||0};
  for(const id of r.owned||[])if(!st.owned.includes(id))st.owned.push(id);
  if(Ach.merge(r.claimed||[]))try{home()}catch{}
  if(!healed){healed=true; // items bought while the server could not sell them: buy them there too, so they follow the save code
    for(const id of owned().filter(x=>!(r.owned||[]).includes(x))){const b=await Api.buy(id);if(!b)break;st.srv={earned:Number(b.earned)||0,spent:Number(b.spent)||0}}}
  save();updateBadge();if(!$("shop").hidden)render()}
const later=()=>{updateBadge();clearTimeout(timer);timer=setTimeout(sync,900)};
Ach.onunlock(later);
function updateBadge(){const b=$("shopbtn");if(b)b.textContent=`Shop \u00b7 ${points()} pts`}
// ---- buying and wearing ----
let msg="";
async function buy(id){
  const it=BY[id];if(!it||has(id))return;
  if(points()<it.cost){msg=`You need ${it.cost-points()} more points.`;return render()}
  if(Api.on){const r=await Api.buy(id);
    if(!r){msg="Could not reach the shop. Try again in a moment.";return render()}
    st.srv={earned:Number(r.earned)||0,spent:Number(r.spent)||0};for(const o of r.owned||[])if(!st.owned.includes(o))st.owned.push(o);
    if(!r.ok&&r.why==="poor"){msg="Not enough points yet.";save();return render()}}
  else{st.owned.push(id)}
  if(!st.owned.includes(id))st.owned.push(id);
  delete pv[it.slot];st.eq[it.slot]=it.key;msg=`Bought ${it.name}. You are wearing it.`;save();try{Sfx.ach(2)}catch{}
  applyOutfit();applyLook();checks();updateBadge();render()}
function wear(slot,key){delete pv[slot];st.eq[slot]=key;save();msg="";applyOutfit();applyLook();if(slot==="look"&&key!=="classic")G("look");checks();render()}
// ---- the screen ----
let tab="hat",rafId=0,pv={}; // pv: items being tried on, not owned, cleared when the shop closes
const shown=slot=>pv[slot]!==undefined?pv[slot]:wearing(slot);
const preOutfit=()=>({...outfit(),...Object.fromEntries(["hat","scarf","skin","face","distro","pet"].filter(k=>pv[k]!==undefined).map(k=>[k,pv[k]]))});
function clearTry(){if(Object.keys(pv).length){pv={};applyLook()}}
function dpr(c,w,h){const k=Math.min(devicePixelRatio||1,2);c.width=w*k;c.height=h*k;c.style.width=w+"px";c.style.height=h+"px";const x=c.getContext("2d");x.setTransform(k,0,0,k,0,0);return x}
function drawMain(){const c=$("shopview");if(!c||$("shop").hidden){rafId=0;return}
  if(!c._x)c._x=dpr(c,170,200);Dig.preview(c._x,170,200,preOutfit(),performance.now());rafId=requestAnimationFrame(drawMain)}
function card(slot,key,name,cost,freeItem){
  const id=freeItem?null:slot+"_"+key,own=freeItem||has(id),on=shown(slot)===key,b=el("div","item"+(on?" on":""));
  const it=BY[id];
  if(slot==="look"){const sw=el("div","swatch");const c=it?it.c:[null,null];sw.style.background=c[dark()?1:0]||"var(--accent)";if(!it)sw.style.background="linear-gradient(135deg,#2746c7,#8ea6ff)";b.append(sw)}
  else{const cv=document.createElement("canvas"),x=dpr(cv,92,104),o=outfit();o[slot]=key;Dig.preview(x,92,104,o,0);b.append(cv)}
  b.append(el("b","",name));
  const trying=!own&&pv[slot]===key,wornNow=own&&on&&pv[slot]===undefined;
  const btn=el("button","",own?(wornNow?"Wearing":"Wear"):`Buy \u00b7 ${cost}`);btn.type="button";
  if(wornNow)btn.disabled=true;else if(!own&&points()<cost){btn.disabled=true;btn.title=`${cost-points()} more points needed`}
  btn.onclick=()=>own?wear(slot,key):buy(id);
  if(own){b.append(btn);return b}
  const tr=el("button","try"+(trying?" on":""),trying?"Trying":"Try on");tr.type="button";tr.setAttribute("aria-pressed",String(trying));
  tr.onclick=()=>tryOn(slot,key,name);
  const row=el("div","brow");row.append(tr,btn);b.append(row);return b}
function tryOn(slot,key,name){if(pv[slot]===key){delete pv[slot];msg=""}else{pv[slot]=key;msg=`Trying ${name} on. It is not yours until you buy it.`}applyLook();render()}
function render(){
  $("shoppts").textContent=`${points()} points`;
  $("shopnote").textContent=msg||`Achievements pay points: 10 for an easy one, up to 150 for the hardest. You have earned ${earned()} in total.`;
  $("shoptabs").replaceChildren(...SHOP_SLOTS.map(s=>{const b=el("button","tab"+(s.id===tab?" on":""),s.name);b.type="button";b.setAttribute("aria-pressed",String(s.id===tab));b.onclick=()=>{tab=s.id;msg="";render()};return b}));
  const s=slotOf(tab);
  $("shopitems").replaceChildren(card(tab,s.free,s.freeName,0,true),...SHOP_ITEMS.filter(x=>x.slot===tab).map(x=>card(tab,x.key,x.name,x.cost)));
  const code=$("savecode");if(code){$("codebox").hidden=!Api.on;code.value=Api.on?Api.player():""}
  if(!rafId)rafId=requestAnimationFrame(drawMain)}
function open(){pv={};show("shop");msg="";render();sync()}
function init(){
  applyOutfit();applyLook();updateBadge();
  $("shopbtn").onclick=open;$("shopback").onclick=()=>{clearTry();home()};
  $("copycode").onclick=async()=>{try{await navigator.clipboard.writeText(Api.player());$("coderes").textContent="Copied."}catch{$("savecode").select();$("coderes").textContent="Selected. Copy it."}};
  $("restorebtn").onclick=async()=>{const ok=Api.restore($("restorecode").value);if(!ok){$("coderes").textContent="That does not look like a save code.";return}
    $("coderes").textContent="Restoring…";await sync();$("coderes").textContent="Restored. Your points, items and achievements are back.";$("restorecode").value="";render()};
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",applyLook);
  sync()}
return{init,open,render,points,sync,applyLook,applyOutfit,outfit,owned,has,
  give(n){st.bonus+=n;save();updateBadge();if(!$("shop").hidden)render()},   // /test only
  giveAll(){SHOP_ITEMS.forEach(x=>{if(!st.owned.includes(x.id))st.owned.push(x.id)});save();updateBadge();checks();if(!$("shop").hidden)render()}}})();
