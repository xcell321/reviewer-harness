# Motion widgets — Chat and typing recipes

Moved out of SKILL.md unchanged. Each recipe starts at its own `## Skill:` heading.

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
