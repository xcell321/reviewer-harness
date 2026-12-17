---
name: motion-hover
description: 'Use when building pointer/hover motion: spring physics, 3D card tilt, cursor spotlight, floating hover-preview cards, drag-with-spring chips and notes, or a consistent set of CSS hover micro-interactions.'
---

## Skill: motion-hover

Pointer- and hover-driven motion, grouped. Start with the spring reference if you need smooth chasing or settling; the others build on it.

### Purpose

Pointer- and hover-driven motion: spring chasing, 3D tilt, cursor spotlights, pointer-following preview cards, and drag-with-spring interactions.
It prevents hover motion that lags the pointer, animates layout properties, or keeps running after the pointer leaves.

### When to use

| Trigger | Example |
| --- | --- |
| An element must chase the pointer or settle after release | "Tilt the photo card toward the cursor with a spring" |
| A card needs a cursor-following glow or preview | "Spotlight follows the mouse across feature cards" |
| Chips or notes must be draggable and settle | "Drag toolkit chips freely, spring back on release" |

Do NOT use when: the motion is a one-shot entrance — `motion-entrance` owns that; the motion is scroll-driven — `motion-scroll` owns that; the job is a ready-made animated component — `vengeance-ui` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-spring-physics](#skill-motion-spring-physics) | Dependency-free spring integrator + tuning table (tilt, follow, drag, progress). |
| [motion-card-3d-tilt](#skill-motion-card-3d-tilt) | Spring `rotateX/rotateY` tilt, cursor glow, image crossfade. |
| [motion-spotlight-follow](#skill-motion-spotlight-follow) | `--mx/--my` spotlight glow + masked accent ring, optional tilt. |
| [motion-skill-hover-card](#skill-motion-skill-hover-card) | Portal preview card follows pointer, WAAPI body swap, pin. |
| [motion-toolkit-drag-spring](#skill-motion-toolkit-drag-spring) | Free-drag chips, elastic bounds, spring settle, tidy reset. |
| [motion-guestbook-drag](#skill-motion-guestbook-drag) | Sticky-note rotation, hover straighten/scale, drag-and-drop. |
| [motion-hover-microinteractions](#skill-motion-hover-microinteractions) | Card lift, image zoom, button brightness, chip press, link colors. |

## Rules
- Gate expensive hover effects to `@media(hover:hover) and (pointer:fine)`.
- Write pointer position to CSS vars or `translate`; never animate `top/left`.
- Cancel/own your rAF loop; stop it on settle and on `pointerleave`.
- Respect `prefers-reduced-motion` (no tilt/drag animation, keep state changes).
- This skill reuses `motion-spring-physics`; keep one tuning table as the source of truth.

---

## Full recipes

## Skill: motion-spring-physics

A minimal spring `step(dt)` that advances a value toward a target and returns `true` once settled (then snaps away residual). Drives many effects: 3D tilt, card follow, drag return, tracker/progress fills.

### When to use
- Anything that should chase a moving target (pointer) or settle naturally after release.
- Replacing janky `setTimeout`-based motion.
- When multiple effects should share one tuning language.

### Recipe
- Semi-implicit Euler: `v += ((-k*(x-t) - c*v)/m)*dt; x += v*dt`.
- Clamp `dt` to ≤ `.033` (33ms) per frame so a tab-switch spike can't explode it.
- Settle when `|v| < rest && |x-t| < rest`; then `x=t; v=0`.
- Common tunings (k, c, m):
  - Hero photo tilt: 150 / 18 / 1
  - Feature-card spotlight tilt: 420 / 36 / 0.6
  - Skill card follow (desktop): 1000 / 100 / 1 ; (touch): 420 / 36 / 0.6
  - Project tracker fill: 380 / 34 / 1
  - Timeline fill: 120 / 30 / 1, rest .001

### Code
```js
function spring(k, c, m, rest){
  m = m || 1; rest = rest === undefined ? 0.01 : rest;
  return {
    x:0, v:0, t:0,
    to(t){ this.t=t; return this; },
    snap(){ this.x=this.t; this.v=0; return this; },
    step(dt){
      this.v += ((-k*(this.x-this.t) - c*this.v)/m) * dt;
      this.x += this.v*dt;
      if(Math.abs(this.v)<rest && Math.abs(this.x-this.t)<rest){ this.x=this.t; this.v=0; return true; }
      return false;
    }
  };
}
```
```js
// drive it in rAF until settled
let raf=0,last=0;
function frame(now){
  if(!last)last=now;
  const dt=Math.min((now-last)/1000,.033); last=now;
  const done=sx.step(dt)&&sy.step(dt);
  el.style.transform='translate3d('+sx.x+'px,'+sy.x+'px,0)';
  if(done){raf=0;last=0;return}
  raf=requestAnimationFrame(frame);
}
```

### Source
- `assets/js/main.js:1-32` (MOTION table + spring)

---

## Skill: motion-card-3d-tilt

The card tilts toward the cursor with `perspective(1000px) rotateX/rotateY`, eased by a spring so it feels weighty. A radial glow tracks the pointer, and (optionally) two images crossfade on hover ("duty flip").

### When to use
- Profile/portrait photo card.
- Any hero image that should feel physical and interactive.

### Recipe
- Tilt range ±7° (`rotateX = (0.5-ny)*14`, `rotateY=(nx-0.5)*14`).
- Spring `k=150, c=18, m=1`; clamp dt.
- Glow: `radial-gradient(60% 50% at gx% gy%, rgba(255,255,255,.18), transparent 70%)`, lerp toward cursor `.25`.
- Desktop + fine pointer only; reduced motion = no tilt.
- Rest tilt stays `rotate(3deg)` in the same transform string.

### Code
```js
const pc=document.getElementById('photoCard');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sx=spring(150,18,1), sy=spring(150,18,1);
let gx=50,gy=50,gcx=50,gcy=50,raf=0,last=0;
function frame(now){
  if(!last)last=now; const dt=Math.min((now-last)/1000,.033); last=now;
  const done=sx.step(dt)&&sy.step(dt);
  gcx+=(gx-gcx)*.25; gcy+=(gy-gcy)*.25;
  pc.style.transform='rotate(3deg) perspective(1000px) rotateX('+sy.x.toFixed(3)+'deg) rotateY('+sx.x.toFixed(3)+'deg)';
  const g=document.getElementById('photoGlow');
  if(g)g.style.background='radial-gradient(60% 50% at '+gcx.toFixed(1)+'% '+gcy.toFixed(1)+'%, rgba(255,255,255,0.18), transparent 70%)';
  if(done){raf=0;last=0;return} raf=requestAnimationFrame(frame);
}
pc.addEventListener('pointermove',e=>{
  if(reduced||e.pointerType!=='mouse')return;
  const r=pc.getBoundingClientRect();
  const nx=(e.clientX-r.left)/r.width, ny=(e.clientY-r.top)/r.height;
  sx.to((nx-.5)*14); sy.to((.5-ny)*14); gx=nx*100; gy=ny*100;
  if(!raf){last=0;raf=requestAnimationFrame(frame)}
});
pc.addEventListener('mouseleave',()=>{sx.to(0);sy.to(0);if(!raf){last=0;raf=requestAnimationFrame(frame)}});
```
```css
.photo-card{transform:rotate(3deg);transform-style:preserve-3d;will-change:transform;
  transition:transform .3s cubic-bezier(.22,1,.36,1)}
.photo-glow{position:absolute;inset:0;opacity:0;transition:opacity .3s;mix-blend-mode:overlay;pointer-events:none}
.photo-card:hover .photo-glow{opacity:1}
/* duty flip — two stacked images crossfade */
.photo img{transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1)}
.photo img.bot{opacity:0;transform:scale(1.1)}
.photo-card.off .photo img.top{opacity:0;transform:scale(1.1)}
.photo-card.off .photo img.bot{opacity:1;transform:scale(1)}
```

### Source
- `assets/js/main.js:955-983` (tilt), `:929-935` (duty flip)
- `assets/css/style.css:515-526`

---

## Skill: motion-spotlight-follow

A radial highlight and an accent ring follow the cursor across a card by writing `--mx`/`--my` custom properties. The ring is a masked gradient border. Optionally the card also tilts (spring) on a wide fine pointer.

### When to use
- Feature cards, pricing cards, bento grids.
- Dark UIs where a spotlight reads well.

### Recipe
- On `pointermove`: `el.style.setProperty('--mx', x+'px'); --my, y+'px')`.
- Glow layer: `radial-gradient(320px circle at var(--mx) var(--my), rgba(255,255,255,.06), transparent 70%)`, shown on `:hover`.
- Ring layer: same radial accent gradient, masked to a 1px border via `mask-composite:exclude`.
- On leave: set `--mx/--my` far away (`-1000px`) so nothing shows.
- Tilt (optional): spring 420/36/.6, `perspective(1000px) rotateX/rotateY`, desktop + fine pointer + not low-end.

### Code
```css
.spot{position:relative;overflow:hidden;transform:perspective(1000px);transform-style:preserve-3d;
  transition:border-color .25s,box-shadow .25s;will-change:transform}
.spot-glow,.spot-ring{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s}
.spot-glow{background:radial-gradient(320px circle at var(--mx,-1000px) var(--my,-1000px),rgba(255,255,255,.06),transparent 70%)}
.spot-ring{padding:1px;
  background:radial-gradient(256px circle at var(--mx,-1000px) var(--my,-1000px),color-mix(in srgb,var(--acc) 45%,transparent),transparent 70%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
  mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.spot:hover .spot-glow,.spot:hover .spot-ring{opacity:1}
```
```js
const sx=spring(420,36,.6), sy=spring(420,36,.6);
let raf=0,last=0;
el.addEventListener('pointermove',e=>{
  const r=el.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
  el.style.setProperty('--mx',x+'px'); el.style.setProperty('--my',y+'px');
  if(reduced||e.pointerType!=='mouse')return;         // tilt only for fine mouse
  sy.to(-(y/r.height-.5)*8); sx.to((x/r.width-.5)*8);
  if(!raf){last=0;raf=requestAnimationFrame(frame)};
});
```

### Source
- `assets/js/main.js:437-472`
- `assets/css/style.css:939-951`

---

## Skill: motion-skill-hover-card

Hovering a word opens a small portal card that springs to the cursor (or to the word on touch), renders that word's data, and crossfades the body when the hovered word changes. Can be pinned by click.

### When to use
- Skill/tag lists with screenshots or details.
- Any "hover a term → preview" interaction.

### Recipe
- Card is `position:fixed`, moved with `translate` driven by two springs.
- Tunings: fine pointer 1000/100/1, touch 420/36/.6 (see `motion-spring-physics`).
- Keep the card inside the viewport (offset 22px, edge 12px; flip to the left/below near edges).
- Body change: WAAPI out `opacity 1→0, y 0→-4px` (150ms) → render → in `opacity 0→1, y 4→0` (150ms), `cubic-bezier(.22,1,.36,1)`.
- Open/close: `.open`/`.closing` classes (see `motion-skill-card-open`).
- Reduced motion: swap instantly.

### Code (core)
```js
const SP = fine ? {k:1000,c:100,m:1} : {k:420,c:36,m:.6};
const sx=spring(SP.k,SP.c,SP.m), sy=spring(SP.k,SP.c,SP.m);
function write(){ card.style.translate=sx.x.toFixed(2)+'px '+sy.x.toFixed(2)+'px'; }
function frame(now){
  if(!last)last=now; const dt=Math.min((now-last)/1000,.033); last=now;
  const dx=sx.step(dt), dy=sy.step(dt); write();
  if(dx&&dy){last=0;raf=0;write();return}
  raf=requestAnimationFrame(frame);
}
function moveTo(x,y,jump){
  const w=card.offsetWidth||288,h=card.offsetHeight||190, OFF=22, EDGE=12;
  let tx=x+OFF+w>innerWidth?x-OFF-w:x+OFF, ty=y+OFF+h>innerHeight?y-OFF-h:y+OFF;
  tx=Math.max(EDGE,Math.min(tx,innerWidth-w-EDGE)); ty=Math.max(EDGE,Math.min(ty,innerHeight-h-EDGE));
  if(jump){sx.to(tx);sy.to(ty);sx.snap();sy.snap();write()}
  else{sx.to(tx);sy.to(ty);if(!raf){last=0;raf=requestAnimationFrame(frame)}}
}
function swapBody(word){
  body.getAnimations().forEach(a=>a.cancel());
  body.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-4px)'}],
    {duration:150,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'}).onfinish=()=>{
      render(word);
      body.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:150,easing:'cubic-bezier(.22,1,.36,1)'});
    };
}
word.addEventListener('pointerenter',e=>{ show(word,e); moveTo(e.clientX,e.clientY,false); });
```

### Source
- `assets/js/main.js:224-436`
- `assets/css/style.css:994-1012`

---

## Skill: motion-toolkit-drag-spring

Chips can be dragged freely inside a container. On release they spring back and settle (or stay where dropped, clamped to bounds), with elastic resistance past the edges. A "Tidy up" button returns all chips home.

### When to use
- "My toolkit" chip clouds.
- Tag/sticker pickers that should feel tactile.

### Recipe
- Track per-chip `tx/ty` in CSS vars `--tx/--ty`; position via `translate:var(--tx) var(--ty)`.
- During drag: clamp with 15% elastic overshoot (`min + (v-min)*.15`).
- On release: integrate a spring `v += (-300*(t-o) - 18*v)*dt` toward the clamped target; stop when near rest.
- Hover `--lift:-2px`; dragging `--scale:1.08`, grab cursor, raised z.
- Tidy: zero all offsets, restart the entry animation.
- Reduced motion: set final position instantly.

### Code
```css
.tool{display:inline-flex;align-items:center;gap:8px;border-radius:999px;cursor:grab;
  translate:var(--tx,0px) var(--ty,0px);scale:var(--scale,1);transform:translateY(var(--lift,0px));
  transition:scale .3s cubic-bezier(.175,.885,.32,1.275),transform .3s cubic-bezier(.175,.885,.32,1.275);
  will-change:translate,scale,transform}
.tool:hover{--lift:-2px}
.tool.dragging{--scale:1.08;--lift:0px;cursor:grabbing;z-index:20}
```
```js
let tx=0,ty=0,vx=0,vy=0,ox=0,oy=0,last=0;
function frame(now){
  if(!last)last=now; const dt=Math.min((now-last)/1000,.033); last=now;
  vx+=(-300*(tx-ox)-18*vx)*dt; tx+=vx*dt;
  vy+=(-300*(ty-oy)-18*vy)*dt; ty+=vy*dt;
  chip.style.setProperty('--tx',tx+'px'); chip.style.setProperty('--ty',ty+'px');
  if(Math.abs(vx)>.05||Math.abs(tx-ox)>.05||Math.abs(vy)>.05||Math.abs(ty-oy)>.05){
    chip._raf=requestAnimationFrame(frame); return;
  }
  tx=ox;ty=oy;vx=vy=0;last=0;chip._raf=0;
}
// on pointerup: clamp to bounds, set ox/oy target, start frame()
```

### Source
- `assets/js/main.js:535-605`
- `assets/css/style.css:1027-1031,1050-1053`

---

## Skill: motion-guestbook-drag

Notes keep a per-item rotation at rest (`--note-rot`), reveal with the pop animation, straighten and scale `1.03` on hover, and can be dragged (lifted) then released back.

### When to use
- Guestbook/testimonial walls, moodboards, pinned notes.

### Recipe
- Rest rotation via CSS var: `.guest.vis{rotate:var(--note-rot,0deg)}`.
- Hover: `scale:1.03; rotate:0; z-index:10` (only on `@media(hover:hover)`).
- Drag: pointer down adds `.dragging`, translate follows pointer, release clears translate.
- Reveal: use `motion-scroll-reveal-pop` (`.rv-pop`).
- Tape pin: a small rotated translucent strip at the top.
- Reduced motion: no transition.

### Code
```css
.guest{break-inside:avoid;background:var(--note-bg,#E6FBA8);color:#1c1917;
  box-shadow:0 12px 30px -10px rgba(0,0,0,.7);transition:scale .3s,rotate .3s}
.guest.vis{rotate:var(--note-rot,0deg)}
@media(hover:hover){.guest:hover,.guest:focus-visible{scale:1.03;rotate:0deg;z-index:10}}
.tape{position:absolute;top:-10px;left:50%;width:64px;height:20px;
  transform:translateX(-50%) rotate(-2deg);background:rgba(255,255,255,.4)}
@media(prefers-reduced-motion:reduce){.guest{transition:none}}
```
```js
// drag (same pattern as motion-scroll-reveal-pop)
el.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('a,button,input,textarea'))return;
  drag=true;sx=e.clientX;sy=e.clientY;el.classList.add('dragging');
  try{el.setPointerCapture(e.pointerId)}catch(_){}
});
el.addEventListener('pointermove',e=>{ if(drag) el.style.translate=(e.clientX-sx)+'px '+(e.clientY-sy)+'px'; });
```

### Source
- `assets/css/style.css:426-445`
- `assets/js/main.js:90-109` (drag), reveal via `.rv-pop`

---

## Skill: motion-hover-microinteractions

Small, fast, compositor-friendly hovers done in pure CSS `transition` + `:hover`/`:active`. Keep durations short (150–300ms) and ease-out (`cubic-bezier(.22,1,.36,1)` or `.2s ease`).

### When to use
- Any interactive surface: cards, buttons, chips, links, icons.
- When you want "premium but subtle" with zero JS.

### Recipe (pick the matching rule)
| Element | Effect | Rule |
|---|---|---|
| Card | lift −5px + accent border + shadow | `.card:hover` |
| Stat | lift −3px + accent border | `.stat:hover` |
| Reel item | lift −4px; inner image `scale(1.05)` | `.il-frame:hover`, `.il-frame:hover .il-img` |
| Primary button | `filter:brightness(1.1)` only (no lift) | `.btn:hover` |
| Chip | border/text brighten; press `scale(.95)` | `.chip:hover`, `.chip:active` |
| Cert card | lift −4px | `.cert:hover` |
| Footer/links | color stone-400 → stone-100 | `.footer-links a:hover` |
| Social icon | icon color brighten | `.footer-socials a:hover svg` |
| Arrow button | `translate(2px,2px)` / `translateX(2px)` | `.btn:hover .cta-arr`, `.contact-submit:hover svg` |
| Icon button | bg white/6 + brighten | `.icon-btn:hover` |

### Code
```css
.card{transition:transform .25s,border-color .25s,box-shadow .25s}
.card:hover{transform:translateY(-5px);border-color:var(--acc);box-shadow:0 16px 40px rgba(0,0,0,.4)}

.btn{transition:all .2s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.btn:hover{filter:brightness(1.1)}

.chip{transition:color .2s,background-color .2s,border-color .2s,transform .2s}
.chip:hover{border-color:rgba(255,255,255,.2);color:#f5f5f4}
.chip:active{transform:scale(.95)}

.il-frame{transition:transform .2s,border-color .2s,box-shadow .2s}
.il-frame:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--acc) 30%,transparent)}
.il-frame:hover .il-img{transform:scale(1.05)}     /* .il-img has transition:transform .7s ease-out */

.cert{transition:.3s}
.cert:hover{border-color:rgba(255,255,255,.15);transform:translateY(-4px)}

.cta-arr{transition:transform .3s cubic-bezier(.4,0,.2,1)}
.btn.talk:hover .cta-arr{transform:translateY(2px)}

@media(prefers-reduced-motion:reduce){ footer a,footer svg{transition:none} }
```

### Source
- `assets/css/style.css:36-143,200-208,306-315,378-389,712-715,728-738`

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Expensive hover effects gated to `@media(hover:hover) and (pointer:fine)`
- [ ] Pointer position written to CSS vars or `translate`, never `top`/`left`
- [ ] The rAF loop is cancelled/owned: stops on settle and on `pointerleave`
- [ ] `prefers-reduced-motion` respected (no tilt/drag animation, state changes kept)
- [ ] Spring tuning comes from the one tuning table in the spring recipe

### Examples

**Do:** a photo card tilting ±7° on a spring (`k=150, c=18, m=1`) with a radial glow lerping toward the cursor, rAF stopped on settle, no tilt under reduced motion.

**Do not:** writing the pointer position into `top`/`left` every frame, or leaving a rAF loop running after `pointerleave`.

### Sources

- Distilled from the portfolio site's own code — `assets/js/main.js` and `assets/css/style.css`. Every recipe cites its `file:line` source inline.
- The spring integrator (`assets/js/main.js:1-32`) is the file's own implementation; semi-implicit Euler integration is general practice (a standard numerical method, not a cited source).
- Hover micro-interaction timings (150–300ms, ease-out) — general practice.

### Changelog

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped hover skills, 7 recipes).

Apply this playbook to the following: $ARGUMENTS
