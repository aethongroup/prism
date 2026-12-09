# PRISM V82 — WebGL2 LUT Acceleration

## Added
- WebGL2 rendering path for 3D `.cube` LUT application using a 3D RGB texture.
- Hardware linear texture filtering for trilinear LUT sampling.
- Domain min/max mapping and adjustable LUT mix in the fragment shader.
- Existing Canvas 2D CPU implementation retained as a fallback when WebGL2 is unavailable or shader setup fails.
- Existing 1024 px maximum LUT processing dimension retained.
- Service worker cache namespace advanced to `prism-static-v94`.

## Compatibility and limitations
- WebGL2 support varies by browser and device; unsupported devices use Canvas 2D.
- This release has static source-level and syntax checks only; browser/device runtime and GPU visual parity tests remain required.
