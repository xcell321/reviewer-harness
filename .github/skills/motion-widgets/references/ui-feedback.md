# Motion widgets — UI feedback recipes

Moved out of SKILL.md unchanged. Each recipe starts at its own `## Skill:` heading.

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
