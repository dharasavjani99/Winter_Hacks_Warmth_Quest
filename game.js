const IMG={cabin:"cabin.jpg",forest:"forest.jpg",woods:"woods.jpg",inside:"inside.jpg",hero:"hero.jpg",sprite:"sprite.png"};
const $=i=>document.getElementById(i);
const IT={snow:["❄️","Snow"],wood:["🪵","Wood"],water:["💧","Water"],berries:["🍓","Berries"]};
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
 {h:"Day 3: Blankets and cleaning",p:"The nights are freezing. Find the old blankets inside the cabin, wash and dry them, and clean up.",req:[
  ["Find 2 blankets in the cabin",()=>S.d3.found.length>=2,()=>S.d3.found.length+"/2"],
  ["Wash them at the fireplace (2 water)",()=>S.d3.washed,()=>+S.d3.washed+"/1"],
  ["Dry them by the fire (1 wood)",()=>S.d3.dried,()=>+S.d3.dried+"/1"],
  ["Sweep the cabin",()=>S.d3.swept,()=>+S.d3.swept+"/1"]]},
 {h:"Day 4: Food is running low",p:"Coming next. The prototype ends here.",req:null}];
const SLEEP=[["Warmth 60 or more",()=>S.st.w>=60],["Hunger 50 or more",()=>S.st.h>=50],["Thirst 50 or more",()=>S.st.t>=50]];
let S={over:false,d3:{found:[],washed:false,dried:false,swept:false},day:0,coins:0,a:0,loc:"cabin",cnt:{melt:0,fire:0,chop:0,berry:0},box:{fridge:{},cupboard:{}},inv:{snow:0,wood:1,water:0,berries:0},st:{w:55,h:70,t:70,e:90}};
const clamp=v=>Math.max(0,Math.min(100,v));

function render(){
  const tm=["Morning","Noon","Evening","Night"][Math.min(3,Math.floor(S.a/4))];
  $("pill").innerHTML=`<span>📅 Day ${S.day+1}</span><span>☀️ ${tm}</span><span>🪙 ${S.coins}</span>${Math.min(S.st.w,S.st.h,S.st.t)<=20?"<span>⚠️ Low!</span>":""}`;
  const rows=[["🌡️","Warmth","w","#d9453a"],["🍖","Hunger","h","#f0a030"],["💧","Thirst","t","#4aa3e8"],["⚡","Energy","e","#5cc24a"]];
  $("stats").innerHTML=rows.map(r=>`<div class="st"><span>${r[0]}</span><div class="tr" title="${r[1]}"><i style="width:${S.st[r[2]]}%;background:${r[3]}"></i></div></div>`).join("");
  const items=Object.keys(IT).filter(k=>S.inv[k]>0);
  let h=`<button class="sl axe" aria-label="Axe">🪓</button>`;
  for(let i=0;i<5;i++){const k=items[i];h+=k?`<button class="sl" data-k="${k}" aria-label="${IT[k][1]}">${IT[k][0]}<small>${S.inv[k]}</small></button>`:`<button class="sl" disabled></button>`}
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
function use(k){
  if(k=="water"){S.inv.water--;S.st.t=clamp(S.st.t+30);render()}
  else if(k=="berries"){S.inv.berries--;S.st.h=clamp(S.st.h+20);render()}
  else say(`${IT[k][1]} is a crafting item. Use it at the cabin fireplace.`);
}
function done(){const r=DAYS[S.day].req;return !!r&&r.every(x=>x[1]())}
const ready=()=>SLEEP.every(x=>x[1]());
const ck=(l,ok,x)=>`<div class="ck ${ok?"ok":""}">${ok?"✅":"⬜"} ${l}${x?" ("+x+")":""}</div>`;
function open(h){if(S.over)return;$("card").innerHTML=h;$("modal").classList.add("on")}
function close(){if(S.over)return;$("modal").classList.remove("on");$("card").innerHTML="";render()}
function say(t,t2){open(`<div class="row"><img src="${IMG.hero}" alt="Your character"><div><h3>${t2||""}</h3><p style="margin:0">${t}</p></div></div><button class="pb" id="ok">OK</button>`);$("ok").onclick=close}
function tick(){S.a++;const s=S.st;s.e=clamp(s.e-5);s.h=clamp(s.h-3);s.t=clamp(s.t-4);if(S.loc!="inside")s.w=clamp(s.w-5)}
function win(items,coins,msg){
  for(const k in items)S.inv[k]+=items[k];S.coins+=coins;tick();render();
  open(`<h3>${msg}</h3><div class="rw">${Object.entries(items).map(([k,v])=>`+${v} ${IT[k][0]}`).join("  ")}  +${coins} 🪙</div><p>Added to your hotbar.</p><button class="pb" id="ok">Continue</button>`);$("ok").onclick=close}
function fail(m,r){open(`<h3>${m}</h3><button class="pb" id="r">Try again</button><button class="pb alt" id="c">Leave</button>`);$("r").onclick=r;$("c").onclick=close}
function tired(){if(S.st.e<5){say("You’re too tired. Rest or sleep in the cabin first.","Exhausted");return true}return false}

function gather(em,item,n,name){
  if(tired())return;let got=0,t=10,alive=true;
  open(`<h3>${name}</h3><p>Tap ${n} in 10 seconds.</p><div class="arena" id="ar"></div><p id="s" style="margin-top:8px"></p>`);
  const ar=$("ar"),s=$("s");
  const upd=()=>s.textContent=`${got}/${n}   ${t}s`;
  function spawn(){if(!alive)return;ar.innerHTML="";const b=document.createElement("button");b.className="pile";b.textContent=em;b.setAttribute("aria-label",name);
    b.style.left=(12+Math.random()*76)+"%";b.style.top=(14+Math.random()*72)+"%";
    b.onclick=()=>{got++;upd();if(got>=n){alive=false;clearInterval(iv);if(item=="berries")S.cnt.berry++;win({[item]:item=="berries"?2:3},10,"Gathered!")}else spawn()};ar.appendChild(b)}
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
function fire(){const d=S.day==2?S.d3:null;open(`<h3>Fireplace</h3><p>The fire is crackling. What now?</p><button class="pb" id="m">Melt snow</button><button class="pb alt" id="a">Add a log (+warmth)</button>${d&&!d.washed?'<button class="pb alt" id="wash">🧺 Wash blankets (2 water)</button>':""}${d&&d.washed&&!d.dried?'<button class="pb alt" id="dry">♨️ Dry blankets (1 wood)</button>':""}<button class="pb alt" id="c">Close</button>`);
  if($("wash"))$("wash").onclick=()=>{if(d.found.length<2)return say("Find both blankets first.","Not yet");if(S.inv.water<2)return say("You need 2 💧 water. Melt some snow first.","Not enough");S.inv.water-=2;d.washed=true;tick();render();say("The blankets are clean but soaking wet. Dry them by the fire.","Washed")};
  if($("dry"))$("dry").onclick=()=>{if(S.inv.wood<1)return say("You need 1 🪵 wood to dry them.","Out of wood");S.inv.wood--;d.dried=true;S.st.w=clamp(S.st.w+10);tick();render();say("Warm, dry blankets are on the bed. You won’t lose warmth overnight.","Dried")};
  $("m").onclick=melt;$("c").onclick=close;
  $("a").onclick=()=>{if(S.inv.wood<1){say("No wood to burn. Chop some at the lumber camp.","Out of wood");return}S.inv.wood--;S.cnt.fire++;S.st.w=clamp(S.st.w+20);close()}}
function bed(){const ok=done()&&ready();open(`<h3>Bed</h3>${checks()}<p style="margin-top:8px">${ok?"All set. Sleep to start the next day.":"Finish the checklist to sleep. You can still rest."}</p><button class="pb" id="s" ${ok?"":"disabled"}>Sleep until day ${S.day+2}</button><button class="pb alt" id="r">Rest a while (+30 energy)</button><button class="pb alt" id="c">Close</button>`);
  $("c").onclick=close;$("r").onclick=()=>{S.st.e=clamp(S.st.e+30);S.st.h=clamp(S.st.h-5);S.a++;close()};
  $("s").onclick=()=>{if(S.day>=3)return;const warm=S.d3.dried;S.day++;S.a=0;S.cnt={melt:0,fire:0,chop:0,berry:0};S.inv.berries=Math.floor(S.inv.berries/2);S.st.e=100;S.st.h=clamp(S.st.h-15);S.st.t=clamp(S.st.t-15);S.st.w=clamp(S.st.w-(warm?0:10));drawHS();render();
    say(S.day==1?"You slept by the embers. Berries left in your pack spoiled overnight, so keep food in the fridge. The wind is louder today.":S.day==2?"The night was bitterly cold. There must be some old blankets somewhere in this cabin.":"Clean blankets kept you warm all night. Food is running low. The prototype ends here.","Day "+(S.day+1))}}
function checks(){const d=DAYS[S.day];return (d.req?`<p style="margin:6px 0 2px">Objectives</p>`+d.req.map(x=>ck(x[0],x[1](),x[2]())).join(""):"")+`<p style="margin:10px 0 2px">Before you sleep</p>`+SLEEP.map(x=>ck(x[0],x[1]())).join("")}
function goal(){const d=DAYS[S.day];open(`<h3>${d.h}</h3><p>${d.p}</p>${checks()}<button class="pb" id="ok">OK</button>`);$("ok").onclick=close}
function store(key,name,ok){
  const bx=S.box[key],cap=12,tot=()=>Object.values(bx).reduce((a,b)=>a+b,0);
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
function blanket(id){const f=S.d3.found;if(f.includes(id))return say("Nothing else in here.","Empty");f.push(id);say(`You found a dusty old blanket. (${f.length}/2)`,"Blanket")}
function sweep(){
  if(S.d3.swept)return say("The floor is already clean.","Tidy");
  if(tired())return;let left=8;
  open(`<h3>Sweep the cabin</h3><p id="s">Tap all the dust. 8 left.</p><div class="arena" id="ar" style="background:#6b4a2e"></div><button class="pb alt" id="c">Leave</button>`);
  $("c").onclick=close;
  for(let i=0;i<8;i++){const b=document.createElement("button");b.className="pile";b.textContent="💨";b.setAttribute("aria-label","Dust");
    b.style.left=(14+(i%4)*24+Math.random()*6)+"%";b.style.top=(28+Math.floor(i/4)*44+Math.random()*8)+"%";
    b.onclick=()=>{b.remove();$("s").textContent=`Tap all the dust. ${--left} left.`;if(!left){S.d3.swept=true;tick();render();say("The cabin feels like a home now.","All clean")}};$("ar").appendChild(b)}
}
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
  [86,35,"🪧 Lumber camp",()=>go("woods")]]},
 woods:{hs:[
  [69,41,"🪓 Chop logs",chop],
  [63,22,"🪵 Fallen log",chop],
  [30,68,"🧊 Frozen lake",()=>gather("🧊","snow",8,"Break ice")],
  [90,50,"🪧 Back to cabin",()=>go("cabin")]]},
 inside:{hs:[
  [72,24,"🔥 Fireplace",fire],
  [22,42,"🛏️ Bed",bed],
  [16,66,"🧊 Fridge",()=>store("fridge","Fridge",["water","berries"])],
  [32,64,"🍳 Kitchen",()=>say("A stove and pans. You’ll cook proper meals here on Day 4.","Kitchen")],
  [81,66,"🗄️ Cupboard",()=>store("cupboard","Cupboard",["snow","wood","water","berries"])],
  [50,92,"🚪 Go outside",()=>go("cabin",[30,58])],
  [60,62,"🧺 Basket",()=>blanket("basket"),2],
  [63,85,"📦 Old trunk",()=>blanket("trunk"),2],
  [48,70,"🧹 Broom",sweep,2]]}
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
const live=()=>SC[S.loc].hs.filter(h=>h[4]===undefined||h[4]===S.day);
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
    if(mv){const sp=w*.2*dt/m,b=SP[S.loc];const ox=P.x,oy=P.y,nx=Math.max(b[2],Math.min(b[3],P.x+vx*sp/w*100)),ny=Math.max(b[4],Math.min(96,P.y+vy*sp/h*100));if(!hit(nx,P.y))P.x=nx;if(!hit(P.x,ny))P.y=ny;if(vx)P.face=vx;moved=P.x!=ox||P.y!=oy;if(tgt&&!moved)tgt=null;place()}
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
open(`<div class="row"><img src="${IMG.hero}" alt="Your character"><div><h3>Snowed in</h3><p style="margin:0">Heading home from a long trip, you find the tunnel buried by snow. Crews need a week to clear it, with a storm on the way. The only shelter is an empty cabin nearby. Survive seven days.</p></div></div><button class="pb" id="ok">Start day 1</button>`);
$("ok").onclick=()=>{close();goal()};
