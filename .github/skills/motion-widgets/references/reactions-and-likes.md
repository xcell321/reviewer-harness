# Motion widgets — Reaction and like recipes

Moved out of SKILL.md unchanged. Each recipe starts at its own `## Skill:` heading.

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
