---
name: motion-widgets
description: 'Use when building interactive widget motion: AI chat FAB/messages/typing dots, confetti (canvas and DOM), copy-icon swap, CTA arrow nudge, webcam hand-tracking cursor, hero dot grid, like count/heart, emoji reactions, rotating headline word, skill accordion and hover card, status ping/line, tool chips, and ticklish wordmark.'
---

## Skill: motion-widgets

Widget and feedback motion, grouped. These are the playful, app-like effects.

### Purpose

Interactive widget and feedback motion: chat FABs, confetti, copy confirmations, hand tracking, dot grids, like/reaction feedback, rotating words, accordions, and status indicators.
It prevents feedback that leaves transient DOM behind, breaks mouse/keyboard paths, or keeps canvas effects running offscreen.

### When to use

| Trigger | Example |
| --- | --- |
| A widget needs playful app-like motion | "Confetti burst when a like milestone is hit" |
| Chat or feedback needs arrival/typing states | "Messages fade in, three dots bounce while waiting" |
| A status or count must update in place | "Roll the like count old-out/new-in" |

Do NOT use when: the motion is a one-shot page entrance — `motion-entrance` owns that; the motion follows the pointer — `motion-hover` owns that; the job is the animation principles themselves (easing, stagger, performance) — `motion-design` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-ai-icon-morph](#skill-motion-ai-icon-morph) | Chat FAB morphs into a wide input pill (spring easing). |
| [motion-ai-message-in](#skill-motion-ai-message-in) | Chat bubble fade+rise entrance. |
| [motion-typing-dots](#skill-motion-typing-dots) | Three-dot typing indicator. |
| [motion-confetti-canvas](#skill-motion-confetti-canvas) | Single-canvas particle burst (gravity, drag, self-cleanup). |
| [motion-confetti-dom](#skill-motion-confetti-dom) | Lightweight DOM confetti via one keyframe. |
| [motion-copy-icon-swap](#skill-motion-copy-icon-swap) | Copy→check icon swap + label reset. |
| [motion-cta-arrow-slide](#skill-motion-cta-arrow-slide) | 2px arrow nudge on CTA hover. |
| [motion-hand-tracking](#skill-motion-hand-tracking) | MediaPipe hand cursor, pinch click, hold-scroll, skeleton. |
| [motion-hero-dot-grid](#skill-motion-hero-dot-grid) | Interactive canvas dot lattice with cursor clearing + idle drift. |
| [motion-like-count-roll](#skill-motion-like-count-roll) | Count-up roll old-out/new-in. |
| [motion-like-heart-spring](#skill-motion-like-heart-spring) | Heart spring pop + filled liked state. |
| [motion-reaction-button-in](#skill-motion-reaction-button-in) | Staggered emoji button cascade, hover/active. |
| [motion-reaction-float](#skill-motion-reaction-float) | Floating emoji that rises, drifts, fades. |
| [motion-reaction-panel](#skill-motion-reaction-panel) | Reaction tray open/close + chevron flip. |
| [motion-reaction-ring](#skill-motion-reaction-ring) | Tap ripple ring. |
| [motion-rotating-word](#skill-motion-rotating-word) | Inline rotating word with mask + blur. |
| [motion-skill-accordion](#skill-motion-skill-accordion) | One-at-a-time max-height accordion + 45° toggle. |
| [motion-skill-card-open](#skill-motion-skill-card-open) | Portalled hover card scale/rotate open/close. |
| [motion-status-line-fade](#skill-motion-status-line-fade) | Time-based status text cross-fade. |
| [motion-status-ping](#skill-motion-status-ping) | Live status dot ping ring. |
| [motion-tool-chip-in](#skill-motion-tool-chip-in) | Staggered chip entrances that still support drag. |
| [motion-wordmark-tickle](#skill-motion-wordmark-tickle) | Per-letter WAAPI poke + all-poked easter egg. |

## Rules
- Canvas effects: DPR-cap at 2, pause offscreen/tab-hidden, reduced-motion = static or skip.
- Self-clean transient DOM (confetti, floats, rings) with timers + `animationend`.
- Keep interactions additive; never break mouse/keyboard paths.
- Reuse `motion-hover` → `motion-spring-physics` for any chasing/settling.
- Keep `z-index` layers explicit (overlays, toasts, confetti, cursors).

---

## Full recipes

## Skill: motion-ai-icon-morph

The chat button expands from a round bubble into a 240px input pill, animating `width` and `border-radius` with a modern `linear()` spring curve; the icon swaps between sparkle and compose.

### When to use
- Bottom-right AI/chat launcher that "peeks" an input.
- Any FAB that should morph to reveal a field.

### Recipe
- Base: `width:56px; height:56px; border-radius:50%`.
- `.peek`: `width:240px; border-radius:28px`.
- Transition `width .62s <spring>, border-radius .62s <spring>`.
- Use CSS `linear()` for a damped-spring feel (or `cubic-bezier(.34,1.3,.64,1)` as fallback).
- Crossfade the icon (`opacity` + `scale`) on same timing.
- Reduced motion: snap states without transition.

### Code
```css
.ai-fab{position:relative;width:56px;height:56px;overflow:hidden;border-radius:50%;
  background:linear-gradient(135deg,rgba(41,37,36,.95),rgba(28,25,23,.95));
  box-shadow:0 8px 32px rgba(0,0,0,.4);
  transition:width .62s cubic-bezier(.34,1.3,.64,1),border-radius .62s cubic-bezier(.34,1.3,.64,1)}
.ai-fab.peek{width:240px;border-radius:28px}
.ai-fab-ic{display:flex;transform-origin:center;transition:opacity .25s,transform .25s}
.ai-fab.open .ai-fab-ic{opacity:0;transform:scale(.6) rotate(45deg)}
@media(prefers-reduced-motion:reduce){.ai-fab{transition:none}}
```
```css
/* optional true-spring easing (Chrome 113+): */
.ai-fab{transition-timing-function:linear(
  0,0.0464,0.153,0.2843,0.4183,0.5424,0.6506,0.7406,0.8129,0.8691,
  0.9117,0.9429,0.9652,0.9807,0.9909,0.9974,1.0013,1.0033,1.0042,
  1.0043,1.004,1.0035,1.0029,1.0024,1.0018,1.0014,1.001,1.0005,1)}
```

### Source
- `assets/css/style.css:573-590`
- `assets/js/main.js:1504-1545` (FAB/peek logic)

---

## Skill: motion-ai-message-in

Every appended message runs the same short entrance (`opacity 0→1`, `translateY(10px)→0`, `.2s`), and while waiting, a bubble shows three bouncing dots.

### When to use
- Chat threads / AI assistant panels.
- Any appended list item that should arrive softly.

### Recipe
- `.ai-msg{opacity:0; transform:translateY(10px); animation:aiMsgIn .2s ease forwards}`.
- Keyframe to `{opacity:1; transform:none}` (only `to`).
- Typing indicator: 3 dots, `typingDot 1.2s ease-in-out infinite`, delays `0/.15/.3s`; see `motion-typing-dots`.
- Render order matters: rebuild the list, then new nodes animate once.

### Code
```css
.ai-msg{display:flex;opacity:0;transform:translateY(10px);animation:aiMsgIn .2s ease forwards}
.ai-msg.user{justify-content:flex-end}
.ai-msg.bot{justify-content:flex-start}
@keyframes aiMsgIn{to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.ai-msg{animation:none;opacity:1;transform:none}}
```
```js
const el=document.createElement('div');
el.className='ai-msg bot';
el.innerHTML='<div class="ai-bubble">…</div>';
msgs.appendChild(el);       // animates in via CSS
msgs.scrollTop=msgs.scrollHeight;
```

### Source
- `assets/css/style.css:623-624`
- `assets/js/main.js:1543-1560` (render)

---

## Skill: motion-confetti-canvas

One `<canvas>` overlay for the whole burst: particles are plain JS objects (no DOM nodes), simulated with velocity + gravity + drag, drawn in one rAF loop, and the canvas is torn down automatically.

### When to use
- Celebration bursts (unlock, like milestone, completion).
- When DOM confetti would create too many nodes (100+ particles).

### Recipe
- Canvas: fixed, full-viewport, `pointer-events:none`, high `z-index`, DPR-scaled (cap 2).
- Spawn `n` particles: random angle, speed `4+9r`, `vy -= 6` lift, size `5+6r`, random rotation + spin, ~30% round.
- Per frame: `vy += .28` (gravity), `vx *= .985` (drag), integrate, draw rotated rect/circle.
- Stop when all fall past `H+20`; also hard-timeout (6s).
- Palette derived from the accent color (mix toward black/white).
- Reduced motion: play the sound only, skip the burst.
- No DOM nodes → cheap cleanup.

### Code
```js
function burst(x,y,count){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cv=document.createElement('canvas');
  Object.assign(cv.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',
    pointerEvents:'none',zIndex:'10000'});
  document.body.appendChild(cv);
  const ctx=cv.getContext('2d'); if(!ctx){cv.remove();return}
  const dpr=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;
  cv.width=W*dpr;cv.height=H*dpr;ctx.scale(dpr,dpr);
  const pal=['#d4fd73','#a3e635','#ffffff','#e7e5e4','#a8a29e'];
  const parts=Array.from({length:count||120},()=>{
    const a=Math.random()*Math.PI*2, sp=4+9*Math.random();
    return{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-6,size:5+6*Math.random(),
      rot:Math.random()*Math.PI,vr:(Math.random()-.5)*.4,
      color:pal[Math.random()*pal.length|0],round:Math.random()<.3};
  });
  let raf=0;
  (function loop(){
    ctx.clearRect(0,0,W,H); let alive=0;
    for(const p of parts){
      p.vy+=.28; p.vx*=.985; p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
      if(p.y<H+20)alive++;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;
      if(p.round){ctx.beginPath();ctx.arc(0,0,p.size/2.4,0,6.2832);ctx.fill()}
      else ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
      ctx.restore();
    }
    if(alive) raf=requestAnimationFrame(loop); else cv.remove();
  })();
  setTimeout(()=>{cancelAnimationFrame(raf);cv.remove()},6000);
}
```

### Source
- `assets/js/main.js:873-910` (`canvasBurst`)

---

## Skill: motion-confetti-dom

A burst of `<span class="confetti">` elements is appended to `<body>`; a single keyframe animates each outward to a random `--dx/--dy` and rotated by `--rot`, then each removes itself.

### When to use
- Small celebration bursts (~40–80 pieces).
- When you already have DOM and want zero canvas code.

### Recipe
- `.confetti{position:fixed;pointer-events:none;animation:confFall 1.4s cubic-bezier(.2,.7,.3,1) forwards}`.
- Keyframe from center to `translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--rot))`, opacity 1→0.
- JS: random size, color, angle, distance (`90 + r*220`), upward lift `-160`, rotation ±360°, per-piece duration `0.9–1.8s`.
- Remove each span after ~2s.
- Reduced motion: skip (caller checks).

### Code
```css
.confetti{position:fixed;z-index:80;pointer-events:none;border-radius:1px;
  animation:confFall 1.4s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes confFall{
  0%{opacity:1;transform:translate(-50%,-50%) rotate(0)}
  100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),calc(-50% + var(--dy,-160px))) rotate(var(--rot,180deg))}
}
```
```js
function burst(x,y,n){
  n=n||80;
  const colors=['#d4fd73','#d4fd73','#fff','#e7e5e4','#a3e635'];
  for(let k=0;k<n;k++){
    const p=document.createElement('span'); p.className='confetti';
    const sz=4+Math.random()*6;
    p.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(sz*.6)+'px;height:'+sz+'px;background:'+colors[k%colors.length];
    const a=Math.random()*Math.PI*2, d=90+Math.random()*(n>100?380:220);
    p.style.setProperty('--dx',(Math.cos(a)*d).toFixed(1)+'px');
    p.style.setProperty('--dy',((Math.sin(a)*d)-160).toFixed(1)+'px');
    p.style.setProperty('--rot',((Math.random()*720)-360).toFixed(0)+'deg');
    p.style.animationDuration=(0.9+Math.random()*0.9)+'s';
    document.body.append(p); setTimeout(()=>p.remove(),2000);
  }
}
```

### Source
- `assets/css/style.css:558-559`
- `assets/js/main.js:1290-1307` (`burstConfetti`)

---

## Skill: motion-copy-icon-swap

Two stacked icons crossfade + scale-swap (copy → check), with a text change and a timed reset. Clipboard write, with a `mailto:` fallback.

### When to use
- "Copy email" buttons, share/copy-link buttons.
- Any one-click copy with confirmation.

### Recipe
- Wrapper `position:relative`; both icons absolutely stacked.
- Each icon: `opacity:1; transition opacity .18s, transform .18s`.
- Copied: copy icon `opacity:0; scale(.5)`, check icon `opacity:1; scale(1)` (check starts at `opacity:0; scale(.5)`).
- Toggle `.copied` class; reset after 1800ms.
- `navigator.clipboard.writeText`; on failure, `location.href='mailto:…'`.

### Code
```css
.copy-ic{position:relative;display:inline-flex;width:15px;height:15px;flex:none}
.copy-ic span{position:absolute;inset:0;display:inline-flex;align-items:center;justify-content:center;
  opacity:1;transform:scale(1);transition:opacity .18s ease,transform .18s ease}
.copy-ic .copy-ic-ok{color:var(--acc);opacity:0;transform:scale(.5)}
.copy-email.copied .copy-ic-copy{opacity:0;transform:scale(.5)}
.copy-email.copied .copy-ic-ok{opacity:1;transform:scale(1)}
```
```js
btn.addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(email);
    btn.classList.add('copied'); txt.textContent='Copied to clipboard';
    clearTimeout(t); t=setTimeout(()=>{btn.classList.remove('copied');txt.textContent=email},1800);
  }catch(e){ location.href='mailto:'+email; }
});
```

### Source
- `assets/css/style.css:266-271,728-738`
- `assets/js/main.js:1308-1329`

---

## Skill: motion-cta-arrow-slide

The arrow inside a button shifts slightly on hover, hinting direction without moving the whole button.

### When to use
- Primary CTA with a trailing arrow.
- Form submit buttons.

### Recipe
- Arrow wrapper: `transition:transform .3s cubic-bezier(.4,0,.2,1)`.
- Down-arrow CTA: `:hover { transform: translateY(2px) }`.
- Right-arrow: `translateX(2px)`.
- Keep the distance small (2px) so it reads as "nudge", not "slide".
- Pair with button `filter:brightness(1.1)` (see `motion-hover-microinteractions`).
- Reduced motion: leave static.

### Code
```css
.cta-arr{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;
  border-radius:9999px;background:rgba(12,10,9,.1);color:#0c0a09;
  transition:transform .3s cubic-bezier(.4,0,.2,1)}
.btn.talk:hover .cta-arr{transform:translateY(2px)}

.contact-submit svg{transition:transform .2s}
.contact-submit:hover svg{transform:translateX(2px)}
```

### Source
- `assets/css/style.css:713-715,728-738`

---

## Skill: motion-hand-tracking

An optional desktop feature: MediaPipe HandLandmarker tracks the hand, a smoothed cursor follows the index fingertip, a pinch triggers a click, and holding a pinch enters scroll mode. Includes the panel/cursor/loader animations.

### When to use
- Desktop-only novelty interaction (requires a camera).
- Kiosk/demo experiences where a "hands-free" cursor is fun.

### Recipe
- Load MediaPipe HandLandmarker lazily on toggle; show a spinner (`handSpin`) while loading.
- Panel entrance: `handIn .3s cubic-bezier(.16,1,.3,1)` from `opacity:0; scale(.85) translateY(-10px)`.
- Cursor smoothing: `sx += (cx-sx)*lerp` toward fingertip; `transform:translate(sx,sy)`; pinch adds `scale(.65)`.
- Pinch = distance(indexTip, thumbTip) < `0.06`; rising edge = click (debounce ~800ms).
- Hold pinch > 1s = scroll mode; vertical hand motion scrolls (`lenis.scrollTo` / `scrollBy`).
- Skeleton overlay drawn on a canvas (thin accent lines).
- Hide the trigger on touch/small screens (`@media(max-width:1023px){.hand-btn{display:none}}`).
- Always provide the normal mouse path; this is additive.

### Code (essentials)
```css
.hand-panel{display:none;animation:handIn .3s cubic-bezier(.16,1,.3,1)}
@keyframes handIn{from{opacity:0;transform:scale(.85) translateY(-10px)}}
.hand-spin{width:24px;height:24px;border-radius:50%;border:2.5px solid transparent;
  border-top-color:var(--acc);animation:handSpin 1s linear infinite}
@keyframes handSpin{to{transform:rotate(360deg)}}
.hand-dot{width:6px;height:6px;border-radius:50%;background:var(--acc);
  animation:handPulse 2s ease-in-out infinite}
@keyframes handPulse{0%,100%{opacity:1}50%{opacity:.5}}
@media(max-width:1023px){.hand-btn{display:none}}
```
```js
// per frame
const tip=landmarks[8], thumb=landmarks[4];
const pinch=dist(tip,thumb)<0.06;
sx+= (cx-sx)*0.25; sy+= (cy-sy)*0.25;                 // lerp cursor
cursor.style.transform='translate('+sx+'px,'+sy+'px)'+(pinch?' scale(.65)':'');
if(pinch&&!wasPinch){ clickAt(sx,sy); pinchSince=now; }// rising edge = click
if(pinch&&now-pinchSince>1000) scrollMode=true;        // hold = scroll
if(scrollMode){ scrollBy(dy); if(!pinch) scrollMode=false; }
wasPinch=pinch;
```

### Source
- `assets/js/hand-tracking.js` (full implementation)
- `assets/css/style.css:741-766`
- `partials/footer.php:58,124` (`#handPanel`, `toggleHandTracking`)

---

## Skill: motion-hero-dot-grid

A canvas draws a lattice of tiny dots. Around the pointer, dots are erased (a clearing) and repainted bigger/brighter and pushed outward, so the cursor "parts" the grid. Idle, the focal point drifts on a sine path.

### When to use
- Hero backgrounds needing subtle interactivity.
- Tech/developer portfolios.

### Recipe
- Pre-render the static lattice once per resize into an offscreen canvas (blit, don't rebuild each frame).
- Dots cached as `Float32Array` of x/y pairs.
- Per frame: erase a `RADIUS` circle at the cursor (`destination-out`), then for dots within radius:
  - `e=(1-d/RADIUS)^2`, alpha `.12+.8e`, radius `.7+1.9e`.
  - Push `14*e` along cursor→dot.
- Cursor lerp `.1`/frame; after 4s idle, target follows `x=.5+.32 sin(.35t)`, `y=.45+.25 sin(.5t+1.2)`.
- Look: spacing 28, radius 180, accent color re-read on `accentchange`.
- Low-end: spacing ×1.6, DPR 1, 33ms throttle.
- Pause when hero offscreen / tab hidden; reduced motion = one static draw.

### Code (core)
```js
const SPACING=28, RADIUS=180;
// size(): build offscreen lattice + dots Float32Array
function draw(now){
  if(!hasMouse||now-idleUntil>4000){
    const t=(now-startT)/1000;
    cur.tx=W*(.5+.32*Math.sin(.35*t));
    cur.ty=H*(.45+.25*Math.sin(.5*t+1.2));
  }
  cur.x+=(cur.tx-cur.x)*.1; cur.y+=(cur.ty-cur.y)*.1;
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(bg,0,0,W,H);
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(cur.x,cur.y,RADIUS,0,6.2832); ctx.fill();
  ctx.restore();
  for(let i=0;i<dots.length;i+=2){
    const x=dots[i],y=dots[i+1],dx=x-cur.x,dy=y-cur.y;
    if(dx>RADIUS||dx<-RADIUS||dy>RADIUS||dy<-RADIUS)continue;
    const d=Math.hypot(dx,dy); if(d>=RADIUS)continue;
    const e=(1-d/RADIUS)**2, push=d>0?14*e/d:0;
    ctx.beginPath();
    ctx.fillStyle='rgba('+accRgb+','+(.12+.8*e).toFixed(3)+')';
    ctx.arc(x+dx*push,y+dy*push,.7+1.9*e,0,6.2832);
    ctx.fill();
  }
}
```

### Source
- `assets/js/main.js:1177-1289`
- `assets/css/style.css:678`

---

## Skill: motion-like-count-roll

When a count changes, the old value animates up-out and the new value up-in, both `.3s`, using two stacked spans.

### When to use
- Like counts, follower totals, live scores.
- Any number that changes in place.

### Recipe
- Container `position:relative; overflow:hidden`; `font-variant-numeric:tabular-nums`.
- On change: tag current span `.roll-old`, append new span `.roll-new`.
- `.roll-old{animation:rollOut .3s ease forwards}` (to `translateY(-100%); opacity:0`).
- `.roll-new{animation:rollIn .3s ease}` (from `translateY(100%); opacity:0`).
- Remove old + clear classes after ~320ms.
- Reduced motion / same value: set text directly.

### Code
```css
.like-num{position:relative;display:inline-block;overflow:hidden;font-variant-numeric:tabular-nums}
.like-num span{display:block;will-change:transform,opacity}
.like-num .roll-old{position:absolute;inset:0;animation:rollOut .3s ease forwards}
.like-num .roll-new{animation:rollIn .3s ease}
@keyframes rollOut{to{transform:translateY(-100%);opacity:0}}
@keyframes rollIn{from{transform:translateY(100%);opacity:0}}
@media(prefers-reduced-motion:reduce){.like-num span{animation:none!important}}
```
```js
function rollTotal(wrap,id,to){
  const cur=wrap.querySelector('span'); if(!cur)return;
  const from=parseInt(cur.textContent||'0',10)||0;
  if(from===to){cur.textContent=to;return}
  const nxt=document.createElement('span'); nxt.id=id; nxt.textContent=to; nxt.className='roll-new';
  cur.removeAttribute('id'); cur.className='roll-old'; wrap.append(nxt);
  setTimeout(()=>{cur.remove();nxt.className=''},320);
}
```

### Source
- `assets/css/style.css:384-388`
- `assets/js/main.js:849-863`

---

## Skill: motion-like-heart-spring

Toggling like re-triggers a springy scale keyframe on the heart and switches it to a filled accent state; a burst of canvas confetti can accompany it.

### When to use
- Like / favorite / bookmark toggles.
- Any icon that should "bounce" on activation.

### Recipe
- Keyframe `heartSpring .5s cubic-bezier(.22,1,.36,1)`: `0% scale(.4)`, `55% 1.18`, `75% .94`, `100% 1`.
- Retrigger: remove class, force reflow (`void el.offsetWidth`), add class, remove after ~550ms.
- Liked state: border/background accent tinted, icon `fill`/`stroke` accent.
- Optional confetti from the button center (`motion-confetti-canvas`).
- Reduced motion: skip the scale animation (state still changes).

### Code
```css
.pill.like.pop svg{animation:heartSpring .5s cubic-bezier(.22,1,.36,1)}
@keyframes heartSpring{0%{transform:scale(.4)}55%{transform:scale(1.18)}75%{transform:scale(.94)}100%{transform:scale(1)}}
.pill.like.liked{border-color:color-mix(in srgb,var(--acc) 40%,transparent);
  background:color-mix(in srgb,var(--acc) 10%,transparent);color:var(--acc)}
.pill.like.liked svg{fill:var(--acc);stroke:var(--acc)}
@media(prefers-reduced-motion:reduce){.pill.like.pop svg{animation:none}}
```
```js
function heartSpring(){
  ['likePillTop','likePillGb','likePillFoot'].forEach(id=>{
    const b=document.getElementById(id); if(!b)return;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    setTimeout(()=>b.classList.remove('pop'),550);
  });
}
```

### Source
- `assets/css/style.css:381-382,488,556-557`
- `assets/js/main.js:864-871` (retrigger), `:911-935` (like flow)

---

## Skill: motion-reaction-button-in

When the reaction panel opens, its emoji buttons rise+scale in with a stagger; each has hover `scale(1.25) translateY(-4px)` and tap `scale(.9)`.

### When to use
- Emoji reaction bars, quick-feedback pickers.
- Any row of options that should reveal with rhythm.

### Recipe
- Container `.open` triggers button `animation:react-btn-in .25s cubic-bezier(.22,1,.36,1) backwards`.
- Stagger via `animation-delay: calc(var(--i) * .04s)` on each button.
- Keyframe from `opacity:0; translateY(10px) scale(.7)` → `1,0,1`.
- Hover `scale(1.25) translateY(-4px)`, active `scale(.9)`.
- Reduced motion: `animation:none`, no hover transform.

### Code
```css
.react-btn{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;
  border:0;border-radius:12px;background:none;cursor:pointer;
  transition:transform .25s cubic-bezier(.22,1,.36,1)}
.react-panel.open .react-btn{animation:react-btn-in .25s cubic-bezier(.22,1,.36,1) backwards;
  animation-delay:calc(var(--i,0)*.04s)}
.react-panel.open .react-btn:hover{transform:scale(1.25) translateY(-4px)}
.react-panel.open .react-btn:active{transform:scale(.9)}
@keyframes react-btn-in{from{opacity:0;transform:translateY(10px) scale(.7)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){
  .react-panel.open .react-btn{animation:none}
  .react-panel.open .react-btn:hover,.react-panel.open .react-btn:active{transform:none}
}
```
```html
<button class="react-btn" style="--i:0">🙂<span class="react-btn-label">Smile</span></button>
<button class="react-btn" style="--i:1">🔥<span class="react-btn-label">Fire</span></button>
```

### Source
- `assets/css/style.css:1082-1092`

---

## Skill: motion-reaction-float

A sent emoji floats up from the bar: starts small/opaque, rises ~130px, scales to 1.4, drifts sideways, rotates, and fades. Random `--x/--x2/--r/--r2` make each unique.

### When to use
- Live reaction bars, "hearts" that float up on tap.
- Replaying remote events.

### Recipe
- Container: fixed, `pointer-events:none`, tall enough for the float path.
- Spawn an `<img class="react-float">` at bottom-center.
- Random start `x` (±70), target `x2` (±20 more), rotation `r` (±20°) → `r2 = 2r`.
- `animation:react-float 1.8s cubic-bezier(.16,1,.3,1) forwards`.
- Keyframe `0%`: `translateX(--x) translateY(0) scale(.5) rotate(--r)`; `100%`: `translateX(--x2) translateY(-130px) scale(1.4) rotate(--r2)`, `opacity 1→0`.
- Remove after ~2s. Reduced motion: don't spawn.

### Code
```css
.react-floats{position:relative;width:14rem;height:10rem;pointer-events:none}
.react-float{position:absolute;bottom:0;left:50%;width:32px;height:32px;margin-left:-16px;
  pointer-events:none;animation:react-float 1.8s cubic-bezier(.16,1,.3,1) forwards}
@keyframes react-float{
  0%{opacity:1;transform:translateX(var(--x,0px)) translateY(0) scale(.5) rotate(var(--r,0deg))}
  100%{opacity:0;transform:translateX(var(--x2,0px)) translateY(-130px) scale(1.4) rotate(var(--r2,0deg))}
}
@media(prefers-reduced-motion:reduce){.react-float{display:none}}
```
```js
function spawn(src){
  if(reduced)return;
  const x=(Math.random()-.5)*140, r=(Math.random()-.5)*40;
  const el=document.createElement('img');
  el.className='react-float'; el.src=src;
  el.style.setProperty('--x',x+'px');
  el.style.setProperty('--x2',(x+(Math.random()-.5)*40)+'px');
  el.style.setProperty('--r',r+'deg');
  el.style.setProperty('--r2',(2*r)+'deg');
  floats.appendChild(el); setTimeout(()=>el.remove(),2000);
}
```

### Source
- `assets/css/style.css:1070-1075`
- `assets/js/main.js:1723-1737`

---

## Skill: motion-reaction-panel

The emoji tray unfolds above the toggle (`react-panel-in`), and on close plays the reverse (`react-panel-out`) before hiding. The chevron flips to indicate state.

### When to use
- Reaction trays that expand/collapse from a toggle.
- Any anchored drawer needing symmetric open/close.

### Recipe
- Open: `.open{display:flex; animation:react-panel-in .25s cubic-bezier(.22,1,.36,1) backwards}` from `opacity:0; translateY(12px) scale(.9)`.
- Close: add `.closing{display:flex; animation:react-panel-out .2s cubic-bezier(.22,1,.36,1) forwards}` to the same end state; remove after 200ms.
- Toggle chevron `rotate(180deg)` `.2s`.
- Guard against double-close (only when `.open`).
- Reduced motion: very quick/functional.

### Code
```css
.react-panel{display:none}
.react-panel.open{display:flex;animation:react-panel-in .25s cubic-bezier(.22,1,.36,1) backwards}
.react-panel.closing{display:flex;animation:react-panel-out .2s cubic-bezier(.22,1,.36,1) forwards}
@keyframes react-panel-in{from{opacity:0;transform:translateY(12px) scale(.9)}to{opacity:1;transform:none}}
@keyframes react-panel-out{from{opacity:1;transform:none}to{opacity:0;transform:translateY(12px) scale(.9)}}
.react-chev{display:inline-flex;transition:transform .2s}
.react-bar.open .react-chev{transform:rotate(180deg)}
@media(prefers-reduced-motion:reduce){.react-chev{transition:none}}
```
```js
function openPanel(){ panel.classList.remove('closing'); panel.classList.add('open'); bar.classList.add('open'); }
function closePanel(){
  if(!panel.classList.contains('open'))return;
  bar.classList.remove('open'); panel.classList.remove('open');
  if(reduced)return;
  panel.classList.add('closing'); setTimeout(()=>panel.classList.remove('closing'),200);
}
```

### Source
- `assets/css/style.css:1077-1081,1100-1102`
- `assets/js/main.js:1768-1787`

---

## Skill: motion-reaction-ring

Each reaction tap spawns a short-lived `<span class="react-ring">` on the button that expands and fades — cheap, self-removing tap feedback.

### When to use
- Tap/click feedback on reaction or icon buttons.
- Any quick "press ripple".

### Recipe
- Ring: absolute inset, `border-radius:9999px`, accent at 40% alpha, `pointer-events:none`.
- `animation:react-ring .5s ease-out forwards` from `scale(.8); opacity:.8` → `scale(1.8); opacity:0`.
- JS spawns the span on click and removes it after ~500ms.
- Also toggle the button box "on" state for 300ms.
- Reduced motion: hide ring (`display:none`).

### Code
```css
.react-ring{position:absolute;inset:0;border-radius:9999px;
  background:color-mix(in srgb,var(--acc) 40%,transparent);
  animation:react-ring .5s ease-out forwards;pointer-events:none}
@keyframes react-ring{from{transform:scale(.8);opacity:.8}to{transform:scale(1.8);opacity:0}}
@media(prefers-reduced-motion:reduce){.react-ring{display:none}}
```
```js
function ring(btn){
  const s=document.createElement('span'); s.className='react-ring';
  btn.appendChild(s); setTimeout(()=>s.remove(),500);
}
btn.addEventListener('click',()=>{ ring(btn); sendEmoji(btn.dataset.emoji); });
```

### Source
- `assets/css/style.css:1093-1094,1109`
- `assets/js/main.js:1738-1744,1788-1795`

---

## Skill: motion-rotating-word

A word inside a heading cycles on a timer. Outgoing word moves up (`-110%`) and blurs; incoming word starts `110%` down with blur and slides to place. An overflow mask hides the travel.

### When to use
- Hero headline with one swapping word.
- Any "rotating value" that must stay inline with text.

### Recipe
- `.rot-holder{position:relative;display:inline-block}`; a hidden `.rot-ghost` reserves width for the longest word.
- Mask `.rot-view` extends `-.2em` top / `-.25em` bottom with `overflow:hidden`.
- Word `.rot-word`: `translateY(110%); opacity:0; filter:blur(6px)`; `.in` → `translateY(0); opacity:1; blur(0)`; `.out` → `translateY(-110%); opacity:0; blur(6px)`.
- Transition `.7s cubic-bezier(.22,1,.36,1)` on transform/opacity/filter.
- New word: create span, force reflow, add `.in`; remove old after ~740ms.
- Timing: first swap 2200ms, then 2600ms.
- Reduced motion: swap text instantly.

### Code
```css
.rot-holder{position:relative;display:inline-block;color:var(--acc)}
.rot-ghost{visibility:hidden;white-space:nowrap}
.rot-view{position:absolute;left:0;right:0;top:-.2em;bottom:-.25em;overflow:hidden}
.rot-word{position:absolute;left:0;top:.2em;white-space:nowrap;transform:translateY(110%);opacity:0;filter:blur(6px);
  transition:transform .7s cubic-bezier(.22,1,.36,1),opacity .7s cubic-bezier(.22,1,.36,1),filter .7s cubic-bezier(.22,1,.36,1)}
.rot-word.in{transform:translateY(0);opacity:1;filter:blur(0)}
.rot-word.out{transform:translateY(-110%);opacity:0;filter:blur(6px)}
@media(prefers-reduced-motion:reduce){.rot-word{transition:none;transform:none;opacity:1;filter:none}}
```
```js
const old=cur; old.classList.remove('in'); old.classList.add('out');
const nw=document.createElement('span'); nw.className='rot-word'; nw.textContent=next;
view.appendChild(nw); void nw.offsetWidth; nw.classList.add('in'); cur=nw;
setTimeout(()=>old.remove(),740);
```

### Source
- `assets/css/style.css:546-555`
- `assets/js/main.js:1140-1176`

---

## Skill: motion-skill-accordion

Rows expand one at a time via `max-height` transition (no JS height measuring), and the `+` toggle rotates into an `×` with accent styling when open.

### When to use
- FAQ / skills / settings accordions.
- "Only one open" disclosure groups.

### Recipe
- `.sk-body{max-height:0; overflow:hidden; transition:max-height .4s cubic-bezier(.22,1,.36,1)}`.
- `.open .sk-body{max-height:<fixed ceiling>}` (e.g. `440px`; keep generous).
- On click: remove `.open` from all rows, then add to the clicked one (unless it was already open → collapse). Update `aria-expanded`.
- Toggle `+`: `.open .sk-toggle{transform:rotate(45deg); background:acc; color:#101010}`.
- Reduced motion: `transition:none`.

### Code
```css
.sk-body{max-height:0;overflow:hidden;transition:max-height .4s cubic-bezier(.22,1,.36,1)}
.sk-row.open .sk-body{max-height:440px}
.sk-toggle{transition:transform .3s,background-color .3s,border-color .3s,color .3s}
.sk-row.open .sk-toggle{transform:rotate(45deg);
  background:var(--acc);border-color:color-mix(in srgb,var(--acc) 40%,transparent);color:#101010}
@media(prefers-reduced-motion:reduce){.sk-body{transition:none}}
```
```js
rows.forEach(r=>{
  const b=r.querySelector('.sk-head-btn'); if(!b)return;
  b.addEventListener('click',()=>{
    const was=r.classList.contains('open');
    rows.forEach(o=>{ o.classList.remove('open');
      o.querySelector('.sk-head-btn')?.setAttribute('aria-expanded','false'); });
    if(!was){ r.classList.add('open'); b.setAttribute('aria-expanded','true'); }
  });
});
```

### Source
- `assets/css/style.css:952-975`
- `assets/js/main.js:228-240`

---

## Skill: motion-skill-card-open

The preview card is portalled to `<body>` (so `overflow:hidden` ancestors can't clip it) and animates open (`skIn`) / closed (`skOut`) with scale + rotation, keeping `.closing` displayed ~230ms.

### When to use
- Hover preview card near a clipping accordion/list.
- Any floating card that must animate in/out cleanly.

### Recipe
- Base: `position:fixed; display:none; opacity:0; scale:.92; rotate:-2deg; transform-origin:top left`.
- `.open,.closing{display:block}`; `.open{animation:skIn .22s ... forwards}`; `.closing{animation:skOut .22s ... forwards}`.
- `skIn`: `opacity 0→1`, `scale .92→1`, `rotate -2deg→0`.
- `skOut`: `opacity 1→0`, `scale 1→.92`, `rotate 0→2deg`.
- Close: remove `.open`, add `.closing`; remove `.closing` after ~230ms (cancel if reopened).
- Move with `translate` (spring) — do not animate `translate` in these keyframes.
- Reduced motion: toggle instantly.

### Code
```css
.sk-card{position:fixed;z-index:99;display:none;opacity:0;scale:.92;rotate:-2deg;
  transform-origin:top left;will-change:translate,scale,rotate,opacity}
.sk-card.open,.sk-card.closing{display:block}
.sk-card.open{animation:skIn .22s cubic-bezier(.22,1,.36,1) forwards}
.sk-card.closing{animation:skOut .22s cubic-bezier(.22,1,.36,1) forwards}
@keyframes skIn{from{opacity:0;scale:.92;rotate:-2deg}to{opacity:1;scale:1;rotate:0deg}}
@keyframes skOut{from{opacity:1;scale:1;rotate:0deg}to{opacity:0;scale:.92;rotate:2deg}}
```
```js
function openCard(){ if(closeT){clearTimeout(closeT);closeT=0}
  card.classList.remove('closing'); card.classList.add('open'); }
function closeCard(){ if(closeT){clearTimeout(closeT);closeT=0}
  card.classList.remove('open'); card.classList.add('closing');
  if(reduce){card.classList.remove('closing');return}
  closeT=setTimeout(()=>{closeT=0;
    if(!card.classList.contains('open'))card.classList.remove('closing')},230);
}
```

### Source
- `assets/css/style.css:997-1002`
- `assets/js/main.js:316-331`

---

## Skill: motion-status-line-fade

A status sentence (e.g. "It's late — probably asleep") changes by hour: fade the line out, swap the text at the midpoint, fade back in.

### When to use
- "Currently" lines keyed to time of day.
- Any slow-changing text that shouldn't hard-cut.

### Recipe
- On change: set `transition:opacity .3s`, `opacity=0`; after 300ms set `textContent`, `opacity=1`.
- Only run when the text actually differs.
- Re-evaluate every 60s (and once on load).
- Skip the fade (instant swap) if reduced motion.
- Pick copy by `Math.floor(hour/6) % lines.length`.

### Code
```js
const sl=document.getElementById('statusLine');
const paintSL=()=>{
  const h=+new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23'}).format(new Date());
  const t=L[Math.floor(h/6)%L.length];
  if(sl.textContent===t)return;
  if(reduced){ sl.textContent=t; return; }
  sl.style.transition='opacity .3s'; sl.style.opacity=0;
  setTimeout(()=>{ sl.textContent=t; sl.style.opacity=1; },300);
};
paintSL(); setInterval(paintSL,60000);
```
```html
<p id="statusLine" data-lines='["Morning: coffee in hand.","Midday: deep in code.","Evening: still shipping.","Late: probably asleep."]'></p>
```

### Source
- `assets/js/main.js:936-954`

---

## Skill: motion-status-ping

A solid accent dot with a `::before` ring that scales to 2× and fades, repeating every second — the classic "live" pulse.

### When to use
- Availability/online badges.
- Recording/live indicators.

### Recipe
- Core (`.dot`): solid accent, 8px, relative, `will-change:transform`.
- Ring (`::before`): absolute inset 0, same accent, `opacity:.6`, `animation:ping 1s cubic-bezier(0,0,.2,1) infinite`.
- `@keyframes ping{75%,100%{transform:scale(2);opacity:0}}`.
- Disable the ring on low-end (`html[data-low-end] .dot::before{animation:none}`).
- Reduced motion: `animation:none`.

### Code
```css
.dot{position:relative;width:8px;height:8px;border-radius:50%;background:var(--acc);
  transition:background .3s ease;will-change:transform}
.dot::before{content:'';position:absolute;inset:0;border-radius:50%;background:var(--acc);
  opacity:.6;animation:ping 1s cubic-bezier(0,0,.2,1) infinite;pointer-events:none}
@keyframes ping{75%,100%{transform:scale(2);opacity:0}}
html[data-low-end="true"] .dot::before{animation:none}
@media(prefers-reduced-motion:reduce){.dot::before{animation:none}}
```

### Source
- `assets/css/style.css:489-492,1118`

---

## Skill: motion-tool-chip-in

Each chip pops in with `opacity 0→1` and `scale .9→1`, staggered via `--i * .02s`, then participates in drag/hover.

### When to use
- "Toolkit" chip clouds, tag groups, filter pills.
- Any group that should arrive with a cascade.

### Recipe
- `animation:toolIn .3s cubic-bezier(.22,1,.36,1) backwards`.
- `animation-delay: calc(var(--i) * .02s)`.
- Keyframe `from{opacity:0; scale:.9}` → `to{opacity:1; scale:1}`.
- Combining with drag vars (`translate/scale/transform`): the animation only touches `scale`, so drag offsets still work.
- Reduced motion: show instantly.

### Code
```css
.tool{position:relative;display:inline-flex;align-items:center;gap:8px;border-radius:999px;
  background:#181818;padding:6px 12px;cursor:grab;
  translate:var(--tx,0px) var(--ty,0px);scale:var(--scale,1);
  animation:toolIn .3s cubic-bezier(.22,1,.36,1) backwards;
  animation-delay:calc(var(--i,0)*.02s)}
@keyframes toolIn{from{opacity:0;scale:.9}to{opacity:1;scale:1}}
@media(prefers-reduced-motion:reduce){.tool{animation:none}}
```
```html
<li class="tool" style="--i:0">Figma</li>
<li class="tool" style="--i:1">React</li>
<li class="tool" style="--i:2">PHP</li>
```

### Source
- `assets/css/style.css:1027-1031`

---

## Skill: motion-typing-dots

Three dots inside a chat bubble indicate the reply is loading, bouncing in sequence.

### When to use
- AI/chat "typing…" states.
- Any async indicator in a bubble.

### Recipe
- Three `.typing-dot` spans in a flex row, `gap:4px`.
- `animation:typingDot 1.2s ease-in-out infinite`; delays `0/.15/.3s`.
- Keyframe: `0%,60%,100%{translateY(0); opacity:.45}`, `30%{translateY(-4px); opacity:1}`.
- Swap the dots for the real message on arrival (fresh node → `motion-ai-message-in`).
- Reduced motion: keep dots static (`animation:none`, opacity 1).

### Code
```css
.ai-dots{display:inline-flex;align-items:center;gap:4px}
.typing-dot{width:8px;height:8px;border-radius:50%;background:#a8a29e;
  animation:typingDot 1.2s ease-in-out infinite}
.typing-dot:nth-child(2){animation-delay:.15s}
.typing-dot:nth-child(3){animation-delay:.3s}
@keyframes typingDot{
  0%,60%,100%{transform:translateY(0);opacity:.45}
  30%{transform:translateY(-4px);opacity:1}
}
@media(prefers-reduced-motion:reduce){.typing-dot{animation:none;opacity:1}}
```
```js
const DOTS='<span class="ai-dots">'+
  '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>'+
'</span>';
```

### Source
- `assets/css/style.css:631-637`
- `assets/js/main.js:1542-1550`

---

## Skill: motion-wordmark-tickle

Each letter of a big wordmark reacts to pointerenter/pointerdown: it flicks up ~28%, rotates a random ±12°, and does a `scaleY` squash. Poking every letter triggers a confetti burst and a hidden achievement.

### When to use
- An easter-egg wordmark/logo.
- Any playful per-letter interaction.

### Recipe
- Split the word into `<span>` letters.
- On poke: track poked letters in a `Set`; add `.poked`.
- Animate with WAAPI: build ~30 keyframes sampled from `y:[0,-28%,0]`, `rotate:[0,±12r,0]`, `scaleY:[1,1.08,.94,1]` using a `cubic-bezier(.22,1,.36,1)` sampler; `duration 600ms`, `easing:'linear'` (curve is baked in).
- All poked → confetti (`count 140`) + `secret('wordmark')` once.
- Reduced motion: skip the animation but still track pokes/unlock.

### Code
```js
const EASE=bezier(.22,1,.36,1);                 // standard cubic-bezier solver
const sample=(k,t)=>{const p=t*(k.length-1),i=Math.min(k.length-2,Math.floor(p));
  return k[i]+(k[i+1]-k[i])*(p-i)};
function poke(el){
  poked.add(el.index); el.classList.add('poked');
  if(!announced&&poked.size>=letters.length){ announced=true; confetti({count:140}); secret('wordmark'); }
  if(reduced||!el.animate)return;
  const tilt=(Math.random()-.5)*24, kf=[];
  for(let i=0;i<=30;i++){
    const t=EASE(i/30);
    const y=sample([0,-28,0],t), r=sample([0,tilt,0],t), s=sample([1,1.08,.94,1],t);
    kf.push({transform:'translate3d(0,'+y.toFixed(3)+'%,0) rotate('+r.toFixed(3)+'deg) scaleY('+s.toFixed(4)+')'});
  }
  el.animate(kf,{duration:600,easing:'linear'});
}
```

### Source
- `assets/js/main.js:1371-1476`

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Canvas effects DPR-capped at 2, paused offscreen/tab-hidden; static or skipped under reduced motion
- [ ] Transient DOM (confetti, floats, rings) self-cleans with timers + `animationend`
- [ ] Interactions stay additive — mouse/keyboard paths never broken
- [ ] Chasing/settling reuses the spring recipe in `motion-hover`
- [ ] `z-index` layers are explicit (overlays, toasts, confetti, cursors)

### Examples

**Do:** a like toggle that re-triggers a `.5s` heart spring, switches to the filled accent state, and fires a canvas confetti burst from the button center — with the state change kept under reduced motion.

**Do not:** spawning confetti `<span>` nodes with no removal timer, or a canvas effect that keeps its rAF loop running while its tab is hidden.

### Sources

- Distilled from the portfolio site's own code — `assets/js/main.js` and `assets/css/style.css` (plus `assets/js/hand-tracking.js` and `partials/footer.php` for the hand-tracking recipe). Every recipe cites its `file:line` source inline.
- [MediaPipe Hand Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/index) — the hand-tracking library behind the `motion-hand-tracking` recipe (landmark detection, pinch click, hold-scroll).
- The Web Animations API (WAAPI) and canvas 2D APIs — web platform APIs named in the recipes; no external docs cited.
- Confetti palettes and timing values — general practice (derived from the portfolio's own accent color and durations).

### Changelog

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped widget skills, 22 recipes).

Apply this playbook to the following: $ARGUMENTS
