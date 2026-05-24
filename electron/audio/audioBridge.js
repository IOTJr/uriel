const { EventEmitter } = require('node:events');
const { resolveNativeModulePath } = require('./nativeModuleLoader');

class AudioBridge extends EventEmitter {
  constructor() {
    super();
    this.native = null;
  }

  load() {
    const modulePath = resolveNativeModulePath();
    if (!modulePath) return null;
    this.native = require(modulePath);
    return this.native;
  }

  startCapture() {
    const mod = this.native ?? this.load();
    if (!mod?.SystemAudioCapture) {
      this.emit('data', Buffer.from(''));
      return;
    }

    const capture = new mod.SystemAudioCapture();
    capture.start((chunk) => this.emit('data', chunk));
  }
}

module.exports = { AudioBridge };
