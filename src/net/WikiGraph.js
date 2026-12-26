import React, {useEffect, useRef, useState} from 'react';
import {useHistory} from '@docusaurus/router';
import {docUrl} from './markup';
import WikiFrame from './WikiFrame';

// 문서 사이의 연결을 힘 기반 배치로 그린다. 끌어서 옮기고, 누르면 문서로 간다.
export default function WikiGraph({index, docs}) {
  const ref = useRef(null);
  const history = useHistory();
  const [name, setName] = useState('');
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const at = new Map(docs.map((d, i) => [d.title, i]));
    const nodes = docs.map((d, i) => ({title: d.title, level: d.category === '레벨', x: Math.cos(i * 2.4) * (60 + i * 7), y: Math.sin(i * 2.4) * (60 + i * 7), vx: 0, vy: 0, n: 0}));
    const seen = new Set();
    const links = [];
    docs.forEach((d, i) => d.links.forEach((t) => {
      const j = at.get(t);
      const key = [i, j].sort().join();
      if (j === undefined || j === i || seen.has(key)) return;
      seen.add(key); links.push([nodes[i], nodes[j]]); nodes[i].n++; nodes[j].n++;
    }));
    let heat = 1; let frame; let hold = null; let over = null; let moved = false;
    // 모든 문서가 화면 안에 들어오도록 배율을 맞춘다.
    let zoom = 0;
    const scale = () => zoom || 1;
    const fit = () => {
      const x = Math.max(...nodes.map((n) => Math.abs(n.x))) + 45;
      const y = Math.max(...nodes.map((n) => Math.abs(n.y))) + 28;
      const next = Math.min(1.4, canvas.clientWidth / 2 / x, canvas.clientHeight / 2 / y);
      zoom = zoom ? zoom + (next - zoom) * 0.1 : next;
    };
    const spot = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2) / scale(), (e.clientY - r.top - r.height / 2) / scale()]; };
    const near = ([x, y]) => nodes.find((n) => Math.hypot(n.x - x, n.y - y) < 10 + n.n * 1.3);
    function tick() {
      for (const a of nodes) {
        for (const b of nodes) {
          if (a === b) continue;
          const dx = a.x - b.x; const dy = a.y - b.y; const f = 1500 / (dx * dx + dy * dy + 60);
          a.vx += dx * f * 0.02 * heat; a.vy += dy * f * 0.02 * heat;
        }
        const pull = a.n ? 1 : 3; // 연결이 없는 문서가 너무 멀리 밀려나지 않게 한다
        a.vx -= a.x * 0.0025 * pull * heat; a.vy -= a.y * 0.004 * pull * heat;
      }
      for (const [a, b] of links) {
        const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; const f = (d - 95) * 0.004 * heat;
        a.vx += (dx / d) * f * 8; a.vy += (dy / d) * f * 8; b.vx -= (dx / d) * f * 8; b.vy -= (dy / d) * f * 8;
      }
      for (const n of nodes) { if (n !== hold) { n.x += n.vx; n.y += n.vy; } n.vx *= 0.82; n.vy *= 0.82; }
      heat = Math.max(hold ? 0.4 : 0, heat * 0.992);
    }
    function draw() {
      const css = getComputedStyle(canvas);
      const [ink, line, accent] = ['--ink', '--line', '--accent'].map((v) => css.getPropertyValue(v));
      const dpr = devicePixelRatio; const w = canvas.clientWidth; const h = canvas.clientHeight; if (!hold) fit(); const s = scale();
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      g.setTransform(dpr * s, 0, 0, dpr * s, (w * dpr) / 2, (h * dpr) / 2);
      g.clearRect(-w / s, -h / s, (2 * w) / s, (2 * h) / s);
      for (const [a, b] of links) { g.strokeStyle = over && (a === over || b === over) ? accent : line; g.lineWidth = over && (a === over || b === over) ? 2 : 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      g.textAlign = 'center';
      for (const n of nodes) {
        g.fillStyle = n.level ? accent : ink; g.beginPath(); g.arc(n.x, n.y, 4 + n.n * 0.8, 0, 7); g.fill();
        g.fillStyle = ink; g.font = `${n === over ? 700 : 400} ${Math.max(13, 11 / s)}px Pretendard Variable, sans-serif`; g.fillText(n.title, n.x, n.y - 9 - n.n * 0.8);
      }
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) for (let i = 0; i < 500; i++) tick();
    function loop() { if (heat > 0.02) tick(); draw(); frame = requestAnimationFrame(loop); }
    loop();
    const down = (e) => { hold = near(spot(e)) ?? null; moved = false; if (hold) { canvas.setPointerCapture(e.pointerId); } };
    const move = (e) => { const p = spot(e); if (hold) { if (Math.hypot(hold.x - p[0], hold.y - p[1]) > 3) moved = true; [hold.x, hold.y] = p; heat = Math.max(heat, 0.5); } else { over = near(p) ?? null; setName(over?.title ?? ''); canvas.style.cursor = over ? 'pointer' : 'default'; } };
    const up = () => { const n = hold; hold = null; if (n && !moved) history.push(docUrl(n.title)); };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up);
    return () => { cancelAnimationFrame(frame); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); };
  }, [docs]);
  return (
    <WikiFrame index={index} title="관계도">
      <h1>관계도</h1>
      <p className="w-dim">{name || '문서와 문서가 이어진 모습입니다. 끌어서 옮기고, 누르면 문서가 열립니다.'}</p>
      <canvas ref={ref} className="w-graph" role="img" aria-label="문서 관계도. 같은 연결은 각 문서 아래의 ‘이 문서를 가리키는 문서’에서도 볼 수 있습니다." />
    </WikiFrame>
  );
}
