// The RTOK sound: four rising bell notes
let ac;
export function unlock() {
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch {}
}
export function chime() {
  if (!ac || ac.state !== 'running') return false;
  [[659, 0], [988, 0.13], [784, 0.26], [1319, 0.39]].forEach(([f, at]) => {
    const t = ac.currentTime + at, g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    g.connect(ac.destination);
    [[f, 'sine'], [f * 2, 'triangle']].forEach(([hz, type], i) => {
      const o = ac.createOscillator(), v = ac.createGain();
      o.type = type; o.frequency.value = hz; v.gain.value = i ? 0.18 : 1;
      o.connect(v); v.connect(g); o.start(t); o.stop(t + 0.6);
    });
  });
  return true;
}
