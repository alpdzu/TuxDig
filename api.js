// Small online database (Supabase) for the leaderboard and answer suggestions.
// Every call fails quietly: the game works the same without it. Leave the keys in config.js empty to turn it off.
const Api=(()=>{
  const C=window.DEEPROOT||{},url=String(C.supabaseUrl||"").replace(/\/+$/,""),key=String(C.supabaseKey||"");
  const on=!!(url&&key)&&!window.TUXTEST; // the /test page never sends scores or suggestions
  let pid=null;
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
  return{on,
    submitScore:(day,meters)=>on?rpc("submit_score",{p_player:player(),p_day:day,p_meters:meters}).catch(()=>{}):Promise.resolve(),
    dayRank:(day,meters)=>on?rpc("day_rank",{p_day:day,p_meters:meters}).then(row).catch(()=>null):Promise.resolve(null),
    overallRank:()=>on?rpc("overall_rank",{p_player:player()}).then(row).catch(()=>null):Promise.resolve(null),
    feedback:(kind,msg)=>window.TUXTEST?Promise.resolve(true):on?rpc("submit_feedback",{p_kind:kind,p_msg:msg,p_player:player()}).then(()=>true).catch(()=>false):Promise.resolve(false),
    suggest:(day,q,answer)=>on?rpc("submit_suggestion",{p_day:day,p_q:q,p_answer:answer,p_player:player()}).then(()=>true).catch(()=>false):Promise.resolve(false)}})();
