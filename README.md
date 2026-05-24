# URIEL ai

URIEL ai is a privacy-first desktop workspace scaffold built with Electron, Vite, React, TypeScript, TailwindCSS, SQLite, and a Rust napi-rs audio bridge.

## What is in this scaffold

- Electron main and preload process wiring
- React renderer with a compact overlay mode
- Local browser profile manager with isolated profile directories
- SQLite-backed local memory search store
- Rust native module scaffold that returns `napi::Buffer` audio frames
- Electron-builder packaging configuration for Windows and macOS

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run package
```

## Notes

- The browser profile manager is intentionally a safe foundation for legitimate multi-account and testing workflows.
- The Rust audio addon is scaffolded for zero-copy Buffer transfer; platform capture backends can be added next.
- The overlay window uses `#overlay` and a keyboard toggle on `Cmd/Ctrl+K`.
