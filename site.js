"use strict";
/* Savera Gems: one script for all pages. Each block runs only if its element is on the page. */
const WHATSAPP=""; // put the shop's number here (e.g. "919800000000") to switch on "Send on WhatsApp"
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow=()=>innerWidth<=900;
const page=document.body.dataset.page;

/* [name, hindi, roman, bengali, planet, day, metal, finger, about, image, alt, colour] in weekday order, then Rahu, Ketu */
const S=[
["Ruby","माणिक","Manik","চুনি","Sun","Sunday","Gold","Ring","Worn for confidence, authority and recognition.","p-ruby","An oval red ruby","#9B1B30"],
["Pearl","मोती","Moti","মুক্তো","Moon","Monday","Silver","Little","Worn for a calm mind and steadier emotions.","p-pearl","A white pearl","#CFC6B6"],
["Red coral","मूंगा","Moonga","পলা","Mars","Tuesday","Gold or copper","Ring","Worn for courage, stamina and drive.","p-coral","A red coral cabochon","#C4452D"],
["Emerald","पन्ना","Panna","পান্না","Mercury","Wednesday","Gold","Little","Worn for clear speech, study and trade.","p-emerald","A green step-cut emerald","#1F6B4A"],
["Yellow sapphire","पुखराज","Pukhraj","পোখরাজ","Jupiter","Thursday","Gold","Index","Worn for wisdom, prosperity and family growth.","p-yellow","An oval yellow sapphire","#D9A520"],
["Diamond","हीरा","Heera","হীরে","Venus","Friday","Platinum or white gold","Middle","Worn for love, comfort and artistic gifts.","p-diamond","A round brilliant diamond","#A9BBC9"],
["Blue sapphire","नीलम","Neelam","নীলা","Saturn","Saturday","Silver or panchdhatu","Middle","Worn for discipline and long work. Try it only on an astrologer's advice.","p-blue","A cushion-cut blue sapphire","#1F3A8A"],
["Hessonite","गोमेद","Gomed","গোমেদ","Rahu","Saturday","Silver","Middle","Worn to cut through confusion and sudden obstacles. Ask an astrologer first.","p-hess","A honey-brown hessonite garnet","#9A5A1E"],
["Cat's eye","लहसुनिया","Lehsunia","বৈদূর্য","Ketu","Thursday","Silver","Ring","Worn for protection and spiritual focus. Ask an astrologer first.","p-cat","A cat's eye stone with its bright line","#8A8B4E"]
];
const key=i=>S[i][2].toLowerCase();
/* the Savera mark: the nine grahas in their mandala places, sun in the middle. Today's stone is drawn larger. */
const GRID=[3,5,1,4,0,2,8,6,7];
const TODAY=new Date().getDay(); // Sunday=0, same order as S
const mark=(cls="mark")=>`<svg class="${cls}" viewBox="0 0 30 30" aria-hidden="true">${GRID.map((s,n)=>`<circle cx="${5+n%3*10}" cy="${5+(n/3|0)*10}" r="${s===TODAY?4.6:2.9}" fill="${S[s][11]}" style="--n:${n}"/>`).join("")}</svg>`;

/* ---------- header, footer, dialogs ---------- */
const NAV=[["gemstones","Gemstones"],["learn","Stone stories"],["finder","Find your stone"],["book","Appointments"]];
const links=NAV.map(([h,t])=>`<a href="${h}.html"${page===h?' aria-current="page"':""}>${t}</a>`).join("");
document.body.insertAdjacentHTML("afterbegin",`<a class="skip" href="#main">Skip to content</a>
<header id="nav"><a class="brand" href="index.html">${mark()}<span>Savera</span></a>
<nav aria-label="Main">${links}</nav>
<div class="tools"><button data-open="search">Search</button><button data-open="bag">Bag <b id="count"></b></button><a class="btn" href="book.html">Book appointment</a><button class="menu-btn" data-open="menu">Menu</button></div></header>`);
document.body.insertAdjacentHTML("beforeend",`<footer id="visit"><div class="foot">
<div><h2>Come and see the stone</h2><address>Savera Gems<br>29B Zakaria Street<br>Kolkata 700073</address>
<a class="ul" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=29B+Zakaria+Street+Kolkata+700073">Open in Google Maps</a></div>
<nav aria-label="Footer">${links}</nav></div>
<p class="giant" aria-hidden="true">Savera</p>
<p class="fine">Gemstones are worn by tradition and belief. They are not medical, legal or financial advice. Pictures of stones are AI-generated illustrations. Ask to see the real stone at the shop.</p></footer>
<dialog id="menu"><button class="close" data-close>Close</button><nav>${links}</nav></dialog>
<dialog id="search"><button class="close" data-close>Close</button><label>Search stones<input id="q" type="search" autocomplete="off"></label><ul id="hits"></ul></dialog>
<dialog id="bag"><button class="close" data-close>Close</button><h2>Enquiry bag</h2><div id="bagBody"></div></dialog>`);

/* ---------- bag ---------- */
let bag=[];
function item(k){
  if(typeof k!=="string")return null;
  if(k.startsWith("stone:")){const s=S[+k.slice(6)];return s&&{name:`${s[0]} (${s[2]})`,info:"Stone enquiry",img:s[9]};}
}
try{const v=JSON.parse(localStorage.getItem("savera-bag"));if(Array.isArray(v))bag=v.filter(item);}catch(e){}
function drawBag(){
  $("#count").textContent=bag.length||"";
  try{localStorage.setItem("savera-bag",JSON.stringify(bag));}catch(e){}
  if(!bag.length){$("#bagBody").innerHTML="<p>Nothing here yet. Add a stone, then show the list at our counter.</p>";return;}
  const text="Savera Gems enquiry\n"+bag.map((k,i)=>`${i+1}. ${item(k).name}`).join("\n")+"\nPlease share price and availability.";
  $("#bagBody").innerHTML=bag.map(k=>{const it=item(k);return `<div class="row"><img src="img/${it.img}.webp" alt=""><div><b>${it.name}</b><small>${it.info}</small></div><button data-remove="${k}">Remove</button></div>`;}).join("")+sendBox(text,"Copy enquiry");
}
/* nothing is sent by the site itself: copy, or hand over to WhatsApp once a number is set */
function sendBox(text,label){
  return `<textarea readonly aria-label="Your message">${esc(text)}</textarea><div class="actions"><button type="button" class="btn" data-copy>${label}</button>${WHATSAPP?`<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}">Send on WhatsApp</a>`:""}</div>`;
}
function copyFrom(btn){
  const t=btn.closest("div").parentElement.querySelector("textarea");t.select();
  const done=ok=>btn.textContent=ok?"Copied":"Selected. Press Ctrl+C or long press";
  const old=()=>done(document.execCommand("copy"));
  navigator.clipboard?navigator.clipboard.writeText(t.value).then(()=>done(true),old):old();
}
function search(q){
  q=q.trim().toLowerCase();const hits=[];
  if(q){
    S.forEach((s,i)=>{if([s[0],s[1],s[2],s[3],s[4],s[8]].join(" ").toLowerCase().includes(q))hits.push(`<li><a href="gemstones.html#${key(i)}"><img src="img/${s[9]}.webp" alt=""><span><b>${s[0]}</b>, ${s[2]}<small>Linked with ${s[4]}</small></span></a></li>`);});
  }
  $("#hits").innerHTML=hits.join("")||(q?"<li>No match. Try a stone or a planet.</li>":"");
}
$("#q").addEventListener("input",e=>search(e.target.value));
let lenis=null;
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-open],[data-close],[data-add],[data-remove],[data-copy],#hits a,#menu a,dialog");
  if(!t)return;
  if(t.dataset.open){$("#"+t.dataset.open).showModal();lenis?.stop();}
  else if(t.hasAttribute("data-close"))t.closest("dialog").close();
  else if(t.dataset.add){if(!bag.includes(t.dataset.add))bag.push(t.dataset.add);drawBag();$("#bag").showModal();lenis?.stop();}
  else if(t.dataset.remove){bag=bag.filter(k=>k!==t.dataset.remove);drawBag();}
  else if(t.hasAttribute("data-copy"))copyFrom(t);
  else if(t.tagName==="A")t.closest("dialog").close(); // same-page hash links must not leave the dialog open
  else if(e.target===t){const r=t.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)t.close();}
});
$$("dialog").forEach(d=>d.addEventListener("close",()=>lenis?.start()));
drawBag();
const nav=$("#nav");
const solid=()=>nav.classList.toggle("solid",scrollY>24);
addEventListener("scroll",solid,{passive:true});solid();
function today(){const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);}

/* ---------- smooth scroll (not on the two form pages) ---------- */
const gs=window.gsap&&window.ScrollTrigger&&!reduce;
if(gs){
  gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  if(window.Lenis){
    lenis=new Lenis({lerp:.09,prevent:n=>n.tagName==="DIALOG"});
    lenis.on("scroll",ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
  }
}
const refresh=()=>window.ScrollTrigger&&ScrollTrigger.refresh();

/* ---------- background: slow warm light behind every page (Vanta fog). Plain ivory if motion or WebGL is off ---------- */
if(window.VANTA&&!reduce){
  const sky=document.createElement("div");sky.id="sky";sky.setAttribute("aria-hidden","true");document.body.prepend(sky);
  // shortcut: drawn at 1/4 size, fog is soft so it does not show; raise scale if old phones stutter
  try{VANTA.FOG({el:sky,baseColor:0xf5f1e9,highlightColor:0xfffdf6,midtoneColor:0xecd5a8,lowlightColor:0xd9c096,blurFactor:.55,speed:1.6,zoom:.9,scale:4,scaleMobile:4,mouseControls:false,touchControls:false,gyroControls:false});
    document.body.classList.add("lit")}
  catch(e){sky.remove()}
}

/* ---------- home: today's stone and the week (the film and the lens are in lab.js) ---------- */
if($("#track")){
  const s=S[TODAY];
  $("#today").innerHTML=`<a href="gemstones.html#${key(TODAY)}"><img src="img/${s[9]}.webp" alt=""><span>${s[5]} belongs to <b>${s[2]}</b>, the ${s[0].toLowerCase()}</span></a>`;
  $("#track").innerHTML=S.map((s,i)=>`<a class="day${i===TODAY?" now":""}" href="gemstones.html#${key(i)}" style="--c:${s[11]}">
    <b lang="hi" aria-hidden="true">${s[1]}</b><img src="img/${s[9]}.webp" alt="${s[10]}" loading="lazy">
    <span class="who"><em>${s[5]}${i===TODAY?", today":""}</em><strong>${s[2]}</strong><span>${s[0]}, for ${s[4]}</span></span></a>`).join("");
}

/* ---------- gemstones: the mandala ---------- */
const mandala=$("#mandala");
if(mandala){
  mandala.innerHTML=GRID.map(i=>{const s=S[i];return `<button type="button" role="tab" id="t-${key(i)}" aria-controls="stone" data-i="${i}" style="--c:${s[11]}"><img src="img/${s[9]}.webp" alt=""><span>${s[2]}</span></button>`;}).join("");
  let cur=-1;
  const show=(i,anim=true)=>{
    if(i===cur)return;cur=i;const s=S[i];
    $$("button",mandala).forEach(b=>{const on=+b.dataset.i===i;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;});
    $("#stone").innerHTML=`<div class="plinth" style="--c:${s[11]}"><b lang="hi" aria-hidden="true">${s[1]}</b><img src="img/${s[9]}.webp" alt="${s[10]}"></div>
     <div class="facts"><h2>${s[0]}</h2><p class="local"><span lang="hi">${s[1]}</span><span>${s[2]}</span><span lang="bn">${s[3]}</span></p>
     <p class="about">Linked with ${s[4]}. ${s[8]}</p>
     <dl><div><dt>First wear</dt><dd>${s[5]}</dd></div><div><dt>Metal</dt><dd>${s[6]}</dd></div><div><dt>Finger</dt><dd>${s[7]}</dd></div></dl>
     <div class="actions"><a class="btn" href="book.html">Ask an astrologer</a><button class="btn ghost" data-add="stone:${i}">Add to enquiry bag</button></div></div>`;
    if(anim&&window.gsap&&!reduce){
      gsap.fromTo("#stone img",{y:60,scale:.7,rotate:-25,opacity:0},{y:0,scale:1,rotate:0,opacity:1,duration:1,ease:"expo.out"});
      gsap.fromTo("#stone .facts>*",{y:24,opacity:0},{y:0,opacity:1,duration:.8,ease:"expo.out",stagger:.06});
    }
  };
  const fromHash=()=>{const i=S.findIndex((s,i)=>key(i)===location.hash.slice(1));show(i<0?TODAY:i);};
  mandala.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;show(+b.dataset.i);
    try{history.replaceState(null,"","#"+key(cur));}catch(e){}
    if(narrow())$("#stone").scrollIntoView({behavior:reduce?"auto":"smooth"});
  });
  mandala.addEventListener("keydown",e=>{
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];if(!step)return;
    e.preventDefault();const i=GRID[(GRID.indexOf(cur)+step+9)%9];show(i);$("#t-"+key(i)).focus();
  });
  addEventListener("hashchange",fromHash);fromHash();
}

/* ---------- finder ---------- */
// Moon's sidereal (Lahiri) sign, birth time taken as IST. Main lunar terms only, within about 0.5 degree.
function rashi(date,time){
  const d=(Date.parse(date+"T"+time+":00+05:30")-Date.UTC(2000,0,1,12))/864e5,r=x=>x*Math.PI/180;
  const M=r(134.963+13.064993*d),D=r(297.85+12.190749*d),F=r(93.272+13.22935*d),Ms=r(357.529+.9856*d);
  const lon=218.316+13.176396*d+6.289*Math.sin(M)+1.274*Math.sin(2*D-M)+.658*Math.sin(2*D)+.214*Math.sin(2*M)-.186*Math.sin(Ms)-.114*Math.sin(2*F);
  return Math.floor((((lon-23.853-.01397*d/365.25)%360+360)%360)/30);
}
console.assert(rashi("1947-08-15","00:00")===3,"rashi calculation broke");
const form=$("#find");
if(form){
  const R=[["Mesh (Aries)",2],["Vrishabh (Taurus)",5],["Mithun (Gemini)",3],["Kark (Cancer)",1],["Simha (Leo)",0],["Kanya (Virgo)",3],["Tula (Libra)",5],["Vrishchik (Scorpio)",2],["Dhanu (Sagittarius)",4],["Makar (Capricorn)",6],["Kumbh (Aquarius)",6],["Meen (Pisces)",4]];
  $("#rashiSel").innerHTML='<option value="">Choose your rashi</option>'+R.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join("");
  const setMode=()=>{const m=form.elements.mode.value;$$("[data-for]",form).forEach(l=>l.hidden=!l.dataset.for.split(" ").includes(m));$("#findErr").textContent="";};
  form.addEventListener("change",e=>{if(e.target.name==="mode")setMode();});setMode();
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const f=form.elements,m=f.mode.value,err=$("#findErr"),out=$("#result"),goal=f.goal.value;
    err.textContent="";let stone,why;
    const fail=(msg,el)=>{err.textContent=msg;out.hidden=true;el.focus();};
    if(m==="birth"){
      const dob=f.dob.value;
      if(!dob)return fail("Enter your date of birth.",f.dob);
      if(dob<"1920-01-01"||dob>today())return fail("Check the date of birth.",f.dob);
      let r;
      if(f.tob.value)r=rashi(dob,f.tob.value);
      else{r=rashi(dob,"00:00");if(r!==rashi(dob,"23:59"))return fail("The moon changed sign on that day. Enter your time of birth.",f.tob);}
      stone=R[r][1];why=`Your rashi works out to ${R[r][0]}. Its ruling graha is ${S[stone][4]}.`;
    }else if(m==="rashi"){
      if(f.rashi.value==="")return fail("Choose your rashi.",f.rashi);
      stone=R[+f.rashi.value][1];why=`${R[+f.rashi.value][0]} is ruled by ${S[stone][4]}.`;
    }else{
      if(goal==="")return fail("Choose what you want help with.",f.goal);
      stone=+goal;why="By tradition, this is the stone people wear for that. Check it against your chart before buying.";
    }
    const s=S[stone];
    out.innerHTML=`<div class="plinth" style="--c:${s[11]}"><b lang="hi" aria-hidden="true">${s[1]}</b><img src="img/${s[9]}.webp" alt="${s[10]}"></div>
     <div class="facts"><h2>Your stone is ${s[2]}</h2><p class="local"><span>${s[0]}</span><span lang="hi">${s[1]}</span><span lang="bn">${s[3]}</span></p>
     <p class="about">${why} ${s[8]}</p><p class="note">This is a first guide from one part of your chart, not a full kundli reading.</p>
     <div class="actions"><a class="btn" href="book.html">Confirm with an astrologer</a><button type="button" class="btn ghost" data-add="stone:${stone}">Add to enquiry bag</button></div></div>`;
    out.hidden=false;
    out.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
  });
}

/* ---------- booking, three steps. Astrologers, fees and times come from astrologers.js ---------- */
const rupees=n=>"₹"+n.toLocaleString("en-IN");
const isoDay=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
/* the next 14 days, from tomorrow, on which this astrologer has times */
function openDays(a,from=new Date()){
  return Array.from({length:14},(_,n)=>{const d=new Date(from);d.setHours(12,0,0,0);d.setDate(d.getDate()+n+1);return {d,iso:isoDay(d),times:a.hours[d.getDay()]||[]};})
    .filter(x=>x.times.length&&!(a.off||[]).includes(x.iso));
}
const t12=t=>{const [h,m]=t.split(":").map(Number);return `${h%12||12}:${String(m).padStart(2,"0")} ${h<12?"am":"pm"}`;};
{const x=openDays({hours:{1:["11:00"]},off:["2026-01-05"]},new Date(2026,0,1,12));console.assert(x.length===1&&x[0].iso==="2026-01-12"&&t12("17:00")==="5:00 pm","booking times broke");}
const AST=window.ASTROLOGERS||[];
$$("[data-fee-of]").forEach(el=>{const a=AST.find(x=>x.id===el.dataset.feeOf);if(a&&a.fee)el.textContent=rupees(a.fee);});
const book=$("#book");
if(book){
  const steps=$$(".step",book),dots=$$("#steps li");let at=0,who=null,days=[];
  const open=a=>a.fee&&openDays(a).length;
  $("#people").innerHTML=AST.map(a=>`<article class="who-card${a.img?"":" sample"}">${a.img?`<div class="arch"><img src="${esc(a.img)}" alt="Astrologer ${esc(a.name)}"></div>`:`<div class="arch" aria-hidden="true"><svg viewBox="0 0 100 125"><circle cx="50" cy="48" r="21"/><path d="M12 125c0-28 17-44 38-44s38 16 38 44Z"/></svg></div>`}
    <h2>${esc(a.name)}</h2><ul>${a.lines.map(l=>`<li>${esc(l)}</li>`).join("")}</ul><p class="fee">${a.fee?rupees(a.fee):"Fee"}<small>${a.fee?"Consultation fee":"To be announced"}</small></p>
    <div class="actions">${open(a)?`<button type="button" class="btn" data-who="${esc(a.id)}">Book ${esc(a.name.split(" ")[0])}</button>`:`<button type="button" class="btn ghost" disabled>Bookings not open</button>`}${a.profile?`<a class="ul" href="${esc(a.profile)}">Full profile</a>`:""}</div></article>`).join("");
  const chip=(name,value,inner,style="")=>`<label class="chip"${style}><input type="radio" name="${name}" value="${value}"><span>${inner}</span></label>`;
  const times=()=>{const day=days.find(x=>x.iso===new FormData(book).get("date"));$("#times").innerHTML=day?day.times.map(t=>chip("time",t12(t),t12(t))).join(""):`<p class="note">Pick a day first</p>`;};
  const pick=a=>{
    who=a;days=openDays(a);
    $("#withName").textContent=a.name;$("#withFee").textContent="Consultation fee "+rupees(a.fee);
    $("#sample").hidden=!a.sample;
    $("#days").innerHTML=days.map(({d,iso})=>chip("date",iso,`<small>${d.toLocaleDateString("en-IN",{weekday:"short"})}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("en-IN",{month:"short"})}</small>`,` style="--c:${S[d.getDay()][11]}"`)).join("");
    times();
  };
  $("#days").addEventListener("change",times);
  $("#people").addEventListener("click",e=>{
    const b=e.target.closest("[data-who]");if(!b)return;
    pick(AST.find(a=>a.id===b.dataset.who));go(0);$("#flow").scrollIntoView({behavior:reduce?"auto":"smooth"});
  });
  const first=AST.find(open);
  $("#flow").hidden=!first;
  if(first)pick(first);
  const val=n=>String(new FormData(book).get(n)||"").trim();
  const go=n=>{
    at=n;steps.forEach((s,i)=>s.hidden=i!==n);
    dots.forEach((d,i)=>{d.classList.toggle("done",i<n);i===n?d.setAttribute("aria-current","step"):d.removeAttribute("aria-current");});
    $("#bookErr").textContent="";
    if(window.gsap&&!reduce)gsap.fromTo(steps[n].children,{x:36,opacity:0},{x:0,opacity:1,duration:.7,ease:"expo.out",stagger:.05});
    const h=$("h2",steps[n]);h.tabIndex=-1;h.focus({preventScroll:true});
    if($("#flow").getBoundingClientRect().top<0)$("#flow").scrollIntoView({behavior:reduce?"auto":"smooth"});
  };
  const bad=(msg,name)=>{$("#bookErr").textContent=msg;const el=book.elements[name];if(el)(el.focus?el:el[0]).focus();return false;};
  const valid=()=>{
    if(at===0){
      if(!val("date"))return bad("Pick a day.","date");
      if(!val("time"))return bad("Pick a time.","time");
    }else if(at===1){
      if(!val("name"))return bad("Enter your name.","name");
      if(!/^[6-9][0-9]{9}$/.test(val("phone")))return bad("Enter a 10 digit mobile number.","phone");
      if(!val("dob")||val("dob")<"1920-01-01"||val("dob")>today())return bad("Enter your date of birth.","dob");
      if(!val("pob"))return bad("Enter your place of birth.","pob");
    }
    return true;
  };
  book.addEventListener("submit",e=>{
    e.preventDefault();
    if(!valid())return;
    if(at===1){
      const day=days.find(x=>x.iso===val("date")).d.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"});
      const rows=[["With",who.name],["Fee",rupees(who.fee)],["Where","29B Zakaria Street"],["Day",day],["Time",val("time")],["Name",val("name")],["Mobile",val("phone")],["Born",val("dob")+(val("tob")?", "+val("tob"):", time not known")],["Birth place",val("pob")]];
      if(val("ask"))rows.push(["Question",val("ask")]);
      $("#slip").innerHTML=`<div class="ticket">${mark()}<dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
       <p class="warn"><b>Not booked yet.</b> Nothing has been sent. ${WHATSAPP?"Send this to us on WhatsApp":"Copy this and give it to us at 29B Zakaria Street"}, and we confirm the time.</p>${sendBox("Consultation request, Savera Gems\n"+rows.map(r=>r.join(": ")).join("\n"),"Copy my request")}`;
    }
    go(at+1);
  });
  book.addEventListener("click",e=>{if(e.target.closest("[data-back]"))go(at-1);});
  steps.forEach((s,i)=>s.hidden=i!==0);
}

/* ---------- entrances ---------- */
if(gs){
  document.fonts.ready.then(()=>{
    const h=$("h1");
    if(h&&window.SplitText){
      gsap.registerPlugin(SplitText);
      const sp=new SplitText(h,{type:"lines,words",mask:"lines"});
      gsap.from(sp.words,{yPercent:110,duration:1.2,ease:"expo.out",stagger:.07});
    }
    $$("[data-rise]").forEach(el=>gsap.from(el,{y:56,opacity:0,duration:1.1,ease:"expo.out",scrollTrigger:{trigger:el,start:"top 90%"}}));
    $$("[data-zoom]").forEach(el=>gsap.fromTo(el,{scale:1.2},{scale:1,ease:"none",scrollTrigger:{trigger:el.parentElement,start:"top bottom",end:"bottom top",scrub:true}}));
    $$("[data-unveil]").forEach(el=>gsap.from(el,{clipPath:"inset(100% 0 0 0 round 999px 999px 16px 16px)",duration:1.4,ease:"expo.out",scrollTrigger:{trigger:el,start:"top 85%"}}));
    $$("[data-drift]").forEach(im=>gsap.fromTo(im,{yPercent:-6,scale:1.14},{yPercent:6,scale:1.14,ease:"none",scrollTrigger:{trigger:im.parentElement,start:"top bottom",end:"bottom top",scrub:true}}));
    const track=$("#track");
    if(track){
      gsap.matchMedia().add("(min-width:901px)",()=>{
        const far=()=>track.scrollWidth-innerWidth;
        const tw=gsap.to(track,{x:()=>-far(),ease:"none",scrollTrigger:{trigger:"#week",pin:true,scrub:.6,end:()=>"+="+far(),invalidateOnRefresh:true}});
        $$(".day img",track).forEach(im=>gsap.fromTo(im,{xPercent:-7,scale:1.2},{xPercent:7,scale:1.2,ease:"none",scrollTrigger:{trigger:im.parentElement,containerAnimation:tw,start:"left right",end:"right left",scrub:true}}));
      });
    }
    gsap.from(".giant",{yPercent:60,opacity:0,ease:"none",scrollTrigger:{trigger:"footer",start:"top bottom",end:"bottom bottom",scrub:true}});
    refresh();
  });
  addEventListener("load",refresh);
}
