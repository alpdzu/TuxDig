// Achievements: definitions, unlock storage, the corner pop-up and the list screen.
// r is how hard it is, 1 (easy) to 5 (very hard). It picks the colour, and could later set the points an achievement is worth.
// test(S) works from saved days, so it also unlocks achievements for days played before this feature existed.
// Achievements with no test are unlocked by an event in the game, through Ach.grant(id).
const Ach=(()=>{
const KEY=window.TUXTEST?"tuxdig.test.ach":"tuxdig.ach",mem={};
const hits=(x,min)=>x.r.filter(y=>y.hit&&y.hit.tier>=min).length;
const ALL=[
 {id:"hello",ic:">_",n:"Hello, world",d:"Finish your first day.",r:1,test:S=>S.days.length>=1},
 {id:"crew",ic:"v1",n:"Launch crew",d:"Finish one of the first three days on the day it opens.",r:2,test:S=>S.days.some(x=>x.d<=2&&x.on)},
 {id:"sigint",ic:"^C",n:"SIGINT",d:"Skip a prompt with the Skip button.",r:1},
 {id:"typo",ic:"!!",n:"Did you mean",d:"Accept a spelling suggestion.",r:1},
 {id:"panic",ic:"0 m",n:"Kernel panic",d:"Finish a day without a single correct answer.",r:1,test:S=>S.days.some(x=>x.m===0)},
 {id:"notfound",ic:"404",n:"Command not found",d:"Try five wrong answers on one prompt.",r:2},
 {id:"cat",ic:"cat",n:"Show and tell",d:"Copy your result to share it.",r:1},
 {id:"pr",ic:"PR",n:"Contributor",d:"Send a suggested answer from the menu.",r:2},
 {id:"aurora",ic:"~~",n:"Northern lights",d:"See the aurora light up the night sky while you dig. It only shows up now and then.",r:4},
 {id:"night",ic:"zZ",n:"Night shift",d:"Answer a prompt between 2 and 5 am, your time.",r:2},
 {id:"stable",ic:"LTS",n:"Stable branch",d:"Finish a day using only preinstalled answers.",r:2,test:S=>S.days.some(x=>x.r.every(y=>y.hit&&y.hit.tier===0))},
 {id:"aur",ic:"AUR",n:"AUR regular",d:"Find an answer from the AUR tier.",r:3,test:S=>S.st.rare&&S.st.rare.tier>=2},
 {id:"src",ic:"./",n:"Built from source",d:"Find an answer from the built-from-source tier.",r:4,test:S=>S.st.rare&&S.st.rare.tier>=3},
 {id:"ml",ic:"ML",n:"Lost in a mailing list",d:"Find an answer from the lost-in-a-mailing-list tier.",r:5,test:S=>S.st.rare&&S.st.rare.tier>=4},
 {id:"diver",ic:"3x",n:"Source diver",d:"Find three built-from-source or deeper answers in one day.",r:4,test:S=>S.days.some(x=>hits(x,3)>=3)},
 {id:"fast",ic:"<3s",n:"Zero latency",d:"Give a correct answer within 3 seconds of the prompt appearing.",r:3},
 {id:"buzzer",ic:"1s",n:"Last-second commit",d:"Give a correct answer with less than one second left.",r:3},
 {id:"daily",ic:"220",n:"Daily driver",d:"Dig 220 m or more in one day.",r:2,test:S=>S.days.some(x=>x.m>=220)},
 {id:"compile",ic:"350",n:"Compiles for fun",d:"Dig 350 m or more in one day.",r:3,test:S=>S.days.some(x=>x.m>=350)},
 {id:"maint",ic:"500",n:"Kernel maintainer",d:"Dig 500 m or more in one day.",r:4,test:S=>S.days.some(x=>x.m>=500)},
 {id:"bedrock",ic:"700",n:"Bedrock",d:"Dig all 700 m in a single day.",r:5,test:S=>S.days.some(x=>x.m>=700)},
 {id:"up3",ic:"3d",n:"Uptime: 3 days",d:"Finish three days in a row, each on its own day.",r:2,test:S=>S.st.bestRun>=3},
 {id:"up7",ic:"7d",n:"Uptime: 7 days",d:"Finish seven days in a row, each on its own day.",r:3,test:S=>S.st.bestRun>=7},
 {id:"up14",ic:"14d",n:"Uptime: 14 days",d:"Finish fourteen days in a row, each on its own day.",r:4,test:S=>S.st.bestRun>=14},
 {id:"rolling",ic:"7",n:"Rolling release",d:"Finish 7 days in total.",r:2,test:S=>S.days.length>=7},
 {id:"lts",ic:"14",n:"Long term support",d:"Finish 14 days in total.",r:4,test:S=>S.days.length>=14},
 {id:"archive",ic:"tar",n:"Archivist",d:"Finish three days after their release day.",r:2,test:S=>S.days.filter(x=>!x.on).length>=3},
 {id:"core",ic:"1k",n:"Core sample",d:"Dig 1,000 m in total.",r:3,test:S=>S.st.totalM>=1000},
 {id:"mantle",ic:"3k",n:"Mantle",d:"Dig 3,000 m in total.",r:4,test:S=>S.st.totalM>=3000},
 {id:"clean",ic:"7/7",n:"Clean sweep",d:"Answer all seven prompts of a day.",r:2,test:S=>S.days.some(x=>x.r.every(y=>y.hit))},
 {id:"nopre",ic:"+1",n:"Nothing preinstalled",d:"Finish a day where every answer is from the repos tier or deeper.",r:3,test:S=>S.days.some(x=>x.r.every(y=>y.hit&&y.hit.tier>=1))},
 {id:"mixed",ic:"1-5",n:"Full stack",d:"Find an answer from every rarity tier in a single day.",r:4,test:S=>S.days.some(x=>[0,1,2,3,4].every(t=>x.r.some(y=>y.hit&&y.hit.tier===t)))},
 {id:"twoml",ic:"2x",n:"Double mailing list",d:"Find two lost-in-a-mailing-list answers in one day.",r:5,test:S=>S.days.some(x=>hits(x,4)>=2)},
 {id:"opener",ic:"1st",n:"Opening move",d:"Start a day with a built-from-source answer or deeper.",r:4,test:S=>S.days.some(x=>x.r[0]&&x.r[0].hit&&x.r[0].hit.tier>=3)},
 {id:"boss",ic:"7th",n:"Final boss",d:"End a day with a built-from-source answer or deeper.",r:3,test:S=>S.days.some(x=>{const l=x.r[x.r.length-1];return l&&l.hit&&l.hit.tier>=3})},
 {id:"ten",ic:"10",n:"Double digits",d:"Finish 10 days in total.",r:3,test:S=>S.days.length>=10},
 {id:"all",ic:"all",n:"Completionist",d:"Finish every day that exists.",r:5,test:S=>S.days.length>=DAYS.length},
 {id:"up21",ic:"21d",n:"Uptime: 21 days",d:"Finish twenty-one days in a row, each on its own day.",r:5,test:S=>S.st.bestRun>=21},
 {id:"tect",ic:"6k",n:"Tectonic",d:"Dig 6,000 m in total.",r:5,test:S=>S.st.totalM>=6000},
 {id:"weekend",ic:"Sat",n:"Weekend warrior",d:"Finish a Saturday and a Sunday, each on its own day.",r:2,test:S=>{const w=new Set(S.days.filter(x=>x.on).map(x=>new Date(FIRST+x.d*864e5).getUTCDay()));return w.has(6)&&w.has(0)}},
 {id:"xmas",ic:"12/25",n:"Ho ho ho",d:"Finish the day on 25 December.",r:2,test:S=>S.days.some(x=>x.on&&new Date(FIRST+x.d*864e5).toISOString().slice(5,10)==="12-25")},
 {id:"newyear",ic:"1/1",n:"New year, new kernel",d:"Finish the day on 1 January.",r:2,test:S=>S.days.some(x=>x.on&&new Date(FIRST+x.d*864e5).toISOString().slice(5,10)==="01-01")},
 {id:"early",ic:"am",n:"Early bird",d:"Answer a prompt between 5 and 8 am, your time.",r:2},
 {id:"img",ic:"png",n:"Screenshot",d:"Save or share your result as an image.",r:1},
 {id:"fb",ic:"#1",n:"Issue opened",d:"Send feedback from the menu.",r:2},
 // weather and sky
 {id:"sunrise",ic:"am",n:"Early light",d:"Dig while the sun is coming up.",r:2},
 {id:"sunset",ic:"pm",n:"Golden hour",d:"Dig while the sun is going down.",r:2},
 {id:"rain",ic:"~~",n:"Rainy day",d:"Dig in the rain.",r:1},
 {id:"blizzard",ic:"***",n:"Whiteout",d:"Dig through a blizzard.",r:3},
 {id:"fullmoon",ic:"O",n:"Full moon",d:"Dig under a full moon.",r:2},
 {id:"newmoon",ic:"\u25cf",n:"Dark of the moon",d:"Dig on a night with a new moon.",r:2},
 {id:"phases",ic:"8",n:"Moon watcher",d:"See all eight phases of the moon while you dig.",r:4},
 {id:"forecast",ic:"4+4",n:"Weather report",d:"See sunshine, sunrise, sunset and night, and snow, rain, a blizzard and clear skies.",r:5},
 // the penguin under pressure
 {id:"tap",ic:"tap",n:"Watching the clock",d:"Give a correct answer once your penguin has started tapping his foot.",r:1},
 {id:"sweat",ic:"..",n:"Sweaty palms",d:"Give a correct answer while your penguin is sweating.",r:2},
 {id:"calm",ic:"!!",n:"Do not panic",d:"Give a correct answer while your penguin is panicking.",r:3},
 // hard mode
 {id:"h1",ic:"15s",n:"Pressure",d:"Finish a day in hard mode.",r:3,test:S=>S.hard.days.length>=1},
 {id:"h2",ic:"HD",n:"Under the gun",d:"Dig 200 m or more in one hard mode day.",r:3,test:S=>S.hard.days.some(x=>x.m>=200)},
 {id:"h3",ic:"HD+",n:"Compiled under pressure",d:"Dig 350 m or more in one hard mode day.",r:4,test:S=>S.hard.days.some(x=>x.m>=350)},
 {id:"h4",ic:"7/7",n:"Hard sweep",d:"Answer all seven prompts of a hard mode day.",r:4,test:S=>S.hard.days.some(x=>x.r.every(y=>y.hit))},
 {id:"h5",ic:"./",n:"Deep under pressure",d:"Find a built-from-source answer or deeper in hard mode.",r:4,test:S=>S.hard.days.some(x=>hits(x,3)>=1)},
 {id:"h6",ic:"x5",n:"Hardcore",d:"Finish 5 hard mode days.",r:4,test:S=>S.hard.days.length>=5},
 {id:"h7",ic:"3d",n:"Iron penguin",d:"Finish three hard mode days in a row, each on its own day.",r:5,test:S=>S.hard.st.bestRun>=3},
 // the shop and the look of the game
 {id:"buy1",ic:"$",n:"First purchase",d:"Buy something in the shop.",r:1},
 {id:"own5",ic:"5",n:"Fashionista",d:"Own 5 shop items.",r:2},
 {id:"own15",ic:"15",n:"Walk-in wardrobe",d:"Own 15 shop items.",r:3},
 {id:"hats",ic:"^",n:"Hat collector",d:"Own every hat in the shop.",r:4},
 {id:"dress",ic:"fit",n:"Dressed up",d:"Wear a hat, a scarf, a colour and something on your face at once.",r:2},
 {id:"hopper",ic:"5x",n:"Distro hopper",d:"Own five distro skins.",r:3},
 {id:"placed",ranked:true,ic:"#1",n:"Placed",d:"Finish your placement days in Ranked and get a rating.",r:3},
 {id:"rdiv",ranked:true,ic:"#",n:"Root access",d:"Reach the Root division in Ranked.",r:4},
 {id:"rkernel",ranked:true,ic:"[K]",n:"Kernel division",d:"Reach the Kernel division in Ranked.",r:6},
 {id:"zoo",ic:"3x",n:"Zoo keeper",d:"Own three pets.",r:3},
 {id:"spend",ic:"1k",n:"Big spender",d:"Spend 1,000 points in the shop.",r:3},
 {id:"look",ic:"UI",n:"Interior design",d:"Change the look of the menu in the shop.",r:1},
 {id:"theme",ic:"Aa",n:"Light switch",d:"Switch the theme from the menu.",r:1},
 {id:"top",ic:"10%",n:"Top of the tree",d:"Land in the top 10% on a day with at least 10 players.",r:4},
 {id:"slash",ic:"/",n:"Forward slash",d:"You found a secret.",r:3,secret:true},
 // secrets: they have their own part of the list and only show a hint until you find them
 {id:"sudorm",ic:"#",n:"Scorched earth",d:"You ran a command as root that nobody should ever run.",r:4,secret:true,hint:"Take the highest permissions there are, then tidy up the very top of the file system. Everything in it. Type it as a command."},
 {id:"vimq",ic:":q",n:"Trapped in Vim",d:"You tried to leave Vim.",r:2,secret:true,hint:"Every Vim user remembers the first time they could not get out. Try to get out."},
 {id:"arch",ic:"btw",n:"By the way",d:"You told everyone what you run.",r:2,secret:true,hint:"Let everyone know which distro you use, and do not forget to mention it. Say it as a full sentence."},
 {id:"konami",ic:"30",n:"Thirty lives",d:"You entered a famous cheat code.",r:3,secret:true,hint:"A legendary cheat code from the 1980s. Use your keyboard while you play."},
 {id:"sl",ic:"sl",n:"Choo choo",d:"You mistyped a command and a train came through.",r:2,secret:true,hint:"A famous typo of one of the most common commands. Somebody put a train inside it on purpose."},
 {id:"fetch",ic:"~$",n:"Show off your setup",d:"You printed your system info with a logo.",r:2,secret:true,hint:"One word prints a logo and your specs, and Linux users love to share the screenshot."},
 {id:"fork",ic:":()",n:"Fork bomb",d:"You ran the most famous one-liner that crashes a computer.",r:4,secret:true,hint:"A short string of punctuation that copies itself until the machine gives up. Type it exactly."},
 {id:"sandwich",ic:"BLT",n:"Sudo sandwich",d:"You got a sandwich by asking with the right permissions.",r:2,secret:true,hint:"A famous web comic: asking for lunch only works if you have the right permissions."},
 {id:"exit",ic:"^D",n:"No exit",d:"You tried to close the shell and it said no.",r:1,secret:true,hint:"Politely ask the shell to close. Just one word. It will not let you go."},
 {id:"honk",ic:"10x",n:"Honk honk",d:"You poked the penguin ten times.",r:2,secret:true,hint:"Give the penguin some attention. A lot of it, in quick succession."},
 {id:"sex",ic:"18+",n:"Touch grass",d:"You typed the one word Linux users were never supposed to say.",r:2,secret:true,hint:"The thing the internet says Linux users never get. One short word."},
 {id:"rude",ic:"#@!",n:"You kiss your mother with that mouth?",d:"You said something rude.",r:1,secret:true,hint:"Wash your mouth out. Say something you would never say in front of your mother."},
 {id:"reboot",ic:"0%",n:"Off and on again",d:"The kernel gave up and you brought it back.",r:3,secret:true,hint:"Make the system give up completely: say what happens when a kernel cannot go on. Then wait, or reload the page."},
 {id:"trophy",ic:"\u2605",n:"Trophy case",d:"Unlock 10 other achievements.",r:3}
];
const DEFS=ALL.filter(a=>!a.ranked||window.TUXRANKED); // the ranked achievements only exist on the /ranked preview for now
const PTS_R=[0,10,20,40,75,150],pts=x=>PTS_R[x.r]||0; // what an achievement is worth in the shop
const BY=Object.fromEntries(DEFS.map(a=>[a.id,a]));
function load(){try{return JSON.parse(localStorage.getItem(KEY))||mem.v||{}}catch{return mem.v||{}}}
function put(v){mem.v=v;try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function icon(a){const i=el("div","ico",a.ic);i.setAttribute("aria-hidden","true");return i}
function toast(a){
  const box=document.getElementById("toasts");if(!box)return;
  const t=el("div","toast"),txt=el("div"),eb=el("small","","Achievement unlocked");
  t.style.setProperty("--rc",`var(--t${a.r})`);t.classList.add("on");t.setAttribute("role","status");
  txt.append(eb,el("b","",a.n),el("p","",a.d));t.append(icon(a),txt);
  const gone=()=>{t.classList.add("out");setTimeout(()=>t.remove(),350)};
  t.onclick=gone;box.append(t);setTimeout(gone,6500);
  try{Sfx.ach(a.r)}catch{}}
let queue=[],busy=false,hook=null;
function summary(n){ // a long queue becomes one line instead of a wall of cards
  toast({ic:"+"+n,r:3,n:`${n} more achievements`,d:"They are all on the Achievements page."})}
function pump(){ // never over a question while the clock runs, and only as many as fit
  if(busy||!queue.length)return;
  const box=document.getElementById("toasts"),room=innerWidth<880||document.body.classList.contains("playing")?1:3;
  if(document.body.classList.contains("asking")||(box&&box.childElementCount>=room)){busy=true;setTimeout(()=>{busy=false;pump()},500);return}
  busy=true;if(queue.length>4){const n=queue.length;queue=[];summary(n)}else toast(queue.shift());
  setTimeout(()=>{busy=false;pump()},700)}
function unlock(id){
  const a=BY[id],v=load();if(!a||v[id])return false;
  v[id]=Date.now();put(v);queue.push(a);pump();if(hook)try{hook(id)}catch{}return true}
function grant(id){const x=unlock(id);if(x)sweep();return x}
function sweep(){const v=load();if(!v.trophy&&Object.keys(v).length>=10)unlock("trophy")}
function check(S){let any=false;const v=load();for(const a of DEFS)if(a.test&&!v[a.id]){try{if(a.test(S))any=unlock(a.id)||any}catch{}}sweep();return any}
const count=()=>{const v=load();return DEFS.filter(a=>v[a.id]).length};
function render(grid,fill,label){
  const v=load(),n=count();
  const card=a=>{
    const on=!!v[a.id],c=el("div","ach"+(on?" on":"")),txt=el("div");
    c.style.setProperty("--rc",`var(--t${a.r})`);
    const st=on?"Unlocked "+new Date(v[a.id]).toLocaleDateString([],{day:"numeric",month:"short",year:"numeric"}):"Locked";
    const hide=a.secret&&!on;
    txt.append(el("b","",hide?"Secret achievement":a.n),el("p","",hide?(a.hint||"Keep exploring."):a.d),el("small","",st+" \u00b7 "+pts(a)+" pts"));
    c.append(icon(hide?{ic:"?"}:a),txt);return c};
  const sec=DEFS.filter(a=>a.secret);
  grid.replaceChildren(...DEFS.filter(a=>!a.secret).map(card),el("h3","achsec",`Secrets \u00b7 ${sec.filter(a=>v[a.id]).length} of ${sec.length}`),...sec.map(card));
  fill.style.width=Math.round(100*n/DEFS.length)+"%";label.textContent=`${n} of ${DEFS.length}`}
const has=id=>!!load()[id],ids=()=>Object.keys(load()).filter(k=>BY[k]);
function merge(list){const v=load();let n=0;for(const id of list)if(BY[id]&&!v[id]){v[id]=Date.now();n++}if(n)put(v);return n}
return{DEFS,grant,check,count,total:DEFS.length,render,pts,has,ids,merge,PTS_R,onunlock:f=>{hook=f}}})();
