# Dzikir

A quiet, offline dhikr counter in plain HTML, CSS and JavaScript.

## How it works
- TAP adds one. Undo removes one. Reset asks first and clears only the selected dhikr.
- Each dhikr keeps its own count, so switching never loses one. The custom slot keeps its count if you rename it.
- Changing the target keeps the count.
- Reaching a target shows a message. You can keep counting.
- Everything is saved in this browser's localStorage. Clearing site data erases it.
- `app.js` handles state and buttons; `service-worker.js` caches the files for offline use.

## Run locally
Open a terminal in this folder and run:

    python -m http.server 8000

Then visit http://localhost:8000. Opening index.html directly will not enable offline mode.

## Deploy to GitHub Pages
1. Create a GitHub repository (public on the free plan).
2. Upload the contents of this folder, including `icons/`, so `index.html` is at the top level.
3. Go to Settings > Pages. Choose "Deploy from a branch", `main`, `/ (root)`, then Save.
4. Open the HTTPS address GitHub shows (it can take a few minutes).

Any other HTTPS static host also works: upload the same files.

## Install on Android
1. Open the HTTPS address in Chrome while online and wait for it to load.
2. Tap the three-dot menu, then "Install app" or "Add to Home screen".
3. Open Dzikir from the home screen. It now works offline.

## Updating
After editing files, change `dzikir-v1` to `dzikir-v2` in `service-worker.js`.
Then close every Dzikir window and reopen it (twice if needed).

## Notes
Vibration depends on the device and browser, and may be off in silent or battery-saver modes.
