// What the shop sells. Prices are in points, and an achievement is worth 10 to 150 points by its rating.
// The same ids and prices are in setup.sql (run /home/claude/work/make_sql.js after changing this file), so the server can check every purchase.
// slot, then the default that everyone owns for free
const SHOP_SLOTS=[
 {id:"hat",name:"Hats",free:"hardhat",freeName:"Hard hat"},
 {id:"scarf",name:"Scarves",free:"red",freeName:"Red scarf"},
 {id:"skin",name:"Colours",free:"default",freeName:"Classic blue"},
 {id:"face",name:"Face",free:"none",freeName:"Nothing"},
 {id:"look",name:"Menu looks",free:"classic",freeName:"Classic"}];
const SHOP_ITEMS=[
 {slot:"hat",key:"beanie",name:"Beanie",cost:60},{slot:"hat",key:"party",name:"Party hat",cost:80},{slot:"hat",key:"santa",name:"Santa hat",cost:100},
 {slot:"hat",key:"chef",name:"Chef hat",cost:110},{slot:"hat",key:"cowboy",name:"Cowboy hat",cost:140},{slot:"hat",key:"propeller",name:"Propeller cap",cost:160},
 {slot:"hat",key:"tophat",name:"Top hat",cost:200},{slot:"hat",key:"wizard",name:"Wizard hat",cost:260},{slot:"hat",key:"crown",name:"Crown",cost:400},
 {slot:"scarf",key:"blue",name:"Blue scarf",cost:30},{slot:"scarf",key:"green",name:"Green scarf",cost:30},{slot:"scarf",key:"yellow",name:"Yellow scarf",cost:30},
 {slot:"scarf",key:"purple",name:"Purple scarf",cost:50},{slot:"scarf",key:"candy",name:"Candy cane scarf",cost:120},{slot:"scarf",key:"rainbow",name:"Rainbow scarf",cost:220},
 {slot:"skin",key:"arctic",name:"Arctic",cost:80},{slot:"skin",key:"mint",name:"Mint",cost:100},{slot:"skin",key:"rose",name:"Rose",cost:100},
 {slot:"skin",key:"shadow",name:"Shadow",cost:140},{slot:"skin",key:"ember",name:"Ember",cost:180},{slot:"skin",key:"golden",name:"Golden",cost:300},
 {slot:"face",key:"mustache",name:"Moustache",cost:70},{slot:"face",key:"sunglasses",name:"Sunglasses",cost:100},{slot:"face",key:"goggles",name:"Goggles",cost:120},
 {slot:"face",key:"monocle",name:"Monocle",cost:150},{slot:"face",key:"headphones",name:"Headphones",cost:160},
 {slot:"look",key:"forest",name:"Forest",cost:100,c:["#1e7a45","#6fd69a"]},{slot:"look",key:"ocean",name:"Ocean",cost:100,c:["#0e7490","#5ad1e8"]},
 {slot:"look",key:"sakura",name:"Sakura",cost:100,c:["#c2377a","#ff9cc8"]},{slot:"look",key:"amber",name:"Amber",cost:100,c:["#b45309","#ffb454"]},
 {slot:"look",key:"terminal",name:"Terminal",cost:160,c:["#0a7a2f","#5dff8a"]}
].map(x=>({...x,id:x.slot+"_"+x.key}));
