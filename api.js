// Small online database (Supabase) for the leaderboard, answer suggestions, feedback, answer rarity and the points shop.
// Every call fails quietly: the game works the same without it. Leave the keys in config.js empty to turn it off.
// The /test page (window.TUXTEST) never sends scores, suggestions, plays or purchases.
const Api=(()=>{
  const C=window.DEEPROOT||{},url=String(C.supabaseUrl||"").replace(/\/+$/,""),key=String(C.supabaseKey||"");
  const T=!!window.TUXTEST,on=!!(url&&key)&&!T;
  let pid=null;
  const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function player(){
    if(pid)return pid;
    try{pid=localStorage.getItem("tuxdig.player")}catch{}
    if(!pid){
      pid=(crypto.randomUUID&&crypto.randomUUID())||"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:r&3|8).toString(16)});
      try{localStorage.setItem("tuxdig.player",pid)}catch{}}
    return pid}
  async function rpc(name,body){
    const r=await fetch(url+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body)});
    if(!r.ok)throw new Error("rpc "+name+" "+r.status);
    const t=await r.text();return t?JSON.parse(t):null}
  const row=r=>{const x=Array.isArray(r)?r[0]:r;return x?{total:Number(x.total),better:Number(x.better)}:null};
  const quiet=f=>f.catch(()=>null);
  // The owner calls (/test only). They need the owner password, which is checked on the server.
  const admin=(fn,k)=>url&&key?rpc(fn,{p_key:k}):Promise.resolve(null);
  return{on,
    player,restore(code){code=String(code||"").trim().toLowerCase();if(!UUID.test(code))return false;try{localStorage.setItem("tuxdig.player",code)}catch{return false}pid=code;return true},
    submitScore:(day,meters,mode)=>on?rpc("submit_score",{p_player:player(),p_day:day,p_meters:meters,p_mode:mode||"normal"}).catch(()=>{}):Promise.resolve(),
    dayRank:(day,meters,mode)=>on?rpc("day_rank",{p_day:day,p_meters:meters,p_mode:mode||"normal"}).then(row).catch(()=>null):Promise.resolve(null),
    overallRank:mode=>on?rpc("overall_rank",{p_player:player(),p_mode:mode||"normal"}).then(row).catch(()=>null):Promise.resolve(null),
    suggest:(day,q,answer)=>on?rpc("submit_suggestion",{p_day:day,p_q:q,p_answer:answer,p_player:player()}).then(()=>true).catch(()=>false):Promise.resolve(false),
    feedback:(kind,msg)=>T?Promise.resolve(true):on?rpc("submit_feedback",{p_kind:kind,p_msg:msg,p_player:player()}).then(()=>true).catch(()=>false):Promise.resolve(false),
    // how rare an answer is among real players
    recordPlay:(day,qi,mode,answer,tier)=>on?quiet(rpc("record_play",{p_player:player(),p_day:day,p_qi:qi,p_mode:mode||"normal",p_answer:answer||null,p_tier:tier})):Promise.resolve(null),
    share:(day,qi,answer)=>on?quiet(rpc("answer_share",{p_day:day,p_qi:qi,p_answer:answer||""}).then(row2)):Promise.resolve(null),
    // the points shop
    wallet:()=>on?quiet(rpc("wallet",{p_player:player()})):Promise.resolve(null),
    claim:ids=>on?quiet(rpc("claim_achievements",{p_player:player(),p_ids:ids})):Promise.resolve(null),
    buy:item=>on?quiet(rpc("buy_item",{p_player:player(),p_item:item})):Promise.resolve(null),
    admin:{login:k=>admin("admin_login",k).then(r=>r,()=>null),feedback:k=>admin("admin_feedback",k),suggestions:k=>admin("admin_suggestions",k),rarity:k=>admin("admin_rarity",k)}};
  function row2(r){const x=Array.isArray(r)?r[0]:r;return x?{total:Number(x.total),found:Number(x.found)}:null}
})();
