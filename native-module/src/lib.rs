#![deny(clippy::all)]

#[macro_use]
extern crate napi_derive;

use napi::bindgen_prelude::*;
use napi::threadsafe_function::{ThreadsafeFunction, ThreadsafeFunctionCallMode};
use parking_lot::Mutex;
use std::sync::Arc;
use std::thread;
use std::time::Duration;

#[napi]
pub struct SystemAudioCapture {
  running: Arc<Mutex<bool>>,
}

#[napi]
impl SystemAudioCapture {
  #[napi(constructor)]
  pub fn new() -> Self {
    Self {
      running: Arc::new(Mutex::new(false)),
    }
  }

  #[napi]
  pub fn start(&self, callback: ThreadsafeFunction<Buffer>) -> napi::Result<()> {
    let running = Arc::clone(&self.running);
    *running.lock() = true;

    thread::spawn(move || {
      let mut counter: u8 = 0;
      loop {
        if !*running.lock() {
          break;
        }

        let frame = vec![counter; 480 * 2];
        let buffer = Buffer::from(frame);
        let _ = callback.call(Ok(buffer), ThreadsafeFunctionCallMode::NonBlocking);
        counter = counter.wrapping_add(1);
        thread::sleep(Duration::from_millis(20));
      }
    });

    Ok(())
  }

  #[napi]
  pub fn stop(&self) {
    *self.running.lock() = false;
  }
}

#[napi]
pub fn generate_audio_frame(frame_size: u32) -> napi::Result<Buffer> {
  let size = frame_size.max(1) as usize;
  Ok(Buffer::from(vec![0u8; size]))
}
