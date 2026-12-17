---
name: motion-entrance
description: 'Use when elements need to enter: modals, lightboxes, command palettes, toasts, page fade-in, hero line reveals, photo-card entrance, spinning badges, SVG draw-on, hover hints, or ambient background orbs.'
---

## Skill: motion-entrance

One-shot entrances and small overlays, grouped. Most are CSS keyframes with a `.open`/`.closing` class pattern.

### Purpose

One-shot entrance motion for elements that arrive: modals, lightboxes, palettes, toasts, hero lines, and photo cards.
It prevents entrances that flash in unstyled, fight a resting transform, or trap the user behind an overlay with no exit path.

### When to use

| Trigger | Example |
| --- | --- |
| An element must appear: modal, lightbox, palette, toast | "Open the certificate modal with a rise + backdrop fade" |
| A page or hero needs a first-paint entrance | "Stagger the hero lines in on load" |
| A transient message must arrive and leave | "Slide the copied toast up, then hide it" |

Do NOT use when: the motion is driven by the pointer — `motion-hover` owns that; the motion is driven by scrolling — `motion-scroll` owns that; the job is the animation principles themselves (easing, stagger, performance) — `motion-design` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-theme-pop](#skill-motion-theme-pop) | Small popover pop (fade + lift + scale overshoot). |
| [motion-command-palette-in](#skill-motion-command-palette-in) | Ctrl-K palette open/close (drop+fade in, `.closing` reverse). |
| [motion-cert-modal](#skill-motion-cert-modal) | Backdrop blur + panel rise + rotating close icon. |
| [motion-case-lightbox](#skill-motion-case-lightbox) | Full-screen image lightbox, two-phase fade/rise open and close. |
| [motion-case-page-in](#skill-motion-case-page-in) | Secondary-page fade-in + View Transition crossfade. |
| [motion-toast-slide](#skill-motion-toast-slide) | Bottom accent toast, top pop-toast, palette toast. |
| [motion-rise-slide](#skill-motion-rise-slide) | Simple 16px rise with delay for staggered first paint. |
| [motion-hero-rise-lines](#skill-motion-hero-rise-lines) | Staggered hero lines with clearing blur. |
| [motion-photo-card-enter](#skill-motion-photo-card-enter) | Featured photo card rises/scales into its resting tilt. |
| [motion-spinning-badge](#skill-motion-spinning-badge) | Pop-in + continuous spin, reverse spin on hover. |
| [motion-script-squiggle](#skill-motion-script-squiggle) | SVG stroke-dashoffset draw-on + script label. |
| [motion-hoverme-hint](#skill-motion-hoverme-hint) | "Hover me" hint that shows once and hides. |
| [motion-ambient-orbs](#skill-motion-ambient-orbs) | Slow-drifting blurred gradient orbs for depth. |

## Rules
- Entrance keyframes may use `from` only; the element's natural state is the end state.
- Use `.closing` for exits that must play before `display:none`; remove classes on a timer or `animationend`.
- Don't let an entrance transform fight a resting transform — wrap the element.
- Keep overlays above content (`z-index`) and lock body scroll while open.
- Always add a `prefers-reduced-motion` branch (instant show/hide).

---

## Full recipes

## Skill: motion-theme-pop

A compact dropdown materializes with a snap: `opacity 0→1`, `translateY(-8px)→0`, `scale(.96)→1`, using an overshoot curve so it feels springy.

### When to use
- Color/theme switchers, account menus, any small anchored popover.
- When a plain fade feels flat.

### Recipe
- `.open{display:block;animation:pop .22s cubic-bezier(.3,1.4,.5,1)}`.
- Keyframe only defines `from` (to = natural state).
- Overshoot bezier `cubic-bezier(.3,1.4,.5,1)` (control point >1).
- On close, simply remove `.open` (display:none). For a close animation, mirror with an out keyframe.

### Code
```css
.theme-pop{display:none;position:absolute;top:calc(100% + 8px);right:0}
.theme-pop.open{display:block;animation:pop .22s cubic-bezier(.3,1.4,.5,1)}
@keyframes pop{from{opacity:0;transform:translateY(-8px) scale(.96)}}
```
```js
btn.addEventListener('click',e=>{ e.stopPropagation(); pop.classList.toggle('open'); });
```

### Source
- `assets/css/style.css:79-80`

---

## Skill: motion-command-palette-in

The palette box appears with a short drop+fade, the backdrop fades in; closing is class-driven (`#pal.closing`) so the exit mirrors the entrance before `display:none`.

### When to use
- Command palettes (Ctrl/Cmd-K), quick search overlays, pickers.

### Recipe
- Open: add `.open` (display:block) → box `animation:palIn .2s cubic-bezier(.22,1,.36,1)` from `opacity:0; translateY(-8px) scale(.98)`.
- Backdrop + box share `transition:opacity .15s ease,transform .2s cubic-bezier(.22,1,.36,1)`.
- Close: add `.closing` → backdrop `opacity:0`, box `opacity:0; translateY(-8px) scale(.98)`; remove classes after ~180ms then display:none.
- Open also focuses the input and locks scroll (`motion-lenis-smooth-scroll`).

### Code
```css
#pal{position:fixed;inset:0;display:none;z-index:10000}
#pal.open{display:block}
.pal-ov{position:absolute;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(4px)}
.pal-box{position:relative;width:min(512px,92vw);margin:14vh auto 0;border-radius:16px;
  background:#161616;box-shadow:0 30px 100px rgba(0,0,0,.7);animation:palIn .2s cubic-bezier(.22,1,.36,1)}
@keyframes palIn{from{opacity:0;transform:translateY(-8px) scale(.98)}}
.pal-ov,.pal-box{transition:opacity .15s ease,transform .2s cubic-bezier(.22,1,.36,1)}
#pal.closing .pal-ov{opacity:0}
#pal.closing .pal-box{opacity:0;transform:translateY(-8px) scale(.98)}
```
```js
function open(){ pal.classList.remove('closing'); pal.classList.add('open'); input.focus(); }
function close(){ pal.classList.add('closing');
  setTimeout(()=>{ pal.classList.remove('open','closing'); }, 180); }
```

### Source
- `assets/css/style.css:341-368`
- `assets/js/main.js:728-810`

---

## Skill: motion-cert-modal

A centered modal over a blurred dark backdrop. Backdrop fades (`certFade`), panel rises and scales in (`certIn`), and the close button rotates on hover.

### When to use
- Certificate / badge preview modals.
- Any single-media enlarged view that isn't a full-screen gallery.

### Recipe
- Overlay: `certFade .25s ease-out` (opacity 0→1), `backdrop-filter:blur(8px)`.
- Box: `certIn .3s cubic-bezier(.22,1,.36,1)` from `opacity:0; translateY(12px) scale(.985)`.
- Close `X`: `transition:background .2s, transform .2s`; hover `rotate(90deg)` + accent bg.
- Container `.open{display:flex}`; body lock while open.
- Reduced motion: no animation.

### Code
```css
.cert-modal{position:fixed;inset:0;z-index:10001;display:none;align-items:center;justify-content:center;padding:20px}
.cert-modal.open{display:flex}
.cert-modal-ov{position:absolute;inset:0;background:rgba(0,0,0,.74);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:certFade .25s ease-out}
.cert-modal-box{position:relative;z-index:1;max-height:calc(100vh - 40px);overflow:auto;
  background:#141414;border:1px solid var(--line);border-radius:20px;
  box-shadow:0 30px 100px rgba(0,0,0,.72);animation:certIn .3s cubic-bezier(.22,1,.36,1)}
.cert-modal-x{position:absolute;top:12px;right:12px;transition:background .2s,transform .2s}
.cert-modal-x:hover{background:var(--acc);color:#111;transform:rotate(90deg)}
@keyframes certFade{from{opacity:0}}
@keyframes certIn{from{opacity:0;transform:translateY(12px) scale(.985)}}
@media(prefers-reduced-motion:reduce){.cert-modal-ov,.cert-modal-box{animation:none}}
```
```js
function openCert(){ modal.classList.add('open'); document.body.classList.add('cert-open'); }
function closeCert(){ modal.classList.remove('open'); document.body.classList.remove('cert-open'); }
```

### Source
- `assets/css/style.css:209-231`
- `assets/js/main.js:1899-1930` (cert modal)

---

## Skill: motion-case-lightbox

A full-screen viewer: the container fades in (`caseLbFade`), the image rises from below (`caseLbIn`), and closing fades the whole thing (`caseLbOut`) before `display:none`.

### When to use
- Case-study screenshot viewer.
- Any full-bleed image zoom where a modal-panel entrance is too small.

### Recipe
- Open: `.open{display:block;animation:caseLbFade .25s ease-out both}`; inner `caseLbIn .25s cubic-bezier(.22,1,.36,1)` from `opacity:0; translateY(12px)`.
- Close: add `.closing{display:block;animation:caseLbOut .2s ease-in both}`; remove classes on `animationend`.
- Bar (title + close) is fixed with backdrop blur.
- Reduced motion: no animation.

### Code
```css
.case-lightbox{position:fixed;inset:0;z-index:140;display:none;background:#000}
.case-lightbox.open{display:block;animation:caseLbFade .25s ease-out both}
.case-lightbox.closing{display:block;animation:caseLbOut .2s ease-in both}
.case-lb-inner{display:flex;align-items:flex-start;justify-content:center;min-height:100vh;
  animation:caseLbIn .25s cubic-bezier(.22,1,.36,1) both}
@keyframes caseLbFade{from{opacity:0}to{opacity:1}}
@keyframes caseLbOut{from{opacity:1}to{opacity:0}}
@keyframes caseLbIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){
  .case-lightbox.open,.case-lightbox.closing,.case-lb-inner{animation:none}
}
```
```js
function openLb(){ lb.classList.remove('closing'); lb.classList.add('open'); }
function closeLb(){ lb.classList.add('closing');
  lb.addEventListener('animationend',()=>lb.classList.remove('open','closing'),{once:true}); }
```

### Source
- `assets/css/style.css:1185-1209`
- `assets/js/case-study.js` (open/close handlers)

---

## Skill: motion-case-page-in

The main content fades in over `.4s` on load. If the browser supports cross-document View Transitions, the page-level animation is disabled and the transition handles the crossfade instead (no double-fade).

### When to use
- Detail / case-study pages reached via a card link.
- Any page where a blank first frame looks bad.

### Recipe
- `.case-main{animation:casePageIn .4s cubic-bezier(.22,1,.36,1) both}` (opacity 0→1).
- `@view-transition{navigation:auto}` for cross-document transitions.
- `@supports(view-transition-name:none){.case-main{animation:none}}` to avoid double animation.
- Reduced motion: near-instant view-transition durations.

### Code
```css
@view-transition{navigation:auto}
@media(prefers-reduced-motion:reduce){
  ::view-transition-old(root),::view-transition-new(root){animation-duration:.001s}
}
.case-main{padding:40px 0 96px;animation:casePageIn .4s cubic-bezier(.22,1,.36,1) both}
@keyframes casePageIn{from{opacity:0}to{opacity:1}}
@supports (view-transition-name:none){.case-main{animation:none}}
```

### Source
- `assets/css/style.css:1127-1138`

---

## Skill: motion-toast-slide

Transient messages that animate via a `.show` class: an accent toast rises from below, a pop-toast drops from the top, and a palette toast slides down — all `opacity` + `translate`.

### When to use
- "Copied to clipboard", like/reaction confirmations, command feedback.
- Any non-blocking transient message.

### Recipe
- Base: hidden (`opacity:0`, offset translate), `pointer-events:none`.
- `.show`: `opacity:1` + `translate` to 0.
- Bottom toast: from `translateY(20px)`; top toasts: from `translateY(-12px)`.
- Duration ~`.25–.3s`; hide by removing `.show` after a timer.
- Keep `z-index` above content.

### Code
```css
#toast{position:fixed;bottom:92px;left:50%;transform:translateX(-50%) translateY(20px);
  background:var(--acc);color:#111;padding:11px 20px;border-radius:999px;opacity:0;transition:.3s;z-index:99}
#toast.show{opacity:1;transform:translateX(-50%)}

.pop-toast{position:fixed;top:86px;left:50%;transform:translateX(-50%) translateY(-12px);
  background:#141417;border-radius:14px;padding:10px 16px;opacity:0;pointer-events:none;
  transition:opacity .25s,transform .25s;z-index:90}
.pop-toast.show{opacity:1;transform:translateX(-50%)}

#palToast{position:fixed;left:50%;top:24px;transform:translateX(-50%) translateY(-8px);
  opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s cubic-bezier(.22,1,.36,1)}
#palToast.show{opacity:1;transform:translateX(-50%) translateY(0)}
```
```js
function toast(msg,ms){ el.textContent=msg; el.classList.add('show');
  clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),ms||1800); }
```

### Source
- `assets/css/style.css:364-374,560-561`
- `assets/js/main.js:1331` (`showPop`)

---

## Skill: motion-rise-slide

A short, reusable entrance: element starts `translateY(16px)` and animates up, usually `backwards` fill so it is hidden/offset during the delay. Delay creates first-paint choreography.

### When to use
- Hero subhead, eyebrow/meta labels, small intro text.
- Stacking several elements with delays for a composed entrance.

### Recipe
- `animation: riseSlide .9s cubic-bezier(.22,1,.36,1) <delay> backwards`.
- Keyframes: `from{transform:translateY(16px)} to{transform:none}`.
- Stagger delays: e.g. meta `0.2s`, subhead `1.0s`.
- Reduced motion: animation off.

### Code
```css
@keyframes riseSlide{from{transform:translateY(16px)}to{transform:none}}
.meta-mono{animation:riseSlide .9s cubic-bezier(.22,1,.36,1) .2s backwards}
.hero-sub{animation:riseSlide .9s cubic-bezier(.22,1,.36,1) 1s backwards}
@media(prefers-reduced-motion:reduce){ .meta-mono,.hero-sub{animation:none} }
```

### Source
- `assets/css/style.css:494-495,724`

---

## Skill: motion-hero-rise-lines

Hero lines ease up into place one after another; an optional small `blur` clearing as they rise makes the type feel like it "focuses" in.

### When to use
- Homepage hero headline (multi-line).
- Any staged "lines arriving" intro.

### Recipe
- Keyframe: `from{opacity:0; transform:translateY(24px); filter:blur(8px)} to{opacity:1; transform:none; filter:blur(0)}`.
- Duration ~`.8s`, ease `cubic-bezier(.22,1,.36,1)`, `both`/`forwards`.
- Stagger per line with `animation-delay` (e.g. `0.05s, 0.12s, 0.19s…`) or `nth-child`.
- Do not animate `filter` on huge text on low-end devices — gate blur with a media query if needed.
- Reduced motion: reveal immediately (no transform/blur).

### Code
```css
.hero-rise > *{animation:heroRise .8s cubic-bezier(.22,1,.36,1) both}
.hero-rise > :nth-child(1){animation-delay:.05s}
.hero-rise > :nth-child(2){animation-delay:.12s}
.hero-rise > :nth-child(3){animation-delay:.19s}
.hero-rise > :nth-child(4){animation-delay:.26s}
@keyframes heroRise{
  from{opacity:0;transform:translateY(24px);filter:blur(8px)}
  to{opacity:1;transform:none;filter:blur(0)}
}
@media(prefers-reduced-motion:reduce){
  .hero-rise > *{animation:none;opacity:1;filter:none;transform:none}
}
```

### Source
- `assets/css/style.css` (hero intro-rise section, ~`320-345`)
- `assets/js/main.js:1140-1176` (hero word/line intro)

---

## Skill: motion-photo-card-enter

The featured card eases into place once on load: from `opacity:0; translateY(40px) scale(.97)` to its resting state, then stays (`forwards`). It composes with a resting rotation/tilt on the same element.

### When to use
- Hero portrait/photo card.
- Any single large image that arrives after a short delay.

### Recipe
- `animation: cardIn 1s cubic-bezier(.22,1,.36,1) forwards` (optionally with a small delay).
- Keyframe `from{opacity:0; transform:translateY(40px) scale(.97)}` — end = natural (keep the resting `rotate(3deg)` handled separately so it isn't overwritten; use a wrapper if needed).
- If resting transform exists, animate a wrapper, not the tilted element, to avoid clobbering.
- Reduced motion: show immediately.

### Code
```css
.photo-enter{animation:cardIn 1s cubic-bezier(.22,1,.36,1) .15s forwards}
@keyframes cardIn{from{opacity:0;transform:translateY(40px) scale(.97)}}
@media(prefers-reduced-motion:reduce){.photo-enter{animation:none;opacity:1}}
```
```html
<!-- wrap so the entrance transform doesn't fight the resting tilt on .photo-card -->
<div class="photo-enter"><div class="photo-card">…</div></div>
```

### Source
- `assets/css/style.css:344` (`cardIn`)
- `assets/js/main.js:955-983` (resting tilt on the card)

---

## Skill: motion-spinning-badge

The badge scales/rotates in on load, then a slow continuous spin; hovering reverses the spin direction (a satisfying "wind back" feel).

### When to use
- "Open to work" seals, award/stamp badges.
- Circular text that should orbit.

### Recipe
- Enter: `badgeIn .8s cubic-bezier(.22,1,.36,1) both` from `opacity:0; scale(.6); rotate(-15deg)`.
- Spin: `spin 16s linear infinite`.
- Hover: `spinBack 16s linear infinite` (same keyframe reversed via separate keyframes or `animation-direction:reverse`).
- Combine: apply enter + spin via two animations (comma-separated) so both run.
- Reduced motion: no spin, static badge.

### Code
```css
.badge{display:grid;place-items:center;border-radius:50%;
  animation:badgeIn .8s cubic-bezier(.22,1,.36,1) both,spin 16s linear infinite}
.badge:hover{animation:badgeIn .8s cubic-bezier(.22,1,.36,1) both,spinBack 16s linear infinite}
@keyframes badgeIn{from{opacity:0;transform:scale(.6) rotate(-15deg)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes spinBack{to{transform:rotate(-360deg)}}
@media(prefers-reduced-motion:reduce){.badge,.badge:hover{animation:badgeIn .001s both}}
```

### Source
- `assets/css/style.css:537-546`

---

## Skill: motion-script-squiggle

An inline SVG path appears to be hand-drawn as its stroke is revealed left-to-right (`stroke-dasharray/offset`), and a label animates in.

### When to use
- Hand-drawn underline under a word.
- Signature/annotation flourish.

### Recipe
- Path: `stroke-dasharray:300; stroke-dashoffset:300; animation:squiggleDraw 2s <delay> ease forwards`.
- Keyframe: `to{stroke-dashoffset:0}`.
- Keep `stroke-linecap:round`.
- Label beside it: `scriptIn .8s ease .1s both` from `opacity:0; translateY(6px)`.
- Use `pathLength="1"` (or the real length) for reliable draw distances.
- Reduced motion: show the path fully.

### Code
```css
.squiggle path{stroke:#f5f5f4;stroke-width:2;fill:none;stroke-linecap:round;
  stroke-dasharray:300;stroke-dashoffset:300;animation:squiggleDraw 2s .8s ease forwards}
.script-label{animation:scriptIn .8s ease .1s both}
@keyframes squiggleDraw{to{stroke-dashoffset:0}}
@keyframes scriptIn{from{opacity:0;transform:translateY(6px)}}
@media(prefers-reduced-motion:reduce){
  .squiggle path{animation:none;stroke-dashoffset:0}
  .script-label{animation:none}
}
```
```html
<svg class="squiggle" viewBox="0 0 300 20"><path pathLength="1" d="M2 12 C 60 2, 120 20, 180 10 S 260 2, 298 12"/></svg>
```

### Source
- `assets/css/style.css:489-499`

---

## Skill: motion-hoverme-hint

A tiny floating hint appears above an interactive card (fade + rise + scale), then disappears on the first hover/pointer interaction so it teaches once and never nags.

### When to use
- Cards that are draggable or tilt-sensitive.
- "Try me" affordances.

### Recipe
- In: `hovermeIn .5s cubic-bezier(.22,1,.36,1) both` from `opacity:0; translateY(4px) scale(.9)`.
- Absolute-position above the card; pointer-events none.
- JS: on first `pointerenter`/`pointerdown` of the card, add `.hidden` (fade out) and remove after transition; persist with `localStorage` if desired.
- Reduced motion: show/hide instantly.

### Code
```css
.hoverme-hint{position:absolute;top:-30px;left:50%;translate:-50% 0;
  background:rgba(20,20,20,.9);border:1px solid rgba(255,255,255,.1);color:#888;
  font-size:10px;padding:3px 8px;border-radius:6px;pointer-events:none;
  animation:hovermeIn .5s cubic-bezier(.22,1,.36,1) both;transition:opacity .3s}
.hoverme-hint.hidden{opacity:0}
@keyframes hovermeIn{from{opacity:0;transform:translateY(4px) scale(.9)}}
```
```js
const once=()=>{ hint.classList.add('hidden');
  card.removeEventListener('pointerenter',once); card.removeEventListener('pointerdown',once); };
card.addEventListener('pointerenter',once); card.addEventListener('pointerdown',once);
```

### Source
- `assets/css/style.css:554-559`
- `assets/js/main.js` (hint hide on first interaction, hero card section)

---

## Skill: motion-ambient-orbs

Large, heavily-blurred radial-gradient circles float slowly behind content, giving the page depth without competing with it.

### When to use
- Dark hero/backgrounds needing atmosphere.
- Section dividers that feel too flat.

### Recipe
- Orbs: absolutely positioned, `border-radius:50%`, large `filter:blur(...)`, radial gradient.
- Drift keyframe: gentle `translate` + `scale` over 14–26s, `ease-in-out`, `infinite alternate`.
- Give each orb a different duration/delay/direction so they never sync.
- Keep behind content (`z-index`, `pointer-events:none`, low opacity).
- Reduced motion: `animation:none` (keep static glow).
- Blur is GPU-expensive on mobile — reduce orbs/blur on small screens.

### Code
```css
.orb{position:absolute;border-radius:50%;pointer-events:none;filter:blur(70px);opacity:.5;
  animation:drift 18s ease-in-out infinite alternate;will-change:transform}
.orb.a{width:420px;height:420px;left:-8%;top:-10%;
  background:radial-gradient(circle,color-mix(in srgb,var(--acc) 35%,transparent),transparent 70%)}
.orb.b{width:360px;height:360px;right:-6%;top:20%;animation-duration:24s;animation-delay:-6s}
@keyframes drift{
  0%{transform:translate3d(0,0,0) scale(1)}
  50%{transform:translate3d(30px,-20px,0) scale(1.06)}
  100%{transform:translate3d(-20px,25px,0) scale(1.02)}
}
@media(prefers-reduced-motion:reduce){.orb{animation:none}}
@media(max-width:640px){.orb{filter:blur(50px);opacity:.35}}
```

### Source
- `assets/css/style.css` (hero/background `orb` rules, ~`320-340`)

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Keyframes define `from` only; the element's natural state is the end state
- [ ] Exits use `.closing` and play before `display:none` (timer or `animationend`)
- [ ] The entrance transform does not fight a resting transform (wrapper used where needed)
- [ ] Overlays sit above content (`z-index`) and lock body scroll while open
- [ ] A `prefers-reduced-motion` branch shows/hides instantly

### Examples

**Do:** a modal that rises with `certIn .3s cubic-bezier(.22,1,.36,1)` from `opacity:0; translateY(12px) scale(.985)`, backdrop fading in, body scroll locked, instant show under reduced motion.

**Do not:** an entrance keyframe that defines both `from` and `to` with a hardcoded end state that overwrites the element's resting tilt — or an overlay with no `.closing` path that vanishes mid-animation.

### Sources

- Distilled from the portfolio site's own code — `assets/css/style.css` and `assets/js/main.js` (plus `assets/js/case-study.js` for the lightbox handlers). Every recipe cites its `file:line` source inline.
- CSS View Transitions API (web platform) — the `motion-case-page-in` recipe's cross-document crossfade; named in the recipe, no external docs cited.
- Easing and `from`-only keyframe conventions — general practice (the overshoot curve `cubic-bezier(.3,1.4,.5,1)` and the `.open`/`.closing` class pattern are the file's own conventions).

### Changelog

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped entrance skills, 13 recipes).

Apply this playbook to the following: $ARGUMENTS
