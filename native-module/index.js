// Development fallback for the native `uriel_audio.node` addon.
// Exports a `SystemAudioCapture` class with a `start(callback)` method that
// periodically invokes the callback with a Buffer, emulating the native addon.

class SystemAudioCapture {
  constructor() {
    this._interval = null;
  }

  start(cb) {
    if (typeof cb !== 'function') return;
    // Emit a synthetic PCM-like buffer every 20ms
    this._interval = setInterval(() => {
      const frame = generateAudioFrame();
      try {
        cb(frame);
      } catch (e) {
        // swallow errors from consumer
      }
    }, 20);
  }

  stop() {
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }
  }
}

function generateAudioFrame() {
  // Create a tiny synthetic buffer (e.g., 480 samples @ 16-bit = 960 bytes)
  const samples = 480;
  const buf = Buffer.alloc(samples * 2);
  for (let i = 0; i < samples; i++) {
    // simple sine-ish pseudo-random values
    const v = Math.floor(Math.sin(i / 10) * 0x3fff);
    buf.writeInt16LE(v, i * 2);
  }
  return buf;
}

module.exports = { SystemAudioCapture };
