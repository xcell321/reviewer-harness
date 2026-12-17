# Motion widgets — Canvas and tracking recipes

Moved out of SKILL.md unchanged. Each recipe starts at its own `## Skill:` heading.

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
