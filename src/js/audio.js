let audioContext;

const notes = {
  tap: [520, 0.07],
  success: [760, 0.16],
  error: [190, 0.18],
  hint: [420, 0.13],
  key: [880, 0.28],
  victory: [660, 0.55],
  transition: [620, 0.1]
};

export function playSound(name, enabled) {
  if (!enabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioContext ||= new AudioContextClass();
  const [frequency, duration] = notes[name] || notes.tap;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  if (name === "key") {
    oscillator.frequency.linearRampToValueAtTime(frequency * 1.5, start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);

  if (name === "key" || name === "victory") {
    [1.25, 1.5].forEach((ratio, index) => {
      const echo = audioContext.createOscillator();
      const echoGain = audioContext.createGain();
      const echoStart = start + 0.08 * (index + 1);
      echo.type = "sine";
      echo.frequency.setValueAtTime(frequency * ratio, echoStart);
      echoGain.gain.setValueAtTime(0.0001, echoStart);
      echoGain.gain.exponentialRampToValueAtTime(0.07, echoStart + 0.02);
      echoGain.gain.exponentialRampToValueAtTime(0.0001, echoStart + duration * 0.8);
      echo.connect(echoGain);
      echoGain.connect(audioContext.destination);
      echo.start(echoStart);
      echo.stop(echoStart + duration);
    });
  }
}
