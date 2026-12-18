const IMG={cabin:"cabin.jpg",forest:"forest.jpg",woods:"woods.jpg",inside:"inside.jpg",hero:"hero.jpg",sprite:"sprite.png"};
const $=i=>document.getElementById(i);
const IT={snow:["❄️","Snow"],wood:["🪵","Wood"],water:["💧","Water"],berries:["🍓","Berries"],dust:["🗑️","Dust"]};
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
  ["Sweep 3 places in the cabin",()=>S.d3.swept.length>=3,()=>S.d3.swept.length+"/3"],
  ["Dump the dust outside",()=>S.d3.dumped>=3,()=>Math.min(3,S.d3.dumped)+"/3"]]},
 {h:"Day 4: Food is running low",p:"Coming next. The prototype ends here.",req:null}];
const SLEEP=[["Warmth 60 or more",()=>S.st.w>=60],["Hunger 50 or more",()=>S.st.h>=50],["Thirst 50 or more",()=>S.st.t>=50]];
const fresh=()=>({over:false,d3:{found:[],washed:false,stand:false,hung:false,sq:0,due:false,t:0,swept:[],dumped:0},day:0,coins:0,a:0,loc:"cabin",cnt:{melt:0,fire:0,chop:0,berry:0},box:{fridge:{},cupboard:{}},inv:{snow:0,wood:1,water:0,berries:0},st:{w:55,h:70,t:70,e:90}});
let S=fresh();
const clamp=v=>Math.max(0,Math.min(100,v));

function render(){
  const tm=["Morning","Noon","Evening","Night"][Math.min(3,Math.floor(S.a/4))];
  $("pill").innerHTML=`<span>📅 Day ${S.day+1}</span><span>☀️ ${tm}</span><span>🪙 ${S.coins}</span>${Math.min(S.st.w,S.st.h,S.st.t)<=20?"<span>⚠️ Low!</span>":""}${pillX()}`;
  const rows=[["🌡️","Warmth","w","#d9453a"],["🍖","Hunger","h","#f0a030"],["💧","Thirst","t","#4aa3e8"],["⚡","Energy","e","#5cc24a"]];
  $("stats").innerHTML=rows.map(r=>`<div class="st"><span>${r[0]}</span><div class="tr" title="${r[1]}"><i style="width:${S.st[r[2]]}%;background:${r[3]}"></i></div></div>`).join("");
  const items=Object.keys(IT).filter(k=>S.inv[k]>0);
  let h=`<button class="sl axe" aria-label="Axe">🪓</button>`;
  for(let i=0;i<5;i++){const k=items[i];h+=k?`<button class="sl" data-k="${k}" aria-label="${IT[k][1]}">${IT[k][0]}<small>${S.inv[k]}</small></button>`:`<button class="sl" disabled></button>`}
  $("bar").innerHTML=h;
  document.querySelectorAll(".sl[data-k]").forEach(b=>b.onclick=()=>use(b.dataset.k));
  checkDeath();
  Save.touch();
}
function checkDeath(){
  const why=S.st.w<=0?"You froze. Your warmth ran out.":S.st.h<=0?"You starved. Your hunger bar ran out.":S.st.t<=0?"You collapsed from thirst.":null;
  if(!why||S.over)return;
  keys={};tgt=null;
  open(`<h3>Game over</h3><p>${why}<br>You reached day ${S.day+1}.</p><button class="pb" id="again">Start again</button>`);
  const wipe=Save.reset();$("again").onclick=()=>wipe.finally(()=>location.reload());S.over=true;
}
function use(k){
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
function fire(){const d=S.day==2?S.d3:null;open(`<h3>Fireplace</h3><p>The fire is crackling. What now?</p><button class="pb" id="m">Melt snow</button><button class="pb alt" id="a">Add a log (+warmth)</button>${d&&!d.washed?'<button class="pb alt" id="wash">🧺 Wash blankets (2 water)</button>':""}<button class="pb alt" id="c">Close</button>`);
  if($("wash"))$("wash").onclick=()=>{if(d.found.length<2)return say("Find both blankets first.","Not yet");if(S.inv.water<2)return say("You need 2 💧 water. Melt some snow first.","Not enough");S.inv.water-=2;d.washed=true;tick();render();say("The blankets are clean but soaking wet. Build a wooden stand and hang them to dry.","Washed")};
  $("m").onclick=melt;$("c").onclick=close;
  $("a").onclick=()=>{if(S.inv.wood<1){say("No wood to burn. Chop some at the lumber camp.","Out of wood");return}S.inv.wood--;S.cnt.fire++;S.st.w=clamp(S.st.w+20);close()}}
function bed(){const ok=done()&&ready();open(`<h3>Bed</h3>${checks()}<p style="margin-top:8px">${ok?"All set. Sleep to start the next day.":"Finish the checklist to sleep. You can still rest."}</p><button class="pb" id="s" ${ok?"":"disabled"}>Sleep until day ${S.day+2}</button><button class="pb alt" id="r">Rest a while (+30 energy)</button><button class="pb alt" id="c">Close</button>`);
  $("c").onclick=close;$("r").onclick=()=>{S.st.e=clamp(S.st.e+30);S.st.h=clamp(S.st.h-5);S.a++;close()};
  $("s").onclick=()=>{if(S.day>=3)return;const warm=S.d3.sq>=3;S.day++;S.a=0;S.cnt={melt:0,fire:0,chop:0,berry:0};S.inv.berries=Math.floor(S.inv.berries/2);S.st.e=100;S.st.h=clamp(S.st.h-15);S.st.t=clamp(S.st.t-15);S.st.w=clamp(S.st.w-(warm?0:10));drawHS();render();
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
function pillX(){const d=S.d3;return S.day==2&&d.hung&&d.sq<3?`<span id="cd">${d.due?"💧 Squeeze blankets!":"⏳ "+(60-d.t)+"s"}</span>`:""}
setInterval(()=>{const d=S.d3;if(S.over||!d.hung||d.sq>=3||d.due)return;d.t++;if(d.t>=60){d.due=true;render()}else{const c=$("cd");if(c)c.textContent="⏳ "+(60-d.t)+"s"}},1000);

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
    if(!left){end();sw.push(id);win({dust:1},8,"Floor swept")}else requestAnimationFrame(loop)}
  requestAnimationFrame(t=>{last=t;loop(t)});
}
function dump(){const n=I("dust");if(!n)return say("You have no dust to dump. Sweep inside the cabin first.","Nothing to dump");
  S.inv.dust=0;S.d3.dumped+=n;tick();render();say(`You tip ${n} bag${n>1?"s":""} of dust and leaves into the snow, far from the cabin. (${Math.min(3,S.d3.dumped)}/3)`,"Dumped")}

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
  [93,56,"🪧 Forest trail",()=>go("forest")],
  [35,84,"🗑️ Dump dust",dump,2]]},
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
function applySave(d){
  const f=fresh(),o=x=>(x&&typeof x==="object"&&!Array.isArray(x))?x:{};
  S=Object.assign(f,d,{over:false});
  S.d3=Object.assign(fresh().d3,o(d.d3));S.cnt=Object.assign(fresh().cnt,o(d.cnt));
  S.inv=Object.assign(fresh().inv,o(d.inv));S.st=Object.assign(fresh().st,o(d.st));
  S.box={fridge:{...o(o(d.box).fridge)},cupboard:{...o(o(d.box).cupboard)}};
  if(!SC[S.loc])S.loc="cabin";
}
$("hero").src=IMG.sprite;
(async()=>{
  const saved=await Save.init();
  let resume=false;
  if(saved){try{applySave(saved);resume=saved.day>0||saved.coins>0||saved.a>0||saved.loc!=="cabin"}catch(e){console.warn(e);S=fresh()}}
  render();go(S.loc);requestAnimationFrame(t=>{lastT=t;frame(t)});
  Save.ready();
  setTimeout(()=>{
  if(resume){
    open(`<div class="row"><img src="${IMG.hero}" alt="Your character"><div><h3>Welcome back</h3><p style="margin:0">Your progress was saved. You are on day ${S.day+1} with ${S.coins} 🪙.</p></div></div><button class="pb" id="ok">Continue</button><button class="pb alt" id="nw">New game</button>`);
    $("ok").onclick=()=>{close();goal()};
    $("nw").onclick=()=>{Save.reset().finally(()=>location.reload())};
  }else{
    open(`<div class="row"><img src="${IMG.hero}" alt="Your character"><div><h3>Warmth Quest</h3><p style="margin:0">Heading home from a long trip, you find the tunnel buried by snow. Crews need a week to clear it, with a storm on the way. The only shelter is an empty cabin nearby. Survive seven days.</p></div></div><button class="pb" id="ok">Start day 1</button>`);
    $("ok").onclick=()=>{close();goal()};
  }
  },400); // wait for go() to finish, it closes any open card
})();
