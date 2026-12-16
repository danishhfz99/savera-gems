"use strict";
/* The hands-on parts: the scroll film, the magnifying lens and the alexandrite lamp. Uses S, TODAY, $ from site.js. */

/* ---------- home: the camera moves closer to the stones as you scroll. A still photo if motion is off ---------- */
if($("#poster")&&gs){
  gsap.fromTo("#poster",{scale:1},{scale:1.18,transformOrigin:"85% 55%",ease:"none",scrollTrigger:{trigger:"#film",start:"top top",end:"bottom bottom",scrub:true}});
}

/* ---------- home: look closer ---------- */
const lens=$("#lens");
if(lens){
  const big=$("#big"),glass=$("#glass"),ZOOM=2.6;
  let x=.5,y=.5;
  const move=()=>{
    const w=lens.clientWidth,h=lens.clientHeight,d=glass.offsetWidth;
    /* where the photo really sits under object-fit:cover */
    const k=Math.max(w/(big.naturalWidth||16),h/(big.naturalHeight||9)),iw=(big.naturalWidth||16)*k,ih=(big.naturalHeight||9)*k;
    glass.style.transform=`translate(${x*w-d/2}px,${y*h-d/2}px)`;
    glass.style.backgroundSize=`${iw*ZOOM}px ${ih*ZOOM}px`;
    glass.style.backgroundPosition=`${d/2-(x*w+(iw-w)/2)*ZOOM}px ${d/2-(y*h+(ih-h)/2)*ZOOM}px`;
  };
  const show=i=>{
    const s=S[i];
    big.src=`img/${s[9]}.webp`;big.alt=s[10];glass.style.backgroundImage=`url(img/${s[9]}.webp)`;
    $("#readout").innerHTML=`<p class="rname">${s[2]}<span>${s[0]}</span></p><p>${s[8]}</p>`;
    $$("#swatches button").forEach((b,n)=>b.setAttribute("aria-pressed",n===i));
    if(gs)gsap.fromTo(big,{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.9,ease:"expo.out"});
  };
  $("#swatches").innerHTML=S.map((s,i)=>`<button type="button" data-i="${i}" style="--c:${s[11]}"><i></i>${s[2]}</button>`).join("");
  $("#swatches").addEventListener("click",e=>{const b=e.target.closest("button");if(b)show(+b.dataset.i);});
  const at=(px,py)=>{x=Math.min(1,Math.max(0,px));y=Math.min(1,Math.max(0,py));lens.classList.add("on");move();};
  const point=e=>{const r=lens.getBoundingClientRect();at((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);};
  lens.addEventListener("pointermove",point);lens.addEventListener("pointerdown",point);
  lens.addEventListener("pointerleave",()=>lens.classList.remove("on"));
  lens.addEventListener("blur",()=>lens.classList.remove("on"));
  lens.addEventListener("focus",()=>at(x,y));
  lens.addEventListener("keydown",e=>{
    const step={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.07],ArrowDown:[0,.07]}[e.key];if(!step)return;
    e.preventDefault();at(x+step[0],y+step[1]);
  });
  show(TODAY);
}

/* ---------- alexandrite: two photos, one lamp ---------- */
$("#alexPick")?.addEventListener("change",e=>$("#alex").classList.toggle("lamp",e.target.value==="lamp"));
