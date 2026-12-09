// FlipCard — adapted from React Bits (https://reactbits.dev)
// 原版依賴 motion 套件；為了配合純 HTML（CDN）專案，這裡改用內建的彈簧動畫，
// 翻轉、拖曳、傾斜、反光、陰影的行為與參數（stiffness / damping 等）維持一致，不需要安裝 motion。
const FC_SLOP = { fine: 4, coarse: 8 };
const FC_FLING = 0.16;
const FC_HISTORY = 90;
const fcClamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fcSnap = d => Math.round(d / 180) * 180;
const fcIsBack = d => Math.abs(Math.round(d / 180)) % 2 === 1;
const fcSpring = (x, k, c, m, eps) => ({ x, v: 0, t: x, k, c, m, eps, free: false });

function FlipCard({
  front = null, back = null, flipped, defaultFlipped = false, onFlipChange, axis = 'y', flipOnClick = true,
  draggable = true, dragDistance = 0, tilt = true, tiltMax = 12, glare = true, glareOpacity = 0.22, hoverScale = 1.03,
  perspective = 1100, stiffness = 170, damping = 20, width = 300, height = 400, radius = 22, background = '#27272a',
  color = '#f5f5f5', shadow = true, shadowColor = '#000000', shadowOpacity = 0.45, disabled = false,
  ariaLabel = 'Flip card', className = ''
}) {
  const reduce = React.useMemo(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
  const controlled = flipped !== undefined;
  const [inner, setInner] = React.useState(defaultFlipped);
  const [dragging, setDragging] = React.useState(false);
  const shown = controlled ? flipped : inner;
  const shownRef = React.useRef(shown);
  shownRef.current = shown;
  const rootRef = React.useRef(null), rotorRef = React.useRef(null), shadowRef = React.useRef(null);
  const grip = React.useRef(null), target = React.useRef(shown ? 180 : 0);
  const raf = React.useRef(0), last = React.useRef(0);
  const sp = React.useRef(null);
  if (!sp.current) {
    sp.current = {
      turn: fcSpring(shown ? 180 : 0, stiffness, damping, 1, 0.05),
      tx: fcSpring(0, 240, 24, 0.6, 0.02), ty: fcSpring(0, 240, 24, 0.6, 0.02),
      lift: fcSpring(1, 320, 26, 1, 0.001), sheen: fcSpring(0, 320, 26, 1, 0.002), gx: 50, gy: 50
    };
  }
  const live = React.useRef({});
  live.current = { axis, perspective, reduce };

  const apply = () => {
    const { turn, tx, ty, lift, sheen, gx, gy } = sp.current;
    const rotor = rotorRef.current, L = live.current;
    if (!rotor) return;
    if (!L.reduce) {
      rotor.style.transform = L.axis === 'x'
        ? `perspective(${L.perspective}px) scale(${lift.x}) rotateY(${ty.x}deg) rotateX(${turn.x + tx.x}deg)`
        : `perspective(${L.perspective}px) scale(${lift.x}) rotateX(${tx.x}deg) rotateY(${turn.x + ty.x}deg)`;
    }
    rotor.style.setProperty('--fc-gx', gx + '%');
    rotor.style.setProperty('--fc-gy', gy + '%');
    rotor.style.setProperty('--fc-sheen', sheen.x);
    const f = Math.abs(Math.cos((turn.x * Math.PI) / 180));
    const sh = shadowRef.current;
    if (sh) {
      sh.style.opacity = 0.1 + 0.9 * f * f;
      sh.style.transform = L.axis === 'x' ? `scaleY(${0.08 + 0.92 * f})` : `scaleX(${0.08 + 0.92 * f})`;
    }
  };
  const frame = now => {
    raf.current = 0;
    const dt = last.current ? Math.min((now - last.current) / 1000, 0.05) : 1 / 60;
    last.current = now;
    let busy = false;
    for (const k of ['turn', 'tx', 'ty', 'lift', 'sheen']) {
      const s = sp.current[k];
      if (s.free) continue;
      if (Math.abs(s.t - s.x) < s.eps && Math.abs(s.v) < s.eps) { s.x = s.t; s.v = 0; continue; }
      let rem = dt;
      while (rem > 0) {
        const h = Math.min(rem, 1 / 240);
        s.v += ((s.k * (s.t - s.x) - s.c * s.v) / s.m) * h;
        s.x += s.v * h;
        rem -= h;
      }
      busy = true;
    }
    apply();
    if (busy) raf.current = requestAnimationFrame(frame);
    else last.current = 0;
  };
  const wake = () => { if (!raf.current) raf.current = requestAnimationFrame(frame); };

  const settle = (to, velocity, instant) => {
    const s = sp.current.turn;
    target.current = to;
    s.free = false; s.t = to; s.k = stiffness; s.c = damping; s.v = velocity || 0;
    if (instant || reduce) { s.x = to; s.v = 0; }
    const next = fcIsBack(to);
    if (next !== shownRef.current) {
      shownRef.current = next;
      if (!controlled) setInner(next);
      onFlipChange?.(next);
    }
    wake();
  };
  const flip = instant => {
    const base = fcSnap(sp.current.turn.x);
    settle(fcIsBack(base) ? base - 180 : base + 180, 0, instant);
  };
  const rest = () => {
    const p = sp.current;
    p.tx.t = 0; p.ty.t = 0; p.sheen.t = 0; p.lift.t = 1;
    wake();
  };

  React.useLayoutEffect(() => { apply(); });
  React.useEffect(() => {
    if (!controlled || fcIsBack(target.current) === flipped) return;
    const to = fcIsBack(target.current) ? target.current - 180 : target.current + 180;
    target.current = to;
    const s = sp.current.turn;
    s.free = false; s.t = to; s.k = stiffness; s.c = damping;
    if (reduce) s.x = to;
    wake();
  }, [flipped]);
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  React.useEffect(() => { if (disabled) rest(); }, [disabled]);

  const onPointerDown = e => {
    if (disabled || e.button !== 0 || grip.current) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const p = sp.current;
    p.turn.t = p.turn.x; p.turn.v = 0;
    grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, base: p.turn.x, moved: false,
      slop: e.pointerType === 'touch' ? FC_SLOP.coarse : FC_SLOP.fine, hist: [] };
    if (!reduce) { p.lift.t = hoverScale; wake(); }
  };
  const onPointerMove = e => {
    const g = grip.current, p = sp.current;
    if (g && g.id === e.pointerId) {
      const d = axis === 'x' ? e.clientY - g.y : e.clientX - g.x;
      if (!g.moved) {
        if (Math.abs(d) < g.slop || !draggable || reduce) return;
        g.moved = true;
        setDragging(true);
        p.tx.t = 0; p.ty.t = 0; p.sheen.t = 0;
        p.turn.free = true;
      }
      const span = dragDistance > 0 ? dragDistance : axis === 'x' ? height : width;
      const deg = g.base + (axis === 'x' ? -1 : 1) * (d / span) * 180;
      p.turn.x = deg;
      const now = performance.now();
      g.hist.push({ t: now, v: deg });
      while (g.hist.length > 2 && now - g.hist[0].t > FC_HISTORY) g.hist.shift();
      apply();
      wake();
      return;
    }
    if (!tilt || reduce || disabled || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = fcClamp((e.clientX - r.left) / r.width, 0, 1);
    const py = fcClamp((e.clientY - r.top) / r.height, 0, 1);
    p.tx.t = (0.5 - py) * 2 * tiltMax;
    p.ty.t = (px - 0.5) * 2 * tiltMax;
    p.gx = px * 100; p.gy = py * 100; p.sheen.t = 1;
    wake();
  };
  const release = (e, cancelled) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
    setDragging(false);
    if (e.pointerType === 'touch' || !rootRef.current?.matches(':hover')) rest();
    if (!g.moved) {
      if (!cancelled && flipOnClick) flip(false);
      else settle(target.current, 0, false);
      return;
    }
    const here = sp.current.turn.x;
    let velocity = 0;
    const a = g.hist[0], b = g.hist[g.hist.length - 1];
    if (!cancelled && a && b && b.t > a.t && performance.now() - b.t < 60) velocity = ((b.v - a.v) / (b.t - a.t)) * 1000;
    const to = cancelled ? fcSnap(g.base) : fcClamp(fcSnap(here + velocity * FC_FLING), fcSnap(here) - 180, fcSnap(here) + 180);
    settle(to, velocity, false);
  };
  const onKeyDown = e => {
    if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    if (!e.repeat) flip(true);
  };
  const onClick = e => { if (!disabled && e.detail === 0) flip(true); };

  return (
    <div ref={rootRef} role="button" tabIndex={disabled ? -1 : 0} aria-pressed={shown} aria-label={ariaLabel}
      aria-disabled={disabled || undefined} className={`flip-card${className ? ` ${className}` : ''}`} data-axis={axis}
      data-draggable={draggable && !disabled && !reduce ? '' : undefined} data-dragging={dragging ? '' : undefined}
      data-disabled={disabled ? '' : undefined} data-fade={reduce ? (shown ? 'back' : 'front') : undefined}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={e => release(e, false)} onPointerCancel={e => release(e, true)} onLostPointerCapture={e => release(e, true)}
      onPointerEnter={e => { if (!reduce && !disabled && e.pointerType !== 'touch') { sp.current.lift.t = hoverScale; wake(); } }}
      onPointerLeave={() => { if (!grip.current) rest(); }}
      onKeyDown={onKeyDown} onClick={onClick} onDragStart={e => e.preventDefault()}
      style={{ '--fc-w': `${width}px`, '--fc-h': `${height}px`, '--fc-radius': `${radius}px`, '--fc-bg': background,
        '--fc-ink': color, '--fc-shadow': shadowColor, '--fc-shadow-o': shadowOpacity, '--fc-glare': glareOpacity }}>
      {shadow ? <span ref={shadowRef} className="flip-card__shadow" aria-hidden="true" /> : null}
      <div ref={rotorRef} className="flip-card__rotor">
        <div className="flip-card__face flip-card__face--front" aria-hidden={shown} inert={shown ? '' : undefined}>
          {front}
          {glare ? <span className="flip-card__glare" aria-hidden="true" /> : null}
        </div>
        <div className="flip-card__face flip-card__face--back" aria-hidden={!shown} inert={!shown ? '' : undefined}>
          {back}
          {glare ? <span className="flip-card__glare" aria-hidden="true" /> : null}
        </div>
      </div>
    </div>
  );
}
