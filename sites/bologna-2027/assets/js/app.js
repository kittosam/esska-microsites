const PAGES=["welcome","programme","venue","registration","industry","contacts"];
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.1,rootMargin:"0px 0px -6% 0px"});
function obs(r){(r||document).querySelectorAll(".rv:not(.in)").forEach(el=>{el.classList.add("pre");io.observe(el)})}
obs();
function go(id){
  const t=document.getElementById(id);
  PAGES.forEach(p=>{if(p!==id)document.getElementById(p).hidden=true});
  t.hidden=false; t.classList.remove("pg"); void t.offsetWidth; t.classList.add("pg");
  document.querySelectorAll('.nav a[data-go]').forEach(a=>a.classList.toggle('on',a.dataset.go===id));
  scrollTo({top:0,behavior:"auto"}); obs(t);
}
document.addEventListener("click",e=>{const l=e.target.closest("[data-go]");if(!l)return;e.preventDefault();go(l.dataset.go)});
const nav=document.getElementById("nav"),stick=document.getElementById("stick");
function darkCheck(){
  const bar=document.getElementById("stick"); if(!bar) return;
  const r=bar.getBoundingClientRect(); const y=r.top+r.height/2;
  let over=false;
  document.querySelectorAll(".bleed:not([hidden]) , footer").forEach(el=>{
    if(el.closest("main") && el.closest("main").hidden) return;
    const b=el.getBoundingClientRect();
    if(b.top < y && b.bottom > y) over=true;
  });
  bar.classList.toggle("onlight", over);
}
addEventListener("scroll",()=>{document.body.classList.toggle("scrolled",scrollY>40);darkCheck();nav.classList.toggle("stuck",scrollY>10);stick.classList.toggle("show",scrollY>260)},{passive:true});
const cio=new IntersectionObserver(es=>{es.forEach(e=>{
  if(!e.isIntersecting)return;
  const el=e.target, end=+el.dataset.to; let t0=null;
  requestAnimationFrame(function step(ts){
    if(!t0)t0=ts;
    const k=Math.min((ts-t0)/1300,1);
    el.textContent=Math.round(end*(1-Math.pow(1-k,3)));
    if(k<1)requestAnimationFrame(step);
  });
  cio.unobserve(el);
})},{threshold:.6});
document.querySelectorAll("[data-to]").forEach(el=>cio.observe(el));

/* Bologna: 26-27 June 2027 at the Isokinetic Campus (ESSKA, 2026-09-29). The 09:00
   start is assumed until the programme gives the real one. EARLY_RATE stays null until
   ESSKA confirms the fees: the fee countdown then hides and shows TBC. Set it in
   Bologna time, e.g. EARLY_RATE="2027-MM-DDT23:59:59+02:00" (+01:00 before 28 March
   2027). With MEETING_START null the utility strip shows month and city instead. */
const MEETING_START="2027-06-26T09:00:00+02:00";
const EARLY_RATE="2027-03-31T23:59:59+02:00";   /* early rate: 1 December 2026 to 31 March 2027 (ESSKA, October 2026) */

/* Registration opens Monday 14 December 2026 (Bologna time). Until then the Register
   buttons ([data-reg]) open the Registration page; from then on they open the ESSKA
   registration form, and wording carrying data-reg-open switches to its "open" text. */
const REG_OPEN="2026-12-14T00:00:00+01:00";
const REG_URL="https://www.esska.org/events/register.aspx?id=2102035";
if(REG_OPEN && Date.now()>=new Date(REG_OPEN).getTime()){
  document.querySelectorAll("[data-reg]").forEach(a=>{
    a.removeAttribute("data-go"); a.href=REG_URL; a.target="_blank"; a.rel="noopener";
  });
  const cta=document.getElementById("regCta");
  if(cta){
    const a=document.createElement("a");
    a.className="pill"; a.href=REG_URL; a.target="_blank"; a.rel="noopener";
    a.innerHTML=cta.innerHTML; a.querySelector("span").textContent="Register on esska.org";
    cta.replaceWith(a);
  }
  document.querySelectorAll("[data-reg-open]").forEach(e=>e.innerHTML=e.dataset.regOpen);
}
/* The early-rate deadline is the last moment of a day in the meeting's own time zone.
   Formatting that instant in the reader's time zone moved the date on by a day for
   anyone further east, so the label is built from the date part of EARLY_RATE and
   formatted in UTC: the same date for every reader. */
const ER_DAY = EARLY_RATE ? (([y,m,d]) => new Date(Date.UTC(y, m - 1, d)))(
  EARLY_RATE.slice(0, 10).split("-").map(Number)) : null;

if(MEETING_START){
  const MEET=new Date(MEETING_START).getTime();
  const meetTick=()=>{
    const d=document.getElementById("uD"); if(!d) return;
    let m=MEET-Date.now(); if(m<0) m=0;
    const s=Math.floor(m/1000);
    d.textContent=Math.floor(s/86400);
    document.getElementById("uH").textContent=String(Math.floor(s%86400/3600)).padStart(2,"0");
    document.getElementById("uM").textContent=String(Math.floor(s%3600/60)).padStart(2,"0");
    const d2=document.getElementById("uD2"); if(d2) d2.textContent=Math.floor(s/86400);
  };
  meetTick(); setInterval(meetTick,20000);
}else{
  document.getElementById("cd").hidden=true;
  document.getElementById("cdTba").hidden=false;
}

if(EARLY_RATE){
  const DL=new Date(EARLY_RATE).getTime(), pad=n=>String(n).padStart(2,"0");
  const txt=ER_DAY.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  /* the header tab and the sticky bar give the early-rate date as "until …" */
  const erOpts={day:"numeric",month:"long",timeZone:"UTC"};
  document.querySelectorAll(".er-until-short").forEach(el=>el.textContent="until "+ER_DAY.toLocaleDateString("en-GB",erOpts));
  document.querySelectorAll(".er-until").forEach(el=>el.textContent="until "+ER_DAY.toLocaleDateString("en-GB",{...erOpts,year:"numeric"}));
  ["erDate","erDate2","erDate3"].forEach(id=>{const el=document.getElementById(id); if(el) el.textContent=txt;});
  const tick=()=>{let m=DL-Date.now();if(m<0)m=0;const s=Math.floor(m/1000);
    cD.textContent=Math.floor(s/86400);cH.textContent=pad(Math.floor(s%86400/3600));
    cM.textContent=pad(Math.floor(s%3600/60));cS.textContent=pad(s%60)};
  tick();setInterval(tick,1000);
}else{
  ["erCount","erNote"].forEach(id=>{const el=document.getElementById(id); if(el) el.hidden=true;});
}

/* hero artwork follows the pointer a little. Skipped for reduced motion and on
   stacked layouts, where the artwork is a banner rather than a side panel. */
(function(){
  const hero=document.querySelector(".hero"), art=document.querySelector(".hero .art");
  if(!hero||!art) return;
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  if(!matchMedia("(min-width:1081px)").matches) return;
  hero.addEventListener("pointermove",e=>{
    const r=hero.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    art.style.setProperty("--px",(x*-24).toFixed(1)+"px");
    art.style.setProperty("--py",(y*-14).toFixed(1)+"px");
  },{passive:true});
  hero.addEventListener("pointerleave",()=>{
    art.style.setProperty("--px","0px"); art.style.setProperty("--py","0px");
  });
})();





/* ---------------------------------------------------------------------------
   Programme: one day at a time, live search, and blocks that open on click.
   The whole header row is the button, so there is no separate show/hide link.
   --------------------------------------------------------------------------- */
(function(){
  const days = document.getElementById("progDays");
  if(!days) return;
  const q = document.getElementById("progQ");
  const empty = document.getElementById("progEmpty");
  const chips = [...document.querySelectorAll(".pchip")];
  let term = "", activeDay = "1";

  const rows = [...days.querySelectorAll(".prow")];
  rows.forEach(r => r.querySelectorAll(".ptitle,.ptx,.psp,.psub:not(.psub-note),.pnote-t").forEach(
    el => el.dataset.raw = el.textContent));

  const esc = t => t.replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  const paint = (el, t) => {
    const raw = el.dataset.raw;
    if(!t){ el.textContent = raw; return false; }
    const i = raw.toLowerCase().indexOf(t);
    if(i < 0){ el.textContent = raw; return false; }
    el.innerHTML = esc(raw.slice(0,i)) + "<mark>" + esc(raw.slice(i,i+t.length)) +
                   "</mark>" + esc(raw.slice(i+t.length));
    return true;
  };

  const setOpen = (row, open) => {
    const btn = row.querySelector(".prow-btn");
    if(!btn) return;
    row.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    row.querySelector(".ptalks-wrap").hidden = !open;
  };

  function apply(){
    let shown = 0;
    days.querySelectorAll(".pday").forEach(d => d.hidden = d.dataset.day !== activeDay);
    rows.forEach(row => {
      if(row.dataset.day !== activeDay) return;
      const isBreak = row.classList.contains("break");
      let hit = false;
      row.querySelectorAll(".ptitle,.ptx,.psp,.psub:not(.psub-note),.pnote-t").forEach(el => { if(paint(el, term)) hit = true; });
      const visible = isBreak ? !term : (!term || hit);
      row.hidden = !visible;
      if(visible && !isBreak) shown++;
      if(visible && term){
        setOpen(row, true);          /* a search result opens itself */
      }
    });
    empty.hidden = shown > 0;
  }

  q.addEventListener("input", e => { term = e.target.value.trim().toLowerCase(); apply(); });
  chips.forEach(c => c.addEventListener("click", () => {
    activeDay = c.dataset.filter;
    chips.forEach(x => x.setAttribute("aria-pressed", x === c ? "true" : "false"));
    apply();
  }));
  document.getElementById("progClear").addEventListener("click", () => {
    term = ""; q.value = ""; apply(); q.focus();
  });

  days.addEventListener("click", e => {
    const btn = e.target.closest(".prow-btn");
    if(btn){
      const row = btn.closest(".prow");
      setOpen(row, btn.getAttribute("aria-expanded") !== "true");
      return;
    }
    const c = e.target.closest(".pcollapse");
    if(c){
      const expand = c.textContent.trim() === "Expand all";
      c.closest(".pday").querySelectorAll(".prow").forEach(r => setOpen(r, expand));
      c.textContent = expand ? "Collapse all" : "Expand all";
    }
  });

  apply();
})();

/* The hero fills the screen below the utility bar and nav, so the section
   underneath only appears once you scroll. Their combined height changes when
   the nav wraps, so it is measured rather than hard-coded. Skipped while
   scrolled, because the utility bar collapses then and the hero is already
   out of view. */
(function(){
  const util = document.getElementById("util"), nav = document.getElementById("nav");
  if(!util || !nav) return;
  const setChrome = () => {
    if(document.body.classList.contains("scrolled")) return;
    document.documentElement.style.setProperty(
      "--chrome", (util.offsetHeight + nav.offsetHeight) + "px");
  };
  setChrome();
  /* the nav grows a little once Manrope has loaded, so measure again then:
     otherwise the hero is sized against the fallback font and overshoots */
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(setChrome);
  addEventListener("resize", setChrome, {passive:true});
})();

/* Registration: mark the fee period that applies today, or the first one
   still to come, in both the period cards and the fee table columns. */
(function(){
  const periods=[...document.querySelectorAll(".fee-period")];
  if(!periods.length) return;
  const now=Date.now();
  let key=null, live=false;
  for(const p of periods){
    const s=new Date(p.dataset.start).getTime(), e=new Date(p.dataset.end).getTime();
    if(now>=s && now<=e){ key=p.dataset.period; live=true; break; }
    if(now<s && !key) key=p.dataset.period;
  }
  /* no period dates confirmed yet: the first period is the one that opens first */
  if(!key && periods.every(p=>!p.dataset.start)) key=periods[0].dataset.period;
  if(!key) return;
  document.querySelectorAll('[data-period="'+key+'"]').forEach(el=>el.classList.add(live?"is-now":"is-next"));
  const tag=document.querySelector('.fee-period[data-period="'+key+'"] .fp-tag');
  if(tag){ tag.textContent=live?"Current rate":"Opens first"; tag.hidden=false; }
})();

/* Enquiry form: until a form service is set up, Send enquiry opens the visitor's own
   email app with a message to the organising team, addressed and filled in from the
   fields. Nothing is sent from the page itself. */
(function(){
  const form = document.querySelector(".form[data-mailto]");
  if(!form) return;
  const btn = form.querySelector("button.pill"), note = form.querySelector(".form-note");
  const val = id => (document.getElementById(id) || {value:""}).value.trim();
  btn.addEventListener("click", () => {
    const name = val("n"), email = val("e"), topic = val("t"), msg = val("m");
    if(!msg){
      if(note) note.textContent = "Please write your message first.";
      document.getElementById("m").focus();
      return;
    }
    const subject = "Enquiry: " + topic + " (" + form.dataset.meeting + ")";
    const body = msg + "\n\n" + [name, email].filter(Boolean).join("\n");
    location.href = "mailto:" + form.dataset.mailto +
      "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    if(note) note.textContent = "Your email app should now open with the message ready. Press send there to reach the organising team.";
  });
})();

/* Phone menu: the six links live in a panel behind a menu button. The button and the
   panel only exist on narrow screens (CSS), so this does nothing on a desktop. */
(function(){
  const btn=document.getElementById("navBurger"), menu=document.getElementById("menu"),
        nav=document.getElementById("nav");
  if(!btn||!menu) return;
  const set=open=>{
    document.body.classList.toggle("menu-open",open);
    nav.classList.toggle("is-open",open);
    btn.setAttribute("aria-expanded",open?"true":"false");
  };
  btn.addEventListener("click",()=>set(!document.body.classList.contains("menu-open")));
  menu.addEventListener("click",e=>{ if(e.target.closest("a")) set(false); });
  addEventListener("keydown",e=>{ if(e.key==="Escape") set(false); });
  /* a tap outside the panel closes it */
  document.addEventListener("click",e=>{
    if(!document.body.classList.contains("menu-open")) return;
    if(e.target.closest("#menu")||e.target.closest("#navBurger")) return;
    set(false);
  });
  addEventListener("resize",()=>{ if(innerWidth>760) set(false); });
})();

/* Phone only: the figures band scrolls itself, one card at a time, and the dots
   follow it. It stops as soon as the reader swipes, and never runs for anyone who
   asks for reduced motion. */
(function(){
  const row=document.querySelector(".band-num .grid"), dots=document.querySelector(".band-dots");
  if(!row||!dots) return;
  const cards=[...row.querySelectorAll(".n")];
  cards.forEach(()=>dots.appendChild(document.createElement("i")));
  const marks=[...dots.children];
  const phone=()=>matchMedia("(max-width:760px)").matches;
  const reduce=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
  let timer=null, paused=false, i=0;
  const nearest=()=>{
    /* the card whose middle is closest to the middle of the row, so the last card
       still counts even when the row cannot scroll any further */
    const mid=row.scrollLeft+row.clientWidth/2;
    let best=0, d=1e9;
    cards.forEach((c,k)=>{
      const x=Math.abs(c.offsetLeft+c.offsetWidth/2-mid);
      if(x<d){d=x;best=k}
    });
    return best;
  };
  const paint=()=>{const n=nearest(); marks.forEach((m,k)=>m.classList.toggle("on",k===n));};
  const centreOf=c=>{
    /* the cards snap on their middle, so scroll to where the card sits centred */
    const max=row.scrollWidth-row.clientWidth;
    return Math.max(0,Math.min(max,c.offsetLeft-(row.clientWidth-c.offsetWidth)/2));
  };
  const step=()=>{
    if(paused||!phone()||document.hidden) return;
    i=(nearest()+1)%cards.length;
    row.scrollTo({left:centreOf(cards[i]),behavior:"smooth"});
  };
  const start=()=>{ if(timer||reduce()||!phone()) return; timer=setInterval(step,3600); };
  const stop=()=>{ clearInterval(timer); timer=null; };
  row.addEventListener("scroll",paint,{passive:true});
  ["pointerdown","touchstart","wheel"].forEach(e=>row.addEventListener(e,()=>{paused=true;stop()},{passive:true}));
  addEventListener("resize",()=>{ phone()?start():stop(); paint(); },{passive:true});
  /* only once the band is on screen */
  new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop()),{threshold:.35})
    .observe(row);
  paint();
})();

/* Photo slideshows: fade from one picture to the next, with arrows and dots. It moves
   on its own until someone touches it, and never for anyone who asks for reduced
   motion or while the tab is in the background. */
(function(){
  document.querySelectorAll(".slideshow").forEach(box=>{
    const slides=[...box.querySelectorAll(".ss-slide")];
    if(slides.length<2) return;
    const dots=box.querySelector(".ss-dots");
    const reduce=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
    let i=0, timer=null, paused=false;
    slides.forEach((s,k)=>{
      const b=document.createElement("button");
      b.type="button"; b.setAttribute("aria-label","Photograph "+(k+1));
      b.addEventListener("click",()=>{stop();show(k);});
      dots.appendChild(b);
    });
    const marks=[...dots.children];
    function show(n){
      i=(n+slides.length)%slides.length;
      slides.forEach((s,k)=>s.classList.toggle("is-on",k===i));
      marks.forEach((m,k)=>m.setAttribute("aria-current",k===i?"true":"false"));
    }
    function start(){ if(timer||reduce()) return;
      timer=setInterval(()=>{ if(!paused&&!document.hidden) show(i+1); }, +box.dataset.autoplay||6000); }
    function stop(){ clearInterval(timer); timer=null; }
    box.querySelector(".ss-prev").addEventListener("click",()=>{stop();show(i-1);});
    box.querySelector(".ss-next").addEventListener("click",()=>{stop();show(i+1);});
    box.addEventListener("pointerenter",()=>paused=true);
    box.addEventListener("pointerleave",()=>paused=false);
    box.addEventListener("focusin",()=>paused=true);
    box.addEventListener("focusout",()=>paused=false);
    /* only while it is on screen */
    new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop()),{threshold:.3}).observe(box);
    show(0);
  });
})();

/* Page headers: the text block of each inner page's banner (and of the Contacts header)
   starts on the same left edge as the words "Focus Meeting 2027" in the site header.
   The header and the page content use different widths, so the offset is measured from
   the footer's content edge, which never moves. Desktop layout only. */
(function(){
  const bn=document.querySelector(".brand .bn"), ref=document.querySelector("footer .wrap");
  if(!bn||!ref) return;
  const root=document.documentElement;
  const set=()=>{
    if(innerWidth<1081){ root.style.removeProperty("--edge-shift"); return; }
    const r=ref.getBoundingClientRect(), pad=parseFloat(getComputedStyle(ref).paddingLeft)||0;
    /* only ever to the left: on narrower windows the wording sits further right than the
       page margin, and the banners stay on the margin */
    root.style.setProperty("--edge-shift", Math.min(0,Math.round(bn.getBoundingClientRect().left-(r.left+pad)))+"px");
  };
  set();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(set);
  addEventListener("load", set);
  addEventListener("resize", set, {passive:true});
  /* the header shrinks once the page is scrolled, which moves the wording: measure only at the top */
  addEventListener("scroll", ()=>{ if(scrollY<5) set(); }, {passive:true});
})();
