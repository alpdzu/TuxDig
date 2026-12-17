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
    // ranked rating, rank and top 10. The /test page gets made-up numbers so the page can be looked at.
    ranked:mode=>T?Promise.resolve(demo()):on?quiet(rpc("ranked_status",{p_player:player(),p_mode:mode||"normal"})):Promise.resolve(null),
    // the points shop
    wallet:()=>on?quiet(rpc("wallet",{p_player:player()})):Promise.resolve(null),
    claim:ids=>on?quiet(rpc("claim_achievements",{p_player:player(),p_ids:ids})):Promise.resolve(null),
    buy:item=>on?quiet(rpc("buy_item",{p_player:player(),p_item:item})):Promise.resolve(null),
    admin:{login:k=>admin("admin_login",k).then(r=>r,()=>null),feedback:k=>admin("admin_feedback",k),suggestions:k=>admin("admin_suggestions",k),rarity:k=>admin("admin_rarity",k)}};
  function demo(){const r=window.TUXFAKE_RATING!=null?Number(window.TUXFAKE_RATING):1130,top=[1420,1385,1340,1290,1255,1210,1180,1150,1131,1120].map((x,i)=>({pos:i+1,rating:x,days:20-i,me:false}));
    return{days:9,rating:r,pos:7,total:48,demo:true,recent:[{day:8,delta:14},{day:7,delta:-6},{day:6,delta:22},{day:5,delta:3},{day:4,delta:-12},{day:3,delta:9},{day:2,delta:0}],top}}
  function row2(r){const x=Array.isArray(r)?r[0]:r;return x?{total:Number(x.total),found:Number(x.found)}:null}
})();
