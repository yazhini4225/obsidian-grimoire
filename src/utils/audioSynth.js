// Web Audio API Synthesizer for Mystical Tunes (Chords, Chimes, Drones)

let audioCtx = null;
let mainGain = null;
let activeSounds = [];
let sequencerTimer = null;

function initCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    mainGain = audioCtx.createGain();
    mainGain.gain.value = 0.35; // Default volume
    mainGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Helper: play a warm synthesized pad note
function playPadNote(freq, startTime, duration) {
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator(); // detuned pair for chorus effect
  const gainNode = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc1.type = 'triangle';
  osc2.type = 'sawtooth'; // blend sawtooth for warmth

  osc1.frequency.setValueAtTime(freq, startTime);
  osc2.frequency.setValueAtTime(freq + 1.5, startTime); // detune

  // Lowpass filter envelope to make it sound warm and mystical
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(200, startTime);
  filter.frequency.exponentialRampToValueAtTime(800, startTime + duration * 0.4);
  filter.frequency.exponentialRampToValueAtTime(150, startTime + duration);
  filter.Q.setValueAtTime(1.5, startTime);

  // Volume envelope (slow attack and release)
  gainNode.gain.setValueAtTime(0, startTime);
  gainNode.gain.linearRampToValueAtTime(0.12, startTime + duration * 0.3); // Slow swell
  gainNode.gain.linearRampToValueAtTime(0.12, startTime + duration * 0.7);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration); // slow fade out

  // Connections
  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(mainGain);

  osc1.start(startTime);
  osc2.start(startTime);
  
  osc1.stop(startTime + duration + 0.1);
  osc2.stop(startTime + duration + 0.1);
}

// 1. Mystical Pad Chords
function playMysticalChords() {
  initCtx();

  // D-minor scale progression
  const progressions = [
    [146.83, 174.61, 220.00, 261.63], // Dm7 (D3, F3, A3, C4)
    [116.54, 146.83, 174.61, 220.00], // Bbmaj7 (Bb2, D3, F3, A3)
    [98.00, 116.54, 146.83, 174.61],  // Gm7 (G2, Bb2, D3, F3)
    [110.00, 146.83, 164.81, 196.00]  // A7sus4 (A2, D3, E3, G3)
  ];

  let progressionIndex = 0;
  const chordDuration = 6.0; // 6 seconds per chord swell

  const triggerNextChord = () => {
    const chord = progressions[progressionIndex];
    const now = audioCtx.currentTime;

    // Trigger all notes in chord
    chord.forEach(freq => {
      playPadNote(freq, now, chordDuration);
    });

    progressionIndex = (progressionIndex + 1) % progressions.length;
  };

  // Trigger first immediately
  triggerNextChord();

  // Sequence the chords
  sequencerTimer = setInterval(triggerNextChord, (chordDuration - 0.5) * 1000); // slight overlap
}

// 2. Astral Chimes Arpeggiator
function playAstralChimes() {
  initCtx();
  
  // D minor pentatonic notes (high octaves)
  const notes = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 783.99, 880.00];
  // Mystical loop pattern indices
  const pattern = [0, 2, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 5, 3, 4, 2];
  let step = 0;

  const triggerStep = () => {
    if (!audioCtx || audioCtx.state === 'suspended') return;

    const freq = notes[pattern[step % pattern.length]];
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'sine'; // pure bell tone
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(8, now); // resonant ring

    // Bell volume envelope (sudden attack, long decay)
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.08, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(mainGain);

    osc.start(now);
    osc.stop(now + 2.6);

    step++;
  };

  triggerStep();
  sequencerTimer = setInterval(triggerStep, 600); // arpeggiate every 600ms
}

// 3. Cosmic Sleep Drone
function playCosmicDrone() {
  initCtx();
  const now = audioCtx.currentTime;

  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gainNode = audioCtx.createGain();

  // Create beat frequency around 65Hz (binaural beat delta wave)
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(65.0, now);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(65.5, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(120, now);

  // Soft swelling drone
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.25, now + 3.0);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(mainGain);

  osc1.start(now);
  osc2.start(now);

  activeSounds.push(osc1, osc2, gainNode);
}

/**
 * Start play soundscape tune
 */
export function startSoundscape(type) {
  stopSoundscape();
  initCtx();

  if (type === 'rain' || type === 'chords') {
    playMysticalChords();
  } else if (type === 'fire' || type === 'chimes') {
    playAstralChimes();
  } else if (type === 'drone') {
    playCosmicDrone();
  }
}

/**
 * Stop active soundscape
 */
export function stopSoundscape() {
  if (sequencerTimer) {
    clearInterval(sequencerTimer);
    sequencerTimer = null;
  }

  // Stop drone nodes
  activeSounds.forEach(node => {
    try {
      node.stop();
    } catch (e) {
      // Ignored
    }
  });
  activeSounds = [];
}

/**
 * Set master volume
 */
export function setSoundVolume(level) {
  initCtx();
  if (mainGain) {
    mainGain.gain.setValueAtTime(level * 0.35, audioCtx.currentTime); // Limit max volume slightly
  }
}
