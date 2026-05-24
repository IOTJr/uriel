import { EventEmitter } from 'node:events';
import { resolveNativeModulePath } from './nativeModuleLoader';

export class AudioBridge extends EventEmitter {
  private native: any = null;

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
    capture.start((chunk: Buffer) => this.emit('data', chunk));
  }
}
