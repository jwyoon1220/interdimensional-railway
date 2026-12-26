// 역의 소리. 음원 파일 없이 Web Audio로 만들고, 안내방송은 브라우저의 음성 합성을 쓴다.
let ctx;
let bed;
const HUM = {23: 118, 48: 90, 128: 75, 241: 58, 0: 120};
export function start(no) {
  ctx ??= new AudioContext();
  ctx.resume();
  stop();
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 2);
  out.connect(ctx.destination);
  const noise = ctx.createBufferSource();
  noise.buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = noise.buffer.getChannelData(0);
  let b = 0;
  for (let i = 0; i < data.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = b * 3.2; }
  noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = no === 7 ? 900 : 380;
  const swell = ctx.createOscillator();
  const depth = ctx.createGain();
  swell.frequency.value = no === 7 ? 0.11 : 0.05;
  depth.gain.value = no === 7 ? 600 : 110;
  swell.connect(depth).connect(filter.frequency);
  noise.connect(filter).connect(out);
  const hum = ctx.createOscillator();
  const level = ctx.createGain();
  hum.type = 'sawtooth'; hum.frequency.value = HUM[no] ?? 60; level.gain.value = HUM[no] ? 0.035 : 0.006;
  hum.connect(level).connect(out);
  for (const s of [noise, swell, hum]) s.start();
  bed = {out, nodes: [noise, swell, hum]};
}
export function stop() {
  if (!bed) return;
  const {out, nodes} = bed;
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
  setTimeout(() => { nodes.forEach((n) => n.stop()); out.disconnect(); }, 1200);
  bed = undefined;
}
export function announceTrain(t) {
  if (!ctx) return;
  [659.3, 523.3, 587.3, 392].forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const at = ctx.currentTime + i * 0.42;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.13, at + 0.02); g.gain.exponentialRampToValueAtTime(0.001, at + 1.1);
    o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 1.2);
  });
  if (!('speechSynthesis' in window)) return;
  const say = new SpeechSynthesisUtterance(t.closed
    ? `이번 역에서는, 내리실 수 없습니다.`
    : `지금, ${t.dest}, ${t.dest}행 열차가 들어오고 있습니다. 한 걸음 물러서 주시기 바랍니다.`);
  say.lang = 'ko-KR'; say.rate = 0.92; say.volume = 0.7;
  setTimeout(() => speechSynthesis.speak(say), 2000);
}
