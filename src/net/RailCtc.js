import React, {useEffect, useRef} from 'react';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {APPROACH, board, DWELL, LEAVE, rule, status, STATION, train} from './sim';
import {useNow} from './store';
import RailFrame from './RailFrame';

// 연동반: 빨강은 열차가 있는 선로, 흰색은 열차가 들어올 진로
function Panel({no}) {
  const ref = useRef(null);
  const {tracks, every} = rule(no);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    let frame;
    const H = Math.max(300, tracks * 58 + 90);
    canvas.style.height = `${H}px`;
    function draw() {
      const now = Date.now();
      const w = Math.max(720, canvas.parentElement.clientWidth);
      const dpr = devicePixelRatio;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = `${w}px`; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#050607'; g.fillRect(0, 0, w, H);
      g.strokeStyle = '#13171a'; g.lineWidth = 1;
      for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
      for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); g.stroke(); }
      const mid = H / 2 + 14; const L = w * 0.2; const R = w * 0.8; const a = w * 0.33; const b = w * 0.67;
      const y = (k) => mid + (k - (tracks - 1) / 2) * 58;
      const path = (k) => [[0, mid], [L, mid], [a, y(k)], [b, y(k)], [R, mid], [w, mid]];
      const total = (p) => p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
      const part = (p, from, to) => {
        const out = []; let d = 0;
        for (let i = 1; i < p.length; i++) {
          const [q, r] = [p[i - 1], p[i]]; const len = Math.hypot(r[0] - q[0], r[1] - q[1]);
          const s = Math.max(0, (from - d) / len); const e = Math.min(1, (to - d) / len);
          if (s < 1 && e > 0 && e > s) { if (!out.length) out.push([q[0] + (r[0] - q[0]) * s, q[1] + (r[1] - q[1]) * s]); out.push([q[0] + (r[0] - q[0]) * e, q[1] + (r[1] - q[1]) * e]); }
          d += len;
        }
        return out;
      };
      const stroke = (p, color, width) => { if (p.length < 2) return; g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.beginPath(); p.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke(); };
      const label = (t, px, py, color, size = 12, align = 'left') => { g.fillStyle = color; g.font = `700 ${size}px Galmuri11, monospace`; g.textAlign = align; g.fillText(t, px, py); };
      for (let k = 0; k < tracks; k++) stroke(path(k), '#5d666d', 5);
      label(STATION[no], 16, 28, '#e8ecef', 16);
      label('← 어딘가', 12, mid - 14, '#77828a'); label('어딘가 →', w - 12, mid - 14, '#77828a', 12, 'right');
      const live = [];
      for (let k = 0; k < tracks; k++) {
        const base = Math.floor(now / (every * 60_000)) - 2;
        for (let i = 0; i < 5; i++) { const t = train(no, k, base + i); const s = status(t, now); if (['near', 'stop', 'leave'].includes(s.key)) live.push([t, s, k]); }
      }
      const blink = Math.floor(now / 500) % 2;
      const on = new Set();
      for (const [t, s, k] of live) {
        const p = path(k); const all = total(p); const before = L + Math.hypot(a - L, y(k) - mid); const len = b - a - 40;
        const stopAt = before + 20 + len;
        let head = stopAt;
        if (s.key === 'near') { const f = 1 - (t.arrive - now) / APPROACH; head = stopAt * (1 - (1 - f) ** 2); stroke(part(p, 0, before + b - a), '#f1f4f6', 5); }
        if (s.key === 'leave') { const f = (now - t.arrive - DWELL) / LEAVE; head = stopAt + (all - stopAt + len) * f * f; stroke(part(p, before, all), '#f1f4f6', 5); }
        const body = part(p, Math.max(0, head - len), Math.min(all, head));
        stroke(body, '#ff2f2f', 7); on.add(`${k}${s.key}`);
        const c = body[Math.floor(body.length / 2)] ?? [0, mid];
        const px = s.key === 'stop' ? (a + b) / 2 : Math.min(w - 60, Math.max(60, c[0]));
        const py = s.key === 'stop' ? y(k) : c[1];
        g.fillStyle = '#050607'; g.fillRect(px - 62, py - 26, 124, 17); g.strokeStyle = '#ff2f2f'; g.lineWidth = 1; g.strokeRect(px - 62, py - 26, 124, 17);
        label(`${t.number} ${t.dest}`, px, py - 13, '#ffd34d', 11, 'center');
      }
      for (let k = 0; k < tracks; k++) {
        label(`${k + 1}`, a + 6, y(k) + 20, '#9aa5ad');
        const leaving = on.has(`${k}leave`); const stopped = on.has(`${k}stop`);
        for (const [x, lit] of [[a - 4, on.has(`${k}near`) && !stopped], [b + 4, leaving || (stopped && blink)]]) { g.beginPath(); g.arc(x, y(k) + 14, 5, 0, 7); g.fillStyle = lit ? '#37e07b' : '#a51f1f'; g.fill(); }
      }
      frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [no]);
  return <div className="r-panel"><canvas ref={ref} role="img" aria-label={`${STATION[no]} 연동반. 같은 내용은 아래 표에서 볼 수 있습니다.`} /></div>;
}

// 운행 다이어그램: 가로는 시간, 세로는 선로를 따라간 거리
function Diagram({no, now}) {
  const W = 900; const H = 260; const span = 60 * 60_000;
  const from = Math.floor(now / 60_000) * 60_000 - 10 * 60_000;
  const x = (t) => ((t - from) / span) * W;
  const ticks = Array.from({length: 7}, (_, i) => Math.ceil(from / 600_000) * 600_000 + i * 600_000).filter((t) => x(t) < W);
  return (
    <div className="w-scroll"><svg className="r-dia" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="앞뒤 한 시간의 운행 다이어그램">
      {[30, H / 2 - 5, H - 40].map((y, i) => <g key={y}><line x1="0" x2={W} y1={y} y2={y} className="r-dia__s" /><text x="4" y={y - 5}>{['이전 역', STATION[no], '다음 역'][i]}</text></g>)}
      {ticks.map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1="12" y2={H - 22} className="r-dia__t" /><text x={x(t)} y={H - 6} textAnchor="middle">{new Date(t).toLocaleTimeString('ko-KR', {hour: '2-digit', minute: '2-digit', hour12: false})}</text></g>)}
      {board(no, from, 80).filter((t) => t.arrive < from + span + 600_000).map((t) => {
        const down = t.track % 2; const [y0, y1] = down ? [30, H - 40] : [H - 40, 30];
        return <polyline key={t.id} className={`r-dia__l ${t.type !== '일반' ? 'is-fast' : ''}`} points={`${x(t.arrive - 240_000)},${y0} ${x(t.arrive)},${H / 2 - 5} ${x(t.arrive + DWELL)},${H / 2 - 5} ${x(t.arrive + 280_000)},${y1}`}><title>{`${t.number} ${t.dest}행`}</title></polyline>;
      })}
      <line x1={x(now)} x2={x(now)} y1="0" y2={H - 20} className="r-dia__now" />
    </svg></div>
  );
}

export default function RailCtc({index}) {
  const {search} = useLocation();
  const history = useHistory();
  const now = useNow();
  const asked = Number(useIsBrowser() ? new URLSearchParams(search).get('no') ?? 0 : 0);
  const no = STATION[asked] ? asked : 0;
  return (
    <RailFrame title="연동반 흉내">
      <div className="r-form"><label>역<select value={no} onChange={(e) => history.push(`/rail/ctc?no=${e.target.value}`)}>{index.levels.map((l) => <option key={l.no} value={l.no}>{STATION[l.no]} (레벨 {l.no})</option>)}</select></label>
        <button type="button" onClick={() => document.querySelector('.r-panel').requestFullscreen?.()}>전체 화면</button></div>
      {now && <Panel no={no} />}
      <p className="w-dim">빨강은 열차가 있는 선로, 흰색은 열차가 들어오거나 나갈 길입니다. 진짜 연동반은 철도국에 있습니다. 이건 짝퉁입니다.</p>
      <h2>운행 다이어그램</h2>
      {now && <Diagram no={no} now={now} />}
      <h2>곧 올 열차</h2>
      <div className="w-scroll"><table className="r-table"><thead><tr><th>열번</th><th>종별</th><th>행선지</th><th>승</th><th>상태</th></tr></thead><tbody>
        {now && board(no, now, 10).map((t) => { const s = status(t, now); return <tr key={t.id} className={`is-${s.key}`}><td><Link to={`/rail/train?id=${t.id}`}>{t.number}</Link></td><td>{t.type}</td><td>{t.dest}</td><td>{t.track}</td><td>{s.text}</td></tr>; })}
      </tbody></table></div>
    </RailFrame>
  );
}
