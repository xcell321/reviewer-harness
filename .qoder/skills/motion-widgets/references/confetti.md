# Motion widgets — Confetti recipes

Moved out of SKILL.md unchanged. Each recipe starts at its own `## Skill:` heading.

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
