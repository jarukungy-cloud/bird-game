# Crocodile Snap V1.2
Single-device offline party game. Open index.html from the complete folder, or serve it as a static site. First tap starts original MP3 suspense audio; toggle sound or restart anytime. Tap one tooth per turn, one random tooth snaps the jaws. Reset rerolls uniformly.
 
The approved AI-generated toy illustration is the open-state artwork; a separate toothless artwork layer removes each tapped tooth. Audio is original synthetic sound design, reproducible with tools/audio.py (NumPy and FFmpeg). No third-party samples or game assets. The service worker caches all runtime assets after first successful online load.
 
Browser test: `NODE_PATH=... CHROMIUM_EXECUTABLE=... node tools/browser-test.cjs` with Playwright installed. Desktop, iPad/iPhone/Android viewport emulation, MP3 playback state, 20 teeth, increasing tempo, snap, reset, mute and offline reload. Physical device audio is not verified.

V1.2.1 adds explicit audio activation and a test button; music uses native inline HTML audio, and iOS uses native audio effects on touch release while teeth respond on touch-down. The service worker uses a new cache and supports offline byte-range media.
