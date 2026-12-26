// 브라우저 안의 저장소. 편집과 글은 이 기기에만 남고, 열어 둔 탭끼리는 즉시 공유된다.
import {useCallback, useEffect, useState, useSyncExternalStore} from 'react';

const listeners = new Set();
let channel;
function connect() {
  if (channel || typeof window === 'undefined') return;
  channel = 'BroadcastChannel' in window ? new BroadcastChannel('imyeon-net') : {postMessage() {}};
  channel.onmessage = ({data}) => { listeners.forEach((f) => f(data)); };
  // localStorage는 저장이 끝난 뒤에 오는 storage 이벤트로 받아야 다른 탭이 옛 값을 읽지 않는다.
  window.addEventListener('storage', ({key}) => { if (key?.startsWith('net:')) listeners.forEach((f) => f(`local:${key.slice(4)}`)); });
}
export function announce(topic) {
  connect();
  channel.postMessage(topic);
  listeners.forEach((f) => f(topic));
}
export function onAnnounce(f) {
  connect();
  listeners.add(f);
  return () => listeners.delete(f);
}

// 작은 값: localStorage
export function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(`net:${key}`)) ?? fallback; } catch { return fallback; }
}
export function writeLocal(key, value) {
  try { localStorage.setItem(`net:${key}`, JSON.stringify(value)); } catch { /* 저장이 막힌 브라우저에서는 이번 화면에서만 유지된다 */ }
  listeners.forEach((f) => f(`local:${key}`));
}
export function useLocal(key, fallback) {
  const [value, setValue] = useState(fallback);
  useEffect(() => {
    const read = () => setValue(readLocal(key, fallback));
    read();
    return onAnnounce((topic) => topic === `local:${key}` && read());
  }, [key]);
  return [value, useCallback((v) => { setValue(v); writeLocal(key, v); }, [key])];
}

// 큰 값: IndexedDB
let opening;
const open = () => (opening ??= new Promise((resolve, reject) => {
  const r = indexedDB.open('imyeon-net', 1);
  r.onupgradeneeded = () => {
    for (const name of ['revisions', 'posts', 'memos']) {
      r.result.createObjectStore(name, {keyPath: 'id', autoIncrement: true}).createIndex('key', 'key');
    }
  };
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => { opening = undefined; reject(r.error); };
}));
async function run(store, mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = work(tx.objectStore(store));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error);
  });
}
export const list = (store, key) => run(store, 'readonly', (s) => (key === undefined ? s.getAll() : s.index('key').getAll(key)));
export async function add(store, value) {
  await run(store, 'readwrite', (s) => s.add({at: Date.now(), ...value}));
  announce(`db:${store}`);
}
export async function remove(store, id) {
  await run(store, 'readwrite', (s) => s.delete(id));
  announce(`db:${store}`);
}
export function useList(store, key) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let live = true;
    const read = () => list(store, key).then((r) => live && setRows(r), () => {});
    read();
    const off = onAnnounce((topic) => topic === `db:${store}` && read());
    return () => { live = false; off(); };
  }, [store, key]);
  return rows;
}

// 1초마다 움직이는 시계. 서버에서 만든 화면에는 시각이 없으므로 처음에는 null이다.
let now = null;
let timer;
const clocks = new Set();
function subscribe(f) {
  clocks.add(f);
  timer ??= setInterval(() => { now = Date.now(); clocks.forEach((g) => g()); }, 1000);
  if (now === null) { now = Date.now(); queueMicrotask(f); }
  return () => {
    clocks.delete(f);
    if (!clocks.size) { clearInterval(timer); timer = undefined; now = null; }
  };
}
export const useNow = () => useSyncExternalStore(subscribe, () => now, () => null);

export function useQuery() {
  const [query, setQuery] = useState(null);
  useEffect(() => {
    const read = () => setQuery(new URLSearchParams(window.location.search));
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  return query;
}
export const clock = (t, seconds) => new Date(t).toLocaleTimeString('ko-KR', {hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, hour12: false});
export function ago(t, now) {
  const s = Math.max(0, Math.round((now - t) / 1000));
  return s < 60 ? `${s}초 전` : s < 3600 ? `${Math.floor(s / 60)}분 전` : s < 86400 ? `${Math.floor(s / 3600)}시간 전` : `${Math.floor(s / 86400)}일 전`;
}
