// 화면 아래의 역 와이파이 띠. 지금 앉아 있는 역과 다음 열차를 보여 주고, 열차를 타면 열어 둔 모든 탭의 위치가 바뀐다.
import React, {useEffect, useMemo, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useHistory} from '@docusaurus/router';
import {Bell, BellOff, ChevronUp, Volume2, VolumeX, Wifi, WifiOff} from 'lucide-react';
import {board, STATION, status, train} from './sim';
import {readLocal, useLocal, useNow, writeLocal} from './store';
import {announceTrain, start, stop} from './sound';
import {docUrl} from './markup';
import Cam from './Cam';

export function Board({no, now, count = 4, onRide}) {
  if (!now) return <div className="n-board" aria-hidden="true"><p>&nbsp;</p></div>;
  return (
    <div className="n-board">
      {board(no, now, count).map((t) => {
        const s = status(t, now);
        return (
          <div key={t.id} className={`n-board__row is-${s.key}`}>
            <span>{t.track}</span>
            <Link to={`/rail/train?id=${t.id}`}>{t.dest}</Link>
            <i>{t.type}</i>
            {onRide && s.key === 'stop' && !t.closed
              ? <button type="button" onClick={() => onRide(t)}>승차</button>
              : <em>{t.closed && s.key === 'stop' ? '하차 불가' : s.text}</em>}
          </div>
        );
      })}
    </div>
  );
}

function favicon(text, tone) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#0b0b0d'; g.beginPath(); g.roundRect(0, 0, 64, 64, 12); g.fill();
  g.fillStyle = tone; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${text.length > 2 ? 26 : 40}px sans-serif`;
  g.fillText(text, 32, 35);
  return c.toDataURL();
}

function useBattery() {
  const [level, setLevel] = useState(null);
  useEffect(() => {
    let off;
    navigator.getBattery?.().then((b) => {
      const read = () => setLevel(b.charging ? null : Math.round(b.level * 100));
      read();
      b.addEventListener('levelchange', read); b.addEventListener('chargingchange', read);
      off = () => { b.removeEventListener('levelchange', read); b.removeEventListener('chargingchange', read); };
    }, () => {});
    return () => off?.();
  }, []);
  return level;
}

function Ride({t, onDone}) {
  const [step, setStep] = useState(0);
  const box = useRef(null);
  const home = t.to === 'real' || t.to === 'past';
  useEffect(() => {
    box.current?.focus();
    const timers = [setTimeout(() => setStep(1), 3200), setTimeout(() => setStep(2), home ? 7500 : 6000)];
    if (!home) timers.push(setTimeout(onDone, 6600));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div className="n-ride" role="dialog" aria-modal="true" aria-label="열차 이동 중" tabIndex={-1} ref={box}>
      {step < 2 && <Cam no={t.no} ride />}
      <div className={`n-ride__text ${step === 2 && home ? 'is-end' : ''}`} aria-live="polite">
        {step === 0 && <p>{t.dest}행 열차</p>}
        {step === 1 && <p>{home ? '이번 역은 이 열차의 종착역입니다.' : `이번 역은 ${STATION[t.to]}입니다.`}</p>}
        {step === 2 && home && (
          <>
            <p>{t.to === 'real' ? '현실에 도착했습니다.' : '역명판에 성북이라고 적혀 있습니다.'}</p>
            <small>{t.to === 'real' ? '당신이 사라졌던 동안을 기억하는 사람은 없습니다. 이 화면을 본 것도 당신뿐입니다.' : '승강장의 달력은 오늘이 아닙니다.'}</small>
            <button type="button" onClick={onDone}>내리기</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Strip() {
  const now = useNow();
  const history = useHistory();
  const [no, setNo] = useLocal('here', 0);
  const [sound, setSound] = useState(false);
  const [notify, setNotify] = useLocal('notify', false);
  const [open, setOpen] = useState(false);
  const [ride, setRide] = useState(null);
  const [online, setOnline] = useState(true);
  const battery = useBattery();
  const said = useRef(null);
  const assigned = now && readLocal('assigned', null);
  const trains = useMemo(() => {
    if (!now) return [];
    const list = board(no, now, 5);
    // 철도국이 배정한 연수원행 열차
    if (assigned?.no === no && assigned.arrive > now - 60_000) list.unshift({...train(no, 0, 1), id: '64-0-0', dest: '철도연수원', to: 64, type: '특별', arrive: assigned.arrive, closed: false});
    return list.sort((a, b) => a.arrive - b.arrive);
  }, [no, now, assigned?.arrive]);
  const next = trains.find((t) => ['near', 'stop', 'far'].includes(status(t, now).key));
  const state = next && status(next, now);

  useEffect(() => {
    const read = () => setOnline(navigator.onLine);
    read();
    window.addEventListener('online', read); window.addEventListener('offline', read);
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/net-sw.js').catch(() => {});
    return () => { window.removeEventListener('online', read); window.removeEventListener('offline', read); };
  }, []);

  useEffect(() => { if (sound) start(no); else stop(); return stop; }, [sound, no]);

  // 다른 탭을 보고 있으면 탭 제목과 아이콘으로 열차를 알린다.
  useEffect(() => {
    if (!state) return;
    const icon = document.querySelector('link[rel~="icon"]');
    if (icon) {
      icon.dataset.first ??= icon.href;
      icon.href = document.hidden || open ? favicon(state.key === 'far' ? (state.stations > 99 ? '99+' : String(state.stations)) : state.key === 'near' ? '!' : '●', state.key === 'far' ? '#ffb020' : '#ff4d3d') : icon.dataset.first;
    }
    const plain = document.title.replace(/^\[.+?\] /, '');
    const title = document.hidden && state.key !== 'far' ? `[${next.dest}행 ${state.text}] ${plain}` : plain;
    if (document.title !== title) document.title = title;
    if (state.key === 'near' && said.current !== next.id) {
      said.current = next.id;
      if (sound) announceTrain(next);
      if (notify && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        // 여러 탭을 열어 두어도 알림은 하나만 보낸다.
        const send = () => { const n = new Notification(`${STATION[no]} ${next.track}번 승강장`, {body: `${next.dest}행 열차가 들어옵니다.`, tag: next.id, icon: '/img/logo.svg'}); n.onclick = () => { window.focus(); n.close(); }; };
        if (navigator.locks) navigator.locks.request(`net-${next.id}`, {ifAvailable: true}, (lock) => lock && (send(), new Promise((r) => setTimeout(r, 2000))));
        else send();
      }
    }
  });

  async function toggleNotify() {
    if (notify) return setNotify(false);
    if (!('Notification' in window)) return undefined;
    const answer = await Notification.requestPermission().catch(() => 'denied');
    return setNotify(answer === 'granted');
  }
  function arrive() {
    const t = ride;
    setRide(null); setOpen(false);
    if (typeof t.to !== 'number') { writeLocal('here', 0); window.location.assign('/'); return; }
    if (t.id === '64-0-0') writeLocal('assigned', null);
    const go = () => { setNo(t.to); history.push(docUrl(`레벨 ${t.to}`)); };
    if (document.startViewTransition) document.startViewTransition(go); else go();
  }

  return (
    <>
      {ride && <Ride t={ride} onDone={arrive} />}
      <aside className={`n-strip ${open ? 'is-open' : ''}`} aria-label="역 와이파이">
        {open && (
          <div className="n-platform">
            <Cam no={no} shot={2} />
            <div>
              <h2>{STATION[no]} <small>레벨 {no}</small></h2>
              <div className="n-board n-board--big">
                {trains.slice(0, 5).map((t) => {
                  const s = status(t, now);
                  return (
                    <div key={t.id} className={`n-board__row is-${s.key}`}>
                      <span>{t.track}</span><b>{t.dest}</b><i>{t.type}</i>
                      {s.key === 'stop' && !t.closed ? <button type="button" onClick={() => setRide(t)}>승차</button> : <em>{s.text}</em>}
                    </div>
                  );
                })}
              </div>
              <p>열차가 <b>도착</b>하면 탈 수 있습니다. 한 번 떠난 레벨로 돌아오는 길은 보장되지 않습니다.</p>
              {battery !== null && battery <= 30 && <p>배터리가 {battery}% 남았습니다. 콘센트는 대합실 기둥 아래에 있습니다.</p>}
            </div>
          </div>
        )}
        <div className="n-strip__bar">
          <button type="button" className="n-strip__main" onClick={() => setOpen(!open)} aria-expanded={open}>
            {online ? <Wifi size={16} aria-hidden /> : <WifiOff size={16} aria-hidden />}
            <b>{online ? STATION[no] : '통신 두절'}</b>
            {!online && <span>저장된 문서만 볼 수 있습니다</span>}
            {online && next && <span className={`n-led is-${state.key}`}>{next.dest}행 {state.text}</span>}
            <ChevronUp size={16} aria-hidden className="n-strip__arrow" />
          </button>
          <button type="button" onClick={toggleNotify} aria-pressed={notify} title={notify ? '열차 알림 끄기' : '다른 탭을 볼 때 열차 알림 받기'}>{notify ? <Bell size={16} /> : <BellOff size={16} />}</button>
          <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} title={sound ? '역 소리 끄기' : '역 소리 켜기'}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
        </div>
      </aside>
    </>
  );
}
