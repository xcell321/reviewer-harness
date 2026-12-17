---
name: motion-scroll
description: 'Use when building scroll-driven motion: Lenis smooth scroll, IntersectionObserver reveals, hero parallax, sticky scrollytelling, timeline progress rails and year swaps, marquees, screenshot auto-pan, or a floating nav with an active-link pill.'
---

## Skill: motion-scroll

Scroll and navigation motion, grouped. Each recipe is a self-contained reference with code and `file:line` sources. Open the reference that matches the effect you need.

### Purpose

Scroll-driven motion: smooth scrolling, reveals, parallax, scrollytelling, progress rails, marquees, and scroll-aware navigation.
It prevents scroll handlers that jank, layout-thrashing scroll animations, and motion with no reduced-motion path.

### When to use

| Trigger | Example |
| --- | --- |
| The page needs inertial smooth scrolling | "Wire Lenis with a .7s ease-out cubic and a rAF loop" |
| Content must reveal or parallax as it scrolls | "Fade sections up with IntersectionObserver" |
| A section must pin while its steps advance | "Sticky work preview that swaps shots on scroll" |

Do NOT use when: the motion is a one-shot entrance — `motion-entrance` owns that; the motion follows the pointer — `motion-hover` owns that; the job is the animation principles themselves (easing, stagger, performance) — `motion-design` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-lenis-smooth-scroll](#skill-motion-lenis-smooth-scroll) | Lenis smooth scroll, rAF loop, anchor scrolling, scroll lock, low-end gate. |
| [motion-scroll-reveal](#skill-motion-scroll-reveal) | IntersectionObserver fade-up reveal (`.rv`), optional blur, reduced-motion. |
| [motion-scroll-reveal-pop](#skill-motion-scroll-reveal-pop) | Scale/rotate pop reveal with drag-to-place (guestbook notes). |
| [motion-hero-scroll-parallax](#skill-motion-hero-scroll-parallax) | Hero background/foreground parallax driven by scroll progress. |
| [motion-scrollytelling-sticky](#skill-motion-scrollytelling-sticky) | Sticky pinned section that advances steps while scrolling. |
| [motion-timeline-progress-spring](#skill-motion-timeline-progress-spring) | Spring-driven vertical progress fill + knob with scroll-spy. |
| [motion-timeline-year-swap](#skill-motion-timeline-year-swap) | Big year counter swap (slide up out / in) on active-item change. |
| [motion-marquee-loop](#skill-motion-marquee-loop) | Seamless infinite marquee, pause on hover, duplicate-content rule. |
| [motion-screenshot-pan](#skill-motion-screenshot-pan) | Auto-pan tall screenshots inside a fixed frame, gated by `.on`. |
| [motion-nav-floating-pill](#skill-motion-nav-floating-pill) | Nav turns into a blurred pill on scroll; sliding active-link pill. |

## Rules
- Prefer `transform`/`opacity`; avoid animating layout properties.
- Throttle scroll handlers with rAF; use `passive:true`.
- Always provide a `prefers-reduced-motion` path (instant state, no loop).
- Shared spring tuning lives in `motion-hover` → `motion-spring-physics.md`.
- If a recipe says "see motion-spring-physics", that is `motion-spring-physics` in the `motion-hover` skill.

---

## Full recipes

## Skill: motion-lenis-smooth-scroll

Smooth, momentum-based wheel scrolling. Lenis tweens the scroll position; native CSS `scroll-behavior:smooth` is the fallback. Skip on touch pointers, low-end devices, and reduced-motion.

### When to use
- Marketing/portfolio pages that want premium inertial scroll.
- Any page that also runs scroll-linked effects (parallax, progress bars) so they all read one smooth scrollY.

### Recipe
- `duration: .7`, easing `1-(1-t)^3` (ease-out cubic), `wheelMultiplier: 1.2`, `touchMultiplier: 1.5`, vertical only.
- Do NOT enable on `(pointer: coarse)` / touch, low-end devices, or `prefers-reduced-motion`.
- Keep one rAF loop; pause `raf` while the tab is hidden.
- Anchor links: `lenis.scrollTo(target, { duration: 1.1, offset: -80 })`; fall back to `window.scrollTo({behavior:'smooth'})`.

### Code
```js
(function(){
  if(!window.Lenis)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const coarse=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
  if(coarse||(window.__perf&&window.__perf.lowEnd))return;
  let raf=0;
  const lenis=new Lenis({
    duration:.7,
    easing:function(t){return 1-Math.pow(1-t,3)},
    orientation:'vertical', gestureOrientation:'vertical',
    smoothWheel:true, wheelMultiplier:1.2, touchMultiplier:1.5, infinite:false
  });
  window.lenis=lenis;
  function loop(time){ if(!document.hidden)lenis.raf(time); raf=requestAnimationFrame(loop); }
  raf=requestAnimationFrame(loop);
  addEventListener('pagehide',function(){cancelAnimationFrame(raf);lenis.destroy();window.lenis=null},{once:true});
})();

// anchor clicks → lenis.scrollTo (fallback to native)
document.addEventListener('click',function(e){
  const a=e.target.closest&&e.target.closest('a[href^="#"]'); if(!a)return;
  const href=a.getAttribute('href'); if(!href||href==='#')return;
  const target=document.getElementById(href.slice(1)); if(!target)return;
  e.preventDefault();
  const l=window.lenis;
  if(l&&l.scrollTo){ if(href==='#top')l.scrollTo(0,{duration:1.1}); else l.scrollTo(target,{duration:1.1,offset:-80}); }
  else{ const y=href==='#top'?0:target.getBoundingClientRect().top+window.scrollY-80; window.scrollTo({top:y,behavior:'smooth'}); }
});
```
```css
html{scroll-behavior:smooth}
.lenis,html.lenis body{height:auto;scroll-behavior:auto!important}
```

### Lock while a modal/panel is open
```js
function palLock(on){
  if(on){ window.lenis&&lenis.stop(); document.body.style.overflow='hidden'; }
  else { window.lenis&&lenis.start(); document.body.style.overflow=''; }
}
```

### Source
- `assets/js/main.js:34-82`
- `assets/css/style.css:11-12`

---

## Skill: motion-scroll-reveal

A `.rv` element starts at `opacity:0; translate3d(0,16px,0)` and, when it enters the viewport, gets `.vis` → `opacity:1; translate3d(0,0,0)`. Fires once, unobserve after.

### When to use
- Section headers, cards, rows that should rise into view.
- Any "as you scroll, content appears" effect.

### Recipe
- Transition: `opacity .7s` + `transform .7s` `cubic-bezier(.22,1,.36,1)` (ease-out).
- Stagger: per-element `--rvd` (transition-delay), e.g. `0.06s * index`.
- Observer: `rootMargin: '-60px 0px -60px 0px'`, once → `io.unobserve(el)`.
- Reduced motion: `opacity:1; transform:none; transition:none`.

### Code
```css
.rv{opacity:0;transform:translate3d(0,16px,0);
  transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1);
  transition-delay:var(--rvd,0s);will-change:opacity,transform}
.rv.vis{opacity:1;transform:translate3d(0,0,0)}
@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}}
```
```js
(function(){
  document.querySelectorAll('.rv[data-rvd],.rv-pop[data-rvd]')
    .forEach(el=>el.style.setProperty('--rvd',el.dataset.rvd+'s'));
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('vis'); io.unobserve(e.target); } });
  },{rootMargin:'-60px 0px -60px 0px'});
  document.querySelectorAll('.rv,.rv-pop').forEach(el=>io.observe(el));
})();
```
Usage: `<div class="rv" data-rvd="0.12">…</div>`.

### Source
- `assets/js/main.js:83-89`
- `assets/css/style.css:335-339`

---

## Skill: motion-scroll-reveal-pop

Variant of scroll-reveal where items "pop" in (scale + rotate) instead of sliding, then remain grabbable/draggable with a hover lift.

### When to use
- Guestbook / note walls, sticker grids, any playful card set.
- When a plain fade-up is too subtle.

### Recipe
- Entry: `opacity:0; scale:.9; rotate:-3deg` → `.vis{opacity:1;scale:1;rotate:0}` over `.3s cubic-bezier(.22,1,.36,1)`.
- Stagger via `--rvd` (e.g. `.02s` apart).
- Hover/focus: `translate:0 -2px; box-shadow`.
- Dragging: `scale:1.08`, raised z, grab cursor.
- Reduced motion: static.

### Code
```css
.rv-pop{opacity:0;scale:.9;rotate:-3deg;cursor:grab;will-change:opacity,scale,rotate;
  transition:opacity .3s cubic-bezier(.22,1,.36,1) var(--rvd,0s),
             scale .3s cubic-bezier(.22,1,.36,1) var(--rvd,0s),
             rotate .3s cubic-bezier(.22,1,.36,1) var(--rvd,0s),
             translate .2s ease,box-shadow .2s ease}
.rv-pop.vis{opacity:1;scale:1;rotate:0deg}
.rv-pop:hover,.rv-pop:focus-visible{translate:0 -2px;box-shadow:0 8px 24px -12px rgba(0,0,0,.6)}
.rv-pop.dragging{scale:1.08;z-index:20;cursor:grabbing;user-select:none;
  transition:scale .2s cubic-bezier(.22,1,.36,1),box-shadow .2s ease;box-shadow:0 18px 40px -12px rgba(0,0,0,.7)}
@media(prefers-reduced-motion:reduce){.rv-pop{opacity:1;scale:1;rotate:0deg;transition:none}}
```
```js
// drag: translate the element with the pointer, reset on release
document.querySelectorAll('.rv-pop').forEach(el=>{
  let sx=0,sy=0,drag=false;
  el.addEventListener('pointerdown',e=>{
    if(e.button)return; if(e.target.closest('a,button,input,textarea'))return;
    drag=true;sx=e.clientX;sy=e.clientY;el.classList.add('dragging');
    try{el.setPointerCapture(e.pointerId)}catch(_){}
  });
  el.addEventListener('pointermove',e=>{ if(!drag)return; el.style.translate=(e.clientX-sx)+'px '+(e.clientY-sy)+'px'; });
  function end(){ if(!drag)return; drag=false;el.classList.remove('dragging');el.style.translate=''; }
  el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end);
});
```
Note: if a drag starts, suppress the link/button default via `e.target.closest` guard (shown above).

### Source
- `assets/css/style.css:446-453`
- `assets/js/main.js:90-109`

---

## Skill: motion-hero-scroll-parallax

As the user scrolls through the hero, the content layer fades `1→0` and the decor/backdrop layer fades `1→.2`, both translating up. Equal split like GSAP `start start / end start`.

### When to use
- Full-viewport hero that should hand off to the next section elegantly.
- Fixed/absolute decor behind hero text that should not scroll rigidly.

### Recipe
- progress `p = clamp(scrollY / heroHeight, 0, 1)`.
- content: `opacity = max(0, 1 - p/0.7)`, `y = p * -120`.
- decor: `opacity = max(0.2, 1 - (1-0.2)*min(1, p/0.8))`, `y = p * -120`.
- rAF-throttle on scroll; skip writes when the rounded signature is unchanged.
- `min-width:1024px` only; reduced motion = static.

### Code
```js
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const hero=document.getElementById('top'), inner=hero&&hero.querySelector('.hero-inner');
  const decor=hero&&hero.querySelector('.hero-decor');
  if(!hero||!inner||!decor)return;
  const mq=matchMedia('(min-width: 1024px)');
  let active=mq.matches,ticking=false,h=0,last='';
  function measure(){h=hero.offsetHeight||inner.offsetHeight||0}
  function apply(){
    ticking=false;
    if(!active){ if(last!==''){[inner,decor].forEach(el=>{el.style.opacity='';el.style.transform=''});last=''} return; }
    if(h<=0)return;
    const p=Math.min(1,Math.max(0,(window.scrollY||window.pageYOffset||0)/h));
    const op=Math.max(0,1-p/0.7);                      // content gone at .7
    const dop=Math.max(0.2,1-(1-0.2)*Math.min(1,p/0.8));
    const sig=op.toFixed(4)+'|'+dop.toFixed(4); if(sig===last)return; last=sig;
    inner.style.opacity=op.toFixed(4);  inner.style.transform='translate3d(0,'+(p*-120).toFixed(2)+'px,0)';
    decor.style.opacity=dop.toFixed(4); decor.style.transform='translate3d(0,'+(p*-120).toFixed(2)+'px,0)';
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(apply)}}
  measure(); addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',function(){measure();last='';onScroll()});
  mq.addEventListener&&mq.addEventListener('change',e=>{active=e.matches;measure();last='';onScroll()});
  apply();
})();
```
```css
.hero-decor{position:absolute;inset:0;z-index:0;pointer-events:none;will-change:opacity,transform}
.hero-inner{position:relative;z-index:1}
```

### Source
- `assets/js/main.js:984-1019`
- `assets/css/style.css:673-679`

---

## Skill: motion-scrollytelling-sticky

A left column of items scrolls; a right sticky "browser" preview swaps its screenshot, the active tracker tab fills with a spring, and the address chip flips in/out — the item in the vertical center drives the state.

### When to use
- Portfolio "selected work" lists, case study indexes.
- Any scroll-linked master/detail where a mockup stays pinned.

### Recipe
- Active item: IntersectionObserver `rootMargin:'-45% 0px -50% 0px'` (center band).
- Tracker fill: spring (see `motion-spring-physics`), `scaleX` 0↔1, k=380 c=34 m=1.
- URL chip: WAAPI translateY out (−6px, .125s) → swap text → translateY in (.125s), ease `cubic-bezier(.22,1,.36,1)`.
- Shots/phone crossfade: opacity + scale(.02) over `.7s` ease-out.
- Tabs click → `lenis.scrollTo(itemTop-80, {duration:.6})`.
- Reduced motion: snap states.

### Code (JS core)
```js
const items=[...list.querySelectorAll('.work-item')];
const tabs=[...document.querySelectorAll('.work-preview .tab')];
const shots=[...document.querySelectorAll('.work-preview .shot')];
const phones=[...document.querySelectorAll('.work-preview .phone-shot')];
const fills=tabs.map(t=>t.querySelector('.fill'));
const sp=fills.map((f,k)=>{const s=spring(380,34,1);s.to(k===at?1:0);s.snap();return s});

function chaseTab(i){
  sp.forEach((s,k)=>s.to(k===i?1:0));
  if(!tabRaf){tabLast=performance.now();tabRaf=requestAnimationFrame(tabFrame)};
}
function tabFrame(now){
  const dt=Math.min((now-tabLast)/1000,.033); tabLast=now; let done=true;
  fills.forEach((f,k)=>{ if(!sp[k].step(dt))done=false; f.style.transform='scaleX('+sp[k].x.toFixed(4)+')'; });
  if(done){tabRaf=0;return} tabRaf=requestAnimationFrame(tabFrame);
}
// URL chip flip (WAAPI)
function swapUrl(txt){
  if(!urlEl||txt===urlEl.textContent)return;
  urlEl.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-6px)',opacity:0}],
    {duration:125,easing:'cubic-bezier(.22,1,.36,1)'}).finished.then(()=>{
      urlEl.textContent=txt;
      urlEl.animate([{transform:'translateY(6px)',opacity:0},{transform:'translateY(0)',opacity:1}],
        {duration:125,easing:'cubic-bezier(.22,1,.36,1)'});
    });
}
// active item drives state
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)go(items.indexOf(e.target))})},
  {rootMargin:'-45% 0px -50% 0px'});
items.forEach(el=>io.observe(el));
```
```css
.sticky-stack{position:sticky;top:0;display:flex;height:100vh;align-items:center}
.shot{position:absolute;inset:0;opacity:0;transform:scale(1.02);
  transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1)}
.shot.on{opacity:1;transform:scale(1)}
.track .fill{transform:scaleX(0);transform-origin:left;background:var(--acc)}
```

### Source
- `assets/js/main.js:658-718`
- `assets/css/style.css:830-903`

---

## Skill: motion-timeline-progress-spring

A vertical rail fills as you scroll through a list; the fill uses a spring (not a CSS transition) so it settles smoothly, and the knob rides the fill tip. Items become `.on` when centered.

### When to use
- Experience/journey timelines, changelog feeds, step-by-step sections.

### Recipe
- Raw progress: `p = clamp((viewportCenter - listTop) / listHeight, 0, 1)`.
- Spring: `k=120, c=30, m=1, rest=0.001` (see `motion-spring-physics`).
- Write `fill.style.transform='scaleY(p)'` (transform-origin top) and `knob.style.top = p*100%`.
- Active item: IntersectionObserver `rootMargin:'-45% 0px -50% 0px'`.
- Primed snap on first paint; reduced-motion = instant.

### Code
```js
const P={k:120,c:30,m:1,rest:0.001};
const sp=spring(P.k,P.c,P.m,P.rest);
let sraf=0,stime=0,primed=false,ticking=false;
function write(v){ fill.style.transform='scaleY('+v.toFixed(4)+')'; if(knob)knob.style.top=(v*100).toFixed(2)+'%'; }
function draw(){
  const now=performance.now(), dt=Math.min((now-stime)/1000,.033); stime=now;
  const done=sp.step(dt); write(Math.max(0,Math.min(1,done?sp.t:sp.x)));
  if(done){sraf=0;return} sraf=requestAnimationFrame(draw);
}
function chase(p,instant){
  if(instant||reduce){sp.to(p);sp.snap();write(p);return}
  sp.to(p); if(!sraf){stime=performance.now();sraf=requestAnimationFrame(draw)};
}
function paint(){
  ticking=false; const vh=innerHeight, r=list.getBoundingClientRect();
  const p=Math.max(0,Math.min(1,((vh*.5)-r.top)/Math.max(r.height,1)));
  chase(p,!primed); primed=true;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(paint)}},{passive:true});
paint();
```
```css
.tl-rail{position:absolute;left:0;top:0;bottom:0;width:1px;background:rgba(255,255,255,.08)}
.tl-fill{position:absolute;inset:0;background:color-mix(in srgb,var(--acc) 70%,transparent);
  transform:scaleY(0);transform-origin:top}
.tl-knob{position:absolute;left:-3px;top:0;width:7px;height:7px;border-radius:50%;
  background:var(--acc);box-shadow:0 0 12px color-mix(in srgb,var(--acc) 80%,transparent);transform:translateY(-50%)}
```

### Source
- `assets/js/main.js:1864-1898`
- `assets/css/style.css:177-186`

---

## Skill: motion-timeline-year-swap

When the active timeline item changes, a big year label swaps: old slides up out, new slides up in, both 500ms on `cubic-bezier(.22,1,.36,1)`. A cloned node lets both run simultaneously.

### When to use
- Sticky "now showing: 2024" style counters.
- Any large single value that updates on scroll-spy.

### Recipe
- Container: `position:relative; overflow:hidden`; the number is absolutely positioned.
- In: `journeyYear` from `opacity:0; translateY(100%)` → `opacity:1; none`.
- Old (`.swap-out`): `journeyYearOut` from `opacity:1; none` → `opacity:0; translateY(-100%)`.
- JS: clone current node → `.swap-out`, set new text on the live node → `.swap`, remove clone on `animationend`.
- Reduced motion: set text directly.

### Code
```css
.stage{position:relative;height:5.5rem;overflow:hidden}
.year{position:absolute;inset:0}
.year.swap{animation:journeyYear .5s cubic-bezier(.22,1,.36,1)}
.year.swap-out{animation:journeyYearOut .5s cubic-bezier(.22,1,.36,1);pointer-events:none}
@keyframes journeyYear{from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:none}}
@keyframes journeyYearOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-100%)}}
@media(prefers-reduced-motion:reduce){.year.swap,.year.swap-out{animation:none}}
```
```js
function swapYear(next){
  stage.querySelectorAll('.year.swap-out').forEach(el=>el.remove());
  const old=now.cloneNode(true);
  old.removeAttribute('id'); old.classList.remove('swap'); old.classList.add('swap-out');
  old.setAttribute('aria-hidden','true'); stage.appendChild(old);
  now.textContent=next;
  now.classList.remove('swap','swap-out'); void now.offsetWidth; now.classList.add('swap');
  old.addEventListener('animationend',()=>old.remove(),{once:true});
}
```

### Source
- `assets/css/style.css:166-171,195`
- `assets/js/main.js:1820-1850`

---

## Skill: motion-marquee-loop

A flex row translated from `0` to `-50%` forever. To make it seamless, render the content **twice** (the second copy is the visual duplicate), so at `-50%` the layout is identical to `0`.

### When to use
- Logo clouds, "trusted by" strips, screenshot reels, ticker text.

### Recipe
- `display:flex; width:max-content; animation: marquee-x 40s linear infinite; will-change:transform`.
- `@keyframes marquee-x{0%{transform:translateX(0)}to{transform:translateX(-50%)}}`.
- Duplicate children 2× (or 4×) for robustness; wrap in an overflow-hidden container with a horizontal fade mask.
- Hover → `animation-play-state:paused` (CSS or JS).
- Reduced motion → `animation:none`.

### Code
```css
.marquee-wrap{overflow:hidden;
  mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.marquee{display:flex;width:max-content;gap:24px;padding:8px 0;
  animation:marquee-x 40s linear infinite;will-change:transform}
.marquee:hover{animation-play-state:paused}
@keyframes marquee-x{0%{transform:translateX(0)}to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.marquee{animation:none}}
```
```html
<div class="marquee-wrap">
  <div class="marquee"><!-- copy A --><div class="item">…</div>…<!-- copy B (duplicate) --><div class="item">…</div>…</div>
</div>
```
```js
// optional: pause programmatically
mq.addEventListener('mouseenter',()=>{mq.style.animationPlayState='paused'});
mq.addEventListener('mouseleave',()=>{mq.style.animationPlayState='running'});
```

### Source
- `assets/css/style.css:95-108` (hero marquee), `:773-791` & `:905-923` (work marquee)
- `assets/js/main.js:719-727`

---

## Skill: motion-screenshot-pan

A tall screenshot is placed in an overflow-hidden frame and slowly translated up to reveal the rest of the page, then back (alternate), or looped for a stacked preview. Play state is gated so it only runs when the item is active.

### When to use
- Project/case previews showing a "live page walkthrough" inside a mockup.
- Any "scrolling screenshot" hero.

### Recipe
- Single image: `pan-y` over `var(--pan-duration,18s)` `cubic-bezier(.45,0,.55,1)` `infinite alternate`, `animation-play-state:paused` until `.on`.
- Stacked screens: `workPan` translate `0 → -47.4%` linear infinite (the `%` matches content height).
- Pause on hover; pause by default; reduced motion → `animation:none`.
- Set the travel distance with `--pan` (in px) so it adapts to image height.

### Code
```css
.shot-img{display:block;width:100%;height:auto;
  animation:pan-y var(--pan-duration,18s) cubic-bezier(.45,0,.55,1) infinite alternate;
  animation-play-state:paused}
.shot.on .shot-img{animation-play-state:running}
.shot-img:hover{animation-play-state:paused}
@keyframes pan-y{0%,10%{transform:translateY(0)}90%,to{transform:translateY(var(--pan,0))}}

.pan{display:flex;height:190%;flex-direction:column;
  animation:workPan var(--pan-dur,16s) linear infinite;animation-play-state:paused}
.shot.on .pan{animation-play-state:running}
@keyframes workPan{from{transform:translateY(0)}to{transform:translateY(-47.4%)}}
@media(prefers-reduced-motion:reduce){.pan,.shot-img{animation:none}}
```
JS (optional): set `--pan` from the image's overflow height:
```js
const overflow = img.offsetHeight - frame.offsetHeight;
frame.style.setProperty('--pan', (-overflow) + 'px');
```

### Source
- `assets/css/style.css:842-851`
- `assets/js/main.js:658-718` (toggles `.on`)

---

## Skill: motion-nav-floating-pill

Two related effects: (1) the nav container fades in a rounded pill background after 24px of scroll; (2) a moving highlight pill sits behind whichever section link is active, positioned by pixel with a smooth transition.

### When to use
- Sticky top nav on a dark hero.
- Nav where the active section should be highlighted.

### Recipe
- `.nav-in` transparent by default; `.nav-in.scrolled` adds border + `rgba(18,18,18,.75)` + blur + shadow, transitioned `.5s`.
- Toggle `.scrolled` when `scrollY > 24` (rAF-throttled), optional `force-pill` when mobile menu opens.
- Active pill: absolutely positioned `.nav-pill`; set `left`/`width` from the active link's rect; transition `left/width .3s cubic-bezier(.22,1,.36,1)`.
- Active section via IntersectionObserver `rootMargin:'-45% 0px -50% 0px'`.
- Reposition on resize + `load`.

### Code
```css
.nav-in{position:relative;height:56px;border-radius:9999px;border:1px solid transparent;
  background:transparent;transition:background-color .5s ease,border-color .5s ease,box-shadow .5s ease}
.nav-in.scrolled{border-color:rgba(255,255,255,.08);background:rgba(18,18,18,.75);
  box-shadow:0 8px 30px rgba(0,0,0,.35);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px)}
.nav-pill{position:absolute;top:0;left:0;height:100%;border-radius:9999px;
  background:rgba(255,255,255,.07);z-index:-1;pointer-events:none;opacity:0;
  transition:left .3s cubic-bezier(.22,1,.36,1),width .3s cubic-bezier(.22,1,.36,1),opacity .2s}
.nav-pill.show{opacity:1}
```
```js
// scroll state (rAF-throttled)
let tick=false;
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{
  tick=false; nav.classList.toggle('scrolled',(window.scrollY||0)>24);
})}},{passive:true});

// active pill
const list=document.querySelector('.links');
const links=[...list.querySelectorAll('a[href^="#"]')];
const pill=document.createElement('span'); pill.className='nav-pill'; list.appendChild(pill);
const byId={}; links.forEach(a=>byId[a.getAttribute('href').slice(1)]=a);
function place(a){const r=a.getBoundingClientRect(),lr=list.getBoundingClientRect();
  pill.style.left=(r.left-lr.left)+'px'; pill.style.width=r.width+'px'; pill.classList.add('show');}
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){
  const a=byId[e.target.id]; a?place(a):pill.classList.remove('show');
}})},{rootMargin:'-45% 0px -50% 0px'});
Object.keys(byId).forEach(id=>{const el=document.getElementById(id); if(el)io.observe(el)});
```

### Source
- `assets/css/style.css:23-43`
- `assets/js/main.js:110-124,170-223`

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Only `transform`/`opacity` are animated — no layout properties
- [ ] Scroll handlers throttled with rAF and `passive:true`
- [ ] A `prefers-reduced-motion` path exists (instant state, no loop)
- [ ] Spring tuning comes from the spring recipe in `motion-hover` (one source of truth)
- [ ] Lenis is skipped on touch pointers, low-end devices, and reduced motion

### Examples

**Do:** a `.rv` element fading up with `opacity .7s` + `transform .7s cubic-bezier(.22,1,.36,1)`, fired once by IntersectionObserver, instantly visible under reduced motion.

**Do not:** animating `top` in a scroll handler without rAF throttling, or enabling Lenis on a touch pointer with no reduced-motion escape.

### Sources

- Distilled from the portfolio site's own code — `assets/js/main.js` and `assets/css/style.css`. Every recipe cites its `file:line` source inline.
- [Lenis](https://github.com/darkroomengineering/lenis) — the smooth-scroll library behind the `motion-lenis-smooth-scroll` recipe (settings, rAF loop, and `scrollTo` usage follow the library's API).
- IntersectionObserver and the Web Animations API (WAAPI) — web platform APIs named in the recipes; no external docs cited.
- The GSAP ScrollTrigger comparison in the parallax recipe is an analogy only, not a source.

### Changelog

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped scroll skills, 10 recipes).

Apply this playbook to the following: $ARGUMENTS
