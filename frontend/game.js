const IMG={cabin:"cabin.jpg",forest:"forest.jpg",woods:"woods.jpg",inside:"inside.jpg",hero:"hero.jpg",sprite:"sprite.png"};
const $=i=>document.getElementById(i);
const IT={snow:["❄️","Snow"],wood:["🪵","Wood"],water:["💧","Water"],berries:["🍓","Berries"],mushroom:["🍄","Mushroom"],fish:["🐟","Fish"],herb:["🌿","Herb"],jam:["🍯","Berry jam"],soup:["🍲","Mushroom soup"],grill:["🍣","Grilled fish"],tea:["🍵","Herbal tea"],medicine:["💊","Medicine"]};
const C=k=>S.cnt[k],I=k=>S.inv[k];
const DAYS=[
 {h:"Day 1: Melt snow",p:"Learn the cabin routine: snow to water, fire for warmth, berries for food.",req:[
  ["Melt snow twice at the fireplace",()=>C("melt")>=2,()=>Math.min(2,C("melt"))+"/2"],
  ["Add a log to the fire",()=>C("fire")>=1,()=>Math.min(1,C("fire"))+"/1"],
  ["Pick berries once",()=>C("berry")>=1,()=>Math.min(1,C("berry"))+"/1"],
  ["Store a berry in the fridge",()=>(S.box.fridge.berries||0)>=1,()=>Math.min(1,S.box.fridge.berries||0)+"/1"]]},
 {h:"Day 2: Wood and water",p:"The cold is getting worse. Stock up on firewood and keep the fire burning.",req:[
  ["Chop wood 3 times",()=>C("chop")>=3,()=>Math.min(3,C("chop"))+"/3"],
  ["Store 3 wood in the cupboard",()=>(S.box.cupboard.wood||0)>=3,()=>Math.min(3,S.box.cupboard.wood||0)+"/3"],
  ["Keep 2 water in your pack",()=>I("water")>=2,()=>Math.min(2,I("water"))+"/2"],
  ["Add 2 logs to the fire",()=>C("fire")>=2,()=>Math.min(2,C("fire"))+"/2"]]},
 {h:"Day 3: Blankets and cleaning",p:"The nights are freezing. Find the old blankets, wash them, dry them on a wooden stand, and clean the cabin.",req:[
  ["Solve the puzzles and find 2 blankets",()=>S.d3.found.length>=2,()=>S.d3.found.length+"/2"],
  ["Wash the blankets at the fireplace (2 water)",()=>S.d3.washed,()=>+S.d3.washed+"/1"],
  ["Build a wooden stand (4 wood)",()=>S.d3.stand,()=>+S.d3.stand+"/1"],
  ["Squeeze the blankets dry 3 times",()=>S.d3.sq>=3,()=>S.d3.sq+"/3"],
  ["Sweep 3 places in the cabin",()=>S.d3.swept.length>=3,()=>S.d3.swept.length+"/3"]]},
 {h:"Day 4: Food is running low",p:"The berries won’t last. Unlock recipes from the old recipe book in the kitchen, forage mushrooms and fish, cook, and store food in the fridge.",req:[
  ["Unlock 3 recipes (pipe puzzles)",()=>Object.keys(S.d4.rec).length>=3,()=>Object.keys(S.d4.rec).length+"/3"],
  ["Cook all 3 dishes",()=>S.d4.made.length>=3,()=>S.d4.made.length+"/3"],
  ["Store a dish in the fridge",()=>["jam","soup","grill"].some(k=>(S.box.fridge[k]||0)>0),()=>["jam","soup","grill"].some(k=>(S.box.fridge[k]||0)>0)?"1/1":"0/1"]]},
 {h:"Day 5: Fever",p:"You’re sick. You move slowly and your energy drains fast. Gather herbs, brew tea, eat a hot meal and take medicine. It takes 5 minutes to work, and resting won’t speed it up.",req:[
  ["Gather 6 herbs",()=>S.d5.herbs>=6,()=>Math.min(6,S.d5.herbs)+"/6"],
  ["Brew herbal tea",()=>S.d5.tea>=1,()=>Math.min(1,S.d5.tea)+"/1"],
  ["Eat a cooked meal",()=>S.d5.ate,()=>+S.d5.ate+"/1"],
  ["Take medicine and survive 5 minutes",()=>S.d5.done,()=>S.d5.took?(S.d5.done?"done":fmt(D5-S.d5.t)+" left"):"not taken"]]},
 {h:"Day 6: Repair the car",p:"Coming next. The prototype ends here.",req:null}];
const SLEEP=[["Warmth 60 or more",()=>S.st.w>=60],["Hunger 50 or more",()=>S.st.h>=50],["Thirst 50 or more",()=>S.st.t>=50]];
let S={over:false,d4:{rec:{},made:[]},d5:{herbs:0,tea:0,took:false,t:0,done:false,ate:false},d3:{found:[],washed:false,stand:false,hung:false,sq:0,due:false,t:0,swept:[],dumped:0},day:0,coins:0,a:0,loc:"cabin",cnt:{melt:0,fire:0,chop:0,berry:0},box:{fridge:{},cupboard:{}},inv:{snow:0,wood:1,water:0,berries:0},st:{w:55,h:70,t:70,e:90}};
const clamp=v=>Math.max(0,Math.min(100,v));

function render(){
  const tm=["Morning","Noon","Evening","Night"][Math.min(3,Math.floor(S.a/4))];
  $("pill").innerHTML=`<span>📅 Day ${S.day+1}</span><span>☀️ ${tm}</span><span>🪙 ${S.coins}</span>${Math.min(S.st.w,S.st.h,S.st.t)<=20?"<span>⚠️ Low!</span>":""}${pillX()}`;
  const rows=[["🌡️","Warmth","w","#d9453a"],["🍖","Hunger","h","#f0a030"],["💧","Thirst","t","#4aa3e8"],["⚡","Energy","e","#5cc24a"]];
  $("stats").innerHTML=rows.map(r=>`<div class="st"><span>${r[0]}</span><div class="tr" title="${r[1]}"><i style="width:${S.st[r[2]]}%;background:${r[3]}"></i></div></div>`).join("");
  const items=Object.keys(IT).filter(k=>S.inv[k]>0);
  let h=`<button class="sl axe" aria-label="Axe">🪓</button>`;
  for(let i=0;i<Math.max(5,items.length);i++){const k=items[i];h+=k?`<button class="sl" data-k="${k}" aria-label="${IT[k][1]}">${IT[k][0]}<small>${S.inv[k]}</small></button>`:`<button class="sl" disabled></button>`}
  $("bar").innerHTML=h;
  document.querySelectorAll(".sl[data-k]").forEach(b=>b.onclick=()=>use(b.dataset.k));
  checkDeath();
}
function checkDeath(){
  const why=S.st.w<=0?"You froze. Your warmth ran out.":S.st.h<=0?"You starved. Your hunger bar ran out.":S.st.t<=0?"You collapsed from thirst.":null;
  if(!why||S.over)return;
  keys={};tgt=null;
  open(`<h3>Game over</h3><p>${why}<br>You reached day ${S.day+1}.</p><button class="pb" id="again">Start again</button>`);
  $("again").onclick=()=>location.reload();S.over=true;
}
function use(k){if(EAT[k])return eat(k);if(k=="medicine")return takeMed();if(["mushroom","fish","herb"].includes(k))return say("Cook or brew this in the kitchen.","Ingredient");
  if(k=="water"){S.inv.water--;S.st.t=clamp(S.st.t+30);render()}
  else if(k=="berries"){S.inv.berries--;S.st.h=clamp(S.st.h+20);render()}
  else if(k=="dust")say("Dump this outside, away from the cabin.","Dust");else say(`${IT[k][1]} is a crafting item. Use it at the cabin fireplace.`);
}
function done(){const r=DAYS[S.day].req;return !!r&&r.every(x=>x[1]())}
const ready=()=>SLEEP.every(x=>x[1]());
const ck=(l,ok,x)=>`<div class="ck ${ok?"ok":""}">${ok?"✅":"⬜"} ${l}${x?" ("+x+")":""}</div>`;
function open(h){if(S.over)return;$("card").innerHTML=h;$("modal").classList.add("on")}
function close(){if(S.over)return;$("modal").classList.remove("on");$("card").innerHTML="";render()}
function say(t,t2){open(`<div class="row"><img src="${IMG.hero}" alt="Your character"><div><h3>${t2||""}</h3><p style="margin:0">${t}</p></div></div><button class="pb" id="ok">OK</button>`);$("ok").onclick=close}
function tick(){S.a++;const s=S.st;s.e=clamp(s.e-(S.day==4?9:5));s.h=clamp(s.h-3);s.t=clamp(s.t-4);if(S.loc!="inside")s.w=clamp(s.w-5)}
function win(items,coins,msg){
  for(const k in items)S.inv[k]+=items[k];S.coins+=coins;tick();render();
  open(`<h3>${msg}</h3><div class="rw">${Object.entries(items).map(([k,v])=>`+${v} ${IT[k][0]}`).join("  ")}  +${coins} 🪙</div><p>${Object.keys(items).length?"Added to your hotbar.":"Nicely done."}</p><button class="pb" id="ok">Continue</button>`);$("ok").onclick=close}
function fail(m,r){open(`<h3>${m}</h3><button class="pb" id="r">Try again</button><button class="pb alt" id="c">Leave</button>`);$("r").onclick=r;$("c").onclick=close}
function tired(){if(S.st.e<5){say("You’re too tired. Rest or sleep in the cabin first.","Exhausted");return true}return false}

function gather(em,item,n,name){
  if(tired())return;let got=0,t=10,alive=true;
  open(`<h3>${name}</h3><p>Tap ${n} in 10 seconds.</p><div class="arena" id="ar"></div><p id="s" style="margin-top:8px"></p>`);
  const ar=$("ar"),s=$("s");
  const upd=()=>s.textContent=`${got}/${n}   ${t}s`;
  function spawn(){if(!alive)return;ar.innerHTML="";const b=document.createElement("button");b.className="pile";b.textContent=em;b.setAttribute("aria-label",name);
    b.style.left=(12+Math.random()*76)+"%";b.style.top=(14+Math.random()*72)+"%";
    b.onclick=()=>{got++;upd();if(got>=n){alive=false;clearInterval(iv);if(item=="berries")S.cnt.berry++;if(item=="herb")S.d5.herbs+=3;win({[item]:item=="berries"?2:3},10,"Gathered!")}else spawn()};ar.appendChild(b)}
  const iv=setInterval(()=>{if(!alive||!$("modal").classList.contains("on")){clearInterval(iv);return}t--;upd();if(t<=0){alive=false;clearInterval(iv);fail("Time ran out",()=>gather(em,item,n,name))}},1000);
  upd();spawn();
}
function chop(){
  if(tired())return;let hits=0,pos=0,dir=1,run=true,last=0;const zs=38,zw=24;
  open(`<h3>Chop wood</h3><p>Swing when the marker is in the green zone. 3 hits.</p><div class="bar"><div class="zone" style="left:${zs}%;width:${zw}%"></div><div class="mark" id="mk"></div></div><div class="pips" id="pp"></div><button class="pb" id="sw">🪓 Swing</button>`);
  const mk=$("mk"),pp=$("pp");const upd=()=>pp.textContent="🪵".repeat(hits)+"▫️".repeat(3-hits);
  function loop(t){if(!run||!$("modal").classList.contains("on"))return;const dt=Math.min((t-last)/1000,.1);last=t;pos+=dir*dt*(70+hits*25);
    if(pos>=100){pos=100;dir=-1}if(pos<=0){pos=0;dir=1}mk.style.left=`calc(${pos}% - ${pos*.08}px)`;requestAnimationFrame(loop)}
  $("sw").onclick=()=>{if(!run)return;if(pos>=zs-2&&pos<=zs+zw){hits++;upd();if(hits>=3){run=false;S.cnt.chop++;win({wood:2},15,"Log split!")}}else pp.textContent="Missed! Aim for green."};
  upd();requestAnimationFrame(t=>{last=t;loop(t)});
}
function melt(){
  if(S.inv.snow<2||S.inv.wood<1){say("You need 2 ❄️ snow and 1 🪵 wood to melt water. Gather them outside.","Not enough");return}
  let temp=10,prog=0,heat=false,run=true,last=0;const lo=40,hi=70;
  open(`<h3>Melt snow</h3><p>Hold to heat. Stay in the green zone for 4 seconds. Don’t boil it dry.</p><div class="bar"><div class="zone" style="left:${lo}%;width:${hi-lo}%"></div><div class="mark" id="tf" style="width:6px"></div></div><div class="bar" style="height:18px"><div class="zone" id="pf" style="background:#4aa3e8;width:0"></div></div><p id="ms" style="min-height:22px"></p><button class="pb" id="hb">🔥 Hold to heat</button>`);
  const tf=$("tf"),pf=$("pf"),ms=$("ms"),hb=$("hb");const off=()=>heat=false;
  hb.onpointerdown=e=>{e.preventDefault();heat=true};hb.onpointerup=off;hb.onpointerleave=off;hb.onpointercancel=off;
  function loop(t){if(!run||!$("modal").classList.contains("on"))return;const dt=Math.min((t-last)/1000,.1);last=t;
    temp=Math.max(0,Math.min(100,temp+(heat?38:-24)*dt));
    if(temp>=lo&&temp<=hi){prog+=dt;ms.textContent=""}else if(temp>92){prog=Math.max(0,prog-dt*2);ms.textContent="Too hot! Let go."}else ms.textContent="";
    tf.style.left=`calc(${temp}% - ${temp*.06}px)`;pf.style.width=Math.min(100,prog/4*100)+"%";
    if(prog>=4){run=false;S.inv.snow-=2;S.inv.wood-=1;S.st.w=clamp(S.st.w+10);S.cnt.melt++;win({water:2},10,"Fresh water")}else requestAnimationFrame(loop)}
  requestAnimationFrame(t=>{last=t;loop(t)});
}
function fire(){const d=S.day==2?S.d3:null;open(`<h3>Fireplace</h3><p>The fire is crackling. What now?</p><button class="pb" id="m">Melt snow</button><button class="pb alt" id="a">Add a log (+warmth)</button>${d&&!d.washed?'<button class="pb alt" id="wash">🧺 Wash blankets (2 water)</button>':""}<button class="pb alt" id="c">Close</button>`);
  if($("wash"))$("wash").onclick=()=>{if(d.found.length<2)return say("Find both blankets first.","Not yet");if(S.inv.water<2)return say("You need 2 💧 water. Melt some snow first.","Not enough");S.inv.water-=2;d.washed=true;tick();render();say("The blankets are clean but soaking wet. Build a wooden stand and hang them to dry.","Washed")};
  $("m").onclick=melt;$("c").onclick=close;
  $("a").onclick=()=>{if(S.inv.wood<1){say("No wood to burn. Chop some at the lumber camp.","Out of wood");return}S.inv.wood--;S.cnt.fire++;S.st.w=clamp(S.st.w+20);close()}}
function bed(){const ok=done()&&ready();open(`<h3>Bed</h3>${checks()}<p style="margin-top:8px">${ok?"All set. Sleep to start the next day.":"Finish the checklist to sleep. You can still rest."}</p><button class="pb" id="s" ${ok?"":"disabled"}>Sleep until day ${S.day+2}</button><button class="pb alt" id="r">Rest a while (+30 energy)</button><button class="pb alt" id="c">Close</button>`);
  $("c").onclick=close;$("r").onclick=()=>{S.st.e=clamp(S.st.e+30);S.st.h=clamp(S.st.h-5);S.a++;close()};
  $("s").onclick=()=>{if(S.day>=5)return;const warm=S.d3.sq>=3;S.day++;S.a=0;S.cnt={melt:0,fire:0,chop:0,berry:0};["berries","mushroom","fish","herb"].forEach(k=>S.inv[k]=Math.floor(S.inv[k]/2));S.st.e=100;S.st.h=clamp(S.st.h-15);S.st.t=clamp(S.st.t-15);S.st.w=clamp(S.st.w-(warm?0:10));drawHS();render();
    say(S.day==1?"You slept by the embers. Berries left in your pack spoiled overnight, so keep food in the fridge. The wind is louder today.":S.day==2?"The night was bitterly cold. There must be some old blankets somewhere in this cabin.":S.day==3?"Clean blankets kept you warm all night. But the pantry is almost bare and the berries won’t last.":S.day==4?"You wake up shivering with a fever and aching limbs. Everything feels slower.":"The fever has broken. The prototype ends here.","Day "+(S.day+1))}}
function checks(){const d=DAYS[S.day];return (d.req?`<p style="margin:6px 0 2px">Objectives</p>`+d.req.map(x=>ck(x[0],x[1](),x[2]())).join(""):"")+`<p style="margin:10px 0 2px">Before you sleep</p>`+SLEEP.map(x=>ck(x[0],x[1]())).join("")}
function goal(){const d=DAYS[S.day];open(`<h3>${d.h}</h3><p>${d.p}</p>${checks()}<button class="pb" id="ok">OK</button>`);$("ok").onclick=close}
function store(key,name,ok){
  const bx=S.box[key],cap=16,tot=()=>Object.values(bx).reduce((a,b)=>a+b,0);
  const draw=()=>{
    const mine=Object.keys(IT).filter(k=>S.inv[k]>0&&ok.includes(k)),held=Object.keys(bx).filter(k=>bx[k]>0);
    open(`<h3>${name}</h3><p>Holds ${tot()}/${cap}. ${key=="fridge"?"Keeps food and water fresh.":"Keeps anything safe."}</p>
    <p style="margin:6px 0 0;text-align:left">In your pack</p>${mine.map(k=>`<button class="pb alt" data-p="${k}">${IT[k][0]} ${IT[k][1]} ×${S.inv[k]}: store 1</button>`).join("")||"<p>Nothing to store.</p>"}
    <p style="margin:10px 0 0;text-align:left">Inside</p>${held.map(k=>`<button class="pb alt" data-t="${k}">${IT[k][0]} ${IT[k][1]} ×${bx[k]}: take 1</button>`).join("")||"<p>Empty.</p>"}
    <button class="pb" id="c">Close</button>`);
    $("card").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{if(tot()>=cap)return;const k=b.dataset.p;S.inv[k]--;bx[k]=(bx[k]||0)+1;draw()});
    $("card").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const k=b.dataset.t;bx[k]--;S.inv[k]++;draw()});
    $("c").onclick=close};
  draw()}
const D5=300,fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
function pillX(){const d=S.d3,e=S.d5;let x="";
  if(S.day==2&&d.hung&&d.sq<3)x+=`<span id="cd">${d.due?"💧 Squeeze blankets!":"⏳ "+(60-d.t)+"s"}</span>`;
  if(S.day==4&&e.took&&!e.done)x+=`<span id="cd5">🤒 ${fmt(D5-e.t)}</span>`;else if(S.day==4&&!e.done)x+="<span>🤒 Sick</span>";return x}
setInterval(()=>{const d=S.d3;if(S.over||!d.hung||d.sq>=3||d.due)return;d.t++;if(d.t>=60){d.due=true;render()}else{const c=$("cd");if(c)c.textContent="⏳ "+(60-d.t)+"s"}},1000);

/* Day 4: kitchen, recipe pipe puzzles, fishing */
const RC={jam:["Berry jam",{berries:4}],soup:["Mushroom soup",{mushroom:2,water:1}],grill:["Grilled fish",{fish:1,wood:1}],tea:["Herbal tea",{herb:1,water:1}],medicine:["Medicine",{herb:3,water:1}]};
const ST={jam:"🍓",soup:"🍄",grill:"🐟"},costTxt=c=>Object.entries(c).map(([k,v])=>v+IT[k][0]).join(" ");
function kitchen(m){
  if(S.day<3)return say("The stove is cold. You still have enough berries, so there’s no need to cook yet.","Kitchen");
  const L=Object.keys(RC).filter(k=>k=="tea"||k=="medicine"?S.day==4:true);
  open(`<h3>Kitchen</h3>${m?`<p style="color:#9be28f">${m}</p>`:"<p>An old recipe book lies open on the counter. Solve its pipe puzzles to unlock recipes.</p>"}`+L.map(k=>{const un=k=="tea"||k=="medicine"||S.d4.rec[k],ok=Object.entries(RC[k][1]).every(([i,v])=>S.inv[i]>=v);
    return un?`<button class="pb" data-c="${k}" ${ok?"":"disabled"}>${IT[k][0]} Cook ${RC[k][0]}: ${costTxt(RC[k][1])}</button>`:`<button class="pb alt" data-u="${k}">🔒 Unlock ${RC[k][0]} (puzzle)</button>`}).join("")+`<button class="pb alt" id="c">Close</button>`);
  $("card").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>cook(b.dataset.c));
  $("card").querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>pipes(b.dataset.u));$("c").onclick=close}
function cook(k){const [n,c]=RC[k];if(!Object.entries(c).every(([i,v])=>S.inv[i]>=v))return;
  Object.entries(c).forEach(([i,v])=>S.inv[i]-=v);S.inv[k]++;
  if(S.day==3&&["jam","soup","grill"].includes(k)&&!S.d4.made.includes(k))S.d4.made.push(k);
  if(k=="tea")S.d5.tea++;S.st.w=clamp(S.st.w+3);tick();render();kitchen("Cooked "+n+"! It’s in your hotbar.")}
function pipes(k){if(tired())return;
  const COLS=4,ROWS=3,r0=Math.floor(Math.random()*ROWS),T=Array.from({length:ROWS},()=>Array(COLS).fill(null));let cur=r0;
  for(let c=0;c<COLS;c++){const t=Math.floor(Math.random()*ROWS),dir=t>cur?2:0;let rr=cur,ins=3;
    while(true){const last=rr==t;T[rr][c]=[ins,last?1:dir];if(last)break;rr+=dir==2?1:-1;ins=(dir+2)%4}cur=t}
  const r1=cur;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(!T[r][c]){const a=Math.floor(Math.random()*4);T[r][c]=[a,(a+1+Math.floor(Math.random()*3))%4]}
    for(let n=Math.floor(Math.random()*4);n>0;n--)T[r][c]=T[r][c].map(x=>(x+1)%4)}
  const ok=()=>{let c=0,r=r0,inS=3,n=0;while(n++<20){const s=T[r][c];if(!s.includes(inS))return false;const o=s[0]==inS?s[1]:s[0];if(o==1&&c==COLS-1)return r==r1;c+=o==1?1:o==3?-1:0;r+=o==2?1:o==0?-1:0;if(c<0||c>=COLS||r<0||r>=ROWS)return false;inS=(o+2)%4}return false};
  const svg=s=>`<svg viewBox="0 0 40 40">${s.map(x=>`<path d="M20 20L${[20,40,20,0][x]} ${[0,20,40,20][x]}" stroke="#d9a05b" stroke-width="9" stroke-linecap="round" fill="none"/>`).join("")}</svg>`;
  open(`<h3>Recipe: ${RC[k][0]}</h3><p>Tap tiles to rotate the pipes. Connect ${ST[k]} to the pot 🍲.</p><div class="pg" id="pg"></div><button class="pb alt" id="c">Leave</button>`);$("c").onclick=close;
  const draw=()=>{let h="";for(let r=0;r<ROWS;r++){h+=`<span>${r==r0?ST[k]:""}</span>`;for(let c=0;c<COLS;c++)h+=`<button class="pt" data-r="${r}" data-c="${c}" aria-label="Pipe">${svg(T[r][c])}</button>`;h+=`<span>${r==r1?"🍲":""}</span>`}
    $("pg").innerHTML=h;$("pg").querySelectorAll(".pt").forEach(b=>b.onclick=()=>{const r=+b.dataset.r,c=+b.dataset.c;T[r][c]=T[r][c].map(x=>(x+1)%4);
      if(ok()){S.d4.rec[k]=true;tick();render();say("Recipe unlocked: "+RC[k][0]+". You can cook it in the kitchen now.","Recipe book")}else draw()})};
  draw();if(ok()){T[r0][0]=T[r0][0].map(x=>(x+1)%4);draw()}}
function fishing(){if(tired())return;let got=0,st="wait",to;
  open(`<h3>Ice fishing</h3><p>Wait for the bite, then tap fast. Catch 2 fish.</p><div class="rw" id="fs" style="font-size:40px">🎣</div><button class="pb" id="ft">Wait…</button><button class="pb alt" id="c">Leave</button>`);
  const b=$("ft");$("c").onclick=()=>{st="x";clearTimeout(to);close()};
  const arm=()=>{if(st=="x"||!$("fs"))return;st="wait";b.textContent="Wait…";$("fs").textContent="🎣";
    to=setTimeout(()=>{if(st!="wait"||!$("fs"))return;st="bite";$("fs").textContent="❗";b.textContent="Reel in!";
      to=setTimeout(()=>{if(st=="bite"&&$("fs")){$("fs").textContent="💨";arm()}},900)},1200+Math.random()*2000)};
  b.onclick=()=>{if(st=="wait"){clearTimeout(to);$("fs").textContent="🌊";b.textContent="Too early!";setTimeout(arm,600)}
    else if(st=="bite"){clearTimeout(to);got++;$("fs").textContent="🐟";if(got>=2){st="x";win({fish:2},12,"Two fish caught")}else{st="pause";b.textContent=`Caught ${got}/2`;setTimeout(arm,700)}}};
  arm()}
/* Day 5: eating, medicine, fever timer */
const EAT={jam:{h:35},soup:{h:30,w:15},grill:{h:45},tea:{w:15,t:20}};
function eat(k){const e=EAT[k],s=S.st;S.inv[k]--;if(e.h)s.h=clamp(s.h+e.h);if(e.w)s.w=clamp(s.w+e.w);if(e.t)s.t=clamp(s.t+e.t);if(S.day==4&&k!="tea")S.d5.ate=true;render()}
function takeMed(){const d=S.d5;if(S.day!=4)return say("You’re not sick right now.","Medicine");if(d.took)return say("You already took your medicine. Hold on until it works.","Medicine");
  S.inv.medicine--;d.took=true;d.t=0;render();say("You swallow the bitter medicine. It needs 5 minutes to work. Your bars will drop faster meanwhile, so eat, drink and keep warm. Resting won’t shorten the wait.","Medicine taken")}
setInterval(()=>{if(S.over||S.day!=4)return;const d=S.d5,s=S.st;s.e=clamp(s.e-(d.took&&!d.done?.1:.05));
  if(d.took&&!d.done){s.w=clamp(s.w-.12);s.h=clamp(s.h-.1);s.t=clamp(s.t-.12);d.t++;
    if(d.t>=D5){d.done=true;render();say("The fever finally breaks. The medicine worked and you feel like yourself again.","Recovered")}else{const c=$("cd5");if(c)c.textContent="🤒 "+fmt(D5-d.t)}}
  const bi=$("stats").querySelectorAll(".tr i");["w","h","t","e"].forEach((k,i)=>bi[i]&&(bi[i].style.width=s[k]+"%"));checkDeath()},1000);

/* Puzzle: match the patches to untie the blanket */
function blanket(id){const f=S.d3.found;if(f.includes(id))return say("Nothing else in here.","Empty");if(tired())return;
  const pairs=id=="basket"?3:4,sy=["🧵","🧶","🪡","🧣"].slice(0,pairs),deck=[...sy,...sy].sort(()=>Math.random()-.5);
  let a1=null,lock=false,matched=0,moves=0;
  open(`<h3>Tangled blanket</h3><p>A blanket is knotted up in here. Match the patches to untie it.</p><div class="mg" id="g"></div><p id="mv">Moves: 0</p><button class="pb alt" id="c">Leave</button>`);
  $("c").onclick=close;
  deck.forEach(s=>{const b=document.createElement("button");b.className="mc";b.textContent="❔";b.setAttribute("aria-label","Patch");
    b.onclick=()=>{if(lock||b.classList.contains("up"))return;b.classList.add("up");b.textContent=s;
      if(!a1){a1=b;return}
      moves++;$("mv").textContent="Moves: "+moves;
      if(a1.textContent==s){a1=null;if(++matched==pairs){f.push(id);tick();render();say(`The knots come loose and you pull out a dusty old blanket. (${f.length}/2)`,"Blanket found!")}}
      else{lock=true;const p=a1;a1=null;setTimeout(()=>{p.classList.remove("up");p.textContent="❔";b.classList.remove("up");b.textContent="❔";lock=false},650)}};
    $("g").appendChild(b)})}

/* Mini-game: steer the broom and push dust and leaves into the dustpan */
function sweep(id){
  const nm={bedroom:"bedroom",living:"living room",dining:"dining area"}[id],sw=S.d3.swept;
  if(sw.includes(id))return say("This spot is already spotless.","Tidy");if(tired())return;
  open(`<h3>Sweep the ${nm}</h3><p>Drag (or use WASD) to move the broom. Push the dust and leaves into the dustpan on the right.</p><canvas id="cv" width="360" height="240" style="width:100%;border-radius:10px;border:3px solid var(--edge);background:#6b4a2e;touch-action:none"></canvas><p id="sp"></p><button class="pb alt" id="c">Leave</button>`);
  const cv=$("cv"),g=cv.getContext("2d"),W=360,H=240,pan={x:300,y:70,h:100};
  let bx=60,by=120,tx=60,ty=120,run=true,last=0;const kk={},ds=[];
  for(let i=0;i<26;i++)ds.push({x:30+Math.random()*230,y:20+Math.random()*200,vx:0,vy:0,leaf:i%3==0});
  const kd=e=>{kk[kn(e)]=true;if(e.key.startsWith("Arrow"))e.preventDefault()},ku=e=>{kk[kn(e)]=false};
  addEventListener("keydown",kd);addEventListener("keyup",ku);
  const end=()=>{run=false;removeEventListener("keydown",kd);removeEventListener("keyup",ku)};
  $("c").onclick=()=>{end();close()};
  const mv=e=>{const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*W;ty=(e.clientY-r.top)/r.height*H};
  cv.onpointermove=mv;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);mv(e)};
  function loop(t){if(!run)return;if(!modalOn())return end();
    const dt=Math.min((t-last)/1000,.05)||.016;last=t;
    if(kk.a||kk.ArrowLeft)tx-=170*dt;if(kk.d||kk.ArrowRight)tx+=170*dt;if(kk.w||kk.ArrowUp)ty-=170*dt;if(kk.s||kk.ArrowDown)ty+=170*dt;
    tx=Math.max(10,Math.min(W-10,tx));ty=Math.max(10,Math.min(H-10,ty));
    const ox=bx,oy=by;bx+=(tx-bx)*Math.min(1,12*dt);by+=(ty-by)*Math.min(1,12*dt);const vx=(bx-ox)/dt,vy=(by-oy)/dt;
    g.clearRect(0,0,W,H);g.fillStyle="#3b2a1b";g.fillRect(pan.x,pan.y,W-pan.x,pan.h);g.fillStyle="#ffe9c2";g.font="12px sans-serif";g.fillText("PAN",pan.x+14,pan.y-6);
    let left=0;
    ds.forEach(p=>{if(p.gone)return;const dx=p.x-bx,dy=p.y-by,d=Math.hypot(dx,dy)||1;
      if(d<28){const k=p.leaf?.6:1;p.vx=vx*.9*k+dx/d*50;p.vy=vy*.9*k+dy/d*50}
      p.x+=p.vx*dt;p.y+=p.vy*dt;const f=Math.pow(.03,dt);p.vx*=f;p.vy*=f;
      p.x=Math.max(6,Math.min(W-6,p.x));p.y=Math.max(6,Math.min(H-6,p.y));
      if(p.x>pan.x&&p.y>pan.y&&p.y<pan.y+pan.h){p.gone=true;return}
      left++;if(p.leaf){g.font="16px sans-serif";g.fillText("🍂",p.x-8,p.y+6)}else{g.fillStyle="#d8cdbd";g.fillRect(p.x-3,p.y-3,6,6)}});
    g.font="34px sans-serif";g.fillText("🧹",bx-17,by+12);$("sp").textContent="Left to sweep: "+left;
    if(!left){end();sw.push(id);win({},8,"Floor swept")}else requestAnimationFrame(loop)}
  requestAnimationFrame(t=>{last=t;loop(t)});
}

/* Wooden drying stand: build it, hang the washed blankets, squeeze them every minute */
function stand(){const d=S.d3;
  if(!d.stand){open(`<h3>Drying stand</h3><p>Build a wooden stand by the fireplace to hang the blankets. It needs 4 🪵 wood (you have ${S.inv.wood}).</p><button class="pb" id="b">Build the stand</button><button class="pb alt" id="c">Close</button>`);$("c").onclick=close;$("b").onclick=()=>S.inv.wood<4?say("You need 4 🪵 wood. Chop more at the lumber camp.","Not enough"):hammer();return}
  if(!d.hung){if(!d.washed)return say("The stand is ready. Wash the blankets at the fireplace first.","Stand built");
    d.hung=true;d.due=true;d.t=0;render();return say("You hang the soaking blankets on the stand. Squeeze them out now, and again every minute. Three squeezes will dry them.","Hung up")}
  if(d.sq>=3)return say("The blankets are dry and warm.","Dry");
  if(!d.due)return say(`Still dripping. Come back in ${60-d.t} seconds.`,"Wait a bit");
  squeeze()}
function hammer(){if(tired())return;let hits=0,pos=0,dir=1,run=true,last=0;const zs=38,zw=24;
  open(`<h3>Build the stand</h3><p>Hit the nails when the marker is in the green zone. 4 hits.</p><div class="bar"><div class="zone" style="left:${zs}%;width:${zw}%"></div><div class="mark" id="mk"></div></div><div class="pips" id="pp"></div><button class="pb" id="sw">🔨 Hammer</button>`);
  const mk=$("mk"),pp=$("pp"),upd=()=>pp.textContent="🔩".repeat(hits)+"▫️".repeat(4-hits);
  function loop(t){if(!run||!modalOn())return;const dt=Math.min((t-last)/1000,.1)||.016;last=t;pos+=dir*dt*(75+hits*20);if(pos>=100){pos=100;dir=-1}if(pos<=0){pos=0;dir=1}mk.style.left=`calc(${pos}% - ${pos*.08}px)`;requestAnimationFrame(loop)}
  $("sw").onclick=()=>{if(!run)return;if(pos>=zs-2&&pos<=zs+zw){hits++;upd();if(hits>=4){run=false;S.inv.wood-=4;S.d3.stand=true;tick();render();say("A sturdy wooden stand now stands by the fireplace.","Stand built")}}else pp.textContent="Missed! Aim for green."};
  upd();requestAnimationFrame(t=>{last=t;loop(t)})}
function squeeze(){const d=S.d3;let v=0,run=true,last=0;
  open(`<h3>Squeeze the blankets</h3><p>Tap fast to wring out the water. Squeeze ${d.sq+1} of 3.</p><div class="bar" style="height:26px"><div class="zone" id="sf" style="background:#4aa3e8;width:0"></div></div><button class="pb" id="t">💧 Squeeze!</button><button class="pb alt" id="c">Leave</button>`);
  $("c").onclick=()=>{run=false;close()};const sf=$("sf");
  function loop(t){if(!run||!modalOn())return;const dt=Math.min((t-last)/1000,.1)||.016;last=t;v=Math.max(0,v-22*dt);sf.style.width=v+"%";requestAnimationFrame(loop)}
  $("t").onclick=()=>{if(!run)return;v+=8;sf.style.width=Math.min(100,v)+"%";if(v>=100){run=false;d.sq++;d.due=false;d.t=0;tick();S.st.w=clamp(S.st.w+3);render();say(d.sq>=3?"The blankets are finally dry and warm!":`Water pours out. They need another squeeze in a minute. (${d.sq}/3)`,d.sq>=3?"Dry!":"Squeezed")}};
  requestAnimationFrame(t=>{last=t;loop(t)})}
const SC={
 cabin:{hs:[
  [30,47,"🚪 Enter cabin",()=>go("inside")],
  [62,53,"🚗 Car",()=>say("The engine is dead and the tank is empty. You’ll need petrol and a spare part. (Day 6)","Car")],
  [52,40,"🧰 Workshop",()=>say("Tools hang on the wall. They’ll matter once the car needs fixing.","Workshop")],
  [91,24,"🚧 Tunnel",()=>say("The tunnel is buried under snow. Rescue crews say it will take a week.","Tunnel")],
  [93,56,"🪧 Forest trail",()=>go("forest")]]},
 forest:{hs:[
  [22,32,"🧊 Frozen pond",()=>gather("🧊","snow",8,"Break ice")],
  [37,64,"❄️ Snow drift",()=>gather("❄️","snow",8,"Gather snow")],
  [49,36,"🍓 Red berries",()=>gather("🍓","berries",6,"Pick berries")],
  [80,47,"🫐 Blueberries",()=>gather("🍓","berries",6,"Pick berries")],
  [49,23,"🪵 Fallen log",chop],
  [85,66,"🪵 Log stack",chop],
  [86,35,"🪧 Lumber camp",()=>go("woods")],
  [30,50,"🍄 Mushrooms",()=>gather("🍄","mushroom",7,"Pick mushrooms"),[3,4]],
  [62,74,"🌿 Winter herbs",()=>gather("🌿","herb",6,"Pick herbs"),4]]},
 woods:{hs:[
  [69,41,"🪓 Chop logs",chop],
  [63,22,"🪵 Fallen log",chop],
  [30,68,"🧊 Frozen lake",()=>gather("🧊","snow",8,"Break ice")],
  [90,50,"🪧 Back to cabin",()=>go("cabin")],
  [16,67,"🎣 Ice fishing",fishing,[3,4]]]},
 inside:{hs:[
  [72,24,"🔥 Fireplace",fire],
  [22,42,"🛏️ Bed",bed],
  [16,66,"🧊 Fridge",()=>store("fridge","Fridge",Object.keys(IT))],
  [32,64,"🍳 Kitchen",kitchen],
  [81,66,"🗄️ Cupboard",()=>store("cupboard","Cupboard",Object.keys(IT))],
  [50,92,"🚪 Go outside",()=>go("cabin",[30,58])],
  [69,64,"🧺 Basket",()=>blanket("basket"),2],
  [37,22,"👗 Wardrobe",()=>blanket("wardrobe"),2],
  [34,40,"🧹 Bedroom floor",()=>sweep("bedroom"),2],
  [58,58,"🧹 Living room",()=>sweep("living"),2],
  [52,78,"🧹 Dining area",()=>sweep("dining"),2],
  [70,42,"🪵 Drying stand",stand,2]]}
};
const SP={cabin:[45,78,4,97,20],forest:[45,80,6,94,22],woods:[50,80,3,96,14],inside:[50,84,12,88,10]};
const BK={
 cabin:[[15,5,47,56.5],[46,10,72,48],[55,49,70,60],[17,64,51,73],[59,64,81,73],[75,32,81,69],[10,32,14,68]],
 forest:[[9,19,26,37],[41,14,56,31],[43,56,51,67],[80,56,91,70]],
 woods:[[0,18,34,64],[59,17,72,32],[62,36,74,54],[32,30,52,63],[33,2,46,25],[76,12,90,44],[88,44,94,56]],
 inside:[[13,17,24.5,46],[25,22,29,32],[33,12,41,30],[41,5,43,40],[11,48.5,41,50.5],[41,50.5,43,71],[13,52,41,71],[29,71,47,88],[13,77,18,87],[43,17,50,31],[50,18,66,34],[66,2,78,32],[74,28,84,46],[83,32,88,46],[53,38,65,48],[74,58,89,77],[67,62,72,78]]};
const hit=(x,y)=>BK[S.loc].some(r=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]);
let P={x:45,y:78,face:1},keys={},tgt=null,lastT=0;
const modalOn=()=>$("modal").classList.contains("on");
function go(id,pos){
  const sc=$("scene");sc.classList.add("out");
  setTimeout(()=>{
    S.loc=id;$("bg").src=IMG[id];
    drawHS();
    const s=pos?[pos[0],pos[1]]:SP[id];P.x=s[0];P.y=s[1];tgt=null;place();
    sc.classList.remove("out");close();
  },$("bg").src?220:0);
}
const live=()=>SC[S.loc].hs.filter(h=>h[4]===undefined||(Array.isArray(h[4])?h[4].includes(S.day):h[4]===S.day));
function drawHS(){const sc=$("scene");sc.querySelectorAll(".hs").forEach(e=>e.remove());
  live().forEach(h=>{const b=document.createElement("button");b.className="hs";b.style.left=h[0]+"%";b.style.top=h[1]+"%";b.textContent=h[2];b.onclick=()=>poke(h);h.b=b;sc.appendChild(b)})}
const nearD=()=>$("scene").clientWidth*.1;
function dist(h){const sc=$("scene");return Math.hypot((P.x-h[0])/100*sc.clientWidth,(P.y-h[1])/100*sc.clientHeight)}
function nearest(){let b=null,d=1e9;live().forEach(h=>{const k=dist(h);if(k<d){d=k;b=h}});return d<nearD()?b:null}
function poke(h){if(modalOn())return;if(dist(h)<nearD())h[3]();else tgt=h}
function place(){const sc=$("scene"),e=$("hero"),st=$("stage");e.style.left=P.x+"%";e.style.top=P.y+"%";$("sh").style.left=P.x+"%";$("sh").style.top=P.y+"%";e.classList.toggle("flip",P.face<0);st.scrollLeft=P.x/100*sc.clientWidth-st.clientWidth/2}
function frame(t){
  const dt=Math.min((t-lastT)/1000,.05);lastT=t;const sc=$("scene");
  if(!modalOn()&&!sc.classList.contains("out")){
    const w=sc.clientWidth,h=sc.clientHeight;
    let vx=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),vy=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);
    if(vx||vy)tgt=null;
    else if(tgt){const dx=(tgt[0]-P.x)/100*w,dy=(tgt[1]-P.y)/100*h,d=Math.hypot(dx,dy);if(d<nearD()*.7){const a=tgt;tgt=null;a[3]()}else{vx=dx/d;vy=dy/d}}
    const m=Math.hypot(vx,vy),mv=m>0;let moved=false;
    if(mv){const sp=w*.2*(S.day==4?.55:1)*dt/m,b=SP[S.loc];const ox=P.x,oy=P.y,nx=Math.max(b[2],Math.min(b[3],P.x+vx*sp/w*100)),ny=Math.max(b[4],Math.min(96,P.y+vy*sp/h*100));if(!hit(nx,P.y))P.x=nx;if(!hit(P.x,ny))P.y=ny;if(vx)P.face=vx;moved=P.x!=ox||P.y!=oy;if(tgt&&!moved)tgt=null;place()}
    $("hero").classList.toggle("walk",mv&&moved);
    const n=nearest();live().forEach(k=>k.b&&k.b.classList.toggle("near",k===n));
  }
  requestAnimationFrame(frame)}
const kn=e=>e.key.length==1?e.key.toLowerCase():e.key;
addEventListener("keydown",e=>{if(modalOn())return;const k=kn(e);
  if(["w","a","s","d","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(k))e.preventDefault();
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  if(k=="e"||k==" "||k=="Enter"){const n=nearest();if(n)n[3]()}else keys[k]=true});
addEventListener("keyup",e=>{keys[kn(e)]=false});
document.querySelectorAll("#pad button").forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();keys[k]=true};["pointerup","pointerleave","pointercancel"].forEach(v=>b.addEventListener(v,()=>keys[k]=false))});
$("act").onpointerdown=e=>{e.preventDefault();const n=nearest();if(!modalOn()&&n)n[3]()};
$("bag").onclick=goal;
$("exp").onclick=()=>{open(`<h3>Explore</h3><p>Where to?</p><button class="pb" data-l="cabin">🏠 Cabin yard</button><button class="pb" data-l="forest">🌲 Forest</button><button class="pb" data-l="woods">🪓 Lumber camp</button><button class="pb alt" id="c">Stay here</button>`);
  $("card").querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>go(b.dataset.l));$("c").onclick=close};
$("hero").src=IMG.sprite;render();go("cabin");requestAnimationFrame(t=>{lastT=t;frame(t)});
open(`<div class="row"><img src="${IMG.hero}" alt="Your character"><div><h3>Warmth Quest</h3><p style="margin:0">Heading home from a long trip, you find the tunnel buried by snow. Crews need a week to clear it, with a storm on the way. The only shelter is an empty cabin nearby. Survive seven days.</p></div></div><button class="pb" id="ok">Start day 1</button>`);
$("ok").onclick=()=>{close();goal()};
