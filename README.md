# Noah’s Happy Adventure

A bright, mobile-first preschool learning game. Progress and settings are stored on this device. The app includes five playable locations, a parent area, and a real-recording-only voice player.

## Install and develop

Requirements: Node.js 20 or newer and npm.

```sh
npm install
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

The production build is written to `dist/`. Deploy it from the site root so the PWA manifest and service worker are available.

## GitHub Pages deployment

The `main` branch workflow in `.github/workflows/pages.yml` builds and deploys the app to GitHub Pages. The project-site base path is configured for this repository. Once Pages is enabled for the repository and the workflow succeeds, the site URL is `https://molamolahapeh-commits.github.io/Noah-s-Happy-Adventure-/`.

## Human voice recordings

Voice narration intentionally does not use browser speech synthesis, generated speech, or a spoken fallback. Until a recording is provided, the relevant action remains playable and a development warning is written to the browser console.

Place real, clear, warm, child-friendly human recordings in `public/audio/`. Use MP3 files and preserve the paths in `src/data/audioManifest.ts`. Both languages are supported; use `-bm` for Bahasa Melayu and `-en` for English. For example:

```text
public/audio/common/welcome-bm.mp3
public/audio/common/welcome-en.mp3
public/audio/common/correct-bm.mp3
public/audio/common/correct-en.mp3
public/audio/animal-rescue/find-cat-bm.mp3
public/audio/animal-rescue/find-cat-en.mp3
public/audio/supermarket/find-apple-bm.mp3
public/audio/supermarket/find-apple-en.mp3
```

The voice manager stops the current clip before playing another, supports volume, replay, configurable pauses, and preloading. The service worker caches same-origin audio as it is requested, allowing recordings that have been played once to work offline.

### Recording checklist

- [ ] Common: `welcome`, `correct`, `try-again`, `praise-noah`, `break-reminder`
- [ ] Animal rescue: `find-cat`, `find-dog`, `find-cow`, `find-chicken`, `find-duck`, `find-horse`, `find-lion`, `find-elephant`, `find-monkey`, `find-giraffe`, `find-zebra`, `find-rabbit`, `find-fish`, `find-turtle`, `find-dolphin`, `find-whale`, `find-sheep`, `find-pig`, `find-parrot`, `find-butterfly`
- [ ] Supermarket: `find-apple`, `find-banana`, `find-carrot`, `find-orange`, `find-broccoli`, `find-strawberry`
- [ ] Car wash: `wash-car`, `choose-soap`, `spray-water`, `wipe-car`
- [ ] Doctor: `check-teddy`, `find-body-part`, `wash-hands`, `brush-teeth`
- [ ] Ocean: `find-fish`, `find-shark`, `find-dolphin`, `find-turtle`, `find-octopus`, `find-crab`, `find-seahorse`, `find-starfish`, `find-whale`, `find-jellyfish`
- [ ] Instructions and rewards: add recordings as desired; missing optional audio never blocks play

Repeat each recording in both `-bm` and `-en` variants. Keep spoken prompts short and leave a natural pause after the prompt.

## Noah’s avatar

Replace the placeholder SVG illustrations under `public/images/noah/` with parent-approved artwork. The file names identify the avatar expressions (`noah-avatar`, `noah-happy`, `noah-excited`, `noah-thinking`, and `noah-celebrating`). Do not use an unapproved photograph or infer Noah’s likeness. The placeholder is deliberately generic.

## Adding a mission

Add a mission to `src/data/games.ts` with a stable ID, translated title and prompt, and at least two translated choices. Use the existing game ID to place it at a location. The game screen advances only after a child taps a correct choice; incorrect choices give gentle feedback and let the child try again.

For a new voice clip, add both language paths to `src/data/audioManifest.ts` and the actual MP3 files under the matching `public/audio/` directory.

## Offline mode and install

Run a production build and serve it with `npm run preview`. Visit the page online once, then use the browser’s install option. The service worker precaches the app shell and caches same-origin files as they are loaded; gameplay and saved progress work offline after the shell has been cached. Audio recordings must be played once while online to enter the browser cache. Verify using browser devtools’ Application panel and its offline network setting.

## Child privacy

There are no ads, account system, external child-facing links, purchases, remote analytics, or location features. Basic progress and preferences use local storage only. Parent settings require a simple addition gate.
