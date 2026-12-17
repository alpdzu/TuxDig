// What the shop sells. Prices are in points, and an achievement is worth 10 to 150 points by its rating.
// The same ids and prices are in setup.sql (run /home/claude/work/make_sql.js after changing this file), so the server can check every purchase.
// slot, then the default that everyone owns for free
const SHOP_SLOTS=[
 {id:"hat",name:"Hats",free:"hardhat",freeName:"Hard hat"},
 {id:"scarf",name:"Scarves",free:"red",freeName:"Red scarf"},
 {id:"skin",name:"Colours",free:"default",freeName:"Classic blue"},
 {id:"face",name:"Face",free:"none",freeName:"Nothing"},
 {id:"look",name:"Menu looks",free:"classic",freeName:"Classic"},
 {id:"distro",name:"Distro skins",free:"none",freeName:"No badge"},
 {id:"pet",name:"Pets",free:"none",freeName:"No pet"}];
const SHOP_ITEMS=[
 {slot:"hat",key:"beanie",name:"Beanie",cost:75},{slot:"hat",key:"party",name:"Party hat",cost:100},{slot:"hat",key:"bunny",name:"Bunny ears",cost:125},
 {slot:"hat",key:"santa",name:"Santa hat",cost:125},{slot:"hat",key:"chef",name:"Chef hat",cost:140},{slot:"hat",key:"flowers",name:"Flower crown",cost:160},
 {slot:"hat",key:"cowboy",name:"Cowboy hat",cost:175},{slot:"hat",key:"graduation",name:"Graduation cap",cost:175},{slot:"hat",key:"propeller",name:"Propeller cap",cost:200},
 {slot:"hat",key:"viking",name:"Viking helmet",cost:225},{slot:"hat",key:"pirate",name:"Pirate hat",cost:250},{slot:"hat",key:"tophat",name:"Top hat",cost:250},
 {slot:"hat",key:"wizard",name:"Wizard hat",cost:325},{slot:"hat",key:"crown",name:"Crown",cost:500},
 {slot:"scarf",key:"blue",name:"Blue scarf",cost:40},{slot:"scarf",key:"green",name:"Green scarf",cost:40},{slot:"scarf",key:"yellow",name:"Yellow scarf",cost:40},
 {slot:"scarf",key:"orange",name:"Orange scarf",cost:40},{slot:"scarf",key:"pink",name:"Pink scarf",cost:40},{slot:"scarf",key:"teal",name:"Teal scarf",cost:40},
 {slot:"scarf",key:"purple",name:"Purple scarf",cost:65},{slot:"scarf",key:"black",name:"Black scarf",cost:65},{slot:"scarf",key:"sea",name:"Sea stripes",cost:100},
 {slot:"scarf",key:"tuxedo",name:"Tuxedo stripes",cost:100},{slot:"scarf",key:"candy",name:"Candy cane scarf",cost:150},{slot:"scarf",key:"sunset",name:"Sunset scarf",cost:190},
 {slot:"scarf",key:"rainbow",name:"Rainbow scarf",cost:275},
 {slot:"skin",key:"arctic",name:"Arctic",cost:100},{slot:"skin",key:"mint",name:"Mint",cost:125},{slot:"skin",key:"rose",name:"Rose",cost:125},
 {slot:"skin",key:"lavender",name:"Lavender",cost:125},{slot:"skin",key:"coral",name:"Coral",cost:125},{slot:"skin",key:"lime",name:"Lime",cost:125},
 {slot:"skin",key:"snow",name:"Snow",cost:150},{slot:"skin",key:"shadow",name:"Shadow",cost:175},{slot:"skin",key:"midnight",name:"Midnight",cost:200},
 {slot:"skin",key:"ember",name:"Ember",cost:225},{slot:"skin",key:"cyber",name:"Cyber",cost:275},{slot:"skin",key:"golden",name:"Golden",cost:375},
 {slot:"face",key:"freckles",name:"Freckles",cost:60},{slot:"face",key:"mustache",name:"Moustache",cost:90},{slot:"face",key:"eyepatch",name:"Eyepatch",cost:100},
 {slot:"face",key:"sunglasses",name:"Sunglasses",cost:125},{slot:"face",key:"nerd",name:"Round glasses",cost:130},{slot:"face",key:"goggles",name:"Goggles",cost:150},
 {slot:"face",key:"hearts",name:"Heart glasses",cost:150},{slot:"face",key:"glasses3d",name:"3D glasses",cost:175},{slot:"face",key:"monocle",name:"Monocle",cost:190},
 {slot:"face",key:"headphones",name:"Headphones",cost:200},
 {slot:"look",key:"forest",name:"Forest",cost:125,c:["#1e7a45","#6fd69a"]},{slot:"look",key:"ocean",name:"Ocean",cost:125,c:["#0e7490","#5ad1e8"]},
 {slot:"look",key:"sakura",name:"Sakura",cost:125,c:["#c2377a","#ff9cc8"]},{slot:"look",key:"amber",name:"Amber",cost:125,c:["#b45309","#ffb454"]},
 {slot:"look",key:"violet",name:"Violet",cost:125,c:["#6d3fc9","#b79cff"]},{slot:"look",key:"crimson",name:"Crimson",cost:125,c:["#b8242f","#ff8a90"]},
 {slot:"look",key:"lagoon",name:"Lagoon",cost:125,c:["#0f766e","#5eead4"]},{slot:"look",key:"slate",name:"Slate",cost:125,c:["#333a4a","#cfd6e6"]},
 {slot:"look",key:"gold",name:"Gold",cost:200,c:["#9a6b00","#ffd25a"]},{slot:"look",key:"terminal",name:"Terminal",cost:200,c:["#0a7a2f","#5dff8a"]},
 // distro skins: a badge on the penguin's chest, and the menu takes the distro's colour while the menu look is Classic
 {slot:"distro",key:"ubuntu",name:"Ubuntu",cost:150,c:["#c7401a","#ff8a5c"]},{slot:"distro",key:"debian",name:"Debian",cost:150,c:["#a80030","#ff7a9c"]},
 {slot:"distro",key:"arch",name:"Arch",cost:150,c:["#0f6fa3","#5cc0f2"]},{slot:"distro",key:"fedora",name:"Fedora",cost:150,c:["#2b5aa0","#7fb0ee"]},
 {slot:"distro",key:"mint",name:"Mint",cost:150,c:["#4a8a14","#9be25a"]},{slot:"distro",key:"suse",name:"openSUSE",cost:150,c:["#4c8a0e","#9ae04a"]},
 {slot:"distro",key:"manjaro",name:"Manjaro",cost:150,c:["#1f8f45","#5be08a"]},{slot:"distro",key:"gentoo",name:"Gentoo",cost:200,c:["#54487a","#b4a7e6"]},
 {slot:"distro",key:"nixos",name:"NixOS",cost:200,c:["#3b64a8","#8fb8ee"]},{slot:"distro",key:"kali",name:"Kali",cost:200,c:["#1f55c4","#7aa2ff"]},
 // pets stand next to the penguin whenever he is not digging
 {slot:"pet",key:"duck",name:"Rubber duck",cost:120},{slot:"pet",key:"chick",name:"Baby penguin",cost:120},{slot:"pet",key:"seal",name:"Seal pup",cost:150},
 {slot:"pet",key:"cat",name:"Cat",cost:150},{slot:"pet",key:"robot",name:"Robot",cost:200}
].map(x=>({...x,id:x.slot+"_"+x.key}));
