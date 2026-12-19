// A quiet music box. Only start audio after the listener opts in.
let ctx, loop;
export const active = () => Boolean(ctx);
export function silence() {
  clearInterval(loop);
  ctx?.close();
  ctx = null;
}
export function toggle() {
  if (ctx) return silence();
  ctx = new AudioContext();
  const play = () => {
    const notes = [
      523, 659, 784, 988, 880, 784, 659, 587, 493, 587, 784, 880, 659, 587, 523,
      392,
    ];
    notes.forEach((freq, i) => {
      const time = ctx.currentTime + i * 0.4;
      for (const [factor, volume] of [
        [1, 0.048],
        [2.002, 0.009],
        [3.99, 0.003],
      ]) {
        let note = ctx.createOscillator(),
          amp = ctx.createGain();
        note.frequency.value = freq * factor;
        amp.gain.setValueAtTime(0, time);
        amp.gain.linearRampToValueAtTime(volume, time + 0.012);
        amp.gain.exponentialRampToValueAtTime(0.00001, time + 1.68 / factor);
        note.connect(amp).connect(ctx.destination);
        note.start(time);
        note.stop(time + 1.7);
      }
    });
  };
  play();
  loop = setInterval(play, 7200);
}
